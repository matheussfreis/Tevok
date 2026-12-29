import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, CheckCircle2, Clock, Loader2, Shield, Trash2, X } from 'lucide-react';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { useModalViewportLock } from '../hooks/useModalViewportLock';
import { ProfileSlot } from '../services/tevokRepository';
import { UserProfile } from '../types/teolearn';
import {
  computeAgeFromBirthDate,
  formatLocalDateKeyPtBr,
  MIN_BIRTH_YEAR,
  normalizeProfileDisplayName,
  PROFILE_AVATAR_CATALOG,
  resolveProfileAvatar,
  resolveProfileCreationDateLabel,
  validateBirthDate,
} from '../utils/profileIdentity';

export const EDIT_AVATAR_SURFACE_CLASS: Record<string, string> = {
  'scroll-gold': 'bg-[#C89E3C]/15 border-[#C89E3C]/40 text-[#E2C16B]',
  'crown-navy': 'bg-blue-500/15 border-blue-400/35 text-blue-200',
  'olive-emerald': 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200',
  'flame-amber': 'bg-amber-500/15 border-amber-400/35 text-amber-200',
  'anchor-slate': 'bg-slate-500/20 border-slate-400/35 text-slate-200',
  'compass-indigo': 'bg-indigo-500/15 border-indigo-400/35 text-indigo-200',
  'legacy-fallback': 'bg-[#C89E3C]/12 border-[#C89E3C]/35 text-[#E2C16B]',
};

export interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  activeProfileSlot?: ProfileSlot | null;
  activeProfileDisplayName?: string | null;
  activeProfileAvatarId?: string | null;
  onUpdateProfileIdentity?: (
    slot: ProfileSlot,
    displayName: string,
    avatarId: string,
    extras?: { birthDate?: string | null },
  ) => Promise<{ ok: boolean; error?: string }>;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onSaved?: (message: string) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  open,
  onClose,
  profile,
  activeProfileSlot = null,
  activeProfileDisplayName = null,
  activeProfileAvatarId = null,
  onUpdateProfileIdentity,
  onUpdateProfile,
  onSaved,
}) => {
  const todayLocalKey = useLocalDateKey();
  const viewportBounds = useModalViewportLock(open);

  const initialName = useMemo(
    () => activeProfileDisplayName?.trim() || profile.name?.trim() || 'Estudante Tevok',
    [activeProfileDisplayName, profile.name],
  );
  const resolvedAvatar = useMemo(
    () => resolveProfileAvatar(activeProfileAvatarId),
    [activeProfileAvatarId],
  );
  const initialAvatarId = resolvedAvatar.isFallback
    ? PROFILE_AVATAR_CATALOG[0].id
    : resolvedAvatar.id;
  const initialBirthDate = (profile.birthDate ?? '').trim();

  const [editName, setEditName] = useState(initialName);
  const [editAvatarId, setEditAvatarId] = useState(initialAvatarId);
  const [editBirthDate, setEditBirthDate] = useState(initialBirthDate);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Track open transition so background sync prop updates never wipe user typing mid-edit
  const wasOpenRef = useRef(false);
  const mouseDownOnBackdropRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setEditName(initialName);
      setEditAvatarId(initialAvatarId);
      setEditBirthDate(initialBirthDate);
      setErrorMsg('');
    }
    wasOpenRef.current = open;
  }, [open, initialName, initialAvatarId, initialBirthDate]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  const birthDateValidation = useMemo(() => {
    const trimmed = editBirthDate.trim();
    if (!trimmed) return null;
    return validateBirthDate(trimmed);
  }, [editBirthDate, todayLocalKey]);

  const previewAge = useMemo(() => {
    if (!birthDateValidation || !birthDateValidation.ok) return null;
    return computeAgeFromBirthDate(birthDateValidation.isoDate);
  }, [birthDateValidation, todayLocalKey]);

  const createdDateLabel = useMemo(
    () => resolveProfileCreationDateLabel(profile),
    [profile.createdLocalDate, profile.joinedAt],
  );

  if (!open || typeof document === 'undefined') return null;

  const canEditAvatarInCloud = Boolean(activeProfileSlot && onUpdateProfileIdentity);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const normalizedName = normalizeProfileDisplayName(editName);
    if (!normalizedName) {
      setErrorMsg('Informe um nome válido para o perfil.');
      return;
    }

    const trimmedBirth = editBirthDate.trim();
    if (trimmedBirth) {
      const check = validateBirthDate(trimmedBirth);
      if (!check.ok) {
        setErrorMsg(check.error);
        return;
      }
    }

    const nameChanged = normalizedName !== initialName;
    const avatarChanged = canEditAvatarInCloud && editAvatarId !== initialAvatarId;
    const birthDateChanged = trimmedBirth !== initialBirthDate;

    // Avoid redundant writes when nothing actually changed
    if (!nameChanged && !avatarChanged && !birthDateChanged) {
      onClose();
      return;
    }

    if (
      canEditAvatarInCloud &&
      activeProfileSlot &&
      onUpdateProfileIdentity &&
      (nameChanged || avatarChanged)
    ) {
      setSaving(true);
      setErrorMsg('');
      try {
        const result = await onUpdateProfileIdentity(
          activeProfileSlot,
          normalizedName,
          editAvatarId,
          birthDateChanged ? { birthDate: trimmedBirth || null } : undefined,
        );
        if (!result.ok) {
          setErrorMsg(result.error || 'Não foi possível salvar as alterações na nuvem.');
          return;
        }
        onSaved?.('Perfil atualizado com sucesso');
        onClose();
      } finally {
        setSaving(false);
      }
      return;
    }

    const patch: Partial<UserProfile> = {};
    if (nameChanged) patch.name = normalizedName;
    if (birthDateChanged) {
      patch.birthDate = trimmedBirth || undefined;
    }
    onUpdateProfile(patch);
    onSaved?.('Perfil atualizado');
    onClose();
  };

  const backdropStyle: React.CSSProperties | undefined = viewportBounds
    ? {
        top: `${viewportBounds.top}px`,
        height: `${viewportBounds.height}px`,
        bottom: 'auto',
      }
    : undefined;

  const dialogStyle: React.CSSProperties | undefined = viewportBounds
    ? { maxHeight: `${viewportBounds.maxDialogHeight}px` }
    : undefined;

  return createPortal(
    <div
      className="teolearn-modal-viewport bg-slate-950/75 backdrop-blur-sm animate-teolearn-backdrop"
      style={backdropStyle}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-modal-title"
      data-testid="edit-profile-modal"
      onMouseDown={(e) => {
        mouseDownOnBackdropRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (mouseDownOnBackdropRef.current && e.target === e.currentTarget && !saving) {
          onClose();
        }
        mouseDownOnBackdropRef.current = false;
      }}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        style={dialogStyle}
        className="w-full max-w-md max-h-[88dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0F1B2E] border border-white/15 text-white shadow-2xl animate-teolearn-modal"
      >
        {/* Fixed Modal Header */}
        <div className="shrink-0 flex items-start justify-between gap-3 px-5 pt-5 pb-3.5 border-b border-white/10">
          <div className="min-w-0">
            <h2
              id="edit-profile-modal-title"
              className="font-editorial text-xl sm:text-2xl font-semibold text-white"
            >
              Editar perfil
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Personalize nome, ícone e data de nascimento deste perfil.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Fechar janela de edição"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-slate-300 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Internal Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-5">
          {/* Nome */}
          <div className="space-y-1.5">
            <label htmlFor="edit-profile-name" className="block text-xs font-semibold text-slate-200">
              Nome do perfil
            </label>
            <input
              id="edit-profile-name"
              data-testid="edit-profile-name-input"
              type="text"
              maxLength={60}
              value={editName}
              onChange={(e) => {
                setEditName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Ex.: Lucas Almeida"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#091220] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C89E3C]"
              required
            />
          </div>

          {/* Data de nascimento + cálculo automático da idade */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="edit-profile-birthdate"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200"
              >
                <Calendar className="w-3.5 h-3.5 text-[#DFB858]" />
                <span>Data de nascimento</span>
              </label>
              {editBirthDate && (
                <button
                  type="button"
                  onClick={() => {
                    setEditBirthDate('');
                    setErrorMsg('');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remover</span>
                </button>
              )}
            </div>

            <input
              id="edit-profile-birthdate"
              data-testid="edit-profile-birthdate-input"
              type="date"
              min={`${MIN_BIRTH_YEAR}-01-01`}
              max={todayLocalKey}
              value={editBirthDate}
              onChange={(e) => {
                setEditBirthDate(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#091220] border border-white/15 text-sm text-white focus:outline-none focus:border-[#C89E3C] [color-scheme:dark]"
            />

            {previewAge !== null && (
              <div
                data-testid="edit-profile-computed-age"
                className="flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-3 py-2 text-xs text-emerald-200"
              >
                <span>Idade calculada automaticamente</span>
                <strong className="font-mono text-emerald-100 tabular-nums">
                  {previewAge} {previewAge === 1 ? 'ano' : 'anos'}
                </strong>
              </div>
            )}

            {birthDateValidation && !birthDateValidation.ok && (
              <p className="text-xs text-amber-300">{birthDateValidation.error}</p>
            )}

            <p className="flex items-start gap-1.5 text-[11px] text-slate-400 leading-relaxed">
              <Shield className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
              <span>
                Informação privada do seu perfil: a data completa não é exibida publicamente nem
                compartilhada no ranking.
              </span>
            </p>
          </div>

          {/* Avatar */}
          {canEditAvatarInCloud ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">Ícone do perfil</span>
                {resolvedAvatar.isFallback && (
                  <span className="text-[11px] text-[#DFB858]">
                    Escolha um ícone para este perfil
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 min-[360px]:grid-cols-3 gap-2.5">
                {PROFILE_AVATAR_CATALOG.map((av) => {
                  const selected = editAvatarId === av.id;
                  const surface =
                    EDIT_AVATAR_SURFACE_CLASS[av.id] ?? EDIT_AVATAR_SURFACE_CLASS['legacy-fallback'];
                  return (
                    <button
                      key={av.id}
                      type="button"
                      data-testid={`edit-avatar-${av.id}`}
                      onClick={() => setEditAvatarId(av.id)}
                      aria-pressed={selected}
                      className={`relative min-h-[72px] p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 cursor-pointer transition ${
                        selected
                          ? `${surface} ring-2 ring-[#C89E3C]`
                          : 'bg-[#091220] border-white/10 hover:border-white/25 text-slate-300'
                      }`}
                    >
                      {selected && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#DFB858] absolute top-1.5 right-1.5" />
                      )}
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {av.symbol}
                      </span>
                      <span className="text-[11px] font-medium leading-tight text-center">
                        {av.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              A escolha de ícone é salva diretamente nos perfis vinculados à nuvem.
            </p>
          )}

          {/* Preserved creation date info */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/10">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 shrink-0" />
              <span>Criado em {createdDateLabel}</span>
            </span>
            {editBirthDate && formatLocalDateKeyPtBr(editBirthDate) && (
              <span className="font-mono text-slate-400">
                Nasc.: {formatLocalDateKeyPtBr(editBirthDate)}
              </span>
            )}
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-xl px-3 py-2"
            >
              {errorMsg}
            </p>
          )}
        </div>

        {/* Fixed Modal Footer */}
        <div className="shrink-0 flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-white/10 bg-[#0D182A]">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/[0.06] cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            data-testid="edit-profile-save-btn"
            disabled={saving || !editName.trim()}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#C89E3C] text-[#0B1628] text-xs font-bold hover:brightness-105 cursor-pointer disabled:opacity-50"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {saving ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
};
