import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Bug,
  Check,
  ChevronDown,
  ChevronUp,
  Database,
  Download,
  Headphones,
  Info,
  LogOut,
  Moon,
  Palette,
  Pencil,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Sun,
  Trash2,
  UserCircle2,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import { computeRetentionProfile } from '../engine/adaptiveEngine';
import { playSoundCue } from '../engine/soundEffects';
import {
  NOTIFICATION_CATEGORY_META,
  sanitizeNotificationPreferences,
} from '../engine/notificationPrefs';
import { APP_COPYRIGHT_FULL, APP_VERSION_LABEL } from '../config/appMeta';
import { UsePwaResult } from '../hooks/usePWA';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { ProfileSlot } from '../services/tevokRepository';
import { globalLeaderboardLoader } from '../services/leaderboardService';
import { makeLeaderboardEntryId } from '../utils/leaderboard';
import {
  computeAgeFromBirthDate,
  resolveProfileCreationDateLabel,
} from '../utils/profileIdentity';
import { formatReligiousPreferenceLabel } from '../data/religiousTraditionsData';
import {
  normalizeProfilePhotoMeta,
  resolveEffectiveProfilePhoto,
} from '../utils/profilePhoto';
import { EditProfileModal, type EditProfileModalExtras } from './EditProfileModal';
import { BugReportModal } from './BugReportModal';
import { SupportCenterModal } from './SupportCenterModal';
import { AppReviewModal } from './AppReviewModal';
import { ProfileAvatar } from './ProfileAvatar';
import { InteractiveIconButton } from './ui/InteractiveIconButton';
import { PWAInstallButton } from './PWAInstallButton';
import { createDefaultPwaSnapshot } from '../utils/pwaManager';
import { LegalTabId } from './LegalModal';
import {
  buildRatedAppReviewPromptState,
  type AppReviewPromptState,
} from '../utils/qualityFeedback';
import {
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
} from '../utils/profileFrames';
import {
  AppPreferences,
  DensityMode,
  FontFamilyMode,
  LessonPaceMode,
  LineHeightMode,
  NotificationIntervalMinutes,
  PaperTone,
  ReligiousPreference,
  TeolearnState,
  TranslationId,
  VersesPerSlide,
} from '../types/teolearn';

const POPULAR_TRANSLATION_IDS: TranslationId[] = ['kja', 'nvi', 'arc', 'ara', 'acf', 'naa', 'ntlh'];

interface SettingsModuleProps {
  state: TeolearnState;
  pwa?: UsePwaResult;
  isAdmin?: boolean;
  activeAccountUid?: string | null;
  activeProfileSlot?: ProfileSlot | null;
  activeProfileDisplayName?: string | null;
  activeProfileAvatarId?: string | null;
  activeProfilePhotoUrl?: string | null;
  activeRankingThumbDataUrl?: string | null;
  accountGooglePhotoUrl?: string | null;
  onUpdateProfileIdentity?: (
    slot: ProfileSlot,
    displayName: string,
    avatarId: string,
    extras?: EditProfileModalExtras,
  ) => Promise<{ ok: boolean; error?: string }>;
  onUpdateReligiousPreference?: (next: ReligiousPreference | null) => void;
  onUpdateAppReviewPromptState?: (next: AppReviewPromptState) => void;
  onOpenAdminPanel?: () => void;
  onBack: () => void;
  onUpdatePreferences: (partial: Partial<AppPreferences>) => void;
  onUpdateProfile: (partial: Partial<TeolearnState['profile']>) => void;
  onResetAll: () => void;
  onOpenTutorial?: () => void;
  onSwitchProfile?: () => void;
  onSignOut?: () => void;
  onOpenLegal?: (tab: LegalTabId) => void;
  onOpenCookieSettings?: () => void;
}

interface SwitchRowProps {
  title: string;
  description: string;
  checked: boolean;
  ariaLabel: string;
  onToggle: () => void;
  icon?: React.ReactNode;
}

const SwitchRow: React.FC<SwitchRowProps> = ({
  title,
  description,
  checked,
  ariaLabel,
  onToggle,
  icon,
}) => (
  <div className="py-3 flex items-center justify-between gap-4">
    <div className="min-w-0">
      <div className="text-sm font-medium text-slate-900 dark:text-white inline-flex items-center gap-1.5">
        {icon}
        <span>{title}</span>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
        checked ? 'bg-navy-900 dark:bg-[#C89E3C]' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform shadow-sm ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  </div>
);

interface CollapsibleSectionProps {
  id: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  expanded: boolean;
  onToggle: () => void;
  rightBadge?: React.ReactNode;
  children: React.ReactNode;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  id,
  icon,
  title,
  subtitle,
  expanded,
  onToggle,
  rightBadge,
  children,
}) => (
  <section
    data-testid={`settings-section-${id}`}
    className="bg-white dark:bg-[#0E1A2E] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden"
  >
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onToggle}
      className="w-full px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer min-h-[60px]"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-[#A77D20] dark:text-[#DFB858] shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight truncate">
            {title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5 truncate">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {rightBadge}
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </div>
    </button>

    {expanded && (
      <div className="px-4 pb-4 pt-2 sm:px-5 sm:pb-5 border-t border-slate-100 dark:border-white/10 space-y-4">
        {children}
      </div>
    )}
  </section>
);

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  state,
  pwa,
  isAdmin = false,
  activeAccountUid = null,
  activeProfileSlot = null,
  activeProfileDisplayName = null,
  activeProfileAvatarId = null,
  activeProfilePhotoUrl = null,
  activeRankingThumbDataUrl = null,
  accountGooglePhotoUrl = null,
  onUpdateProfileIdentity,
  onUpdateReligiousPreference,
  onUpdateAppReviewPromptState,
  onOpenAdminPanel,
  onBack,
  onUpdatePreferences,
  onUpdateProfile,
  onResetAll,
  onOpenTutorial,
  onSwitchProfile,
  onSignOut,
  onOpenLegal,
  onOpenCookieSettings,
}) => {
  // Progressive disclosure: secondary and advanced controls start collapsed
  const [showMoreTypography, setShowMoreTypography] = useState(false);
  const [showMoreReading, setShowMoreReading] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);
  const [openAccount, setOpenAccount] = useState(false);
  const [openStorage, setOpenStorage] = useState(false);
  const [openAdvanced, setOpenAdvanced] = useState(false);
  const [showSoundTests, setShowSoundTests] = useState(false);

  // Edit profile & quality/support modal states
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [bugReportOpen, setBugReportOpen] = useState(false);
  const [supportCenterOpen, setSupportCenterOpen] = useState(false);
  const [appReviewOpen, setAppReviewOpen] = useState(false);

  // Intentional friction confirmations for sensitive / destructive actions
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingRankingVisibility, setPendingRankingVisibility] = useState<'visible' | 'anonymous' | null>(null);
  const [savedNotice, setSavedNotice] = useState('');

  const todayLocalKey = useLocalDateKey();
  const pwaSnapshot = pwa?.snapshot ?? createDefaultPwaSnapshot();
  const { preferences, profile } = state;
  const photoMeta = normalizeProfilePhotoMeta(profile.photoMeta);
  const effectivePhoto = resolveEffectiveProfilePhoto({
    photoMeta,
    customPhotoDataUrl: activeProfilePhotoUrl,
    accountGooglePhotoUrl,
  });
  // Cached-only global ranking position (0 Firestore reads)
  const [cachedRankingPos, setCachedRankingPos] = useState<number | null>(null);
  const [rankingResolved, setRankingResolved] = useState(false);
  useEffect(() => {
    let active = true;
    if (!activeAccountUid || !activeProfileSlot) {
      setCachedRankingPos(null);
      setRankingResolved(false);
      return;
    }
    const viewerEntryId = makeLeaderboardEntryId(activeAccountUid, activeProfileSlot);
    const refresh = () => {
      void globalLeaderboardLoader.getCachedOnly(viewerEntryId).then((res) => {
        if (!active) return;
        setCachedRankingPos(res?.currentUserEntry?.position ?? null);
        setRankingResolved(res?.fetchedAtMs != null);
      });
    };
    refresh();
    const unsub = globalLeaderboardLoader.subscribe(refresh);
    return () => {
      active = false;
      unsub();
    };
  }, [activeAccountUid, activeProfileSlot]);

  const frameInventory = resolveProfileFrameInventory({
    xp: state.xp,
    unlockedAchievementIds: state.unlockedAchievementIds,
    specialRecognitionIds: state.specialRecognitionIds,
    persistedUnlockedFrameIds: state.unlockedFrameIds,
    currentRankingPosition: cachedRankingPos,
    activityState: state,
    accountProfile: state.profile,
  });
  const effectiveFrame = resolveEffectiveProfileFrame({
    equippedFrameId: profile.equippedFrameId,
    fallbackPermanentFrameId: profile.fallbackPermanentFrameId,
    inventory: frameInventory,
    currentRankingPosition: cachedRankingPos,
    hideRankingBadge: Boolean(profile.hideRankingBadgeOnProfile),
    rankingStatusResolved: rankingResolved,
  }).activeFrame;
  const religiousLabel = formatReligiousPreferenceLabel(state.religiousPreference);
  const activeName =
    activeProfileDisplayName?.trim() || profile.name?.trim() || 'Estudante Tevok';
  const createdDateLabel = resolveProfileCreationDateLabel(profile);
  const computedAge = computeAgeFromBirthDate(profile.birthDate);
  void todayLocalKey;
  const retention = computeRetentionProfile(state.attempts, state.reviews, preferences.lessonPace);
  const activeTranslation =
    ALL_TRANSLATIONS.find((t) => t.id === preferences.defaultTranslation) ?? ALL_TRANSLATIONS[0];

  const notify = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(''), 2200);
  };

  const handleToggle = (
    key:
      | 'glossaryPopovers'
      | 'scripturePopovers'
      | 'entityPopovers'
      | 'originalWordPopovers'
      | 'soundEffects'
      | 'periodicReminders'
      | 'quietDuringReading'
      | 'autoShowRewardModal'
  ) => {
    const current = Boolean(preferences[key] ?? true);
    const nextVal = !current;
    onUpdatePreferences({ [key]: nextVal });
    if (key === 'soundEffects' && nextVal) {
      playSoundCue('achievement', true);
    } else if (key === 'periodicReminders' && nextVal) {
      playSoundCue('notification', preferences.soundEffects);
    } else {
      playSoundCue('tap', preferences.soundEffects);
    }
    notify('Preferência salva');
  };

  const notifSummary = [
    preferences.soundEffects ? 'Sons ativos' : 'Sons desativados',
    preferences.periodicReminders ?? true
      ? (preferences.reminderIntervalMinutes ?? 20) === 0
        ? 'Lembretes pausados'
        : `Lembretes ${preferences.reminderIntervalMinutes ?? 20} min`
      : 'Sem lembretes',
  ].join(' · ');

  return (
    <div className="max-w-3xl mx-auto space-y-3.5 pb-10">
      {/* Compact Header */}
      <header className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <InteractiveIconButton
            label="Voltar"
            description="Retornar à tela anterior"
            tooltipPlacement="bottom"
            onClick={onBack}
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1A2E] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </InteractiveIconButton>
          <div className="min-w-0">
            <h1 className="font-editorial text-xl sm:text-2xl font-semibold leading-tight text-slate-900 dark:text-white truncate">
              Configurações
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Essenciais visíveis; opções secundárias organizadas por categoria.
            </p>
          </div>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-medium shrink-0">
            <Check className="w-3.5 h-3.5" />
            <span>{savedNotice}</span>
          </span>
        )}
      </header>

      {/* === ESSENCIAIS (visíveis inicialmente) === */}

      {/* 0. Perfil ativo — Acesso direto a Editar perfil */}
      <section
        data-testid="settings-profile-summary"
        className="bg-white dark:bg-[#0E1A2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <ProfileAvatar
            photoUrl={effectivePhoto.url}
            displayName={activeName}
            size="md"
            shape="circle"
            ring
            frameId={effectiveFrame?.id ?? null}
            rankingPosition={cachedRankingPos}
            showRankingBadge={
              !profile.hideRankingBadgeOnProfile &&
              typeof cachedRankingPos === 'number' &&
              cachedRankingPos >= 1 &&
              cachedRankingPos <= 100
            }
          />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight truncate">
              {activeName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              Criado em {createdDateLabel}
              {computedAge !== null
                ? ` · ${computedAge} ${computedAge === 1 ? 'ano' : 'anos'}`
                : ''}
              {religiousLabel ? ` · ${religiousLabel}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="settings-edit-profile-btn"
          onClick={() => setEditProfileOpen(true)}
          className="min-h-[42px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-navy-900 dark:bg-[#C89E3C] text-white dark:text-[#08101C] text-xs font-bold hover:brightness-105 cursor-pointer shrink-0 transition"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Editar perfil</span>
        </button>
      </section>

      {/* 1. Preferências de leitura — Tradução padrão */}
      <section className="bg-white dark:bg-[#0E1A2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-4 h-4 text-[#A77D20] dark:text-[#DFB858] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                Tradução padrão da Bíblia
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Salva no aparelho após o primeiro carregamento ({activeTranslation.short} ativa).
              </p>
            </div>
          </div>
        </div>

        <select
          value={preferences.defaultTranslation}
          onChange={(e) => {
            onUpdatePreferences({ defaultTranslation: e.target.value as TranslationId });
            playSoundCue('tap', preferences.soundEffects);
            notify('Tradução atualizada');
          }}
          aria-label="Selecionar tradução preferida da Bíblia"
          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#091220] text-sm font-medium text-slate-900 dark:text-white"
        >
          {ALL_TRANSLATIONS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.short} — {t.label}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap gap-1.5">
          {POPULAR_TRANSLATION_IDS.map((pid) => {
            const t = ALL_TRANSLATIONS.find((item) => item.id === pid);
            if (!t) return null;
            const active = preferences.defaultTranslation === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onUpdatePreferences({ defaultTranslation: t.id });
                  playSoundCue('tap', preferences.soundEffects);
                  notify(`Tradução: ${t.short}`);
                }}
                className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C] dark:text-[#08101C] dark:border-[#C89E3C]'
                    : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C89E3C]/60'
                }`}
              >
                {t.short}
                {t.id === 'kja' ? ' ★' : ''}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Preferências de aparência e interface */}
      <section className="bg-white dark:bg-[#0E1A2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Palette className="w-4 h-4 text-[#A77D20] dark:text-[#DFB858] shrink-0" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                Aparência e interface
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Salva localmente na hora, sem consumo extra de nuvem.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono tabular-nums text-[#A77D20] dark:text-[#DFB858] shrink-0">
            {Math.round((preferences.fontScale ?? 1) * 100)}%
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Tema</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onUpdatePreferences({ theme: 'light' });
                  notify('Tema claro ativado');
                }}
                className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  preferences.theme === 'light'
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C89E3C]/50'
                }`}
              >
                <Sun className="w-3.5 h-3.5" /> Claro
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdatePreferences({ theme: 'dark' });
                  notify('Tema escuro ativado');
                }}
                className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  preferences.theme === 'dark'
                    ? 'bg-[#C89E3C] text-[#08101C] border-[#C89E3C]'
                    : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C89E3C]/50'
                }`}
              >
                <Moon className="w-3.5 h-3.5" /> Escuro
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Tom de papel (leitura)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['padrao', 'sepia'] as PaperTone[]).map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => {
                    onUpdatePreferences({ paperTone: tone });
                    notify(tone === 'padrao' ? 'Tom padrão' : 'Tom sépia suave');
                  }}
                  className={`min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                    preferences.paperTone === tone
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C] dark:text-[#08101C] dark:border-[#C89E3C]'
                      : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C89E3C]/50'
                  }`}
                >
                  {tone === 'padrao' ? 'Padrão' : 'Sépia suave'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={showMoreTypography}
          onClick={() => setShowMoreTypography((v) => !v)}
          className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] hover:border-[#C89E3C]/50 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between cursor-pointer transition-colors"
        >
          <span>Mais opções de tipografia e densidade</span>
          {showMoreTypography ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showMoreTypography && (
          <div className="pt-2 space-y-4 border-t border-slate-100 dark:border-white/10">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Estilo de fonte
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'editorial', label: 'Editorial', sample: 'Aa' },
                    { id: 'sans', label: 'Moderna', sample: 'Aa' },
                    { id: 'serif_classica', label: 'Clássica', sample: 'Aa' },
                    { id: 'mono', label: 'Mono', sample: 'Aa' },
                  ] as Array<{ id: FontFamilyMode; label: string; sample: string }>
                ).map((f) => {
                  const active = (preferences.fontFamily ?? 'editorial') === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        onUpdatePreferences({ fontFamily: f.id });
                        notify(`Fonte: ${f.label}`);
                      }}
                      className={`p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C89E3C] bg-[#C89E3C]/15'
                          : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <div
                        className={`text-lg font-semibold ${
                          f.id === 'mono'
                            ? 'font-mono'
                            : f.id === 'sans'
                            ? 'font-sans'
                            : f.id === 'serif_classica'
                            ? 'font-serif'
                            : 'font-editorial'
                        }`}
                      >
                        {f.sample}
                      </div>
                      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        {f.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="font-scale-range"
                  className="text-xs font-medium text-slate-500 dark:text-slate-400"
                >
                  Tamanho global do texto
                </label>
                <input
                  id="font-scale-range"
                  type="range"
                  min={0.9}
                  max={1.25}
                  step={0.05}
                  value={preferences.fontScale ?? 1}
                  onChange={(e) => onUpdatePreferences({ fontScale: Number(e.target.value) })}
                  className="w-full accent-[#C89E3C] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>90%</span>
                  <span>100%</span>
                  <span>115%</span>
                  <span>125%</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Espaçamento entre linhas
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['compacta', 'normal', 'ampla'] as LineHeightMode[]).map((lh) => (
                    <button
                      key={lh}
                      type="button"
                      onClick={() => {
                        onUpdatePreferences({ lineHeight: lh });
                        notify('Espaçamento salvo');
                      }}
                      className={`min-h-[40px] rounded-xl border text-xs font-medium capitalize cursor-pointer ${
                        (preferences.lineHeight ?? 'normal') === lh
                          ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C] dark:text-[#08101C] dark:border-[#C89E3C]'
                          : 'border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {lh}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Densidade da interface
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['compacta', 'equilibrada', 'ampla'] as DensityMode[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      onUpdatePreferences({ density: d });
                      notify(`Densidade: ${d}`);
                    }}
                    className={`min-h-[40px] rounded-xl border text-xs font-medium capitalize cursor-pointer ${
                      preferences.density === d
                        ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C] dark:text-[#08101C] dark:border-[#C89E3C]'
                        : 'border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 p-3">
              <p className="text-[11px] text-slate-400 mb-0.5">Prévia ao vivo</p>
              <p className="font-editorial text-sm text-slate-900 dark:text-slate-100">
                “Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho.” — Salmo 119:105
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 3. Preferências de leitura e experiência */}
      <section className="bg-white dark:bg-[#0E1A2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="w-4 h-4 text-[#A77D20] dark:text-[#DFB858] shrink-0" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
              Leitura e experiência de estudo
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Meta diária, ritmo das lições e recursos interativos do texto.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Meta diária de estudo
            </label>
            <select
              value={profile.dailyMinutes}
              onChange={(e) => {
                onUpdateProfile({ dailyMinutes: Number(e.target.value) });
                notify('Meta diária salva');
              }}
              aria-label="Meta diária de estudo em minutos"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#091220] text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value={5}>5 min / dia (leve)</option>
              <option value={10}>10 min / dia (constante)</option>
              <option value={15}>15 min / dia (recomendada)</option>
              <option value={25}>25 min / dia (dedicada)</option>
              <option value={40}>40 min / dia (intensa)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Ritmo das lições
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'auto', label: 'Auto' },
                  { id: 'micro', label: 'Micro' },
                  { id: 'completa', label: 'Completa' },
                ] as Array<{ id: LessonPaceMode; label: string }>
              ).map((opt) => {
                const active = preferences.lessonPace === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onUpdatePreferences({ lessonPace: opt.id });
                      playSoundCue('tap', preferences.soundEffects);
                      notify(`Ritmo: ${opt.label}`);
                    }}
                    className={`min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C] dark:text-[#08101C] dark:border-[#C89E3C]'
                        : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C89E3C]/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={showMoreReading}
          onClick={() => setShowMoreReading((v) => !v)}
          className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] hover:border-[#C89E3C]/50 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between cursor-pointer transition-colors"
        >
          <span>Gerenciar preferências de leitura e popovers</span>
          {showMoreReading ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showMoreReading && (
          <div className="pt-2 space-y-3 border-t border-slate-100 dark:border-white/10">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Versículos por slide no modo Carrossel da Bíblia
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {(
                  [
                    { v: 1, label: '1' },
                    { v: 2, label: '2' },
                    { v: 3, label: '3' },
                    { v: 5, label: '5' },
                    { v: 0, label: 'Cap.' },
                  ] as Array<{ v: VersesPerSlide; label: string }>
                ).map((opt) => {
                  const active = (preferences.versesPerSlide ?? 1) === opt.v;
                  return (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => {
                        onUpdatePreferences({ versesPerSlide: opt.v });
                        playSoundCue('tap', preferences.soundEffects);
                        notify(opt.v === 0 ? 'Slide: capítulo inteiro' : `Slide: ${opt.v} versículo(s)`);
                      }}
                      className={`min-h-[40px] rounded-xl border text-xs font-semibold cursor-pointer ${
                        active
                          ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C] dark:text-[#08101C] dark:border-[#C89E3C]'
                          : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400">
                Padrão recomendado: 1 versículo por vez para leitura calma.
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/10">
              <SwitchRow
                title="Versículos clicáveis (popover)"
                description="Toque em qualquer referência bíblica para abrir o texto na tradução padrão."
                checked={preferences.scripturePopovers}
                ariaLabel="Ativar ou desativar popovers de versículos"
                onToggle={() => handleToggle('scripturePopovers')}
              />
              <SwitchRow
                title="Explicação de termos e palavras difíceis"
                description="Destaca palavras menos comuns (ex.: graça, exegese, koinonia) com explicação."
                checked={preferences.glossaryPopovers}
                ariaLabel="Ativar ou desativar popovers de termos difíceis"
                onToggle={() => handleToggle('glossaryPopovers')}
              />
              <SwitchRow
                title="Cidades e personagens clicáveis"
                description="Abre detalhes e atalhos para o Atlas Bíblico ou Enciclopédia."
                checked={preferences.entityPopovers ?? true}
                ariaLabel="Ativar ou desativar popovers de cidades e personagens"
                onToggle={() => handleToggle('entityPopovers')}
              />
              <SwitchRow
                title="Palavras originais (grego e hebraico)"
                description="Exibe grafia original e pronúncia em termos como Ágape, Logos, Charis e Shalom."
                checked={preferences.originalWordPopovers ?? true}
                ariaLabel="Ativar ou desativar popovers de palavras originais"
                onToggle={() => handleToggle('originalWordPopovers')}
              />
            </div>
          </div>
        )}
      </section>

      {/* === CATEGORIAS EXPANSÍVEIS (divulgação progressiva) === */}

      {/* 4. Notificações e comportamento do aplicativo */}
      <CollapsibleSection
        id="notifications"
        icon={<Bell className="w-4 h-4" />}
        title="Notificações e comportamento"
        subtitle={notifSummary}
        expanded={openNotifications}
        onToggle={() => setOpenNotifications((v) => !v)}
      >
        <div className="divide-y divide-slate-100 dark:divide-white/10">
          <SwitchRow
            title="Efeitos sonoros"
            description="Sons suaves ao acertar, concluir lições, usar “Não sei” e ganhar conquistas."
            checked={preferences.soundEffects}
            ariaLabel="Ativar ou desativar efeitos sonoros"
            onToggle={() => handleToggle('soundEffects')}
            icon={
              preferences.soundEffects ? (
                <Volume2 className="w-4 h-4 text-[#C89E3C]" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )
            }
          />

          <SwitchRow
            title="Mostrar tela de recompensa automaticamente"
            description="Se desativado, XP e conquistas ficam guardados no botão Recompensas."
            checked={preferences.autoShowRewardModal ?? true}
            ariaLabel="Ativar ou desativar exibição automática do modal de recompensa"
            onToggle={() => handleToggle('autoShowRewardModal')}
          />

          <div className="py-3 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  Lembretes periódicos com som suave
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Controle o intervalo ou silencie durante o estudo focado.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.periodicReminders ?? true}
                aria-label="Ativar ou desativar lembretes periódicos"
                onClick={() => handleToggle('periodicReminders')}
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                  (preferences.periodicReminders ?? true)
                    ? 'bg-navy-900 dark:bg-[#C89E3C]'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform shadow-sm ${
                    (preferences.periodicReminders ?? true) ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            {(preferences.periodicReminders ?? true) && (
              <div className="pl-3 space-y-3 border-l-2 border-[#C89E3C]/40">
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Intervalo entre lembretes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {([0, 5, 10, 20, 30, 60] as NotificationIntervalMinutes[]).map((mins) => {
                      const active = (preferences.reminderIntervalMinutes ?? 20) === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => {
                            onUpdatePreferences({ reminderIntervalMinutes: mins });
                            notify(mins === 0 ? 'Lembretes flutuantes pausados' : `Intervalo: ${mins} min`);
                          }}
                          className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                            active
                              ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C] dark:text-[#08101C] dark:border-[#C89E3C]'
                              : 'border-slate-200 dark:border-white/10'
                          }`}
                        >
                          {mins === 0 ? 'Desativado' : `${mins} min`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <SwitchRow
                  title="Modo silencioso em estudo focado"
                  description="Oculta avisos flutuantes durante leitura bíblica, lições e quizzes."
                  checked={preferences.quietDuringReading ?? true}
                  ariaLabel="Ativar ou desativar modo silencioso em leitura"
                  onToggle={() => handleToggle('quietDuringReading')}
                />
              </div>
            )}
          </div>

          {(() => {
            const notifPrefs = sanitizeNotificationPreferences(preferences.notificationSettings);
            const updateNotifPrefs = (patch: Partial<typeof notifPrefs>) => {
              onUpdatePreferences({
                notificationSettings: sanitizeNotificationPreferences({
                  ...notifPrefs,
                  ...patch,
                }),
              });
              notify('Preferências de notificação salvas');
            };
            return (
              <div className="py-3 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      Categorias da central de notificações
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Escolha quais áreas geram avisos internos e defina janela silenciosa.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    aria-label="Ativar avisos da central de notificações"
                    checked={notifPrefs.enabled}
                    onChange={(e) => updateNotifPrefs({ enabled: e.target.checked })}
                    className="w-5 h-5 accent-[#C89E3C] cursor-pointer shrink-0"
                  />
                </div>

                {notifPrefs.enabled && (
                  <div className="space-y-2.5 pl-3 border-l-2 border-[#C89E3C]/35">
                    <div className="grid sm:grid-cols-2 gap-1.5">
                      {NOTIFICATION_CATEGORY_META.map((cat) => (
                        <label
                          key={cat.id}
                          className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs cursor-pointer"
                        >
                          <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                            {cat.label}
                          </span>
                          <input
                            type="checkbox"
                            checked={notifPrefs.categories[cat.id]}
                            onChange={() =>
                              updateNotifPrefs({
                                categories: {
                                  ...notifPrefs.categories,
                                  [cat.id]: !notifPrefs.categories[cat.id],
                                },
                              })
                            }
                            className="w-4 h-4 accent-[#C89E3C] cursor-pointer shrink-0"
                          />
                        </label>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                      <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700 dark:text-slate-200">
                        <input
                          type="checkbox"
                          checked={notifPrefs.quietHoursEnabled}
                          onChange={(e) => updateNotifPrefs({ quietHoursEnabled: e.target.checked })}
                          className="w-4 h-4 accent-[#C89E3C] cursor-pointer"
                        />
                        Horário silencioso
                      </label>
                      {notifPrefs.quietHoursEnabled && (
                        <div className="flex items-center gap-2">
                          <input
                            type="time"
                            aria-label="Início do horário silencioso"
                            value={notifPrefs.quietHoursStart}
                            onChange={(e) => updateNotifPrefs({ quietHoursStart: e.target.value })}
                            className="h-8 px-2 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs"
                          />
                          <span className="text-slate-400">até</span>
                          <input
                            type="time"
                            aria-label="Término do horário silencioso"
                            value={notifPrefs.quietHoursEnd}
                            onChange={(e) => updateNotifPrefs({ quietHoursEnd: e.target.value })}
                            className="h-8 px-2 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {preferences.soundEffects && (
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => setShowSoundTests((v) => !v)}
              className="text-xs font-medium text-[#A77D20] dark:text-[#DFB858] hover:underline cursor-pointer"
            >
              {showSoundTests ? 'Ocultar testes de som' : 'Testar efeitos sonoros'}
            </button>
            {showSoundTests && (
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['page_turn', 'Virar página'],
                    ['bookmark', 'Marcador'],
                    ['draw', 'Sorteio'],
                    ['prayer', 'Oração'],
                    ['sparkle', 'Brilho'],
                    ['lesson_complete', 'Recompensa'],
                    ['notification', 'Lembrete'],
                  ] as const
                ).map(([cue, label]) => (
                  <button
                    key={cue}
                    type="button"
                    onClick={() => playSoundCue(cue, true)}
                    className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-[11px] font-medium text-slate-700 dark:text-[#DFB858] hover:border-[#C89E3C]/60 cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {onOpenTutorial && (
          <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                Apresentações das seções
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Exibidas apenas na primeira visita a cada área. Reative se quiser revê-las.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onOpenTutorial();
                notify('Apresentações reativadas para a próxima visita');
              }}
              className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-white/15 hover:border-[#C89E3C]/60 text-xs font-semibold text-slate-800 dark:text-white cursor-pointer shrink-0"
            >
              Reexibir apresentações
            </button>
          </div>
        )}
      </CollapsibleSection>

      {/* 5. Conta, perfil e segurança */}
      <CollapsibleSection
        id="account"
        icon={<UserCircle2 className="w-4 h-4" />}
        title="Conta, perfil e segurança"
        subtitle="Trocar perfil, encerrar sessão e privacidade (LGPD)"
        expanded={openAccount}
        onToggle={() => {
          setOpenAccount((v) => !v);
          setConfirmSignOut(false);
        }}
      >
        <div className="flex flex-wrap gap-2">
          {onSwitchProfile && (
            <button
              type="button"
              onClick={onSwitchProfile}
              className="min-h-[42px] px-4 rounded-xl bg-navy-900 dark:bg-[#C89E3C] text-white dark:text-[#08101C] text-xs font-semibold cursor-pointer"
            >
              Gerenciar / Trocar Perfil
            </button>
          )}
          {onSignOut && !confirmSignOut && (
            <button
              type="button"
              onClick={() => setConfirmSignOut(true)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair da conta Google</span>
            </button>
          )}
        </div>

        {/* Intentional friction for sign-out */}
        {onSignOut && confirmSignOut && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700/60 space-y-2.5">
            <p className="text-xs text-amber-900 dark:text-amber-100 font-medium">
              Deseja encerrar sua sessão neste dispositivo? Alterações sincronizadas permanecem salvas na nuvem.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmSignOut(false);
                  onSignOut();
                }}
                className="min-h-[38px] px-3.5 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
              >
                Confirmar saída
              </button>
              <button
                type="button"
                onClick={() => setConfirmSignOut(false)}
                className="min-h-[38px] px-3.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Ranking Global Top 100 — Controles de privacidade */}
        <div
          data-testid="settings-ranking-privacy"
          className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-3"
        >
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              Privacidade no ranking global (Top 100)
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Escolha como seu perfil aparece na lista “Os 100 melhores perfis”. Alterar a
              visibilidade nunca remove seu XP nem seu perfil.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="ranking-visibility-visible"
              onClick={() => {
                if ((state.profile.rankingVisibility ?? 'visible') === 'visible') {
                  setPendingRankingVisibility(null);
                  return;
                }
                setPendingRankingVisibility('visible');
              }}
              className={`min-h-[42px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                (state.profile.rankingVisibility ?? 'visible') === 'visible'
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C]/20 dark:text-[#F5D985] dark:border-[#C89E3C]'
                  : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C89E3C]/50'
              }`}
            >
              <div className="text-xs font-semibold">Mostrar meu nome</div>
              <div className="text-[11px] opacity-80">Nome visível (foto controlada abaixo)</div>
            </button>

            <button
              type="button"
              data-testid="ranking-visibility-anonymous"
              onClick={() => {
                if (state.profile.rankingVisibility === 'anonymous') {
                  setPendingRankingVisibility(null);
                  return;
                }
                setPendingRankingVisibility('anonymous');
              }}
              className={`min-h-[42px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                state.profile.rankingVisibility === 'anonymous'
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C]/20 dark:text-[#F5D985] dark:border-[#C89E3C]'
                  : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C89E3C]/50'
              }`}
            >
              <div className="text-xs font-semibold">Participar de forma anônima</div>
              <div className="text-[11px] opacity-80">Exibe apenas “Perfil anônimo”</div>
            </button>
          </div>

          {pendingRankingVisibility && (
            <div
              data-testid="ranking-visibility-confirm-box"
              className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700/60 space-y-2.5"
            >
              <p className="text-xs text-amber-900 dark:text-amber-100 font-medium leading-relaxed">
                {pendingRankingVisibility === 'anonymous'
                  ? 'Confirmar participação anônima? Seu nome e foto deixarão de aparecer no Top 100, exibindo apenas “Perfil anônimo”.'
                  : 'Confirmar exibição pública do perfil? Seu nome voltará a aparecer no ranking global (sua foto segue o controle abaixo).'}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="ranking-visibility-confirm"
                  onClick={() => {
                    onUpdateProfile({ rankingVisibility: pendingRankingVisibility });
                    playSoundCue('tap', preferences.soundEffects);
                    notify(
                      pendingRankingVisibility === 'anonymous'
                        ? 'Modo anônimo ativado'
                        : 'Nome visível no ranking',
                    );
                    setPendingRankingVisibility(null);
                  }}
                  className="min-h-[38px] px-3.5 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirmar alteração
                </button>
                <button
                  type="button"
                  onClick={() => setPendingRankingVisibility(null)}
                  className="min-h-[38px] px-3.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* Controle independente: Exibir minha foto no ranking */}
          <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer select-none">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                Exibir minha foto no ranking
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {state.profile.rankingVisibility === 'anonymous'
                  ? 'Desativado automaticamente enquanto o modo anônimo estiver ligado.'
                  : 'Quando desativado, o Top 100 exibe o avatar neutro sem remover sua foto privada.'}
              </div>
            </div>
            <input
              type="checkbox"
              data-testid="ranking-show-photo-toggle"
              checked={photoMeta.showPhotoInRanking}
              onChange={(e) => {
                onUpdateProfile({
                  photoMeta: {
                    ...photoMeta,
                    showPhotoInRanking: e.target.checked,
                  },
                });
                playSoundCue('tap', preferences.soundEffects);
                notify(
                  e.target.checked
                    ? 'Foto visível no ranking'
                    : 'Foto ocultada no ranking (avatar neutro)',
                );
              }}
              className="w-5 h-5 accent-[#C89E3C] cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer select-none">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                Ocultar posição e medalha no meu perfil
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Remove a exibição da medalha de ranking na página Meu Perfil.
              </div>
            </div>
            <input
              type="checkbox"
              data-testid="ranking-hide-badge-toggle"
              checked={Boolean(state.profile.hideRankingBadgeOnProfile)}
              onChange={(e) => {
                onUpdateProfile({ hideRankingBadgeOnProfile: e.target.checked });
                playSoundCue('tap', preferences.soundEffects);
                notify(
                  e.target.checked
                    ? 'Medalha ocultada do perfil'
                    : 'Medalha visível no perfil',
                );
              }}
              className="w-5 h-5 accent-[#C89E3C] cursor-pointer shrink-0"
            />
          </label>
        </div>

        {(onOpenLegal || onOpenCookieSettings) && (
          <div className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-2">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Privacidade e documentos legais (LGPD)
            </div>
            <div className="flex flex-wrap gap-2">
              {onOpenLegal && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('termos')}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#C89E3C]/50 cursor-pointer"
                  >
                    Termos de Uso
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('privacidade')}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#C89E3C]/50 cursor-pointer"
                  >
                    Política de Privacidade
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('exclusao')}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#C89E3C]/50 cursor-pointer"
                  >
                    Exclusão de Conta e Dados
                  </button>
                </>
              )}
              {onOpenCookieSettings && (
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#C89E3C]/50 cursor-pointer"
                >
                  Preferências de Cookies
                </button>
              )}
            </div>
          </div>
        )}
      </CollapsibleSection>

      {/* 6. Armazenamento e sincronização */}
      <CollapsibleSection
        id="storage"
        icon={<Database className="w-4 h-4" />}
        title="Armazenamento e sincronização"
        subtitle={pwaSnapshot.isOnline ? 'Conexão ativa · Cache local em IndexedDB' : 'Sem conexão · Fila local protegida'}
        expanded={openStorage}
        onToggle={() => {
          setOpenStorage((v) => !v);
          setConfirmReset(false);
        }}
        rightBadge={
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-semibold ${
              pwaSnapshot.isOnline
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
            }`}
          >
            {pwaSnapshot.isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            <span>{pwaSnapshot.isOnline ? 'Online' : 'Offline'}</span>
          </span>
        }
      >
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2">
          <Download className="w-4 h-4 text-[#DFB858] shrink-0 mt-0.5" />
          <span>
            Preferências, traduções bíblicas acessadas e progresso temporário ficam em cache no aparelho (IndexedDB), enquanto seu avanço principal é sincronizado com segurança na nuvem por perfil.
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {pwa && (
            <PWAInstallButton
              snapshot={pwa.snapshot}
              isDismissedInCooldown={false}
              onInstall={pwa.promptInstall}
              variant="settings"
            />
          )}

          {pwa && pwa.snapshot.needRefresh && (
            <button
              type="button"
              onClick={() => void pwa.applyUpdate()}
              className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-xl bg-[#C89E3C] hover:bg-[#DFB858] text-[#08101C] text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Aplicar nova atualização</span>
            </button>
          )}

          {pwa && (
            <button
              type="button"
              disabled={pwa.isCheckingConnectivity}
              onClick={async () => {
                const ok = await pwa.recheckConnectivity();
                notify(ok ? 'Conexão confirmada' : 'Sem conexão ativa');
              }}
              className="min-h-[42px] inline-flex items-center gap-2 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 hover:border-[#C89E3C]/50 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-60"
            >
              <Wifi className={`w-3.5 h-3.5 text-[#DFB858] ${pwa.isCheckingConnectivity ? 'animate-pulse' : ''}`} />
              <span>{pwa.isCheckingConnectivity ? 'Verificando...' : 'Testar conexão'}</span>
            </button>
          )}

          {pwa && (
            <button
              type="button"
              onClick={() => void pwa.checkForUpdates()}
              className="min-h-[42px] inline-flex items-center gap-2 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 hover:border-[#C89E3C]/50 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#DFB858]" />
              <span>Verificar atualizações</span>
            </button>
          )}
        </div>

        {pwa?.updateFeedback && (
          <p className="text-xs font-medium text-[#A77D20] dark:text-[#DFB858]">
            {pwa.updateFeedback}
          </p>
        )}

        {/* Destructive action separated with intentional friction */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-2.5">
          <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            Zona de atenção
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reiniciar progresso local</span>
            </button>
          ) : (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 space-y-2.5">
              <p className="text-xs text-rose-800 dark:text-rose-200 font-medium">
                Tem certeza? Isso apagará XP, conquistas e histórico deste perfil para começar do zero.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetAll();
                  }}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Sim, apagar e reiniciar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] px-3.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* 6.5 Suporte, Reporte de Problemas e Avaliação */}
      <section
        data-testid="settings-support-quality-section"
        className="bg-white dark:bg-[#0E1A2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-[#A77D20] dark:text-[#DFB858] shrink-0">
            <Headphones className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
              Suporte, Problemas e Avaliação
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              Reporte falhas técnicas, envie solicitações assíncronas para a equipe ou registre sua avaliação sobre o Tevok.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            data-testid="settings-report-bug-btn"
            onClick={() => setBugReportOpen(true)}
            className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/12 hover:border-[#C89E3C]/60 bg-slate-50/70 dark:bg-[#091220] text-left transition-colors cursor-pointer"
          >
            <Bug className="w-4 h-4 text-[#A77D20] dark:text-[#DFB858] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Reportar um problema
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Falhas técnicas e status
              </div>
            </div>
          </button>

          <button
            type="button"
            data-testid="settings-support-center-btn"
            onClick={() => setSupportCenterOpen(true)}
            className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/12 hover:border-[#C89E3C]/60 bg-slate-50/70 dark:bg-[#091220] text-left transition-colors cursor-pointer"
          >
            <Headphones className="w-4 h-4 text-[#A77D20] dark:text-[#DFB858] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Central de Suporte
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Atendimento assíncrono
              </div>
            </div>
          </button>

          <button
            type="button"
            data-testid="settings-app-review-btn"
            onClick={() => setAppReviewOpen(true)}
            className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/12 hover:border-[#C89E3C]/60 bg-slate-50/70 dark:bg-[#091220] text-left transition-colors cursor-pointer"
          >
            <Star className="w-4 h-4 text-[#A77D20] dark:text-[#DFB858] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Avaliar o Tevok
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Nota de 0 a 5 e opinião
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* 7. Opções avançadas e informações técnicas */}
      <CollapsibleSection
        id="advanced"
        icon={<Info className="w-4 h-4" />}
        title="Opções avançadas e sobre o Tevok"
        subtitle={`Versão ${APP_VERSION_LABEL} · Diagnóstico de retenção e informações do app`}
        expanded={openAdvanced}
        onToggle={() => setOpenAdvanced((v) => !v)}
      >
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#091220] border border-slate-200 dark:border-white/10">
            <span className="text-[10px] text-slate-400 block font-medium">Versão atual</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white block mt-0.5">
              {APP_VERSION_LABEL}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#091220] border border-slate-200 dark:border-white/10">
            <span className="text-[10px] text-slate-400 block font-medium">Modo de uso</span>
            <span className="font-semibold text-slate-900 dark:text-white truncate block mt-0.5">
              {pwaSnapshot.isInstalled ? 'Aplicativo Instalado' : 'Navegador'}
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#091220] border border-slate-200 dark:border-white/10 space-y-1 text-xs">
          <div className="font-semibold text-slate-900 dark:text-white">
            Algoritmo de retenção: {retention.label} ({retention.rate}%)
          </div>
          <p className="text-slate-500 dark:text-slate-400 leading-snug">{retention.reason}</p>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Tevok é o seu espaço de ensino teológico, estudo bíblico, oração e comunhão. Um nome nascido da união entre teologia, voz e foco — feito para quem busca aprofundar a fé com clareza, profundidade e conexão real todos os dias.
        </p>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">{APP_COPYRIGHT_FULL}</p>
      </CollapsibleSection>

      {isAdmin && onOpenAdminPanel && (
        <section
          data-testid="settings-admin-entry"
          aria-label="Administração do Tevok"
          className="mt-4 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#091220]/70 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <ShieldCheck className="w-4 h-4 text-[#C89E3C] dark:text-[#DFB858] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                Administração do Tevok
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Central restrita para dossiê técnico, diagnóstico, traduções e módulos.
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="settings-open-admin-btn"
            onClick={onOpenAdminPanel}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-[#C89E3C]/45 bg-white dark:bg-[#0E1D33] text-[#9A7116] dark:text-[#DFB858] text-xs font-semibold hover:bg-[#C89E3C]/10 transition-colors cursor-pointer shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Acessar painel administrativo</span>
          </button>
        </section>
      )}

      <EditProfileModal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        profile={profile}
        religiousPreference={state.religiousPreference}
        activeProfileSlot={activeProfileSlot}
        activeProfileDisplayName={activeProfileDisplayName}
        activeProfileAvatarId={activeProfileAvatarId}
        activeProfilePhotoUrl={activeProfilePhotoUrl}
        activeRankingThumbDataUrl={activeRankingThumbDataUrl}
        accountGooglePhotoUrl={accountGooglePhotoUrl}
        equippedFrameId={effectiveFrame?.id ?? null}
        onUpdateProfileIdentity={onUpdateProfileIdentity}
        onUpdateProfile={onUpdateProfile}
        onUpdateReligiousPreference={onUpdateReligiousPreference}
        onSaved={notify}
      />

      <BugReportModal
        open={bugReportOpen}
        onClose={() => setBugReportOpen(false)}
        ownerUid={activeAccountUid}
        reporterName={activeName}
        initialModule="configuracoes_sinc"
      />

      <SupportCenterModal
        open={supportCenterOpen}
        onClose={() => setSupportCenterOpen(false)}
        ownerUid={activeAccountUid}
        requesterName={activeName}
      />

      <AppReviewModal
        open={appReviewOpen}
        mode="manual"
        ownerUid={activeAccountUid}
        reviewerName={activeName}
        onClose={() => setAppReviewOpen(false)}
        onRated={() => {
          onUpdateAppReviewPromptState?.(
            buildRatedAppReviewPromptState(state.appReviewPromptState),
          );
          notify('Avaliação registrada');
        }}
      />
    </div>
  );
};
