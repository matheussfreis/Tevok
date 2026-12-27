export type MinistryCategory =
  | 'Novo Convertido'
  | 'Discípulo'
  | 'Obreiro'
  | 'Diácono'
  | 'Missionário'
  | 'Evangelista'
  | 'Presbítero'
  | 'Mestre';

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
    | 'study';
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
  | 'milestone';

export interface LearningTimelineEvent {
  id: string;
  kind: LearningEventKind;
  title: string;
  origin: 'escola_at' | 'escola_nt' | 'biblia' | 'quiz' | 'revisao' | 'conquista' | 'rank' | 'sistema';
  refId: string;
  date: string;
  xp?: number;
}

