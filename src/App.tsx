import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AlertTriangle, BellRing, CheckCircle2, Loader2, LogOut, Megaphone, RefreshCw, ShieldAlert, Wrench, X } from 'lucide-react';
import { AchievementsModule } from './components/AchievementsModule';
import { AdaptiveModule } from './components/AdaptiveModule';
import { AdminPanelModule } from './components/AdminPanelModule';
import { AppReviewModal } from './components/AppReviewModal';
import { AtlasModule } from './components/AtlasModule';
import { AuthScreen } from './components/AuthScreen';
import { BibleLabModule } from './components/BibleLabModule';
import { BibleModule } from './components/BibleModule';
import { BibleSchoolModule } from './components/BibleSchoolModule';
import { OTBibleSchoolModule } from './components/OTBibleSchoolModule';
import { BooksModule } from './components/BooksModule';
import {
  ActiveFormationStudyContext,
  ChristianFormationModule,
} from './components/ChristianFormationModule';
import { CollectiblesModule } from './components/CollectiblesModule';
import type { QuickStudyItem } from './data/quickStudies';
import {
  canCompleteProgressiveStepStudy,
  makeFormationJourneyActionKey,
  makeFormationTopicActionKey,
  reconcileStudyProgressAndRewards,
} from './utils/studyProgressReconciliation';
import { normalizeCompletedUnitIds } from './data/ntLessonMigration';
import { CharactersModule } from './components/CharactersModule';
import { ConnectionFailureScreen } from './components/ConnectionFailureScreen';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { PreAuthCookieGate, PreAuthTermsGate } from './components/PreAuthConsentGate';
import { Dashboard } from './components/Dashboard';
import { EntityNavigationProvider } from './components/EntityNavigationContext';
import { GiftsModule, type GiftsProgressEventMeta } from './components/GiftsModule';
import type { GiftsProgressState } from './data/giftsThemesTypes';
import { LanguagesModule } from './components/LanguagesModule';
import { Layout } from './components/Layout';
import { LegalModal, LegalTabId } from './components/LegalModal';
import { OratoryModule } from './components/OratoryModule';
import { PendingLogoutModal } from './components/PendingLogoutModal';
import { PrayersModule } from './components/PrayersModule';
import { PreacherModule } from './components/PreacherModule';
import { ProfileModule } from './components/ProfileModule';
import type { EditProfileModalExtras } from './components/EditProfileModal';
import { ProfileSelectorScreen } from './components/ProfileSelectorScreen';
import { ProverbsModule } from './components/ProverbsModule';
import { PWABanners } from './components/PWABanners';
import { PWAInstallModal } from './components/PWAInstallModal';
import { QuizModule } from './components/QuizModule';
import { RewardModal } from './components/RewardModal';
import { BibliomancyModule } from './components/BibliomancyModule';
import { SchoolHub } from './components/SchoolHub';
import { SettingsModule } from './components/SettingsModule';
import { StartupSplash, StartupStepItem } from './components/StartupSplash';
import { SuspendedActivityDock } from './components/SuspendedActivityDock';
import { TermsModule } from './components/TermsModule';
import { TheologyModule } from './components/TheologyModule';
import { WeakPointsModule } from './components/WeakPointsModule';
import { WorldModule } from './components/WorldModule';
import { usePWA } from './hooks/usePWA';
import { shouldAutoShowInstallModal } from './utils/pwaManager';
import {
  ConnectivityPhase,
} from './services/connectivity';
import {
  ConnectivitySnapshot,
  connectivityMonitor,
  isFailureConnectivityState,
} from './services/connectivityMonitor';
import { encryptedSyncQueue } from './services/encryptedSyncQueue';
import { SyncUiSnapshot, syncEngine } from './services/syncEngine';
import { SectionIntroModal } from './components/SectionIntroModal';
import { TevokBrandMark } from './components/TevokBrandMark';
import { fetchUserRecognitionsForUid } from './services/communityRecognitionService';
import { fetchVerifiedDonorSummaryWithStatus } from './services/donorRecognitionService';
import { DONOR_ACHIEVEMENT_ID_SET, reconcileDonorAwardIds } from './config/donorTiers';
import { recordAppReviewPromptEvent } from './services/qualityFeedbackService';
import { queueMyLeaderboardWrite } from './services/leaderboardService';
import {
  buildDismissedAppReviewPromptState,
  buildRatedAppReviewPromptState,
  buildSnoozedAppReviewPromptState,
  shouldShowAppReviewPrompt,
  type AppReviewPromptState,
} from './utils/qualityFeedback';
import { localAppDb } from './services/localAppDb';
import {
  areSeenIntrosEqual,
  isIntroSeen,
  mergeSeenIntros,
  resolveCurrentSectionIntroId,
  SECTION_INTROS,
  SectionIntroId,
} from './services/sectionIntros';
import {
  classifyStateChange,
  computeFlushDelayMs,
  LOCAL_PERSIST_DEBOUNCE_MS,
  shouldScheduleCloudFlush,
} from './services/syncPolicy';
import {
  clearAllAccountSuspendedActivities,
  clearProfileSuspendedActivities,
  clearSuspendedActivitiesByKind,
  readSuspendedActivities,
  resolveSuspendedActivity,
  suspendActivity,
  SuspendedActivity,
} from './services/suspendedActivities';
import {
  clearAllAccountStudyReturnOrigins,
  clearStudyReturnOrigin,
  readStudyReturnOrigin,
  recordStudyReturnHop,
  setStudyReturnOrigin,
  type StudyReturnOrigin,
} from './services/studyReturnContext';
import {
  clearStoredCookiePreferences,
  CookiePreferences,
  createDefaultCookiePreferences,
  persistCookiePreferencesLocally,
  persistTermsAcceptance,
  readStoredCookiePreferences,
  readTermsAcceptance,
  resolvePreAuthGateStep,
  TermsAcceptanceRecord,
} from './services/cookieConsent';
import {
  clearActiveQuizSession,
  clearAllAccountGuideFlags,
  clearAllAccountQuizSessions,
  clearNavigationSession,
  clearProfileGuideFlags,
  getSavedGlobalTheme,
  PersistedNavigationState,
  readActiveQuizSession,
  readNavigationSession,
  resolveRestorableSlot,
  setSavedGlobalTheme,
  writeNavigationSession,
} from './services/navigationSession';
import {
  AdminAccessState,
  checkAdminAccess,
  createNonAdminAccessState,
} from './services/adminAccess';
import {
  DEFAULT_PUBLIC_APP_CONFIG,
  getModuleGovernanceState,
  isModuleDisabled,
  loadPublicAppConfig,
  PublicAppConfig,
  subscribePublicAppConfig,
} from './services/adminConfigService';
import {
  AdminInterventionDoc,
  fetchUserInterventionDoc,
  persistDiagnosticErrorLog,
} from './services/adminManagementService';
import { APP_VERSION } from './config/versioning';
import {
  installGlobalRuntimeErrorListeners,
  setPersistentErrorSink,
} from './services/runtimeLogger';
import {
  auth,
  mapFirebaseAuthError,
  signOutUser,
} from './services/firebase';
import {
  executeConfirmedLegacyMigration,
  inspectLegacyLocalData,
  LegacyLocalSummary,
} from './services/legacyMigration';
import {
  CreateProfileInput,
  createUserProfile,
  deleteAccountCascade,
  deleteProfileCascade,
  detectDirtyScopes,
  ensureAccountDocuments,
  listUserProfiles,
  LoadedProfileBundle,
  loadProfileState,
  ProfileRevisions,
  ProfileSlot,
  ProfileSummaryCard,
  recordMigrationLog,
  saveAccountCookiePreferences,
  saveProfileState,
  updateProfileIdentity,
} from './services/tevokRepository';
import { ALL_ACHIEVEMENTS, MAX_FEATURED_ACHIEVEMENTS } from './data/achievementsData';
import { BookStudyInfo } from './data/booksData';
import { BiblicalCharacter } from './data/charactersData';
import type { GlossaryEntry } from './data/glossaryData';
import { MessagePerspective } from './data/messagePerspectivesData';
import { NT_CURRICULUM, NTLesson } from './data/ntCurriculumData';
import type { OTStudy } from './data/otStudiesTypes';
import { NT_MISSIONS } from './data/ntMissionsData';
import { PrayerEntry } from './data/prayersData';
import { SCHOOL_UNITS } from './data/schoolData';
import { TRUTH_OR_MYTH } from './data/quizData';
import {
  collectGlossaryFlashcard,
  toggleSavedGlossaryFlashcard,
} from './utils/glossaryFlashcards';
import {
  FORMATION_JOURNEYS,
  FORMATION_TOPIC_BY_ID,
  normalizeFormationProgress,
  type FormationTopic,
} from './data/christianFormationData';
import { FORMATION_TOTAL_STEPS } from './data/christianFormationTypes';
import {
  COLLECTIBLES_BY_ID,
  getCollectibleIdForGlossaryTerm,
  getCollectibleIdForQuizFlashcard,
  markCollectibleReviewed,
  normalizeCollectiblesState,
  toggleSaveCollectible,
  unlockCollectible,
} from './data/collectiblesRegistry';
import { migrateLegacyFlashcardsToCollectibles } from './utils/collectiblesMigration';
import {
  buildCompletedReligiousPromptState,
  buildDismissedReligiousPromptState,
  buildSnoozedReligiousPromptState,
  normalizeReligiousPreference,
} from './data/religiousTraditionsData';
import {
  type DailyTaskModuleId,
  evaluateDailyGoalsProgress,
  recordDailyModuleActivity,
  upsertDailyTaskHistory,
} from './engine/dailyGoals';
import { trackAnalyticsEvent } from './services/analyticsService';
import { appendLearningEvent } from './utils/learningTimeline';
import {
  dismissRankMigrationNotice,
  shouldShowRankMigrationNotice,
} from './utils/rankMigration';
import { RankMigrationNoticeModal } from './components/RankMigrationNoticeModal';
import {
  buildAdaptiveRankReason,
  calculateQuizXp,
  canAwardQuestionXp,
  canClaimActionXp,
  evaluateAchievements,
  evaluateRankProgress,
  scheduleUnitReview,
  updateSpacedReviewList,
} from './engine/adaptiveEngine';
import { getChapterTestamentMap, parseChapterId } from './engine/bibleLibrary';
import { getDailyReadingPlan } from './engine/dailyReadingPlan';
import {
  buildSmartNotifications,
  shouldTriggerPeriodicNudge,
  SmartNotification,
} from './engine/notificationsEngine';
import { BIBLIOMANCY_LIBRARY } from './data/bibliomancyData';
import { playSoundCue } from './engine/soundEffects';
import {
  applyChapterReadSync,
  applyDailyPsalmPrayerSync,
  applyDailyQuestionSync,
} from './engine/syncHub';
import { createInitialState, getTodayDateStr } from './engine/storage';
import { useLocalDateKey } from './hooks/useLocalDateKey';
import { getLocalDayOfMonth, getPreviousDateKey } from './utils/localDate';
import {
  isContentSavedInState,
  removeSavedItemFromState,
  toggleSavedItemInState,
  type SaveContentInput,
} from './utils/savedItems';
import {
  applyVerifiedStudyReward,
  makeStudyActionKey,
  normalizeStudyItemId,
  type StudyRewardRequest,
} from './utils/studyXp';
import {
  resolveCharacterCompletionTransition,
  STANDARD_CHARACTER_XP,
} from './utils/characterProgress';
import {
  AnswerOutcome,
  AppPreferences,
  BibleBookmark,
  BibleHighlight,
  BibleNote,
  ClassSimulation,
  CollectiblesUserState,
  DailyGoalConfig,
  DensityMode,
  FormationDiaryEntry,
  FormationPersonalGoal,
  FormationSelfReflectionRecord,
  JournalEntry,
  MainTab,
  ModuleId,
  NotificationPreferences,
  PaperTone,
  QuizAttempt,
  QuizQuestion,
  ReadingViewMode,
  ReligiousPreference,
  RewardNotification,
  SavedContentItem,
  SermonOutline,
  TeolearnState,
  TranslationId,
  VersesPerSlide,
} from './types/teolearn';

interface NavOrigin {
  tab: MainTab;
  module: ModuleId;
  label: string;
  schoolUnitPreset?: string;
  schoolStepIdx?: number;
  atlasPlaceId?: string | null;
  charId?: string | null;
  quizSubView?: 'hub' | 'play' | 'review' | 'daily' | 'truth' | 'flashcards';
}

const MODULE_ORIGIN_LABELS: Record<ModuleId, string> = {
  hub: 'Minha Escola',
  biblia: 'Bíblia',
  proverbios: 'Provérbios do Dia',
  oracao: 'Central de Orações',
  escola: 'Escola Bíblica NT',
  escola_at: 'Escola Bíblica AT',
  escola_nt: 'Escola Bíblica NT',
  livros: 'Livros da Bíblia',
  personagens: 'Personagens',
  termos: 'Termos Difíceis',
  quizzes: 'Quizzes',
  revisao: 'Pontos Fracos',
  pregador: 'Escola do Pregador',
  oratoria: 'Oratória',
  trilha: 'Trilha Adaptativa',
  gamificacao: 'Ranks',
  conquistas: 'Conquistas',
  laboratorio: 'Laboratório Bíblico',
  atlas: 'Atlas Bíblico',
  mundo: 'Mundo Bíblico',
  idiomas: 'Idiomas Originais',
  teologia: 'Perspectivas',
  dons: 'Escola dos Dons',
  bibliomancy: 'Bibliomancia',
  formacao_crista: 'Formação Cristã',
  colecionaveis: 'Colecionáveis',
  configuracoes: 'Configurações',
  admin: 'Área Administrativa',
};

function applyDailyModuleProgress(
  stateToUpdate: TeolearnState,
  taskId: DailyTaskModuleId,
  today: string,
  delta = 1,
): TeolearnState {
  const prevEval = evaluateDailyGoalsProgress(stateToUpdate, today);
  const wasCompleted = prevEval.items.some((i) => i.moduleId === taskId && i.completed);
  const nextCounts = recordDailyModuleActivity(stateToUpdate.dailyActivityCounts, today, taskId, delta);
  const withCounts: TeolearnState = { ...stateToUpdate, dailyActivityCounts: nextCounts };
  const evaluation = evaluateDailyGoalsProgress(withCounts, today);
  const nowItem = evaluation.items.find((i) => i.moduleId === taskId);
  const justCompleted = Boolean(nowItem && nowItem.completed && !wasCompleted);
  const nextEvents = justCompleted && nowItem
    ? appendLearningEvent(withCounts.learningEvents, {
        id: `ev:daily_task:${today}:${taskId}`,
        kind: 'daily_task_completed',
        title: `Tarefa diária: ${nowItem.label}`,
        origin: 'tarefas_diarias',
        refId: `${today}:${taskId}`,
        status: 'concluido',
      })
    : withCounts.learningEvents;
  return {
    ...withCounts,
    dailyTaskHistory: upsertDailyTaskHistory(withCounts.dailyTaskHistory, evaluation, today),
    ...(nextEvents !== withCounts.learningEvents ? { learningEvents: nextEvents } : {}),
  };
}

const STARTUP_STEP_MIN_MS = 2000;
const STARTUP_READY_HOLD_MS = 3000;

export default function App() {
  const pwa = usePWA();
  const [state, setState] = useState<TeolearnState>(() => createInitialState());
  const [activeTab, setActiveTab] = useState<MainTab>('inicio');
  const [activeModule, setActiveModule] = useState<ModuleId>('hub');
  const [activeChapterId, setActiveChapterId] = useState<string>('jhn-4');
  const [bibleJumpVerse, setBibleJumpVerse] = useState<number | undefined>(undefined);
  const [schoolUnitPreset, setSchoolUnitPreset] = useState<string | undefined>(undefined);
  const [schoolStepPreset, setSchoolStepPreset] = useState<number | undefined>(undefined);
  const [quizSubView, setQuizSubView] = useState<'hub' | 'play' | 'review' | 'daily' | 'truth' | 'flashcards'>('hub');
  const [quizCategoryPreset, setQuizCategoryPreset] = useState<string>('Todas');
  const [fixationPreset, setFixationPreset] = useState<string | null>(null);
  const [reviewQuestionIdPreset, setReviewQuestionIdPreset] = useState<string | null>(null);
  const [quizResetKey, setQuizResetKey] = useState(0);
  const [sermonPreset, setSermonPreset] = useState<{ baseText: string; theme: string } | null>(null);
  const [atlasTargetPlaceId, setAtlasTargetPlaceId] = useState<string | null>(null);
  const [charTargetId, setCharTargetId] = useState<string | null>(null);
  const [prayerTargetId, setPrayerTargetId] = useState<string | null>(null);
  const [bibliomancyTargetId, setBibliomancyTargetId] = useState<string | null>(null);
  const [termTargetId, setTermTargetId] = useState<string | null>(null);
  const [bookTargetId, setBookTargetId] = useState<string | null>(null);
  const [quickStudyTargetId, setQuickStudyTargetId] = useState<string | null>(null);
  const [studyTargetId, setStudyTargetId] = useState<string | null>(null);
  const [formationTopicTargetId, setFormationTopicTargetId] = useState<string | null>(null);
  const [formationStepPreset, setFormationStepPreset] = useState<number | null>(null);
  const [formationJourneyPreset, setFormationJourneyPreset] = useState<string | null>(null);
  const activeFormationStudyRef = useRef<ActiveFormationStudyContext | null>(null);
  const [studyReturnOrigin, setStudyReturnOriginState] = useState<StudyReturnOrigin | null>(null);
  const [collectibleTargetId, setCollectibleTargetId] = useState<string | null>(null);
  const [giftTargetId, setGiftTargetId] = useState<string | null>(null);
  const [navStack, setNavStack] = useState<NavOrigin[]>([]);
  const [rewardToast, setRewardToast] = useState<RewardNotification | null>(null);
  const [reminderNudge, setReminderNudge] = useState<SmartNotification | null>(null);
  const [collectibleToast, setCollectibleToast] = useState<{
    id: string;
    title: string;
    sourceLabel: string;
  } | null>(null);
  const [openIntroId, setOpenIntroId] = useState<SectionIntroId | null>(null);
  const [localSeenIntros, setLocalSeenIntros] = useState<Record<string, boolean>>({});
  const [introsReadyScope, setIntrosReadyScope] = useState<string | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [appReviewPromptOpen, setAppReviewPromptOpen] = useState(false);
  const appReviewPromptShownSessionRef = useRef(false);

  // Centralized real connectivity monitor + smart encrypted sync engine snapshots
  const [connectivitySnap, setConnectivitySnap] = useState<ConnectivitySnapshot>(() =>
    connectivityMonitor.getSnapshot()
  );
  const [syncSnap, setSyncSnap] = useState<SyncUiSnapshot>(() => syncEngine.getSnapshot());
  const [startupPassed, setStartupPassed] = useState(false);
  const [startupReadyHoldDone, setStartupReadyHoldDone] = useState(false);
  const [startupExiting, setStartupExiting] = useState(false);
  const [limitedLocalMode, setLimitedLocalMode] = useState(false);
  const [visualStage, setVisualStage] = useState<0 | 1 | 2 | 3 | 4>(0);
  const stageEnteredAtRef = useRef<number>(Date.now());
  const [isSyncingAfterRecovery, setIsSyncingAfterRecovery] = useState(false);
  const [syncRecoveryNotice, setSyncRecoveryNotice] = useState<string | null>(null);
  const [suspendedActivities, setSuspendedActivities] = useState<SuspendedActivity[]>([]);
  const localTodayKey = useLocalDateKey();

  // Pending Logout Protection Modal state
  const [pendingLogoutModal, setPendingLogoutModal] = useState<{
    open: boolean;
    pendingCount: number;
    isSyncing: boolean;
    error: string | null;
  }>({ open: false, pendingCount: 0, isSyncing: false, error: null });

  // Firebase Auth + Cloud Multi-Profile State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [adminAccess, setAdminAccess] = useState<AdminAccessState>(() => createNonAdminAccessState(false));
  const [publicAppConfig, setPublicAppConfig] = useState<PublicAppConfig>(DEFAULT_PUBLIC_APP_CONFIG);
  const [accountIntervention, setAccountIntervention] = useState<AdminInterventionDoc | null>(null);
  const [dismissedBannerText, setDismissedBannerText] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<ProfileSummaryCard[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(false);
  const [profileBusyAction, setProfileBusyAction] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [legacyData, setLegacyData] = useState<LegacyLocalSummary | null>(null);
  const [legacyDismissed, setLegacyDismissed] = useState(false);
  const legacyDismissedRef = useRef(false);
  legacyDismissedRef.current = legacyDismissed;

  const [activeProfileSlot, setActiveProfileSlot] = useState<ProfileSlot | null>(null);
  const [lastUsedProfileSlot, setLastUsedProfileSlot] = useState<ProfileSlot | null>(null);
  const [restoringSession, setRestoringSession] = useState(false);
  const autoRestoreAttemptedUidRef = useRef<string | null>(null);
  const [activeProfileMeta, setActiveProfileMeta] = useState<{
    displayName: string;
    avatarId: string;
    profilePhotoUrl?: string | null;
    rankingThumbDataUrl?: string | null;
    migrationApplied: boolean;
  } | null>(null);
  const [profileEditSectionPreset, setProfileEditSectionPreset] = useState<
    'general' | 'photo' | 'tradition' | null
  >(null);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [cloudSyncPending, setCloudSyncPending] = useState(false);

  const revisionsRef = useRef<ProfileRevisions>({
    profile: 1,
    progress: 1,
    quizzes: 1,
    library: 1,
    ministry: 1,
  });
  const lastQueuedStateRef = useRef<TeolearnState | null>(null);
  const latestStateRef = useRef<TeolearnState>(state);
  latestStateRef.current = state;
  const firebaseUserRef = useRef<User | null>(null);
  firebaseUserRef.current = firebaseUser;
  const activeProfileSlotRef = useRef<ProfileSlot | null>(null);
  activeProfileSlotRef.current = activeProfileSlot;

  // LGPD Legal Modal + Cookie Consent Banner
  const [legalModal, setLegalModal] = useState<{ open: boolean; tab: LegalTabId }>({
    open: false,
    tab: 'privacidade',
  });
  const initialStoredConsent = useMemo(() => readStoredCookiePreferences(), []);
  const initialTermsAcceptance = useMemo(() => readTermsAcceptance(), []);
  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences>(
    () => initialStoredConsent ?? createDefaultCookiePreferences()
  );
  const [hasValidCookieChoice, setHasValidCookieChoice] = useState<boolean>(
    () => initialStoredConsent !== null
  );
  const [termsAcceptance, setTermsAcceptance] = useState<TermsAcceptanceRecord | null>(
    () => initialTermsAcceptance
  );
  const [cookieBannerVisible, setCookieBannerVisible] = useState<boolean>(false);
  const [cookieCustomizeOpen, setCookieCustomizeOpen] = useState(false);

  const handleOpenLegal = useCallback((tab: LegalTabId) => {
    setLegalModal({ open: true, tab });
  }, []);

  const handleCloseLegal = useCallback(() => {
    setLegalModal((prev) => ({ ...prev, open: false }));
  }, []);

  const handleOpenCookieSettings = useCallback(() => {
    setCookieCustomizeOpen(true);
  }, []);

  const handleSaveCookieChoice = useCallback(
    (nextPrefs: CookiePreferences) => {
      persistCookiePreferencesLocally(nextPrefs);
      setCookiePrefs(nextPrefs);
      setHasValidCookieChoice(true);
      setCookieBannerVisible(false);
      setCookieCustomizeOpen(false);
      if (firebaseUser) {
        void saveAccountCookiePreferences(firebaseUser.uid, nextPrefs).catch(() => {
          // Non-blocking sync; consent choice is preserved and retried on next account init
        });
      }
    },
    [firebaseUser]
  );

  const handleConfirmTerms = useCallback(() => {
    const record = persistTermsAcceptance();
    setTermsAcceptance(record);
  }, []);

  const handleReopenCookieGate = useCallback(() => {
    clearStoredCookiePreferences();
    setHasValidCookieChoice(false);
  }, []);

  const buildCryptoSession = useCallback((user: User) => ({
    uid: user.uid,
    accountCreatedAt: user.metadata?.creationTime ?? null,
  }), []);

  // Install sanitized runtime logger listeners and load authoritative global app config
  useEffect(() => {
    installGlobalRuntimeErrorListeners();
    const unsubCfg = subscribePublicAppConfig((cfg) => {
      setPublicAppConfig(cfg);
    });
    void loadPublicAppConfig().then((res) => {
      setPublicAppConfig(res.config);
    });
    return () => {
      unsubCfg();
    };
  }, []);

  // Persist sanitized runtime errors to Firestore when authenticated and enabled by platform settings
  const persistedErrorsSessionRef = useRef<{ count: number; keys: Set<string> }>({
    count: 0,
    keys: new Set(),
  });
  useEffect(() => {
    const uid = firebaseUser?.uid;
    const enabled = publicAppConfig.platformSettings?.persistErrorLogsEnabled !== false;
    if (!uid || !enabled) {
      setPersistentErrorSink(null);
      return;
    }
    setPersistentErrorSink((entry) => {
      const cache = persistedErrorsSessionRef.current;
      if (cache.count >= 6) return;
      const dedupeKey = `${entry.module}:${entry.message}`;
      if (cache.keys.has(dedupeKey)) return;
      cache.keys.add(dedupeKey);
      cache.count += 1;
      void persistDiagnosticErrorLog({
        ownerUid: uid,
        category: entry.category,
        module: entry.module,
        severity: entry.severity,
        message: entry.message,
        errorCode: entry.errorCode,
        technicalDetails: entry.technicalDetails,
        appVersion: APP_VERSION,
      });
    });
    return () => {
      setPersistentErrorSink(null);
    };
  }, [firebaseUser?.uid, publicAppConfig.platformSettings?.persistErrorLogsEnabled]);

  // Subscribe to centralized connectivity monitor, sync engine, and browser network events
  useEffect(() => {
    const unsubConn = connectivityMonitor.subscribe((snap) => {
      setConnectivitySnap(snap);
      if (snap.state === 'connected') {
        setStartupPassed(true);
        setLimitedLocalMode(false);
      }
    });
    const unsubSync = syncEngine.subscribe((snap) => {
      setSyncSnap(snap);
      if (snap.lastError && snap.needsInterventionCount > 0) {
        setCloudSyncError(snap.lastError);
      } else if (snap.pendingCount === 0) {
        setCloudSyncError(null);
      }
    });
    const detachListeners = connectivityMonitor.attachBrowserListeners();

    connectivityMonitor.setOnRecovered(async () => {
      const user = firebaseUserRef.current;
      const slot = activeProfileSlotRef.current;
      if (!user || !slot) return;
      setIsSyncingAfterRecovery(true);
      try {
        const res = await syncEngine.flushQueue(buildCryptoSession(user), slot, {
          onStateMerged: (mergedState, newRev) => {
            revisionsRef.current = { ...revisionsRef.current, profile: newRev };
            lastQueuedStateRef.current = mergedState;
            setState(mergedState);
          },
        });
        if (res.syncedCount > 0 && res.remainingCount === 0) {
          setSyncRecoveryNotice(
            res.hadConflicts
              ? `Conexão restabelecida — ${res.syncedCount} alteração(ões) mescladas e sincronizadas com a nuvem.`
              : `Conexão restabelecida — ${res.syncedCount} alteração(ões) sincronizadas com a nuvem.`
          );
          window.setTimeout(() => setSyncRecoveryNotice(null), 5000);
        }
      } finally {
        setIsSyncingAfterRecovery(false);
      }
    });

    const initTimer = window.setTimeout(() => {
      void connectivityMonitor.probeNow();
    }, 80);

    return () => {
      window.clearTimeout(initTimer);
      connectivityMonitor.setOnRecovered(undefined);
      detachListeners();
      unsubConn();
      unsubSync();
    };
  }, [buildCryptoSession]);

  const handleManualConnectivityRetry = useCallback(() => {
    void connectivityMonitor.probeNow();
  }, []);

  // Listen to real Firebase Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && !user.emailVerified) {
        void signOutUser().catch(() => {});
        syncEngine.handleUserSignedOut(user.uid);
        clearNavigationSession(user.uid, false);
        clearAllAccountQuizSessions(user.uid);
        autoRestoreAttemptedUidRef.current = null;
        setFirebaseUser(null);
        setAdminAccess(createNonAdminAccessState(true));
        setAccountIntervention(null);
        setActiveProfileSlot(null);
        setLastUsedProfileSlot(null);
        setActiveProfileMeta(null);
        lastQueuedStateRef.current = null;
        setAuthError('Sua conta Google precisa ter um e-mail verificado para acessar o Tevok.');
        setAuthReady(true);
        return;
      }

      if (user) {
        setAuthError(null);
        setFirebaseUser(user);
        setAdminAccess(createNonAdminAccessState(false));
        void checkAdminAccess(user).then((access) => {
          if (firebaseUserRef.current?.uid === user.uid) {
            setAdminAccess(access);
          }
        });
        void fetchUserInterventionDoc(user.uid).then((docData) => {
          if (firebaseUserRef.current?.uid === user.uid) {
            setAccountIntervention(docData);
          }
        });
        void syncEngine.setActiveContext(user.uid, activeProfileSlotRef.current);
      } else {
        const prevUid = firebaseUserRef.current?.uid;
        syncEngine.handleUserSignedOut(prevUid);
        autoRestoreAttemptedUidRef.current = null;
        setFirebaseUser(null);
        setAdminAccess(createNonAdminAccessState(false));
        setAccountIntervention(null);
        setProfiles([]);
        setActiveProfileSlot(null);
        setLastUsedProfileSlot(null);
        setActiveProfileMeta(null);
        setLegacyData(null);
        setCloudSyncError(null);
        lastQueuedStateRef.current = null;
        setState(createInitialState());
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Load account documents, profile list, and inspect legacy local data when user signs in
  useEffect(() => {
    if (!firebaseUser) return;
    let active = true;
    setLoadingProfiles(true);
    setProfileError(null);

    const bootstrapAccount = async () => {
      try {
        const storedConsent = readStoredCookiePreferences();
        await ensureAccountDocuments(firebaseUser, storedConsent);
        const [loadedProfiles, legacySummary] = await Promise.all([
          listUserProfiles(firebaseUser.uid),
          legacyDismissedRef.current ? Promise.resolve(null) : inspectLegacyLocalData(),
        ]);
        if (!active) return;
        setProfiles(loadedProfiles);
        setLegacyData(legacySummary?.hasLegacyData ? legacySummary : null);

        // Restore verified active profile & navigation context strictly after Auth + Firestore confirmation
        const savedNav = readNavigationSession(firebaseUser.uid);
        setLastUsedProfileSlot(savedNav?.lastUsedProfileSlot ?? null);
        if (
          !activeProfileSlotRef.current &&
          autoRestoreAttemptedUidRef.current !== firebaseUser.uid
        ) {
          autoRestoreAttemptedUidRef.current = firebaseUser.uid;
          const restorable = resolveRestorableSlot(
            savedNav,
            loadedProfiles.map((p) => p.slot),
          );
          if (restorable) {
            setRestoringSession(true);
            try {
              const bundle = await loadProfileState(firebaseUser.uid, restorable, {
                touchActiveSlot: false,
              });
              if (!active) return;
              await activateLoadedBundleRef.current(bundle, firebaseUser, savedNav);
            } catch {
              // If restoring fails transiently, fall back cleanly to ProfileSelectorScreen
              clearNavigationSession(firebaseUser.uid, true);
            } finally {
              if (active) setRestoringSession(false);
            }
          }
        }
      } catch (err: unknown) {
        if (!active) return;
        connectivityMonitor.reportRuntimeError(err);
        setProfileError(
          err instanceof Error
            ? 'Não foi possível carregar os perfis da sua conta na nuvem. Verifique sua conexão e tente novamente.'
            : 'Erro ao sincronizar sua conta com o Firebase.'
        );
      } finally {
        if (active) setLoadingProfiles(false);
      }
    };

    void bootstrapAccount();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  const flushCloudSync = useCallback(
    async (overrideState?: TeolearnState, retryIntervention = false): Promise<boolean> => {
      if (!firebaseUser || !activeProfileSlot || !activeProfileMeta || !lastQueuedStateRef.current) {
        return true;
      }
      const session = buildCryptoSession(firebaseUser);
      const targetState = overrideState ?? latestStateRef.current;
      const dirty = detectDirtyScopes(lastQueuedStateRef.current, targetState);

      setCloudSyncPending(true);
      try {
        if (dirty.profile || dirty.buckets.length > 0) {
          const baseSnapshot = lastQueuedStateRef.current;
          // Persist encrypted into IndexedDB FIRST ("Salvo neste dispositivo")
          const enqueued = await syncEngine.enqueueStateMutation({
            session,
            profileSlot: activeProfileSlot,
            baseState: baseSnapshot,
            targetState,
            baseRevision: revisionsRef.current.profile,
            autoFlush: false,
          });
          lastQueuedStateRef.current = targetState;
          if (!enqueued.record) return false;
        }

        const flushResult = retryIntervention
          ? await syncEngine.retryInterventionOperations(session, activeProfileSlot, {
              onStateMerged: (mergedState, newRev) => {
                revisionsRef.current = { ...revisionsRef.current, profile: newRev };
                lastQueuedStateRef.current = mergedState;
                setState(mergedState);
              },
            })
          : await syncEngine.flushQueue(session, activeProfileSlot, {
              onStateMerged: (mergedState, newRev) => {
                revisionsRef.current = { ...revisionsRef.current, profile: newRev };
                lastQueuedStateRef.current = mergedState;
                setState(mergedState);
              },
            });

        if (flushResult.remainingCount === 0) {
          setCloudSyncError(null);
          return true;
        }

        if (flushResult.lastError) {
          setCloudSyncError(flushResult.lastError);
        }
        return false;
      } catch (err) {
        connectivityMonitor.reportRuntimeError(err);
        setCloudSyncError(
          'Alteração salva com criptografia neste dispositivo. A sincronização na nuvem será retomada automaticamente.'
        );
        return false;
      } finally {
        setCloudSyncPending(false);
      }
    },
    [firebaseUser, activeProfileSlot, activeProfileMeta, buildCryptoSession]
  );

  const activateLoadedBundle = useCallback(
    async (
      bundle: LoadedProfileBundle,
      user: User,
      restoredNav: PersistedNavigationState | null = null,
    ) => {
      revisionsRef.current = bundle.revisions;
      const session = buildCryptoSession(user);

      // Rehydrate any encrypted pending changes preserved in IndexedDB for this exact (uid, slot)
      const hydratedResult = await syncEngine.rehydratePendingOntoState(
        session,
        bundle.slot,
        bundle.state,
        bundle.revisions.profile,
      );

      const effectiveState = hydratedResult.effectiveState;

      // Merge local IndexedDB section intros and reading draft without overwriting newer Firestore state
      const [storedIntros, storedReadingDraft] = await Promise.all([
        localAppDb.loadSectionIntros(user.uid, bundle.slot).catch(() => ({})),
        localAppDb.loadReadingDraft(user.uid, bundle.slot).catch(() => null),
      ]);
      const mergedIntros = mergeSeenIntros(storedIntros, effectiveState.profile.seenIntros);
      const effectiveWithIntros: TeolearnState = areSeenIntrosEqual(
        effectiveState.profile.seenIntros,
        mergedIntros
      )
        ? effectiveState
        : {
            ...effectiveState,
            profile: { ...effectiveState.profile, seenIntros: mergedIntros },
          };
      // Mirror merged seen intros locally in IndexedDB for instant offline access
      void localAppDb.saveSectionIntros(user.uid, bundle.slot, mergedIntros).catch(() => {});

      // Keep cloud baseline so local-only intro union doesn't trigger an immediate solo write on boot
      lastQueuedStateRef.current = effectiveWithIntros;
      // Idempotent study progress & reward reconciliation (Quick Studies + Formação Cristã + achievements)
      const qsReconcile = reconcileStudyProgressAndRewards(
        effectiveWithIntros,
        readChapterTestaments,
      );
      const afterQsState = qsReconcile.changed
        ? qsReconcile.nextState
        : effectiveWithIntros;
      // Safe, idempotent migration of legacy flashcards -> unified collectiblesData (never alters legacy arrays or XP)
      const colMigration = migrateLegacyFlashcardsToCollectibles(afterQsState);
      const finalHydratedState: TeolearnState = colMigration.changed
        ? { ...afterQsState, collectiblesData: colMigration.nextCollectiblesData }
        : afterQsState;
      setLocalSeenIntros(mergedIntros);
      setIntrosReadyScope(`${user.uid}:${bundle.slot}`);
      setActiveProfileMeta({
        displayName: bundle.displayName,
        avatarId: bundle.avatarId,
        profilePhotoUrl: bundle.profilePhotoUrl ?? null,
        rankingThumbDataUrl: bundle.rankingThumbDataUrl ?? null,
        migrationApplied: bundle.migrationApplied,
      });
      setState(finalHydratedState);
      if (qsReconcile.changed && (qsReconcile.xpGranted > 0 || qsReconcile.unlockedAchievementIds.length > 0)) {
        const lvl = evaluateRankProgress(finalHydratedState);
        const totalActivitiesReconciled =
          qsReconcile.creditedQuickStudyIds.length +
          qsReconcile.creditedFormationTopicIds.length +
          qsReconcile.creditedFormationJourneyIds.length +
          qsReconcile.creditedCharacterIds.length;
        const isPureMilestoneUnlock = totalActivitiesReconciled === 0 && qsReconcile.xpGranted === 0;
        enqueueToastBatch([
          {
            id: `study-reconcile-${Date.now()}`,
            kind: isPureMilestoneUnlock ? 'achievement' : 'mission',
            title: isPureMilestoneUnlock
              ? 'Novos marcos e molduras desbloqueados'
              : 'Progresso e recompensas reconciliados',
            subtitle: isPureMilestoneUnlock
              ? `${qsReconcile.unlockedAchievementIds.length} conquista(s) de constância e história liberadas`
              : `${totalActivitiesReconciled} estudo(s) + ${qsReconcile.unlockedAchievementIds.length} conquista(s) atualizados`,
            praise: isPureMilestoneUnlock
              ? 'Sua caminhada contínua e tempo de conta no Tevok foram reconhecidos com novas insígnias e molduras.'
              : 'Seu progresso anterior foi verificado e o XP pendente foi creditado com integridade.',
            xpBonus: qsReconcile.xpGranted,
            prevXp: effectiveWithIntros.xp,
            newXp: finalHydratedState.xp,
            rankTitle: lvl.fullTitle,
            rankBadge: lvl.badgeLabel,
            nextRankTitle: lvl.nextSubLevelLabel,
            progressPercent: lvl.progressPercent,
          },
        ]);
      }

      // Sync verified community/development & 10-tier verified donor recognitions (never auto-granted)
      void Promise.all([
        fetchUserRecognitionsForUid(user.uid),
        fetchVerifiedDonorSummaryWithStatus(user.uid),
      ]).then(([awardIds, donorResult]) => {
        mutateState((prev) => {
          const existing = prev.specialRecognitionIds ?? [];
          const nonDonorCombined = Array.from(
            new Set([
              ...existing.filter((id) => !DONOR_ACHIEVEMENT_ID_SET.has(id)),
              ...awardIds.filter((id) => !DONOR_ACHIEVEMENT_ID_SET.has(id)),
            ]),
          );
          const merged = donorResult.ok
            ? reconcileDonorAwardIds(nonDonorCombined, donorResult.summary.currentLevel).slice(0, 30)
            : Array.from(new Set([...existing, ...awardIds])).slice(0, 30);
          const unchanged =
            merged.length === existing.length && merged.every((id, idx) => id === existing[idx]);
          if (unchanged) return prev;
          return {
            ...prev,
            specialRecognitionIds: merged,
          };
        }, false);
      });

      const shouldRestoreNav =
        restoredNav && restoredNav.activeProfileSlot === bundle.slot;
      const nextChapterId =
        shouldRestoreNav && restoredNav.activeChapterId
          ? restoredNav.activeChapterId
          : storedReadingDraft?.chapterId || effectiveWithIntros.lastBibleChapterId || 'jhn-4';
      const nextJumpVerse =
        shouldRestoreNav && restoredNav.bibleJumpVerse
          ? restoredNav.bibleJumpVerse
          : storedReadingDraft?.chapterId === nextChapterId
            ? storedReadingDraft.verseNumber
            : effectiveWithIntros.lastBibleVerse;
      const nextTab = shouldRestoreNav ? restoredNav.activeTab : 'inicio';
      const nextModule = shouldRestoreNav ? restoredNav.activeModule : 'hub';
      const nextQuizView = shouldRestoreNav ? restoredNav.quizSubView : 'hub';
      const nextQuizCategory = shouldRestoreNav ? restoredNav.quizCategoryPreset : 'Todas';
      const nextFormationTopicId =
        shouldRestoreNav && nextModule === 'formacao_crista'
          ? (restoredNav.formationTopicId ?? null)
          : null;
      const nextFormationStep =
        shouldRestoreNav && nextModule === 'formacao_crista' && typeof restoredNav.formationStepIdx === 'number'
          ? restoredNav.formationStepIdx
          : null;
      const nextFormationJourney =
        shouldRestoreNav && nextModule === 'formacao_crista'
          ? (restoredNav.formationJourneyId ?? null)
          : null;
      const nextSchoolUnit =
        shouldRestoreNav && (nextModule === 'escola' || nextModule === 'escola_nt')
          ? restoredNav.schoolUnitPreset
          : undefined;
      const nextSchoolStep =
        shouldRestoreNav && (nextModule === 'escola' || nextModule === 'escola_nt')
          ? restoredNav.schoolStepPreset
          : undefined;
      const nextBookTarget =
        shouldRestoreNav && (nextModule === 'escola_at' || nextModule === 'livros')
          ? (restoredNav.bookTargetId ?? null)
          : null;

      setActiveChapterId(nextChapterId);
      setBibleJumpVerse(nextJumpVerse);
      setFormationTopicTargetId(nextFormationTopicId);
      setFormationStepPreset(nextFormationStep);
      setFormationJourneyPreset(nextFormationJourney);
      setSchoolUnitPreset(nextSchoolUnit);
      setSchoolStepPreset(nextSchoolStep);
      setBookTargetId(nextBookTarget);
      setNavStack([]);
      setActiveTab(nextTab);
      setActiveModule(nextModule);
      setQuizSubView(nextQuizView);
      setQuizCategoryPreset(nextQuizCategory);
      setCloudSyncError(null);
      setLastUsedProfileSlot(bundle.slot);
      setActiveProfileSlot(bundle.slot);
      const activeScope = `${user.uid}:${bundle.slot}`;
      setSuspendedActivities(readSuspendedActivities(activeScope));
      setStudyReturnOriginState(readStudyReturnOrigin(activeScope));
      writeNavigationSession({
        uid: user.uid,
        activeProfileSlot: bundle.slot,
        lastUsedProfileSlot: bundle.slot,
        activeTab: nextTab,
        activeModule: nextModule,
        activeChapterId: nextChapterId,
        bibleJumpVerse: nextJumpVerse,
        quizSubView: nextQuizView,
        quizCategoryPreset: nextQuizCategory,
        formationTopicId: nextFormationTopicId ?? undefined,
        formationStepIdx: nextFormationStep ?? undefined,
        formationJourneyId: nextFormationJourney ?? undefined,
        schoolUnitPreset: nextSchoolUnit,
        schoolStepPreset: nextSchoolStep,
        bookTargetId: nextBookTarget ?? undefined,
      });
      await syncEngine.setActiveContext(user.uid, bundle.slot, bundle.revisions.profile);

      // If pending operations existed from before closing the app, flush them right away when connected
      if (hydratedResult.pendingCount > 0 && connectivityMonitor.getSnapshot().state === 'connected') {
        void syncEngine
          .flushQueue(session, bundle.slot, {
            onStateMerged: (mergedState, newRev) => {
              revisionsRef.current = { ...revisionsRef.current, profile: newRev };
              lastQueuedStateRef.current = mergedState;
              setState(mergedState);
            },
          })
          .then((res) => {
            if (res.syncedCount > 0 && res.remainingCount === 0) {
              setSyncRecoveryNotice(
                `Pendências anteriores sincronizadas com sucesso na nuvem (${res.syncedCount}).`
              );
              window.setTimeout(() => setSyncRecoveryNotice(null), 4500);
            }
          });
      }
    },
    [buildCryptoSession]
  );

  const activateLoadedBundleRef = useRef(activateLoadedBundle);
  activateLoadedBundleRef.current = activateLoadedBundle;

  const handleSelectProfile = useCallback(
    async (slot: ProfileSlot) => {
      if (!firebaseUser) return;
      setProfileError(null);
      setProfileBusyAction(`Carregando perfil na nuvem...`);
      try {
        const bundle = await loadProfileState(firebaseUser.uid, slot, { touchActiveSlot: true });
        await activateLoadedBundle(bundle, firebaseUser);
      } catch (err: unknown) {
        connectivityMonitor.reportRuntimeError(err);
        setProfileError(
          err instanceof Error
            ? err.message
            : 'Não foi possível abrir o perfil selecionado. Tente novamente.'
        );
      } finally {
        setProfileBusyAction(null);
      }
    },
    [firebaseUser, activateLoadedBundle]
  );

  const handleCreateProfile = useCallback(
    async (input: CreateProfileInput, useLegacyMigration?: boolean) => {
      if (!firebaseUser) return;
      setProfileError(null);
      setProfileBusyAction(
        useLegacyMigration
          ? 'Migrando seus dados locais com verificação na nuvem...'
          : 'Criando perfil na nuvem...'
      );

      try {
        const bundleHolder: { current: LoadedProfileBundle | null } = { current: null };

        if (useLegacyMigration && legacyData?.hasLegacyData && legacyData.state) {
          const migrationResult = await executeConfirmedLegacyMigration({
            legacy: legacyData,
            persistToCloud: async (sanitizedLegacy) => {
              bundleHolder.current = await createUserProfile(firebaseUser.uid, input, sanitizedLegacy);
            },
            verifyCloudIntegrity: async (expected) => {
              const saved = bundleHolder.current;
              if (!saved) return false;
              const verifiedBundle = await loadProfileState(firebaseUser.uid, saved.slot);
              return (
                verifiedBundle.state.xp === expected.xp &&
                verifiedBundle.state.readChapterIds.length === expected.readChapterIds.length &&
                verifiedBundle.state.notes.length === expected.notes.length &&
                verifiedBundle.state.completedUnitIds.length === expected.completedUnitIds.length
              );
            },
          });

          await recordMigrationLog({
            uid: firebaseUser.uid,
            status: migrationResult.migrated ? 'completed' : 'failed',
            targetSlot: bundleHolder.current?.slot ?? '',
            recordCount: legacyData.totalRecords,
            source: legacyData.source,
          }).catch(() => {});

          if (!migrationResult.migrated || !bundleHolder.current) {
            throw new Error(
              migrationResult.error ||
                'Não foi possível confirmar a migração na nuvem. Seus dados locais foram preservados.'
            );
          }

          setLegacyData(null);
        } else {
          bundleHolder.current = await createUserProfile(firebaseUser.uid, input, null);
        }

        const refreshed = await listUserProfiles(firebaseUser.uid);
        setProfiles(refreshed);
        await activateLoadedBundle(bundleHolder.current, firebaseUser);
      } catch (err: unknown) {
        setProfileError(
          err instanceof Error
            ? err.message
            : 'Não foi possível criar o perfil na nuvem. Tente novamente.'
        );
      } finally {
        setProfileBusyAction(null);
      }
    },
    [firebaseUser, legacyData, activateLoadedBundle]
  );

  const handleUpdateProfileIdentity = useCallback(
    async (
      slot: ProfileSlot,
      displayName: string,
      avatarId: string,
      extras?: EditProfileModalExtras,
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!firebaseUser) {
        return { ok: false, error: 'Sessão não autenticada.' };
      }
      setProfileError(null);
      setProfileBusyAction('Atualizando perfil na nuvem...');
      try {
        const updated = await updateProfileIdentity({
          uid: firebaseUser.uid,
          slot,
          displayName,
          avatarId,
          birthDate: extras?.birthDate,
          photoDraft: extras?.photoDraft,
          religiousPreference: extras?.religiousPreference,
        });
        const refreshed = await listUserProfiles(firebaseUser.uid);
        setProfiles(refreshed);
        if (activeProfileSlot === slot) {
          setActiveProfileMeta((prev) =>
            prev
              ? {
                  ...prev,
                  displayName: updated.displayName,
                  avatarId: updated.avatarId,
                  profilePhotoUrl: updated.profilePhotoUrl,
                  rankingThumbDataUrl: updated.rankingThumbDataUrl,
                }
              : prev
          );
          revisionsRef.current = updated.revisions;
          setState((prev) => {
            const nextProfile = {
              ...prev.profile,
              name: updated.displayName,
              photoMeta: updated.photoMeta,
            };
            if (updated.birthDate) {
              nextProfile.birthDate = updated.birthDate;
            } else if (extras && 'birthDate' in extras && !extras.birthDate) {
              delete nextProfile.birthDate;
            }
            const next: TeolearnState = {
              ...prev,
              profile: nextProfile,
            };
            if (extras && 'religiousPreference' in extras) {
              next.religiousPreference = updated.religiousPreference ?? null;
              next.religiousPromptState =
                updated.religiousPromptState ??
                buildCompletedReligiousPromptState(prev.religiousPromptState);
            }
            lastQueuedStateRef.current = next;
            void queueMyLeaderboardWrite({
              uid: firebaseUser.uid,
              slot,
              displayName: updated.displayName,
              avatarId: updated.avatarId,
              rankingThumbDataUrl: updated.rankingThumbDataUrl,
              accountGooglePhotoUrl: firebaseUser.photoURL ?? null,
              state: next,
            }).catch(() => {});
            return next;
          });
        }
        return { ok: true };
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Não foi possível atualizar o perfil.';
        setProfileError(message);
        return { ok: false, error: message };
      } finally {
        setProfileBusyAction(null);
      }
    },
    [firebaseUser, activeProfileSlot]
  );

  const handleDeleteProfile = useCallback(
    async (slot: ProfileSlot) => {
      if (!firebaseUser) return;
      setProfileError(null);
      setProfileBusyAction('Excluindo perfil e dados associados na nuvem...');
      try {
        await deleteProfileCascade(firebaseUser.uid, slot);
        await encryptedSyncQueue.purgeProfileQueue(firebaseUser.uid, slot);
        await localAppDb.clearProfileData(firebaseUser.uid, slot).catch(() => {});
        clearActiveQuizSession(`${firebaseUser.uid}:${slot}`);
        clearProfileSuspendedActivities(`${firebaseUser.uid}:${slot}`);
        clearStudyReturnOrigin(`${firebaseUser.uid}:${slot}`);
        clearProfileGuideFlags(`${firebaseUser.uid}:${slot}`);
        const refreshed = await listUserProfiles(firebaseUser.uid);
        setProfiles(refreshed);
        const saved = readNavigationSession(firebaseUser.uid);
        if (saved?.activeProfileSlot === slot || saved?.lastUsedProfileSlot === slot) {
          clearNavigationSession(firebaseUser.uid, false);
          setLastUsedProfileSlot(null);
        }
        if (activeProfileSlot === slot) {
          setActiveProfileSlot(null);
          setActiveProfileMeta(null);
          setLocalSeenIntros({});
          setIntrosReadyScope(null);
          setOpenIntroId(null);
          setSuspendedActivities([]);
          setStudyReturnOriginState(null);
          activeFormationStudyRef.current = null;
          lastQueuedStateRef.current = null;
          setState(createInitialState());
          await syncEngine.setActiveContext(firebaseUser.uid, null);
        }
      } catch (err: unknown) {
        setProfileError(
          err instanceof Error
            ? err.message
            : 'Não foi possível excluir o perfil agora. Tente novamente.'
        );
      } finally {
        setProfileBusyAction(null);
      }
    },
    [firebaseUser, activeProfileSlot]
  );

  const handleDeleteAccount = useCallback(async () => {
    if (!firebaseUser) return;
    const uid = firebaseUser.uid;
    setProfileError(null);
    setProfileBusyAction('Confirmando identidade e excluindo conta permanentemente...');
    try {
      await deleteAccountCascade(firebaseUser);
      await encryptedSyncQueue.purgeAccountQueue(uid);
      await localAppDb.clearAccountData(uid).catch(() => {});
      clearNavigationSession(uid, false);
      clearAllAccountQuizSessions(uid);
      clearAllAccountSuspendedActivities(uid);
      clearAllAccountStudyReturnOrigins(uid);
      clearAllAccountGuideFlags(uid);
      syncEngine.handleUserSignedOut(uid);
      setFirebaseUser(null);
      setProfiles([]);
      setActiveProfileSlot(null);
      setLastUsedProfileSlot(null);
      setActiveProfileMeta(null);
      setLocalSeenIntros({});
      setIntrosReadyScope(null);
      setOpenIntroId(null);
      setSuspendedActivities([]);
      setStudyReturnOriginState(null);
      activeFormationStudyRef.current = null;
      lastQueuedStateRef.current = null;
      setState(createInitialState());
    } catch (err: unknown) {
      setProfileError(mapFirebaseAuthError(err));
    } finally {
      setProfileBusyAction(null);
    }
  }, [firebaseUser]);

  const handleSwitchProfile = useCallback(async () => {
    // Persist any unsaved changes of the current profile encrypted FIRST without mixing queues
    await flushCloudSync();
    if (firebaseUser) {
      clearNavigationSession(firebaseUser.uid, true);
    }
    setActiveProfileSlot(null);
    setActiveProfileMeta(null);
    lastQueuedStateRef.current = null;
    setStudyReturnOriginState(null);
    activeFormationStudyRef.current = null;
    setNavStack([]);
    setActiveTab('inicio');
    setActiveModule('hub');
    if (firebaseUser) {
      await syncEngine.setActiveContext(firebaseUser.uid, null);
      setLoadingProfiles(true);
      try {
        const refreshed = await listUserProfiles(firebaseUser.uid);
        setProfiles(refreshed);
      } catch {
        // Keep last known list if refresh fails transiently
      } finally {
        setLoadingProfiles(false);
      }
    }
  }, [flushCloudSync, firebaseUser]);

  const executeSignOut = useCallback(async () => {
    const uid = firebaseUserRef.current?.uid;
    syncEngine.handleUserSignedOut(uid);
    clearNavigationSession(uid, false);
    clearAllAccountQuizSessions(uid);
    autoRestoreAttemptedUidRef.current = null;
    await signOutUser();
    setPendingLogoutModal({ open: false, pendingCount: 0, isSyncing: false, error: null });
    setAdminAccess(createNonAdminAccessState(false));
    setActiveProfileSlot(null);
    setLastUsedProfileSlot(null);
    setActiveProfileMeta(null);
    setSuspendedActivities([]);
    setStudyReturnOriginState(null);
    activeFormationStudyRef.current = null;
    lastQueuedStateRef.current = null;
    setProfiles([]);
    setNavStack([]);
    setState(createInitialState());
  }, []);

  const handleSignOut = useCallback(async () => {
    // Ensure any dirty in-memory state is encrypted into IndexedDB before checking queue
    await flushCloudSync();
    if (firebaseUser) {
      const pendingSummary = await syncEngine.getAccountPendingSummary(firebaseUser.uid);
      if (pendingSummary.totalPending > 0) {
        setPendingLogoutModal({
          open: true,
          pendingCount: pendingSummary.totalPending,
          isSyncing: false,
          error: null,
        });
        return;
      }
    }
    await executeSignOut();
  }, [flushCloudSync, firebaseUser, executeSignOut]);

  const handleSyncAndSignOut = useCallback(async () => {
    if (!firebaseUser) {
      await executeSignOut();
      return;
    }
    setPendingLogoutModal((prev) => ({ ...prev, isSyncing: true, error: null }));
    try {
      const session = buildCryptoSession(firebaseUser);
      const summary = await syncEngine.getAccountPendingSummary(firebaseUser.uid);
      for (const slot of Object.keys(summary.bySlot) as ProfileSlot[]) {
        await syncEngine.flushQueue(session, slot);
      }
      const after = await syncEngine.getAccountPendingSummary(firebaseUser.uid);
      if (after.totalPending === 0) {
        await executeSignOut();
      } else {
        setPendingLogoutModal({
          open: true,
          pendingCount: after.totalPending,
          isSyncing: false,
          error:
            'Ainda não foi possível confirmar o envio à nuvem. Você pode permanecer conectado ou sair mantendo os dados criptografados e protegidos neste dispositivo.',
        });
      }
    } catch {
      setPendingLogoutModal((prev) => ({
        ...prev,
        isSyncing: false,
        error: 'Sem conexão para sincronizar agora. Seus dados continuam criptografados no dispositivo.',
      }));
    }
  }, [firebaseUser, buildCryptoSession, executeSignOut]);

  const handleDismissLegacyBanner = useCallback(() => {
    setLegacyDismissed(true);
    setLegacyData(null);
    if (firebaseUser && legacyData) {
      void recordMigrationLog({
        uid: firebaseUser.uid,
        status: 'skipped',
        targetSlot: '',
        recordCount: legacyData.totalRecords,
        source: legacyData.source,
      }).catch(() => {});
    }
  }, [firebaseUser, legacyData]);

  const toastQueueRef = useRef<RewardNotification[]>([]);
  const nudgeCursorRef = useRef(0);

  const soundRef = useRef(state.preferences.soundEffects);
  useEffect(() => {
    soundRef.current = state.preferences.soundEffects;
  }, [state.preferences.soundEffects]);

  const autoShowRewardRef = useRef(state.preferences.autoShowRewardModal ?? true);
  useEffect(() => {
    autoShowRewardRef.current = state.preferences.autoShowRewardModal ?? true;
  }, [state.preferences.autoShowRewardModal]);

  const isFocusStudyingRef = useRef(false);
  useEffect(() => {
    const quietPref = state.preferences.quietDuringReading ?? true;
    const inLesson =
      activeTab === 'aprender' &&
      (activeModule === 'escola' || activeModule === 'escola_at' || activeModule === 'escola_nt') &&
      Boolean(schoolUnitPreset);
    isFocusStudyingRef.current =
      quietPref && (activeTab === 'biblia' || activeTab === 'desafios' || inLesson);
  }, [state.preferences.quietDuringReading, activeTab, activeModule, schoolUnitPreset]);

  const enqueueToastBatch = useCallback((items: RewardNotification[]) => {
    if (items.length === 0) return;
    const [first, ...rest] = items;
    const cue =
      first.kind === 'rank_up'
        ? 'rank_up'
        : first.kind === 'prayer'
        ? 'prayer'
        : first.kind === 'bibliomancy'
        ? 'sparkle'
        : first.kind === 'lesson' || first.kind === 'chapter'
        ? 'lesson_complete'
        : 'achievement';
    playSoundCue(cue, soundRef.current);
    setRewardToast((current) => {
      if (!current) {
        if (rest.length > 0) {
          toastQueueRef.current.push(...rest);
        }
        return first;
      }
      toastQueueRef.current.push(first, ...rest);
      return current;
    });
  }, []);

  const handleOpenPendingRewards = useCallback(() => {
    setState((prev) => {
      const queued = prev.pendingRewards ?? [];
      if (queued.length === 0) return prev;
      setTimeout(() => {
        enqueueToastBatch(queued);
      }, 10);
      return {
        ...prev,
        pendingRewards: [],
      };
    });
  }, [enqueueToastBatch]);

  const dismissToast = useCallback(() => {
    const next = toastQueueRef.current.shift() ?? null;
    setRewardToast(next);
  }, []);

  const isProfileHydrated = Boolean(
    activeProfileSlot && activeProfileMeta && !loadingProfiles && !restoringSession,
  );
  const readChapterTestaments = useMemo(() => getChapterTestamentMap(), []);
  const smartNotifications = useMemo(
    () => buildSmartNotifications(state, { profileLoaded: isProfileHydrated }),
    [state, isProfileHydrated],
  );
  const notificationsRef = useRef(smartNotifications);
  useEffect(() => {
    notificationsRef.current = smartNotifications;
  }, [smartNotifications]);

  // Cosmetic navigation UX: always guide user back to the top of primary content when opening views
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (activeTab === 'biblia' && bibleJumpVerse && bibleJumpVerse > 1) return;
    const raf = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTab, activeModule, activeChapterId, quizSubView, schoolUnitPreset, quizResetKey]);

  const latestStateRefForTimer = useRef(state);
  useEffect(() => {
    latestStateRefForTimer.current = state;
  }, [state]);

  // Auto-dismiss non-blocking collectible unlock toast cleanly
  useEffect(() => {
    if (!collectibleToast) return;
    const t = window.setTimeout(() => setCollectibleToast(null), 4800);
    return () => window.clearTimeout(t);
  }, [collectibleToast]);

  // Periodic gentle smart reminder with configurable interval, quiet hours & focus respect
  useEffect(() => {
    if (!activeProfileSlot) return;
    const intervalMins = state.preferences.reminderIntervalMinutes ?? 20;
    const notifSettings = state.preferences.notificationSettings;
    if (
      !(state.preferences.periodicReminders ?? true) ||
      intervalMins === 0 ||
      notifSettings?.enabled === false ||
      notifSettings?.frequency === 'silenciosa'
    ) {
      setReminderNudge(null);
      return;
    }
    const timer = window.setInterval(() => {
      if (isFocusStudyingRef.current) return;
      if (!shouldTriggerPeriodicNudge(latestStateRefForTimer.current, notificationsRef.current)) {
        return;
      }
      const unread = notificationsRef.current.filter((n) => !n.read);
      if (unread.length === 0) return;
      const picked = unread[nudgeCursorRef.current % unread.length];
      nudgeCursorRef.current += 1;
      setReminderNudge(picked);
      playSoundCue('notification', soundRef.current);
    }, intervalMins * 60_000);
    return () => window.clearInterval(timer);
  }, [
    activeProfileSlot,
    state.preferences.periodicReminders,
    state.preferences.reminderIntervalMinutes,
    state.preferences.notificationSettings,
  ]);

  // Persist navigation context whenever user navigates inside an active profile
  useEffect(() => {
    if (!firebaseUser || !activeProfileSlot) return;
    const activeFormation = activeModule === 'formacao_crista' ? activeFormationStudyRef.current : null;
    writeNavigationSession({
      uid: firebaseUser.uid,
      activeProfileSlot,
      lastUsedProfileSlot: activeProfileSlot,
      activeTab,
      activeModule,
      activeChapterId,
      bibleJumpVerse,
      quizSubView,
      quizCategoryPreset,
      formationTopicId:
        activeModule === 'formacao_crista'
          ? (activeFormation?.topicId ?? formationTopicTargetId ?? undefined)
          : undefined,
      formationStepIdx:
        activeModule === 'formacao_crista'
          ? (activeFormation?.stepIdx ?? formationStepPreset ?? undefined)
          : undefined,
      formationJourneyId:
        activeModule === 'formacao_crista'
          ? (activeFormation?.journeyId ?? formationJourneyPreset ?? undefined)
          : undefined,
      schoolUnitPreset,
      schoolStepPreset,
      bookTargetId: bookTargetId ?? undefined,
    });
  }, [
    firebaseUser,
    activeProfileSlot,
    activeTab,
    activeModule,
    activeChapterId,
    bibleJumpVerse,
    quizSubView,
    quizCategoryPreset,
    formationTopicTargetId,
    formationStepPreset,
    formationJourneyPreset,
    schoolUnitPreset,
    schoolStepPreset,
    bookTargetId,
  ]);

  useEffect(() => {
    const effectiveTheme = activeProfileSlot
      ? state.preferences.theme
      : getSavedGlobalTheme();
    document.documentElement.classList.toggle('dark', effectiveTheme === 'dark');
    if (activeProfileSlot) {
      setSavedGlobalTheme(state.preferences.theme);
    }
  }, [state.preferences.theme, activeProfileSlot]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.font = state.preferences.fontFamily ?? 'editorial';
    root.dataset.leading = state.preferences.lineHeight ?? 'normal';
    root.style.setProperty('--teolearn-font-scale', String(state.preferences.fontScale ?? 1));
  }, [state.preferences.fontFamily, state.preferences.lineHeight, state.preferences.fontScale]);

  // Sequential visual progression for the existing 4 StartupSplash stages.
  // Timers govern ONLY visual pacing (min 2000ms per stage + 3000ms final confirmation);
  // real network, cloud, auth, and context checks must truly succeed before advancing.
  const startupContextReady =
    !firebaseUser || (!loadingProfiles && !restoringSession);
  const startupIsOfflineFailure = connectivitySnap.state === 'disconnected';
  const startupIsServiceFailure =
    connectivitySnap.state === 'firebase_unavailable' ||
    connectivitySnap.state === 'permission_error' ||
    connectivitySnap.state === 'transient_error';
  const startupChecksComplete =
    startupPassed &&
    connectivitySnap.internetReachable &&
    connectivitySnap.firebaseReachable &&
    authReady &&
    startupContextReady &&
    !startupIsOfflineFailure &&
    !startupIsServiceFailure;

  useEffect(() => {
    if (limitedLocalMode || startupReadyHoldDone) return;
    if (startupIsOfflineFailure || startupIsServiceFailure) {
      // Never advance past a real failure or show "Tudo pronto!"
      return;
    }

    const elapsed = Date.now() - stageEnteredAtRef.current;
    const remainingForStep = Math.max(0, STARTUP_STEP_MIN_MS - elapsed);

    if (visualStage === 0) {
      if (!connectivitySnap.internetReachable) return;
      const timer = window.setTimeout(() => {
        stageEnteredAtRef.current = Date.now();
        setVisualStage(1);
      }, remainingForStep);
      return () => window.clearTimeout(timer);
    }

    if (visualStage === 1) {
      if (!connectivitySnap.firebaseReachable) return;
      const timer = window.setTimeout(() => {
        stageEnteredAtRef.current = Date.now();
        setVisualStage(2);
      }, remainingForStep);
      return () => window.clearTimeout(timer);
    }

    if (visualStage === 2) {
      if (!authReady) return;
      const timer = window.setTimeout(() => {
        stageEnteredAtRef.current = Date.now();
        setVisualStage(3);
      }, remainingForStep);
      return () => window.clearTimeout(timer);
    }

    if (visualStage === 3) {
      if (!startupContextReady || !startupPassed) return;
      const timer = window.setTimeout(() => {
        stageEnteredAtRef.current = Date.now();
        setVisualStage(4);
      }, remainingForStep);
      return () => window.clearTimeout(timer);
    }

    // visualStage === 4: show "Tudo pronto!" for exactly 3000ms before smooth exit
    const fadeStartMs = Math.max(0, STARTUP_READY_HOLD_MS - 320);
    const exitFadeTimer = window.setTimeout(() => {
      setStartupExiting(true);
    }, fadeStartMs);
    const finishTimer = window.setTimeout(() => {
      setStartupReadyHoldDone(true);
    }, STARTUP_READY_HOLD_MS);
    return () => {
      window.clearTimeout(exitFadeTimer);
      window.clearTimeout(finishTimer);
    };
  }, [
    limitedLocalMode,
    startupReadyHoldDone,
    startupIsOfflineFailure,
    startupIsServiceFailure,
    visualStage,
    connectivitySnap.internetReachable,
    connectivitySnap.firebaseReachable,
    authReady,
    startupContextReady,
    startupPassed,
  ]);

  // Tiered encrypted local persistence + batched Cloud Firestore sync
  const accumulatedBatchedCountRef = useRef(0);
  const cloudFlushTimerRef = useRef<number | null>(null);
  const localPersistTimerRef = useRef<number | null>(null);
  const pendingCloudTierRef = useRef<'immediate' | 'batched' | 'background' | 'local_only' | null>(null);

  const persistLocalOnlyEncrypted = useCallback(
    async (targetState: TeolearnState) => {
      if (!firebaseUser || !activeProfileSlot || !activeProfileMeta || !lastQueuedStateRef.current) {
        return;
      }
      const dirty = detectDirtyScopes(lastQueuedStateRef.current, targetState);
      if (!dirty.profile && dirty.buckets.length === 0) return;
      const session = buildCryptoSession(firebaseUser);
      const baseSnapshot = lastQueuedStateRef.current;
      const enqueued = await syncEngine.enqueueStateMutation({
        session,
        profileSlot: activeProfileSlot,
        baseState: baseSnapshot,
        targetState,
        baseRevision: revisionsRef.current.profile,
        autoFlush: false,
      });
      if (enqueued.record) {
        lastQueuedStateRef.current = targetState;
      }
      if (dirty.profile) {
        void queueMyLeaderboardWrite({
          uid: firebaseUser.uid,
          slot: activeProfileSlot,
          displayName: targetState.profile.name || activeProfileMeta.displayName,
          avatarId: activeProfileMeta.avatarId,
          rankingThumbDataUrl: activeProfileMeta.rankingThumbDataUrl ?? null,
          accountGooglePhotoUrl: firebaseUser.photoURL ?? null,
          state: targetState,
        }).catch(() => {});
      }
    },
    [firebaseUser, activeProfileSlot, activeProfileMeta, buildCryptoSession]
  );

  useEffect(() => {
    if (!firebaseUser || !activeProfileSlot || !activeProfileMeta || !lastQueuedStateRef.current) {
      return;
    }
    const dirty = detectDirtyScopes(lastQueuedStateRef.current, state);
    if (!dirty.profile && dirty.buckets.length === 0) {
      return;
    }

    const classification = classifyStateChange(lastQueuedStateRef.current, state);
    if (!classification.hasChanges) return;

    // 1. Always save UI preferences directly to IndexedDB (instant, zero Firestore cost)
    if (classification.reasons.includes('preferences_local_ui')) {
      void localAppDb.saveUiPreferences(
        `${firebaseUser.uid}:${activeProfileSlot}`,
        state.preferences as unknown as Record<string, unknown>,
        { uid: firebaseUser.uid, profileSlot: activeProfileSlot },
      ).catch(() => {});
    }

    // 2. For `local_only` changes (theme, fonts, layout toggles, bestRankingPosition):
    //    NEVER schedule a standalone Firestore write! Update UI immediately and let
    //    them ride along silently on the next real profile commit.
    if (!shouldScheduleCloudFlush(classification.tier)) {
      if (classification.reasons.includes('ranking_best_local')) {
        if (localPersistTimerRef.current !== null) {
          window.clearTimeout(localPersistTimerRef.current);
        }
        localPersistTimerRef.current = window.setTimeout(() => {
          localPersistTimerRef.current = null;
          void persistLocalOnlyEncrypted(latestStateRef.current);
        }, LOCAL_PERSIST_DEBOUNCE_MS);
      }
      if (!pendingCloudTierRef.current) {
        pendingCloudTierRef.current = 'local_only';
      }
      return;
    }

    // 3. Persist encrypted locally to IndexedDB quickly so partial progress is never lost
    if (localPersistTimerRef.current !== null) {
      window.clearTimeout(localPersistTimerRef.current);
    }
    localPersistTimerRef.current = window.setTimeout(() => {
      localPersistTimerRef.current = null;
      void persistLocalOnlyEncrypted(latestStateRef.current);
    }, LOCAL_PERSIST_DEBOUNCE_MS);

    // 4. Escalate priority tier (never downgrade an already-scheduled immediate flush)
    const prevTier = pendingCloudTierRef.current;
    const effectiveTier =
      prevTier === 'immediate' || classification.tier === 'immediate'
        ? 'immediate'
        : prevTier === 'batched' || classification.tier === 'batched'
          ? 'batched'
          : 'background';
    pendingCloudTierRef.current = effectiveTier;

    if (effectiveTier === 'batched') {
      accumulatedBatchedCountRef.current += 1;
    } else if (effectiveTier === 'immediate') {
      accumulatedBatchedCountRef.current = 0;
    }

    const delayMs = computeFlushDelayMs(effectiveTier, accumulatedBatchedCountRef.current);
    if (cloudFlushTimerRef.current !== null) {
      window.clearTimeout(cloudFlushTimerRef.current);
    }
    cloudFlushTimerRef.current = window.setTimeout(() => {
      cloudFlushTimerRef.current = null;
      pendingCloudTierRef.current = null;
      accumulatedBatchedCountRef.current = 0;
      void flushCloudSync(latestStateRef.current);
    }, delayMs);
  }, [state, firebaseUser, activeProfileSlot, activeProfileMeta, flushCloudSync, persistLocalOnlyEncrypted]);

  // Flush consolidated pending batch on page hide / tab close ONLY when real cloud changes exist
  useEffect(() => {
    const flushOnExit = () => {
      if (localPersistTimerRef.current !== null) {
        window.clearTimeout(localPersistTimerRef.current);
        localPersistTimerRef.current = null;
      }
      const tier = pendingCloudTierRef.current;
      if (cloudFlushTimerRef.current !== null) {
        window.clearTimeout(cloudFlushTimerRef.current);
        cloudFlushTimerRef.current = null;
      }
      if (!tier || tier === 'local_only') {
        return;
      }
      pendingCloudTierRef.current = null;
      accumulatedBatchedCountRef.current = 0;
      void flushCloudSync(latestStateRef.current);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') flushOnExit();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', flushOnExit);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', flushOnExit);
      if (localPersistTimerRef.current !== null) window.clearTimeout(localPersistTimerRef.current);
      if (cloudFlushTimerRef.current !== null) window.clearTimeout(cloudFlushTimerRef.current);
    };
  }, [flushCloudSync]);

  const mutateState = useCallback(
    (
      updater: (prev: TeolearnState, addReward: (item: RewardNotification) => void) => TeolearnState,
      silentRewards = false
    ) => {
      setState((prev) => {
        const batchRewards: RewardNotification[] = [];
        const addReward = (item: RewardNotification) => {
          if (!silentRewards) batchRewards.push(item);
        };
        const next = updater(prev, addReward);
        const unlockedAchievementIds = evaluateAchievements(next, readChapterTestaments);
        const newlyUnlocked = unlockedAchievementIds.filter(
          (id) => !prev.unlockedAchievementIds.includes(id)
        );

        let bonusXp = 0;
        for (const id of newlyUnlocked) {
          const def = ALL_ACHIEVEMENTS.find((a) => a.id === id);
          bonusXp += def?.xpReward ?? 0;
        }

        const xpMultPct = publicAppConfig.platformSettings?.xpMultiplierPercent ?? 100;
        const baseXpDelta = next.xp - prev.xp;
        const scaledBaseXp =
          xpMultPct !== 100 && baseXpDelta > 0 && baseXpDelta <= 250
            ? prev.xp + Math.min(450, Math.round(baseXpDelta * (xpMultPct / 100)))
            : next.xp;
        const finalXp = scaledBaseXp + bonusXp;
        const today = getTodayDateStr();
        const prevHistory = next.xpHistory ?? [{ date: today, xp: prev.xp, label: 'Início' }];
        let nextHistory = prevHistory;
        if (finalXp !== prev.xp) {
          const last = prevHistory[prevHistory.length - 1];
          const label = today.slice(5).split('-').reverse().join('/');
          if (last && last.date === today) {
            nextHistory = [...prevHistory.slice(0, -1), { date: today, xp: finalXp, label }];
          } else {
            nextHistory = [...prevHistory, { date: today, xp: finalXp, label }].slice(-60);
          }
        }

        let bonusXpAcc = next.xp;
        if (newlyUnlocked.length > 0 && !silentRewards) {
          for (const id of newlyUnlocked) {
            const def = ALL_ACHIEVEMENTS.find((a) => a.id === id);
            if (!def) continue;
            const prevAchXp = bonusXpAcc;
            bonusXpAcc += def.xpReward;
            const achLevel = evaluateRankProgress({
              ...next,
              xp: bonusXpAcc,
              unlockedAchievementIds,
            });
            batchRewards.push({
              id: `ach-${def.id}-${Date.now()}`,
              kind: 'achievement',
              title: def.title,
              subtitle: def.description,
              praise: 'Você evoluiu e desbloqueou uma conquista especial!',
              xpBonus: def.xpReward,
              prevXp: prevAchXp,
              newXp: bonusXpAcc,
              rankTitle: achLevel.fullTitle,
              rankBadge: achLevel.badgeLabel,
              nextRankTitle: achLevel.nextSubLevelLabel,
              progressPercent: achLevel.progressPercent,
            });
          }
        }

        // Continuously re-evaluate mastery-gated 8-rank ladder when user progresses
        let profile = next.profile;
        let nextRankHistory = next.rankHistory ?? [];
        if (prev.profile.onboardingComplete) {
          const stateForRank: TeolearnState = {
            ...next,
            xp: finalXp,
            unlockedAchievementIds,
          };
          const rankNow = evaluateRankProgress(stateForRank);
          const prevRankTitle = prev.profile.algorithmRankTitle;
          if (rankNow.fullTitle !== prevRankTitle) {
            const alreadyLast =
              nextRankHistory.length > 0 &&
              nextRankHistory[nextRankHistory.length - 1].rankTitle === rankNow.fullTitle;
            if (!alreadyLast) {
              nextRankHistory = [
                ...nextRankHistory,
                {
                  rankTitle: rankNow.fullTitle,
                  badgeLabel: rankNow.badgeLabel,
                  date: today,
                  xp: finalXp,
                },
              ].slice(-30);
            }
            if (!silentRewards) {
              batchRewards.push({
                id: `rank-${rankNow.fullTitle}-${Date.now()}`,
                kind: 'rank_up',
                title: rankNow.fullTitle,
                subtitle:
                  rankNow.nextSubLevelLabel === 'Patamar máximo'
                    ? 'Você alcançou o patamar máximo do Tevok!'
                    : `Próxima divisão: ${rankNow.nextSubLevelLabel}`,
                praise: 'Parabéns! Sua disciplina e domínio elevaram seu rank no Tevok.',
                prevXp: prev.xp,
                newXp: finalXp,
                rankTitle: rankNow.fullTitle,
                rankBadge: rankNow.badgeLabel,
                nextRankTitle: rankNow.nextSubLevelLabel,
                progressPercent: rankNow.progressPercent,
              });
            }
          }
          profile = {
            ...next.profile,
            category: rankNow.title,
            algorithmRankTitle: rankNow.fullTitle,
            algorithmRankReason: buildAdaptiveRankReason({
              ...stateForRank,
              profile: next.profile,
            }),
            preferredDepth: rankNow.suggestedDepth,
          };
        }

        let nextPendingRewards = next.pendingRewards ?? [];
        if (batchRewards.length > 0 && !silentRewards) {
          if (!autoShowRewardRef.current) {
            nextPendingRewards = [...nextPendingRewards, ...batchRewards].slice(-30);
          } else {
            const toShow = [...batchRewards];
            setTimeout(() => enqueueToastBatch(toShow), 20);
          }
        }

        let nextAchievementUnlockDates = next.achievementUnlockDates;
        let nextLearningEvents = next.learningEvents;
        if (newlyUnlocked.length > 0) {
          const updatedDates: Record<string, string> = { ...(next.achievementUnlockDates ?? {}) };
          for (const achId of newlyUnlocked) {
            if (!updatedDates[achId]) {
              updatedDates[achId] = today;
            }
            const def = ALL_ACHIEVEMENTS.find((a) => a.id === achId);
            if (def) {
              nextLearningEvents = appendLearningEvent(nextLearningEvents, {
                kind: 'achievement_unlocked',
                title: `Conquista: ${def.title}`,
                origin: 'conquista',
                status: 'recompensa',
                refId: def.id,
                xp: def.xpReward,
              });
            }
          }
          nextAchievementUnlockDates = updatedDates;
        }
        if (
          prev.profile.onboardingComplete &&
          profile.algorithmRankTitle &&
          profile.algorithmRankTitle !== prev.profile.algorithmRankTitle
        ) {
          nextLearningEvents = appendLearningEvent(nextLearningEvents, {
            kind: 'rank_up',
            title: `Novo rank: ${profile.algorithmRankTitle}`,
            origin: 'rank',
            status: 'recompensa',
            refId: profile.algorithmRankTitle,
          });
        }

        return {
          ...next,
          profile,
          xp: finalXp,
          xpHistory: nextHistory,
          rankHistory: nextRankHistory,
          unlockedAchievementIds,
          ...(nextAchievementUnlockDates ? { achievementUnlockDates: nextAchievementUnlockDates } : {}),
          ...(nextLearningEvents !== next.learningEvents ? { learningEvents: nextLearningEvents } : {}),
          pendingRewards: nextPendingRewards,
        };
      });
    },
    [readChapterTestaments, enqueueToastBatch, publicAppConfig.platformSettings?.xpMultiplierPercent]
  );

  const handleSaveProfileFrame = useCallback(
    async (partial: Partial<TeolearnState['profile']>): Promise<{ ok: boolean; error?: string }> => {
      const currentState = latestStateRef.current;
      const nextState: TeolearnState = {
        ...currentState,
        profile: {
          ...currentState.profile,
          ...partial,
        },
      };

      if (!firebaseUser || !activeProfileSlot || !activeProfileMeta) {
        mutateState((prev) => ({ ...prev, profile: { ...prev.profile, ...partial } }), true);
        return { ok: true };
      }

      try {
        const saved = await saveProfileState({
          uid: firebaseUser.uid,
          slot: activeProfileSlot,
          displayName: activeProfileMeta.displayName,
          avatarId: activeProfileMeta.avatarId,
          state: nextState,
          revisions: revisionsRef.current,
          migrationApplied: activeProfileMeta.migrationApplied,
          dirtyProfile: true,
          dirtyBuckets: [],
        });
        revisionsRef.current = saved.revisions;
        lastQueuedStateRef.current = nextState;
        latestStateRef.current = nextState;
        setState(nextState);
        setCloudSyncError(null);
        return { ok: true };
      } catch (err) {
        connectivityMonitor.reportRuntimeError(err);
        return {
          ok: false,
          error:
            'Não foi possível salvar a nova moldura no banco de dados agora. Verifique sua conexão; sua moldura anterior foi preservada.',
        };
      }
    },
    [firebaseUser, activeProfileSlot, activeProfileMeta, mutateState],
  );

  const bumpMinutes = (prev: TeolearnState, minutes: number) => {
    const today = getTodayDateStr();
    const prevDates = prev.activeStudyDates ?? [];
    const activeStudyDates = prevDates.includes(today) ? prevDates : [...prevDates, today].slice(-500);
    if (prev.lastActiveDate === today) {
      const nextStreak = Math.max(1, prev.streakDays);
      return {
        lastActiveDate: today,
        streakDays: nextStreak,
        bestStreakDays: Math.max(prev.bestStreakDays ?? 0, nextStreak),
        activeStudyDates,
        minutesStudiedToday: prev.minutesStudiedToday + minutes,
      };
    }
    const yStr = getPreviousDateKey(today);
    const nextStreak = prev.lastActiveDate === yStr ? prev.streakDays + 1 : 1;
    return {
      lastActiveDate: today,
      streakDays: nextStreak,
      bestStreakDays: Math.max(prev.bestStreakDays ?? 0, nextStreak),
      activeStudyDates,
      minutesStudiedToday: minutes,
    };
  };

  const getCurrentOriginSnapshot = useCallback((): NavOrigin => {
    let label = 'Início';
    if (activeTab === 'inicio') label = 'Início';
    else if (activeTab === 'biblia') label = 'Bíblia';
    else if (activeTab === 'desafios') label = 'Central de Quizzes';
    else if (activeTab === 'perfil') label = 'Perfil';
    else label = MODULE_ORIGIN_LABELS[activeModule] ?? 'Minha Escola';

    return {
      tab: activeTab,
      module: activeModule,
      label,
      schoolUnitPreset,
      schoolStepIdx: schoolStepPreset,
      atlasPlaceId: atlasTargetPlaceId,
      charId: charTargetId,
      quizSubView,
    };
  }, [
    activeTab,
    activeModule,
    schoolUnitPreset,
    schoolStepPreset,
    atlasTargetPlaceId,
    charTargetId,
    quizSubView,
  ]);

  const pushNavOrigin = useCallback(
    (override?: NavOrigin) => {
      const snap = override ?? getCurrentOriginSnapshot();
      setNavStack((prev) => {
        const last = prev[prev.length - 1];
        if (
          last &&
          last.tab === snap.tab &&
          last.module === snap.module &&
          last.schoolUnitPreset === snap.schoolUnitPreset &&
          last.schoolStepIdx === snap.schoolStepIdx
        ) {
          return prev;
        }
        return [...prev, snap].slice(-8);
      });
    },
    [getCurrentOriginSnapshot]
  );

  const handleGoBackOrigin = useCallback(() => {
    setNavStack((prev) => {
      if (prev.length === 0) return prev;
      const target = prev[prev.length - 1];
      setTimeout(() => {
        setActiveTab(target.tab);
        setActiveModule(target.module);
        setSchoolUnitPreset(target.schoolUnitPreset);
        setSchoolStepPreset(target.schoolStepIdx);
        setAtlasTargetPlaceId(target.atlasPlaceId ?? null);
        setCharTargetId(target.charId ?? null);
        if (target.quizSubView) {
          setQuizSubView(target.quizSubView);
        }
      }, 0);
      return prev.slice(0, -1);
    });
  }, []);

  const getActiveScopeKey = useCallback((): string | null => {
    return firebaseUser && activeProfileSlot ? `${firebaseUser.uid}:${activeProfileSlot}` : null;
  }, [firebaseUser, activeProfileSlot]);

  const maybeSuspendCurrentActivity = useCallback(
    (nextTab: MainTab, nextModule: ModuleId) => {
      const scopeKey = getActiveScopeKey();
      if (!scopeKey) return;
      if (nextTab === activeTab && nextModule === activeModule) return;

      let capturedOrigin: Omit<StudyReturnOrigin, 'hops' | 'createdAtIso' | 'updatedAtIso'> | null = null;

      // Leaving Christian Formation while actively studying a topic -> preserve exact step & return origin
      if (
        activeTab === 'aprender' &&
        activeModule === 'formacao_crista' &&
        (nextTab !== 'aprender' || nextModule !== 'formacao_crista')
      ) {
        const activeFormation = activeFormationStudyRef.current;
        if (activeFormation && activeFormation.topicId) {
          const nextList = suspendActivity(scopeKey, {
            id: `formation-${activeFormation.topicId}`,
            kind: 'formation',
            title: activeFormation.title,
            subtitle: `Etapa ${activeFormation.stepIdx + 1} de ${FORMATION_TOTAL_STEPS} · Formação Cristã`,
            returnLabel: `Voltar a ${activeFormation.title}`,
            tab: 'aprender',
            module: 'formacao_crista',
            formationTopicId: activeFormation.topicId,
            formationStepIdx: activeFormation.stepIdx,
            formationJourneyId: activeFormation.journeyId,
          });
          setSuspendedActivities(nextList);

          capturedOrigin = {
            id: `ret:formation:${activeFormation.topicId}`,
            sourceTab: 'aprender',
            sourceModule: 'formacao_crista',
            sourceContentId: activeFormation.topicId,
            sourceTitle: activeFormation.title,
            returnLabel: `Voltar para ${activeFormation.title}`,
            sourceStep: activeFormation.stepIdx,
            sourceJourneyId: activeFormation.journeyId,
            enteredVia: nextModule === 'colecionaveis' ? 'flashcard' : 'tab_switch',
          };

          // Persist pause state into user's formation progress & timeline (NEVER mark as completed!)
          mutateState((prev) => {
            const cur = normalizeFormationProgress(prev.christianFormationProgress);
            if (cur.completedTopicIds.includes(activeFormation.topicId)) return prev;
            const prevTopicStates = cur.topicStates ?? {};
            const prevEntry = prevTopicStates[activeFormation.topicId];
            const nowIso = new Date().toISOString();
            const safeStep = Math.max(0, Math.min(FORMATION_TOTAL_STEPS - 1, activeFormation.stepIdx));
            const lastCompletedStep = Math.max(prevEntry?.lastCompletedStep ?? -1, safeStep - 1);
            const progressPercent = Math.min(
              95,
              Math.max(10, Math.round(((Math.max(safeStep, lastCompletedStep + 1) + 1) / FORMATION_TOTAL_STEPS) * 90)),
            );
            const nextEvents = appendLearningEvent(prev.learningEvents, {
              kind: 'activity_paused',
              title: `Formação pausada: ${activeFormation.title}`,
              origin: 'formacao_crista',
              status: 'interrompido',
              refId: activeFormation.topicId,
              meta: {
                step: safeStep + 1,
                totalSteps: FORMATION_TOTAL_STEPS,
                progressPercent,
                journeyId: activeFormation.journeyId ?? prevEntry?.journeyId,
              },
            });
            return {
              ...prev,
              christianFormationProgress: {
                ...cur,
                lastVisitedTopicId: activeFormation.topicId,
                lastVisitedJourneyId: activeFormation.journeyId ?? cur.lastVisitedJourneyId,
                topicStates: {
                  ...prevTopicStates,
                  [activeFormation.topicId]: {
                    status: 'paused',
                    currentStep: safeStep,
                    lastCompletedStep,
                    totalSteps: FORMATION_TOTAL_STEPS,
                    progressPercent,
                    journeyId: activeFormation.journeyId ?? prevEntry?.journeyId,
                    startedAtIso: prevEntry?.startedAtIso ?? nowIso,
                    updatedAtIso: nowIso,
                  },
                },
              },
              learningEvents: nextEvents,
            };
          }, true);
        }
      }

      // Leaving Bible reading -> flush pending reading progress & suspend exact chapter/verse
      if (activeTab === 'biblia' && nextTab !== 'biblia') {
        void flushCloudSync(latestStateRef.current);
        const { book, chapter } = parseChapterId(activeChapterId);
        const nextList = suspendActivity(scopeKey, {
          id: 'bible-reading',
          kind: 'bible',
          title: `${book.name} ${chapter}`,
          subtitle: bibleJumpVerse ? `Versículo ${bibleJumpVerse}` : 'Leitura bíblica',
          returnLabel: 'Voltar à Bíblia',
          tab: 'biblia',
          module: 'biblia',
          activeChapterId,
          bibleJumpVerse,
        });
        setSuspendedActivities(nextList);
      }

      // Leaving Desafios while an active quiz session exists -> preserve exact recoverable state
      if (activeTab === 'desafios' && nextTab !== 'desafios') {
        const activeQuiz = readActiveQuizSession(scopeKey);
        if (activeQuiz && activeQuiz.view === 'play') {
          const nextList = suspendActivity(scopeKey, {
            id: 'quiz-active',
            kind: 'quiz',
            title: activeQuiz.sessionTitle || 'Quiz em andamento',
            subtitle: `Pergunta ${Math.min(activeQuiz.qIdx + 1, activeQuiz.questionIds.length)}/${activeQuiz.questionIds.length}`,
            returnLabel: 'Voltar ao Quiz',
            tab: 'desafios',
            module: 'quizzes',
            quizSubView: 'play',
          });
          setSuspendedActivities(nextList);
        }
      }

      // Leaving Bible School or Atlas -> suspend current study location
      if (
        activeTab === 'aprender' &&
        (activeModule === 'escola' || activeModule === 'escola_at' || activeModule === 'escola_nt' || activeModule === 'atlas') &&
        (nextTab !== 'aprender' || nextModule !== activeModule)
      ) {
        const isAtlas = activeModule === 'atlas';
        const isOTSchool = activeModule === 'escola_at';
        const nextList = suspendActivity(scopeKey, {
          id: isAtlas ? 'study-atlas' : isOTSchool ? 'study-school-at' : 'study-school',
          kind: 'study',
          title: isAtlas ? 'Atlas Bíblico' : isOTSchool ? 'Escola Bíblica AT' : 'Escola Bíblica NT',
          subtitle: isAtlas ? 'Exploração cartográfica' : 'Aula em andamento',
          returnLabel: isAtlas ? 'Voltar ao Atlas' : 'Voltar ao estudo',
          tab: 'aprender',
          module: activeModule,
          schoolUnitPreset,
          schoolStepPreset,
          atlasPlaceId: atlasTargetPlaceId,
          charId: charTargetId,
        });
        setSuspendedActivities(nextList);
        if (!capturedOrigin && !isAtlas) {
          capturedOrigin = {
            id: `ret:school:${activeModule}`,
            sourceTab: 'aprender',
            sourceModule: activeModule,
            sourceContentId: isOTSchool ? (bookTargetId ?? undefined) : schoolUnitPreset,
            sourceTitle: isOTSchool ? 'Escola Bíblica AT' : 'Escola Bíblica NT',
            returnLabel: isOTSchool ? 'Voltar à Escola AT' : 'Voltar à Escola NT',
            sourceStep: schoolStepPreset,
            enteredVia: nextModule === 'colecionaveis' ? 'flashcard' : 'tab_switch',
          };
        }
      }

      // Manage persistent multi-hop study return origin
      if (capturedOrigin) {
        const saved = setStudyReturnOrigin(scopeKey, capturedOrigin);
        setStudyReturnOriginState(saved);
      } else {
        const existingOrigin = readStudyReturnOrigin(scopeKey);
        if (existingOrigin) {
          if (
            nextTab === existingOrigin.sourceTab &&
            nextModule === existingOrigin.sourceModule
          ) {
            clearStudyReturnOrigin(scopeKey);
            setStudyReturnOriginState(null);
          } else {
            const bumped = recordStudyReturnHop(scopeKey);
            setStudyReturnOriginState(bumped);
          }
        }
      }
    },
    [
      getActiveScopeKey,
      activeTab,
      activeModule,
      activeChapterId,
      bibleJumpVerse,
      schoolUnitPreset,
      schoolStepPreset,
      bookTargetId,
      atlasTargetPlaceId,
      charTargetId,
      flushCloudSync,
      mutateState,
    ]
  );

  const handleReturnToStudyOrigin = useCallback(() => {
    const scopeKey = getActiveScopeKey();
    const origin = studyReturnOrigin ?? (scopeKey ? readStudyReturnOrigin(scopeKey) : null);
    if (!origin) return;
    playSoundCue('tap', soundRef.current);
    if (scopeKey) {
      clearStudyReturnOrigin(scopeKey);
      if (origin.sourceModule === 'formacao_crista' && origin.sourceContentId) {
        setSuspendedActivities(
          resolveSuspendedActivity(scopeKey, `formation-${origin.sourceContentId}`, 'resumed'),
        );
      }
    }
    setStudyReturnOriginState(null);
    setNavStack([]);

    if (origin.sourceModule === 'formacao_crista') {
      setFormationTopicTargetId(origin.sourceContentId ?? null);
      setFormationStepPreset(typeof origin.sourceStep === 'number' ? origin.sourceStep : null);
      setFormationJourneyPreset(origin.sourceJourneyId ?? null);
      setActiveTab('aprender');
      setActiveModule('formacao_crista');
      if (origin.sourceContentId) {
        mutateState((prev) => ({
          ...prev,
          learningEvents: appendLearningEvent(prev.learningEvents, {
            kind: 'activity_resumed',
            title: `Estudo retomado: ${origin.sourceTitle}`,
            origin: 'formacao_crista',
            status: 'retomado',
            refId: origin.sourceContentId!,
            meta: {
              step: typeof origin.sourceStep === 'number' ? origin.sourceStep + 1 : undefined,
              totalSteps: FORMATION_TOTAL_STEPS,
              journeyId: origin.sourceJourneyId,
            },
          }),
        }), true);
      }
      return;
    }

    if (origin.sourceModule === 'escola' || origin.sourceModule === 'escola_nt') {
      setSchoolUnitPreset(origin.sourceContentId);
      setSchoolStepPreset(origin.sourceStep);
      setActiveTab('aprender');
      setActiveModule(origin.sourceModule);
      return;
    }

    if (origin.sourceModule === 'escola_at') {
      setBookTargetId(origin.sourceContentId ?? null);
      setActiveTab('aprender');
      setActiveModule('escola_at');
      return;
    }

    if (origin.sourceTab === 'biblia' && origin.sourceChapterId) {
      setActiveChapterId(origin.sourceChapterId);
      setActiveTab('biblia');
      return;
    }

    setActiveTab(origin.sourceTab);
    setActiveModule(origin.sourceModule);
  }, [getActiveScopeKey, studyReturnOrigin, mutateState]);

  const handleDismissStudyReturnOrigin = useCallback(() => {
    const scopeKey = getActiveScopeKey();
    if (scopeKey) {
      clearStudyReturnOrigin(scopeKey);
    }
    setStudyReturnOriginState(null);
  }, [getActiveScopeKey]);

  const handleResumeSuspendedActivity = useCallback(
    (activity: SuspendedActivity) => {
      const scopeKey = getActiveScopeKey();
      if (scopeKey) {
        setSuspendedActivities(resolveSuspendedActivity(scopeKey, activity.id, 'resumed'));
        const curOrigin = readStudyReturnOrigin(scopeKey);
        if (
          curOrigin &&
          curOrigin.sourceModule === activity.module &&
          (!activity.formationTopicId || curOrigin.sourceContentId === activity.formationTopicId)
        ) {
          clearStudyReturnOrigin(scopeKey);
          setStudyReturnOriginState(null);
        }
      }
      playSoundCue('tap', soundRef.current);
      setNavStack([]);

      if (activity.kind === 'formation') {
        setFormationTopicTargetId(activity.formationTopicId ?? null);
        setFormationStepPreset(
          typeof activity.formationStepIdx === 'number' ? activity.formationStepIdx : null,
        );
        setFormationJourneyPreset(activity.formationJourneyId ?? null);
        setActiveTab('aprender');
        setActiveModule('formacao_crista');
        mutateState((prev) => ({
          ...prev,
          learningEvents: appendLearningEvent(prev.learningEvents, {
            kind: 'activity_resumed',
            title: `Estudo retomado: ${activity.title}`,
            origin: 'formacao_crista',
            status: 'retomado',
            refId: activity.formationTopicId ?? activity.id,
            meta: {
              step: typeof activity.formationStepIdx === 'number' ? activity.formationStepIdx + 1 : undefined,
              totalSteps: FORMATION_TOTAL_STEPS,
              journeyId: activity.formationJourneyId,
            },
          }),
        }), true);
        return;
      }

      if (activity.kind === 'quiz') {
        // Do NOT increment quizResetKey so QuizModule rehydrates cleanly from readActiveQuizSession
        setFixationPreset(null);
        setReviewQuestionIdPreset(null);
        setQuizSubView(activity.quizSubView ?? 'play');
        setActiveTab('desafios');
        return;
      }

      if (activity.kind === 'bible') {
        if (activity.activeChapterId) setActiveChapterId(activity.activeChapterId);
        setBibleJumpVerse(activity.bibleJumpVerse);
        setActiveTab('biblia');
        return;
      }

      if (activity.module === 'escola' || activity.module === 'escola_nt') {
        setSchoolUnitPreset(activity.schoolUnitPreset);
        setSchoolStepPreset(activity.schoolStepPreset);
      } else if (activity.module === 'escola_at') {
        setBookTargetId(activity.schoolUnitPreset ?? null);
      } else if (activity.module === 'atlas') {
        setAtlasTargetPlaceId(activity.atlasPlaceId ?? null);
      } else if (activity.module === 'personagens') {
        setCharTargetId(activity.charId ?? null);
      }
      setActiveTab(activity.tab);
      setActiveModule(activity.module);
    },
    [getActiveScopeKey, mutateState]
  );

  const handleDismissSuspendedActivity = useCallback(
    (activityId: string) => {
      const scopeKey = getActiveScopeKey();
      if (!scopeKey) return;
      if (activityId === 'quiz-active') {
        clearActiveQuizSession(scopeKey);
      }
      setSuspendedActivities(resolveSuspendedActivity(scopeKey, activityId, 'abandoned'));
    },
    [getActiveScopeKey]
  );

  const handleQuizActivityCleared = useCallback(() => {
    const scopeKey = getActiveScopeKey();
    if (!scopeKey) return;
    setSuspendedActivities(clearSuspendedActivitiesByKind(scopeKey, 'quiz'));
  }, [getActiveScopeKey]);

  const handleNavigateTab = (tab: MainTab) => {
    if (tab !== activeTab) {
      playSoundCue('tap', soundRef.current);
      maybeSuspendCurrentActivity(tab, tab === 'aprender' ? 'hub' : activeModule);
      if (tab === 'biblia') {
        trackAnalyticsEvent({ type: 'module_opened', moduleId: 'biblia' });
      } else if (tab === 'desafios') {
        trackAnalyticsEvent({ type: 'module_opened', moduleId: 'quizzes' });
      }
    }
    setNavStack([]);
    setSchoolUnitPreset(undefined);
    setSchoolStepPreset(undefined);
    setCharTargetId(null);
    setActiveTab(tab);
    if (tab === 'aprender') {
      setActiveModule('hub');
    }
    if (tab === 'desafios') {
      const scopeKey = getActiveScopeKey();
      const hasActiveQuiz = scopeKey ? readActiveQuizSession(scopeKey)?.view === 'play' : false;
      if (hasActiveQuiz && tab !== activeTab) {
        // Resuming from tab keeps the quiz intact without wiping state
        setQuizSubView('play');
      } else {
        setQuizSubView('hub');
        setQuizCategoryPreset('Todas');
        setFixationPreset(null);
        setReviewQuestionIdPreset(null);
        setQuizResetKey((k) => k + 1);
      }
    }
  };

  const handleOpenModule = (mod: ModuleId, targetId?: string) => {
    playSoundCue('tap', soundRef.current);
    const analyticsMod = mod === 'escola' ? 'escola_nt' : mod;
    if (analyticsMod !== 'hub' && analyticsMod !== 'admin' && analyticsMod !== 'configuracoes') {
      trackAnalyticsEvent({ type: 'module_opened', moduleId: analyticsMod });
    }
    const targetTab: MainTab = mod === 'biblia' ? 'biblia' : mod === 'quizzes' ? 'desafios' : 'aprender';
    maybeSuspendCurrentActivity(targetTab, mod);
    if (mod === 'biblia') {
      if (activeTab !== 'biblia') pushNavOrigin();
      if (targetId) setActiveChapterId(targetId);
      setActiveTab('biblia');
      return;
    }
    if (mod === 'quizzes') {
      if (activeTab !== 'desafios') pushNavOrigin();
      setActiveTab('desafios');
      if (targetId?.startsWith('category:')) {
        setQuizCategoryPreset(targetId.slice('category:'.length) || 'Todas');
        setQuizSubView('hub');
      } else {
        setQuizCategoryPreset('Todas');
        setQuizSubView(targetId === 'review' ? 'review' : 'hub');
      }
      setFixationPreset(null);
      setReviewQuestionIdPreset(null);
      setQuizResetKey((k) => k + 1);
      return;
    }
    if (activeTab !== 'aprender' || activeModule !== mod) {
      if (activeModule !== 'hub' || activeTab !== 'aprender') {
        pushNavOrigin();
      }
    }
    setActiveTab('aprender');
    setActiveModule(mod);
    if ((mod === 'escola' || mod === 'escola_nt') && targetId) {
      if (targetId.startsWith('qs-')) {
        setQuickStudyTargetId(targetId);
      } else {
        setQuickStudyTargetId(null);
        setSchoolUnitPreset(targetId);
        setSchoolStepPreset(undefined);
      }
    }
    if (mod === 'escola_at') {
      if (targetId?.startsWith('qs-')) {
        setQuickStudyTargetId(targetId);
        setBookTargetId(null);
      } else {
        setQuickStudyTargetId(null);
        setBookTargetId(targetId ?? null);
      }
    }
    if (mod === 'personagens') {
      setCharTargetId(targetId ?? null);
    }
    if (mod === 'atlas') {
      setAtlasTargetPlaceId(targetId ?? null);
    }
    if (mod === 'oracao') {
      setPrayerTargetId(targetId ?? null);
    }
    if (mod === 'bibliomancy') {
      setBibliomancyTargetId(targetId ?? null);
    }
    if (mod === 'termos') {
      setTermTargetId(targetId ?? null);
    }
    if (mod === 'formacao_crista') {
      setFormationTopicTargetId(targetId ?? null);
      setFormationStepPreset(null);
      setFormationJourneyPreset(null);
    }
    if (mod === 'colecionaveis') {
      setCollectibleTargetId(targetId ?? null);
    }
    if (mod === 'dons') {
      setGiftTargetId(targetId ?? null);
    }
  };

  const handleOpenBibleChapter = (chapterId: string, verseNumber?: number) => {
    if (activeTab !== 'biblia') {
      maybeSuspendCurrentActivity('biblia', 'biblia');
      pushNavOrigin();
    }
    setActiveChapterId(chapterId);
    setBibleJumpVerse(verseNumber);
    setActiveTab('biblia');
    const { book, chapter } = parseChapterId(chapterId);
    mutateState(
      (prev) => ({
        ...prev,
        lastBibleChapterId: chapterId,
        lastBibleVerse: verseNumber ?? (prev.lastBibleChapterId === chapterId ? prev.lastBibleVerse ?? 1 : 1),
        readingHistory: [
          { chapterId, reference: `${book.name} ${chapter}`, visitedAt: new Date().toISOString() },
          ...prev.readingHistory.filter((h) => h.chapterId !== chapterId),
        ].slice(0, 25),
      }),
      true
    );
  };

  const handleOpenBibleChapterFromLesson = (chapterId: string, lessonId: string, stepIdx: number) => {
    const lessonMeta = NT_CURRICULUM.find((l) => l.id === lessonId);
    pushNavOrigin({
      tab: 'aprender',
      module: 'escola_nt',
      label: `Aula: ${lessonMeta?.bookName ?? 'NT'} (Passo ${stepIdx + 1})`,
      schoolUnitPreset: lessonId,
      schoolStepIdx: stepIdx,
    });
    setActiveChapterId(chapterId);
    setBibleJumpVerse(undefined);
    setActiveTab('biblia');
    const { book, chapter } = parseChapterId(chapterId);
    mutateState(
      (prev) => ({
        ...prev,
        lastBibleChapterId: chapterId,
        lastBibleVerse: 1,
        readingHistory: [
          { chapterId, reference: `${book.name} ${chapter}`, visitedAt: new Date().toISOString() },
          ...prev.readingHistory.filter((h) => h.chapterId !== chapterId),
        ].slice(0, 25),
      }),
      true
    );
  };

  const handleUpdateReadingPosition = useCallback((chapterId: string, verseNumber: number) => {
    const uid = firebaseUserRef.current?.uid;
    const slot = activeProfileSlotRef.current;
    if (uid && slot) {
      void localAppDb.saveReadingDraft(uid, slot, { chapterId, verseNumber }).catch(() => {});
    }
    setState((prev) => {
      if (prev.lastBibleChapterId === chapterId && prev.lastBibleVerse === verseNumber) return prev;
      return {
        ...prev,
        lastBibleChapterId: chapterId,
        lastBibleVerse: verseNumber,
      };
    });
  }, []);

  const handleAddBookmark = (bookmark: Omit<BibleBookmark, 'id' | 'createdAt'>) => {
    mutateState((prev) => {
      const existing = prev.bookmarks ?? [];
      const filtered = existing.filter(
        (b) => !(b.chapterId === bookmark.chapterId && b.verseNumber === bookmark.verseNumber)
      );
      const entry: BibleBookmark = {
        ...bookmark,
        id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        lastBibleChapterId: bookmark.chapterId,
        lastBibleVerse: bookmark.verseNumber,
        bookmarks: [entry, ...filtered],
      };
    }, true);
  };

  const handleDeleteBookmark = (bookmarkId: string) => {
    mutateState(
      (prev) => ({
        ...prev,
        bookmarks: (prev.bookmarks ?? []).filter((b) => b.id !== bookmarkId),
      }),
      true
    );
  };

  const handleCompleteProverbDay = (day: number, chapterId: string) => {
    const today = getTodayDateStr();
    const todayDay = getLocalDayOfMonth(today);
    mutateState((prev, addReward) => {
      const doneDays = prev.proverbsCompletedDays ?? [];
      const doneDates = prev.proverbsCompletedDates ?? [];
      const prevDaily = prev.dailyReadingDone?.[today] ?? [];
      const dailyKey = `proverb-${chapterId}`;
      const isCompletingToday = day === todayDay;
      const alreadyDoneInHistory = doneDays.includes(day);
      const alreadyDoneToday =
        !isCompletingToday ||
        (doneDates.includes(today) && prevDaily.includes(dailyKey));

      // Skip redundant Firestore writes when already recorded for both history and today
      if (alreadyDoneInHistory && alreadyDoneToday) {
        return prev;
      }

      const xpGain = alreadyDoneInHistory ? 0 : 8;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      const nextDaily = isCompletingToday
        ? prevDaily.includes(dailyKey)
          ? prevDaily
          : [...prevDaily, dailyKey]
        : prevDaily;

      if (!alreadyDoneInHistory) {
        addReward({
          id: `proverb-${day}-${Date.now()}`,
          kind: 'proverb',
          title: `Provérbios ${day} concluído!`,
          subtitle: 'Você nutriu sua sabedoria prática de hoje.',
          praise: 'Parabéns pela constância diária na Palavra!',
          xpBonus: xpGain,
          prevXp: prev.xp,
          newXp,
          rankTitle: lvl.fullTitle,
          rankBadge: lvl.badgeLabel,
          nextRankTitle: lvl.nextSubLevelLabel,
          progressPercent: lvl.progressPercent,
        });
      }

      const nextEvents = appendLearningEvent(prev.learningEvents, {
        kind: 'lesson_completed',
        title: `Provérbios ${day} concluído`,
        origin: 'proverbios',
        status: 'concluido',
        refId: `proverb-${day}`,
        xp: xpGain > 0 ? xpGain : undefined,
      });

      const baseNext: TeolearnState = {
        ...prev,
        xp: newXp,
        ...bumpMinutes(prev, alreadyDoneInHistory ? 2 : 4),
        readChapterIds: prev.readChapterIds.includes(chapterId)
          ? prev.readChapterIds
          : [...prev.readChapterIds, chapterId],
        proverbsCompletedDays: alreadyDoneInHistory ? doneDays : [...doneDays, day],
        proverbsCompletedDates: isCompletingToday
          ? doneDates.includes(today)
            ? doneDates
            : [...doneDates, today]
          : doneDates,
        dailyReadingDone: isCompletingToday
          ? {
              ...(prev.dailyReadingDone ?? {}),
              [today]: nextDaily,
            }
          : prev.dailyReadingDone,
        learningEvents: nextEvents,
      };
      trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'proverbios', featureKey: 'proverb_day' });
      return applyDailyModuleProgress(baseNext, 'proverbios', today, 1);
    });
  };

  const handleMarkPrayerPrayed = (prayer: PrayerEntry) => {
    const today = getTodayDateStr();
    mutateState((prev, addReward) => {
      const current = prev.prayedPrayerIds ?? [];
      const already = current.includes(prayer.id);
      const xpGain = already ? 0 : 8;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      if (!already) {
        addReward({
          id: `prayer-${prayer.id}-${Date.now()}`,
          kind: 'prayer',
          title: `Oração registrada: ${prayer.title}`,
          subtitle: `${prayer.theme} · ${prayer.reference}`,
          praise: 'A oração fortalece o coração na presença de Deus. Em nome de Jesus, amém.',
          xpBonus: xpGain,
          prevXp: prev.xp,
          newXp,
          rankTitle: lvl.fullTitle,
          rankBadge: lvl.badgeLabel,
          nextRankTitle: lvl.nextSubLevelLabel,
          progressPercent: lvl.progressPercent,
        });
      }
      const nextEvents = already
        ? prev.learningEvents
        : appendLearningEvent(prev.learningEvents, {
            kind: 'lesson_completed',
            title: `Oração: ${prayer.title}`,
            origin: 'oracao',
            status: 'concluido',
            refId: prayer.id,
            xp: xpGain > 0 ? xpGain : undefined,
          });
      const nextState: TeolearnState = {
        ...prev,
        ...bumpMinutes(prev, 3),
        xp: newXp,
        prayedPrayerIds: already ? current : [...current, prayer.id],
        learningEvents: nextEvents,
      };
      trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'oracao', featureKey: 'prayer' });
      return applyDailyModuleProgress(nextState, 'oracao', today, 1);
    });
  };

  const handleMarkDailyPsalmPrayed = (psalmNumber: number, chapterId: string) => {
    const today = getTodayDateStr();
    mutateState((prev, addReward) => {
      const sync = applyDailyPsalmPrayerSync(prev, psalmNumber, chapterId, today);
      if (!sync.didUpdate) {
        return prev;
      }

      const newXp = prev.xp + sync.xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });

      if (sync.xpGain > 0) {
        addReward({
          id: `psalm-pray-${today}-${Date.now()}`,
          kind: 'prayer',
          title: `Oração do Salmo ${psalmNumber} concluída!`,
          subtitle: 'Você concluiu a oração do Salmo de hoje. A leitura do capítulo segue independente.',
          praise: 'Que a paz de Deus guarde seu coração! Em nome de Jesus, amém.',
          xpBonus: sync.xpGain,
          prevXp: prev.xp,
          newXp,
          rankTitle: lvl.fullTitle,
          rankBadge: lvl.badgeLabel,
          nextRankTitle: lvl.nextSubLevelLabel,
          progressPercent: lvl.progressPercent,
        });
      }

      const nextEvents = appendLearningEvent(prev.learningEvents, {
        kind: 'lesson_completed',
        title: `Oração do Salmo ${psalmNumber}`,
        origin: 'oracao',
        status: 'concluido',
        refId: chapterId,
        xp: sync.xpGain > 0 ? sync.xpGain : undefined,
      });

      const nextState: TeolearnState = {
        ...prev,
        ...bumpMinutes(prev, 3),
        xp: newXp,
        dailyPsalmPrayedDates: sync.dailyPsalmPrayedDates,
        dailyAssignedChapters: sync.dailyAssignedChapters,
        dailyReadingDone: sync.dailyReadingDone,
        learningEvents: nextEvents,
      };
      trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'oracao', featureKey: 'daily_psalm' });
      return applyDailyModuleProgress(nextState, 'oracao', today, 1);
    });
  };

  const handleToggleSavedContent = (input: SaveContentInput): boolean => {
    const willBeSaved = !isContentSavedInState(state, input.category, input.sourceId);
    playSoundCue('bookmark', soundRef.current);
    mutateState((prev) => toggleSavedItemInState(prev, input).nextState, true);
    return willBeSaved;
  };

  const handleRemoveSavedContent = (savedId: string) => {
    playSoundCue('toggle', soundRef.current);
    mutateState((prev) => removeSavedItemFromState(prev, savedId), true);
  };

  const handleOpenSavedItem = (item: SavedContentItem) => {
    if (item.category === 'biblia' && item.chapterId) {
      handleOpenBibleChapter(item.chapterId, item.verseNumber);
      return;
    }
    if (item.category === 'lugar' && item.targetId) {
      handleOpenAtlasPlace(item.targetId);
      return;
    }
    if (item.category === 'personagem' && item.targetId) {
      handleOpenCharacter(item.targetId);
      return;
    }
    handleOpenModule(item.moduleId, item.targetId ?? item.sourceId);
  };

  const handleMarkVersesVisited = useCallback((chapterId: string, verseNumbers: number[]) => {
    if (!chapterId || verseNumbers.length === 0) return;
    const uid = firebaseUserRef.current?.uid;
    const slot = activeProfileSlotRef.current;
    if (uid && slot) {
      void localAppDb
        .saveReadingDraft(uid, slot, {
          chapterId,
          verseNumber: verseNumbers[verseNumbers.length - 1] ?? 1,
          visitedVerses: { [chapterId]: verseNumbers },
        })
        .catch(() => {});
    }
    mutateState((prev) => {
      const existing = prev.chapterVisitedVerses?.[chapterId] ?? [];
      const set = new Set(existing);
      let changed = false;
      for (const v of verseNumbers) {
        if (!set.has(v)) {
          set.add(v);
          changed = true;
        }
      }
      if (!changed) return prev;
      return {
        ...prev,
        chapterVisitedVerses: {
          ...(prev.chapterVisitedVerses ?? {}),
          [chapterId]: Array.from(set).sort((a, b) => a - b),
        },
      };
    }, true);
  }, []);

  const handlePinDailyQuestion = useCallback((dateStr: string, questionId: string) => {
    if (!dateStr || !questionId) return;
    mutateState((prev) => {
      if (prev.dailyAssignedQuestionIds?.[dateStr]) return prev;
      return {
        ...prev,
        dailyAssignedQuestionIds: {
          ...(prev.dailyAssignedQuestionIds ?? {}),
          [dateStr]: questionId,
        },
      };
    }, true);
  }, []);

  const handleOpenAtlasPlace = (placeId?: string) => {
    if (activeTab !== 'aprender' || activeModule !== 'atlas') {
      maybeSuspendCurrentActivity('aprender', 'atlas');
      pushNavOrigin();
    }
    setAtlasTargetPlaceId(placeId ?? null);
    setActiveTab('aprender');
    setActiveModule('atlas');
  };

  const handleOpenCharacter = (charId: string) => {
    if (activeTab !== 'aprender' || activeModule !== 'personagens') {
      maybeSuspendCurrentActivity('aprender', 'personagens');
      pushNavOrigin();
    }
    setCharTargetId(charId);
    setActiveTab('aprender');
    setActiveModule('personagens');
  };

  const handleOpenTerm = (termIdOrName: string) => {
    if (activeTab !== 'aprender' || activeModule !== 'termos') {
      maybeSuspendCurrentActivity('aprender', 'termos');
      pushNavOrigin();
    }
    setTermTargetId(termIdOrName);
    setActiveTab('aprender');
    setActiveModule('termos');
  };

  const handleOpenBookStudies = (bookId: string, studyId?: string) => {
    if (activeTab !== 'aprender' || activeModule !== 'livros') {
      maybeSuspendCurrentActivity('aprender', 'livros');
      pushNavOrigin();
    }
    setBookTargetId(bookId);
    setStudyTargetId(studyId ?? null);
    setActiveTab('aprender');
    setActiveModule('livros');
  };

  const handleOpenOriginalLanguage = () => {
    if (activeTab !== 'aprender' || activeModule !== 'idiomas') {
      maybeSuspendCurrentActivity('aprender', 'idiomas');
      pushNavOrigin();
    }
    setActiveTab('aprender');
    setActiveModule('idiomas');
  };

  const handleVisitAtlasPlace = (placeId: string) => {
    const today = getTodayDateStr();
    mutateState((prev) => {
      const current = prev.atlasVisitedPlaceIds ?? [];
      if (current.includes(placeId)) return prev;
      trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'atlas', featureKey: 'visit_place' });
      const nextEvents = appendLearningEvent(prev.learningEvents, {
        kind: 'lesson_completed',
        title: `Atlas visitado: ${placeId}`,
        origin: 'atlas',
        status: 'concluido',
        refId: placeId,
      });
      return applyDailyModuleProgress(
        {
          ...prev,
          atlasVisitedPlaceIds: [...current, placeId],
          learningEvents: nextEvents,
        },
        'mundo',
        today,
        1,
      );
    }, true);
  };

  const handleCompleteStudyReward = (req: Omit<StudyRewardRequest, 'dateKey'>) => {
    const today = getTodayDateStr();
    mutateState((prev, addReward) => {
      const res = applyVerifiedStudyReward(prev, {
        ...req,
        dateKey: today,
      });
      if (!res.granted) return prev;
      const bumped = bumpMinutes(prev, 0);
      let nextWithStreak: TeolearnState = {
        ...res.nextState,
        lastActiveDate: bumped.lastActiveDate,
        streakDays: bumped.streakDays,
        bestStreakDays: bumped.bestStreakDays,
        activeStudyDates: bumped.activeStudyDates,
      };
      const catToTask: Partial<Record<StudyRewardRequest['category'], DailyTaskModuleId>> = {
        term: 'termos',
        book: 'livros',
        bible_lab: 'laboratorio',
        city: 'mundo',
        place_region: 'mundo',
        civilization: 'mundo',
        event_period: 'mundo',
      };
      const mappedTask = catToTask[req.category];
      if (mappedTask) {
        nextWithStreak = applyDailyModuleProgress(nextWithStreak, mappedTask, today, 1);
      }
      const catToOrigin: Record<
        StudyRewardRequest['category'],
        'atlas' | 'personagens' | 'termos' | 'mundo' | 'idiomas' | 'livros' | 'teologia' | 'laboratorio' | 'pregador' | 'oratoria' | 'dons' | 'revisao'
      > = {
        city: 'atlas',
        place_region: 'atlas',
        character: 'personagens',
        term: 'termos',
        civilization: 'mundo',
        event_period: 'mundo',
        original_word: 'idiomas',
        language_stage: 'idiomas',
        book: 'livros',
        perspective: 'teologia',
        bible_lab: 'laboratorio',
        preacher_stage: 'pregador',
        oratory_stage: 'oratoria',
        gifts_stage: 'dons',
        gift_study: 'dons',
        gift_theme: 'dons',
        adaptive_review: 'revisao',
      };
      const eventOrigin = catToOrigin[req.category] ?? 'livros';
      nextWithStreak = {
        ...nextWithStreak,
        learningEvents: appendLearningEvent(nextWithStreak.learningEvents, {
          kind: req.category === 'adaptive_review' ? 'review_completed' : 'lesson_completed',
          title: req.title,
          origin: eventOrigin,
          status: 'concluido',
          refId: req.itemId,
          xp: res.xpAwarded > 0 ? res.xpAwarded : undefined,
        }),
      };
      trackAnalyticsEvent({
        type: 'activity_complete',
        moduleId: eventOrigin,
        featureKey: req.category,
      });
      if (res.toastNotification) {
        addReward(res.toastNotification);
      }
      playSoundCue('sparkle', soundRef.current);
      return nextWithStreak;
    });
  };

  const handleCompleteOratoryDrill = (exerciseTitle: string, rubricAvg: number) => {
    const today = getTodayDateStr();
    const actionKey = `oratory-drill-${today}-${exerciseTitle.trim().toLowerCase().slice(0, 48)}`;
    mutateState((prev, addReward) => {
      const canClaim = canClaimActionXp(prev, actionKey);
      const xpGain = canClaim ? 10 : 0;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      if (canClaim) {
        addReward({
          id: `drill-${Date.now()}`,
          kind: 'lesson',
          title: 'Treino de Oratória concluído!',
          subtitle: `${exerciseTitle} · Média: ${rubricAvg.toFixed(1)}/5`,
          praise: 'Excelente prática! Cada treino deixa sua comunicação mais clara.',
          xpBonus: xpGain,
          prevXp: prev.xp,
          newXp,
          rankTitle: lvl.fullTitle,
          rankBadge: lvl.badgeLabel,
          nextRankTitle: lvl.nextSubLevelLabel,
          progressPercent: lvl.progressPercent,
        });
      } else {
        playSoundCue('save', soundRef.current);
      }
      return {
        ...prev,
        ...bumpMinutes(prev, canClaim ? 4 : 0),
        xp: newXp,
        oratoryDrillsCompleted: (prev.oratoryDrillsCompleted ?? 0) + (canClaim ? 1 : 0),
        rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
        learningEvents: canClaim
          ? appendLearningEvent(prev.learningEvents, {
              kind: 'lesson_completed',
              title: `Treino de Oratória: ${exerciseTitle}`,
              origin: 'oratoria',
              status: 'concluido',
              refId: actionKey,
              xp: xpGain,
            })
          : prev.learningEvents,
      };
    });
  };

  const handleCompleteDomainQuiz = (
    domain: 'pregacao' | 'oratoria' | 'dons',
    correctCount: number,
    totalCount: number
  ) => {
    const labelMap = {
      pregacao: 'Quiz de Pregação',
      oratoria: 'Quiz de Oratória',
      dons: 'Quiz de Dons e Discernimento',
    };
    const today = getTodayDateStr();
    const actionKey = `domain-quiz-${domain}-${today}`;
    mutateState((prev, addReward) => {
      const canClaim = correctCount > 0 && canClaimActionXp(prev, actionKey);
      const xpGain = canClaim ? 10 : 0;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      if (canClaim) {
        addReward({
          id: `domq-${domain}-${Date.now()}`,
          kind: 'fixation',
          title: `${labelMap[domain]}: ${correctCount}/${totalCount}`,
          subtitle: 'Seu histórico de domínio ministerial foi atualizado.',
          praise: 'Parabéns pela dedicação em aprofundar sua formação!',
          xpBonus: xpGain,
          prevXp: prev.xp,
          newXp,
          rankTitle: lvl.fullTitle,
          rankBadge: lvl.badgeLabel,
          nextRankTitle: lvl.nextSubLevelLabel,
          progressPercent: lvl.progressPercent,
        });
      }
      const quizOrigin = domain === 'pregacao' ? 'pregador' : domain;
      const nextState: TeolearnState = {
        ...prev,
        xp: newXp,
        rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
        preachingQuizzesCompleted:
          domain === 'pregacao' && canClaim ? (prev.preachingQuizzesCompleted ?? 0) + 1 : prev.preachingQuizzesCompleted,
        oratoryQuizzesCompleted:
          domain === 'oratoria' && canClaim ? (prev.oratoryQuizzesCompleted ?? 0) + 1 : prev.oratoryQuizzesCompleted,
        giftsQuizzesCompleted:
          domain === 'dons' && canClaim ? (prev.giftsQuizzesCompleted ?? 0) + 1 : prev.giftsQuizzesCompleted,
        learningEvents:
          correctCount > 0
            ? appendLearningEvent(prev.learningEvents, {
                kind: 'quiz_completed',
                title: `${labelMap[domain]} (${correctCount}/${totalCount})`,
                origin: quizOrigin,
                status: 'concluido',
                refId: actionKey,
                xp: xpGain > 0 ? xpGain : undefined,
              })
            : prev.learningEvents,
      };
      trackAnalyticsEvent({
        type: 'activity_complete',
        moduleId: quizOrigin,
        featureKey: 'domain_quiz',
      });
      if (domain === 'dons' && correctCount > 0) {
        return applyDailyModuleProgress(nextState, 'dons', today, 1);
      }
      return nextState;
    });
  };

  const handleStartFixationTest = (category?: string) => {
    setReviewQuestionIdPreset(null);
    setFixationPreset(category ?? '');
    setQuizSubView('play');
    setQuizResetKey((k) => k + 1);
    setActiveTab('desafios');
  };

  const handleReviewSingleQuestion = (questionId: string) => {
    pushNavOrigin();
    setFixationPreset(null);
    setReviewQuestionIdPreset(questionId);
    setQuizSubView('play');
    setQuizResetKey((k) => k + 1);
    setActiveTab('desafios');
  };

  const handleCompleteMission = (missionId: string, xpReward: number) => {
    const mission = NT_MISSIONS.find((m) => m.id === missionId);
    mutateState((prev, addReward) => {
      const done = prev.completedMissionIds ?? [];
      if (done.includes(missionId)) return prev;
      const xpGain = Math.min(xpReward, 12);
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      addReward({
        id: `mis-${missionId}-${Date.now()}`,
        kind: 'mission',
        title: mission?.title ?? 'Missão do NT concluída',
        subtitle: mission?.reference ?? 'Mais um passo firme nas Escrituras.',
        praise: 'Parabéns! Você avançou com constância nas missões do Novo Testamento.',
        xpBonus: xpGain,
        prevXp: prev.xp,
        newXp,
        rankTitle: lvl.fullTitle,
        rankBadge: lvl.badgeLabel,
        nextRankTitle: lvl.nextSubLevelLabel,
        progressPercent: lvl.progressPercent,
      });
      return {
        ...prev,
        ...bumpMinutes(prev, 4),
        xp: newXp,
        completedMissionIds: [...done, missionId],
        learningEvents: appendLearningEvent(prev.learningEvents, {
          kind: 'lesson_completed',
          title: mission?.title ?? 'Missão do NT concluída',
          origin: 'escola_nt',
          status: 'concluido',
          refId: missionId,
          xp: xpGain,
        }),
      };
    });
  };

  const handleCompleteQuickStudy = (study: QuickStudyItem) => {
    const actionKey = `quick_study:${study.id}`;
    mutateState((prev, addReward) => {
      const done = prev.completedMissionIds ?? [];
      const alreadyDone = done.includes(study.id);
      const alreadyRewarded = !canClaimActionXp(prev, actionKey);
      // Strictly idempotent: if both completion and XP action are already recorded, do not duplicate
      if (alreadyDone && alreadyRewarded) {
        return prev;
      }
      const xpGain = alreadyRewarded ? 0 : Math.min(Math.max(1, study.xpReward || 10), 12);
      const newXp = prev.xp + xpGain;
      const nextDone = alreadyDone ? done : [...done, study.id];
      const nextRewarded = alreadyRewarded
        ? (prev.rewardedActionIds ?? [])
        : [...(prev.rewardedActionIds ?? []), actionKey];
      const nextState: TeolearnState = {
        ...prev,
        ...bumpMinutes(prev, study.estimatedMin ?? 2),
        xp: newXp,
        completedMissionIds: nextDone,
        rewardedActionIds: nextRewarded,
        learningEvents: appendLearningEvent(prev.learningEvents, {
          kind: 'lesson_completed',
          title: `Estudo rápido ${study.testament}: ${study.title}`,
          origin: 'estudos_rapidos',
          status: 'concluido',
          refId: study.id,
          xp: xpGain > 0 ? xpGain : undefined,
        }),
      };
      const lvl = evaluateRankProgress(nextState);
      addReward({
        id: `qs-${study.id}-${Date.now()}`,
        kind: 'mission',
        title: `Estudo rápido ${study.testament} #${study.number}`,
        subtitle: `${study.title} (${study.keyRef})`,
        praise: `Excelente! Mais um estudo rápido do ${study.testament === 'AT' ? 'Antigo' : 'Novo'} Testamento concluído.`,
        xpBonus: xpGain,
        prevXp: prev.xp,
        newXp,
        rankTitle: lvl.fullTitle,
        rankBadge: lvl.badgeLabel,
        nextRankTitle: lvl.nextSubLevelLabel,
        progressPercent: lvl.progressPercent,
      });
      trackAnalyticsEvent({
        type: 'activity_complete',
        moduleId: 'estudos_rapidos',
        featureKey: study.testament.toLowerCase(),
      });
      return applyDailyModuleProgress(nextState, 'estudos_rapidos', getTodayDateStr(), 1);
    }, false);
  };

  const handleToggleATInterest = (groupId: string) => {
    mutateState((prev) => {
      const current = prev.interestedATGroups ?? [];
      const exists = current.includes(groupId);
      return {
        ...prev,
        interestedATGroups: exists
          ? current.filter((id) => id !== groupId)
          : [...current, groupId],
      };
    }, true);
  };

  const handleMasterTerm = (term: string) => {
    const today = getTodayDateStr();
    mutateState((prev, addReward) => {
      const current = prev.masteredTermIds ?? [];
      const actionKey = makeStudyActionKey('term', term);
      const norm = normalizeStudyItemId(term);
      if (
        current.some((t) => t === term || normalizeStudyItemId(t) === norm) ||
        (prev.rewardedActionIds ?? []).includes(actionKey)
      ) {
        return prev;
      }
      const xpGain = 6;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      addReward({
        id: `term-${term}-${Date.now()}`,
        kind: 'term',
        title: `Termo dominado: ${term}`,
        subtitle: 'Seu vocabulário bíblico e teológico está ficando mais forte.',
        praise: 'Excelente! Dominar termos difíceis abre a compreensão da Bíblia.',
        xpBonus: xpGain,
        prevXp: prev.xp,
        newXp,
        rankTitle: lvl.fullTitle,
        rankBadge: lvl.badgeLabel,
        nextRankTitle: lvl.nextSubLevelLabel,
        progressPercent: lvl.progressPercent,
      });
      const cid = getCollectibleIdForGlossaryTerm(term);
      const unlockedCol = unlockCollectible(prev.collectiblesData, cid, 'termos');
      const reviewedCol = markCollectibleReviewed(unlockedCol.nextState, cid);
      const nextState: TeolearnState = {
        ...prev,
        ...bumpMinutes(prev, 1),
        xp: newXp,
        masteredTermIds: [...current, term],
        rewardedActionIds: [...(prev.rewardedActionIds ?? []), actionKey],
        collectiblesData: reviewedCol.nextState,
        learningEvents: appendLearningEvent(prev.learningEvents, {
          kind: 'lesson_completed',
          title: `Termo dominado: ${term}`,
          origin: 'termos',
          status: 'concluido',
          refId: term,
          xp: xpGain,
        }),
      };
      trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'termos', featureKey: 'master_term' });
      return applyDailyModuleProgress(nextState, 'termos', today, 1);
    });
  };

  const handleCollectFlashcard = useCallback((entry: GlossaryEntry) => {
    const today = getTodayDateStr();
    const cid = getCollectibleIdForGlossaryTerm(entry);
    mutateState((prev) => {
      const res = collectGlossaryFlashcard(prev.collectedFlashcardIds, entry);
      const colRes = unlockCollectible(prev.collectiblesData, cid, 'termos');
      if (!res.newlyCollected && !colRes.newlyUnlocked) return prev;
      if (colRes.newlyUnlocked) {
        const meta = COLLECTIBLES_BY_ID.get(cid);
        setTimeout(() => {
          setCollectibleToast({
            id: cid,
            title: meta?.title ?? entry.term,
            sourceLabel: 'Desbloqueado nos Colecionáveis',
          });
        }, 40);
      }
      trackAnalyticsEvent({ type: 'feature_use', moduleId: 'colecionaveis', featureKey: 'unlock_term_card' });
      const nextEvents = colRes.newlyUnlocked
        ? appendLearningEvent(prev.learningEvents, {
            kind: 'collectible_unlocked',
            title: `Flashcard desbloqueado: ${entry.term}`,
            origin: 'colecionaveis',
            status: 'colecionavel',
            refId: cid,
          })
        : prev.learningEvents;
      return applyDailyModuleProgress(
        {
          ...prev,
          collectedFlashcardIds: res.nextIds,
          collectiblesData: colRes.nextState,
          learningEvents: nextEvents,
        },
        'colecionaveis',
        today,
        1,
      );
    }, true);
  }, [mutateState]);

  const handleToggleSaveFlashcard = useCallback((entry: GlossaryEntry) => {
    mutateState((prev) => {
      const res = toggleSavedGlossaryFlashcard(prev.savedFlashcardIds, entry);
      const savedListResult = toggleSavedItemInState(prev, {
        category: 'termo',
        sourceId: entry.term,
        title: entry.term,
        subtitle: entry.origin ?? entry.category ?? 'Glossário Bíblico',
        reference: entry.biblicalExample,
        excerpt: entry.shortDef,
        moduleId: 'termos',
        targetId: entry.id ?? entry.term,
      });
      const cid = getCollectibleIdForGlossaryTerm(entry);
      const unlockedCol = unlockCollectible(prev.collectiblesData, cid, 'termos');
      const curCol = normalizeCollectiblesState(unlockedCol.nextState);
      const alreadySavedInCol = curCol.savedIds.includes(cid);
      const colToggle =
        alreadySavedInCol !== res.saved
          ? toggleSaveCollectible(curCol, cid)
          : { saved: alreadySavedInCol, nextState: curCol };
      const alreadyMatches = savedListResult.saved === res.saved;
      return {
        ...(alreadyMatches ? savedListResult.nextState : prev),
        savedFlashcardIds: res.nextIds,
        collectiblesData: colToggle.nextState,
      };
    }, true);
  }, [mutateState]);

  const handleUnlockQuizFlashcard = useCallback((flashcardId: string, reviewed = false) => {
    const today = getTodayDateStr();
    const cid = getCollectibleIdForQuizFlashcard(flashcardId);
    mutateState((prev) => {
      const unlocked = unlockCollectible(prev.collectiblesData, cid, 'quizzes');
      const afterReview = reviewed
        ? markCollectibleReviewed(unlocked.nextState, cid)
        : { newlyReviewed: false, nextState: unlocked.nextState };
      if (!unlocked.newlyUnlocked && !afterReview.newlyReviewed && !reviewed) {
        return prev;
      }
      const meta = COLLECTIBLES_BY_ID.get(cid);
      if (unlocked.newlyUnlocked) {
        setTimeout(() => {
          setCollectibleToast({
            id: cid,
            title: meta?.title ?? 'Cartão de estudo',
            sourceLabel: 'Novo item em Colecionáveis',
          });
        }, 40);
      }
      trackAnalyticsEvent({
        type: 'feature_use',
        moduleId: 'colecionaveis',
        featureKey: reviewed ? 'review_quiz_card' : 'unlock_quiz_card',
      });
      const nextEvents = unlocked.newlyUnlocked
        ? appendLearningEvent(prev.learningEvents, {
            kind: 'collectible_unlocked',
            title: `Flashcard desbloqueado: ${meta?.title ?? 'Cartão de estudo'}`,
            origin: 'colecionaveis',
            status: 'colecionavel',
            refId: cid,
          })
        : prev.learningEvents;
      const nextState: TeolearnState = {
        ...prev,
        collectiblesData: afterReview.nextState,
        learningEvents: nextEvents,
      };
      return unlocked.newlyUnlocked || afterReview.newlyReviewed
        ? applyDailyModuleProgress(nextState, 'colecionaveis', today, 1)
        : nextState;
    }, true);
  }, [mutateState]);

  const handleToggleSaveCollectibleById = useCallback((collectibleId: string) => {
    mutateState((prev) => {
      const res = toggleSaveCollectible(prev.collectiblesData, collectibleId);
      trackAnalyticsEvent({ type: 'feature_use', moduleId: 'colecionaveis', featureKey: 'toggle_save' });
      return {
        ...prev,
        collectiblesData: res.nextState,
      };
    }, true);
  }, [mutateState]);

  const handleMarkCollectibleReviewed = useCallback((collectibleId: string) => {
    const today = getTodayDateStr();
    mutateState((prev) => {
      const res = markCollectibleReviewed(prev.collectiblesData, collectibleId);
      trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'colecionaveis', featureKey: 'review_card' });
      const meta = COLLECTIBLES_BY_ID.get(collectibleId);
      const nextEvents = res.newlyReviewed
        ? appendLearningEvent(prev.learningEvents, {
            kind: 'review_completed',
            title: `Flashcard revisado: ${meta?.title ?? collectibleId}`,
            origin: 'colecionaveis',
            status: 'concluido',
            refId: collectibleId,
          })
        : prev.learningEvents;
      const nextState: TeolearnState = {
        ...prev,
        collectiblesData: res.nextState,
        learningEvents: nextEvents,
      };
      // Zero duplicate XP; daily task advances when student genuinely reviews in Colecionáveis
      return applyDailyModuleProgress(nextState, 'colecionaveis', today, 1);
    }, true);
  }, [mutateState]);

  const handleUpdateGiftsProgress = useCallback(
    (next: GiftsProgressState, event?: GiftsProgressEventMeta) => {
      if (event) {
        const giftActivityId = event.giftId ?? event.themeId ?? event.kind;
        trackAnalyticsEvent({
          type: event.kind === 'started' ? 'activity_started' : 'activity_completed',
          moduleId: 'dons',
          activityId: giftActivityId,
          featureKey: giftActivityId,
        });
      }
      mutateState((prev) => {
        let nextEvents = prev.learningEvents;
        if (event) {
          const refId = event.giftId ?? event.themeId ?? 'dons';
          const kind =
            event.kind === 'started'
              ? 'activity_started'
              : event.kind === 'quiz'
              ? 'quiz_completed'
              : event.kind === 'theme_completed'
              ? 'milestone'
              : 'lesson_completed';
          const status = event.kind === 'started' ? 'iniciado' : 'concluido';
          const alreadyLogged =
            event.kind === 'started'
              ? (prev.learningEvents ?? []).some(
                  (e) => e.origin === 'dons' && e.kind === 'activity_started' && e.refId === refId,
                )
              : false;
          if (!alreadyLogged) {
            nextEvents = appendLearningEvent(prev.learningEvents, {
              kind,
              title: event.title,
              origin: 'dons',
              refId,
              status,
              meta: {
                step: event.step,
                totalSteps: event.giftId ? 7 : undefined,
                journeyId: event.themeId,
                originLabel: 'Dons Espirituais',
              },
            });
          }
        }
        return {
          ...prev,
          giftsProgress: next,
          learningEvents: nextEvents,
        };
      }, true);
    },
    [mutateState],
  );

  const handleStartFormationJourney = useCallback((journeyId: string) => {
    trackAnalyticsEvent({
      type: 'activity_started',
      moduleId: 'formacao_crista',
      activityId: journeyId,
      featureKey: journeyId,
    });
    mutateState((prev) => {
      const cur = normalizeFormationProgress(prev.christianFormationProgress);
      if (cur.startedJourneyIds.includes(journeyId)) return prev;
      return {
        ...prev,
        christianFormationProgress: {
          ...cur,
          startedJourneyIds: [...cur.startedJourneyIds, journeyId],
          lastJourneyId: journeyId,
        },
      };
    }, true);
  }, [mutateState]);

  const handleUpdateFormationTopicProgress = useCallback(
    (
      topic: FormationTopic,
      payload: {
        stepIdx: number;
        journeyId?: string;
        status: 'in_progress' | 'paused';
      },
    ) => {
      const safeStep = Math.max(0, Math.min(FORMATION_TOTAL_STEPS - 1, Math.floor(payload.stepIdx)));
      mutateState((prev) => {
        const cur = normalizeFormationProgress(prev.christianFormationProgress);
        if (cur.completedTopicIds.includes(topic.id)) return prev;
        const prevTopicStates = cur.topicStates ?? {};
        const prevEntry = prevTopicStates[topic.id];
        const prevHighest = prevEntry ? Math.max(prevEntry.currentStep, prevEntry.lastCompletedStep + 1) : 0;
        const lastCompletedStep = Math.max(prevEntry?.lastCompletedStep ?? -1, safeStep - 1);
        const progressPercent = Math.min(
          95,
          Math.max(10, Math.round(((Math.max(safeStep, prevHighest) + 1) / FORMATION_TOTAL_STEPS) * 90)),
        );
        const nowIso = new Date().toISOString();
        const isFirstStart = !prevEntry;
        const stepChanged = !prevEntry || prevEntry.currentStep !== safeStep || prevEntry.status !== payload.status;
        if (!stepChanged) return prev;

        const nextStartedJourneys = new Set(cur.startedJourneyIds);
        if (payload.journeyId) nextStartedJourneys.add(payload.journeyId);

        let nextEvents = prev.learningEvents;
        if (isFirstStart) {
          nextEvents = appendLearningEvent(nextEvents, {
            kind: 'activity_started',
            title: `Formação iniciada: ${topic.title}`,
            origin: 'formacao_crista',
            status: 'iniciado',
            refId: topic.id,
            meta: {
              step: safeStep + 1,
              totalSteps: FORMATION_TOTAL_STEPS,
              progressPercent,
              journeyId: payload.journeyId,
            },
          });
        } else if (payload.status === 'paused' && prevEntry.status !== 'paused') {
          nextEvents = appendLearningEvent(nextEvents, {
            kind: 'activity_paused',
            title: `Formação pausada: ${topic.title}`,
            origin: 'formacao_crista',
            status: 'interrompido',
            refId: topic.id,
            meta: {
              step: safeStep + 1,
              totalSteps: FORMATION_TOTAL_STEPS,
              progressPercent,
              journeyId: payload.journeyId ?? prevEntry.journeyId,
            },
          });
        } else if (safeStep > prevHighest) {
          nextEvents = appendLearningEvent(nextEvents, {
            id: `ev:fc_progress:${topic.id}:s${safeStep + 1}`,
            kind: 'activity_started',
            title: `Formação em andamento: ${topic.title} (Etapa ${safeStep + 1}/${FORMATION_TOTAL_STEPS})`,
            origin: 'formacao_crista',
            status: 'em_andamento',
            refId: topic.id,
            meta: {
              step: safeStep + 1,
              totalSteps: FORMATION_TOTAL_STEPS,
              progressPercent,
              journeyId: payload.journeyId ?? prevEntry.journeyId,
            },
          });
        }

        return {
          ...prev,
          christianFormationProgress: {
            ...cur,
            startedJourneyIds: Array.from(nextStartedJourneys),
            lastVisitedTopicId: topic.id,
            lastVisitedJourneyId: payload.journeyId ?? cur.lastVisitedJourneyId,
            topicStates: {
              ...prevTopicStates,
              [topic.id]: {
                status: payload.status,
                currentStep: safeStep,
                lastCompletedStep,
                totalSteps: FORMATION_TOTAL_STEPS,
                progressPercent,
                journeyId: payload.journeyId ?? prevEntry?.journeyId,
                startedAtIso: prevEntry?.startedAtIso ?? nowIso,
                updatedAtIso: nowIso,
              },
            },
          },
          learningEvents: nextEvents,
        };
      }, true);
    },
    [mutateState],
  );

  const handleCompleteFormationTopic = useCallback(
    (
      topic: FormationTopic,
      payload: {
        stepIdx?: number;
        journeyId?: string;
        challengeCompleted: boolean;
        reflection?: FormationSelfReflectionRecord;
        diaryNote?: { title: string; content: string };
      },
    ) => {
      // Strict completion guard: never allow premature completion before the final step
      const stepCheck = canCompleteProgressiveStepStudy(
        typeof payload.stepIdx === 'number' ? payload.stepIdx : FORMATION_TOTAL_STEPS - 1,
        FORMATION_TOTAL_STEPS,
      );
      if (!stepCheck.allowed) {
        return;
      }

      const today = getTodayDateStr();
      const topicActionKey = makeFormationTopicActionKey(topic.id);
      const scopeKey = getActiveScopeKey();
      if (scopeKey) {
        setSuspendedActivities(
          resolveSuspendedActivity(scopeKey, `formation-${topic.id}`, 'completed'),
        );
        const curOrigin = readStudyReturnOrigin(scopeKey);
        if (curOrigin?.sourceContentId === topic.id) {
          clearStudyReturnOrigin(scopeKey);
          setStudyReturnOriginState(null);
        }
      }

      mutateState((prev, addReward) => {
        const curProgress = normalizeFormationProgress(prev.christianFormationProgress);
        const alreadyCompleted = curProgress.completedTopicIds.includes(topic.id);
        const canClaimTopic = !alreadyCompleted && canClaimActionXp(prev, topicActionKey);
        const topicXp = canClaimTopic ? Math.min(18, Math.max(8, topic.xpReward || 12)) : 0;

        const nextCompletedTopics = alreadyCompleted
          ? curProgress.completedTopicIds
          : [...curProgress.completedTopicIds, topic.id];

        const challengeId = topic.practicalExercise.challengeId;
        const nextCompletedChallenges =
          payload.challengeCompleted && !curProgress.completedChallengeIds.includes(challengeId)
            ? [...curProgress.completedChallengeIds, challengeId]
            : curProgress.completedChallengeIds;

        const nextReflections = payload.reflection
          ? [
              ...curProgress.selfReflections.filter(
                (r) => !(r.topicId === topic.id && r.date === payload.reflection?.date),
              ),
              payload.reflection,
            ].slice(-120)
          : curProgress.selfReflections;

        // Check newly completed journeys triggered by this topic completion
        const completedSet = new Set(nextCompletedTopics);
        const nextStartedJourneys = new Set(curProgress.startedJourneyIds);
        if (payload.journeyId) nextStartedJourneys.add(payload.journeyId);

        let journeyBonusXp = 0;
        const newlyRewardedActionIds: string[] = [];
        const completedJourneyTitles: string[] = [];
        const nextCompletedJourneys = [...curProgress.completedJourneyIds];

        for (const j of FORMATION_JOURNEYS) {
          if (j.topicIds.includes(topic.id)) {
            nextStartedJourneys.add(j.id);
          }
          const allDone = j.topicIds.every((tid) => completedSet.has(tid));
          if (allDone && !nextCompletedJourneys.includes(j.id)) {
            nextCompletedJourneys.push(j.id);
            const jKey = makeFormationJourneyActionKey(j.id);
            if (canClaimActionXp(prev, jKey)) {
              journeyBonusXp += j.completionXpBonus;
              newlyRewardedActionIds.push(jKey);
              completedJourneyTitles.push(j.title);
            }
          }
        }

        if (canClaimTopic) {
          newlyRewardedActionIds.push(topicActionKey);
        }

        const totalXpGain = topicXp + journeyBonusXp;
        const newXp = prev.xp + totalXpGain;
        const nowIso = new Date().toISOString();
        const prevTopicStates = curProgress.topicStates ?? {};
        const prevEntry = prevTopicStates[topic.id];
        const nextFormationProgress = normalizeFormationProgress({
          ...curProgress,
          completedTopicIds: nextCompletedTopics,
          startedJourneyIds: Array.from(nextStartedJourneys),
          completedJourneyIds: nextCompletedJourneys,
          completedChallengeIds: nextCompletedChallenges,
          selfReflections: nextReflections,
          lastVisitedTopicId: topic.id,
          lastVisitedJourneyId: payload.journeyId ?? curProgress.lastVisitedJourneyId,
          topicStates: {
            ...prevTopicStates,
            [topic.id]: {
              status: 'completed',
              currentStep: FORMATION_TOTAL_STEPS - 1,
              lastCompletedStep: FORMATION_TOTAL_STEPS - 1,
              totalSteps: FORMATION_TOTAL_STEPS,
              progressPercent: 100,
              journeyId: payload.journeyId ?? prevEntry?.journeyId,
              startedAtIso: prevEntry?.startedAtIso ?? nowIso,
              updatedAtIso: nowIso,
              completedAtIso: prevEntry?.completedAtIso ?? nowIso,
            },
          },
        });

        let nextDiary = prev.christianFormationDiary ?? [];
        if (payload.diaryNote && (payload.diaryNote.title.trim() || payload.diaryNote.content.trim())) {
          const entry: FormationDiaryEntry = {
            id: `fcd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            date: today,
            topicId: topic.id,
            journeyId: payload.journeyId,
            title: payload.diaryNote.title.trim() || topic.title,
            content: payload.diaryNote.content.trim(),
            createdAtIso: nowIso,
          };
          nextDiary = [entry, ...nextDiary].slice(0, 500);
        }

        let nextEvents = prev.learningEvents;
        if (!alreadyCompleted) {
          nextEvents = appendLearningEvent(nextEvents, {
            kind: 'lesson_completed',
            title: `Formação Cristã: ${topic.title}`,
            origin: 'formacao_crista',
            status: 'concluido',
            refId: topic.id,
            xp: totalXpGain > 0 ? totalXpGain : undefined,
            meta: {
              step: FORMATION_TOTAL_STEPS,
              totalSteps: FORMATION_TOTAL_STEPS,
              progressPercent: 100,
              journeyId: payload.journeyId ?? prevEntry?.journeyId,
            },
          });
        }

        const nextState: TeolearnState = {
          ...prev,
          ...bumpMinutes(prev, alreadyCompleted ? 2 : topic.estimatedMin ?? 5),
          xp: newXp,
          rewardedActionIds:
            newlyRewardedActionIds.length > 0
              ? [...(prev.rewardedActionIds ?? []), ...newlyRewardedActionIds]
              : prev.rewardedActionIds,
          christianFormationProgress: nextFormationProgress,
          christianFormationDiary: nextDiary,
          learningEvents: nextEvents,
        };

        if (totalXpGain > 0) {
          const lvl = evaluateRankProgress(nextState);
          addReward({
            id: `fc-${topic.id}-${Date.now()}`,
            kind: 'formation',
            title:
              completedJourneyTitles.length > 0
                ? `Jornada concluída: ${completedJourneyTitles[0]}!`
                : `Tema concluído: ${topic.title}`,
            subtitle:
              completedJourneyTitles.length > 0
                ? `Tema + conclusão da jornada bíblica prática (${topic.biblicalFoundation.references[0]?.reference ?? 'Escrituras'}).`
                : `Formação Cristã · ${topic.biblicalFoundation.references[0]?.reference ?? 'Escrituras'}`,
            praise: 'Caráter cristão amadurecido pela Palavra aplicada no dia a dia.',
            xpBonus: totalXpGain,
            prevXp: prev.xp,
            newXp,
            rankTitle: lvl.fullTitle,
            rankBadge: lvl.badgeLabel,
            nextRankTitle: lvl.nextSubLevelLabel,
            progressPercent: lvl.progressPercent,
          });
        } else {
          playSoundCue('save', soundRef.current);
        }

        trackAnalyticsEvent({
          type: 'activity_complete',
          moduleId: 'formacao_crista',
          featureKey: topic.categoryId,
        });

        // Increment daily task counter on first topic completion or genuine review reflection
        return applyDailyModuleProgress(nextState, 'formacao_crista', today, 1);
      }, false);
    },
    [mutateState, getActiveScopeKey],
  );

  const handleToggleFormationChallenge = useCallback(
    (challengeId: string, topicId: string) => {
      mutateState((prev) => {
        const cur = normalizeFormationProgress(prev.christianFormationProgress);
        const exists = cur.completedChallengeIds.includes(challengeId);
        const nextChallengeIds = exists
          ? cur.completedChallengeIds.filter((id) => id !== challengeId)
          : [...cur.completedChallengeIds, challengeId];
        if (!exists) {
          trackAnalyticsEvent({
            type: 'feature_use',
            moduleId: 'formacao_crista',
            featureKey: `challenge_${topicId}`,
          });
        }
        return {
          ...prev,
          christianFormationProgress: {
            ...cur,
            completedChallengeIds: nextChallengeIds,
          },
        };
      }, true);
    },
    [mutateState],
  );

  const handleAddFormationDiaryEntry = useCallback(
    (entry: Omit<FormationDiaryEntry, 'id' | 'createdAtIso'>) => {
      if (!entry.content.trim() && !entry.title.trim()) return;
      trackAnalyticsEvent({ type: 'feature_use', moduleId: 'formacao_crista', featureKey: 'diary_entry' });
      mutateState((prev) => {
        const item: FormationDiaryEntry = {
          id: `fcd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: entry.date || getTodayDateStr(),
          topicId: entry.topicId,
          journeyId: entry.journeyId,
          title: entry.title.trim().slice(0, 120),
          content: entry.content.trim().slice(0, 3000),
          createdAtIso: new Date().toISOString(),
        };
        return {
          ...prev,
          christianFormationDiary: [item, ...(prev.christianFormationDiary ?? [])].slice(0, 500),
        };
      }, true);
    },
    [mutateState],
  );

  const handleDeleteFormationDiaryEntry = useCallback(
    (entryId: string) => {
      mutateState(
        (prev) => ({
          ...prev,
          christianFormationDiary: (prev.christianFormationDiary ?? []).filter((d) => d.id !== entryId),
        }),
        true,
      );
    },
    [mutateState],
  );

  const handleAddFormationPersonalGoal = useCallback(
    (goal: Omit<FormationPersonalGoal, 'id' | 'createdAtIso' | 'completed'>) => {
      if (!goal.title.trim()) return;
      trackAnalyticsEvent({ type: 'feature_use', moduleId: 'formacao_crista', featureKey: 'personal_goal' });
      mutateState((prev) => {
        const cur = normalizeFormationProgress(prev.christianFormationProgress);
        const newGoal: FormationPersonalGoal = {
          id: `fcg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: goal.title.trim().slice(0, 120),
          categoryId: goal.categoryId,
          completed: false,
          createdAtIso: new Date().toISOString(),
        };
        return {
          ...prev,
          christianFormationProgress: {
            ...cur,
            personalGoals: [newGoal, ...cur.personalGoals].slice(0, 60),
          },
        };
      }, true);
    },
    [mutateState],
  );

  const handleToggleFormationPersonalGoal = useCallback(
    (goalId: string) => {
      mutateState((prev) => {
        const cur = normalizeFormationProgress(prev.christianFormationProgress);
        const nowIso = new Date().toISOString();
        return {
          ...prev,
          christianFormationProgress: {
            ...cur,
            personalGoals: cur.personalGoals.map((g) =>
              g.id === goalId
                ? { ...g, completed: !g.completed, completedAtIso: !g.completed ? nowIso : undefined }
                : g,
            ),
          },
        };
      }, true);
    },
    [mutateState],
  );

  const handleDeleteFormationPersonalGoal = useCallback(
    (goalId: string) => {
      mutateState((prev) => {
        const cur = normalizeFormationProgress(prev.christianFormationProgress);
        return {
          ...prev,
          christianFormationProgress: {
            ...cur,
            personalGoals: cur.personalGoals.filter((g) => g.id !== goalId),
          },
        };
      }, true);
    },
    [mutateState],
  );

  const handleMarkCharacterStudied = (character: BiblicalCharacter) => {
    mutateState((prev, addReward) => {
      const transition = resolveCharacterCompletionTransition(prev, character);
      if (!transition.changed) {
        return prev;
      }
      const xpGain = transition.xpAwarded;
      const newXp = prev.xp + xpGain;
      const nextBase: TeolearnState = {
        ...prev,
        ...(transition.newlyCompleted ? bumpMinutes(prev, 3) : {}),
        xp: newXp,
        studiedCharacterIds: transition.nextStudiedCharacterIds,
        rewardedActionIds: transition.nextRewardedActionIds,
        learningEvents:
          transition.newlyCompleted || xpGain > 0
            ? appendLearningEvent(prev.learningEvents, {
                kind: 'lesson_completed',
                title: `Personagem estudado: ${character.name}`,
                origin: 'personagens',
                status: 'concluido',
                refId: character.id,
                xp: xpGain > 0 ? xpGain : undefined,
              })
            : prev.learningEvents,
      };
      if (xpGain > 0) {
        const lvl = evaluateRankProgress(nextBase);
        addReward({
          id: `char-${character.id}-${Date.now()}`,
          kind: 'character',
          title: `${character.name} estudado`,
          subtitle: character.epithet,
          praise: 'Muito bem! Você aprendeu lições valiosas com essa história bíblica.',
          xpBonus: xpGain,
          prevXp: prev.xp,
          newXp,
          rankTitle: lvl.fullTitle,
          rankBadge: lvl.badgeLabel,
          nextRankTitle: lvl.nextSubLevelLabel,
          progressPercent: lvl.progressPercent,
        });
      } else {
        playSoundCue('save', soundRef.current);
      }
      trackAnalyticsEvent({
        type: 'activity_complete',
        moduleId: 'personagens',
        featureKey: `study_char_${STANDARD_CHARACTER_XP}`,
      });
      return nextBase;
    });
  };

  const handleMarkBookStudied = (book: BookStudyInfo) => {
    const today = getTodayDateStr();
    mutateState((prev, addReward) => {
      const current = prev.studiedBookIds ?? [];
      const actionKey = makeStudyActionKey('book', book.id);
      if (current.includes(book.id) || (prev.rewardedActionIds ?? []).includes(actionKey)) {
        return prev;
      }
      const xpGain = 8;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      addReward({
        id: `book-${book.id}-${Date.now()}`,
        kind: 'lesson',
        title: `Panorama de ${book.name} concluído`,
        subtitle: `${book.author} · ${book.dateWritten}`,
        praise: 'Parabéns! Conhecer o contexto de cada livro transforma a leitura.',
        xpBonus: xpGain,
        prevXp: prev.xp,
        newXp,
        rankTitle: lvl.fullTitle,
        rankBadge: lvl.badgeLabel,
        nextRankTitle: lvl.nextSubLevelLabel,
        progressPercent: lvl.progressPercent,
      });
      trackAnalyticsEvent({
        type: 'activity_completed',
        moduleId: 'livros',
        activityId: `book_${book.id}`,
        featureKey: 'study_book',
      });
      return applyDailyModuleProgress(
        {
          ...prev,
          ...bumpMinutes(prev, 3),
          xp: newXp,
          studiedBookIds: [...current, book.id],
          rewardedActionIds: [...(prev.rewardedActionIds ?? []), actionKey],
          learningEvents: appendLearningEvent(prev.learningEvents, {
            kind: 'lesson_completed',
            title: `Livro estudado: ${book.name}`,
            origin: 'livros',
            status: 'concluido',
            refId: book.id,
            xp: xpGain,
          }),
        },
        'livros',
        today,
        1,
      );
    });
  };

  const handleExplorePerspective = (item: MessagePerspective) => {
    mutateState((prev, addReward) => {
      const current = prev.exploredPerspectiveIds ?? [];
      const actionKey = makeStudyActionKey('perspective', item.id);
      if (current.includes(item.id) || (prev.rewardedActionIds ?? []).includes(actionKey)) {
        return prev;
      }
      const xpGain = 8;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      addReward({
        id: `persp-${item.id}-${Date.now()}`,
        kind: 'lesson',
        title: `Perspectivas de ${item.reference}`,
        subtitle: item.title,
        praise: 'Que olhar rico! Enxergar vários ângulos aprofunda a Palavra.',
        xpBonus: xpGain,
        prevXp: prev.xp,
        newXp,
        rankTitle: lvl.fullTitle,
        rankBadge: lvl.badgeLabel,
        nextRankTitle: lvl.nextSubLevelLabel,
        progressPercent: lvl.progressPercent,
      });
      return {
        ...prev,
        ...bumpMinutes(prev, 2),
        xp: newXp,
        exploredPerspectiveIds: [...current, item.id],
        rewardedActionIds: [...(prev.rewardedActionIds ?? []), actionKey],
        learningEvents: appendLearningEvent(prev.learningEvents, {
          kind: 'lesson_completed',
          title: `Teologia: ${item.title}`,
          origin: 'teologia',
          status: 'concluido',
          refId: item.id,
          xp: xpGain,
        }),
      };
    });
  };

  const handleMarkNotificationRead = (notifId: string) => {
    mutateState(
      (prev) => {
        const read = prev.readNotificationIds ?? [];
        if (read.includes(notifId)) return prev;
        return { ...prev, readNotificationIds: [...read, notifId].slice(-80) };
      },
      true
    );
  };

  const handleMarkAllNotificationsRead = () => {
    const allIds = smartNotifications.map((n) => n.id);
    mutateState(
      (prev) => ({
        ...prev,
        readNotificationIds: Array.from(new Set([...(prev.readNotificationIds ?? []), ...allIds])).slice(-80),
      }),
      true
    );
  };

  const handleUpdateReligiousPreference = (nextPref: ReligiousPreference | null) => {
    const normalized = nextPref ? normalizeReligiousPreference(nextPref) : null;
    mutateState(
      (prev) => ({
        ...prev,
        religiousPreference: normalized,
        religiousPromptState: buildCompletedReligiousPromptState(prev.religiousPromptState),
      }),
      true,
    );
  };

  const handleSnoozeReligiousInvite = () => {
    mutateState(
      (prev) => ({
        ...prev,
        religiousPromptState: buildSnoozedReligiousPromptState(prev.religiousPromptState),
      }),
      true,
    );
  };

  const handleDismissReligiousInvite = () => {
    mutateState(
      (prev) => ({
        ...prev,
        religiousPromptState: buildDismissedReligiousPromptState(prev.religiousPromptState),
      }),
      true,
    );
  };

  const handleOpenReligiousPreference = () => {
    setProfileEditSectionPreset('tradition');
    handleNavigateTab('perfil');
  };

  const handleOpenNotification = (n: SmartNotification) => {
    handleMarkNotificationRead(n.id);
    if (n.targetTab === 'perfil' && n.targetId === 'edit-tradition') {
      setProfileEditSectionPreset('tradition');
      handleNavigateTab('perfil');
      return;
    }
    if (n.targetModule === 'biblia' && n.targetId) {
      handleOpenBibleChapter(n.targetId);
      return;
    }
    if (n.targetModule) {
      handleOpenModule(n.targetModule, n.targetId);
      return;
    }
    if (n.targetTab) {
      handleNavigateTab(n.targetTab);
    }
  };



  const currentSectionIntroId = useMemo(
    () => resolveCurrentSectionIntroId(activeTab, activeModule),
    [activeTab, activeModule]
  );

  // Automatically open contextual presentation once per section/module per active profile
  useEffect(() => {
    if (!firebaseUser || !activeProfileSlot || !currentSectionIntroId) return;
    const expectedScope = `${firebaseUser.uid}:${activeProfileSlot}`;
    if (introsReadyScope !== expectedScope) return;
    const combinedSeen = mergeSeenIntros(localSeenIntros, state.profile.seenIntros);
    if (isIntroSeen(combinedSeen, currentSectionIntroId)) return;
    setOpenIntroId(currentSectionIntroId);
  }, [
    firebaseUser,
    activeProfileSlot,
    introsReadyScope,
    currentSectionIntroId,
    localSeenIntros,
    state.profile.seenIntros,
  ]);

  const handleDismissSectionIntro = useCallback(() => {
    const id = openIntroId;
    setOpenIntroId(null);
    if (!id) return;
    const uid = firebaseUserRef.current?.uid;
    const slot = activeProfileSlotRef.current;
    setLocalSeenIntros((prev) => ({ ...prev, [id]: true }));
    if (uid && slot) {
      void localAppDb.saveSectionIntros(uid, slot, { [id]: true }).catch(() => {});
    }
    setState((prev) => {
      if (prev.profile.seenIntros?.[id] === true) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          seenIntros: { ...(prev.profile.seenIntros ?? {}), [id]: true },
        },
      };
    });
  }, [openIntroId]);

  const markInstallModalShown = pwa.markInstallModalShownInSession;

  // Smart discrete PWA install prompt scheduler: waits for full login + active profile
  // + zero active overlays/critical flows, then shows at most once per session.
  useEffect(() => {
    const isAppReady =
      !limitedLocalMode &&
      startupPassed &&
      authReady &&
      startupReadyHoldDone &&
      !isFailureConnectivityState(connectivitySnap.state);

    const isAuthenticated = Boolean(firebaseUser);
    const hasActiveProfile = Boolean(activeProfileSlot);
    const expectedIntroScope =
      firebaseUser && activeProfileSlot ? `${firebaseUser.uid}:${activeProfileSlot}` : null;

    if (
      pwa.snapshot.isInstalled ||
      !isAppReady ||
      !isAuthenticated ||
      !hasActiveProfile
    ) {
      if (installModalOpen) {
        setInstallModalOpen(false);
      }
      return;
    }

    const evaluation = shouldAutoShowInstallModal({
      isAppReady,
      isAuthenticated,
      hasActiveProfile,
      isCriticalFlowBusy:
        restoringSession ||
        isSyncingAfterRecovery ||
        loadingProfiles ||
        introsReadyScope !== expectedIntroScope,
      hasBlockingOverlayOpen:
        Boolean(openIntroId) ||
        legalModal.open ||
        cookieBannerVisible ||
        cookieCustomizeOpen ||
        pendingLogoutModal.open ||
        Boolean(rewardToast),
      isInstalled: pwa.snapshot.isInstalled,
      neverShowAgain: pwa.neverShowAgain,
      isDismissedInCooldown: pwa.isDismissedInCooldown,
      shownThisSession: pwa.shownThisSession,
      platform: pwa.snapshot.platform,
      isInstallable: pwa.snapshot.isInstallable,
    });

    if (!evaluation.shouldShow || installModalOpen) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (typeof document !== 'undefined') {
        const hasDomModal =
          document.body.classList.contains('teolearn-modal-open') ||
          Boolean(document.querySelector('[role="dialog"], [aria-modal="true"]'));
        if (hasDomModal) return;
      }
      markInstallModalShown();
      setInstallModalOpen(true);
    }, 3800);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    limitedLocalMode,
    startupPassed,
    authReady,
    startupReadyHoldDone,
    connectivitySnap.state,
    firebaseUser,
    activeProfileSlot,
    restoringSession,
    isSyncingAfterRecovery,
    loadingProfiles,
    introsReadyScope,
    openIntroId,
    legalModal.open,
    cookieBannerVisible,
    cookieCustomizeOpen,
    pendingLogoutModal.open,
    rewardToast,
    pwa.snapshot.isInstalled,
    pwa.snapshot.platform,
    pwa.snapshot.isInstallable,
    pwa.neverShowAgain,
    pwa.isDismissedInCooldown,
    pwa.shownThisSession,
    installModalOpen,
    markInstallModalShown,
  ]);

  // Discreet, calm-context General App Review prompt (never interrupts lessons, reading, quizzes or modals)
  useEffect(() => {
    if (appReviewPromptOpen || appReviewPromptShownSessionRef.current) return;
    if (!firebaseUser?.uid || !activeProfileSlot || !isProfileHydrated) return;
    if (limitedLocalMode || !startupPassed || !authReady || !startupReadyHoldDone) return;
    if (!state.profile.onboardingComplete) return;

    const isCalmHomeContext =
      activeTab === 'inicio' &&
      !openIntroId &&
      !installModalOpen &&
      !legalModal.open &&
      !cookieBannerVisible &&
      !cookieCustomizeOpen &&
      !pendingLogoutModal.open &&
      !rewardToast &&
      !shouldShowRankMigrationNotice(state);

    const activeStudyDaysCount = (state.activeStudyDates ?? []).length;
    const completedActivitiesCount =
      state.completedUnitIds.length +
      state.readChapterIds.length +
      state.attempts.length;

    const eligible = shouldShowAppReviewPrompt({
      promptState: state.appReviewPromptState,
      isCalmHomeContext,
      activeStudyDaysCount,
      completedActivitiesCount,
    });
    if (!eligible) return;

    const timer = window.setTimeout(() => {
      if (typeof document !== 'undefined') {
        const hasDomModal =
          document.body.classList.contains('teolearn-modal-open') ||
          Boolean(document.querySelector('[role="dialog"], [aria-modal="true"]'));
        if (hasDomModal) return;
      }
      appReviewPromptShownSessionRef.current = true;
      setAppReviewPromptOpen(true);
      void recordAppReviewPromptEvent(firebaseUser.uid, 'shown');
    }, 5500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    appReviewPromptOpen,
    firebaseUser?.uid,
    activeProfileSlot,
    isProfileHydrated,
    limitedLocalMode,
    startupPassed,
    authReady,
    startupReadyHoldDone,
    activeTab,
    openIntroId,
    installModalOpen,
    legalModal.open,
    cookieBannerVisible,
    cookieCustomizeOpen,
    pendingLogoutModal.open,
    rewardToast,
    state,
  ]);

  const handleResetSectionIntros = useCallback(() => {
    const uid = firebaseUserRef.current?.uid;
    const slot = activeProfileSlotRef.current;
    setLocalSeenIntros({});
    setOpenIntroId(null);
    if (uid && slot) {
      void localAppDb.replaceSectionIntros(uid, slot, {}).catch(() => {});
    }
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        seenIntros: {},
      },
    }));
  }, []);

  const handleToggleTheme = () => {
    mutateState(
      (prev) => {
        const nextTheme = prev.preferences.theme === 'dark' ? 'light' : 'dark';
        setSavedGlobalTheme(nextTheme);
        return {
          ...prev,
          preferences: {
            ...prev.preferences,
            theme: nextTheme,
          },
        };
      },
      true
    );
  };

  const handleToggleConcentration = () => {
    mutateState(
      (prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          concentrationMode: !prev.preferences.concentrationMode,
        },
      }),
      true
    );
  };

  const handleRecordAttempt = (
    attemptInput: Omit<QuizAttempt, 'id' | 'timestamp'>,
    question: QuizQuestion
  ) => {
    const nowIso = new Date().toISOString();
    const today = getTodayDateStr();
    const attempt: QuizAttempt = {
      ...attemptInput,
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowIso,
    };

    mutateState((prev, addReward) => {
      // Prevent multiple daily submissions on the same calendar day
      if (attempt.source === 'daily' && prev.dailyQuestionDate === today) {
        return prev;
      }

      const allowXp = canAwardQuestionXp(
        prev,
        question.id,
        attempt.outcome,
        attempt.source,
        nowIso,
        today,
      );
      const xpGain = allowXp ? calculateQuizXp(attempt.outcome, attempt.source) : 0;

      const existingLearnedIdk = prev.learnedIdkQuestionIds ?? [];
      const wasIdkBefore =
        prev.reviews.some(
          (r) => r.refId === question.id && (r.everIdk || r.reason === 'idk') && !r.learnedFromIdk
        ) || prev.attempts.some((a) => a.questionId === question.id && a.outcome === 'idk');
      const resolvedIdkNow =
        attempt.outcome === 'correct' && wasIdkBefore && !existingLearnedIdk.includes(question.id);

      const nextReviews = updateSpacedReviewList(prev.reviews, {
        questionId: question.id,
        title: question.prompt.slice(0, 72) + (question.prompt.length > 72 ? '…' : ''),
        category: question.category,
        outcome: attempt.outcome,
        nowIso,
        source: attempt.source,
      });

      const nextLearnedIdk = resolvedIdkNow
        ? [...existingLearnedIdk, question.id]
        : existingLearnedIdk;
      const newXp = prev.xp + xpGain;

      const nextRewardedMap =
        xpGain > 0
          ? { ...(prev.rewardedQuestionAt ?? {}), [question.id]: nowIso }
          : prev.rewardedQuestionAt ?? {};

      if (attempt.source === 'daily') {
        const lvl = evaluateRankProgress({ ...prev, xp: newXp, learnedIdkQuestionIds: nextLearnedIdk });
        addReward({
          id: `daily-${Date.now()}`,
          kind: 'daily',
          title:
            attempt.outcome === 'correct'
              ? 'Pergunta do dia acertada!'
              : 'Pergunta do dia respondida!',
          subtitle: question.reference,
          praise:
            attempt.outcome === 'correct'
              ? 'Parabéns pela fidelidade diária! Continue evoluindo.'
              : 'Ótima honestidade! Revise a explicação para fixar o conteúdo.',
          xpBonus: xpGain,
          prevXp: prev.xp,
          newXp,
          rankTitle: lvl.fullTitle,
          rankBadge: lvl.badgeLabel,
          nextRankTitle: lvl.nextSubLevelLabel,
          progressPercent: lvl.progressPercent,
        });
      } else if (resolvedIdkNow) {
        const lvl = evaluateRankProgress({ ...prev, xp: newXp, learnedIdkQuestionIds: nextLearnedIdk });
        addReward({
          id: `idk-learned-${question.id}-${Date.now()}`,
          kind: 'fixation',
          title: 'Dúvida vencida! Você aprendeu o que antes não sabia.',
          subtitle: `${question.category} · ${question.reference}`,
          praise: 'Honestidade e revisão trazem domínio verdadeiro nas Escrituras!',
          xpBonus: xpGain,
          prevXp: prev.xp,
          newXp,
          rankTitle: lvl.fullTitle,
          rankBadge: lvl.badgeLabel,
          nextRankTitle: lvl.nextSubLevelLabel,
          progressPercent: lvl.progressPercent,
        });
      }

      const baseNext: TeolearnState = {
        ...prev,
        ...bumpMinutes(prev, xpGain > 0 ? 2 : 0),
        xp: newXp,
        attempts: [attempt, ...prev.attempts],
        reviews: nextReviews,
        learnedIdkQuestionIds: nextLearnedIdk,
        rewardedQuestionAt: nextRewardedMap,
      };
      const afterDailySync =
        attempt.source === 'daily'
          ? { ...baseNext, ...applyDailyQuestionSync(baseNext, attempt.outcome, today) }
          : baseNext;
      trackAnalyticsEvent({
        type: 'activity_completed',
        moduleId: 'quizzes',
        activityId: `quiz_${attempt.source}_${attempt.questionId ?? Date.now()}`,
        featureKey: attempt.source,
      });
      return applyDailyModuleProgress(afterDailySync, 'quizzes', today, 1);
    });
  };

  const sharedLegalAndCookieUi = (
    <>
      <LegalModal
        open={legalModal.open}
        initialTab={legalModal.tab}
        onClose={handleCloseLegal}
        onOpenCookieSettings={() => {
          handleCloseLegal();
          handleOpenCookieSettings();
        }}
      />
      <CookieConsentBanner
        visible={cookieBannerVisible}
        customizeOpen={cookieCustomizeOpen}
        currentPreferences={cookiePrefs}
        onSaveChoice={handleSaveCookieChoice}
        onCloseCustomize={() => setCookieCustomizeOpen(false)}
        onOpenLegal={handleOpenLegal}
      />
      <PWABanners
        snapshot={{
          ...pwa.snapshot,
          // Full connection failures are handled by ConnectionFailureScreen
          isOnline: !isFailureConnectivityState(connectivitySnap.state),
        }}
        isCheckingConnectivity={pwa.isCheckingConnectivity}
        onApplyUpdate={pwa.applyUpdate}
        onDismissUpdate={pwa.dismissUpdateNotice}
        onRecheckConnectivity={pwa.recheckConnectivity}
      />
      <PendingLogoutModal
        open={pendingLogoutModal.open}
        pendingCount={pendingLogoutModal.pendingCount}
        isSyncing={pendingLogoutModal.isSyncing}
        errorMessage={pendingLogoutModal.error}
        onSyncAndSignOut={handleSyncAndSignOut}
        onSignOutKeepEncrypted={executeSignOut}
        onCancel={() =>
          setPendingLogoutModal((prev) => ({ ...prev, open: false, error: null }))
        }
      />
      {syncRecoveryNotice && (
        <div
          role="status"
          aria-live="polite"
          data-testid="sync-recovery-toast"
          className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:right-auto sm:max-w-md z-50 rounded-2xl bg-[#0C1829] text-white border border-emerald-400/50 px-4 py-3 shadow-2xl flex items-center gap-2.5 text-xs animate-teolearn-toast"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="leading-snug flex-1">{syncRecoveryNotice}</span>
          <button
            type="button"
            aria-label="Fechar aviso de sincronização"
            onClick={() => setSyncRecoveryNotice(null)}
            className="text-slate-400 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );

  // Dedicated ConnectionFailureScreen for runtime drops AFTER startup completes
  // (cold-start failures stay on StartupSplash so the user sees the exact failing step
  // and can choose "Continuar em modo limitado local" explicitly).
  const showConnectionFailure =
    startupPassed &&
    !limitedLocalMode &&
    (isFailureConnectivityState(connectivitySnap.state) || isSyncingAfterRecovery);

  if (showConnectionFailure) {
    return (
      <ConnectionFailureScreen
        snapshot={connectivitySnap}
        pendingCount={Math.max(syncSnap.pendingCount, syncSnap.accountTotalPendingCount)}
        isSyncingAfterRecovery={isSyncingAfterRecovery}
        onRetry={handleManualConnectivityRetry}
        onReauthenticate={
          connectivitySnap.state === 'auth_error'
            ? () => {
                void executeSignOut().then(() => connectivityMonitor.probeNow());
              }
            : undefined
        }
      />
    );
  }

  if (!limitedLocalMode && (!startupPassed || !authReady || !startupReadyHoldDone)) {
    const isOfflineFailure = startupIsOfflineFailure;
    const isServiceFailure = startupIsServiceFailure;
    const splashPhase: ConnectivityPhase = isOfflineFailure
      ? 'offline'
      : visualStage === 4 && startupChecksComplete
        ? 'connected'
        : connectivitySnap.isProbing
          ? 'checking'
          : 'initializing';

    const startupSteps: StartupStepItem[] = [
      {
        id: 'internet',
        label: 'Conectividade com a internet',
        detail:
          visualStage > 0 && connectivitySnap.internetReachable && connectivitySnap.latencyMs !== null
            ? `${connectivitySnap.latencyMs} ms`
            : undefined,
        status: isOfflineFailure
          ? 'error'
          : visualStage > 0
            ? 'done'
            : 'running',
      },
      {
        id: 'services',
        label: 'Serviços essenciais na nuvem',
        detail: visualStage > 1 && connectivitySnap.firebaseReachable ? 'Disponível' : undefined,
        status: isServiceFailure
          ? 'error'
          : visualStage > 1
            ? 'done'
            : visualStage === 1
              ? 'running'
              : 'pending',
      },
      {
        id: 'auth',
        label: 'Autenticação e sessão',
        detail:
          visualStage > 2 && authReady
            ? firebaseUser
              ? 'Conectado'
              : 'Pronto'
            : undefined,
        status:
          visualStage > 2
            ? 'done'
            : visualStage === 2
              ? 'running'
              : 'pending',
      },
      {
        id: 'context',
        label: 'Dados e contexto inicial',
        detail: visualStage === 4 && startupChecksComplete ? 'Concluído' : undefined,
        status:
          visualStage > 3
            ? 'done'
            : visualStage === 3
              ? 'running'
              : 'pending',
      },
    ];

    return (
      <StartupSplash
        phase={splashPhase}
        steps={startupSteps}
        allReady={visualStage === 4 && startupChecksComplete}
        exiting={startupExiting}
        failureReason={connectivitySnap.failureReason ?? undefined}
        firebaseError={isServiceFailure ? connectivitySnap.detailMessage : null}
        retryCount={connectivitySnap.attemptCount}
        onRetry={() => {
          stageEnteredAtRef.current = Date.now();
          handleManualConnectivityRetry();
        }}
        onContinueLimited={
          isOfflineFailure || isServiceFailure
            ? () => {
                setLimitedLocalMode(true);
                setStartupPassed(true);
                setStartupReadyHoldDone(true);
              }
            : undefined
        }
      />
    );
  }

  if (!firebaseUser) {
    const preAuthStep = resolvePreAuthGateStep(
      hasValidCookieChoice ? cookiePrefs : null,
      termsAcceptance
    );

    if (preAuthStep === 'cookies') {
      return (
        <>
          <PreAuthCookieGate
            currentPreferences={cookiePrefs}
            onSaveChoice={handleSaveCookieChoice}
            onOpenLegal={handleOpenLegal}
          />
          {sharedLegalAndCookieUi}
        </>
      );
    }

    if (preAuthStep === 'terms') {
      return (
        <>
          <PreAuthTermsGate
            onConfirmTerms={handleConfirmTerms}
            onOpenLegal={handleOpenLegal}
            onChangeCookies={handleReopenCookieGate}
          />
          {sharedLegalAndCookieUi}
        </>
      );
    }

    return (
      <>
        <AuthScreen
          initialError={authError}
          onOpenLegal={handleOpenLegal}
          onOpenCookieSettings={handleOpenCookieSettings}
        />
        {sharedLegalAndCookieUi}
      </>
    );
  }

  if (!activeProfileSlot) {
    if (restoringSession) {
      return (
        <div
          data-testid="restoring-session-screen"
          className="min-h-[100dvh] bg-[#0C1829] text-white flex flex-col items-center justify-center gap-3 p-6"
        >
          <TevokBrandMark
            withContainer
            className="w-14 h-14 rounded-2xl shadow-lg"
            title="Tevok"
          />
          <div className="flex items-center gap-2 text-sm text-slate-200">
            <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
            <span>Restaurando sua sessão de estudo...</span>
          </div>
        </div>
      );
    }

    return (
      <>
        <ProfileSelectorScreen
          user={firebaseUser}
          profiles={profiles}
          lastUsedSlot={lastUsedProfileSlot}
          loadingProfiles={loadingProfiles}
          busyAction={profileBusyAction}
          errorMsg={profileError}
          legacyData={legacyData}
          onSelectProfile={handleSelectProfile}
          onCreateProfile={handleCreateProfile}
          onUpdateProfileIdentity={async (slot, displayName, avatarId, extras) => {
            await handleUpdateProfileIdentity(slot, displayName, avatarId, extras);
          }}
          onDeleteProfile={handleDeleteProfile}
          onDeleteAccount={handleDeleteAccount}
          onDismissLegacyBanner={handleDismissLegacyBanner}
          onSignOut={handleSignOut}
          onOpenLegal={handleOpenLegal}
          onOpenCookieSettings={handleOpenCookieSettings}
        />
        {sharedLegalAndCookieUi}
      </>
    );
  }

  const latestOrigin = navStack[navStack.length - 1] ?? null;
  const visibleSuspendedActivities = suspendedActivities.filter((a) => {
    if (a.kind === 'bible' && activeTab === 'biblia') return false;
    if (a.kind === 'quiz' && activeTab === 'desafios') return false;
    if (a.kind === 'formation' && activeTab === 'aprender' && activeModule === 'formacao_crista') return false;
    if (a.kind === 'study' && activeTab === 'aprender' && activeModule === a.module) return false;
    return true;
  });
  const originAlreadyInDock =
    latestOrigin !== null &&
    visibleSuspendedActivities.some(
      (a) => a.tab === latestOrigin.tab && a.module === latestOrigin.module
    );
  const isVerifiedAdmin = adminAccess.checked && adminAccess.isAdmin;
  const currentManagedModuleId =
    activeTab === 'inicio'
      ? 'inicio'
      : activeTab === 'biblia'
      ? 'biblia'
      : activeTab === 'desafios'
      ? 'quizzes'
      : activeTab === 'perfil'
      ? 'perfil'
      : activeModule === 'escola'
      ? 'escola_nt'
      : activeModule;
  const showMaintenanceGate = publicAppConfig.maintenanceMode && !isVerifiedAdmin;
  const showSuspendedGate =
    !isVerifiedAdmin && accountIntervention?.accountStatus === 'suspended';
  const showGlobalBanner =
    publicAppConfig.globalBannerEnabled &&
    publicAppConfig.globalBannerMessage.trim().length > 0 &&
    dismissedBannerText !== publicAppConfig.globalBannerMessage.trim();
  const currentModuleGovState = getModuleGovernanceState(currentManagedModuleId, publicAppConfig);
  const isCurrentModuleDisabled = isModuleDisabled(currentManagedModuleId, publicAppConfig);

  return (
    <EntityNavigationProvider
      enableEntities={state.preferences.entityPopovers ?? true}
      enableOriginalWords={state.preferences.originalWordPopovers ?? true}
      rewardedActionIds={state.rewardedActionIds ?? []}
      studiedCharacterIds={state.studiedCharacterIds ?? []}
      masteredTermIds={state.masteredTermIds ?? []}
      collectedFlashcardIds={state.collectedFlashcardIds ?? []}
      savedFlashcardIds={state.savedFlashcardIds ?? []}
      onOpenBibleChapter={(cid) => handleOpenBibleChapter(cid)}
      onOpenAtlasPlace={(pid) => handleOpenAtlasPlace(pid)}
      onOpenCharacter={handleOpenCharacter}
      onOpenTerm={handleOpenTerm}
      onOpenBookStudies={handleOpenBookStudies}
      onOpenOriginalLanguage={handleOpenOriginalLanguage}
      onCompleteStudyReward={handleCompleteStudyReward}
      onCollectFlashcard={handleCollectFlashcard}
      onToggleSaveFlashcard={handleToggleSaveFlashcard}
      onOpenCollectibles={(cid) => handleOpenModule('colecionaveis', cid)}
    >
      <Layout
        state={state}
        activeAccountUid={firebaseUser?.uid ?? null}
        activeProfileSlot={activeProfileSlot}
        activeProfilePhotoUrl={activeProfileMeta?.profilePhotoUrl ?? null}
        accountGooglePhotoUrl={firebaseUser?.photoURL ?? null}
        activeTab={activeTab}
        activeModule={activeModule}
        notifications={smartNotifications}
        publicAppConfig={publicAppConfig}
        pwa={pwa}
        syncSnapshot={syncSnap}
        connectivityState={connectivitySnap.state}
        onManualSync={() => void flushCloudSync(undefined, true)}
        backOriginLabel={originAlreadyInDock ? null : (latestOrigin?.label ?? null)}
        onGoBackOrigin={handleGoBackOrigin}
        studyReturnOrigin={
          studyReturnOrigin &&
          !(
            activeTab === studyReturnOrigin.sourceTab &&
            activeModule === studyReturnOrigin.sourceModule
          )
            ? studyReturnOrigin
            : null
        }
        onReturnToStudyOrigin={handleReturnToStudyOrigin}
        onDismissStudyReturnOrigin={handleDismissStudyReturnOrigin}
        pendingRewardsCount={(state.pendingRewards ?? []).length}
        onOpenPendingRewards={handleOpenPendingRewards}
        onUpdateNotificationSettings={(notificationSettings: NotificationPreferences) =>
          mutateState(
            (prev) => ({
              ...prev,
              preferences: { ...prev.preferences, notificationSettings },
            }),
            true,
          )
        }
        onOpenNotification={handleOpenNotification}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onNavigateTab={handleNavigateTab}
        onOpenModule={handleOpenModule}
        onToggleTheme={handleToggleTheme}
        onToggleConcentration={handleToggleConcentration}
        onSwitchProfile={() => void handleSwitchProfile()}
        onSignOut={() => void handleSignOut()}
        onOpenLegal={handleOpenLegal}
        onOpenCookieSettings={handleOpenCookieSettings}
      >
        {!openIntroId && (
          <SuspendedActivityDock
            activities={visibleSuspendedActivities}
            isConcentration={
              state.preferences.concentrationMode &&
              (activeTab === 'biblia' ||
                (activeTab === 'aprender' &&
                  (activeModule === 'escola' || activeModule === 'escola_at' || activeModule === 'escola_nt')))
            }
            onResume={handleResumeSuspendedActivity}
            onDismiss={handleDismissSuspendedActivity}
          />
        )}
        {cloudSyncError && (
          <div
            role="alert"
            className="mb-4 rounded-2xl border border-amber-400/50 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 dark:text-amber-100"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="font-medium">{cloudSyncError}</span>
            </div>
            <button
              type="button"
              disabled={cloudSyncPending}
              onClick={() => void flushCloudSync(undefined, true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 text-white font-semibold hover:bg-amber-700 disabled:opacity-60 cursor-pointer shrink-0"
            >
              {cloudSyncPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              Tentar novamente
            </button>
          </div>
        )}
        {showGlobalBanner && (
          <div
            role="status"
            data-testid="global-admin-banner"
            className="mb-4 rounded-2xl border border-[#C89E3C]/45 bg-[#C89E3C]/10 dark:bg-[#0E1D33] px-4 py-3 flex items-start justify-between gap-3 text-xs text-slate-900 dark:text-slate-100"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Megaphone className="w-4 h-4 text-[#C89E3C] dark:text-[#DFB858] shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">
                {publicAppConfig.globalBannerMessage}
              </span>
            </div>
            <button
              type="button"
              aria-label="Dispensar aviso"
              onClick={() => setDismissedBannerText(publicAppConfig.globalBannerMessage.trim())}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <div key={`${activeTab}-${activeModule}`} className="animate-teolearn-fade">
        {showSuspendedGate ? (
          <div
            data-testid="account-suspended-screen"
            className="my-8 max-w-xl mx-auto rounded-3xl border border-rose-500/40 bg-[#0C1829] text-white p-8 text-center shadow-xl space-y-4"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-rose-400" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#DFB858]">
              Acesso temporariamente suspenso
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {accountIntervention?.suspensionReason
                ? `Motivo registrado: ${accountIntervention.suspensionReason}`
                : 'O acesso desta conta foi temporariamente suspenso pela administração do Tevok.'}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Seu histórico de estudo, XP e conquistas permanecem preservados com segurança.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (firebaseUser) {
                    void fetchUserInterventionDoc(firebaseUser.uid).then(setAccountIntervention);
                  }
                }}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-xl bg-[#C89E3C] hover:bg-[#DFB858] text-[#08101C] text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Verificar novamente</span>
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-xl border border-white/20 text-slate-200 hover:bg-white/10 text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair da conta</span>
              </button>
            </div>
          </div>
        ) : showMaintenanceGate ? (
          <div
            data-testid="maintenance-mode-screen"
            className="my-8 max-w-xl mx-auto rounded-3xl border border-[#C89E3C]/40 bg-[#0C1829] text-white p-8 text-center shadow-xl space-y-4"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#C89E3C]/15 border border-[#C89E3C]/40 flex items-center justify-center">
              <Wrench className="w-6 h-6 text-[#DFB858]" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#DFB858]">
              Tevok em manutenção temporária
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {publicAppConfig.maintenanceMessage}
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  void loadPublicAppConfig().then((res) => setPublicAppConfig(res.config));
                }}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-xl bg-[#C89E3C] hover:bg-[#DFB858] text-[#08101C] text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Verificar novamente</span>
              </button>
            </div>
          </div>
        ) : isCurrentModuleDisabled ? (
          <div
            data-testid="module-disabled-notice"
            className="my-8 max-w-xl mx-auto rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1D33] p-8 text-center space-y-4"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center">
              {currentModuleGovState === 'maintenance' ? (
                <Wrench className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              )}
            </div>
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              {currentModuleGovState === 'maintenance'
                ? 'Módulo em manutenção'
                : currentModuleGovState === 'hidden'
                  ? 'Módulo ocultado temporariamente'
                  : 'Módulo temporariamente indisponível'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentModuleGovState === 'maintenance'
                ? 'Este módulo está em manutenção técnica programada pela administração do Tevok. Seu histórico e progresso seguem preservados.'
                : 'Este módulo foi pausado pela administração do Tevok para revisão ou atualização. Seu progresso está salvo com segurança.'}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('inicio')}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 rounded-xl bg-[#0C1829] dark:bg-[#C89E3C] text-white dark:text-[#08101C] text-xs font-semibold cursor-pointer"
              >
                Voltar para o Início
              </button>
            </div>
          </div>
        ) : (
        <>
        {activeTab === 'inicio' && (
          <Dashboard
            state={state}
            activeProfilePhotoUrl={activeProfileMeta?.profilePhotoUrl ?? null}
            accountGooglePhotoUrl={firebaseUser?.photoURL ?? null}
            activeAccountUid={firebaseUser?.uid ?? null}
            activeProfileSlot={activeProfileSlot}
            onNavigateTab={handleNavigateTab}
            onOpenModule={handleOpenModule}
            onOpenBibleChapter={handleOpenBibleChapter}
            onStartDailyQuestion={() => {
              pushNavOrigin();
              setFixationPreset(null);
              setReviewQuestionIdPreset(null);
              setActiveTab('desafios');
              setQuizSubView('daily');
              setQuizResetKey((k) => k + 1);
            }}
            onStartFixationTest={handleStartFixationTest}
            onCompleteMission={handleCompleteMission}
            onToggleATInterest={handleToggleATInterest}
            onMarkDailyPsalmPrayed={handleMarkDailyPsalmPrayed}
            onUpdateDailyGoalConfig={(dailyGoalConfig) => {
              const today = getTodayDateStr();
              trackAnalyticsEvent({
                type: 'feature_use',
                moduleId: 'tarefas_diarias',
                featureKey: 'daily_goal_config',
              });
              mutateState((prev) => {
                const nextState: TeolearnState = { ...prev, dailyGoalConfig };
                const evaluation = evaluateDailyGoalsProgress(nextState, today);
                return {
                  ...nextState,
                  dailyTaskHistory: upsertDailyTaskHistory(nextState.dailyTaskHistory, evaluation, today),
                };
              }, true);
            }}
            onOpenReligiousPreference={handleOpenReligiousPreference}
            onSnoozeReligiousInvite={handleSnoozeReligiousInvite}
            onDismissReligiousInvite={handleDismissReligiousInvite}
            profileLoaded={isProfileHydrated}
          />
        )}

      {activeTab === 'biblia' && (
        <BibleModule
          state={state}
          activeChapterId={activeChapterId}
          initialVerse={bibleJumpVerse}
          sessionScopeKey={
            firebaseUser && activeProfileSlot ? `${firebaseUser.uid}:${activeProfileSlot}` : undefined
          }
          onSelectChapter={handleOpenBibleChapter}
          onUpdateReadingPosition={handleUpdateReadingPosition}
          onAddBookmark={handleAddBookmark}
          onDeleteBookmark={handleDeleteBookmark}
          onChangeFontSize={(fontSize) =>
            mutateState((prev) => ({ ...prev, preferences: { ...prev.preferences, fontSize } }), true)
          }
          onChangeReadingViewMode={(readingViewMode: ReadingViewMode) =>
            mutateState((prev) => ({ ...prev, preferences: { ...prev.preferences, readingViewMode } }), true)
          }
          onChangeVersesPerSlide={(versesPerSlide: VersesPerSlide) =>
            mutateState((prev) => ({ ...prev, preferences: { ...prev.preferences, versesPerSlide } }), true)
          }
          onChangeDensity={(density: DensityMode) =>
            mutateState((prev) => ({ ...prev, preferences: { ...prev.preferences, density } }), true)
          }
          onChangePaperTone={(paperTone: PaperTone) =>
            mutateState((prev) => ({ ...prev, preferences: { ...prev.preferences, paperTone } }), true)
          }
          onToggleConcentration={handleToggleConcentration}
          onSetTranslation={(defaultTranslation: TranslationId) =>
            mutateState((prev) => ({ ...prev, preferences: { ...prev.preferences, defaultTranslation } }), true)
          }
          onMarkVersesVisited={handleMarkVersesVisited}
          onMarkChapterRead={(chapterId, visitedVerses, totalVerses) =>
            mutateState((prev, addReward) => {
              const today = getTodayDateStr();
              const sync = applyChapterReadSync(
                prev,
                chapterId,
                today,
                typeof totalVerses === 'number'
                  ? { visitedVerses, totalVerses }
                  : undefined
              );
              if (!sync.didUpdateAny) {
                return prev;
              }

              const xpGain = sync.xpGain;
              const newXp = prev.xp + xpGain;
              const { book, chapter } = parseChapterId(chapterId);
              const nextState: TeolearnState = {
                ...prev,
                ...(xpGain > 0 ? bumpMinutes(prev, 5) : {}),
                xp: newXp,
                readChapterIds: sync.readChapterIds,
                dailyAssignedChapters: sync.dailyAssignedChapters,
                dailyReadingDone: sync.dailyReadingDone,
                proverbsCompletedDays: sync.proverbsCompletedDays,
                proverbsCompletedDates: sync.proverbsCompletedDates,
                learningEvents: appendLearningEvent(prev.learningEvents, {
                  kind: 'milestone',
                  title: `${book.name} ${chapter} lido`,
                  origin: 'biblia',
                  status: 'concluido',
                  refId: chapterId,
                  xp: xpGain > 0 ? xpGain : undefined,
                }),
              };

              if (xpGain > 0) {
                const lvl = evaluateRankProgress(nextState);
                addReward({
                  id: `chap-${chapterId}-${Date.now()}`,
                  kind: 'chapter',
                  title: `${book.name} ${chapter} lido`,
                  subtitle: chapterId.startsWith('pro-')
                    ? 'Também registrado no seu progresso de Provérbios.'
                    : chapterId.startsWith('psa-')
                    ? 'Leitura completa do Salmo registrada na tarefa de hoje.'
                    : 'Sua constância nas Escrituras faz toda a diferença.',
                  praise: 'Parabéns por concluir mais um capítulo da Palavra!',
                  xpBonus: xpGain,
                  prevXp: prev.xp,
                  newXp,
                  rankTitle: lvl.fullTitle,
                  rankBadge: lvl.badgeLabel,
                  nextRankTitle: lvl.nextSubLevelLabel,
                  progressPercent: lvl.progressPercent,
                });
              }

              trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'biblia', featureKey: 'chapter_read' });
              const shouldCountBibleTask = xpGain > 0 || !prev.readChapterIds.includes(chapterId);
              return shouldCountBibleTask
                ? applyDailyModuleProgress(nextState, 'biblia', today, 1)
                : nextState;
            })
          }
          onToggleSaveContent={handleToggleSavedContent}
          onToggleFavorite={(chapterId, verseNumber, reference, text) =>
            mutateState((prev) => {
              const key = `${chapterId}:${verseNumber}`;
              const exists = prev.favorites.some((f) => f.key === key);
              playSoundCue('bookmark', soundRef.current);
              const nextFavorites = exists
                ? prev.favorites.filter((f) => f.key !== key)
                : [{ key, chapterId, verseNumber, reference, text, createdAt: new Date().toISOString() }, ...prev.favorites];
              const nextSavedItems = exists
                ? (prev.savedItems ?? []).filter((item) => !(item.category === 'biblia' && item.sourceId === key))
                : prev.savedItems;
              return {
                ...prev,
                favorites: nextFavorites,
                ...(nextSavedItems !== prev.savedItems ? { savedItems: nextSavedItems } : {}),
              };
            }, true)
          }
          onSetHighlight={(key, color: BibleHighlight['color'] | null) =>
            mutateState((prev) => {
              const filtered = prev.highlights.filter((h) => h.key !== key);
              return {
                ...prev,
                highlights: color ? [...filtered, { key, color }] : filtered,
              };
            }, true)
          }
          onAddNote={(note: Omit<BibleNote, 'id' | 'createdAt'>) =>
            mutateState((prev) => ({
              ...prev,
              notes: [{ ...note, id: `note-${Date.now()}`, createdAt: new Date().toISOString() }, ...prev.notes],
            }), true)
          }
          onDeleteNote={(noteId) =>
            mutateState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== noteId) }), true)
          }
          onOpenModule={handleOpenModule}
          onOpenAtlasPlace={handleOpenAtlasPlace}
          onStartSermonFromPassage={(baseText, theme) => {
            setSermonPreset({ baseText, theme });
            setActiveTab('aprender');
            setActiveModule('pregador');
          }}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'hub' && (
        <SchoolHub
          publicAppConfig={publicAppConfig}
          onOpenModule={handleOpenModule}
          onNavigateTab={handleNavigateTab}
          sessionScopeKey={
            firebaseUser && activeProfileSlot ? `${firebaseUser.uid}:${activeProfileSlot}` : undefined
          }
        />
      )}

      {activeTab === 'aprender' && activeModule === 'revisao' && (
        <WeakPointsModule
          state={state}
          onBack={() => setActiveModule('hub')}
          onSelectTrack={(trackId) =>
            mutateState((prev) => ({ ...prev, profile: { ...prev.profile, activeTrackId: trackId } }), true)
          }
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenModule={handleOpenModule}
          onStartFixationTest={handleStartFixationTest}
          onReviewSingleQuestion={handleReviewSingleQuestion}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'escola_at' && (
        <OTBibleSchoolModule
          state={state}
          initialBookId={bookTargetId ?? undefined}
          initialQuickStudyId={quickStudyTargetId?.startsWith('qs-at-') ? quickStudyTargetId : undefined}
          resumeScopeKey={`${firebaseUser?.uid ?? 'guest'}:${activeProfileSlot ?? 'default'}`}
          onBack={() => {
            setBookTargetId(null);
            setQuickStudyTargetId(null);
            setActiveModule('hub');
          }}
          onToggleSound={() =>
            mutateState((prev) => ({
              ...prev,
              preferences: {
                ...prev.preferences,
                soundEffects: !prev.preferences.soundEffects,
              },
            }))
          }
          onToggleSaveContent={handleToggleSavedContent}
          onCompleteOTStudy={(study: OTStudy) => {
            handleCompleteStudyReward({
              category: 'book',
              itemId: study.id,
              title: `${study.bookName} — ${study.title}`,
              subtitle: `Estudo ${study.orderInBook} do Antigo Testamento concluído (${study.keyRef}).`,
              verified: true,
              minutesOverride: study.estimatedMin ?? 8,
            });
            mutateState((prev) => {
              if (prev.completedUnitIds.includes(study.id)) return prev;
              const today = getTodayDateStr();
              trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'escola_at', featureKey: 'ot_study' });
              return applyDailyModuleProgress(
                {
                  ...prev,
                  ...bumpMinutes(prev, study.estimatedMin ?? 8),
                  completedUnitIds: [...prev.completedUnitIds, study.id],
                  learningEvents: appendLearningEvent(prev.learningEvents, {
                    kind: 'lesson_completed',
                    title: `AT · ${study.bookName}: ${study.title}`,
                    origin: 'escola_at',
                    status: 'concluido',
                    refId: study.id,
                  }),
                },
                'escola_at',
                today,
                1,
              );
            }, true);
          }}
          onOpenBibleChapter={handleOpenBibleChapter}
          onCompleteQuickStudy={handleCompleteQuickStudy}
          onOpenBookInfo={(bookId) => {
            setBookTargetId(bookId);
            setActiveModule('livros');
          }}
          onOpenNTSchool={(ntBookId) => {
            setSchoolUnitPreset(undefined);
            setSchoolStepPreset(undefined);
            setActiveModule('escola_nt');
            if (ntBookId) {
              const firstLesson = NT_CURRICULUM.find((l) => l.bookId === ntBookId);
              if (firstLesson) setSchoolUnitPreset(firstLesson.id);
            }
          }}
          onOpenAtlasPlace={handleOpenAtlasPlace}
          onOpenCharacter={handleOpenCharacter}
          onOpenTerm={handleOpenTerm}
        />
      )}

      {activeTab === 'aprender' && (activeModule === 'escola' || activeModule === 'escola_nt') && (
        <BibleSchoolModule
          state={state}
          initialUnitId={schoolUnitPreset}
          initialStepIdx={schoolStepPreset}
          initialQuickStudyId={quickStudyTargetId?.startsWith('qs-nt-') ? quickStudyTargetId : undefined}
          resumeScopeKey={`${firebaseUser?.uid ?? 'guest'}:${activeProfileSlot ?? 'default'}`}
          onOpenATSchool={(otBookId) => {
            setBookTargetId(otBookId ?? null);
            setQuickStudyTargetId(null);
            setActiveModule('escola_at');
          }}
          onBack={() => {
            setSchoolUnitPreset(undefined);
            setSchoolStepPreset(undefined);
            setQuickStudyTargetId(null);
            setActiveModule('hub');
          }}
          onCloseLessonPreset={() => {
            setSchoolUnitPreset(undefined);
            setSchoolStepPreset(undefined);
          }}
          onToggleSaveContent={handleToggleSavedContent}
          onCompleteUnit={(unitId) =>
            mutateState((prev, addReward) => {
              if (prev.completedUnitIds.includes(unitId)) return prev;
              const unit = SCHOOL_UNITS.find((u) => u.id === unitId);
              const nowIso = new Date().toISOString();
              const xpGain = 15;
              const newXp = prev.xp + xpGain;
              const lvl = evaluateRankProgress({ ...prev, xp: newXp });
              addReward({
                id: `unit-${unitId}-${Date.now()}`,
                kind: 'lesson',
                title: unit?.title ?? 'Unidade concluída',
                subtitle: 'Seu aprendizado está registrado na revisão espaçada.',
                praise: 'Excelente evolução na Escola Bíblica!',
                xpBonus: xpGain,
                prevXp: prev.xp,
                newXp,
                rankTitle: lvl.fullTitle,
                rankBadge: lvl.badgeLabel,
                nextRankTitle: lvl.nextSubLevelLabel,
                progressPercent: lvl.progressPercent,
              });
              const today = getTodayDateStr();
              trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'escola_nt', featureKey: 'unit' });
              return applyDailyModuleProgress(
                {
                  ...prev,
                  ...bumpMinutes(prev, unit?.durationMin ?? 10),
                  xp: newXp,
                  completedUnitIds: [...prev.completedUnitIds, unitId],
                  reviews: unit ? scheduleUnitReview(prev.reviews, unit, nowIso) : prev.reviews,
                  learningEvents: appendLearningEvent(prev.learningEvents, {
                    kind: 'lesson_completed',
                    title: unit?.title ?? 'Unidade da Escola Bíblica concluída',
                    origin: 'escola_nt',
                    status: 'concluido',
                    refId: unitId,
                    xp: xpGain,
                  }),
                },
                'escola_nt',
                today,
                1,
              );
            })
          }
          onCompleteNTLesson={(lesson: NTLesson, outcome: AnswerOutcome) => {
            const actionKey = `nt-${lesson.id}`;
            const today = getTodayDateStr();
            mutateState((prev, addReward) => {
              const normalizedDone = normalizeCompletedUnitIds(prev.completedUnitIds);
              const alreadyDone = normalizedDone.includes(lesson.id);
              const canClaim = !alreadyDone && canClaimActionXp(prev, actionKey);
              const xpGain = canClaim ? (outcome === 'correct' ? 15 : 10) : 0;
              const newXp = prev.xp + xpGain;
              const lvl = evaluateRankProgress({ ...prev, xp: newXp });
              if (canClaim) {
                addReward({
                  id: `nt-${lesson.id}-${Date.now()}`,
                  kind: 'lesson',
                  title: `${lesson.bookName} — ${lesson.title}`,
                  subtitle: `Estudo do Novo Testamento concluído (${lesson.keyRef}).`,
                  praise:
                    outcome === 'correct'
                      ? 'Parabéns! Você concluiu mais um estudo do Novo Testamento com firmeza.'
                      : 'Estudo concluído! Registramos uma revisão leve para fortalecer este tema.',
                  xpBonus: xpGain,
                  prevXp: prev.xp,
                  newXp,
                  rankTitle: lvl.fullTitle,
                  rankBadge: lvl.badgeLabel,
                  nextRankTitle: lvl.nextSubLevelLabel,
                  progressPercent: lvl.progressPercent,
                });
              } else {
                playSoundCue(outcome === 'correct' ? 'lesson_complete' : 'toggle', soundRef.current);
              }
              const nextAttempt: QuizAttempt = {
                id: `ntq-${Date.now()}`,
                questionId: `ntq-${lesson.id}`,
                category: lesson.group,
                competency: 'compreensao',
                outcome,
                selectedIndex: null,
                timestamp: new Date().toISOString(),
                source: 'quiz',
              };
              const nextReviews =
                outcome !== 'correct'
                  ? updateSpacedReviewList(prev.reviews, {
                      questionId: nextAttempt.questionId,
                      title: `${lesson.bookName} · ${lesson.title}`,
                      category: lesson.group,
                      outcome,
                      nowIso: nextAttempt.timestamp,
                      source: 'quiz',
                    })
                  : prev.reviews;
              const nextState: TeolearnState = {
                ...prev,
                ...bumpMinutes(prev, canClaim ? lesson.estimatedMicroMin : 0),
                xp: newXp,
                completedUnitIds: alreadyDone
                  ? normalizedDone
                  : [...normalizedDone, lesson.id],
                rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
                attempts: [nextAttempt, ...prev.attempts],
                reviews: nextReviews,
                learningEvents: !alreadyDone
                  ? appendLearningEvent(prev.learningEvents, {
                      kind: 'lesson_completed',
                      title: `NT · ${lesson.bookName}: ${lesson.title}`,
                      origin: 'escola_nt',
                      status: 'concluido',
                      refId: lesson.id,
                      xp: xpGain > 0 ? xpGain : undefined,
                    })
                  : prev.learningEvents,
              };
              trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'escola_nt', featureKey: 'nt_lesson' });
              return applyDailyModuleProgress(nextState, 'escola_nt', today, 1);
            }, true);
          }}
          onToggleSound={() =>
            mutateState(
              (prev) => ({
                ...prev,
                preferences: {
                  ...prev.preferences,
                  soundEffects: !prev.preferences.soundEffects,
                },
              }),
              true
            )
          }
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenBibleChapterFromLesson={handleOpenBibleChapterFromLesson}
          onCompleteMission={handleCompleteMission}
          onCompleteQuickStudy={handleCompleteQuickStudy}
          onOpenBookInfo={(bookId) => {
            setBookTargetId(bookId);
            setActiveModule('livros');
          }}
          onToggleATInterest={handleToggleATInterest}
          onOpenSettings={() => handleOpenModule('configuracoes')}
          onStartUnitQuiz={(category) => {
            setQuizCategoryPreset(category);
            setFixationPreset(null);
            setQuizSubView('hub');
            setQuizResetKey((k) => k + 1);
            setActiveTab('desafios');
          }}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'pregador' && (
        <PreacherModule
          state={state}
          draftPreset={sermonPreset}
          onClearPreset={() => setSermonPreset(null)}
          onBack={() => setActiveModule('hub')}
          onSaveSermon={(sermon: SermonOutline) =>
            mutateState((prev, addReward) => {
              const exists = prev.sermons.some((s) => s.id === sermon.id);
              const nextSermons = exists
                ? prev.sermons.map((s) => (s.id === sermon.id ? sermon : s))
                : [sermon, ...prev.sermons];
              const xpGain = exists ? 0 : 12;
              const newXp = prev.xp + xpGain;
              if (!exists) {
                const lvl = evaluateRankProgress({ ...prev, xp: newXp, sermons: nextSermons });
                addReward({
                  id: `sermon-${sermon.id}-${Date.now()}`,
                  kind: 'lesson',
                  title: 'Esboço de sermão salvo!',
                  subtitle: sermon.title || sermon.baseText,
                  praise: 'Preparar a Palavra com zelo edifica toda a Igreja.',
                  xpBonus: xpGain,
                  prevXp: prev.xp,
                  newXp,
                  rankTitle: lvl.fullTitle,
                  rankBadge: lvl.badgeLabel,
                  nextRankTitle: lvl.nextSubLevelLabel,
                  progressPercent: lvl.progressPercent,
                });
              } else {
                playSoundCue('save', soundRef.current);
              }
              return {
                ...prev,
                ...bumpMinutes(prev, exists ? 0 : 10),
                xp: newXp,
                sermons: nextSermons,
              };
            })
          }
          onDeleteSermon={(id) =>
            mutateState((prev) => ({ ...prev, sermons: prev.sermons.filter((s) => s.id !== id) }), true)
          }
          onRecordAttempt={handleRecordAttempt}
          onCompletePreachingQuiz={(c, t) => handleCompleteDomainQuiz('pregacao', c, t)}
          onCompleteStudyReward={handleCompleteStudyReward}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenAtlasPlace={handleOpenAtlasPlace}
          onOpenPerspectives={() => handleOpenModule('teologia')}
          onOpenOratory={() => handleOpenModule('oratoria')}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'oratoria' && (
        <OratoryModule
          state={state}
          onBack={() => setActiveModule('hub')}
          onSaveSimulation={(sim: ClassSimulation) =>
            mutateState((prev, addReward) => {
              const actionKey = `sim-${sim.id}`;
              const canClaim = Boolean(sim.title?.trim()) && canClaimActionXp(prev, actionKey);
              const xpGain = canClaim ? 12 : 0;
              const newXp = prev.xp + xpGain;
              const nextSims = prev.classSimulations.some((s) => s.id === sim.id)
                ? prev.classSimulations.map((s) => (s.id === sim.id ? sim : s))
                : [sim, ...prev.classSimulations];
              const lvl = evaluateRankProgress({ ...prev, xp: newXp, classSimulations: nextSims });
              if (canClaim) {
                addReward({
                  id: `sim-${sim.id}-${Date.now()}`,
                  kind: 'lesson',
                  title: 'Simulação de aula salva!',
                  subtitle: sim.title || 'Treino de Oratória',
                  praise: 'Cada treino fortalece sua clareza ao ensinar.',
                  xpBonus: xpGain,
                  prevXp: prev.xp,
                  newXp,
                  rankTitle: lvl.fullTitle,
                  rankBadge: lvl.badgeLabel,
                  nextRankTitle: lvl.nextSubLevelLabel,
                  progressPercent: lvl.progressPercent,
                });
              } else {
                playSoundCue('save', soundRef.current);
              }
              return {
                ...prev,
                ...bumpMinutes(prev, canClaim ? 10 : 0),
                xp: newXp,
                classSimulations: nextSims,
                rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
              };
            })
          }
          onCompleteDrill={handleCompleteOratoryDrill}
          onRecordAttempt={handleRecordAttempt}
          onCompleteOratoryQuiz={(c, t) => handleCompleteDomainQuiz('oratoria', c, t)}
          onCompleteStudyReward={handleCompleteStudyReward}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenPreacher={() => handleOpenModule('pregador')}
        />
      )}

      {activeTab === 'aprender' && (activeModule === 'trilha' || activeModule === 'gamificacao') && (
        <AdaptiveModule
          mode={activeModule}
          state={state}
          uid={firebaseUser?.uid ?? null}
          profileSlot={activeProfileSlot}
          onBack={() => setActiveModule('hub')}
          onOpenConquistas={() => setActiveModule('conquistas')}
          onRecordAttempt={handleRecordAttempt}
          onCompleteStudyReward={handleCompleteStudyReward}
          onMarkCollectibleReviewed={handleMarkCollectibleReviewed}
          onBestPositionDiscovered={(position, medalId) => {
            if (position < 1 || position > 100) return;
            mutateState((prev) => {
              const prevBest = prev.profile.bestRankingPosition;
              if (typeof prevBest === 'number' && prevBest >= 1 && prevBest <= position) {
                return prev;
              }
              return {
                ...prev,
                profile: {
                  ...prev.profile,
                  bestRankingPosition: position,
                  bestRankingMedalId: medalId,
                },
              };
            }, true);
          }}
          onNavigateTarget={(target) => {
            pushNavOrigin();
            if (target.moduleId) {
              handleOpenModule(target.moduleId, target.targetId);
            } else if (target.tab) {
              if (target.tab === 'desafios') {
                setFixationPreset(null);
                setReviewQuestionIdPreset(null);
                setQuizSubView('hub');
                setQuizResetKey((k) => k + 1);
              }
              handleNavigateTab(target.tab);
            }
          }}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'conquistas' && (
        <AchievementsModule
          state={state}
          onBack={() => setActiveModule('hub')}
          onToggleFeaturedAchievement={(achievementId) => {
            mutateState((prev) => {
              if (!prev.unlockedAchievementIds.includes(achievementId)) return prev;
              const current = (prev.featuredAchievementIds ?? []).filter((id) =>
                prev.unlockedAchievementIds.includes(id),
              );
              const exists = current.includes(achievementId);
              const next = exists
                ? current.filter((id) => id !== achievementId)
                : current.length >= MAX_FEATURED_ACHIEVEMENTS
                ? current
                : [...current, achievementId];
              return {
                ...prev,
                featuredAchievementIds: next,
              };
            }, true);
          }}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'livros' && (
        <BooksModule
          studiedBookIds={state.studiedBookIds ?? []}
          rewardedActionIds={state.rewardedActionIds ?? []}
          initialBookId={bookTargetId}
          initialStudyId={studyTargetId}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onBack={() => {
            setBookTargetId(null);
            setStudyTargetId(null);
            setActiveModule('hub');
          }}
          onMarkStudied={handleMarkBookStudied}
          onCompleteStudyReward={handleCompleteStudyReward}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenAtlasPlace={handleOpenAtlasPlace}
          onOpenCharacter={handleOpenCharacter}
          onOpenTerm={handleOpenTerm}
          onOpenATSchool={(otBookId) => {
            setBookTargetId(otBookId ?? null);
            setActiveModule('escola_at');
          }}
          onOpenNTSchool={(ntBookId) => {
            setSchoolUnitPreset(undefined);
            setSchoolStepPreset(undefined);
            setActiveModule('escola_nt');
            if (ntBookId) {
              const firstLesson = NT_CURRICULUM.find((l) => l.bookId === ntBookId);
              if (firstLesson) setSchoolUnitPreset(firstLesson.id);
            }
          }}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'proverbios' && (
        <ProverbsModule
          translation={state.preferences.defaultTranslation}
          completedDays={state.proverbsCompletedDays ?? []}
          completedDates={state.proverbsCompletedDates ?? []}
          dailyDoneIdsToday={state.dailyReadingDone?.[localTodayKey] ?? []}
          savedItems={state.savedItems ?? []}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onBack={() => setActiveModule('hub')}
          onCompleteProverbDay={handleCompleteProverbDay}
          onOpenBibleChapter={handleOpenBibleChapter}
          onToggleSaveContent={handleToggleSavedContent}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'oracao' && (
        <PrayersModule
          state={state}
          initialPrayerId={prayerTargetId && !prayerTargetId.startsWith('daily-psalm') ? prayerTargetId : null}
          initialShowDailyPsalm={Boolean(prayerTargetId?.startsWith('daily-psalm'))}
          onBack={() => {
            setPrayerTargetId(null);
            setActiveModule('hub');
          }}
          onMarkPrayerPrayed={handleMarkPrayerPrayed}
          onMarkDailyPsalmPrayed={handleMarkDailyPsalmPrayed}
          onOpenBibleChapter={handleOpenBibleChapter}
          onToggleSaveContent={handleToggleSavedContent}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'laboratorio' && (
        <BibleLabModule
          state={state}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenCharacter={handleOpenCharacter}
          onOpenTerm={handleOpenTerm}
          onOpenAtlasPlace={handleOpenAtlasPlace}
          onOpenBookStudies={handleOpenBookStudies}
          onCompleteStudyReward={handleCompleteStudyReward}
          onBack={() => setActiveModule('hub')}
          onSaveDiscovery={(studyId, title, note) =>
            mutateState((prev, addReward) => {
              const actionKey = `lab-${studyId}`;
              const canClaim = Boolean(note.trim()) && canClaimActionXp(prev, actionKey);
              const xpGain = canClaim ? 8 : 0;
              const newXp = prev.xp + xpGain;
              const nextDiscoveries = [
                { id: `disc-${Date.now()}`, studyId, title, note, createdAt: new Date().toISOString() },
                ...prev.savedDiscoveries,
              ];
              const lvl = evaluateRankProgress({ ...prev, xp: newXp, savedDiscoveries: nextDiscoveries });
              if (canClaim) {
                addReward({
                  id: `disc-rwd-${Date.now()}`,
                  kind: 'lesson',
                  title: 'Descoberta salva no Laboratório!',
                  subtitle: title,
                  praise: 'Anotar insights consolida o estudo bíblico profundo.',
                  xpBonus: xpGain,
                  prevXp: prev.xp,
                  newXp,
                  rankTitle: lvl.fullTitle,
                  rankBadge: lvl.badgeLabel,
                  nextRankTitle: lvl.nextSubLevelLabel,
                  progressPercent: lvl.progressPercent,
                });
              } else {
                playSoundCue('save', soundRef.current);
              }
              const today = getTodayDateStr();
              trackAnalyticsEvent({ type: 'activity_complete', moduleId: 'laboratorio', featureKey: 'discovery' });
              return applyDailyModuleProgress(
                {
                  ...prev,
                  ...bumpMinutes(prev, canClaim ? 5 : 0),
                  xp: newXp,
                  savedDiscoveries: nextDiscoveries,
                  rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
                  learningEvents: appendLearningEvent(prev.learningEvents, {
                    kind: 'lesson_completed',
                    title: `Laboratório: ${title}`,
                    origin: 'laboratorio',
                    status: 'concluido',
                    refId: studyId,
                    xp: xpGain > 0 ? xpGain : undefined,
                  }),
                },
                'laboratorio',
                today,
                1,
              );
            })
          }
          onStartSermon={(baseText, theme) => {
            setSermonPreset({ baseText, theme });
            setActiveModule('pregador');
          }}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'atlas' && (
        <AtlasModule
          onBack={() => {
            setAtlasTargetPlaceId(null);
            setActiveModule('hub');
          }}
          initialPlaceId={atlasTargetPlaceId}
          visitedPlaceIds={state.atlasVisitedPlaceIds ?? []}
          rewardedActionIds={state.rewardedActionIds ?? []}
          savedItems={state.savedItems ?? []}
          translation={state.preferences.defaultTranslation}
          scripturePopovers={state.preferences.scripturePopovers}
          onVisitPlace={handleVisitAtlasPlace}
          onCompleteStudyReward={handleCompleteStudyReward}
          onOpenBibleChapter={handleOpenBibleChapter}
          onToggleSaveContent={handleToggleSavedContent}
          onOpenCharacter={handleOpenCharacter}
          onOpenBookStudies={handleOpenBookStudies}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'mundo' && (
        <WorldModule
          onBack={() => setActiveModule('hub')}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          rewardedActionIds={state.rewardedActionIds ?? []}
          studiedCharacterIds={state.studiedCharacterIds ?? []}
          onCompleteStudyReward={handleCompleteStudyReward}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenCharacters={() => setActiveModule('personagens')}
          onOpenCharacter={handleOpenCharacter}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'idiomas' && (
        <LanguagesModule
          onBack={() => setActiveModule('hub')}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          rewardedActionIds={state.rewardedActionIds ?? []}
          onCompleteStudyReward={handleCompleteStudyReward}
          onOpenBibleChapter={handleOpenBibleChapter}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'teologia' && (
        <TheologyModule
          onBack={() => setActiveModule('hub')}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          religiousPreference={state.religiousPreference}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenAtlasPlace={handleOpenAtlasPlace}
          onOpenCharacter={handleOpenCharacter}
          onOpenTerm={handleOpenTerm}
          onOpenBookStudies={handleOpenBookStudies}
          exploredPerspectiveIds={state.exploredPerspectiveIds ?? []}
          rewardedActionIds={state.rewardedActionIds ?? []}
          onExplorePerspective={handleExplorePerspective}
          onCompleteStudyReward={handleCompleteStudyReward}
          onOpenQuiz={() => {
            setQuizCategoryPreset('Todas');
            setFixationPreset(null);
            setQuizSubView('hub');
            setQuizResetKey((k) => k + 1);
            setActiveTab('desafios');
          }}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'configuracoes' && (
        <SettingsModule
          state={state}
          pwa={pwa}
          isAdmin={isVerifiedAdmin}
          activeAccountUid={firebaseUser?.uid ?? null}
          activeProfileSlot={activeProfileSlot}
          activeProfileDisplayName={activeProfileMeta?.displayName}
          activeProfileAvatarId={activeProfileMeta?.avatarId}
          activeProfilePhotoUrl={activeProfileMeta?.profilePhotoUrl ?? null}
          activeRankingThumbDataUrl={activeProfileMeta?.rankingThumbDataUrl ?? null}
          accountGooglePhotoUrl={firebaseUser?.photoURL ?? null}
          onUpdateProfileIdentity={handleUpdateProfileIdentity}
          onUpdateReligiousPreference={handleUpdateReligiousPreference}
          onUpdateAppReviewPromptState={(next: AppReviewPromptState) =>
            mutateState((prev) => ({ ...prev, appReviewPromptState: next }), true)
          }
          onOpenAdminPanel={isVerifiedAdmin ? () => handleOpenModule('admin') : undefined}
          onBack={() => setActiveTab('inicio')}
          onUpdatePreferences={(partial: Partial<AppPreferences>) =>
            mutateState(
              (prev) => ({ ...prev, preferences: { ...prev.preferences, ...partial } }),
              true
            )
          }
          onUpdateProfile={(partial) =>
            mutateState((prev) => ({ ...prev, profile: { ...prev.profile, ...partial } }), true)
          }
          onResetAll={() => void handleSwitchProfile()}
          onOpenTutorial={handleResetSectionIntros}
          onSwitchProfile={() => void handleSwitchProfile()}
          onSignOut={() => void handleSignOut()}
          onOpenLegal={handleOpenLegal}
          onOpenCookieSettings={handleOpenCookieSettings}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'admin' && (
        <AdminPanelModule
          state={state}
          pwa={pwa}
          adminAccess={adminAccess}
          actorUid={firebaseUser?.uid ?? null}
          onBack={() => setActiveTab('inicio')}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'dons' && (
        <GiftsModule
          state={state}
          initialGiftId={giftTargetId}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenFormacaoAfinidades={() => handleOpenModule('formacao_crista', 'tab:afinidades')}
          onUpdateGiftsProgress={handleUpdateGiftsProgress}
          onBack={() => {
            setGiftTargetId(null);
            setActiveModule('hub');
          }}
          onRecordAttempt={handleRecordAttempt}
          onCompleteGiftsQuiz={(c, t) => handleCompleteDomainQuiz('dons', c, t)}
          onCompleteStudyReward={handleCompleteStudyReward}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'personagens' && (
        <CharactersModule
          state={state}
          initialCharId={charTargetId}
          onBack={() => {
            setCharTargetId(null);
            setActiveModule('hub');
          }}
          onMarkStudied={handleMarkCharacterStudied}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenAtlasPlace={handleOpenAtlasPlace}
          onOpenTerm={handleOpenTerm}
          onOpenBookStudies={handleOpenBookStudies}
          onToggleSaveContent={handleToggleSavedContent}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'termos' && (
        <TermsModule
          state={state}
          initialTermId={termTargetId}
          onBack={() => {
            setTermTargetId(null);
            setActiveModule('hub');
          }}
          onMasterTerm={handleMasterTerm}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenCharacter={handleOpenCharacter}
          onOpenBookStudies={handleOpenBookStudies}
          onToggleSaveContent={handleToggleSavedContent}
          onToggleSaveFlashcard={handleToggleSaveFlashcard}
          onOpenCollectibles={(cid) => handleOpenModule('colecionaveis', cid)}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'formacao_crista' && (
        <ChristianFormationModule
          state={state}
          resumeScopeKey={`${firebaseUser?.uid ?? 'guest'}:${activeProfileSlot ?? 'default'}`}
          initialTopicId={formationTopicTargetId}
          initialStepIdx={formationStepPreset}
          initialJourneyId={formationJourneyPreset}
          onBack={() => {
            activeFormationStudyRef.current = null;
            setFormationTopicTargetId(null);
            setFormationStepPreset(null);
            setFormationJourneyPreset(null);
            setActiveModule('hub');
          }}
          onOpenBibleChapter={handleOpenBibleChapter}
          onStartJourney={handleStartFormationJourney}
          onUpdateTopicProgress={handleUpdateFormationTopicProgress}
          onActiveStudyContextChange={(ctx) => {
            activeFormationStudyRef.current = ctx;
          }}
          onCompleteTopic={handleCompleteFormationTopic}
          onToggleChallenge={handleToggleFormationChallenge}
          onAddDiaryEntry={handleAddFormationDiaryEntry}
          onDeleteDiaryEntry={handleDeleteFormationDiaryEntry}
          onAddPersonalGoal={handleAddFormationPersonalGoal}
          onTogglePersonalGoal={handleToggleFormationPersonalGoal}
          onDeletePersonalGoal={handleDeleteFormationPersonalGoal}
          onSaveGiftAnswer={(id, value) => {
            const today = getTodayDateStr();
            mutateState((prev) => {
              const wasAnswered = prev.giftAssessmentAnswers?.[id] !== undefined;
              const nextState: TeolearnState = {
                ...prev,
                giftAssessmentAnswers: { ...prev.giftAssessmentAnswers, [id]: value },
              };
              return wasAnswered
                ? nextState
                : applyDailyModuleProgress(nextState, 'formacao_crista', today, 1);
            }, true);
          }}
          onTrackAnalytics={(action, detail) =>
            trackAnalyticsEvent({
              type: action,
              moduleId: 'formacao_crista',
              activityId: detail,
              featureKey: detail,
            })
          }
        />
      )}

      {activeTab === 'aprender' && activeModule === 'colecionaveis' && (
        <CollectiblesModule
          state={state}
          initialCollectibleId={collectibleTargetId}
          returnOrigin={
            studyReturnOrigin && studyReturnOrigin.sourceModule !== 'colecionaveis'
              ? studyReturnOrigin
              : null
          }
          onReturnToStudyOrigin={handleReturnToStudyOrigin}
          onDismissReturnOrigin={handleDismissStudyReturnOrigin}
          onBack={() => {
            setCollectibleTargetId(null);
            setActiveModule('hub');
          }}
          onToggleSaveCollectible={handleToggleSaveCollectibleById}
          onMarkReviewed={handleMarkCollectibleReviewed}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenOriginModule={(mod, tid, fromCollectibleId) => {
            const scopeKey = getActiveScopeKey();
            if (scopeKey && !readStudyReturnOrigin(scopeKey)) {
              const savedOrigin = setStudyReturnOrigin(scopeKey, {
                id: `ret:colecionaveis:${fromCollectibleId ?? 'grid'}`,
                sourceTab: 'aprender',
                sourceModule: 'colecionaveis',
                sourceContentId: fromCollectibleId,
                sourceTitle: 'Colecionáveis',
                returnLabel: 'Voltar aos Colecionáveis',
                enteredVia: 'flashcard',
              });
              setStudyReturnOriginState(savedOrigin);
            }
            handleOpenModule(mod, tid);
          }}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'bibliomancy' && (
        <BibliomancyModule
          translation={state.preferences.defaultTranslation}
          initialEntryId={bibliomancyTargetId}
          savedIds={state.bibliomancySavedIds ?? []}
          appliedIds={state.bibliomancyAppliedIds ?? []}
          soundEffects={state.preferences.soundEffects}
          onToggleSave={(entryId) => {
            const entry = BIBLIOMANCY_LIBRARY.find((e) => e.id === entryId);
            handleToggleSavedContent({
              category: 'bibliomancy',
              sourceId: entryId,
              title: entry ? `${entry.reference} — ${entry.theme}` : `Bibliomancia (${entryId})`,
              subtitle: entry?.theme,
              reference: entry?.reference,
              excerpt: entry?.verseText ?? entry?.reflection,
              moduleId: 'bibliomancy',
              targetId: entryId,
            });
          }}
          onToggleApplied={(entryId, reference) =>
            mutateState((prev, addReward) => {
              const list = prev.bibliomancyAppliedIds ?? [];
              const exists = list.includes(entryId);
              if (exists) {
                playSoundCue('toggle', soundRef.current);
                return {
                  ...prev,
                  bibliomancyAppliedIds: list.filter((id) => id !== entryId),
                };
              }
              const actionKey = `biblio-applied-${entryId}`;
              const canClaim = canClaimActionXp(prev, actionKey);
              const xpGain = canClaim ? 6 : 0;
              const newXp = prev.xp + xpGain;
              const lvl = evaluateRankProgress({ ...prev, xp: newXp });
              if (canClaim) {
                addReward({
                  id: `biblio-${entryId}-${Date.now()}`,
                  kind: 'bibliomancy',
                  title: 'Palavra aplicada na prática!',
                  subtitle: reference,
                  praise: 'Praticar o que se lê transforma a fé em fruto real.',
                  xpBonus: xpGain,
                  prevXp: prev.xp,
                  newXp,
                  rankTitle: lvl.fullTitle,
                  rankBadge: lvl.badgeLabel,
                  nextRankTitle: lvl.nextSubLevelLabel,
                  progressPercent: lvl.progressPercent,
                });
              } else {
                playSoundCue('toggle', soundRef.current);
              }
              return {
                ...prev,
                ...bumpMinutes(prev, canClaim ? 2 : 0),
                xp: newXp,
                bibliomancyAppliedIds: [entryId, ...list],
                rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
                learningEvents: appendLearningEvent(prev.learningEvents, {
                  kind: 'lesson_completed',
                  title: `Bibliomancia aplicada: ${reference}`,
                  origin: 'bibliomancy',
                  status: 'concluido',
                  refId: entryId,
                  xp: xpGain > 0 ? xpGain : undefined,
                }),
              };
            })
          }
          onOpenBibleChapter={handleOpenBibleChapter}
          onStartSermonFromPassage={(baseText, theme) => {
            setSermonPreset({ baseText, theme });
            setActiveTab('aprender');
            setActiveModule('pregador');
          }}
          onBack={() => setActiveModule('hub')}
        />
      )}

      {activeTab === 'desafios' && (
        <QuizModule
          key={quizResetKey}
          state={state}
          sessionScopeKey={`${firebaseUser.uid}:${activeProfileSlot}`}
          initialSubView={quizSubView}
          initialCategory={quizCategoryPreset}
          autoStartFixationCategory={fixationPreset}
          autoStartReviewQuestionId={reviewQuestionIdPreset}
          onViewChange={(v) => setQuizSubView(v)}
          onClearFixationPreset={() => setFixationPreset(null)}
          onClearReviewQuestionPreset={() => setReviewQuestionIdPreset(null)}
          onBackHome={() => handleNavigateTab('inicio')}
          onPinDailyQuestion={handlePinDailyQuestion}
          onRecordAttempt={handleRecordAttempt}
          onCompleteFixationTest={(correctCount, totalCount) => {
            const today = getTodayDateStr();
            mutateState((prev, addReward) => {
              // Cap bonus fixation XP at 3 earned completions per day and require at least 1 correct answer
              const slotKey = [1, 2, 3]
                .map((n) => `fix-day-${today}-${n}`)
                .find((k) => canClaimActionXp(prev, k));
              const canClaim = correctCount > 0 && Boolean(slotKey);
              const xpGain = canClaim ? 10 : 0;
              const newXp = prev.xp + xpGain;
              const lvl = evaluateRankProgress({ ...prev, xp: newXp });
              if (canClaim && slotKey) {
                addReward({
                  id: `fix-${Date.now()}`,
                  kind: 'fixation',
                  title: `${correctCount}/${totalCount} acertos na fixação`,
                  subtitle: 'Seus pontos fracos foram atualizados pelo algoritmo.',
                  praise: 'Ótima evolução! Cada revisão consolida seu aprendizado.',
                  xpBonus: xpGain,
                  prevXp: prev.xp,
                  newXp,
                  rankTitle: lvl.fullTitle,
                  rankBadge: lvl.badgeLabel,
                  nextRankTitle: lvl.nextSubLevelLabel,
                  progressPercent: lvl.progressPercent,
                });
              }
              return {
                ...prev,
                fixationTestsCompleted: (prev.fixationTestsCompleted ?? 0) + (correctCount > 0 ? 1 : 0),
                xp: newXp,
                rewardedActionIds:
                  canClaim && slotKey ? [...(prev.rewardedActionIds ?? []), slotKey] : prev.rewardedActionIds,
                learningEvents:
                  correctCount > 0
                    ? appendLearningEvent(prev.learningEvents, {
                        kind: 'quiz_completed',
                        title: `Fixação concluída (${correctCount}/${totalCount})`,
                        origin: 'quizzes',
                        status: 'concluido',
                        refId: slotKey ?? `fix-${today}`,
                        xp: xpGain > 0 ? xpGain : undefined,
                      })
                    : prev.learningEvents,
              };
            });
          }}
          onAnswerTruthMyth={(id, choice) =>
            mutateState((prev) => {
              const already = Boolean(prev.truthMythAnswers[id]);
              const actionKey = `truth-${id}`;
              const item = TRUTH_OR_MYTH.find((t) => t.id === id);
              const isCorrect = Boolean(item && choice === item.answer);
              const canClaim = !already && isCorrect && canClaimActionXp(prev, actionKey);
              playSoundCue(isCorrect ? 'correct' : 'toggle', soundRef.current);
              return {
                ...prev,
                xp: canClaim ? prev.xp + 5 : prev.xp,
                ...(canClaim ? bumpMinutes(prev, 1) : {}),
                truthMythAnswers: { ...prev.truthMythAnswers, [id]: choice },
                rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
              };
            }, true)
          }
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenModule={handleOpenModule}
          onQuizActivityCleared={handleQuizActivityCleared}
          onUnlockQuizFlashcard={handleUnlockQuizFlashcard}
        />
      )}

      {activeTab === 'perfil' && (
        <ProfileModule
          state={state}
          activeAccountUid={firebaseUser?.uid ?? null}
          activeAccountPhotoUrl={firebaseUser?.photoURL ?? null}
          activeProfilePhotoUrl={activeProfileMeta?.profilePhotoUrl ?? null}
          activeRankingThumbDataUrl={activeProfileMeta?.rankingThumbDataUrl ?? null}
          activeProfileSlot={activeProfileSlot}
          activeProfileAvatarId={activeProfileMeta?.avatarId}
          activeProfileDisplayName={activeProfileMeta?.displayName}
          initialEditSection={profileEditSectionPreset}
          onConsumeInitialEditSection={() => setProfileEditSectionPreset(null)}
          onUpdateProfileIdentity={handleUpdateProfileIdentity}
          onUpdateReligiousPreference={handleUpdateReligiousPreference}
          onSnoozeReligiousInvite={handleSnoozeReligiousInvite}
          onDismissReligiousInvite={handleDismissReligiousInvite}
          profileLoaded={isProfileHydrated}
          onOpenSettings={() => handleOpenModule('configuracoes')}
          onOpenConquistas={() => handleOpenModule('conquistas')}
          onOpenRanks={() => handleOpenModule('gamificacao')}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenSavedItem={handleOpenSavedItem}
          onRemoveSavedItem={handleRemoveSavedContent}
          onNavigateTarget={(target) => {
            if (target.action === 'fixation') {
              handleStartFixationTest();
            } else if (target.action === 'daily_question') {
              pushNavOrigin();
              setFixationPreset(null);
              setReviewQuestionIdPreset(null);
              setActiveTab('desafios');
              setQuizSubView('daily');
              setQuizResetKey((k) => k + 1);
            } else if (target.module) {
              handleOpenModule(target.module);
            } else if (target.tab) {
              handleNavigateTab(target.tab);
            }
          }}
          onUpdateProfile={(partial) =>
            mutateState((prev) => ({ ...prev, profile: { ...prev.profile, ...partial } }), true)
          }
          onSaveProfileFrame={handleSaveProfileFrame}
          onToggleTheme={handleToggleTheme}
          onAddJournal={(entry: Omit<JournalEntry, 'id' | 'createdAt'>) =>
            mutateState((prev) => ({
              ...prev,
              journal: [
                { ...entry, id: `j-${Date.now()}`, createdAt: new Date().toISOString() },
                ...prev.journal,
              ],
            }), true)
          }
          onDeleteJournal={(id) =>
            mutateState((prev) => ({ ...prev, journal: prev.journal.filter((j) => j.id !== id) }), true)
          }
          onImportState={(newState) => setState(newState)}
          onResetAll={() => void handleSwitchProfile()}
        />
      )}
        </>
        )}
        </div>

      {reminderNudge && !rewardToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-5 right-4 left-4 sm:left-auto sm:max-w-sm z-40 bg-[#0C1829] text-white border border-gold-400/40 rounded-2xl p-4 shadow-2xl flex items-start gap-3 animate-teolearn-toast"
        >
          <div className="w-8 h-8 rounded-xl bg-gold-400/20 text-gold-300 flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="text-xs font-semibold text-gold-300">{reminderNudge.title}</div>
            <p className="text-[11px] text-slate-200 leading-snug">{reminderNudge.message}</p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  const target = reminderNudge;
                  setReminderNudge(null);
                  handleOpenNotification(target);
                }}
                className="text-[11px] font-semibold text-gold-300 hover:underline cursor-pointer"
              >
                {reminderNudge.actionLabel} →
              </button>
              <button
                type="button"
                onClick={() => {
                  handleMarkNotificationRead(reminderNudge.id);
                  setReminderNudge(null);
                }}
                className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                Dispensar
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Fechar lembrete"
            onClick={() => setReminderNudge(null)}
            className="text-slate-400 hover:text-white p-1 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {collectibleToast && !rewardToast && !reminderNudge && (
        <div
          role="status"
          aria-live="polite"
          data-testid="collectible-unlock-toast"
          className="fixed bottom-20 lg:bottom-5 right-4 left-4 sm:left-auto sm:max-w-sm z-40 bg-[#0C1829] text-white border border-[#DFB858]/45 rounded-2xl px-4 py-3 shadow-2xl flex items-center gap-3 animate-teolearn-toast"
        >
          <div className="w-8 h-8 rounded-xl bg-[#DFB858]/20 text-[#DFB858] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-semibold text-[#DFB858]">{collectibleToast.sourceLabel}</div>
            <div className="text-xs text-slate-100 truncate font-medium">{collectibleToast.title}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              const targetId = collectibleToast.id;
              setCollectibleToast(null);
              handleOpenModule('colecionaveis', targetId);
            }}
            className="text-[11px] font-semibold text-[#DFB858] hover:underline shrink-0 cursor-pointer"
          >
            Abrir →
          </button>
          <button
            type="button"
            aria-label="Fechar aviso de colecionável"
            onClick={() => setCollectibleToast(null)}
            className="text-slate-400 hover:text-white p-1 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <RewardModal
        notification={rewardToast}
        onDismiss={dismissToast}
        onOpenRewards={() => handleOpenModule('conquistas')}
      />

      <SectionIntroModal
        item={openIntroId ? SECTION_INTROS[openIntroId] : null}
        open={Boolean(openIntroId)}
        onDismiss={handleDismissSectionIntro}
      />

      <RankMigrationNoticeModal
        open={Boolean(
          activeProfileSlot &&
            state.profile.onboardingComplete &&
            shouldShowRankMigrationNotice(state),
        )}
        newRankTitle={
          state.profile.rankMigrationNotice?.newRankTitle || state.profile.algorithmRankTitle
        }
        xp={state.xp}
        onDismiss={() => {
          mutateState((prev) => dismissRankMigrationNotice(prev), true);
        }}
        onOpenRanks={() => handleOpenModule('gamificacao')}
      />

      <PWAInstallModal
        open={installModalOpen}
        snapshot={pwa.snapshot}
        onPromptNativeInstall={pwa.promptInstall}
        onLater={() => {
          pwa.dismissInstall();
          setInstallModalOpen(false);
        }}
        onNeverShow={() => {
          pwa.dismissInstallPermanently();
          setInstallModalOpen(false);
        }}
        onClose={() => setInstallModalOpen(false)}
      />

      <AppReviewModal
        open={appReviewPromptOpen}
        mode="prompt"
        ownerUid={firebaseUser?.uid ?? null}
        reviewerName={activeProfileMeta?.displayName || state.profile.name || 'Estudante Tevok'}
        onClose={() => setAppReviewPromptOpen(false)}
        onSnooze={() => {
          mutateState(
            (prev) => ({
              ...prev,
              appReviewPromptState: buildSnoozedAppReviewPromptState(prev.appReviewPromptState),
            }),
            true,
          );
        }}
        onDismissForever={() => {
          mutateState(
            (prev) => ({
              ...prev,
              appReviewPromptState: buildDismissedAppReviewPromptState(prev.appReviewPromptState),
            }),
            true,
          );
        }}
        onRated={() => {
          mutateState(
            (prev) => ({
              ...prev,
              appReviewPromptState: buildRatedAppReviewPromptState(prev.appReviewPromptState),
            }),
            true,
          );
        }}
      />

      {sharedLegalAndCookieUi}
    </Layout>
    </EntityNavigationProvider>
  );
}
