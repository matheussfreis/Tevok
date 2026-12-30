/**
 * TEVOK v0.6.3 — Pure Quality, Bug Reporting, Async Support & App Rating Engine
 *
 * Strictly side-effect-free domain types, sanitization, validation rules,
 * prompt eligibility guards, and honest real-data analytics aggregations.
 *
 * Principles:
 *  - Zero simulated metrics: averages and resolution/wait times return `null`
 *    when real timestamps/samples do not exist (rendered as INDISPONÍVEL).
 *  - Strictly asynchronous support: zero chatbot/instant-reply assumptions.
 *  - Balanced app rating experience: equal weight to positive & negative reasons,
 *    zero rewards or positive nudges, never interrupts active study/reading/prayer.
 *  - Security separation: internal admin notes are typed separately and stored
 *    in dedicated admin-only subcollections, never on user-readable documents.
 */

export type BugReportCategory =
  | 'travamento'
  | 'erro_visual'
  | 'dados_progresso'
  | 'audio_midia'
  | 'ranking_conquistas'
  | 'perfil_conta'
  | 'outro';

export type BugReportStatus =
  | 'novo'
  | 'em_analise'
  | 'em_correcao'
  | 'resolvido'
  | 'nao_reproduzido';

export type QualityPriority = 'baixa' | 'media' | 'alta' | 'critica';

export interface BugTechnicalMetadata {
  readonly appVersion: string;
  readonly module: string;
  readonly viewport: string;
  readonly platformSummary: string;
  readonly online: boolean;
  readonly capturedAtIso: string;
}

/**
 * User-visible Bug Report document (`/bug_reports/{reportId}`).
 * Deliberately excludes any internal admin notes (stored in admin-only subcollection).
 */
export interface BugReportRecord {
  readonly id: string;
  readonly ownerUid: string;
  readonly reporterName: string;
  readonly module: string;
  readonly category: BugReportCategory;
  readonly title: string;
  readonly description: string;
  readonly evidenceNote: string;
  readonly status: BugReportStatus;
  readonly priority: QualityPriority;
  readonly technicalMeta: BugTechnicalMetadata;
  readonly publicResolutionNote: string;
  readonly createdAtIso: string;
  readonly updatedAtIso: string;
  readonly resolvedAtIso: string | null;
  readonly lastUpdatedByUid: string | null;
  readonly lastUpdatedByName: string | null;
}

export interface AdminInternalNoteRecord {
  readonly id: string;
  readonly parentType: 'bug' | 'support';
  readonly parentId: string;
  readonly authorUid: string;
  readonly authorName: string;
  readonly body: string;
  readonly createdAtIso: string;
}

export type SupportTicketCategory =
  | 'conta_perfil'
  | 'funcionalidades'
  | 'estudos'
  | 'conquistas_rankings'
  | 'problemas_tecnicos'
  | 'outros';

export type SupportTicketStatus =
  | 'recebido'
  | 'aguardando_analise'
  | 'em_atendimento'
  | 'aguardando_usuario'
  | 'concluido';

export interface SupportServiceRating {
  readonly stars: 0 | 1 | 2 | 3 | 4 | 5;
  readonly comment: string;
  readonly reasonTags: readonly string[];
  readonly ratedAtIso: string;
  readonly updatedAtIso: string;
}

export interface SupportTicketMessage {
  readonly id: string;
  readonly ticketId: string;
  readonly authorRole: 'user' | 'staff';
  readonly authorUid: string;
  readonly authorName: string;
  readonly body: string;
  readonly createdAtIso: string;
}

/**
 * User-visible Async Support Ticket (`/support_tickets/{ticketId}`).
 * Internal notes are isolated in `/support_tickets/{ticketId}/internal_notes/{noteId}`.
 */
export interface SupportTicketRecord {
  readonly id: string;
  readonly ownerUid: string;
  readonly requesterName: string;
  readonly category: SupportTicketCategory;
  readonly subject: string;
  readonly message: string;
  readonly status: SupportTicketStatus;
  readonly priority: QualityPriority;
  readonly appVersion: string;
  readonly staffReplyCount: number;
  readonly userReplyCount: number;
  readonly lastReplyRole: 'user' | 'staff' | null;
  readonly lastReplyAtIso: string | null;
  readonly firstStaffReplyAtIso: string | null;
  readonly resolvedAtIso: string | null;
  readonly assignedStaffUid: string | null;
  readonly assignedStaffName: string | null;
  readonly userUnreadUpdate: boolean;
  readonly serviceRating: SupportServiceRating | null;
  readonly createdAtIso: string;
  readonly updatedAtIso: string;
}

export type AppReviewReasonId =
  | 'facilidade_uso'
  | 'qualidade_estudos'
  | 'organizacao_conteudos'
  | 'experiencia_visual'
  | 'conquistas_evolucao'
  | 'desempenho_estabilidade'
  | 'dificuldade_uso'
  | 'problemas_encontrados'
  | 'outros';

export interface AppReviewReasonOption {
  readonly id: AppReviewReasonId;
  readonly label: string;
  readonly sentiment: 'positivo' | 'neutro' | 'critico';
}

export const MAX_APP_REVIEW_REASONS = 3;

export const APP_REVIEW_REASONS: readonly AppReviewReasonOption[] = [
  { id: 'facilidade_uso', label: 'Facilidade de utilização', sentiment: 'positivo' },
  { id: 'qualidade_estudos', label: 'Qualidade dos estudos', sentiment: 'positivo' },
  { id: 'organizacao_conteudos', label: 'Organização dos conteúdos', sentiment: 'positivo' },
  { id: 'experiencia_visual', label: 'Experiência visual', sentiment: 'positivo' },
  { id: 'conquistas_evolucao', label: 'Sistema de conquistas e evolução', sentiment: 'positivo' },
  { id: 'desempenho_estabilidade', label: 'Desempenho e estabilidade', sentiment: 'neutro' },
  { id: 'dificuldade_uso', label: 'Dificuldade de utilização', sentiment: 'critico' },
  { id: 'problemas_encontrados', label: 'Problemas encontrados', sentiment: 'critico' },
  { id: 'outros', label: 'Outros', sentiment: 'neutro' },
];

export const SUPPORT_RATING_TAGS: readonly { id: string; label: string }[] = [
  { id: 'clareza', label: 'Resposta clara e objetiva' },
  { id: 'resolvido', label: 'Problema ou dúvida resolvida' },
  { id: 'cordialidade', label: 'Atendimento respeitoso' },
  { id: 'demora', label: 'Tempo de resposta elevado' },
  { id: 'incompleto', label: 'Orientação incompleta' },
  { id: 'outro', label: 'Outro motivo' },
];

export interface AppReviewRecord {
  readonly uid: string;
  readonly reviewerName: string;
  readonly stars: 0 | 1 | 2 | 3 | 4 | 5;
  readonly reasons: readonly AppReviewReasonId[];
  readonly comment: string;
  readonly appVersion: string;
  readonly createdAtIso: string;
  readonly updatedAtIso: string;
}

export type AppReviewPromptStatus = 'eligible' | 'snoozed' | 'dismissed' | 'rated';

export interface AppReviewPromptState {
  readonly status: AppReviewPromptStatus;
  readonly snoozedUntilIso?: string;
  readonly dismissedAtIso?: string;
  readonly ratedAtIso?: string;
  readonly lastPromptedAtIso?: string;
  readonly promptCount: number;
}

export const BUG_MODULE_OPTIONS: readonly { id: string; label: string }[] = [
  { id: 'inicio', label: 'Início / Painel Principal' },
  { id: 'biblia', label: 'Leitor Bíblico' },
  { id: 'escola', label: 'Escola Bíblica (AT / NT)' },
  { id: 'quizzes', label: 'Quizzes & Revisão Espaçada' },
  { id: 'formacao_crista', label: 'Formação Cristã & Jornadas' },
  { id: 'dons', label: 'Dons Espirituais' },
  { id: 'pregador_oratoria', label: 'Pregação & Oratória' },
  { id: 'gamificacao_ranking', label: 'Ranks, Conquistas & Ranking' },
  { id: 'perfil_molduras', label: 'Perfil, Fotos & Molduras' },
  { id: 'colecionaveis', label: 'Colecionáveis & Flashcards' },
  { id: 'configuracoes_sinc', label: 'Configurações, Conta & Sincronização' },
  { id: 'outro', label: 'Outro módulo' },
];

export const BUG_CATEGORY_LABELS: Record<BugReportCategory, string> = {
  travamento: 'Travamento ou tela congelada',
  erro_visual: 'Erro visual ou layout quebrado',
  dados_progresso: 'Progresso, XP ou dados não salvos',
  audio_midia: 'Áudio, som ou imagem',
  ranking_conquistas: 'Ranking, conquistas ou molduras',
  perfil_conta: 'Perfil, login ou troca de perfil',
  outro: 'Outro problema técnico',
};

export const BUG_STATUS_LABELS: Record<BugReportStatus, string> = {
  novo: 'Novo',
  em_analise: 'Em análise',
  em_correcao: 'Em correção',
  resolvido: 'Resolvido',
  nao_reproduzido: 'Não reproduzido',
};

export const PRIORITY_LABELS: Record<QualityPriority, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
  critica: 'Crítica',
};

export const SUPPORT_CATEGORY_LABELS: Record<SupportTicketCategory, string> = {
  conta_perfil: 'Conta e perfil',
  funcionalidades: 'Funcionalidades do app',
  estudos: 'Estudos e conteúdos bíblicos',
  conquistas_rankings: 'Conquistas, ranks e molduras',
  problemas_tecnicos: 'Problemas técnicos',
  outros: 'Outros assuntos',
};

export const SUPPORT_STATUS_LABELS: Record<SupportTicketStatus, string> = {
  recebido: 'Recebido',
  aguardando_analise: 'Aguardando análise',
  em_atendimento: 'Em atendimento',
  aguardando_usuario: 'Aguardando resposta do usuário',
  concluido: 'Concluído',
};

export function createDefaultAppReviewPromptState(): AppReviewPromptState {
  return {
    status: 'eligible',
    promptCount: 0,
  };
}

export function normalizeAppReviewPromptState(raw: unknown): AppReviewPromptState {
  if (!raw || typeof raw !== 'object') return createDefaultAppReviewPromptState();
  const obj = raw as Record<string, unknown>;
  const statusRaw = obj.status;
  const status: AppReviewPromptStatus =
    statusRaw === 'snoozed' || statusRaw === 'dismissed' || statusRaw === 'rated'
      ? statusRaw
      : 'eligible';
  const promptCount =
    typeof obj.promptCount === 'number' && Number.isFinite(obj.promptCount)
      ? Math.max(0, Math.min(20, Math.floor(obj.promptCount)))
      : 0;
  return {
    status,
    ...(typeof obj.snoozedUntilIso === 'string' && obj.snoozedUntilIso
      ? { snoozedUntilIso: obj.snoozedUntilIso.slice(0, 40) }
      : {}),
    ...(typeof obj.dismissedAtIso === 'string' && obj.dismissedAtIso
      ? { dismissedAtIso: obj.dismissedAtIso.slice(0, 40) }
      : {}),
    ...(typeof obj.ratedAtIso === 'string' && obj.ratedAtIso
      ? { ratedAtIso: obj.ratedAtIso.slice(0, 40) }
      : {}),
    ...(typeof obj.lastPromptedAtIso === 'string' && obj.lastPromptedAtIso
      ? { lastPromptedAtIso: obj.lastPromptedAtIso.slice(0, 40) }
      : {}),
    promptCount,
  };
}

const REVIEW_COOLDOWN_DAYS = 14;
const REVIEW_SNOOZE_DAYS = 10;
const REVIEW_MAX_PROMPTS = 3;

/**
 * Decides whether to show the discreet General App Rating modal.
 * Strictly guards against:
 *  - Interrupting active lessons, quizzes, Bible reading, prayers, or open modals
 *  - Re-asking users who already rated or clicked "Não perguntar novamente"
 *  - Repeating within cooldown/snooze windows or asking brand-new users immediately
 */
export function shouldShowAppReviewPrompt(params: {
  readonly promptState?: AppReviewPromptState | null;
  readonly hasSubmittedReview?: boolean;
  readonly isCalmHomeContext: boolean;
  readonly activeStudyDaysCount: number;
  readonly completedActivitiesCount: number;
  readonly nowMs?: number;
}): boolean {
  if (!params.isCalmHomeContext) return false;
  if (params.hasSubmittedReview) return false;

  const state = normalizeAppReviewPromptState(params.promptState);
  if (state.status === 'rated' || state.status === 'dismissed') return false;
  if (state.promptCount >= REVIEW_MAX_PROMPTS) return false;

  // Require minimum organic usage before ever inviting feedback
  if (params.activeStudyDaysCount < 2 && params.completedActivitiesCount < 3) {
    return false;
  }

  const nowMs = params.nowMs ?? Date.now();
  if (state.status === 'snoozed' && state.snoozedUntilIso) {
    const snoozeMs = Date.parse(state.snoozedUntilIso);
    if (Number.isFinite(snoozeMs) && nowMs < snoozeMs) return false;
  }

  if (state.lastPromptedAtIso) {
    const lastMs = Date.parse(state.lastPromptedAtIso);
    if (Number.isFinite(lastMs) && nowMs - lastMs < REVIEW_COOLDOWN_DAYS * 86_400_000) {
      return false;
    }
  }

  return true;
}

export function buildSnoozedAppReviewPromptState(
  prev: AppReviewPromptState | undefined,
  nowMs = Date.now(),
): AppReviewPromptState {
  const base = normalizeAppReviewPromptState(prev);
  return {
    ...base,
    status: 'snoozed',
    snoozedUntilIso: new Date(nowMs + REVIEW_SNOOZE_DAYS * 86_400_000).toISOString(),
    lastPromptedAtIso: new Date(nowMs).toISOString(),
    promptCount: Math.min(20, base.promptCount + 1),
  };
}

export function buildDismissedAppReviewPromptState(
  prev: AppReviewPromptState | undefined,
  nowMs = Date.now(),
): AppReviewPromptState {
  const base = normalizeAppReviewPromptState(prev);
  return {
    ...base,
    status: 'dismissed',
    dismissedAtIso: new Date(nowMs).toISOString(),
    lastPromptedAtIso: new Date(nowMs).toISOString(),
    promptCount: Math.min(20, base.promptCount + 1),
  };
}

export function buildRatedAppReviewPromptState(
  prev: AppReviewPromptState | undefined,
  nowMs = Date.now(),
): AppReviewPromptState {
  const base = normalizeAppReviewPromptState(prev);
  return {
    ...base,
    status: 'rated',
    ratedAtIso: new Date(nowMs).toISOString(),
    lastPromptedAtIso: new Date(nowMs).toISOString(),
  };
}

export function sanitizeStarRating(value: number): 0 | 1 | 2 | 3 | 4 | 5 {
  if (!Number.isFinite(value)) return 0;
  const clamped = Math.max(0, Math.min(5, Math.round(value)));
  return clamped as 0 | 1 | 2 | 3 | 4 | 5;
}

const VALID_REVIEW_REASON_SET = new Set<string>(APP_REVIEW_REASONS.map((r) => r.id));

export function sanitizeAppReviewReasons(reasons: readonly string[]): AppReviewReasonId[] {
  const out: AppReviewReasonId[] = [];
  const seen = new Set<string>();
  for (const r of reasons) {
    if (typeof r !== 'string') continue;
    if (!VALID_REVIEW_REASON_SET.has(r) || seen.has(r)) continue;
    seen.add(r);
    out.push(r as AppReviewReasonId);
    if (out.length >= MAX_APP_REVIEW_REASONS) break;
  }
  return out;
}

/**
 * Support service rating guard:
 * A user may ONLY rate a support ticket after the team has actually replied
 * AND the ticket has reached `concluido`.
 */
export function canRateSupportTicket(ticket: Pick<SupportTicketRecord, 'status' | 'staffReplyCount' | 'firstStaffReplyAtIso'>): boolean {
  if (ticket.status !== 'concluido') return false;
  return ticket.staffReplyCount >= 1 || Boolean(ticket.firstStaffReplyAtIso);
}

export function collectSafeTechnicalMetadata(params: {
  readonly appVersion: string;
  readonly module: string;
}): BugTechnicalMetadata {
  const viewport =
    typeof window !== 'undefined'
      ? `${window.innerWidth}x${window.innerHeight}`
      : 'indisponivel';
  const online = typeof navigator !== 'undefined' ? Boolean(navigator.onLine) : true;
  let platformSummary = 'Web';
  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
    const os = /Android/i.test(ua)
      ? 'Android'
      : /iPhone|iPad|iPod/i.test(ua)
        ? 'iOS'
        : /Windows/i.test(ua)
          ? 'Windows'
          : /Mac OS X/i.test(ua)
            ? 'macOS'
            : /Linux/i.test(ua)
              ? 'Linux'
              : 'Outro OS';
    platformSummary = `${isMobile ? 'Mobile' : 'Desktop'} · ${os}`;
  }
  return {
    appVersion: params.appVersion.slice(0, 24),
    module: params.module.slice(0, 60),
    viewport: viewport.slice(0, 24),
    platformSummary: platformSummary.slice(0, 60),
    online,
    capturedAtIso: new Date().toISOString(),
  };
}

function diffHoursPositive(startIso: string | null | undefined, endIso: string | null | undefined): number | null {
  if (!startIso || !endIso) return null;
  const start = Date.parse(startIso);
  const end = Date.parse(endIso);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return null;
  return (end - start) / 3_600_000;
}

export interface BugReportsAnalytics {
  readonly total: number;
  readonly newPendingCount: number;
  readonly openActiveCount: number;
  readonly resolvedCount: number;
  readonly byStatus: Record<BugReportStatus, number>;
  readonly byPriority: Record<QualityPriority, number>;
  readonly byModule: Array<{ module: string; count: number }>;
  /** Real average hours from creation to resolution. Strictly null when no real data exists. */
  readonly avgResolutionHours: number | null;
  readonly resolvedSampleSize: number;
}

export function computeBugReportsAnalytics(
  reports: readonly BugReportRecord[],
): BugReportsAnalytics {
  const byStatus: Record<BugReportStatus, number> = {
    novo: 0,
    em_analise: 0,
    em_correcao: 0,
    resolvido: 0,
    nao_reproduzido: 0,
  };
  const byPriority: Record<QualityPriority, number> = {
    baixa: 0,
    media: 0,
    alta: 0,
    critica: 0,
  };
  const moduleCounts = new Map<string, number>();
  const resolutionDurations: number[] = [];

  for (const r of reports) {
    byStatus[r.status] = (byStatus[r.status] ?? 0) + 1;
    byPriority[r.priority] = (byPriority[r.priority] ?? 0) + 1;
    const mod = r.module || 'outro';
    moduleCounts.set(mod, (moduleCounts.get(mod) ?? 0) + 1);
    if (r.status === 'resolvido') {
      const hrs = diffHoursPositive(r.createdAtIso, r.resolvedAtIso);
      if (hrs !== null) resolutionDurations.push(hrs);
    }
  }

  const byModule = Array.from(moduleCounts.entries())
    .map(([module, count]) => ({ module, count }))
    .sort((a, b) => b.count - a.count);

  const avgResolutionHours =
    resolutionDurations.length > 0
      ? Number(
          (
            resolutionDurations.reduce((acc, h) => acc + h, 0) / resolutionDurations.length
          ).toFixed(1),
        )
      : null;

  return {
    total: reports.length,
    newPendingCount: byStatus.novo,
    openActiveCount: byStatus.novo + byStatus.em_analise + byStatus.em_correcao,
    resolvedCount: byStatus.resolvido,
    byStatus,
    byPriority,
    byModule,
    avgResolutionHours,
    resolvedSampleSize: resolutionDurations.length,
  };
}

export interface SupportAnalytics {
  readonly total: number;
  readonly pendingCount: number;
  readonly inProgressCount: number;
  readonly concludedCount: number;
  readonly byStatus: Record<SupportTicketStatus, number>;
  readonly byCategory: Array<{ category: SupportTicketCategory; label: string; count: number }>;
  /** Real average hours until first staff reply. Strictly null when no real replies exist. */
  readonly avgFirstResponseHours: number | null;
  /** Real average hours until conclusion. Strictly null when no real concluded tickets exist. */
  readonly avgResolutionHours: number | null;
  readonly satisfaction: {
    readonly ratedCount: number;
    readonly averageStars: number | null;
    readonly distribution: Record<0 | 1 | 2 | 3 | 4 | 5, number>;
  };
}

export function computeSupportAnalytics(
  tickets: readonly SupportTicketRecord[],
): SupportAnalytics {
  const byStatus: Record<SupportTicketStatus, number> = {
    recebido: 0,
    aguardando_analise: 0,
    em_atendimento: 0,
    aguardando_usuario: 0,
    concluido: 0,
  };
  const catCounts = new Map<SupportTicketCategory, number>();
  const waitHours: number[] = [];
  const resHours: number[] = [];
  const dist: Record<0 | 1 | 2 | 3 | 4 | 5, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let starsSum = 0;
  let ratedCount = 0;

  for (const t of tickets) {
    byStatus[t.status] = (byStatus[t.status] ?? 0) + 1;
    catCounts.set(t.category, (catCounts.get(t.category) ?? 0) + 1);

    const w = diffHoursPositive(t.createdAtIso, t.firstStaffReplyAtIso);
    if (w !== null) waitHours.push(w);

    if (t.status === 'concluido') {
      const r = diffHoursPositive(t.createdAtIso, t.resolvedAtIso);
      if (r !== null) resHours.push(r);
    }

    if (t.serviceRating) {
      const s = sanitizeStarRating(t.serviceRating.stars);
      dist[s] += 1;
      starsSum += s;
      ratedCount += 1;
    }
  }

  const byCategory = Array.from(catCounts.entries())
    .map(([category, count]) => ({
      category,
      label: SUPPORT_CATEGORY_LABELS[category] ?? category,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    total: tickets.length,
    pendingCount: byStatus.recebido + byStatus.aguardando_analise,
    inProgressCount: byStatus.em_atendimento + byStatus.aguardando_usuario,
    concludedCount: byStatus.concluido,
    byStatus,
    byCategory,
    avgFirstResponseHours:
      waitHours.length > 0
        ? Number((waitHours.reduce((a, b) => a + b, 0) / waitHours.length).toFixed(1))
        : null,
    avgResolutionHours:
      resHours.length > 0
        ? Number((resHours.reduce((a, b) => a + b, 0) / resHours.length).toFixed(1))
        : null,
    satisfaction: {
      ratedCount,
      averageStars: ratedCount > 0 ? Number((starsSum / ratedCount).toFixed(2)) : null,
      distribution: dist,
    },
  };
}

export interface AppReviewsAnalytics {
  readonly totalReviews: number;
  readonly averageStars: number | null;
  readonly distribution: Record<0 | 1 | 2 | 3 | 4 | 5, number>;
  readonly topReasons: Array<{
    id: AppReviewReasonId;
    label: string;
    sentiment: 'positivo' | 'neutro' | 'critico';
    count: number;
    sharePercent: number;
  }>;
  readonly timelineByMonth: Array<{ monthKey: string; count: number; avgStars: number }>;
  readonly commentsCount: number;
  readonly promptedUsersCount: number | null;
  readonly participationRatePercent: number | null;
}

export function computeAppReviewsAnalytics(
  reviews: readonly AppReviewRecord[],
  promptedUsersCount?: number | null,
): AppReviewsAnalytics {
  const dist: Record<0 | 1 | 2 | 3 | 4 | 5, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const reasonCounts = new Map<AppReviewReasonId, number>();
  const monthBuckets = new Map<string, { sum: number; count: number }>();
  let sumStars = 0;
  let commentsCount = 0;

  for (const rev of reviews) {
    const s = sanitizeStarRating(rev.stars);
    dist[s] += 1;
    sumStars += s;
    if (rev.comment && rev.comment.trim().length > 0) commentsCount += 1;

    for (const reasonId of rev.reasons) {
      reasonCounts.set(reasonId, (reasonCounts.get(reasonId) ?? 0) + 1);
    }

    const monthKey = typeof rev.updatedAtIso === 'string' && rev.updatedAtIso.length >= 7
      ? rev.updatedAtIso.slice(0, 7)
      : 'sem-data';
    const b = monthBuckets.get(monthKey) ?? { sum: 0, count: 0 };
    b.sum += s;
    b.count += 1;
    monthBuckets.set(monthKey, b);
  }

  const topReasons = APP_REVIEW_REASONS.map((opt) => {
    const count = reasonCounts.get(opt.id) ?? 0;
    const sharePercent =
      reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return {
      id: opt.id,
      label: opt.label,
      sentiment: opt.sentiment,
      count,
      sharePercent,
    };
  })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);

  const timelineByMonth = Array.from(monthBuckets.entries())
    .filter(([k]) => k !== 'sem-data')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, b]) => ({
      monthKey,
      count: b.count,
      avgStars: Number((b.sum / b.count).toFixed(2)),
    }));

  const validPrompted =
    typeof promptedUsersCount === 'number' && Number.isFinite(promptedUsersCount) && promptedUsersCount > 0
      ? Math.floor(promptedUsersCount)
      : null;

  const participationRatePercent =
    validPrompted !== null
      ? Math.min(100, Number(((reviews.length / validPrompted) * 100).toFixed(1)))
      : null;

  return {
    totalReviews: reviews.length,
    averageStars: reviews.length > 0 ? Number((sumStars / reviews.length).toFixed(2)) : null,
    distribution: dist,
    topReasons,
    timelineByMonth,
    commentsCount,
    promptedUsersCount: validPrompted,
    participationRatePercent,
  };
}

export function formatDurationHoursLabel(hours: number | null | undefined): string {
  if (typeof hours !== 'number' || !Number.isFinite(hours) || hours < 0) {
    return 'INDISPONÍVEL';
  }
  if (hours < 1) {
    return `${Math.max(1, Math.round(hours * 60))} min`;
  }
  if (hours < 24) {
    return `${hours.toFixed(1).replace('.', ',')} h`;
  }
  const days = hours / 24;
  return `${days.toFixed(1).replace('.', ',')} d`;
}
