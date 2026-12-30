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
  { name: 'Página Inicial (Dashboard) & Notificações', category: 'Core', status: 'Implementado', files: 'Dashboard.tsx, dailyGoals.ts, NotificationsCenter.tsx, notificationsEngine.ts, notificationPrefs.ts', features: 'Início calmo com 3 tarefas diárias iniciais essenciais (Oração, Provérbios e Pergunta do Dia) expansíveis via assistente em 3 passos (até 14 módulos + interesses que adaptam Estudo Essencial e Trilha da História) e central de notificações configurável (frequência, agrupamento, horário silencioso e filtros por categoria).', persistence: 'Bucket progress (dailyGoalConfig, dailyActivityCounts, dailyTaskHistory) + perfil preferences.notificationSettings no Firestore.', integrations: 'Registro automático parcial/concluído sem XP duplicado (module_only), Formação Cristã, Colecionáveis, Conquistas e Estudos adaptados.', notes: 'Refinado para experiência calma e adaptativa na v0.4.8.' },
  { name: 'Bíblia Sagrada e Traduções', category: 'Estudo', status: 'Implementado', files: 'BibleModule.tsx, src/engine/bibleLibrary.ts', features: '66 livros, 21 traduções sob demanda, modo carrossel, notas, destaques e popovers.', persistence: 'Cache público IndexedDB + bucket library.', integrations: 'Controle global /public_meta/app_config.translationsEnabled, Atlas, Termos e Personagens.', notes: 'Bloqueio administrativo preserva traduções já em cache.' },
  { name: 'Escola Bíblica — Antigo Testamento', category: 'Estudo', status: 'Implementado', files: 'OTBibleSchoolModule.tsx, OTStudyReaderModal.tsx, QuickStudiesModal.tsx, LessonPlayerShell.tsx, schoolRecommendations.ts, quickStudiesSteps.ts, src/data/otStudies/', features: '39 livros em 5 divisões, 298 estudos (4–16/livro), recomendação adaptativa, acesso direto a Livros Bíblicos e 50 Estudos Rápidos em 5 etapas.', persistence: 'Bucket progress (completedUnitIds, completedMissionIds, quickStudyReconciliations) + retomada isolada por (uid, slot).', integrations: 'XP verificado + reconciliação idempotente, 5 conquistas de Estudos Rápidos AT, personagens, termos, Atlas e padrão 6 etapas.', notes: 'Módulo independente (escola_at) alinhado ao NT; 468/468 refs válidas no conjunto AT+NT.' },
  { name: 'Escola Bíblica — Novo Testamento', category: 'Estudo', status: 'Implementado', files: 'BibleSchoolModule.tsx, StepLessonPlayer.tsx, QuickStudiesModal.tsx, LessonPlayerShell.tsx, schoolRecommendations.ts, ntLessonMigration.ts, quickStudiesSteps.ts, src/data/ntCurriculumData.ts', features: '27 livros em 5 divisões, 170 estudos orgânicos (3–10/livro), recomendação adaptativa, acesso direto a Livros Bíblicos e 50 Estudos Rápidos em 5 etapas.', persistence: 'Bucket progress (completedUnitIds com migração automática de IDs legados, completedMissionIds, quickStudyReconciliations) + retomada isolada por (uid, slot).', integrations: 'XP verificado + reconciliação idempotente, 5 conquistas de Estudos Rápidos NT, quizzes com "Não sei", BOOKS_INFO e pontes com o AT.', notes: 'Módulo independente (escola_nt) totalmente equilibrado (66/66 livros dentro da faixa recomendada).' },
  { name: 'Livros Bíblicos', category: 'Referência', status: 'Implementado', files: 'BooksModule.tsx, booksData.ts, booksEnrichment.ts, booksAtEnrichment.ts', features: 'Panorama dos 66 livros em 4 abas com filtros AT/NT e pontes para Bíblia e Escolas AT/NT.', persistence: 'Catálogo estático + bucket progress.', integrations: 'Ponte direta para Escola AT, Escola NT e leitura bíblica (sem duplicar catálogo AT).', notes: 'Refocado na v0.4.1.' },
  { name: 'Personagens Bíblicos', category: 'Referência', status: 'Implementado', files: 'CharactersModule.tsx, charactersData.ts, characterProgress.ts', features: '120 personagens AT/NT padronizados com ID canônico, conclusão idempotente (+8 XP), reconciliação de aliases legados (incl. Maria, mãe de Jesus), histórico unificado e compartilhamento visual.', persistence: 'Bucket progress (studiedCharacterIds canônico + rewardedActionIds).', integrations: 'Estudos AT, Atlas, Mundo Bíblico, Termos, Histórico Unificado e XP verificado.', notes: 'Todos os 120 personagens padronizados e auditados na v0.5.0.' },
  { name: 'Glossário e Termos Teológicos', category: 'Referência', status: 'Implementado', files: 'TermsModule.tsx, glossaryData.ts, glossaryFlashcards.ts', features: '161 termos 100% abertos com originais hebraico/grego, captura automática de flashcards para Colecionáveis (sem gestão duplicada local), compartilhamento visual e salvamento.', persistence: 'Bucket progress (masteredTermIds, collectedFlashcardIds, savedFlashcardIds, collectiblesData) + Meus Salvos.', integrations: 'Popovers RichBibleText, Colecionáveis (ponte direta), Perspectivas e Estudos AT.', notes: 'UI duplicada de flashcards removida na v0.4.8; compartilhamento integrado na v0.5.0.' },
  { name: 'Colecionáveis', category: 'Gamificação', status: 'Implementado', files: 'CollectiblesModule.tsx, collectiblesRegistry.ts, collectiblesMigration.ts', features: 'Hub único centralizando os 203 flashcards (161 Glossário + 42 Quizzes), navegação exata para a origem nos desbloqueados com retorno preservado (StudyReturnOrigin), proteção estrita contra vazamento de conteúdo nos bloqueados com guia de desbloqueio e redirecionamento real, revisão espaçada leve, filtros recolhíveis e compartilhamento visual.', persistence: 'Bucket progress (collectiblesData) com migração automática idempotente preservando campos legados.', integrations: 'Termos Teológicos, Quizzes (categoria exata), Revisão Adaptativa, Formação Cristã, Notificações e Tarefas Diárias.', notes: 'Navegação exata e proteção de itens bloqueados corrigidas na v0.5.3.' },
  { name: 'Formação Cristã & Afinidades de Serviço', category: 'Estudo', status: 'Implementado', files: 'ChristianFormationModule.tsx, christianFormationTypes.ts, christianFormationData*.ts, studyReturnContext.ts, suspendedActivities.ts, giftsData.ts', features: '10 jornadas livres, 6 categorias e 49 temas em 5 etapas, preservação real de etapa/status (topicStates), retorno multi-salto ao estudo de origem, destaque "Continue sua formação", diário privado isOwner-only, metas pessoais, aba Afinidades e compartilhamento público (sem dados privados).', persistence: 'Buckets progress (christianFormationProgress + topicStates), ministry (giftAssessmentAnswers) e library (christianFormationDiary isOwner-only).', integrations: 'Leitura bíblica, XP idempotente, Histórico Unificado, Notificações, Tarefas Diárias e 16 conquistas.', notes: 'Continuidade multi-salto e proteção contra conclusão prematura consolidadas na v0.5.0.' },
  { name: 'Atlas Bíblico', category: 'Referência', status: 'Implementado', files: 'AtlasModule.tsx, atlasData.ts, atlasExtra.ts, atlasUtils.ts', features: '118 localidades, 28 rotas, mapa SVG responsivo no mobile (0px overflow), coordenadas reais e classificação explícita Confirmada, Tradicional e Hipotética com filtro.', persistence: 'Bucket progress (atlasVisitedPlaceIds).', integrations: 'Personagens, estudos AT e lugares conectados.', notes: 'Responsividade mobile e rigor histórico aprimorados na v0.4.6.' },
  { name: 'Laboratório Bíblico', category: 'Estudo', status: 'Implementado', files: 'BibleLabModule.tsx, bibleLabData.ts, bibleLabExtra.ts, bibleLabV040.ts, bibleLabV046.ts', features: '102 estudos únicos AT/NT (102 IDs e 102 títulos únicos) e 4 ferramentas: Estudo, Comparar, Conexões e Revisão (com "Não sei").', persistence: 'Buckets library e quizzes (rewardedActionIds).', integrations: 'Rede contextual, XP verificado e conquistas.', notes: 'Expandido para 102 estudos únicos com UI mais limpa na v0.4.6.' },
  { name: 'Perspectivas Teológicas', category: 'Estudo', status: 'Implementado', files: 'TheologyModule.tsx, theologicalPerspectivesExtra.ts, theologicalPerspectivesV040.ts', features: '42 temas comparativos (12 em 13 partes com quiz de compreensão inline) com linha Batista Pentecostal explícita.', persistence: 'Bucket progress (exploredPerspectiveIds).', integrations: 'Termos, Personagens, Atlas, Estudos AT e XP.', notes: 'Honestidade intelectual sobre tradições.' },
  { name: 'Quizzes e Tarefas Diárias', category: 'Gamificação', status: 'Implementado', files: 'QuizModule.tsx, challengeEngine.ts, megaQuizBank.ts, quizModalities.ts, quizExpandedV040.ts', features: '3.155 questões, 20 modalidades reais, 22 áreas temáticas e 32 Verdadeiro/Mito mantendo "Não sei"; suporte a preset de categoria direta vindo de Colecionáveis e Revisão Adaptativa.', persistence: 'Bucket quizzes.', integrations: 'XP, retenção Ebbinghaus, Colecionáveis, Revisão Adaptativa e conquistas.', notes: 'Integração direta por categoria consolidada na v0.5.3.' },
  { name: 'Central de Revisão Adaptativa, XP, Ranks e Conquistas', category: 'Gamificação', status: 'Implementado', files: 'AdaptiveModule.tsx, adaptiveReviewEngine.ts, rankSystem.ts, rankMigration.ts, RankEmblem.tsx, RankMigrationNoticeModal.tsx, AchievementsModule.tsx, achievementsData.ts, prestigeOrnaments.ts, PrestigeFrameGeometry.tsx, xpRewardMatrix.ts, communityRecognitionService.ts, donorTiers.ts', features: 'Central de Revisão Adaptativa orientada exclusivamente por histórico real (Recomendados, Pendentes, Revisados + sessão inline, incluindo Dons Espirituais e questões "Não sei") separada de "Sugestões de aprendizado"; escada ascendente de 8 categorias (Ferro–Líder com 5 divisões V→I + Mestre com 3 divisões III→I = 38 faixas, 0–195.000+ XP) com detalhamento por divisão e estado explícito de Rank máximo em Mestre I; migração idempotente e aviso único persistido no Firestore; 385 conquistas (385/400, incluindo 10 conquistas Doador I–X, 7 Dias Ativos I–VII e 12 Tempo de Conta I–XII com xpReward=0 e ícones vetoriais exclusivos).', persistence: 'Perfil (rankMigrationVersion, rankMigrationNotice) + bucket progress (unlockedAchievementIds <= 400, achievementUnlockDates, activeStudyDates <= 500) + rewardedActionIds + /user_recognitions/{uid}.', integrations: 'Todos os módulos educacionais, Dons Espirituais, Colecionáveis, Notificações, Perfil e Ranking.', notes: '19 conquistas sem XP de Dias Ativos (I–VII) e Tempo de Conta (I–XII) adicionadas na v0.6.9.' },
  { name: 'Ranking Global Top 100', category: 'Gamificação', status: 'Implementado', files: 'LeaderboardSection.tsx, LeaderboardProfileModal.tsx, leaderboardService.ts, shareCardCanvas.ts', features: 'Top 100 opcional e anônimo sem PII com Pódio visual Top 3 corrigido (1º → 2º → 3º no mobile e 2º | 1º elevado | 3º no desktop), botão "Minha posição" com rolagem/realce, normalização de ranks legados em leitura, até 4 conquistas em destaque, cartão compartilhável redesenhado (1:1, 9:16 e 4:5) e compartilhamento isolado/memoizado por perfil aberto.', persistence: '/leaderboard_entries/{entryId} com fila sincronizada em IndexedDB (zero polling/timers).', integrations: 'Validação anti-fraude contra XP do perfil, featuredAchievementIds e Editor de Compartilhamento.', notes: 'Cartão de ranking redesenhado e compartilhamento do modal corrigido na v0.6.0.' },
  { name: 'Orações, Salmo do Dia, Provérbios e Bibliomancia', category: 'Prática', status: 'Implementado', files: 'PrayersModule.tsx, ProverbsModule.tsx, proverbsPerspectives.ts, BibliomancyModule.tsx, bibliomancyData.ts, ShareStudyModal.tsx', features: '600+ orações, Salmo diário, Provérbios com 93 perspectivas distintas sem sobreposição de versículos, Bibliomancia com 400 versículos distintos (66 livros, 20 temas, contexto histórico-literário, tradução ativa, sorteio não repetitivo e aviso discreto de Orientação responsável) e Editor Inteligente de Compartilhamento.', persistence: 'Buckets progress e library (limites bibliomancySavedIds/AppliedIds = 400).', integrations: 'Ofensiva, Histórico Unificado, Tarefas Diárias, Editor de Compartilhamento (13 módulos) e Meus Salvos.', notes: 'Orientação responsável integrada na Bibliomancia na v0.5.3.' },
  { name: 'Idiomas Originais, Pregador, Oratória, Dons e Mundo Bíblico', category: 'Prática', status: 'Implementado', files: 'LanguagesModule.tsx, originalLanguagesCourse.ts, PreacherModule.tsx, preacherCourseData.ts, OratoryModule.tsx, oratoryCourseData.ts, GiftsModule.tsx, GiftsStepQuiz.tsx, giftsThemesData.ts, giftsFullCatalog.ts, giftsThemesTypes.ts, giftsJourneyData.ts, giftsStructuredData.ts, WorldModule.tsx', features: 'Idiomas Originais em 12 etapas (alfabetos completos Hebraico/Aramaico/Grego Koiné + metodologia sem falsas etimologias + comparações de tradução); Pregador em 10 etapas com rubrica ao vivo no Construtor de Sermões; Oratória em 8 etapas com painel de evolução comunicativa; Dons Espirituais reconstruído em 4 jornadas temáticas bíblicas (1 Co 12, Rm 12, Ef 4, Outros Dons) com 24 páginas individuais em 7 etapas progressivas (1 etapa por vez), 84 questões contextuais com "Não sei" separado de erros, distinção em 5 dimensões sem diagnóstico automático e Fruto/Mordomia/Cenários preservados separadamente; pontes contextuais entre Pregador e Oratória; Mundo Bíblico em 10 domínios.', persistence: 'Buckets ministry (incluindo giftsProgress com merge 3-vias) e quizzes (rewardedActionIds idempotente).', integrations: 'Referências bíblicas, Revisão Adaptativa (dons + questões "Não sei"), pontes Pregador ↔ Oratória, Personagens, Formação Cristã, Conquistas (385/400) e XP idempotente.', notes: 'Reconstrução completa de Dons Espirituais em 4 jornadas × 24 dons × 7 etapas entregue na v0.5.4.' },
  { name: 'Perfil, Molduras Ornamentais (Prestígio, Dias Ativos, História & Doador I–X) e Meus Salvos', category: 'Conta', status: 'Implementado', files: 'ProfileModule.tsx, ProfileFrameCard.tsx, PrestigeFrameGeometry.tsx, DonorFrameGeometry.tsx, ProfileAvatar.tsx, ProfileFramesStudioModal.tsx, profileFrames.ts, prestigeOrnaments.ts, frameCanvasRenderer.ts, donorTiers.ts, donorRecognitionService.ts, InteractiveIconButton.tsx, SavedLibrarySection.tsx, savedItems.ts', features: 'Card principal limpo com ícones interativos e tooltip explicativo, até 4 conquistas em destaque, foto real opcional, Estúdio de Molduras com abas Dias Ativos, História e Assinante, pré-visualização isolada e botão APLICAR MUDANÇA (86 molduras: 38 divisões de rank com Líder I e Mestre III–I evoluídos, 7 conquistas, 5 comunidade com Alpha/Beta evoluídos, 7 Dias Ativos reais I–VII, 12 Tempo de Conta I–XII, 10 DOADOR I–X sem checkout, 2 futuras Assinante Ouro Editorial/Safira Imperial bloqueadas sem cobrança e 5 dinâmicas Top 100/50/10/3/#1 com simplificação dos graus Comum) aplicadas em todo o app e Canvas PNG sem tingir a fotografia.', persistence: 'Buckets progress (unlockedFrameIds, activeStudyDates <= 500), library e profile (equippedFrameId, fallbackPermanentFrameId, createdLocalDate) + /donations e /user_recognitions (limite 30).', integrations: 'Dashboard, Layout, Ranking Global, Conquistas, /donations, /user_recognitions e Estúdio de Compartilhamento.', notes: 'Evolução visual de prestígio e 19 molduras de Dias Ativos e Tempo de Conta entregues na v0.6.9.' },
  { name: 'Configurações, Reporte de Bugs, Suporte Assíncrono e Avaliação', category: 'Conta', status: 'Implementado', files: 'SettingsModule.tsx, BugReportModal.tsx, SupportCenterModal.tsx, AppReviewModal.tsx, qualityFeedback.ts, qualityFeedbackService.ts, notificationPrefs.ts', features: 'Preferências pessoais, notificações internas, LGPD, Reporte de Bugs com metadados técnicos seguros e acompanhamento próprio sem notas internas, Central de Suporte estritamente assíncrona (sem chatbot) com avaliação 0–5 liberada apenas após resposta e conclusão, Avaliação Geral do Aplicativo discreta e equilibrada (0–5 estrelas, até 3 motivos, zero recompensas) e atalho administrativo discreto (somente admin).', persistence: 'Perfil, cookies locais, /bug_reports, /support_tickets, /app_reviews e /app_review_prompts.', integrations: 'NotificationsCenter, App.tsx (convite calmo) e Central Administrativa (Qualidade & Suporte).', notes: 'Fluxos de reporte, suporte assíncrono e avaliação entregues na v0.6.3; centralização de modais na v0.6.4 e sincronia de persistedUnlockedFrameIds/rankingStatusResolved na v0.6.5.' },
  { name: 'Central Administrativa (23 Áreas), Qualidade & Suporte, Confiabilidade & Analytics v2', category: 'Core', status: 'Implementado', files: 'AdminPanelModule.tsx, src/components/admin/*, adminAccess.ts, adminConfigService.ts, adminManagementService.ts, adminPlanningService.ts, qualityFeedbackService.ts, donorRecognitionService.ts, adminDataReliability.ts, adminIntelligence.ts, adminFinance.ts, adminSimulators.ts, adminRoadmap.ts, adminExports.ts, chatgptExportPackage.ts, xlsxGenerator.ts, analyticsService.ts, analyticsAggregation.ts, runtimeLogger.ts', features: 'Centro de comando visual em 23 áreas com RBAC de 7 papéis (29 permissões, incluindo Atendente de Suporte), Busca Global Ctrl+K, Modo Simulação Dry-Run, grupo Qualidade & Suporte (Reportes de Bugs com badge pendente e notas internas isoladas, Central de Suporte multi-atendente com autoria e satisfação pós-conclusão, Avaliações do App com taxa de participação), registro e ledger administrativo de doações verificadas em centavos BRL (/donations) com deduplicação por providerRef e estorno/revogação com reconciliação automática (Doador I–X), Telemetria Canônica v2 sem clamp artificial em 100%, retenção D1/D7/D30 com guarda estatística (MIN = 5), Confiabilidade em 7 dimensões, auditoria infra/segurança 7 colunas + guia gratuito App Check, Central Financeira de planejamento em 7 categorias, Simuladores isolados, Roadmap P0–P4 com evidência obrigatória, 24 relatórios auditáveis e Pacote ChatGPT (.zip).', persistence: '/donations, /bug_reports (+ /internal_notes), /support_tickets (+ /messages, /internal_notes), /app_reviews, /app_review_prompts, /analytics_user_daily (v1 + v2), /public_meta/app_config, /admins, /admin_interventions, /admin_error_logs, /admin_logs, /admin_reports, /admin_expenses, /admin_finance_config, /admin_simulations, /admin_roadmap, /user_recognitions, /users.', integrations: 'Auditoria pedagógica 66 livros, bloqueios reais de módulos/traduções/manutenção no app e isolamento estrito LGPD (zero diário privado/PII; zero pagamentos/checkout).', notes: 'Ledger em centavos BRL, 10 níveis Doador I–X e estorno com reconciliação na v0.6.8.' },
  { name: 'PWA, Logo TVK, Interface Global, Compartilhamento, Conectividade e Fila Criptografada', category: 'Core', status: 'Implementado', files: 'src/config/tvkBrandGeometry.ts, public/brand/*.svg, public/brand/*.png, public/icon.svg, public/pwa-*.png, public/apple-touch-icon.png, TevokBrandMark.tsx, ConnectionFailureScreen.tsx, src/config/publicUrls.ts, InteractiveIconButton.tsx, interactiveIconTooltip.ts, modalStack.ts, ModalShell.tsx, ProfileFrameCard.tsx, PrestigeFrameGeometry.tsx, DonorFrameGeometry.tsx, ProfileAvatar.tsx, frameCanvasRenderer.ts, ShareStudyModal.tsx, shareBuilders.ts, shareCardCanvas.ts, shareCardModel.ts, index.css, Layout.tsx, LessonPlayerShell.tsx, usePWA.ts, pwaManager.ts, connectivityMonitor.ts, encryptedSyncQueue.ts', features: 'Instalação standalone (repositório web/PWA sem pasta nativa android/), monograma geométrico integrado TVK (contorno único de 17 vértices na matriz 1024×1024 nas cores oficiais #D4AC33/#0A192E/#FFFFFF/#000000) com 6 variantes SVG+PNG 1024×1024 e ícones PWA adaptativos, medalhão esculpido exclusivo da foto (PhotoBezelSvg + drawCanvasPhotoBezel sem filtros/overlays), avatar limpo sem ícone permanente de câmera, identificação progressiva Top 100 (13 níveis TOP 1..TOP 100 abaixo da foto em todas as telas e Share Cards PNG), 86 molduras ornamentais (Prestígio, Dias Ativos, Tempo de Conta, Assinantes futuros e Doador I–X), sonda real HTTP/Firestore, fila AES-GCM em IndexedDB, ícones interativos com tooltip por toque longo, modais centralizados em portal com pilha z-index ascendente e Compartilhamento PNG 100% local com moldura ornamental completa na borda externa do cartão (1:1/9:16/4:5).', persistence: 'IndexedDB dedicado (sem localStorage para dados de estudo).', integrations: 'Global + Perfil, Início, Ranking, Bíblia, Conquistas, Escolas AT/NT, Formação Cristã, Dons, Pregador, Oratória, Idiomas, Colecionáveis e módulos bíblicos (zero PII/dados privados).', notes: 'Evolução de ornamentos, Dias Ativos I–VII e Tempo de Conta I–XII atualizados na v0.6.9 (cache v29).' },
  { name: 'App Check e Cloud Functions v2', category: 'Core', status: 'Parcialmente implementado', files: 'src/services/firebase.ts, functions/src/index.ts', features: 'SDK App Check integrado (guia gratuito em 4 etapas no painel admin) e scaffold local de Cloud Functions v2 (NÃO ativo/implantado).', persistence: 'Variável VITE_FIREBASE_APPCHECK_SITE_KEY.', integrations: 'Proteção de tráfego.', notes: 'App Check Web reCAPTCHA v3 é gratuito (P0); Cloud Functions exige plano Blaze e fica adiada até necessidade técnica real (P3).' },
];

export const VERIFIED_TEST_SUITES_SUMMARY =
  'Testes automatizados executados via node:test (tsx --test) e ESLint de regras Firebase (@firebase/eslint-plugin-security-rules), cobrindo versionamento (0.6.9 / v29), evolução de ornamentos (Líder I, Mestre III–I, Assinantes, Alpha/Beta e simplificação Comum), Dias Ativos I–VII reais e Tempo de Conta I–XII com 19 conquistas sem XP e validação estrita contra datas inválidas/birthDate (v069OrnamentsEvolutionAndMilestones.test.ts), sistema Doador I–X e confirmação APLICAR MUDANÇA (v068DonorSystemAndModal.test.ts), identificação progressiva Top 100 (v067Top100PhotoBadge.test.ts), monograma TVK e PhotoBezelSvg sem tingimento (v066LogoBezelAndShareCard.test.ts + v065OrnamentsDonorAndLogo.test.ts + v064UiFramesAndModals.test.ts + v063Expansion.test.ts + v062StrategicUpgrade.test.ts + v061AdminExpansion.test.ts + adminExports.test.ts).';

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
      notes: '27 livros do NT, 170 estudos orgânicos (3–10/livro), 20 modalidades reais, filtros combináveis, Quiz Automático e Adaptativo, 32 Verdadeiro/Mito e 42 Flashcards (centralizados em Colecionáveis).',
    },
    {
      moduleName: 'Escola Bíblica — Antigo Testamento',
      status: 'Implementado',
      notes: '39 livros do AT, 298 estudos em 5 divisões, alinhado ao padrão progressivo do NT + 50 Estudos Rápidos em 5 etapas.',
    },
    {
      moduleName: 'Formação Cristã, Colecionáveis & Tarefas Diárias (14 Módulos)',
      status: 'Implementado',
      notes: 'Formação Cristã (10 jornadas, 49 temas em 5 etapas com diário privado isOwner-only); Colecionáveis (203 flashcards + migração segura); Tarefas Diárias personalizáveis em 14 módulos sem XP duplicado.',
    },
    {
      moduleName: 'Atlas Bíblico, Laboratório Bíblico (102 Estudos) & Módulos Ministeriais',
      status: 'Implementado',
      notes: 'Atlas histórico responsivo com classificação Confirmada/Tradicional/Hipotética; Laboratório Bíblico com 102 estudos; Personagens, Provérbios (93 perspectivas), 600+ Orações, Pregação, Oratória, Idiomas, Perspectivas (42), Dons (5 categorias) e Mundo Bíblico.',
    },
    {
      moduleName: 'Central Administrativa (20 Áreas), Confiabilidade, Finanças & Exportações Auditáveis',
      status: 'Implementado',
      notes: 'Centro de comando visual em 20 áreas protegidas por RBAC em 6 papéis (24 permissões), busca global Ctrl+K, simulação dry-run, telemetria canônica v2 sem clamp em 100%, retenção D1/D7/D30 com guarda de amostra (MIN = 5), auditoria de confiabilidade em 7 dimensões, matriz de infra/segurança em 7 colunas + guia gratuito App Check, financeiro de planejamento em 7 categorias sem zeros falsos, simuladores Conservador/Moderado/Otimista, Roadmap P0–P4 com validação obrigatória, 24 relatórios em PDF/XLSX/CSV/JSON e Pacote ChatGPT (.zip) com isolamento absoluto LGPD.',
    },
    {
      moduleName: 'Preparação Técnica para Hospedagem na Vercel & Firebase CLI',
      status: 'Implementado',
      notes: 'Vite 8.3 / esbuild 0.28 alinhados, package-lock.json limpo, vercel.json com COOP para pop-up Google Auth e headers PWA, firebase.json e .env.example prontos; deploy em produção e configuração de domínios autorizados sob ação do responsável.',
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
      summary: 'Motor adaptativo de retenção (Ebbinghaus), parser bíblico para os 66 livros, 8 ranks invertidos, Tarefas Diárias em 14 módulos, Formação Cristã, Colecionáveis e Analytics sem PII.',
      bullets: [
        {
          label: 'Motor Adaptativo & Central de Desafios',
          value: 'adaptiveEngine.ts e challengeEngine.ts combinam filtros sem conflito, Quiz Automático ancorado apenas no histórico real, opção separada "Não sei" e revisão espaçada.',
        },
        {
          label: 'Hierarquia de 8 Categorias — Mestre em 3 Divisões (v0.6.0)',
          value: 'Ferro (0–2.500), Bronze (2.500–7.500), Prata (7.500–16.500), Ouro (16.500–32.000), Platina (32.000–56.000), Diamante (56.000–92.000) e Líder (92.000–145.000) com 5 divisões (V → I); Mestre (145.000–195.000+ XP) com exatamente 3 divisões (III: 145k, II: 170k, I: 195k+ = rank máximo). Total de 38 faixas com fonte única em rankSystem.ts.',
        },
        {
          label: 'Módulos de Formação & Cursos Progressivos (v0.5.4)',
          value: 'Bíblia (21 traduções), Escolas AT/NT (468 estudos + 100 Estudos Rápidos), Formação Cristã (10 jornadas, 49 temas + diário privado), Revisão Adaptativa (histórico real + dons), Colecionáveis (203 flashcards), Idiomas Originais (12 etapas), Pregador (10 etapas + rubrica), Oratória (8 etapas + evolução), Dons Espirituais (4 jornadas bíblicas, 24 páginas individuais em 7 etapas, 84 questões com "Não sei" separado e distinção em 5 dimensões), Provérbios (93 perspectivas), Bibliomancia (400 versículos + orientação responsável), 600+ Orações, Laboratório (102), Atlas (118/28), Personagens (120), Perspectivas (42) e Conquistas (356/400).',
        },
        {
          label: 'Sistema Unificado de Compartilhamento & Domínio Centralizado (v0.5.5)',
          value: 'Fonte única de domínio em src/config/publicUrls.ts (https://tevok.vercel.app) desacoplada de window.location.origin; 5 arquiteturas visuais locais em Canvas 2D (Bíblico, Conquista individual/coleção 1–6, Cartão de Perfil público sem PII, Ranking Global e Progresso/Jornadas/Marcos) nos 3 formatos (1:1, 9:16, 4:5) e 4 modelos Tevok, com métricas selecionáveis, Copiar Imagem e Copiar Link integrados a Conquistas, Perfil, Ranking, Cursos, Escolas AT/NT, Formação Cristã, Dons, Quizzes e Marcos.',
        },
        {
          label: 'Preferência Religiosa Opcional & Fotos Reais de Perfil (v0.5.6)',
          value: 'Seletor opcional em 2 níveis (privado por padrão, isolado pela LGPD no bucket library apenas para o titular) sem alterar a doutrina central Batista Pentecostal; painel recolhível de contextualização cristã em 7 temas (Teologia e Dons); convite não bloqueante/adiável/dispensável; fotos reais (conta Google ou upload com recorte quadrado/compressão WebP-JPEG em profile_media/{slot}) substituindo emojis; controle independente "Exibir minha foto no ranking" validado em firestore.rules; e foto opcional nos cartões de Perfil e Ranking.',
        },
        {
          label: 'Auditoria de Responsividade Global (v0.5.4)',
          value: 'Validação e correções em Desktop (1440px), Tablet (768px), Mobile (390px), Android (360px), compacto (320px) e Mobile horizontal (800×360): overflow-x: clip global, modais em dvh dinâmico, safe-area insets na barra inferior, modo compacto em paisagem, grades responsivas sem aperto e alvos de toque confortáveis (>= 40–44px).',
        },
        {
          label: 'Atualização Estratégica da Central Administrativa — Confiabilidade, Telemetria v2 & Governança (v0.6.2)',
          value: '20 áreas administrativas integradas (RBAC de 6 papéis / 24 permissões + Dry-Run): correção definitiva do funil analítico via eventos canônicos v2 com pareamento determinístico sem truncar taxa em 100% e preservação do legado v1; retenção D1/D7/D30 com guarda de amostra (MIN = 5); nova área Confiabilidade de Dados em 7 dimensões; tabela de infra/segurança em 7 colunas + guia gratuito App Check reCAPTCHA v3; painel financeiro estritamente de planejamento em 7 categorias sem zeros falsos; simuladores Conservador/Moderado/Otimista com break-even e capital necessário; Roadmap P0–P4 com bloqueio duro de conclusão sem validationEvidence (UI, serviço e firestore.rules); 24 relatórios auditáveis (XLSX com aba Auditoria_Calculos) e Pacote ChatGPT (.zip) sincronizado.',
        },
        {
          label: 'Testes Automatizados Verificados',
          value: VERIFIED_TEST_SUITES_SUMMARY,
        },
      ],
    },
    {
      number: 9,
      title: 'Dossiê Educacional: Relacionamentos, Progressão e Princípios Pedagógicos',
      summary: 'Documentação da proposta pedagógica do Tevok, integração orgânica entre módulos, regras de XP/conquistas sem duplicação e diretrizes teológicas responsáveis.',
      bullets: [
        {
          label: 'Visão Educacional & Metodologia',
          value: 'Formação bíblica contínua em 6 verbos (Conhecer → Compreender → Interpretar → Relacionar → Aplicar → Ensinar), unindo profundidade exegética, vida devocional, prática ministerial e clareza visual sem sobrecarga.',
        },
        {
          label: 'Integração Orgânica Entre Módulos',
          value: 'Pregador ↔ Oratória (pregação bíblica conectada à técnica vocal/comunicativa sem duplicação); Colecionáveis ↔ Termos/Quizzes (navegação exata para origem com retorno preservado); Revisão Adaptativa ↔ todo histórico real incluindo Dons Espirituais; Dons Espirituais ↔ Formação Cristã (distinção entre dons e afinidades pessoais).',
        },
        {
          label: 'Integridade Teológica e Pastoral',
          value: 'Identidade Batista Pentecostal transparente com respeito a tradições ortodoxas; Dons Espirituais estritamente sem diagnóstico automático e sem sugerir aquisição de dons apenas por treino; Idiomas Originais com alerta contra falsas etimologias; Bibliomancia com orientação responsável explícita contra uso divinatório ou isolado.',
        },
        {
          label: 'Regras de Progressão & Anti-Duplicação',
          value: 'Todas as etapas verificadas gravam chaves canônicas study:{categoria}:{itemId} em rewardedActionIds (teto Firestore 2.500), incluindo gift_study (+12 XP) e gift_theme (+20 XP), impedindo XP duplicado, preservando todo histórico e mantendo 356 conquistas abaixo do limite de 400.',
        },
      ],
    },
    {
      number: 10,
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
    `Na versão ${APP_VERSION}, o ${APP_NAME} consolida a atualização estratégica da Central Administrativa com rigor técnico, confiabilidade de dados e governança auditável (esquema PWA ${PWA_CACHE_SCHEMA_VERSION}): amplia para 20 áreas integradas sob RBAC de 6 papéis (24 permissões), corrige definitivamente o pareamento de telemetria (eventos canônicos v2 sem clamp artificial em 100% e preservação intacta do legado v1), aplica guarda estatística de amostra na retenção D1/D7/D30 (MIN = 5), introduz auditoria automática de Confiabilidade de Dados em 7 dimensões e tabela de Infraestrutura & Segurança em 7 colunas com guia gratuito de App Check Web, reformula o painel financeiro de planejamento em 7 categorias sem zeros falsos (zero cobranças/pagamentos), padroniza simuladores (Conservador/Moderado/Otimista + capital necessário), impõe evidência validada no Roadmap P0–P4 em UI/serviço/firestore.rules e entrega 24 relatórios auditáveis + Pacote ChatGPT (.zip) sob isolamento absoluto LGPD.`;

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
