import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, Clock, Loader2, Shield, Trash2, X } from 'lucide-react';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { useModalViewportLock } from '../hooks/useModalViewportLock';
import { ProfileSlot } from '../services/tevokRepository';
import { ReligiousPreference, UserProfile } from '../types/teolearn';
import {
  computeAgeFromBirthDate,
  formatLocalDateKeyPtBr,
  MIN_BIRTH_YEAR,
  normalizeProfileDisplayName,
  PROFILE_AVATAR_CATALOG,
  resolveProfileCreationDateLabel,
  validateBirthDate,
} from '../utils/profileIdentity';
import {
  isSafeHttpsPhotoUrl,
  normalizeProfilePhotoMeta,
  type ProfilePhotoDraft,
} from '../utils/profilePhoto';
import { areReligiousPreferencesEqual } from '../data/religiousTraditionsData';
import {
  getModalStackZIndex,
  isTopMostModal,
  registerModalInStack,
  unregisterModalFromStack,
} from '../utils/modalStack';
import { ProfilePhotoEditor } from './ProfilePhotoEditor';
import { ReligiousPreferenceSelector } from './ReligiousPreferenceSelector';
import { InteractiveIconButton } from './ui/InteractiveIconButton';

export const EDIT_AVATAR_SURFACE_CLASS: Record<string, string> = {
  'scroll-gold': 'bg-[#C89E3C]/15 border-[#C89E3C]/40 text-[#E2C16B]',
  'crown-navy': 'bg-blue-500/15 border-blue-400/35 text-blue-200',
  'olive-emerald': 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200',
  'flame-amber': 'bg-amber-500/15 border-amber-400/35 text-amber-200',
  'anchor-slate': 'bg-slate-500/20 border-slate-400/35 text-slate-200',
  'compass-indigo': 'bg-indigo-500/15 border-indigo-400/35 text-indigo-200',
  'legacy-fallback': 'bg-[#C89E3C]/12 border-[#C89E3C]/35 text-[#E2C16B]',
};

export interface EditProfileModalExtras {
  birthDate?: string | null;
  photoDraft?: ProfilePhotoDraft;
  religiousPreference?: ReligiousPreference | null;
}

export interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  religiousPreference?: ReligiousPreference | null;
  activeProfileSlot?: ProfileSlot | null;
  activeProfileDisplayName?: string | null;
  activeProfileAvatarId?: string | null;
  activeProfilePhotoUrl?: string | null;
  activeRankingThumbDataUrl?: string | null;
  accountGooglePhotoUrl?: string | null;
  equippedFrameId?: string | null;
  initialSection?: 'general' | 'photo' | 'tradition';
  onUpdateProfileIdentity?: (
    slot: ProfileSlot,
    displayName: string,
    avatarId: string,
    extras?: EditProfileModalExtras,
  ) => Promise<{ ok: boolean; error?: string }>;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onUpdateReligiousPreference?: (next: ReligiousPreference | null) => void;
  onSaved?: (message: string) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  open,
  onClose,
  profile,
  religiousPreference = null,
  activeProfileSlot = null,
  activeProfileDisplayName = null,
  activeProfileAvatarId = null,
  activeProfilePhotoUrl = null,
  activeRankingThumbDataUrl = null,
  accountGooglePhotoUrl = null,
  equippedFrameId = null,
  initialSection = 'general',
  onUpdateProfileIdentity,
  onUpdateProfile,
  onUpdateReligiousPreference,
  onSaved,
}) => {
  const todayLocalKey = useLocalDateKey();
  const viewportBounds = useModalViewportLock(open);
  const modalLayerIdRef = useRef(`edit-profile-${Math.random().toString(36).slice(2, 8)}`);
  const [layerZIndex, setLayerZIndex] = useState(90);
  const traditionSectionRef = useRef<HTMLDivElement | null>(null);
  const photoSectionRef = useRef<HTMLDivElement | null>(null);

  const initialName = useMemo(
    () => activeProfileDisplayName?.trim() || profile.name?.trim() || 'Estudante Tevok',
    [activeProfileDisplayName, profile.name],
  );
  const preservedAvatarId = activeProfileAvatarId?.trim() || PROFILE_AVATAR_CATALOG[0].id;
  const initialBirthDate = (profile.birthDate ?? '').trim();

  const buildInitialPhotoDraft = (): ProfilePhotoDraft => {
    const meta = normalizeProfilePhotoMeta(profile.photoMeta);
    const validGoogle = isSafeHttpsPhotoUrl(meta.googlePhotoUrl ?? accountGooglePhotoUrl)
      ? (meta.googlePhotoUrl ?? accountGooglePhotoUrl)!.trim()
      : undefined;
    return {
      source: meta.source,
      googlePhotoUrl: validGoogle,
      customPhotoDataUrl: meta.source === 'upload' ? activeProfilePhotoUrl ?? null : null,
      rankingThumbDataUrl: meta.source === 'upload' ? activeRankingThumbDataUrl ?? null : null,
      showPhotoInRanking: meta.showPhotoInRanking,
    };
  };

  const [editName, setEditName] = useState(initialName);
  const [editBirthDate, setEditBirthDate] = useState(initialBirthDate);
  const [photoDraft, setPhotoDraft] = useState<ProfilePhotoDraft>(buildInitialPhotoDraft);
  const [editReligiousPref, setEditReligiousPref] = useState<ReligiousPreference | null>(
    religiousPreference ?? null,
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const wasOpenRef = useRef(false);
  const mouseDownOnBackdropRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setEditName(initialName);
      setEditBirthDate(initialBirthDate);
      setPhotoDraft(buildInitialPhotoDraft());
      setEditReligiousPref(religiousPreference ?? null);
      setErrorMsg('');
      if (initialSection === 'tradition') {
        window.setTimeout(() => {
          traditionSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else if (initialSection === 'photo') {
        window.setTimeout(() => {
          photoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
    wasOpenRef.current = open;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialName, initialBirthDate, religiousPreference, initialSection]);

  useEffect(() => {
    if (!open) return;
    const layerId = modalLayerIdRef.current;
    registerModalInStack(layerId, () => {
      if (!saving) onClose();
    });
    setLayerZIndex(getModalStackZIndex(layerId, 90));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && isTopMostModal(layerId)) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unregisterModalFromStack(layerId);
    };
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

  const canSaveToCloud = Boolean(activeProfileSlot && onUpdateProfileIdentity);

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

    const initialPhoto = buildInitialPhotoDraft();
    const nameChanged = normalizedName !== initialName;
    const birthDateChanged = trimmedBirth !== initialBirthDate;
    const photoChanged =
      photoDraft.source !== initialPhoto.source ||
      photoDraft.showPhotoInRanking !== initialPhoto.showPhotoInRanking ||
      photoDraft.googlePhotoUrl !== initialPhoto.googlePhotoUrl ||
      photoDraft.customPhotoDataUrl !== initialPhoto.customPhotoDataUrl;
    const religiousChanged = !areReligiousPreferencesEqual(
      editReligiousPref,
      religiousPreference,
    );

    if (!nameChanged && !birthDateChanged && !photoChanged && !religiousChanged) {
      onClose();
      return;
    }

    if (canSaveToCloud && activeProfileSlot && onUpdateProfileIdentity) {
      setSaving(true);
      setErrorMsg('');
      try {
        const extras: EditProfileModalExtras = {};
        if (birthDateChanged) extras.birthDate = trimmedBirth || null;
        if (photoChanged) extras.photoDraft = photoDraft;
        if (religiousChanged) extras.religiousPreference = editReligiousPref ?? null;

        const result = await onUpdateProfileIdentity(
          activeProfileSlot,
          normalizedName,
          preservedAvatarId,
          extras,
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
    if (photoChanged) {
      patch.photoMeta = {
        source: photoDraft.source,
        ...(photoDraft.source === 'google' && photoDraft.googlePhotoUrl
          ? { googlePhotoUrl: photoDraft.googlePhotoUrl }
          : {}),
        showPhotoInRanking: photoDraft.showPhotoInRanking,
        updatedAtIso: new Date().toISOString(),
      };
    }
    if (Object.keys(patch).length > 0) {
      onUpdateProfile(patch);
    }
    if (religiousChanged && onUpdateReligiousPreference) {
      onUpdateReligiousPreference(editReligiousPref ?? null);
    }
    onSaved?.('Perfil atualizado');
    onClose();
  };

  const backdropStyle: React.CSSProperties = viewportBounds
    ? {
        top: `${viewportBounds.top}px`,
        height: `${viewportBounds.height}px`,
        bottom: 'auto',
        zIndex: layerZIndex,
      }
    : { zIndex: layerZIndex };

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
        className="w-full max-w-lg max-h-[88dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0F1B2E] border border-white/15 text-white shadow-2xl animate-teolearn-modal dark"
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
              Personalize foto, nome, tradição cristã e preferências de privacidade.
            </p>
          </div>
          <InteractiveIconButton
            label="Fechar edição"
            tooltipPlacement="bottom"
            disabled={saving}
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-slate-300 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </InteractiveIconButton>
        </div>

        {/* Scrollable Internal Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-5">
          {/* Foto de Perfil (substitui antigos ícones de emoji) */}
          <div ref={photoSectionRef} className="space-y-2">
            <span className="block text-xs font-semibold text-slate-200">Foto de perfil</span>
            <ProfilePhotoEditor
              draft={photoDraft}
              displayName={editName}
              accountGooglePhotoUrl={accountGooglePhotoUrl}
              frameId={equippedFrameId ?? profile.equippedFrameId ?? null}
              onChange={setPhotoDraft}
              showRankingToggle
              compact
            />
          </div>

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

          {/* Tradição Cristã (Opcional · Dado Sensível LGPD) */}
          <div ref={traditionSectionRef} className="pt-1 border-t border-white/10">
            <ReligiousPreferenceSelector
              value={editReligiousPref}
              onChange={setEditReligiousPref}
              showVisibilityControl
              compact
            />
          </div>

          {/* Data de nascimento + cálculo automático da idade */}
          <div className="space-y-2 pt-1 border-t border-white/10">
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
