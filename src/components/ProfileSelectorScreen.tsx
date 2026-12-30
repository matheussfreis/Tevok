import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowRight,
  CloudUpload,
  Cookie,
  Edit3,
  Loader2,
  LogOut,
  MoreVertical,
  Plus,
  Settings,
  ShieldAlert,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { APP_COPYRIGHT, APP_NAME } from '../config/appMeta';
import { TranslationId } from '../types/teolearn';
import {
  CreateProfileInput,
  MAX_PROFILES_PER_ACCOUNT,
  PROFILE_AVATARS,
  ProfileSlot,
  ProfileSummaryCard,
} from '../services/tevokRepository';
import { LegacyLocalSummary } from '../services/legacyMigration';
import { LegalTabId } from './LegalModal';
import { ProfileCreationWizard } from './ProfileCreationWizard';
import { ProfileAvatar } from './ProfileAvatar';
import { ProfilePhotoEditor } from './ProfilePhotoEditor';
import { EditProfileModalExtras } from './EditProfileModal';
import {
  isSafeHttpsPhotoUrl,
  normalizeProfilePhotoMeta,
  type ProfilePhotoDraft,
} from '../utils/profilePhoto';
import { ModalShell } from './ui/ModalShell';
import { TevokBrandMark } from './TevokBrandMark';
import { InteractiveIconButton } from './ui/InteractiveIconButton';

interface ProfileSelectorScreenProps {
  user: User;
  profiles: ProfileSummaryCard[];
  lastUsedSlot?: ProfileSlot | null;
  loadingProfiles: boolean;
  busyAction: string | null;
  errorMsg: string | null;
  legacyData: LegacyLocalSummary | null;
  onSelectProfile: (slot: ProfileSlot) => Promise<void>;
  onCreateProfile: (input: CreateProfileInput, useLegacyMigration?: boolean) => Promise<void>;
  onUpdateProfileIdentity: (
    slot: ProfileSlot,
    displayName: string,
    avatarId: string,
    extras?: EditProfileModalExtras,
  ) => Promise<void>;
  onDeleteProfile: (slot: ProfileSlot) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onDismissLegacyBanner: () => void;
  onSignOut: () => Promise<void>;
  onOpenLegal: (tab: LegalTabId) => void;
  onOpenCookieSettings: () => void;
}

export const ProfileSelectorScreen: React.FC<ProfileSelectorScreenProps> = ({
  user,
  profiles,
  lastUsedSlot = null,
  loadingProfiles,
  busyAction,
  errorMsg,
  legacyData,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfileIdentity,
  onDeleteProfile,
  onDeleteAccount,
  onDismissLegacyBanner,
  onSignOut,
  onOpenLegal,
  onOpenCookieSettings,
}) => {
  const canCreateMore = profiles.length < MAX_PROFILES_PER_ACCOUNT;

  // Profile creation wizard is intentionally hidden until explicitly requested
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardMigrateMode, setWizardMigrateMode] = useState(false);
  const [wizardInitialName, setWizardInitialName] = useState('');
  const [wizardInitialTranslation, setWizardInitialTranslation] = useState<TranslationId>('kja');

  // Menus for secondary actions (keeping selection calm and uncluttered)
  const [openMenuSlot, setOpenMenuSlot] = useState<ProfileSlot | null>(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  // Edit profile modal state
  const [editingProfile, setEditingProfile] = useState<ProfileSummaryCard | null>(null);
  const [editName, setEditName] = useState('');
  const [editAvatarId, setEditAvatarId] = useState<string>(PROFILE_AVATARS[0].id);
  const [editPhotoDraft, setEditPhotoDraft] = useState<ProfilePhotoDraft>({
    source: 'none',
    googlePhotoUrl: undefined,
    customPhotoDataUrl: null,
    rankingThumbDataUrl: null,
    showPhotoInRanking: false,
  });

  // Secure delete profile modal state
  const [deletingProfile, setDeletingProfile] = useState<ProfileSummaryCard | null>(null);
  const [deleteAck, setDeleteAck] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');

  // Secure delete full account modal state
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deleteAccountAck, setDeleteAccountAck] = useState(false);
  const [deleteAccountPhrase, setDeleteAccountPhrase] = useState('');

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (accountMenuRef.current && !accountMenuRef.current.contains(target)) {
        setAccountMenuOpen(false);
      }
      if (!target?.closest('[data-profile-menu-container]')) {
        setOpenMenuSlot(null);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
        setOpenMenuSlot(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleOpenCreateWizard = (withMigration: boolean) => {
    setOpenMenuSlot(null);
    setAccountMenuOpen(false);
    setWizardMigrateMode(withMigration);
    if (withMigration && legacyData?.profileName) {
      setWizardInitialName(legacyData.profileName);
    } else if (profiles.length === 0 && user.displayName) {
      setWizardInitialName(user.displayName.split(' ')[0] || '');
    } else {
      setWizardInitialName('');
    }
    setWizardInitialTranslation(legacyData?.state?.preferences.defaultTranslation || 'kja');
    setWizardOpen(true);
  };

  const handleSubmitCreate = async (input: CreateProfileInput, useLegacyMigration?: boolean) => {
    await onCreateProfile(input, useLegacyMigration);
    setWizardOpen(false);
    setWizardMigrateMode(false);
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile || !editName.trim()) return;
    await onUpdateProfileIdentity(editingProfile.slot, editName.trim(), editAvatarId, {
      photoDraft: editPhotoDraft,
    });
    setEditingProfile(null);
  };

  const canConfirmProfileDelete =
    Boolean(deletingProfile) &&
    deleteAck &&
    deleteConfirmName.trim().toLowerCase() === (deletingProfile?.displayName ?? '').trim().toLowerCase();

  const canConfirmAccountDelete =
    deleteAccountAck && deleteAccountPhrase.trim().toUpperCase() === 'EXCLUIR CONTA';

  // Put last-used profile first without modifying persisted order
  const orderedProfiles = [...profiles].sort((a, b) => {
    if (a.slot === lastUsedSlot) return -1;
    if (b.slot === lastUsedSlot) return 1;
    return 0;
  });

  return (
    <div
      data-testid="profile-selector-screen"
      className="min-h-[100dvh] bg-[#0B1220] text-slate-100 flex flex-col justify-between"
    >
      {/* Clean Top Account Bar */}
      <header className="w-full max-w-3xl mx-auto px-5 sm:px-6 pt-5 pb-4 flex items-center justify-between gap-4 border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <TevokBrandMark
            withContainer
            className="w-8 h-8 shrink-0 rounded-xl shadow-sm"
            title={APP_NAME}
          />
          <span className="font-editorial text-xl font-bold text-white whitespace-nowrap shrink-0">
            Te<span className="text-amber-400">vok</span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0" ref={accountMenuRef}>
          <span className="hidden sm:inline text-xs text-slate-400 truncate max-w-[200px]">
            {user.email}
          </span>
          <div className="relative">
            <button
              type="button"
              data-testid="account-menu-btn"
              aria-label="Gerenciar conta"
              aria-expanded={accountMenuOpen}
              onClick={() => setAccountMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-slate-300" />
              <span>Conta</span>
            </button>

            {accountMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-xl bg-[#111C30] border border-white/12 shadow-2xl p-1.5 z-40 animate-teolearn-dropdown"
              >
                <div className="px-3 py-2 border-b border-white/10 mb-1">
                  <div className="text-xs font-semibold text-white truncate">
                    {user.displayName || 'Conta Google'}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  data-testid="signout-btn"
                  disabled={Boolean(busyAction)}
                  onClick={() => {
                    setAccountMenuOpen(false);
                    void onSignOut();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-xs text-slate-200 hover:bg-white/10 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sair da conta Google</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  disabled={Boolean(busyAction)}
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setDeleteAccountAck(false);
                    setDeleteAccountPhrase('');
                    setShowDeleteAccountModal(true);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-xs text-rose-300 hover:bg-rose-500/15 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Excluir conta completa</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Centered Focus Area */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-6 py-8 sm:py-12 flex flex-col justify-center gap-6">
        <div className="space-y-1.5 text-center sm:text-left">
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-tight">
            {profiles.length === 0 ? 'Bem-vindo ao Tevok' : 'Escolha seu perfil'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {profiles.length === 0
              ? 'Crie seu primeiro perfil para salvar leituras, quizzes e anotações na nuvem.'
              : `${profiles.length} de ${MAX_PROFILES_PER_ACCOUNT} perfis nesta conta · dados totalmente isolados.`}
          </p>
        </div>

        {/* Error feedback */}
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-rose-950/60 border border-rose-500/40 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-rose-200"
          >
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Legacy local data lossless migration banner */}
        {legacyData?.hasLegacyData && canCreateMore && (
          <div
            data-testid="legacy-migration-banner"
            className="rounded-xl bg-amber-500/10 border border-amber-400/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <CloudUpload className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <h2 className="font-semibold text-amber-200">
                  Dados anteriores encontrados neste dispositivo
                </h2>
                <p className="text-slate-300 leading-relaxed">
                  {legacyData.profileName} · {legacyData.xp} XP · {legacyData.totalRecords} registros.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onDismissLegacyBanner}
                className="px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                Agora não
              </button>
              <button
                type="button"
                data-testid="start-legacy-migration-btn"
                onClick={() => handleOpenCreateWizard(true)}
                className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0C1829] text-xs font-bold cursor-pointer"
              >
                Migrar
              </button>
            </div>
          </div>
        )}

        {/* Loading profiles */}
        {loadingProfiles ? (
          <div className="rounded-2xl bg-[#111C30] border border-white/10 p-10 flex flex-col items-center justify-center gap-3 text-slate-300">
            <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
            <span className="text-sm">Carregando perfis...</span>
          </div>
        ) : profiles.length === 0 ? (
          /* Calm Empty State — creation opens the guided wizard intentionally */
          <div className="rounded-2xl bg-[#111C30] border border-white/10 p-8 sm:p-10 text-center space-y-5">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
              <UserPlus className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-sm mx-auto">
              <h2 className="font-editorial text-lg font-bold text-white">
                Nenhum perfil criado ainda
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Em etapas rápidas você escolhe seu nome, foto opcional, tradição cristã, meta diária e tradução bíblica preferida.
              </p>
            </div>
            <button
              type="button"
              data-testid="open-create-profile-btn"
              onClick={() => handleOpenCreateWizard(false)}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Criar meu perfil</span>
            </button>
          </div>
        ) : (
          /* Compact, Calm Profile List Focused on Selection */
          <div className="space-y-3">
            {orderedProfiles.map((p) => {
              const isLastUsed = p.slot === lastUsedSlot;
              const isBusyThis = Boolean(busyAction) && openMenuSlot === null;
              const menuOpen = openMenuSlot === p.slot;

              return (
                <div
                  key={p.slot}
                  data-testid={`profile-card-${p.slot}`}
                  className={`relative rounded-2xl bg-[#111C30] border transition-colors p-4 flex items-center justify-between gap-3 ${
                    isLastUsed
                      ? 'border-amber-400/50'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                >
                  {/* Primary clickable profile summary */}
                  <button
                    type="button"
                    data-testid={`select-profile-${p.slot}`}
                    disabled={Boolean(busyAction)}
                    onClick={() => void onSelectProfile(p.slot)}
                    className="flex-1 min-w-0 flex items-center gap-3.5 text-left cursor-pointer disabled:opacity-60 group"
                  >
                    <ProfileAvatar
                      photoUrl={p.profilePhotoUrl}
                      displayName={p.displayName}
                      size="md"
                      shape="circle"
                      frameId={p.equippedFrameId ?? null}
                      ring
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-editorial text-lg font-bold text-white truncate">
                          {p.displayName}
                        </span>
                        {isLastUsed && (
                          <span className="text-[11px] font-medium text-amber-300 shrink-0">
                            · Último usado
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 truncate tabular-nums">
                        {p.rankTitle} · {p.xp} XP · {p.streakDays}d · {p.defaultTranslation.toUpperCase()}
                      </div>
                    </div>
                  </button>

                  {/* Right Actions: subtle Enter affordance + secondary overflow menu */}
                  <div className="flex items-center gap-1.5 shrink-0" data-profile-menu-container>
                    <button
                      type="button"
                      disabled={Boolean(busyAction)}
                      onClick={() => void onSelectProfile(p.slot)}
                      className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] font-bold text-xs transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isBusyThis && busyAction?.includes('Carregando') ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <span>Entrar</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>

                    <div className="relative">
                      <button
                        type="button"
                        data-testid={`profile-menu-btn-${p.slot}`}
                        aria-label={`Opções do perfil ${p.displayName}`}
                        aria-expanded={menuOpen}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuSlot((curr) => (curr === p.slot ? null : p.slot));
                        }}
                        className="w-9 h-9 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {menuOpen && (
                        <div
                          role="menu"
                          className="absolute right-0 mt-1.5 w-44 rounded-xl bg-[#0D1729] border border-white/15 shadow-2xl p-1 z-30 animate-teolearn-dropdown"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuSlot(null);
                              setEditingProfile(p);
                              setEditName(p.displayName);
                              setEditAvatarId(p.avatarId);
                              const meta = normalizeProfilePhotoMeta(p.photoMeta);
                              const googleCandidate =
                                meta.googlePhotoUrl ??
                                (meta.source === 'google' ? user.photoURL ?? undefined : undefined);
                              setEditPhotoDraft({
                                source: meta.source,
                                googlePhotoUrl: isSafeHttpsPhotoUrl(googleCandidate)
                                  ? googleCandidate
                                  : undefined,
                                customPhotoDataUrl:
                                  meta.source === 'upload' ? p.profilePhotoUrl ?? null : null,
                                rankingThumbDataUrl: null,
                                showPhotoInRanking: meta.showPhotoInRanking,
                              });
                            }}
                            className="w-full px-3 py-2 rounded-lg text-left text-xs text-slate-200 hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Editar perfil</span>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuSlot(null);
                              setDeletingProfile(p);
                              setDeleteAck(false);
                              setDeleteConfirmName('');
                            }}
                            className="w-full px-3 py-2 rounded-lg text-left text-xs text-rose-300 hover:bg-rose-500/15 flex items-center gap-2 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Excluir perfil</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Intentional Create Profile Trigger (hidden form until clicked) */}
            {canCreateMore && (
              <div className="pt-2 flex justify-center sm:justify-start">
                <button
                  type="button"
                  data-testid="open-create-profile-btn"
                  onClick={() => handleOpenCreateWizard(false)}
                  disabled={Boolean(busyAction)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-white/15 hover:border-amber-400/50 hover:bg-white/[0.04] text-xs font-medium text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-4 h-4 text-amber-400" />
                  <span>
                    Criar novo perfil ({MAX_PROFILES_PER_ACCOUNT - profiles.length} restante
                    {MAX_PROFILES_PER_ACCOUNT - profiles.length > 1 ? 's' : ''})
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Step-by-Step Creation Wizard Modal */}
      {wizardOpen && canCreateMore && (
        <ProfileCreationWizard
          initialName={wizardInitialName}
          initialTranslation={wizardInitialTranslation}
          accountGooglePhotoUrl={user.photoURL}
          migrateMode={wizardMigrateMode}
          legacyData={legacyData}
          busy={Boolean(busyAction)}
          onClose={() => {
            setWizardOpen(false);
            setWizardMigrateMode(false);
          }}
          onSubmit={handleSubmitCreate}
        />
      )}

      {/* Edit Profile Modal */}
      <ModalShell
        open={Boolean(editingProfile)}
        onClose={() => setEditingProfile(null)}
        bare
        tone="navy"
        maxWidthClass="max-w-md"
        minZIndex={110}
        ariaLabel="Editar perfil"
      >
        {editingProfile && (
          <form
            onSubmit={(e) => void handleSubmitEdit(e)}
            className="flex flex-col flex-1 min-h-0 p-5 sm:p-6 space-y-4"
          >
            <div className="shrink-0 flex items-center justify-between">
              <h2 className="font-editorial text-lg font-bold text-white">Editar perfil</h2>
              <InteractiveIconButton
                label="Fechar edição"
                tooltipPlacement="bottom"
                onClick={() => setEditingProfile(null)}
                className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </InteractiveIconButton>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="edit-profile-name" className="text-xs font-semibold text-slate-200 block">
                  Nome
                </label>
                <input
                  id="edit-profile-name"
                  type="text"
                  required
                  maxLength={60}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B1424] border border-white/15 focus:border-amber-400 outline-none text-sm text-white"
                />
              </div>
              <ProfilePhotoEditor
                draft={editPhotoDraft}
                displayName={editName}
                accountGooglePhotoUrl={user.photoURL}
                frameId={editingProfile.equippedFrameId ?? null}
                onChange={setEditPhotoDraft}
                showRankingToggle
                compact
              />
            </div>
            <div className="shrink-0 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={Boolean(busyAction) || !editName.trim()}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                Salvar alterações
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      {/* Secure Profile Deletion Modal */}
      <ModalShell
        open={Boolean(deletingProfile)}
        onClose={() => setDeletingProfile(null)}
        bare
        tone="navy"
        maxWidthClass="max-w-md"
        minZIndex={110}
        testId="delete-profile-modal"
        ariaLabel="Excluir perfil"
      >
        {deletingProfile && (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-editorial text-lg font-bold text-white">
                    Excluir perfil
                  </h2>
                  <p className="text-xs text-rose-300">{deletingProfile.displayName}</p>
                </div>
              </div>
              <InteractiveIconButton
                label="Fechar exclusão"
                tooltipPlacement="bottom"
                onClick={() => setDeletingProfile(null)}
                className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </InteractiveIconButton>
            </div>

            <div className="rounded-xl bg-rose-950/50 border border-rose-500/35 p-3.5 text-xs text-rose-200 leading-relaxed">
              Remove definitivamente do Cloud Firestore todo o progresso ({deletingProfile.xp} XP),
              leituras, quizzes, anotações e sermões deste perfil. <strong>Os demais perfis permanecem intactos.</strong>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={deleteAck}
                onChange={(e) => setDeleteAck(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-rose-500 cursor-pointer"
              />
              <span>Entendo que esta exclusão é permanente e irreversível.</span>
            </label>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 block">
                Digite <strong className="text-white">{deletingProfile.displayName}</strong> para confirmar:
              </label>
              <input
                type="text"
                value={deleteConfirmName}
                onChange={(e) => setDeleteConfirmName(e.target.value)}
                placeholder={deletingProfile.displayName}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B1424] border border-rose-500/40 text-sm text-white outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProfile(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!canConfirmProfileDelete || Boolean(busyAction)}
                onClick={async () => {
                  const slot = deletingProfile.slot;
                  await onDeleteProfile(slot);
                  setDeletingProfile(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir perfil</span>
              </button>
            </div>
          </div>
        )}
      </ModalShell>

      {/* Secure Full Account Deletion Modal */}
      <ModalShell
        open={showDeleteAccountModal}
        onClose={() => setShowDeleteAccountModal(false)}
        bare
        tone="navy"
        maxWidthClass="max-w-md"
        minZIndex={110}
        testId="delete-account-modal"
        ariaLabel={`Excluir conta no ${APP_NAME}`}
      >
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-editorial text-lg font-bold text-white">
                  Excluir conta no {APP_NAME}
                </h2>
                <p className="text-xs text-rose-300">{user.email}</p>
              </div>
            </div>
            <InteractiveIconButton
              label="Fechar exclusão de conta"
              tooltipPlacement="bottom"
              onClick={() => setShowDeleteAccountModal(false)}
              className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </InteractiveIconButton>
          </div>

          <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 p-3.5 text-xs text-rose-200 leading-relaxed">
            Solicitará reautenticação no Google e excluirá permanentemente{' '}
            <strong>todos os perfis ({profiles.length})</strong> e dados vinculados ao {APP_NAME}.
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={deleteAccountAck}
              onChange={(e) => setDeleteAccountAck(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-rose-500 cursor-pointer"
            />
            <span>Confirmo que desejo excluir permanentemente minha conta no {APP_NAME}.</span>
          </label>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-300 block">
              Digite <strong className="text-white">EXCLUIR CONTA</strong> para confirmar:
            </label>
            <input
              type="text"
              value={deleteAccountPhrase}
              onChange={(e) => setDeleteAccountPhrase(e.target.value)}
              placeholder="EXCLUIR CONTA"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0B1424] border border-rose-500/40 text-sm text-white outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowDeleteAccountModal(false)}
              className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!canConfirmAccountDelete || Boolean(busyAction)}
              onClick={async () => {
                await onDeleteAccount();
                setShowDeleteAccountModal(false);
              }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Confirmar exclusão</span>
            </button>
          </div>
        </div>
      </ModalShell>

      {/* Discreet Footer */}
      <footer className="w-full max-w-3xl mx-auto px-5 sm:px-6 py-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>{APP_COPYRIGHT}</span>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <button type="button" onClick={() => onOpenLegal('termos')} className="hover:text-amber-300 cursor-pointer">
            Termos de Uso
          </button>
          <button type="button" onClick={() => onOpenLegal('privacidade')} className="hover:text-amber-300 cursor-pointer">
            Privacidade
          </button>
          <button type="button" onClick={() => onOpenLegal('exclusao')} className="hover:text-amber-300 cursor-pointer">
            Exclusão de Dados
          </button>
          <button type="button" onClick={onOpenCookieSettings} className="inline-flex items-center gap-1 hover:text-amber-300 cursor-pointer">
            <Cookie className="w-3 h-3" />
            <span>Cookies</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
