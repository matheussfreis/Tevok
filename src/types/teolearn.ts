import type {
  ChristianFormationProgress,
  FormationDiaryEntry,
  FormationPersonalGoal,
  FormationSelfReflectionRecord,
} from '../data/christianFormationTypes';
import type { GiftsProgressState } from '../data/giftsThemesTypes';
import type {
  ReligiousPreference,
  ReligiousPromptState,
} from '../data/religiousTraditionsData';
import type { ProfilePhotoMeta } from '../utils/profilePhoto';
import type { AppReviewPromptState } from '../utils/qualityFeedback';

export type {
  AppReviewPromptState,
  ChristianFormationProgress,
  FormationDiaryEntry,
  FormationPersonalGoal,
  FormationSelfReflectionRecord,
  GiftsProgressState,
  ProfilePhotoMeta,
  ReligiousPreference,
  ReligiousPromptState,
};

export type MinistryCategory =
  | 'Ferro'
  | 'Bronze'
  | 'Prata'
  | 'Ouro'
  | 'Platina'
  | 'Diamante'
  | 'Líder'
  | 'Mestre';

export type LegacyMinistryCategory =
  | 'Novo Convertido'
  | 'Discípulo'
  | 'Obreiro'
  | 'Diácono'
  | 'Missionário'
  | 'Evangelista'
  | 'Presbítero'
  | 'Mestre';

export type RankDivisionNumber = 5 | 4 | 3 | 2 | 1;
export type RankDivisionRoman = 'V' | 'IV' | 'III' | 'II' | 'I';

export interface RankMigrationNotice {
  status: 'pending' | 'seen';
  migratedAtIso: string;
  newRankTitle: string;
  previousRankTitle?: string;
  dismissedAtIso?: string;
}

export type AcademicDepth = 'Essencial' | 'Contextual' | 'Analítico' | 'Acadêmico';

export type AnswerOutcome = 'correct' | 'wrong' | 'idk';

export type Difficulty = 'Fácil' | 'Intermediário' | 'Avançado' | 'Especialista';

export type MainTab = 'inicio' | 'biblia' | 'aprender' | 'desafios' | 'perfil';

export type ModuleId =
  | 'hub'
  | 'biblia'
  | 'escola'
  | 'escola_at'
  | 'escola_nt'
  | 'quizzes'
  | 'revisao'
  | 'pregador'
  | 'oratoria'
  | 'trilha'
  | 'gamificacao'
  | 'laboratorio'
  | 'atlas'
  | 'mundo'
  | 'idiomas'
  | 'teologia'
  | 'dons'
  | 'personagens'
  | 'termos'
  | 'livros'
  | 'proverbios'
  | 'oracao'
  | 'conquistas'
  | 'bibliomancy'
  | 'formacao_crista'
  | 'colecionaveis'
  | 'configuracoes'
  | 'admin';

export type CompetencyKey =
  | 'compreensao'
  | 'retencao'
  | 'interpretacao'
  | 'aplicacao'
  | 'comunicacao';

export type TranslationId =
  | 'nvi'
  | 'arc'
  | 'ara'
  | 'acf'
  | 'naa'
  | 'ntlh'
  | 'nvt'
  | 'a21'
  | 'aa'
  | 'kja'
  | 'bkj'
  | 'nbv'
  | 'ol'
  | 'nvi2011'
  | 'rc69'
  | 'tb'
  | 'vfl'
  | 'bpt09'
  | 'avm'
  | 'matos'
  | 'pastoral';

export type ReadingViewMode = 'carrossel' | 'versiculos' | 'paragrafo' | 'comparar' | 'estudo';
export type VersesPerSlide = 1 | 2 | 3 | 5 | 0; // 0 = capítulo inteiro
export type DensityMode = 'compacta' | 'equilibrada' | 'ampla';
export type PaperTone = 'padrao' | 'sepia';
export type LessonPaceMode = 'auto' | 'micro' | 'completa';
export type FontFamilyMode = 'editorial' | 'sans' | 'serif_classica' | 'mono';
export type LineHeightMode = 'compacta' | 'normal' | 'ampla';

export interface RetentionProfile {
  speed: 'alta' | 'equilibrada' | 'reforco';
  rate: number; // 0..100
  lessonMode: 'micro' | 'completa';
  label: string;
  reason: string;
}

export type SelfKnowledgeLevel = 'nenhum' | 'baixo' | 'moderado' | 'avancado';
export type ReadingDuration = 'nunca_li' | 'menos_6m' | '6m_a_2a' | '2a_a_5a' | 'mais_5a';
export type TestamentStrength = 'nenhum' | 'NT' | 'AT' | 'equilibrado';

export type MasteryFocus =
  | 'evangelhos'
  | 'novo_testamento'
  | 'antigo_testamento'
  | 'interpretacao'
  | 'doutrina'
  | 'pregacao_dons';

export interface AlgorithmRankInfo {
  rank: number;
  title: string;
  badgeLabel: string;
  minScore: number;
  nextScore: number;
  progressPercent: number;
  explanation: string;
  suggestedDepth: AcademicDepth;
}

export interface BibleVerse {
  number: number;
  text: string;
  crossRefs?: string[];
}

export interface BibleChapter {
  id: string;
  bookId: string;
  bookName: string;
  testament: 'AT' | 'NT';
  chapter: number;
  title: string;
  summary: string;
  verses: BibleVerse[];
  hasSchoolStudy?: boolean;
  hasLabStudy?: boolean;
  hasSermonSample?: boolean;
}

export interface BibleBookMeta {
  id: string;
  index: number; // 0..65 matching standard canon & thiagobodruk/bible JSON array
  name: string;
  abbrev: string;
  jsonAbbrev: string;
  testament: 'AT' | 'NT';
  group: string;
  chaptersCount: number;
}

export interface BibleNote {
  id: string;
  chapterId: string;
  reference: string;
  verseNumber: number;
  text: string;
  theme?: string;
  createdAt: string;
}

export interface BibleHighlight {
  key: string; // chapterId:verseNumber
  color: 'gold' | 'navy' | 'emerald' | 'rose';
}

export interface BibleBookmark {
  id: string;
  chapterId: string;
  verseNumber: number;
  reference: string;
  excerpt: string;
  label?: string;
  color: 'gold' | 'navy' | 'emerald' | 'rose';
  createdAt: string;
}

export interface StudyDepthContent {
  intro: string;
  historicalContext: string;
  literaryContext: string;
  verseExplanation: Array<{ range: string; text: string }>;
  theologicalDeepening: string;
}

export interface BibleSchoolUnit {
  id: string;
  chapterId: string;
  bookName: string;
  testament: 'AT' | 'NT';
  reference: string;
  title: string;
  durationMin: number;
  category: string;
  difficulty: Difficulty;
  characters: Array<{ name: string; role: string }>;
  mainThemes: string[];
  crossReferences: Array<{ ref: string; reason: string }>;
  teachings: string[];
  practicalApplications: string[];
  comprehensionQuestions: Array<{ question: string; guideAnswer: string }>;
  quizIds: string[];
  depths: Record<AcademicDepth, StudyDepthContent>;
  prerequisites?: string[];
  competencies: CompetencyKey[];
}

export type QuizFormat =
  | 'multiple_choice'
  | 'true_false'
  | 'complete'
  | 'who_am_i'
  | 'identify_book'
  | 'find_error'
  | 'interpret'
  | 'order';

export interface QuizQuestion {
  id: string;
  category: string;
  testament?: 'AT' | 'NT' | 'GERAL';
  format: QuizFormat;
  difficulty: Difficulty;
  prompt: string;
  contextPassage?: string;
  options: string[];
  correctIndex: number;
  reference: string;
  explanation: string;
  contextualization: string;
  extraNote?: string;
  relatedUnitId?: string;
  competency: CompetencyKey;
  isDiagnostic?: boolean;
}

export interface QuizAttempt {
  id: string;
  questionId: string;
  category: string;
  competency: CompetencyKey;
  outcome: AnswerOutcome;
  selectedIndex: number | null;
  timestamp: string;
  source: 'diagnostic' | 'quiz' | 'review' | 'daily' | 'fixation';
}

export interface SpacedReviewItem {
  id: string;
  itemType: 'question' | 'unit';
  refId: string;
  title: string;
  category: string;
  reason: 'wrong' | 'idk' | 'unit_completed';
  stageIndex: number; // maps to [0, 1, 3, 7, 14, 30] days
  dueAt: string;
  lastReviewedAt: string;
  consecutiveCorrect: number;
  mastered: boolean;
  everIdk?: boolean;
  learnedFromIdk?: boolean;
}

export interface SermonOutline {
  id: string;
  title: string;
  type:
    | 'Expositivo'
    | 'Temático'
    | 'Textual'
    | 'Biográfico'
    | 'Evangelístico'
    | 'Doutrinário'
    | 'Devocional';
  theme: string;
  baseText: string;
  objective: string;
  introduction: string;
  context: string;
  topics: Array<{ title: string; subtopics: string }>;
  crossRefs: string;
  illustrations: string;
  applications: string;
  conclusion: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface JournalEntry {
  id: string;
  title: string;
  reference?: string;
  kind: 'Dúvida' | 'Reflexão' | 'Descoberta' | 'Aplicação';
  content: string;
  createdAt: string;
}

export interface ClassSimulation {
  id: string;
  title: string;
  reference: string;
  objective: string;
  introduction: string;
  development: string;
  questions: string;
  conclusion: string;
  selfEvaluation: {
    clareza: number;
    estrutura: number;
    objetividade: number;
    fidelidade: number;
  };
  durationSeconds: number;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  age: number;
  experience: 'Iniciante' | 'Leitor ocasional' | 'Estudante regular' | 'Líder ou professor';
  selfKnowledge: SelfKnowledgeLevel;
  readingDuration: ReadingDuration;
  strongerTestament: TestamentStrength;
  masteryFocus: MasteryFocus[];
  activeTrackId: string;
  algorithmRankTitle: string;
  algorithmRankReason: string;
  goal: string;
  dailyMinutes: number;
  category: MinistryCategory;
  preferredDepth: AcademicDepth;
  joinedAt: string;
  onboardingComplete: boolean;
  diagnosticComplete: boolean;
  /** Per-section/module contextual intro flags synced inside profile map (rules allow <= 30 keys). */
  seenIntros?: Record<string, boolean>;
  /** Ranking participation privacy: 'visible' shows profile name/avatar; 'anonymous' hides them in public leaderboard. */
  rankingVisibility?: 'visible' | 'anonymous';
  /** When true, hides the current ranking position & medal badge on the user's own profile page. */
  hideRankingBadgeOnProfile?: boolean;
  /** Best (lowest numerical) global ranking position ever confirmed for this profile (1..100). Never downgraded. */
  bestRankingPosition?: number;
  /** Medal identifier matching the bestRankingPosition ever confirmed for this profile. */
  bestRankingMedalId?: string;
  /** Local civil calendar date (YYYY-MM-DD) recorded at profile creation in the device's timezone. Immutable once set. */
  createdLocalDate?: string;
  /** Private birth date in YYYY-MM-DD format used strictly for dynamic client-side age calculation. Never exposed publicly. */
  birthDate?: string;
  /** Compact profile photo metadata (Google photo URL or upload pointer + independent ranking visibility toggle). */
  photoMeta?: ProfilePhotoMeta;
  /** Version of the rank progression system this profile has been migrated to (2 = Ferro..Mestre 8x5). */
  rankMigrationVersion?: number;
  /** One-time persisted evolution notification shown only to confirmed migrated legacy users. */
  rankMigrationNotice?: RankMigrationNotice;
  /** Currently equipped cosmetic ornamental frame ID (validated against live eligibility at render). */
  equippedFrameId?: string | null;
  /** Last equipped permanent frame ID used as clean fallback if a dynamic ranking frame expires. */
  fallbackPermanentFrameId?: string | null;
}

export type AchievementRarity = 'Comum' | 'Rara' | 'Épica' | 'Lendária';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  xpReward: number;
  category?: string;
  rarity?: AchievementRarity;
  donorLevel?: number;
  iconKey?: string;
}

export interface RewardNotification {
  id: string;
  kind:
    | 'achievement'
    | 'rank_up'
    | 'fixation'
    | 'lesson'
    | 'mission'
    | 'chapter'
    | 'daily'
    | 'term'
    | 'character'
    | 'proverb'
    | 'prayer'
    | 'bibliomancy'
    | 'daily_reading'
    | 'study'
    | 'formation'
    | 'collectible';
  title: string;
  praise?: string;
  subtitle: string;
  xpBonus?: number;
  prevXp?: number;
  newXp?: number;
  rankTitle?: string;
  rankBadge?: string;
  nextRankTitle?: string;
  progressPercent?: number;
}

export type NotificationIntervalMinutes = 0 | 5 | 10 | 20 | 30 | 60;

export type NotificationGroupMode = 'grouped' | 'chronological';
export type NotificationFrequencyMode = 'equilibrada' | 'essencial' | 'silenciosa';
export type SmartNotificationGroupCategory =
  | 'formacao'
  | 'tarefas_diarias'
  | 'conquistas'
  | 'colecionaveis'
  | 'estudos'
  | 'revisao'
  | 'novidades';

export interface NotificationPreferences {
  enabled: boolean;
  frequency: NotificationFrequencyMode;
  groupMode: NotificationGroupMode;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // HH:MM
  quietHoursEnd: string;   // HH:MM
  categories: Record<SmartNotificationGroupCategory, boolean>;
}

export type StudentInterestId =
  | 'oracao_devocional'
  | 'biblia_fundamentos'
  | 'historia_biblica'
  | 'formacao_crista'
  | 'dons_ministerio'
  | 'teologia_apologetica';

export interface AppPreferences {
  theme: 'light' | 'dark';
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  defaultTranslation: TranslationId;
  readingViewMode: ReadingViewMode;
  density: DensityMode;
  paperTone: PaperTone;
  concentrationMode: boolean;
  glossaryPopovers: boolean;
  scripturePopovers: boolean;
  entityPopovers: boolean;
  originalWordPopovers: boolean;
  soundEffects: boolean;
  periodicReminders: boolean;
  reminderIntervalMinutes: NotificationIntervalMinutes;
  quietDuringReading: boolean;
  autoShowRewardModal: boolean;
  lessonPace: LessonPaceMode;
  fontFamily: FontFamilyMode;
  fontScale: number; // 0.9 .. 1.3
  lineHeight: LineHeightMode;
  versesPerSlide: VersesPerSlide;
  notificationSettings?: NotificationPreferences;
}

export interface TeolearnState {
  version: number;
  profile: UserProfile;
  preferences: AppPreferences;
  xp: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  minutesStudiedToday: number;
  completedUnitIds: string[];
  readChapterIds: string[];
  readingHistory: Array<{ chapterId: string; reference: string; visitedAt: string }>;
  favorites: Array<{ key: string; chapterId: string; verseNumber: number; reference: string; text: string; createdAt: string }>;
  highlights: BibleHighlight[];
  notes: BibleNote[];
  attempts: QuizAttempt[];
  reviews: SpacedReviewItem[];
  unlockedAchievementIds: string[];
  /** Per-achievement ISO date (YYYY-MM-DD) recorded at unlock time (v0.4.8+). */
  achievementUnlockDates?: Record<string, string>;
  completedMissionIds: string[];
  masteredTermIds: string[];
  studiedCharacterIds: string[];
  studiedBookIds: string[];
  exploredPerspectiveIds: string[];
  readNotificationIds: string[];
  interestedATGroups: string[];
  xpHistory: Array<{ date: string; xp: number; label: string }>;
  fixationTestsCompleted: number;
  sermons: SermonOutline[];
  journal: JournalEntry[];
  savedDiscoveries: Array<{ id: string; studyId: string; title: string; note: string; createdAt: string }>;
  classSimulations: ClassSimulation[];
  giftAssessmentAnswers: Record<string, number>;
  dailyQuestionDate?: string;
  dailyQuestionOutcome?: AnswerOutcome;
  truthMythAnswers: Record<string, 'verdade' | 'mito' | 'idk'>;
  atlasVisitedPlaceIds?: string[];
  oratoryDrillsCompleted?: number;
  preachingQuizzesCompleted?: number;
  oratoryQuizzesCompleted?: number;
  giftsQuizzesCompleted?: number;
  lastBibleChapterId?: string;
  lastBibleVerse?: number;
  bookmarks?: BibleBookmark[];
  dailyReadingDone?: Record<string, string[]>;
  dailyAssignedChapters?: Record<string, { ntChapterId: string; psalmNum: number }>;
  dailyAssignedQuestionIds?: Record<string, string>;
  chapterVisitedVerses?: Record<string, number[]>;
  proverbsCompletedDays?: number[];
  proverbsCompletedDates?: string[];
  dailyReadingStreak?: number;
  lastDailyReadingDate?: string;
  prayedPrayerIds?: string[];
  dailyPsalmPrayedDates?: string[];
  learnedIdkQuestionIds?: string[];
  pendingRewards?: RewardNotification[];
  bibliomancySavedIds?: string[];
  bibliomancyAppliedIds?: string[];
  savedItems?: SavedContentItem[];
  rewardedQuestionAt?: Record<string, string>;
  rewardedActionIds?: string[];
  tutorialSeen?: boolean;
  bestStreakDays?: number;
  activeStudyDates?: string[];
  rankHistory?: RankHistoryEntry[];
  /** Version of the XP reward matrix applied to future events (never retroactively wipes XP). */
  xpRuleVersion?: string;
  /** Compact, bounded (<= 120 items) per-profile learning milestone events. */
  learningEvents?: LearningTimelineEvent[];
  /** Customizable daily study goals (v0.4.6 / v0.4.8). */
  dailyGoalConfig?: DailyGoalConfig;
  /** Up to 4 unlocked achievement IDs chosen by the user for public profile, share card & ranking showcase. */
  featuredAchievementIds?: string[];
  /** Verified community/development recognitions granted via Admin recognition flow (never self-granted). */
  specialRecognitionIds?: string[];
  /** Collectible glossary term flashcard IDs unlocked while reading texts across Tevok. */
  collectedFlashcardIds?: string[];
  /** Saved/pinned glossary flashcard IDs for quick study review. */
  savedFlashcardIds?: string[];
  /** Bounded audit trail (<= 20 entries) of idempotent Quick Study XP/achievement reconciliations. */
  quickStudyReconciliations?: QuickStudyReconciliationRecord[];
  /** Formação Cristã structured progress (topics, journeys, practical challenges, personal goals). */
  christianFormationProgress?: ChristianFormationProgress;
  /** Strictly private personal evolution diary (stored in owner-only library bucket, never admin/public). */
  christianFormationDiary?: FormationDiaryEntry[];
  /** Per-day automatic module activity counters (date YYYY-MM-DD -> taskId -> count, bounded to last 30 days). */
  dailyActivityCounts?: Record<string, Record<string, number>>;
  /** Per-day customizable daily tasks compliance history (bounded to last 30 days). */
  dailyTaskHistory?: DailyTaskHistoryEntry[];
  /** Centralized collectibles & migrated flashcards state (v0.4.7). */
  collectiblesData?: CollectiblesUserState;
  /** Thematic & per-gift 7-step study progress for Dons Espirituais (v0.5.4). */
  giftsProgress?: GiftsProgressState;
  /** Sensitive LGPD optional religious preference (stored strictly in owner-only library bucket, never public/admin). */
  religiousPreference?: ReligiousPreference | null;
  /** Lifecycle state for the discreet existing-user religious tradition update invite (stored in owner-only library bucket). */
  religiousPromptState?: ReligiousPromptState;
  /** Permanent ornamental frame IDs unlocked across ranks, achievements and recognitions (progress bucket). */
  unlockedFrameIds?: string[];
  /** Non-intrusive general app rating prompt lifecycle state (owner-only library bucket). */
  appReviewPromptState?: AppReviewPromptState;
}

export interface DailyTaskModulePreference {
  enabled: boolean;
  target: number;
}

export interface DailyTaskHistoryEntry {
  date: string; // YYYY-MM-DD
  completedCount: number;
  totalCount: number;
  percent: number;
  completedTaskIds: string[];
}

export interface CollectibleRecentUnlock {
  id: string;
  unlockedAt: string;
  sourceModule: string;
}

export interface CollectiblesUserState {
  migrationVersion: number;
  unlockedIds: string[];
  savedIds: string[];
  reviewedIds: string[];
  recentUnlocks: CollectibleRecentUnlock[];
  migratedAtIso?: string;
  lastMigratedLegacyCount?: number;
}

export interface DailyGoalConfig {
  chaptersPerDay: number;
  studiesPerDay: number;
  quickStudiesPerDay: number;
  flashcardReviewsPerDay: number;
  quizzesPerDay: number;
  proverbsEnabled: boolean;
  psalmPrayerEnabled: boolean;
  autoRecommend: boolean;
  /** Extensible per-module customizable daily task preferences (v0.4.7). */
  moduleTasks?: Record<string, DailyTaskModulePreference>;
  /** User-selected study interests guiding adaptive recommendations (v0.4.8). */
  focusInterests?: StudentInterestId[];
  /** Whether the student explicitly personalized their daily routine. */
  personalizedByUser?: boolean;
  /** Toggle adaptive recommendations inside Daily Tasks & Study cards. */
  showRecommendations?: boolean;
  updatedAtIso?: string;
}

export interface QuickStudyReconciliationRecord {
  reconciledAt: string;
  studiesCredited: number;
  achievementsUnlocked: number;
  xpGranted: number;
}

export type SavedContentCategory =
  | 'oracao'
  | 'bibliomancy'
  | 'estudo'
  | 'personagem'
  | 'lugar'
  | 'termo'
  | 'biblia'
  | 'outro';

export interface SavedContentItem {
  id: string;
  category: SavedContentCategory;
  sourceId: string;
  title: string;
  subtitle?: string;
  excerpt?: string;
  reference?: string;
  moduleId: ModuleId;
  targetId?: string;
  chapterId?: string;
  verseNumber?: number;
  savedAt: string;
}

export interface RankHistoryEntry {
  rankTitle: string;
  badgeLabel: string;
  date: string;
  xp: number;
}

export type LearningEventKind =
  | 'first_lesson'
  | 'first_book'
  | 'lesson_completed'
  | 'book_completed'
  | 'quiz_completed'
  | 'review_completed'
  | 'achievement_unlocked'
  | 'rank_up'
  | 'activity_started'
  | 'activity_resumed'
  | 'activity_paused'
  | 'collectible_unlocked'
  | 'daily_task_completed'
  | 'milestone';

export type LearningTimelineOrigin =
  | 'escola_at'
  | 'escola_nt'
  | 'estudos_rapidos'
  | 'estudo_essencial'
  | 'trilha_historia'
  | 'biblia'
  | 'quiz'
  | 'quizzes'
  | 'revisao'
  | 'conquista'
  | 'rank'
  | 'formacao_crista'
  | 'jornadas'
  | 'colecionaveis'
  | 'flashcards'
  | 'termos'
  | 'personagens'
  | 'livros'
  | 'mundo'
  | 'atlas'
  | 'laboratorio'
  | 'idiomas'
  | 'teologia'
  | 'dons'
  | 'pregador'
  | 'oratoria'
  | 'proverbios'
  | 'oracao'
  | 'bibliomancy'
  | 'tarefas_diarias'
  | 'sistema';

export type LearningEventStatus =
  | 'iniciado'
  | 'retomado'
  | 'em_andamento'
  | 'concluido'
  | 'interrompido'
  | 'recompensa'
  | 'colecionavel';

export interface LearningTimelineEvent {
  id: string;
  kind: LearningEventKind;
  title: string;
  origin: LearningTimelineOrigin;
  refId: string;
  date: string;
  xp?: number;
  status?: LearningEventStatus;
  meta?: {
    step?: number;
    totalSteps?: number;
    progressPercent?: number;
    originLabel?: string;
    journeyId?: string;
  };
}

