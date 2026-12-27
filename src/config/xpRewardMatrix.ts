/**
 * TEVOK 0.4.0 — Matriz Central de Recompensas (XP)
 *
 * Princípios:
 * - Preserva integralmente o saldo histórico de XP dos estudantes (nunca zera ou apaga histórico).
 * - Novas regras aplicam-se exclusivamente a eventos futuros (`ruleVersion: '0.4.0'`).
 * - Valoriza aprendizagem real, retenção e revisão espaçada (nunca abertura vazia de telas).
 * - A opção "Não sei" nunca gera penalidade nem é tratada como erro.
 */

export const XP_RULE_VERSION = '0.4.0' as const;

export type XpActivitySourceId =
  | 'bible_chapter_read'
  | 'school_nt_lesson_first'
  | 'school_at_study_first'
  | 'quiz_correct'
  | 'quiz_review_fixation'
  | 'quiz_daily'
  | 'bible_lab_study'
  | 'perspective_study'
  | 'character_study'
  | 'term_mastery'
  | 'atlas_location_study'
  | 'world_history_study'
  | 'original_word_study'
  | 'book_overview_study'
  | 'ministry_sermon_or_sim'
  | 'daily_proverb_or_psalm'
  | 'bibliomancy_applied'
  | 'achievement_unlock';

export interface XpRewardMatrixEntry {
  id: XpActivitySourceId;
  label: string;
  baseXp: number;
  completionCriterion: string;
  qualityCriterion: string;
  repeatLimit: string;
  idempotentKeyPattern: string;
  recurrence: 'unica' | 'recorrente_controlada';
  antiFarmingRule: string;
}

export const XP_REWARD_MATRIX: ReadonlyArray<XpRewardMatrixEntry> = [
  {
    id: 'bible_chapter_read',
    label: 'Leitura de capítulo bíblico',
    baseXp: 12,
    completionCriterion: 'Marcar capítulo como lido após leitura efetiva.',
    qualityCriterion: 'Versículos visitados / interação confirmada.',
    repeatLimit: '1x por capítulo (primeira conclusão)',
    idempotentKeyPattern: 'readChapterIds:{chapterId}',
    recurrence: 'unica',
    antiFarmingRule: 'Releituras continuam livres e contam no histórico, sem XP repetido.',
  },
  {
    id: 'school_nt_lesson_first',
    label: 'Aula da Escola Bíblica (NT)',
    baseXp: 25,
    completionCriterion: 'Percorrer etapas da lição e responder avaliação.',
    qualityCriterion: 'Verificação concluída (com opção "Não sei" honesta).',
    repeatLimit: '1x por lição concluída',
    idempotentKeyPattern: 'completedUnitIds:{lessonId}',
    recurrence: 'unica',
    antiFarmingRule: 'Conclusões anteriores são preservadas e nunca premiadas duas vezes.',
  },
  {
    id: 'school_at_study_first',
    label: 'Estudo da Escola Bíblica (AT)',
    baseXp: 20,
    completionCriterion: 'Concluir estudo estruturado do livro e verificação.',
    qualityCriterion: 'Resposta registrada na checagem rápida do estudo.',
    repeatLimit: '1x por estudo concluído',
    idempotentKeyPattern: 'completedUnitIds:{studyId}',
    recurrence: 'unica',
    antiFarmingRule: 'Mesma chave idempotente entre Escola AT e Livros Bíblicos.',
  },
  {
    id: 'quiz_correct',
    label: 'Questão correta em Quiz',
    baseXp: 8,
    completionCriterion: 'Alternativa correta confirmada.',
    qualityCriterion: 'Acerto real; erro e "Não sei" concedem 0 XP.',
    repeatLimit: '1x por questão a cada 24h',
    idempotentKeyPattern: 'rewardedQuestionAt:{questionId}',
    recurrence: 'recorrente_controlada',
    antiFarmingRule: 'Cooldown de 24h bloqueia repetição imediata da mesma questão.',
  },
  {
    id: 'quiz_review_fixation',
    label: 'Revisão espaçada / Teste de Fixação',
    baseXp: 12,
    completionCriterion: 'Acerto em revisão programada ou fixação de ponto fraco.',
    qualityCriterion: 'Retenção comprovada após intervalo.',
    repeatLimit: '1x por questão a cada 24h',
    idempotentKeyPattern: 'rewardedQuestionAt:{questionId}',
    recurrence: 'recorrente_controlada',
    antiFarmingRule: 'Valoriza recuperação de "Não sei" e erros sem permitir loop no mesmo dia.',
  },
  {
    id: 'quiz_daily',
    label: 'Pergunta do Dia',
    baseXp: 10,
    completionCriterion: 'Resposta correta à pergunta adaptativa diária.',
    qualityCriterion: 'Apenas 1 recompensa por data civil.',
    repeatLimit: '1x por dia',
    idempotentKeyPattern: 'dailyQuestionDate:{YYYY-MM-DD}',
    recurrence: 'recorrente_controlada',
    antiFarmingRule: 'Bloqueio estrito por data civil local do perfil.',
  },
  {
    id: 'bible_lab_study',
    label: 'Estudo no Laboratório Bíblico',
    baseXp: 8,
    completionCriterion: 'Concluir estudo estruturado com verificação.',
    qualityCriterion: 'Verificação obrigatória (`verified: true`).',
    repeatLimit: '1x por estudo',
    idempotentKeyPattern: 'study:bible_lab:{id}',
    recurrence: 'unica',
    antiFarmingRule: 'Bloqueia cliques vazios e chaves legadas `lab-{id}`.',
  },
  {
    id: 'perspective_study',
    label: 'Estudo em Perspectivas Teológicas',
    baseXp: 8,
    completionCriterion: 'Explorar comparação doutrinária e confirmar leitura.',
    qualityCriterion: 'Verificação obrigatória.',
    repeatLimit: '1x por tema',
    idempotentKeyPattern: 'study:perspective:{id}',
    recurrence: 'unica',
    antiFarmingRule: 'Deduplicado contra `exploredPerspectiveIds`.',
  },
  {
    id: 'character_study',
    label: 'Estudo de Personagem Bíblico',
    baseXp: 8,
    completionCriterion: 'Estudar perfil e concluir verificação contextual.',
    qualityCriterion: 'Resposta válida na verificação.',
    repeatLimit: '1x por personagem',
    idempotentKeyPattern: 'study:character:{normId}',
    recurrence: 'unica',
    antiFarmingRule: 'Deduplicado entre Personagens, Mundo Bíblico e popovers.',
  },
  {
    id: 'term_mastery',
    label: 'Domínio de Termo Teológico',
    baseXp: 6,
    completionCriterion: 'Concluir verificação ou acerto de termo.',
    qualityCriterion: 'Verificação obrigatória.',
    repeatLimit: '1x por termo',
    idempotentKeyPattern: 'study:term:{normId}',
    recurrence: 'unica',
    antiFarmingRule: 'Deduplicado entre Glossário e popovers `RichBibleText`.',
  },
  {
    id: 'atlas_location_study',
    label: 'Estudo no Atlas Bíblico',
    baseXp: 6,
    completionCriterion: 'Confirmar contexto geográfico da localidade.',
    qualityCriterion: 'Verificação obrigatória.',
    repeatLimit: '1x por cidade/região',
    idempotentKeyPattern: 'study:city|place_region:{normId}',
    recurrence: 'unica',
    antiFarmingRule: 'Abrir pino no mapa sem estudo verificado concede 0 XP.',
  },
  {
    id: 'world_history_study',
    label: 'Contexto Histórico / Civilização',
    baseXp: 7,
    completionCriterion: 'Concluir checagem de período ou civilização.',
    qualityCriterion: 'Verificação obrigatória.',
    repeatLimit: '1x por item',
    idempotentKeyPattern: 'study:civilization|event_period:{normId}',
    recurrence: 'unica',
    antiFarmingRule: 'Chave normalizada sem acentos em `rewardedActionIds`.',
  },
  {
    id: 'original_word_study',
    label: 'Palavra em Idioma Original',
    baseXp: 6,
    completionCriterion: 'Confirmar idioma e sentido principal.',
    qualityCriterion: 'Verificação obrigatória.',
    repeatLimit: '1x por palavra',
    idempotentKeyPattern: 'study:original_word:{normId}',
    recurrence: 'unica',
    antiFarmingRule: 'Deduplicado entre Idiomas Originais e popovers.',
  },
  {
    id: 'book_overview_study',
    label: 'Panorama de Livro Bíblico',
    baseXp: 8,
    completionCriterion: 'Concluir ficha contextual do livro.',
    qualityCriterion: 'Verificação obrigatória.',
    repeatLimit: '1x por livro',
    idempotentKeyPattern: 'study:book:{bookId}',
    recurrence: 'unica',
    antiFarmingRule: 'Deduplicado contra `studiedBookIds`.',
  },
  {
    id: 'ministry_sermon_or_sim',
    label: 'Formação Ministerial (Sermão / Oratória / Dons)',
    baseXp: 15,
    completionCriterion: 'Criar esboço estruturado, simulação de aula ou concluir quiz.',
    qualityCriterion: 'Campos essenciais preenchidos ou quiz concluído.',
    repeatLimit: 'Controlado por ação/data',
    idempotentKeyPattern: 'ministry:{actionId}',
    recurrence: 'recorrente_controlada',
    antiFarmingRule: 'Sem recompensa por abrir editor vazio.',
  },
  {
    id: 'daily_proverb_or_psalm',
    label: 'Devocional diário (Provérbios / Salmo / Oração)',
    baseXp: 10,
    completionCriterion: 'Concluir leitura/oração do dia.',
    qualityCriterion: 'Ação registrada por data civil.',
    repeatLimit: '1x por dia / oração',
    idempotentKeyPattern: 'proverbs|psalm|prayer:{key}',
    recurrence: 'recorrente_controlada',
    antiFarmingRule: 'Impede desmarcar e remarcar para acumular XP.',
  },
  {
    id: 'bibliomancy_applied',
    label: 'Bibliomancia aplicada',
    baseXp: 8,
    completionCriterion: 'Registrar aplicação prática da passagem.',
    qualityCriterion: 'Ação única por passagem.',
    repeatLimit: '1x por passagem',
    idempotentKeyPattern: 'biblio-applied-{id}',
    recurrence: 'unica',
    antiFarmingRule: 'Bloqueia toggle repetido via `rewardedActionIds`.',
  },
  {
    id: 'achievement_unlock',
    label: 'Desbloqueio de Conquista',
    baseXp: 20,
    completionCriterion: 'Critério real verificado pelo catálogo de conquistas.',
    qualityCriterion: 'Requisito auditado sobre estado real.',
    repeatLimit: '1x por conquista',
    idempotentKeyPattern: 'unlockedAchievementIds:{achievementId}',
    recurrence: 'unica',
    antiFarmingRule: 'Limite de 400 conquistas sincronizado com `firestore.rules`.',
  },
];

/**
 * Ensures new profiles or migrated profiles stamp `xpRuleVersion` while NEVER altering
 * or resetting existing historical XP or `xpHistory`.
 */
export function stampXpRuleVersionIfMissing(state: { xpRuleVersion?: string }): string {
  return state.xpRuleVersion || XP_RULE_VERSION;
}
