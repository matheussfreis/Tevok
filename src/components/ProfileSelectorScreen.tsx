import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  CloudUpload,
  Cookie,
  Edit3,
  Flame,
  Loader2,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { APP_COPYRIGHT, APP_NAME } from '../config/appMeta';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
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

interface ProfileSelectorScreenProps {
  user: User;
  profiles: ProfileSummaryCard[];
  loadingProfiles: boolean;
  busyAction: string | null;
  errorMsg: string | null;
  legacyData: LegacyLocalSummary | null;
  onSelectProfile: (slot: ProfileSlot) => Promise<void>;
  onCreateProfile: (input: CreateProfileInput, useLegacyMigration?: boolean) => Promise<void>;
  onUpdateProfileIdentity: (slot: ProfileSlot, displayName: string, avatarId: string) => Promise<void>;
  onDeleteProfile: (slot: ProfileSlot) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onDismissLegacyBanner: () => void;
  onSignOut: () => Promise<void>;
  onOpenLegal: (tab: LegalTabId) => void;
  onOpenCookieSettings: () => void;
}

const FEATURED_TRANSLATION_IDS: TranslationId[] = ['kja', 'nvi', 'ntlh', 'arc', 'ara', 'nvt'];

export const ProfileSelectorScreen: React.FC<ProfileSelectorScreenProps> = ({
  user,
  profiles,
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
  const [showCreateForm, setShowCreateForm] = useState(profiles.length === 0);
  const [migrateMode, setMigrateMode] = useState(false);

  // Create form state
  const [newName, setNewName] = useState(
    profiles.length === 0 ? (user.displayName?.split(' ')[0] || '') : '',
  );
  const [newAvatarId, setNewAvatarId] = useState<string>(PROFILE_AVATARS[0].id);
  const [newTranslation, setNewTranslation] = useState<TranslationId>('kja');
  const [newDailyMinutes, setNewDailyMinutes] = useState<number>(15);
  const [showAllTranslations, setShowAllTranslations] = useState(false);

  // Edit profile modal state
  const [editingProfile, setEditingProfile] = useState<ProfileSummaryCard | null>(null);
  const [editName, setEditName] = useState('');
  const [editAvatarId, setEditAvatarId] = useState<string>(PROFILE_AVATARS[0].id);

  // Secure delete profile modal state
  const [deletingProfile, setDeletingProfile] = useState<ProfileSummaryCard | null>(null);
  const [deleteAck, setDeleteAck] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');

  // Secure delete full account modal state
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deleteAccountAck, setDeleteAccountAck] = useState(false);
  const [deleteAccountPhrase, setDeleteAccountPhrase] = useState('');

  const featuredTranslations = useMemo(
    () =>
      FEATURED_TRANSLATION_IDS.map((id) => ALL_TRANSLATIONS.find((t) => t.id === id)).filter(
        (t): t is (typeof ALL_TRANSLATIONS)[number] => Boolean(t),
      ),
    [],
  );

  const otherTranslations = useMemo(
    () => ALL_TRANSLATIONS.filter((t) => !FEATURED_TRANSLATION_IDS.includes(t.id)),
    [],
  );

  const handleOpenCreate = (withMigration: boolean) => {
    setMigrateMode(withMigration);
    if (withMigration && legacyData?.profileName) {
      setNewName(legacyData.profileName);
    } else if (profiles.length === 0 && user.displayName) {
      setNewName(user.displayName.split(' ')[0] || '');
    } else {
      setNewName('');
    }
    setNewTranslation(legacyData?.state?.preferences.defaultTranslation || 'kja');
    setShowCreateForm(true);
  };

  const handleSubmitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !canCreateMore) return;
    await onCreateProfile(
      {
        displayName: newName.trim(),
        avatarId: newAvatarId,
        defaultTranslation: newTranslation,
        dailyMinutes: newDailyMinutes,
      },
      migrateMode,
    );
    setShowCreateForm(false);
    setMigrateMode(false);
    setNewName('');
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile || !editName.trim()) return;
    await onUpdateProfileIdentity(editingProfile.slot, editName.trim(), editAvatarId);
    setEditingProfile(null);
  };

  const canConfirmProfileDelete =
    Boolean(deletingProfile) &&
    deleteAck &&
    deleteConfirmName.trim().toLowerCase() === (deletingProfile?.displayName ?? '').trim().toLowerCase();

  const canConfirmAccountDelete =
    deleteAccountAck && deleteAccountPhrase.trim().toUpperCase() === 'EXCLUIR CONTA';

  const getAvatarMeta = (id: string) =>
    PROFILE_AVATARS.find((a) => a.id === id) ?? PROFILE_AVATARS[0];

  return (
    <div
      data-testid="profile-selector-screen"
      className="min-h-[100dvh] bg-[#0C1829] text-white flex flex-col justify-between"
    >
      {/* Top Account Bar */}
      <header className="w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <img
            src="/icon.svg"
            alt={APP_NAME}
            className="w-10 h-10 rounded-xl border border-amber-400/40 bg-[#12233B] object-contain"
          />
          <div>
            <span className="font-editorial text-xl font-bold text-white leading-none block">
              Te<span className="text-amber-400">vok</span>
            </span>
            <span className="text-[11px] text-slate-300">
              {user.displayName || 'Conta Google'} · {user.email}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDeleteAccountAck(false);
              setDeleteAccountPhrase('');
              setShowDeleteAccountModal(true);
            }}
            disabled={Boolean(busyAction)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/35 text-rose-300 hover:bg-rose-500/15 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Excluir conta</span>
          </button>
          <button
            type="button"
            data-testid="signout-btn"
            disabled={Boolean(busyAction)}
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
              Perfis da Conta ({profiles.length} de {MAX_PROFILES_PER_ACCOUNT})
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-white mt-1">
              {profiles.length === 0 ? 'Crie seu primeiro perfil no Tevok' : 'Quem vai estudar agora?'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Cada perfil possui histórico, XP, ranks, anotações, diário e sermões completamente separados na nuvem.
            </p>
          </div>
          {profiles.length > 0 && canCreateMore && !showCreateForm && (
            <button
              type="button"
              data-testid="open-create-profile-btn"
              onClick={() => handleOpenCreate(false)}
              disabled={Boolean(busyAction)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] text-xs sm:text-sm font-bold cursor-pointer shrink-0 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>Novo perfil ({MAX_PROFILES_PER_ACCOUNT - profiles.length} restante{MAX_PROFILES_PER_ACCOUNT - profiles.length > 1 ? 's' : ''})</span>
            </button>
          )}
        </div>

        {/* Error feedback */}
        {errorMsg && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-950/60 border border-rose-500/45 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-rose-200"
          >
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Legacy local data lossless migration banner */}
        {legacyData?.hasLegacyData && canCreateMore && (
          <div
            data-testid="legacy-migration-banner"
            className="rounded-2xl bg-amber-500/15 border border-amber-400/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                <CloudUpload className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-amber-200">
                  Encontramos dados anteriores neste dispositivo
                </h2>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Perfil local <strong>{legacyData.profileName}</strong> · {legacyData.xp} XP ·{' '}
                  {legacyData.readChaptersCount} capítulos lidos · {legacyData.notesCount} anotações ·{' '}
                  {legacyData.sermonsCount} sermões. Podemos migrar tudo com verificação de integridade para um perfil na nuvem sem perdas.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onDismissLegacyBanner}
                className="px-3 py-2 rounded-xl border border-white/20 text-xs text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                Agora não
              </button>
              <button
                type="button"
                data-testid="start-legacy-migration-btn"
                onClick={() => handleOpenCreate(true)}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] text-xs font-bold cursor-pointer"
              >
                Migrar para a nuvem
              </button>
            </div>
          </div>
        )}

        {/* Loading profiles */}
        {loadingProfiles ? (
          <div className="rounded-2xl bg-[#112238] border border-white/10 p-10 flex flex-col items-center justify-center gap-3 text-slate-300">
            <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
            <span className="text-sm">Carregando seus perfis na nuvem...</span>
          </div>
        ) : (
          <>
            {/* Existing Profile Cards */}
            {profiles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {profiles.map((p) => {
                  const avatar = getAvatarMeta(p.avatarId);
                  const isBusyThis = busyAction === `select-${p.slot}`;
                  return (
                    <div
                      key={p.slot}
                      data-testid={`profile-card-${p.slot}`}
                      className="rounded-2xl bg-[#112238] border border-white/12 hover:border-amber-400/50 transition-all p-5 flex flex-col justify-between gap-4 shadow-xl"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border border-white/15"
                              style={{ backgroundColor: `${avatar.accent}28` }}
                            >
                              {avatar.symbol}
                            </div>
                            <div className="min-w-0">
                              <h2 className="font-editorial text-lg font-bold text-white truncate">
                                {p.displayName}
                              </h2>
                              <p className="text-[11px] text-amber-300 truncate">{p.rankTitle}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label={`Editar perfil ${p.displayName}`}
                              onClick={() => {
                                setEditingProfile(p);
                                setEditName(p.displayName);
                                setEditAvatarId(p.avatarId);
                              }}
                              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Excluir perfil ${p.displayName}`}
                              onClick={() => {
                                setDeletingProfile(p);
                                setDeleteAck(false);
                                setDeleteConfirmName('');
                              }}
                              className="w-8 h-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-300 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                          <div className="rounded-xl bg-[#0C1829]/80 px-2 py-2 border border-white/5">
                            <div className="text-amber-300 font-mono font-bold">{p.xp}</div>
                            <div className="text-slate-400">XP</div>
                          </div>
                          <div className="rounded-xl bg-[#0C1829]/80 px-2 py-2 border border-white/5">
                            <div className="text-white font-mono font-bold inline-flex items-center gap-0.5">
                              <Flame className="w-3 h-3 text-amber-400" />
                              {p.streakDays}d
                            </div>
                            <div className="text-slate-400">Sequência</div>
                          </div>
                          <div className="rounded-xl bg-[#0C1829]/80 px-2 py-2 border border-white/5">
                            <div className="text-white font-mono font-bold uppercase">
                              {p.defaultTranslation}
                            </div>
                            <div className="text-slate-400">Bíblia</div>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        data-testid={`select-profile-${p.slot}`}
                        disabled={Boolean(busyAction)}
                        onClick={() => void onSelectProfile(p.slot)}
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {isBusyThis ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Abrindo perfil...</span>
                          </>
                        ) : (
                          <>
                            <span>Entrar neste perfil</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {!canCreateMore && (
              <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-xs text-slate-300 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  Você atingiu o limite máximo de <strong>3 perfis por conta Google</strong>. Para criar um novo, exclua primeiro um perfil existente.
                </span>
              </div>
            )}

            {/* Create Profile Form */}
            {(showCreateForm || profiles.length === 0) && canCreateMore && (
              <form
                onSubmit={(e) => void handleSubmitCreate(e)}
                data-testid="create-profile-form"
                className="rounded-3xl bg-[#112238] border border-amber-400/35 p-5 sm:p-6 space-y-5 shadow-2xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                      <UserPlus className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="font-editorial text-xl font-bold text-white">
                        {migrateMode ? 'Migrar dados locais para novo perfil' : 'Criar novo perfil de estudo'}
                      </h2>
                      <p className="text-xs text-slate-300">
                        Rápido e acessível — sem testes iniciais. Tradução padrão: KJA.
                      </p>
                    </div>
                  </div>
                  {profiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false);
                        setMigrateMode(false);
                      }}
                      className="w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {migrateMode && legacyData?.hasLegacyData && (
                  <div className="rounded-xl bg-emerald-950/50 border border-emerald-500/40 p-3 text-xs text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Serão migrados <strong>{legacyData.xp} XP</strong> e{' '}
                      <strong>{legacyData.totalRecords} registros</strong> do armazenamento local com verificação automática na nuvem.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="profile-name-input" className="text-xs font-semibold text-amber-200 block">
                      Nome do perfil
                    </label>
                    <input
                      id="profile-name-input"
                      type="text"
                      required
                      maxLength={60}
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Ex.: Matheus, Ana, Estudo Familiar..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C1829] border border-white/15 focus:border-amber-400 outline-none text-sm text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-amber-200 block">
                      Meta diária de estudo
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[10, 15, 20, 30].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setNewDailyMinutes(mins)}
                          className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                            newDailyMinutes === mins
                              ? 'bg-amber-400 text-[#0C1829] border-amber-400'
                              : 'bg-[#0C1829] text-slate-300 border-white/15 hover:border-amber-400/50'
                          }`}
                        >
                          {mins} min
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Avatar selector */}
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-amber-200 block">Escolha um emblema</span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {PROFILE_AVATARS.map((av) => (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setNewAvatarId(av.id)}
                        className={`p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                          newAvatarId === av.id
                            ? 'bg-amber-400/20 border-amber-400 text-white'
                            : 'bg-[#0C1829]/80 border-white/10 text-slate-300 hover:border-white/30'
                        }`}
                      >
                        <span className="text-xl block">{av.symbol}</span>
                        <span className="text-[10px] mt-1 block truncate">{av.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Translation selector with simple descriptions (KJA default) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-200 inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Tradução bíblica padrão</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAllTranslations((v) => !v)}
                      className="text-[11px] text-amber-300 hover:underline cursor-pointer"
                    >
                      {showAllTranslations ? 'Mostrar principais' : `Ver todas (${ALL_TRANSLATIONS.length})`}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {(showAllTranslations ? [...featuredTranslations, ...otherTranslations] : featuredTranslations).map((tr) => {
                      const active = newTranslation === tr.id;
                      return (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => setNewTranslation(tr.id)}
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                            active
                              ? 'bg-amber-400/15 border-amber-400 text-white'
                              : 'bg-[#0C1829]/70 border-white/10 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold">
                              {tr.short} {tr.id === 'kja' ? '· Padrão' : ''}
                            </span>
                            <span className="text-[10px] text-amber-300/90 truncate">{tr.style}</span>
                          </div>
                          <p className="text-[11px] text-slate-300/90 leading-snug line-clamp-2">
                            {tr.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  {profiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false);
                        setMigrateMode(false);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                  <button
                    type="submit"
                    data-testid="submit-create-profile-btn"
                    disabled={Boolean(busyAction) || !newName.trim()}
                    className="min-h-[46px] px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] font-bold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {busyAction === 'create' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Salvando na nuvem...</span>
                      </>
                    ) : (
                      <>
                        <span>{migrateMode ? 'Criar perfil e migrar dados' : 'Criar perfil e começar'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </main>

      {/* Edit Profile Modal */}
      {editingProfile && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={(e) => void handleSubmitEdit(e)}
            className="w-full max-w-md rounded-3xl bg-[#112238] border border-amber-400/35 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-lg font-bold text-white">Editar perfil</h2>
              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-amber-200 block">Nome</label>
              <input
                type="text"
                required
                maxLength={60}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C1829] border border-white/15 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {PROFILE_AVATARS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setEditAvatarId(av.id)}
                  className={`p-2 rounded-xl border text-center cursor-pointer ${
                    editAvatarId === av.id
                      ? 'bg-amber-400/20 border-amber-400'
                      : 'bg-[#0C1829]/80 border-white/10'
                  }`}
                >
                  <span className="text-lg block">{av.symbol}</span>
                  <span className="text-[10px]">{av.label}</span>
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={Boolean(busyAction) || !editName.trim()}
                className="px-4 py-2 rounded-xl bg-amber-400 text-[#0C1829] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                Salvar alterações
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Secure Profile Deletion Modal (Double confirmation + type profile name) */}
      {deletingProfile && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="delete-profile-modal"
          className="fixed inset-0 z-[110] bg-navy-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#112238] border border-rose-500/45 p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-editorial text-lg font-bold text-white">
                    Excluir perfil permanentemente
                  </h2>
                  <p className="text-xs text-rose-300">{deletingProfile.displayName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeletingProfile(null)}
                className="w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-rose-950/50 border border-rose-500/35 p-3.5 text-xs text-rose-200 leading-relaxed">
              Esta ação removerá definitivamente do Cloud Firestore todo o progresso ({deletingProfile.xp} XP), histórico de leituras, quizzes, anotações, diário e sermões deste perfil. <strong>Os demais perfis da sua conta não serão afetados.</strong>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={deleteAck}
                onChange={(e) => setDeleteAck(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-rose-500 cursor-pointer"
              />
              <span>Entendo que a exclusão deste perfil é permanente e não poderá ser desfeita.</span>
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C1829] border border-rose-500/40 text-sm text-white outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProfile(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold cursor-pointer"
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
                {busyAction === `delete-${deletingProfile.slot}` ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Excluindo...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir perfil</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Secure Full Account Deletion Modal */}
      {showDeleteAccountModal && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="delete-account-modal"
          className="fixed inset-0 z-[110] bg-navy-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#112238] border border-rose-500/50 p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-editorial text-lg font-bold text-white">
                    Excluir conta completa no {APP_NAME}
                  </h2>
                  <p className="text-xs text-rose-300">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteAccountModal(false)}
                className="w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 p-3.5 text-xs text-rose-200 leading-relaxed">
              Esta ação solicitará sua reautenticação no Google e excluirá permanentemente <strong>todos os perfis ({profiles.length})</strong>, todos os dados de estudo na nuvem, registros privados e o vínculo da sua conta no {APP_NAME} (sem afetar sua conta Google em outros serviços).
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={deleteAccountAck}
                onChange={(e) => setDeleteAccountAck(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-rose-500 cursor-pointer"
              />
              <span>Confirmo que desejo excluir permanentemente minha conta e todos os perfis no {APP_NAME}.</span>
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C1829] border border-rose-500/40 text-sm text-white outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteAccountModal(false)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold cursor-pointer"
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
                {busyAction === 'delete-account' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Excluindo conta...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirmar exclusão</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>{APP_COPYRIGHT}</span>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <button type="button" onClick={() => onOpenLegal('termos')} className="hover:text-amber-300 cursor-pointer">
            Termos de Uso
          </button>
          <button type="button" onClick={() => onOpenLegal('privacidade')} className="hover:text-amber-300 cursor-pointer">
            Privacidade (LGPD)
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
