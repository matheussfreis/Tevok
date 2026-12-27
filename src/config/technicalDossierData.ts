import {
  APP_COPYRIGHT,
  APP_COPYRIGHT_FULL,
  APP_DEV_START_YEAR,
  APP_INSTITUTIONAL_DESCRIPTION,
  APP_NAME,
  APP_RELEASE_DATE,
  APP_STAGE,
  APP_VERSION,
  PREVIOUS_APP_VERSION,
  PWA_CACHE_SCHEMA_VERSION,
} from './appMeta';
import { OFFICIAL_RELEASE_HISTORY } from './versioning';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import { computeRetentionProfile, evaluateRankProgress, getLevelInfo } from '../engine/adaptiveEngine';
import { TeolearnState } from '../types/teolearn';
import { createDefaultPwaSnapshot, getSwStatusLabel, PwaRuntimeSnapshot } from '../utils/pwaManager';

export type ModuleCompletionStatus =
  | 'Implementado'
  | 'Parcialmente implementado'
  | 'Em desenvolvimento'
  | 'Planejado'
  | 'Pendente';

export interface DossierBullet {
  label: string;
  value: string;
}

export interface DossierSection {
  number: number;
  title: string;
  summary: string;
  bullets: DossierBullet[];
}

export interface ModuleStatusEntry {
  moduleName: string;
  status: ModuleCompletionStatus;
  notes: string;
}

export interface AuditLiveMetrics {
  appVersion: string;
  previousVersion: string;
  cacheSchemaVersion: string;
  userName: string;
  userAge: number;
  rankTitle: string;
  rankNumber: number;
  subLevel: string;
  xp: number;
  streakDays: number;
  completedLessonsCount: number;
  totalQuizzesAttempted: number;
  retentionRate: number;
  retentionLabel: string;
  defaultTranslationShort: string;
  defaultTranslationLabel: string;
  bookmarksCount: number;
  notesCount: number;
  achievementsUnlocked: number;
  dateGenerated: string;
  isOnline: boolean;
  isInstalledPwa: boolean;
  swStatusLabel: string;
  cachedTranslationsCount?: number;
}

export interface TechnicalDossierDocument {
  appName: string;
  appStage: string;
  appVersion: string;
  previousVersion: string;
  releaseDate: string;
  cacheSchemaVersion: string;
  devStartYear: number;
  copyright: string;
  copyrightFull: string;
  metrics: AuditLiveMetrics;
  sections: DossierSection[];
  moduleMatrix: ModuleStatusEntry[];
  recentHistory: typeof OFFICIAL_RELEASE_HISTORY;
  closingOpinion: string;
}

export interface DetailedModuleDossier {
  name: string;
  category: string;
  status: ModuleCompletionStatus;
  files: string;
  features: string;
  persistence: string;
  integrations: string;
  notes: string;
}

export interface DuplicationAuditEntry {
  area: string;
  files: string;
  diagnosis: string;
  recommendation: string;
  risk: 'Baixo' | 'Médio' | 'Alto';
}

export const REQUIRED_ENV_VAR_NAMES: readonly string[] = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_FIREBASE_DATABASE_ID',
  'VITE_FIREBASE_APPCHECK_SITE_KEY',
  'VITE_APP_ENV',
  'APP_URL',
];

export const DUPLICATION_AUDIT_ENTRIES: readonly DuplicationAuditEntry[] = [
  {
    area: 'Salvamento / Favoritos / Marcadores',
    files: 'savedItems.ts, storage.ts, ProfileModule.tsx, BibliomancyModule.tsx',
    diagnosis: 'Coexistem coleções legadas (favorites, bookmarks, bibliomancySavedIds, savedDiscoveries) e o índice unificado savedItems.',
    recommendation: 'Consolidar gradualmente sob um adaptador único preservando leitura retrocompatível.',
    risk: 'Médio',
  },
  {
    area: 'Busca e normalização sem acento',
    files: 'bibleLabData.ts, atlasUtils.ts, CharactersModule.tsx, TermsModule.tsx, TheologyModule.tsx',
    diagnosis: 'Funções equivalentes de remoção de acentos e filtro textual implementadas em vários arquivos.',
    recommendation: 'Extrair normalizeSearchText() compartilhado em src/utils/textSearch.ts.',
    risk: 'Baixo',
  },
  {
    area: 'Orquestração de XP e conclusão',
    files: 'src/utils/studyXp.ts, src/App.tsx',
    diagnosis: 'A regra anti-farming é centralizada, mas App.tsx concentra dezenas de handlers individuais.',
    recommendation: 'Extrair hook useStudyRewards() mantendo studyXp.ts como núcleo puro.',
    risk: 'Médio',
  },
  {
    area: 'Estruturas de modais e barras de filtro',
    files: 'AdminPanelModule.tsx, TheologyModule.tsx, OTStudyReaderModal.tsx, AchievementsModule.tsx',
    diagnosis: 'Cabeçalhos de modal e pílulas de filtro repetem classes e comportamentos de fechamento.',
    recommendation: 'Criar primitivos compartilhados ModalShell e FilterStrip.',
    risk: 'Baixo',
  },
  {
    area: 'Históricos temporais',
    files: 'readingHistory, activeStudyDates, xpHistory, rankHistory, attempts',
    diagnosis: 'Finalidades legítimas distintas, sem agregador unificado de linha do tempo.',
    recommendation: 'Manter armazenamentos separados e criar seletor de resumo temporal compartilhado.',
    risk: 'Baixo',
  },
  {
    area: 'Traduções bíblicas',
    files: 'src/engine/bibleLibrary.ts',
    diagnosis: 'Implementação única (não duplicada), agora subordinada ao bloqueio global /public_meta/app_config.',
    recommendation: 'Manter centralizado em bibleLibrary.ts.',
    risk: 'Baixo',
  },
];

export const REORGANIZATION_OPPORTUNITIES: readonly string[] = [
  'Modularizar src/App.tsx extraindo hooks de sessão/auth, sincronização, recompensas e roteamento de módulos.',
  'Unificar utilitários de normalização e busca textual em um único helper compartilhado.',
  'Promover savedItems como fonte primária de Meus Salvos com migração gradual das listas legadas.',
  'Extrair componentes base de modal acessível e barra de filtros responsiva para reduzir duplicação visual.',
  'Ativar App Check (reCAPTCHA v3), configurar domínios autorizados e revisar formalmente documentos LGPD antes de escala pública.',
];

export const MODULE_DETAILED_DOSSIER: readonly DetailedModuleDossier[] = [
  { name: 'Autenticação e Pré-Login', category: 'Core', status: 'Implementado', files: 'PreAuthConsentGate.tsx, AuthScreen.tsx, cookieConsent.ts', features: 'Consentimento de cookies, Termos de Uso e login Google verificado.', persistence: 'Firebase Auth + /users/{uid}/private/account_pii', integrations: 'Bloqueio global de sessão e reconhecimento de isAdmin.', notes: 'Requer domínios autorizados no Firebase Console.' },
  { name: 'Página Inicial (Dashboard)', category: 'Core', status: 'Implementado', files: 'Dashboard.tsx', features: 'Saudação, card de progresso, tarefas diárias, leitura do dia e atalhos essenciais (sem card "Mais ferramentas").', persistence: 'Estado ativo sincronizado no Firestore.', integrations: 'XP, ranks, conquistas e navegação geral.', notes: 'Limpo e alinhado na v0.4.2.' },
  { name: 'Bíblia Sagrada e Traduções', category: 'Estudo', status: 'Implementado', files: 'BibleModule.tsx, src/engine/bibleLibrary.ts', features: '66 livros, 21 traduções sob demanda, modo carrossel, notas, destaques e popovers.', persistence: 'Cache público IndexedDB + bucket library.', integrations: 'Controle global /public_meta/app_config.translationsEnabled, Atlas, Termos e Personagens.', notes: 'Bloqueio administrativo preserva traduções já em cache.' },
  { name: 'Escola Bíblica — Antigo Testamento', category: 'Estudo', status: 'Implementado', files: 'OTBibleSchoolModule.tsx, OTStudyReaderModal.tsx, QuickStudiesModal.tsx, LessonPlayerShell.tsx, schoolRecommendations.ts, src/data/otStudies/', features: '39 livros em 5 divisões, 298 estudos (4–16/livro), recomendação adaptativa, acesso direto a Livros Bíblicos e 50 Estudos Rápidos do AT.', persistence: 'Bucket progress (completedUnitIds, completedMissionIds) + retomada de etapa isolada por (uid, slot).', integrations: 'XP verificado (0.4.0), 5 conquistas de Estudos Rápidos AT, personagens, termos, Atlas e padrão 6 etapas.', notes: 'Módulo independente (escola_at) alinhado ao NT; 468/468 refs válidas no conjunto AT+NT.' },
  { name: 'Escola Bíblica — Novo Testamento', category: 'Estudo', status: 'Implementado', files: 'BibleSchoolModule.tsx, StepLessonPlayer.tsx, QuickStudiesModal.tsx, LessonPlayerShell.tsx, schoolRecommendations.ts, ntLessonMigration.ts, src/data/ntCurriculumData.ts', features: '27 livros em 5 divisões, 170 estudos orgânicos (3–10/livro), recomendação adaptativa, acesso direto a Livros Bíblicos e 50 Estudos Rápidos do NT.', persistence: 'Bucket progress (completedUnitIds com migração automática de IDs legados, completedMissionIds) + retomada isolada por (uid, slot).', integrations: 'XP verificado (0.4.0), 5 conquistas de Estudos Rápidos NT, quizzes com "Não sei", BOOKS_INFO e pontes com o AT.', notes: 'Módulo independente (escola_nt) totalmente equilibrado na v0.4.2 (66/66 livros dentro da faixa recomendada).' },
  { name: 'Livros Bíblicos', category: 'Referência', status: 'Implementado', files: 'BooksModule.tsx, booksData.ts, booksEnrichment.ts, booksAtEnrichment.ts', features: 'Panorama dos 66 livros em 4 abas com filtros AT/NT e pontes para Bíblia e Escolas AT/NT.', persistence: 'Catálogo estático + bucket progress.', integrations: 'Ponte direta para Escola AT, Escola NT e leitura bíblica (sem duplicar catálogo AT).', notes: 'Refocado na v0.4.1.' },
  { name: 'Personagens Bíblicos', category: 'Referência', status: 'Implementado', files: 'CharactersModule.tsx, charactersData.ts', features: '120 personagens AT/NT com categorias e referências cruzadas.', persistence: 'Bucket progress (studiedCharacterIds).', integrations: 'Estudos AT, Atlas, Termos e XP verificado.', notes: 'Sem IDs quebrados na auditoria.' },
  { name: 'Glossário e Termos Teológicos', category: 'Referência', status: 'Implementado', files: 'TermsModule.tsx, glossaryData.ts', features: '161 termos com originais hebraico/grego e contexto.', persistence: 'Bucket progress (masteredTermIds).', integrations: 'Popovers RichBibleText, Perspectivas e Estudos AT.', notes: 'Sem IDs quebrados na auditoria.' },
  { name: 'Atlas Bíblico', category: 'Referência', status: 'Implementado', files: 'AtlasModule.tsx, atlasData.ts, atlasExtra.ts, atlasUtils.ts', features: '118 localidades, 28 rotas, mapa SVG sem APIs pagas, coordenadas reais e certeza arqueológica.', persistence: 'Bucket progress (atlasVisitedPlaceIds).', integrations: 'Personagens, estudos AT e lugares conectados.', notes: 'Nenhum serviço de mapas pago.' },
  { name: 'Laboratório Bíblico', category: 'Estudo', status: 'Implementado', files: 'BibleLabModule.tsx, bibleLabData.ts, bibleLabExtra.ts, bibleLabV040.ts', features: '42 estudos únicos AT/NT e 4 ferramentas: Estudo, Comparar, Conexões e Revisão (com "Não sei").', persistence: 'Buckets library e quizzes (rewardedActionIds).', integrations: 'Rede contextual, XP verificado e conquistas.', notes: 'Zero sobreposição de chapterId após expansão v0.4.0.' },
  { name: 'Perspectivas Teológicas', category: 'Estudo', status: 'Implementado', files: 'TheologyModule.tsx, theologicalPerspectivesExtra.ts, theologicalPerspectivesV040.ts', features: '42 temas comparativos (12 em 13 partes com quiz de compreensão inline) com linha Batista Pentecostal explícita.', persistence: 'Bucket progress (exploredPerspectiveIds).', integrations: 'Termos, Personagens, Atlas, Estudos AT e XP.', notes: 'Honestidade intelectual sobre tradições.' },
  { name: 'Quizzes e Tarefas Diárias', category: 'Gamificação', status: 'Implementado', files: 'QuizModule.tsx, challengeEngine.ts, megaQuizBank.ts, quizModalities.ts, quizExpandedV040.ts', features: '3.155 questões, 20 modalidades reais, 22 áreas temáticas, 32 Verdadeiro/Mito e 42 Flashcards mantendo "Não sei".', persistence: 'Bucket quizzes.', integrations: 'XP, retenção Ebbinghaus e conquistas.', notes: 'Auditoria de integridade ao vivo na Central Admin.' },
  { name: 'XP, Níveis, Ranks e Conquistas', category: 'Gamificação', status: 'Implementado', files: 'AchievementsModule.tsx, AdaptiveModule.tsx, achievementsData.ts, xpRewardMatrix.ts', features: '8 ranks invertidos, 10 trilhas estruturadas e 310 conquistas (incluindo 10 de Estudos Rápidos: 5 AT + 5 NT) em 13 categorias com raridade.', persistence: 'Perfil + bucket progress (limite 400).', integrations: 'Todos os módulos educacionais.', notes: 'XP_RULE_VERSION 0.4.0 preservando histórico anterior.' },
  { name: 'Ranking Global Top 100', category: 'Gamificação', status: 'Implementado', files: 'LeaderboardSection.tsx, leaderboardService.ts', features: 'Top 100 opcional e anônimo sem PII.', persistence: '/leaderboard_entries/{entryId}.', integrations: 'Validação anti-fraude contra XP do perfil.', notes: 'Estável.' },
  { name: 'Orações, Salmo do Dia, Provérbios e Bibliomancia', category: 'Prática', status: 'Implementado', files: 'PrayersModule.tsx, ProverbsModule.tsx, BibliomancyModule.tsx', features: '600+ orações, Salmo diário, ciclo de 31 dias e palavra devocional guiada.', persistence: 'Buckets progress e library.', integrations: 'Ofensiva e Meus Salvos.', notes: 'Estável.' },
  { name: 'Pregação, Oratória, Idiomas, Dons e Mundo Bíblico', category: 'Prática', status: 'Implementado', files: 'PreacherModule.tsx, OratoryModule.tsx, LanguagesModule.tsx, GiftsModule.tsx, WorldModule.tsx, MinistryExercisesV040Panel.tsx', features: 'Exercícios progressivos v0.4.0 (Dons não diagnósticos) e Mundo Bíblico em 4 abas (Povos, História, Linha, Arqueol.) sem duplicar Personagens.', persistence: 'Buckets ministry e quizzes.', integrations: 'Referências bíblicas, ponte para Personagens e XP.', notes: 'Desduplicado na v0.4.1.' },
  { name: 'Perfil e Meus Salvos', category: 'Conta', status: 'Implementado', files: 'ProfileModule.tsx, SavedLibrarySection.tsx, savedItems.ts', features: 'Estatísticas reais, identidade do perfil e centralização de itens salvos.', persistence: 'Buckets library e profile.', integrations: 'Todos os módulos com ação salvar.', notes: 'Candidato à consolidação de listas legadas.' },
  { name: 'Configurações', category: 'Conta', status: 'Implementado', files: 'SettingsModule.tsx', features: 'Preferências pessoais, LGPD e atalho administrativo discreto ao final (somente admin).', persistence: 'Perfil + cookies locais.', integrations: 'AdminPanelModule apenas se isAdmin === true.', notes: 'Atalho removido do menu lateral principal.' },
  { name: 'Central Administrativa', category: 'Core', status: 'Implementado', files: 'AdminPanelModule.tsx, AdminPedagogyAuditTab.tsx, AdminV040ExpansionTab.tsx, adminIntegrity.ts, adminAccess.ts, adminConfigService.ts, runtimeLogger.ts', features: '10 abas com auditoria dinâmica AT/NT, 100 Estudos Rápidos, conquistas, equilíbrio pedagógico, migração NT, Dossiê+PDF, Logs, Módulos, Traduções, Config global, Histórico e Usuários.', persistence: '/public_meta/app_config, /admin_logs, /users.', integrations: 'Auditoria pedagógica 66 livros, integridade de quizzes, bloqueio de traduções e módulos.', notes: 'Auditoria de conteúdo ampliada na v0.4.2.' },
  { name: 'PWA, Conectividade e Fila Criptografada', category: 'Core', status: 'Implementado', files: 'usePWA.ts, pwaManager.ts, connectivityMonitor.ts, encryptedSyncQueue.ts', features: 'Instalação standalone, sonda real HTTP/Firestore e fila AES-GCM em IndexedDB.', persistence: 'IndexedDB dedicado (sem localStorage para dados).', integrations: 'Global.', notes: 'Esquema de cache v8.' },
  { name: 'App Check e Cloud Functions v2', category: 'Core', status: 'Parcialmente implementado', files: 'src/services/firebase.ts, functions/src/index.ts', features: 'SDK App Check integrado e scaffold server-side.', persistence: 'Variável VITE_FIREBASE_APPCHECK_SITE_KEY.', integrations: 'Proteção de tráfego.', notes: 'Aguardando chave reCAPTCHA v3 e plano Blaze.' },
];

export const VERIFIED_TEST_SUITES_SUMMARY =
  'Testes automatizados executados via node:test (tsx --test) e ESLint de regras Firebase (@firebase/eslint-plugin-security-rules), cobrindo versionamento (0.4.2), consistência documental, auditoria curricular dos 66 livros (468/468 referências válidas: 298 AT + 170 NT orgânicos, 0 duplicatas, 66/66 na faixa recomendada), migração segura de IDs legados do NT, 100 Estudos Rápidos (50 AT + 50 NT) e 10 conquistas independentes, recomendações adaptativas AT/NT, player unificado e fluxo de conclusão, 8 etapas de formação, 10 trilhas estruturadas, matriz central de XP (0.4.0), rede de conhecimento contextual, 3.155 questões de quiz em 20 modalidades, 42 estudos únicos do Laboratório, 42 Perspectivas comparativas, enciclopédia epistêmica do Mundo Bíblico, exercícios ministeriais não diagnósticos, 310 conquistas (limite 400), regras Firestore, fila local criptografada e Dossiê PDF.';

export function formatEmissionDateTime(now: Date = new Date()): string {
  return now.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function extractLiveMetrics(
  state: TeolearnState,
  pwaSnapshot?: Partial<PwaRuntimeSnapshot>,
  now: Date = new Date()
): AuditLiveMetrics {
  const profile = state.profile;
  const levelInfo = getLevelInfo(state.xp);
  const rankProg = evaluateRankProgress(state);
  const retention = computeRetentionProfile(state.attempts, state.reviews, state.preferences?.lessonPace);
  const translation =
    ALL_TRANSLATIONS.find((t) => t.id === state.preferences?.defaultTranslation) || ALL_TRANSLATIONS[0];
  const pwa = { ...createDefaultPwaSnapshot(), ...(pwaSnapshot ?? {}) };

  return {
    appVersion: APP_VERSION,
    previousVersion: PREVIOUS_APP_VERSION,
    cacheSchemaVersion: PWA_CACHE_SCHEMA_VERSION,
    userName: profile?.name || 'Estudante Tevok',
    userAge: profile?.age || 0,
    rankTitle: rankProg.title || levelInfo.title,
    rankNumber: rankProg.level || 8,
    subLevel: rankProg.fullTitle || levelInfo.fullTitle,
    xp: state.xp || 0,
    streakDays: state.streakDays || 1,
    completedLessonsCount: (state.completedUnitIds?.length || 0) + (state.completedMissionIds?.length || 0),
    totalQuizzesAttempted: state.attempts?.length || 0,
    retentionRate: retention.rate,
    retentionLabel: retention.label,
    defaultTranslationShort: translation.short,
    defaultTranslationLabel: translation.label,
    bookmarksCount: state.bookmarks?.length || 0,
    notesCount: state.notes?.length || 0,
    achievementsUnlocked: state.unlockedAchievementIds?.length || 0,
    dateGenerated: formatEmissionDateTime(now),
    isOnline: pwa.isOnline,
    isInstalledPwa: pwa.isInstalled,
    swStatusLabel: getSwStatusLabel(pwa.swStatus),
    cachedTranslationsCount: pwa.cachedTranslationsCount,
  };
}

export function buildModuleStatusMatrix(): ModuleStatusEntry[] {
  return [
    {
      moduleName: 'Identidade Tevok (Te · Vo · K), Versionamento (0–9) & CHANGELOG.md',
      status: 'Implementado',
      notes: `Padronização definitiva do nome Tevok (apenas inicial maiúscula) e identidade online concluída na versão ${APP_VERSION}, sincronizada entre package.json, metadados centrais, CHANGELOG.md, Dossiê Técnico, ícones e PWA.`,
    },
    {
      moduleName: 'Autenticação Google (Firebase Auth) & Multi-Perfil na Nuvem (até 3 Perfis)',
      status: 'Implementado',
      notes: 'Login obrigatório com Conta Google verificada, persistência centralizada no Cloud Firestore (/users/{uid}/profiles/slot_1..3), criação, edição, alternância, exclusão segura de perfil e exclusão definitiva da conta com reautenticação.',
    },
    {
      moduleName: 'Monitoramento Real de Conectividade & Tela "Não foi possível conectar"',
      status: 'Implementado',
      notes: 'Monitor centralizado (connectivityMonitor.ts) validando rede HTTP (/connectivity.json, no-store) e disponibilidade do Firebase, distinguindo causa da falha, com tela dedicada Navy & Gold, reconexão automática progressiva (3s a 30s) e restauração do fluxo.',
    },
    {
      moduleName: 'Fila Local Criptografada (IndexedDB + AES-GCM) & Motor de Sincronização',
      status: 'Implementado',
      notes: 'Proteção contra perda de dados durante quedas de conexão em IndexedDB dedicado (tevok_encrypted_sync_queue_v1) com Web Crypto AES-GCM 256 bits, PBKDF2-SHA256, IV único de 96 bits, AAD, SHA-256, merge em 3 vias, idempotência por opId, isolamento entre perfis e aviso seguro no logout.',
    },
    {
      moduleName: 'Segurança Cloud Firestore (firestore.rules) & Migração Segura de Dados Legados',
      status: 'Implementado',
      notes: 'Regras endurecidas auditadas com ESLint e publicadas ao vivo; eliminação do localStorage para dados do usuário; migração assistida com verificação de leitura remota e preservação em caso de falha.',
    },
    {
      moduleName: 'Firebase App Check (reCAPTCHA v3) & Cloud Functions v2',
      status: 'Parcialmente implementado',
      notes: 'SDK App Check integrado no frontend (ativado via VITE_FIREBASE_APPCHECK_SITE_KEY) e scaffold de Cloud Functions v2 pronto em /functions; aguardando chave reCAPTCHA v3 no Console Firebase e plano Blaze para deploy remoto das Functions.',
    },
    {
      moduleName: 'Conformidade Legal (LGPD), Cookies Pré-Login & Landing Page Compacta',
      status: 'Implementado',
      notes: 'Fluxo sequencial obrigatório pré-login: consentimento de cookies (Essenciais, Analíticos e Marketing, com bloqueio de scripts opcionais e classificação fiel Google/Firebase) -> confirmação explícita dos Termos de Uso -> landing page compacta Navy & Gold sem scroll no mobile. Suíte legal completa LGPD (revisão jurídica recomendada antes de escala pública).',
    },
    {
      moduleName: 'Progressive Web App Conectado (Manifest, Ícones Tevok, SW & Verificação Real)',
      status: 'Implementado',
      notes: `Manifest standalone Navy & Gold (identidade estritamente online, sem promessas de aplicativo offline), Workbox (esquema ${PWA_CACHE_SCHEMA_VERSION}) e atualização segura preservando dados pendentes criptografados.`,
    },
    {
      moduleName: 'Bíblia Sagrada & 21 Traduções em IndexedDB (Cache Público)',
      status: 'Implementado',
      notes: 'Download sob demanda (KJA padrão) com cache persistente de textos públicos bíblicos em IndexedDB, completamente separado da fila criptografada de sincronização.',
    },
    {
      moduleName: 'Escola Bíblica — Novo Testamento & Central de Desafios Adaptativos',
      status: 'Implementado',
      notes: '27 livros do NT, 216 lições passo a passo, filtros combináveis sem conflitos, Quiz Automático e Adaptativo guiado pelo histórico real, 28 Verdadeiro/Mito e 36 Flashcards.',
    },
    {
      moduleName: 'Escola Bíblica — Antigo Testamento',
      status: 'Em desenvolvimento',
      notes: 'Estrutura de prévia e registro de interesse implementados; currículo completo de lições do AT em elaboração.',
    },
    {
      moduleName: 'Atlas Bíblico, Laboratório Bíblico (22 Estudos) & Módulos Ministeriais',
      status: 'Implementado',
      notes: 'Atlas histórico revisado com transparência arqueológica; Laboratório Bíblico em 4 camadas; Personagens, Provérbios, 600+ Orações, Pregação, Oratória, Idiomas, Perspectivas, Dons e Bibliomancia.',
    },
    {
      moduleName: 'Preparação Técnica para Hospedagem na Vercel & Firebase CLI',
      status: 'Implementado',
      notes: 'Vite 8.4.6 / esbuild 0.28.2 alinhados, package-lock.json limpo, vercel.json com COOP para pop-up Google Auth e headers PWA, firebase.json e .env.example prontos; deploy em produção e configuração de domínios autorizados sob ação do responsável.',
    },
  ];
}

export function buildTechnicalDossier(
  state: TeolearnState,
  pwaSnapshot?: Partial<PwaRuntimeSnapshot>,
  now: Date = new Date()
): TechnicalDossierDocument {
  const metrics = extractLiveMetrics(state, pwaSnapshot, now);
  const moduleMatrix = buildModuleStatusMatrix();

  const cachedBiblesInfo =
    typeof metrics.cachedTranslationsCount === 'number'
      ? `${metrics.cachedTranslationsCount} de ${ALL_TRANSLATIONS.length} traduções públicas em cache IndexedDB neste dispositivo`
      : `${ALL_TRANSLATIONS.length} traduções públicas disponíveis sob demanda com cache IndexedDB`;

  const sections: DossierSection[] = [
    {
      number: 1,
      title: 'Identidade da Marca Tevok, Versionamento e Propósito Online',
      summary: `${APP_NAME} versão ${APP_VERSION} (${APP_STAGE}) consolida a padronização definitiva do nome Tevok (Te · Vo · K), sua identidade exclusivamente online e o sistema permanente de versionamento MAJOR.MINOR.PATCH (0–9).`,
      bullets: [
        {
          label: 'Aplicativo e Versão Oficial',
          value: `${APP_NAME} · Versão ${APP_VERSION} (estágio ${APP_STAGE}, evoluída a partir de ${PREVIOUS_APP_VERSION} em ${APP_RELEASE_DATE}).`,
        },
        {
          label: 'Significado da Marca (Te · Vo · K)',
          value: 'Te (Teologia e profundidade das Escrituras) · Vo (Voz e Vida na Palavra compartilhada) · K (Foco e Rocha com clareza e firmeza).',
        },
        {
          label: 'Posicionamento Online',
          value: 'O Tevok é uma aplicação online conectada ao Firebase. Todas as promessas ou rótulos de aplicativo offline foram removidos, preservando apenas mecanismos técnicos legítimos de cache de ativos/textos públicos e proteção temporária criptografada contra perda de dados em quedas de conexão.',
        },
        {
          label: 'Propriedade Intelectual',
          value: APP_COPYRIGHT_FULL,
        },
      ],
    },
    {
      number: 2,
      title: 'Stack Tecnológica e Dependências Verificadas',
      summary: 'React 19, TypeScript 7, Vite 8.4, esbuild 0.28, Tailwind CSS 4, Firebase SDK v13, Web Crypto API nativa, IndexedDB, vite-plugin-pwa 2.0, Lucide React e jsPDF — com 0 vulnerabilidades em produção.',
      bullets: [
        {
          label: 'Frontend & Build',
          value: 'React 19 (^19.0.1), React DOM, Vite (^8.3.0), esbuild (^0.28.0 deduplicado) e @vitejs/plugin-react (^6.1.1).',
        },
        {
          label: 'Nuvem, Autenticação e Segurança',
          value: 'Firebase Web SDK (^13.5.1: Auth, Cloud Firestore e App Check ReCaptchaV3Provider), Web Crypto API (AES-GCM 256 / PBKDF2-SHA256) e @firebase/eslint-plugin-security-rules.',
        },
        {
          label: 'Runtime & Lockfile',
          value: 'Node.js >=20.19.0 (engines.node) e package-lock.json limpo sem flags --force ou --legacy-peer-deps.',
        },
        {
          label: 'Estilização, PWA & Relatórios',
          value: 'Tailwind CSS v4 (Navy #0C1829 & Gold #D99B26), vite-plugin-pwa (^2.0.0 Workbox) e jsPDF (^4.2.1).',
        },
      ],
    },
    {
      number: 3,
      title: 'Conectividade Real e Tela "Não foi possível conectar"',
      summary: 'Monitoramento contínuo e centralizado de conectividade real (rede HTTP + disponibilidade do Firebase), com recuperação automática progressiva e experiência dedicada de indisponibilidade.',
      bullets: [
        {
          label: 'Monitor Centralizado (connectivityMonitor.ts)',
          value: 'Combina eventos do navegador com verificação HTTP real em /connectivity.json (Cache-Control: no-store) e sonda do Cloud Firestore, diferenciando conectado, sem internet, Firebase indisponível, erro de autenticação, erro de permissão, falha transitória e recuperando.',
        },
        {
          label: 'Tela Dedicada de Falha (ConnectionFailureScreen.tsx)',
          value: 'Interface Navy & Gold com título "Não foi possível conectar", explicação clara da causa, aviso explícito de proteção criptografada de dados pendentes, contagem regressiva de reconexão automática (backoff progressivo de 3s, 6s, 12s, 24s e 30s) e botão "Tentar novamente".',
        },
        {
          label: 'Fluxo de Recuperação Automática',
          value: 'Ao restabelecer a conexão, o aplicativo revalida a comunicação com o Firebase, drena a fila local criptografada em ordem, confirma integridade na nuvem e restaura a interface anterior com notificação discreta.',
        },
      ],
    },
    {
      number: 4,
      title: 'Salvamento Local Criptografado e Sincronização Inteligente',
      summary: 'Proteção contra perda de dados durante interrupções com fila criptografada em IndexedDB (zero localStorage para dados pendentes), resolução de conflitos em 3 vias e confirmação explícita do servidor.',
      bullets: [
        {
          label: 'Criptografia Real no Navegador (secureCrypto.ts + encryptedSyncQueue.ts)',
          value: 'Utiliza Web Crypto API nativa (AES-GCM 256 bits) com chave CryptoKey não-exportável derivada por PBKDF2-SHA256 (150.000 iterações) a partir de segredo aleatório por conta e salt único armazenados em object store isolada (key_meta), IV aleatório exclusivo de 96 bits por operação, AAD vinculado a uid|profileSlot|opId|schemaVersion e checksum SHA-256.',
        },
        {
          label: 'Higiene de Dados e Limitações Transparentes do Ambiente Web',
          value: 'Nenhuma credencial, token de acesso ou senha é gravada na fila (saneamento explícito antes de cifrar). Limitação documentada com honestidade: em aplicações web (SPA), a criptografia no navegador protege contra leitura casual de IndexedDB, adulteração e mistura entre contas/perfis, mas não substitui isolamento de hardware caso exista comprometimento XSS na mesma origem — razão pela qual o armazenamento local é estritamente temporário até confirmação no Firestore.',
        },
        {
          label: 'Sincronização Inteligente e Resolução de Conflitos (syncEngine.ts + conflictResolver.ts)',
          value: 'Estados explícitos por operação (pending, sending, synced, temporary_failure, needs_intervention), deduplicação idempotente por opId, recuperação automática de operações interrompidas em "sending" ao reabrir o app, merge em 3 vias por tipo de dado (preservando notas, marcadores, capítulos, lições, quizzes e XP entre dois dispositivos sem sobrescrita cega) e confirmação exclusiva após resposta positiva do Cloud Firestore.',
        },
        {
          label: 'Isolamento Multi-Perfil, Logout Seguro e Indicador Visual',
          value: 'Cada operação pendente é estritamente vinculada a (uid, profileSlot). Ao trocar de perfil, as filas permanecem isoladas; ao sair da conta com pendências, PendingLogoutModal oferece sincronizar antes, sair mantendo criptografado para o mesmo uid (limpando chaves da RAM) ou cancelar. SyncStatusIndicator distingue sempre "Salvo neste dispositivo" de "Sincronizado com a nuvem".',
        },
      ],
    },
    {
      number: 5,
      title: 'Arquitetura Online, Autenticação Google e Multi-Perfil',
      summary: 'Fluxo obrigatório Splash (rede + Firestore) -> Login Google verificado -> Seleção/Gestão de até 3 perfis independentes -> Estudo sincronizado na nuvem.',
      bullets: [
        {
          label: 'Autenticação Google (Firebase Auth)',
          value: 'Login exclusivo via GoogleAuthProvider (signInWithPopup) exigindo emailVerified === true e sessão gerenciada pelo Firebase Auth.',
        },
        {
          label: 'Modelo Multi-Perfil (Máximo 3 Perfis)',
          value: 'Cada conta Google possui /users/{uid}, documentos privados em /users/{uid}/private/{docId} e até 3 perfis isolados em /users/{uid}/profiles/{slot_1|slot_2|slot_3}.',
        },
        {
          label: 'Particionamento de Estudo e Concorrência',
          value: 'Cada perfil divide seus dados em 4 documentos de estudo (progress, quizzes, library, ministry) com sincronização apenas de escopos alterados (dirty buckets) e controle otimista por revision.',
        },
        {
          label: 'Exclusão Segura de Perfil e de Conta',
          value: 'Exclusão de perfil exige dupla confirmação com remoção em cascata dos 4 buckets, limpeza da fila pendente daquele slot e verificação remota; exclusão definitiva da conta exige reautenticação Google recente antes de apagar Firestore, fila local e Firebase Auth.',
        },
      ],
    },
    {
      number: 6,
      title: 'Segurança, Regras Firestore, App Check e Cloud Functions',
      summary: 'Defesa em profundidade com firestore.rules publicadas ao vivo, proteção contra manipulação abusiva, App Check integrado no SDK e Cloud Functions v2 preparadas.',
      bullets: [
        {
          label: 'Regras Cloud Firestore (Implantadas)',
          value: 'firestore.rules valida autenticação com e-mail verificado, propriedade estrita (uid), slots válidos (slot_1..3), campos imutáveis (ownerUid, slot, createdAt), limites de XP/tamanho, queries paginadas (limit <= 10) e bloqueio global padrão.',
        },
        {
          label: 'Migração Segura e Privacidade de PII',
          value: 'legacyMigration.ts valida e confirma leitura remota antes de limpar dados legados (rollback automático em erro); PII permanece isolada em /users/{uid}/private/account_pii.',
        },
        {
          label: 'Firebase App Check (reCAPTCHA v3) & Cloud Functions v2',
          value: 'App Check inicializado automaticamente quando VITE_FIREBASE_APPCHECK_SITE_KEY está configurada; scaffold de Cloud Functions v2 em functions/src/index.ts pronto para plano Blaze.',
        },
        {
          label: 'Cabeçalhos HTTP e Higiene de Segredos',
          value: 'vercel.json aplica X-Content-Type-Options, Referrer-Policy, X-Frame-Options e Cross-Origin-Opener-Policy (same-origin-allow-popups); .gitignore bloqueia arquivos .env, chaves privadas e credenciais administrativas.',
        },
      ],
    },
    {
      number: 7,
      title: 'Conformidade Legal (LGPD), Consentimento de Cookies e PWA',
      summary: `Documentação jurídica alinhada à LGPD, PWA instalável em modelo online (esquema ${PWA_CACHE_SCHEMA_VERSION}) e cache público das 21 traduções bíblicas em IndexedDB.`,
      bullets: [
        {
          label: 'Suíte de Documentos Legais (LGPD)',
          value: 'Termos de Uso, Política de Privacidade (dados sensíveis de convicção religiosa — Arts. 5º II, 11, 14 e 18 LGPD), Política de Cookies, Política de Exclusão e Transparência de Armazenamento (incluindo fila temporária criptografada) com banner não bloqueante.',
        },
        {
          label: 'Web App Manifest & Ícones Tevok',
          value: 'id "/", start_url "/", display "standalone", theme_color "#0C1829", ícones Tevok (icon.svg, 192x192, 512x512, maskable 512x512 e apple-touch-icon 180x180).',
        },
        {
          label: 'Traduções Bíblicas Sob Demanda',
          value: `21 traduções em português (KJA padrão) carregadas sob demanda com rota NetworkOnly no Service Worker (${cachedBiblesInfo}).`,
        },
        {
          label: 'Estado Atual do Dispositivo',
          value: `Conectividade: ${metrics.isOnline ? 'Conectado' : 'Sem conexão'} · Modo: ${metrics.isInstalledPwa ? 'Standalone (PWA instalado)' : 'Navegador'} · SW: ${metrics.swStatusLabel}.`,
        },
      ],
    },
    {
      number: 8,
      title: 'Motores Pedagógicos, Gamificação e Módulos de Estudo',
      summary: 'Motor adaptativo de retenção (Ebbinghaus), parser bíblico para os 66 livros, 8 ranks invertidos e 20+ módulos integrados de formação cristã.',
      bullets: [
        {
          label: 'Motor Adaptativo & Central de Desafios',
          value: 'adaptiveEngine.ts e challengeEngine.ts combinam filtros sem conflito, Quiz Automático ancorado apenas no histórico real, opção separada "Não sei" e revisão espaçada.',
        },
        {
          label: 'Hierarquia de 8 Ranks Invertidos',
          value: 'Rank 8 (Novo Convertido) até Rank 1 (Mestre), com 5 subníveis e metas reais de domínio (capítulos, lições NT, livros e quizzes).',
        },
        {
          label: 'Módulos de Formação',
          value: 'Bíblia, Escola Bíblica NT (216 lições), Provérbios (31 dias), 600+ Orações, Laboratório Bíblico (22 estudos em 4 camadas), Atlas Histórico, Personagens, Pregação, Oratória, Idiomas, Perspectivas, Dons e Bibliomancia.',
        },
        {
          label: 'Testes Automatizados Verificados',
          value: VERIFIED_TEST_SUITES_SUMMARY,
        },
      ],
    },
    {
      number: 9,
      title: 'Publicação na Vercel, Firebase CLI e Configurações Manuais',
      summary: 'Repositório pronto para GitHub -> Vercel (HTTPS) e Firebase CLI, com checklist claro das etapas que exigem ação direta no painel da Vercel e no Console Firebase.',
      bullets: [
        {
          label: 'Build e Roteamento Vercel',
          value: 'Framework Preset Vite, buildCommand "npm run build", outputDirectory "dist", package-lock.json limpo, SPA rewrites preservando ativos PWA e COOP header para Google Sign-In.',
        },
        {
          label: 'Configuração Manual na Vercel',
          value: 'Cadastrar variáveis VITE_FIREBASE_* e VITE_FIREBASE_APPCHECK_SITE_KEY em Project Settings -> Environment Variables.',
        },
        {
          label: 'Configuração Manual no Firebase Console',
          value: 'Adicionar domínio de produção da Vercel em Authentication -> Settings -> Authorized domains, ativar provedor Google, registrar chave reCAPTCHA v3 no App Check e habilitar plano Blaze caso deseje implantar /functions.',
        },
      ],
    },
  ];

  const closingOpinion =
    `Na versão ${APP_VERSION}, o ${APP_NAME} consolida sua identidade definitiva ("Tevok", estritamente online) e eleva a confiabilidade de conexão e persistência em produção: monitoramento centralizado de conectividade real (rede HTTP e disponibilidade do Firebase), tela dedicada Navy & Gold "Não foi possível conectar" com reconexão automática progressiva, fila temporária criptografada em IndexedDB com Web Crypto AES-GCM 256 bits (PBKDF2-SHA256, IV único de 96 bits, AAD e SHA-256, sem localStorage para pendências), motor inteligente de sincronização com merge em 3 vias, idempotência por opId, isolamento estrito entre os até 3 perfis da conta, proteção explícita no logout com dados pendentes e indicador visual transparente separando salvamento local temporário de confirmação na nuvem. As etapas dependentes de painel externo (variáveis na Vercel, domínio autorizado no Firebase Auth, chave reCAPTCHA v3/enforcement do App Check, plano Blaze para Cloud Functions e revisão jurídica formal) seguem documentadas com clareza.`;

  return {
    appName: APP_NAME,
    appStage: APP_STAGE,
    appVersion: APP_VERSION,
    previousVersion: PREVIOUS_APP_VERSION,
    releaseDate: APP_RELEASE_DATE,
    cacheSchemaVersion: PWA_CACHE_SCHEMA_VERSION,
    devStartYear: APP_DEV_START_YEAR,
    copyright: APP_COPYRIGHT,
    copyrightFull: APP_COPYRIGHT_FULL,
    metrics,
    sections,
    moduleMatrix,
    recentHistory: OFFICIAL_RELEASE_HISTORY,
    closingOpinion,
  };
}
