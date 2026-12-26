import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AlertTriangle, BellRing, CheckCircle2, Loader2, RefreshCw, X } from 'lucide-react';
import { AchievementsModule } from './components/AchievementsModule';
import { AdaptiveModule } from './components/AdaptiveModule';
import { AppTutorialModal } from './components/AppTutorialModal';
import { AtlasModule } from './components/AtlasModule';
import { AuthScreen } from './components/AuthScreen';
import { BibleLabModule } from './components/BibleLabModule';
import { BibleModule } from './components/BibleModule';
import { BibleSchoolModule } from './components/BibleSchoolModule';
import { BooksModule } from './components/BooksModule';
import { CharactersModule } from './components/CharactersModule';
import { ConnectionFailureScreen } from './components/ConnectionFailureScreen';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { PreAuthCookieGate, PreAuthTermsGate } from './components/PreAuthConsentGate';
import { Dashboard } from './components/Dashboard';
import { EntityNavigationProvider } from './components/EntityNavigationContext';
import { GiftsModule } from './components/GiftsModule';
import { LanguagesModule } from './components/LanguagesModule';
import { Layout } from './components/Layout';
import { LegalModal, LegalTabId } from './components/LegalModal';
import { OratoryModule } from './components/OratoryModule';
import { PendingLogoutModal } from './components/PendingLogoutModal';
import { PrayersModule } from './components/PrayersModule';
import { PreacherModule } from './components/PreacherModule';
import { ProfileModule } from './components/ProfileModule';
import { ProfileSelectorScreen } from './components/ProfileSelectorScreen';
import { ProverbsModule } from './components/ProverbsModule';
import { PWABanners } from './components/PWABanners';
import { QuizModule } from './components/QuizModule';
import { RewardModal } from './components/RewardModal';
import { BibliomancyModule } from './components/BibliomancyModule';
import { SchoolHub } from './components/SchoolHub';
import { SettingsModule } from './components/SettingsModule';
import { StartupSplash } from './components/StartupSplash';
import { TermsModule } from './components/TermsModule';
import { TheologyModule } from './components/TheologyModule';
import { WeakPointsModule } from './components/WeakPointsModule';
import { WorldModule } from './components/WorldModule';
import { usePWA } from './hooks/usePWA';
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
  clearAllAccountQuizSessions,
  clearNavigationSession,
  getSavedGlobalTheme,
  PersistedNavigationState,
  readNavigationSession,
  resolveRestorableSlot,
  setSavedGlobalTheme,
  writeNavigationSession,
} from './services/navigationSession';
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
  updateProfileIdentity,
} from './services/tevokRepository';
import { ALL_ACHIEVEMENTS } from './data/achievementsData';
import { BookStudyInfo } from './data/booksData';
import { BiblicalCharacter } from './data/charactersData';
import { MessagePerspective } from './data/messagePerspectivesData';
import { NT_CURRICULUM, NTLesson } from './data/ntCurriculumData';
import { NT_MISSIONS } from './data/ntMissionsData';
import { PrayerEntry } from './data/prayersData';
import { SCHOOL_UNITS } from './data/schoolData';
import { TRUTH_OR_MYTH } from './data/quizData';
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
import { buildSmartNotifications, SmartNotification } from './engine/notificationsEngine';
import { playSoundCue } from './engine/soundEffects';
import { applyChapterReadSync, applyDailyQuestionSync } from './engine/syncHub';
import { createInitialState, getTodayDateStr } from './engine/storage';
import {
  AnswerOutcome,
  AppPreferences,
  BibleBookmark,
  BibleHighlight,
  BibleNote,
  ClassSimulation,
  DensityMode,
  JournalEntry,
  MainTab,
  ModuleId,
  PaperTone,
  QuizAttempt,
  QuizQuestion,
  ReadingViewMode,
  RewardNotification,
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
  escola: 'Escola Bíblica',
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
  configuracoes: 'Configurações',
};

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
  const [navStack, setNavStack] = useState<NavOrigin[]>([]);
  const [rewardToast, setRewardToast] = useState<RewardNotification | null>(null);
  const [reminderNudge, setReminderNudge] = useState<SmartNotification | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);

  // Centralized real connectivity monitor + smart encrypted sync engine snapshots
  const [connectivitySnap, setConnectivitySnap] = useState<ConnectivitySnapshot>(() =>
    connectivityMonitor.getSnapshot()
  );
  const [syncSnap, setSyncSnap] = useState<SyncUiSnapshot>(() => syncEngine.getSnapshot());
  const [startupPassed, setStartupPassed] = useState(false);
  const [isSyncingAfterRecovery, setIsSyncingAfterRecovery] = useState(false);
  const [syncRecoveryNotice, setSyncRecoveryNotice] = useState<string | null>(null);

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
  const [authError, setAuthError] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<ProfileSummaryCard[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(false);
  const [profileBusyAction, setProfileBusyAction] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [legacyData, setLegacyData] = useState<LegacyLocalSummary | null>(null);
  const [legacyDismissed, setLegacyDismissed] = useState(false);

  const [activeProfileSlot, setActiveProfileSlot] = useState<ProfileSlot | null>(null);
  const [lastUsedProfileSlot, setLastUsedProfileSlot] = useState<ProfileSlot | null>(null);
  const [restoringSession, setRestoringSession] = useState(false);
  const autoRestoreAttemptedUidRef = useRef<string | null>(null);
  const [activeProfileMeta, setActiveProfileMeta] = useState<{
    displayName: string;
    avatarId: string;
    migrationApplied: boolean;
  } | null>(null);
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

  // Subscribe to centralized connectivity monitor, sync engine, and browser network events
  useEffect(() => {
    const unsubConn = connectivityMonitor.subscribe((snap) => {
      setConnectivitySnap(snap);
      if (snap.state === 'connected') {
        setStartupPassed(true);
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
        void syncEngine.setActiveContext(user.uid, activeProfileSlotRef.current);
      } else {
        const prevUid = firebaseUserRef.current?.uid;
        syncEngine.handleUserSignedOut(prevUid);
        autoRestoreAttemptedUidRef.current = null;
        setFirebaseUser(null);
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
          legacyDismissed ? Promise.resolve(null) : inspectLegacyLocalData(),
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
              const bundle = await loadProfileState(firebaseUser.uid, restorable);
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
  }, [firebaseUser, legacyDismissed]);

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
      lastQueuedStateRef.current = effectiveState;
      setActiveProfileMeta({
        displayName: bundle.displayName,
        avatarId: bundle.avatarId,
        migrationApplied: bundle.migrationApplied,
      });
      setState(effectiveState);

      const shouldRestoreNav =
        restoredNav && restoredNav.activeProfileSlot === bundle.slot;
      const nextChapterId =
        shouldRestoreNav && restoredNav.activeChapterId
          ? restoredNav.activeChapterId
          : effectiveState.lastBibleChapterId || 'jhn-4';
      const nextJumpVerse =
        shouldRestoreNav && restoredNav.bibleJumpVerse
          ? restoredNav.bibleJumpVerse
          : effectiveState.lastBibleVerse;
      const nextTab = shouldRestoreNav ? restoredNav.activeTab : 'inicio';
      const nextModule = shouldRestoreNav ? restoredNav.activeModule : 'hub';
      const nextQuizView = shouldRestoreNav ? restoredNav.quizSubView : 'hub';
      const nextQuizCategory = shouldRestoreNav ? restoredNav.quizCategoryPreset : 'Todas';

      setActiveChapterId(nextChapterId);
      setBibleJumpVerse(nextJumpVerse);
      setNavStack([]);
      setActiveTab(nextTab);
      setActiveModule(nextModule);
      setQuizSubView(nextQuizView);
      setQuizCategoryPreset(nextQuizCategory);
      setCloudSyncError(null);
      setLastUsedProfileSlot(bundle.slot);
      setActiveProfileSlot(bundle.slot);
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
      });
      await syncEngine.setActiveContext(user.uid, bundle.slot, bundle.revisions.profile);

      if (!effectiveState.tutorialSeen && !shouldRestoreNav) {
        setShowTutorial(true);
      }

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
        const bundle = await loadProfileState(firebaseUser.uid, slot);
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
    async (slot: ProfileSlot, displayName: string, avatarId: string) => {
      if (!firebaseUser) return;
      setProfileError(null);
      setProfileBusyAction('Atualizando perfil na nuvem...');
      try {
        await updateProfileIdentity({ uid: firebaseUser.uid, slot, displayName, avatarId });
        const refreshed = await listUserProfiles(firebaseUser.uid);
        setProfiles(refreshed);
      } catch (err: unknown) {
        setProfileError(
          err instanceof Error ? err.message : 'Não foi possível atualizar o perfil.'
        );
      } finally {
        setProfileBusyAction(null);
      }
    },
    [firebaseUser]
  );

  const handleDeleteProfile = useCallback(
    async (slot: ProfileSlot) => {
      if (!firebaseUser) return;
      setProfileError(null);
      setProfileBusyAction('Excluindo perfil e dados associados na nuvem...');
      try {
        await deleteProfileCascade(firebaseUser.uid, slot);
        await encryptedSyncQueue.purgeProfileQueue(firebaseUser.uid, slot);
        clearActiveQuizSession(`${firebaseUser.uid}:${slot}`);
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
      clearNavigationSession(uid, false);
      clearAllAccountQuizSessions(uid);
      syncEngine.handleUserSignedOut(uid);
      setFirebaseUser(null);
      setProfiles([]);
      setActiveProfileSlot(null);
      setLastUsedProfileSlot(null);
      setActiveProfileMeta(null);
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
    setActiveProfileSlot(null);
    setLastUsedProfileSlot(null);
    setActiveProfileMeta(null);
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
    const inLesson = activeTab === 'aprender' && activeModule === 'escola' && Boolean(schoolUnitPreset);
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

  const readChapterTestaments = useMemo(() => getChapterTestamentMap(), []);
  const smartNotifications = useMemo(() => buildSmartNotifications(state), [state]);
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

  // Periodic gentle smart reminder with configurable interval & quiet study respect
  useEffect(() => {
    if (!activeProfileSlot) return;
    const intervalMins = state.preferences.reminderIntervalMinutes ?? 20;
    if (!(state.preferences.periodicReminders ?? true) || intervalMins === 0) {
      setReminderNudge(null);
      return;
    }
    const timer = window.setInterval(() => {
      if (isFocusStudyingRef.current) return;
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
  ]);

  // Persist navigation context whenever user navigates inside an active profile
  useEffect(() => {
    if (!firebaseUser || !activeProfileSlot) return;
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

  // Debounced safe encrypted queue + Cloud Firestore sync
  useEffect(() => {
    if (!firebaseUser || !activeProfileSlot || !activeProfileMeta || !lastQueuedStateRef.current) {
      return;
    }
    const dirty = detectDirtyScopes(lastQueuedStateRef.current, state);
    if (!dirty.profile && dirty.buckets.length === 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      void flushCloudSync(state);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [state, firebaseUser, activeProfileSlot, activeProfileMeta, flushCloudSync]);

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

        const finalXp = next.xp + bonusXp;
        const today = getTodayDateStr();
        const prevHistory = next.xpHistory ?? [{ date: today, xp: prev.xp, label: 'Início' }];
        let nextHistory = prevHistory;
        if (finalXp !== prev.xp) {
          const last = prevHistory[prevHistory.length - 1];
          const label = today.slice(5).split('-').reverse().join('/');
          if (last && last.date === today) {
            nextHistory = [...prevHistory.slice(0, -1), { date: today, xp: finalXp, label }];
          } else {
            nextHistory = [...prevHistory, { date: today, xp: finalXp, label }].slice(-14);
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
                title: `${rankNow.badgeLabel} · ${rankNow.fullTitle}`,
                subtitle:
                  rankNow.unmetNextRankGates.length === 0
                    ? 'Você superou XP e metas reais de domínio para subir!'
                    : `Próxima meta: ${rankNow.unmetNextRankGates[0].label}`,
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

        return {
          ...next,
          profile,
          xp: finalXp,
          xpHistory: nextHistory,
          rankHistory: nextRankHistory,
          unlockedAchievementIds,
          pendingRewards: nextPendingRewards,
        };
      });
    },
    [readChapterTestaments, enqueueToastBatch]
  );

  const bumpMinutes = (prev: TeolearnState, minutes: number) => {
    const today = getTodayDateStr();
    const prevDates = prev.activeStudyDates ?? [];
    const activeStudyDates = prevDates.includes(today) ? prevDates : [...prevDates, today].slice(-365);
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
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toISOString().slice(0, 10);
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

  const handleNavigateTab = (tab: MainTab) => {
    if (tab !== activeTab) playSoundCue('tap', soundRef.current);
    setNavStack([]);
    setSchoolUnitPreset(undefined);
    setSchoolStepPreset(undefined);
    setCharTargetId(null);
    setActiveTab(tab);
    if (tab === 'aprender') {
      setActiveModule('hub');
    }
    if (tab === 'desafios') {
      setQuizSubView('hub');
      setQuizCategoryPreset('Todas');
      setFixationPreset(null);
      setReviewQuestionIdPreset(null);
      setQuizResetKey((k) => k + 1);
    }
  };

  const handleOpenModule = (mod: ModuleId, targetId?: string) => {
    playSoundCue('tap', soundRef.current);
    if (mod === 'biblia') {
      if (activeTab !== 'biblia') pushNavOrigin();
      if (targetId) setActiveChapterId(targetId);
      setActiveTab('biblia');
      return;
    }
    if (mod === 'quizzes') {
      if (activeTab !== 'desafios') pushNavOrigin();
      setActiveTab('desafios');
      setQuizSubView(targetId === 'review' ? 'review' : 'hub');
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
    if (mod === 'escola' && targetId) {
      setSchoolUnitPreset(targetId);
      setSchoolStepPreset(undefined);
    }
    if (mod === 'personagens') {
      setCharTargetId(targetId ?? null);
    }
  };

  const handleOpenBibleChapter = (chapterId: string, verseNumber?: number) => {
    if (activeTab !== 'biblia') {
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
      module: 'escola',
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
    mutateState((prev, addReward) => {
      const doneDays = prev.proverbsCompletedDays ?? [];
      const doneDates = prev.proverbsCompletedDates ?? [];
      const alreadyDone = doneDays.includes(day);
      const xpGain = alreadyDone ? 0 : 8;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      const prevDaily = prev.dailyReadingDone?.[today] ?? [];
      const dailyKey = `proverb-${chapterId}`;
      const nextDaily = prevDaily.includes(dailyKey) ? prevDaily : [...prevDaily, dailyKey];

      if (!alreadyDone) {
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

      return {
        ...prev,
        xp: newXp,
        ...bumpMinutes(prev, 4),
        readChapterIds: prev.readChapterIds.includes(chapterId)
          ? prev.readChapterIds
          : [...prev.readChapterIds, chapterId],
        proverbsCompletedDays: alreadyDone ? doneDays : [...doneDays, day],
        proverbsCompletedDates: doneDates.includes(today) ? doneDates : [...doneDates, today],
        dailyReadingDone: {
          ...(prev.dailyReadingDone ?? {}),
          [today]: nextDaily,
        },
      };
    });
  };

  const handleMarkPrayerPrayed = (prayer: PrayerEntry) => {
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
      return {
        ...prev,
        ...bumpMinutes(prev, 3),
        xp: newXp,
        prayedPrayerIds: already ? current : [...current, prayer.id],
      };
    });
  };

  const handleMarkDailyPsalmPrayed = (psalmNumber: number, chapterId: string) => {
    const today = getTodayDateStr();
    mutateState((prev, addReward) => {
      const plan = getDailyReadingPlan(prev, today);
      const ntItem = plan.items.find((i) => i.kind === 'nt');
      const dates = prev.dailyPsalmPrayedDates ?? [];
      const already = dates.includes(today);
      const xpGain = already ? 0 : 8;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
      const prevDaily = prev.dailyReadingDone?.[today] ?? [];
      const dailyKey = `psalm-${chapterId}`;
      const nextDaily = prevDaily.includes(dailyKey) ? prevDaily : [...prevDaily, dailyKey];
      const existingPin = prev.dailyAssignedChapters?.[today];

      if (!already) {
        addReward({
          id: `psalm-pray-${today}-${Date.now()}`,
          kind: 'prayer',
          title: `Oração do Salmo ${psalmNumber} concluída!`,
          subtitle: 'Você orou a Palavra no dever espiritual de hoje.',
          praise: 'Que a paz de Deus guarde seu coração! Em nome de Jesus, amém.',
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
        ...bumpMinutes(prev, 3),
        xp: newXp,
        dailyPsalmPrayedDates: already ? dates : [...dates, today],
        dailyAssignedChapters: {
          ...(prev.dailyAssignedChapters ?? {}),
          [today]: {
            ntChapterId: existingPin?.ntChapterId ?? ntItem?.chapterId ?? 'mat-1',
            psalmNum: existingPin?.psalmNum ?? psalmNumber,
          },
        },
        dailyReadingDone: {
          ...(prev.dailyReadingDone ?? {}),
          [today]: nextDaily,
        },
      };
    });
  };

  const handleMarkVersesVisited = useCallback((chapterId: string, verseNumbers: number[]) => {
    if (!chapterId || verseNumbers.length === 0) return;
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
      pushNavOrigin();
    }
    setAtlasTargetPlaceId(placeId ?? null);
    setActiveTab('aprender');
    setActiveModule('atlas');
  };

  const handleOpenCharacter = (charId: string) => {
    if (activeTab !== 'aprender' || activeModule !== 'personagens') {
      pushNavOrigin();
    }
    setCharTargetId(charId);
    setActiveTab('aprender');
    setActiveModule('personagens');
  };

  const handleOpenOriginalLanguage = () => {
    if (activeTab !== 'aprender' || activeModule !== 'idiomas') {
      pushNavOrigin();
    }
    setActiveTab('aprender');
    setActiveModule('idiomas');
  };

  const handleVisitAtlasPlace = (placeId: string) => {
    mutateState((prev) => {
      const current = prev.atlasVisitedPlaceIds ?? [];
      if (current.includes(placeId)) return prev;
      playSoundCue('sparkle', soundRef.current);
      return {
        ...prev,
        xp: prev.xp + 4,
        atlasVisitedPlaceIds: [...current, placeId],
      };
    }, true);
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
      return {
        ...prev,
        xp: newXp,
        rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
        preachingQuizzesCompleted:
          domain === 'pregacao' && canClaim ? (prev.preachingQuizzesCompleted ?? 0) + 1 : prev.preachingQuizzesCompleted,
        oratoryQuizzesCompleted:
          domain === 'oratoria' && canClaim ? (prev.oratoryQuizzesCompleted ?? 0) + 1 : prev.oratoryQuizzesCompleted,
        giftsQuizzesCompleted:
          domain === 'dons' && canClaim ? (prev.giftsQuizzesCompleted ?? 0) + 1 : prev.giftsQuizzesCompleted,
      };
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
      };
    });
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
    mutateState((prev, addReward) => {
      const current = prev.masteredTermIds ?? [];
      if (current.includes(term)) return prev;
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
      return {
        ...prev,
        ...bumpMinutes(prev, 1),
        xp: newXp,
        masteredTermIds: [...current, term],
      };
    });
  };

  const handleMarkCharacterStudied = (character: BiblicalCharacter) => {
    mutateState((prev, addReward) => {
      const current = prev.studiedCharacterIds ?? [];
      if (current.includes(character.id)) return prev;
      const xpGain = 8;
      const newXp = prev.xp + xpGain;
      const lvl = evaluateRankProgress({ ...prev, xp: newXp });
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
      return {
        ...prev,
        ...bumpMinutes(prev, 3),
        xp: newXp,
        studiedCharacterIds: [...current, character.id],
      };
    });
  };

  const handleMarkBookStudied = (book: BookStudyInfo) => {
    mutateState((prev, addReward) => {
      const current = prev.studiedBookIds ?? [];
      if (current.includes(book.id)) return prev;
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
      return {
        ...prev,
        ...bumpMinutes(prev, 3),
        xp: newXp,
        studiedBookIds: [...current, book.id],
      };
    });
  };

  const handleExplorePerspective = (item: MessagePerspective) => {
    mutateState((prev, addReward) => {
      const current = prev.exploredPerspectiveIds ?? [];
      if (current.includes(item.id)) return prev;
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

  const handleOpenNotification = (n: SmartNotification) => {
    handleMarkNotificationRead(n.id);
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



  const handleCloseTutorial = () => {
    setShowTutorial(false);
    mutateState((prev) => ({ ...prev, tutorialSeen: true }), true);
  };

  const handleToggleTheme = () => {
    mutateState(
      (prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
        },
      }),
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

      const allowXp = canAwardQuestionXp(prev, question.id, attempt.outcome, attempt.source, nowIso);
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
      return attempt.source === 'daily'
        ? { ...baseNext, ...applyDailyQuestionSync(baseNext, attempt.outcome, today) }
        : baseNext;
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

  // Dedicated ConnectionFailureScreen whenever internet or essential Firebase services are unreachable
  const showConnectionFailure =
    isFailureConnectivityState(connectivitySnap.state) ||
    (connectivitySnap.state === 'recovering' && !startupPassed) ||
    isSyncingAfterRecovery;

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

  if (!startupPassed || !authReady) {
    const splashPhase: ConnectivityPhase =
      connectivitySnap.state === 'initializing'
        ? connectivitySnap.isProbing
          ? 'checking'
          : 'initializing'
        : connectivitySnap.state === 'connected'
          ? 'connected'
          : 'retrying';

    return (
      <StartupSplash
        phase={splashPhase}
        failureReason={connectivitySnap.failureReason ?? undefined}
        firebaseError={null}
        retryCount={connectivitySnap.attemptCount}
        onRetry={handleManualConnectivityRetry}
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
          <img
            src="/icon.svg"
            alt="Tevok"
            className="w-12 h-12 rounded-2xl border border-amber-400/35 bg-[#12233B] object-contain"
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
          onUpdateProfileIdentity={handleUpdateProfileIdentity}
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

  return (
    <EntityNavigationProvider
      enableEntities={state.preferences.entityPopovers ?? true}
      enableOriginalWords={state.preferences.originalWordPopovers ?? true}
      onOpenBibleChapter={(cid) => handleOpenBibleChapter(cid)}
      onOpenAtlasPlace={(pid) => handleOpenAtlasPlace(pid)}
      onOpenCharacter={handleOpenCharacter}
      onOpenOriginalLanguage={handleOpenOriginalLanguage}
    >
      <Layout
        state={state}
        activeTab={activeTab}
        activeModule={activeModule}
        notifications={smartNotifications}
        pwa={pwa}
        syncSnapshot={syncSnap}
        connectivityState={connectivitySnap.state}
        onManualSync={() => void flushCloudSync(undefined, true)}
        backOriginLabel={latestOrigin?.label ?? null}
        onGoBackOrigin={handleGoBackOrigin}
        pendingRewardsCount={(state.pendingRewards ?? []).length}
        onOpenPendingRewards={handleOpenPendingRewards}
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
        <div key={`${activeTab}-${activeModule}`} className="animate-teolearn-fade">
        {activeTab === 'inicio' && (
          <Dashboard
            state={state}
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
          />
        )}

      {activeTab === 'biblia' && (
        <BibleModule
          state={state}
          activeChapterId={activeChapterId}
          initialVerse={bibleJumpVerse}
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
          onMarkChapterRead={(chapterId) =>
            mutateState((prev, addReward) => {
              const today = getTodayDateStr();
              const sync = applyChapterReadSync(prev, chapterId, today);
              if (!sync.didUpdateAny) {
                return prev;
              }

              const xpGain = sync.alreadyRead ? 0 : 10;
              const newXp = prev.xp + xpGain;
              const nextState: TeolearnState = {
                ...prev,
                ...(sync.alreadyRead ? {} : bumpMinutes(prev, 5)),
                xp: newXp,
                readChapterIds: sync.readChapterIds,
                dailyAssignedChapters: sync.dailyAssignedChapters,
                dailyReadingDone: sync.dailyReadingDone,
                proverbsCompletedDays: sync.proverbsCompletedDays,
                proverbsCompletedDates: sync.proverbsCompletedDates,
              };

              if (!sync.alreadyRead) {
                const { book, chapter } = parseChapterId(chapterId);
                const lvl = evaluateRankProgress(nextState);
                addReward({
                  id: `chap-${chapterId}-${Date.now()}`,
                  kind: 'chapter',
                  title: `${book.name} ${chapter} lido`,
                  subtitle: chapterId.startsWith('pro-')
                    ? 'Também registrado no seu progresso de Provérbios.'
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

              return nextState;
            })
          }
          onToggleFavorite={(chapterId, verseNumber, reference, text) =>
            mutateState((prev) => {
              const key = `${chapterId}:${verseNumber}`;
              const exists = prev.favorites.some((f) => f.key === key);
              playSoundCue('bookmark', soundRef.current);
              return {
                ...prev,
                favorites: exists
                  ? prev.favorites.filter((f) => f.key !== key)
                  : [{ key, chapterId, verseNumber, reference, text, createdAt: new Date().toISOString() }, ...prev.favorites],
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
        <SchoolHub onOpenModule={handleOpenModule} onNavigateTab={handleNavigateTab} />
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

      {activeTab === 'aprender' && activeModule === 'escola' && (
        <BibleSchoolModule
          state={state}
          initialUnitId={schoolUnitPreset}
          initialStepIdx={schoolStepPreset}
          onBack={() => {
            setSchoolUnitPreset(undefined);
            setSchoolStepPreset(undefined);
            setActiveModule('hub');
          }}
          onCloseLessonPreset={() => {
            setSchoolUnitPreset(undefined);
            setSchoolStepPreset(undefined);
          }}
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
              return {
                ...prev,
                ...bumpMinutes(prev, unit?.durationMin ?? 10),
                xp: newXp,
                completedUnitIds: [...prev.completedUnitIds, unitId],
                reviews: unit ? scheduleUnitReview(prev.reviews, unit, nowIso) : prev.reviews,
              };
            })
          }
          onCompleteNTLesson={(lesson: NTLesson, outcome: AnswerOutcome) => {
            const actionKey = `nt-${lesson.id}`;
            mutateState((prev, addReward) => {
              const alreadyDone = prev.completedUnitIds.includes(lesson.id);
              const canClaim = !alreadyDone && outcome === 'correct' && canClaimActionXp(prev, actionKey);
              const xpGain = canClaim ? 15 : 0;
              const newXp = prev.xp + xpGain;
              const lvl = evaluateRankProgress({ ...prev, xp: newXp });
              if (canClaim) {
                addReward({
                  id: `nt-${lesson.id}-${Date.now()}`,
                  kind: 'lesson',
                  title: `${lesson.bookName} — ${lesson.title}`,
                  subtitle: `Mais um livro do Novo Testamento concluído (${lesson.keyRef}).`,
                  praise: 'Parabéns! Você evoluiu em mais uma lição do Novo Testamento.',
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
              return {
                ...prev,
                ...bumpMinutes(prev, canClaim ? lesson.estimatedMicroMin : 0),
                xp: newXp,
                completedUnitIds:
                  alreadyDone || outcome !== 'correct'
                    ? prev.completedUnitIds
                    : [...prev.completedUnitIds, lesson.id],
                rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
                attempts: [nextAttempt, ...prev.attempts],
                reviews: nextReviews,
              };
            });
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
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenAtlasPlace={handleOpenAtlasPlace}
          onOpenPerspectives={() => handleOpenModule('teologia')}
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
          onOpenBibleChapter={handleOpenBibleChapter}
        />
      )}

      {activeTab === 'aprender' && (activeModule === 'trilha' || activeModule === 'gamificacao') && (
        <AdaptiveModule
          mode={activeModule}
          state={state}
          onBack={() => setActiveModule('hub')}
          onOpenConquistas={() => setActiveModule('conquistas')}
          onNavigateTarget={(target) => {
            pushNavOrigin();
            if (target.moduleId) {
              handleOpenModule(target.moduleId);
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
        <AchievementsModule state={state} onBack={() => setActiveModule('hub')} />
      )}

      {activeTab === 'aprender' && activeModule === 'livros' && (
        <BooksModule
          studiedBookIds={state.studiedBookIds ?? []}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onBack={() => setActiveModule('hub')}
          onMarkStudied={handleMarkBookStudied}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenAtlasPlace={handleOpenAtlasPlace}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'proverbios' && (
        <ProverbsModule
          translation={state.preferences.defaultTranslation}
          completedDays={state.proverbsCompletedDays ?? []}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onBack={() => setActiveModule('hub')}
          onCompleteProverbDay={handleCompleteProverbDay}
          onOpenBibleChapter={handleOpenBibleChapter}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'oracao' && (
        <PrayersModule
          state={state}
          onBack={() => setActiveModule('hub')}
          onMarkPrayerPrayed={handleMarkPrayerPrayed}
          onMarkDailyPsalmPrayed={handleMarkDailyPsalmPrayed}
          onOpenBibleChapter={handleOpenBibleChapter}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'laboratorio' && (
        <BibleLabModule
          state={state}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onOpenBibleChapter={handleOpenBibleChapter}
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
              return {
                ...prev,
                ...bumpMinutes(prev, canClaim ? 5 : 0),
                xp: newXp,
                savedDiscoveries: nextDiscoveries,
                rewardedActionIds: canClaim ? [...(prev.rewardedActionIds ?? []), actionKey] : prev.rewardedActionIds,
              };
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
          onBack={() => setActiveModule('hub')}
          initialPlaceId={atlasTargetPlaceId}
          visitedPlaceIds={state.atlasVisitedPlaceIds ?? []}
          translation={state.preferences.defaultTranslation}
          scripturePopovers={state.preferences.scripturePopovers}
          onVisitPlace={handleVisitAtlasPlace}
          onOpenBibleChapter={handleOpenBibleChapter}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'mundo' && (
        <WorldModule
          onBack={() => setActiveModule('hub')}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onOpenBibleChapter={handleOpenBibleChapter}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'idiomas' && (
        <LanguagesModule
          onBack={() => setActiveModule('hub')}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onOpenBibleChapter={handleOpenBibleChapter}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'teologia' && (
        <TheologyModule
          onBack={() => setActiveModule('hub')}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onOpenBibleChapter={handleOpenBibleChapter}
          onOpenAtlasPlace={handleOpenAtlasPlace}
          exploredPerspectiveIds={state.exploredPerspectiveIds ?? []}
          onExplorePerspective={handleExplorePerspective}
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
          onOpenTutorial={() => setShowTutorial(true)}
          onSwitchProfile={() => void handleSwitchProfile()}
          onSignOut={() => void handleSignOut()}
          onOpenLegal={handleOpenLegal}
          onOpenCookieSettings={handleOpenCookieSettings}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'dons' && (
        <GiftsModule
          state={state}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onOpenBibleChapter={handleOpenBibleChapter}
          onBack={() => setActiveModule('hub')}
          onSaveGiftAnswer={(id, value) =>
            mutateState((prev) => ({
              ...prev,
              giftAssessmentAnswers: { ...prev.giftAssessmentAnswers, [id]: value },
            }), true)
          }
          onRecordAttempt={handleRecordAttempt}
          onCompleteGiftsQuiz={(c, t) => handleCompleteDomainQuiz('dons', c, t)}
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
        />
      )}

      {activeTab === 'aprender' && activeModule === 'termos' && (
        <TermsModule
          state={state}
          onBack={() => setActiveModule('hub')}
          onMasterTerm={handleMasterTerm}
          onOpenBibleChapter={handleOpenBibleChapter}
        />
      )}

      {activeTab === 'aprender' && activeModule === 'bibliomancy' && (
        <BibliomancyModule
          translation={state.preferences.defaultTranslation}
          savedIds={state.bibliomancySavedIds ?? []}
          appliedIds={state.bibliomancyAppliedIds ?? []}
          soundEffects={state.preferences.soundEffects}
          onToggleSave={(entryId) =>
            mutateState((prev) => {
              const list = prev.bibliomancySavedIds ?? [];
              const exists = list.includes(entryId);
              playSoundCue('bookmark', soundRef.current);
              return {
                ...prev,
                bibliomancySavedIds: exists
                  ? list.filter((id) => id !== entryId)
                  : [entryId, ...list],
              };
            }, true)
          }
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
        />
      )}

      {activeTab === 'perfil' && (
        <ProfileModule
          state={state}
          onOpenConquistas={() => handleOpenModule('conquistas')}
          onOpenRanks={() => handleOpenModule('gamificacao')}
          onOpenBibleChapter={handleOpenBibleChapter}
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

      <RewardModal
        notification={rewardToast}
        onDismiss={dismissToast}
        onOpenRewards={() => handleOpenModule('conquistas')}
      />

      <AppTutorialModal
        open={showTutorial}
        onClose={handleCloseTutorial}
        onNavigateTab={handleNavigateTab}
        onOpenModule={handleOpenModule}
      />

      {sharedLegalAndCookieUi}
    </Layout>
    </EntityNavigationProvider>
  );
}
