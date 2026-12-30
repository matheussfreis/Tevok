/**
 * TEVOK v0.6.3 — Cloud Firestore Quality, Bugs, Async Support & App Reviews Service
 *
 * Security & Privacy Architecture:
 *  - `/bug_reports/{reportId}`: user creates & reads OWN reports ONLY (zero internal notes on this doc).
 *  - `/bug_reports/{reportId}/internal_notes/{noteId}`: STRICTLY admin-only (`isAdmin()`).
 *  - `/support_tickets/{ticketId}`: user creates, reads OWN tickets, updates user-reply/rating-when-concluded.
 *  - `/support_tickets/{ticketId}/messages/{msgId}`: owner or support staff reads & posts replies.
 *  - `/support_tickets/{ticketId}/internal_notes/{noteId}`: STRICTLY admin/support staff only.
 *  - `/app_reviews/{uid}`: 1 review doc per authenticated user (create/update/read own; admin list).
 *  - `/app_review_prompts/{uid}`: lightweight participation tracker (1 doc per user, zero PII) for
 *    honest prompted-vs-rated participation rate in Admin Reports.
 *
 * Cost discipline:
 *  - Zero `onSnapshot` listeners and zero polling intervals.
 *  - All queries strictly bounded (`limit <= 100`).
 */

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  type AdminInternalNoteRecord,
  type AppReviewReasonId,
  type AppReviewRecord,
  type BugReportCategory,
  type BugReportRecord,
  type BugReportStatus,
  type BugTechnicalMetadata,
  canRateSupportTicket,
  collectSafeTechnicalMetadata,
  type QualityPriority,
  sanitizeAppReviewReasons,
  sanitizeStarRating,
  type SupportServiceRating,
  type SupportTicketCategory,
  type SupportTicketMessage,
  type SupportTicketRecord,
  type SupportTicketStatus,
} from '../utils/qualityFeedback';
import { APP_VERSION } from '../config/versioning';

export const BUG_REPORTS_COLLECTION = 'bug_reports';
export const SUPPORT_TICKETS_COLLECTION = 'support_tickets';
export const APP_REVIEWS_COLLECTION = 'app_reviews';
export const APP_REVIEW_PROMPTS_COLLECTION = 'app_review_prompts';

function makeClientDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

async function writeQualityAuditLog(params: {
  actorUid: string;
  module: string;
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
  targetUid?: string;
}): Promise<void> {
  try {
    const nowIso = new Date().toISOString();
    await addDoc(collection(db, 'admin_logs'), {
      actorUid: params.actorUid,
      category: 'admin',
      module: params.module.slice(0, 60),
      severity: 'info',
      action: params.action.slice(0, 80),
      resourceType: params.resourceType.slice(0, 40),
      resourceId: params.resourceId.slice(0, 128),
      ...(params.targetUid ? { targetUid: params.targetUid.slice(0, 128) } : {}),
      result: 'success',
      summary: params.summary.slice(0, 400),
      createdAtIso: nowIso,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit log
  }
}

// ============================================================================
// 1. BUG REPORTS
// ============================================================================

function parseBugReportDoc(id: string, d: Record<string, unknown>): BugReportRecord {
  const metaRaw = (d.technicalMeta && typeof d.technicalMeta === 'object'
    ? d.technicalMeta
    : {}) as Record<string, unknown>;
  return {
    id,
    ownerUid: typeof d.ownerUid === 'string' ? d.ownerUid : '',
    reporterName: typeof d.reporterName === 'string' ? d.reporterName : 'Estudante',
    module: typeof d.module === 'string' ? d.module : 'outro',
    category: (typeof d.category === 'string' ? d.category : 'outro') as BugReportCategory,
    title: typeof d.title === 'string' ? d.title : '',
    description: typeof d.description === 'string' ? d.description : '',
    evidenceNote: typeof d.evidenceNote === 'string' ? d.evidenceNote : '',
    status: (typeof d.status === 'string' ? d.status : 'novo') as BugReportStatus,
    priority: (typeof d.priority === 'string' ? d.priority : 'media') as QualityPriority,
    technicalMeta: {
      appVersion: typeof metaRaw.appVersion === 'string' ? metaRaw.appVersion : APP_VERSION,
      module: typeof metaRaw.module === 'string' ? metaRaw.module : 'outro',
      viewport: typeof metaRaw.viewport === 'string' ? metaRaw.viewport : 'indisponivel',
      platformSummary: typeof metaRaw.platformSummary === 'string' ? metaRaw.platformSummary : 'Web',
      online: typeof metaRaw.online === 'boolean' ? metaRaw.online : true,
      capturedAtIso: typeof metaRaw.capturedAtIso === 'string' ? metaRaw.capturedAtIso : '',
    },
    publicResolutionNote:
      typeof d.publicResolutionNote === 'string' ? d.publicResolutionNote : '',
    createdAtIso: typeof d.createdAtIso === 'string' ? d.createdAtIso : '',
    updatedAtIso: typeof d.updatedAtIso === 'string' ? d.updatedAtIso : '',
    resolvedAtIso: typeof d.resolvedAtIso === 'string' && d.resolvedAtIso ? d.resolvedAtIso : null,
    lastUpdatedByUid:
      typeof d.lastUpdatedByUid === 'string' && d.lastUpdatedByUid ? d.lastUpdatedByUid : null,
    lastUpdatedByName:
      typeof d.lastUpdatedByName === 'string' && d.lastUpdatedByName ? d.lastUpdatedByName : null,
  };
}

export async function createBugReport(params: {
  ownerUid: string;
  reporterName: string;
  module: string;
  category: BugReportCategory;
  title: string;
  description: string;
  evidenceNote?: string;
}): Promise<BugReportRecord> {
  const cleanTitle = params.title.trim().slice(0, 140);
  const cleanDesc = params.description.trim().slice(0, 1600);
  if (cleanTitle.length < 4 || cleanDesc.length < 10) {
    throw new Error('Descreva o problema com título e detalhes suficientes para análise.');
  }

  const id = makeClientDocId('bug');
  const nowIso = new Date().toISOString();
  const technicalMeta: BugTechnicalMetadata = collectSafeTechnicalMetadata({
    appVersion: APP_VERSION,
    module: params.module,
  });

  const payload = {
    ownerUid: params.ownerUid,
    reporterName: (params.reporterName || 'Estudante Tevok').trim().slice(0, 60),
    module: params.module.slice(0, 60),
    category: params.category,
    title: cleanTitle,
    description: cleanDesc,
    evidenceNote: (params.evidenceNote ?? '').trim().slice(0, 600),
    status: 'novo' as BugReportStatus,
    priority: 'media' as QualityPriority,
    technicalMeta,
    publicResolutionNote: '',
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
    resolvedAtIso: '',
    lastUpdatedByUid: '',
    lastUpdatedByName: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, BUG_REPORTS_COLLECTION, id), payload);
  return parseBugReportDoc(id, payload);
}

export async function listMyBugReports(ownerUid: string, maxItems = 30): Promise<BugReportRecord[]> {
  if (!ownerUid) return [];
  const q = query(
    collection(db, BUG_REPORTS_COLLECTION),
    where('ownerUid', '==', ownerUid),
    limit(Math.min(50, maxItems)),
  );
  const snap = await getDocs(q);
  const rows: BugReportRecord[] = [];
  snap.forEach((d) => rows.push(parseBugReportDoc(d.id, d.data() as Record<string, unknown>)));
  return rows.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
}

export async function listAllBugReportsAdmin(maxItems = 100): Promise<BugReportRecord[]> {
  const q = query(
    collection(db, BUG_REPORTS_COLLECTION),
    orderBy('createdAtIso', 'desc'),
    limit(Math.min(100, maxItems)),
  );
  const snap = await getDocs(q);
  const rows: BugReportRecord[] = [];
  snap.forEach((d) => rows.push(parseBugReportDoc(d.id, d.data() as Record<string, unknown>)));
  return rows;
}

export async function updateBugReportAdmin(params: {
  reportId: string;
  status: BugReportStatus;
  priority: QualityPriority;
  publicResolutionNote?: string;
  actorUid: string;
  actorName: string;
  previousResolvedAtIso?: string | null;
}): Promise<void> {
  const nowIso = new Date().toISOString();
  const resolvedAtIso =
    params.status === 'resolvido'
      ? params.previousResolvedAtIso || nowIso
      : '';

  await updateDoc(doc(db, BUG_REPORTS_COLLECTION, params.reportId), {
    status: params.status,
    priority: params.priority,
    publicResolutionNote: (params.publicResolutionNote ?? '').trim().slice(0, 600),
    updatedAtIso: nowIso,
    resolvedAtIso,
    lastUpdatedByUid: params.actorUid.slice(0, 128),
    lastUpdatedByName: (params.actorName || 'Equipe Tevok').trim().slice(0, 60),
    updatedAt: serverTimestamp(),
  });

  await writeQualityAuditLog({
    actorUid: params.actorUid,
    module: 'bugs_management',
    action: 'update_bug_report',
    resourceType: 'bug_report',
    resourceId: params.reportId,
    summary: `Bug ${params.reportId} atualizado para status=${params.status}, prioridade=${params.priority}`,
  });
}

export async function listBugInternalNotesAdmin(reportId: string): Promise<AdminInternalNoteRecord[]> {
  const q = query(
    collection(db, BUG_REPORTS_COLLECTION, reportId, 'internal_notes'),
    orderBy('createdAtIso', 'desc'),
    limit(30),
  );
  const snap = await getDocs(q);
  const rows: AdminInternalNoteRecord[] = [];
  snap.forEach((d) => {
    const data = d.data();
    rows.push({
      id: d.id,
      parentType: 'bug',
      parentId: reportId,
      authorUid: typeof data.authorUid === 'string' ? data.authorUid : '',
      authorName: typeof data.authorName === 'string' ? data.authorName : 'Equipe',
      body: typeof data.body === 'string' ? data.body : '',
      createdAtIso: typeof data.createdAtIso === 'string' ? data.createdAtIso : '',
    });
  });
  return rows;
}

export async function addBugInternalNoteAdmin(params: {
  reportId: string;
  authorUid: string;
  authorName: string;
  body: string;
}): Promise<AdminInternalNoteRecord> {
  const cleanBody = params.body.trim().slice(0, 1200);
  if (!cleanBody) throw new Error('Escreva uma observação interna antes de salvar.');
  const id = makeClientDocId('note');
  const nowIso = new Date().toISOString();
  await setDoc(doc(db, BUG_REPORTS_COLLECTION, params.reportId, 'internal_notes', id), {
    authorUid: params.authorUid,
    authorName: (params.authorName || 'Equipe Tevok').trim().slice(0, 60),
    body: cleanBody,
    createdAtIso: nowIso,
    createdAt: serverTimestamp(),
  });
  return {
    id,
    parentType: 'bug',
    parentId: params.reportId,
    authorUid: params.authorUid,
    authorName: (params.authorName || 'Equipe Tevok').trim().slice(0, 60),
    body: cleanBody,
    createdAtIso: nowIso,
  };
}

// ============================================================================
// 2. ASYNCHRONOUS SUPPORT CENTER & SERVICE RATING
// ============================================================================

function parseSupportTicketDoc(id: string, d: Record<string, unknown>): SupportTicketRecord {
  const ratingRaw =
    d.serviceRating && typeof d.serviceRating === 'object'
      ? (d.serviceRating as Record<string, unknown>)
      : null;
  const serviceRating: SupportServiceRating | null = ratingRaw
    ? {
        stars: sanitizeStarRating(Number(ratingRaw.stars ?? 0)),
        comment: typeof ratingRaw.comment === 'string' ? ratingRaw.comment : '',
        reasonTags: Array.isArray(ratingRaw.reasonTags)
          ? (ratingRaw.reasonTags as unknown[])
              .filter((x): x is string => typeof x === 'string')
              .slice(0, 4)
          : [],
        ratedAtIso: typeof ratingRaw.ratedAtIso === 'string' ? ratingRaw.ratedAtIso : '',
        updatedAtIso: typeof ratingRaw.updatedAtIso === 'string' ? ratingRaw.updatedAtIso : '',
      }
    : null;

  return {
    id,
    ownerUid: typeof d.ownerUid === 'string' ? d.ownerUid : '',
    requesterName: typeof d.requesterName === 'string' ? d.requesterName : 'Estudante',
    category: (typeof d.category === 'string' ? d.category : 'outros') as SupportTicketCategory,
    subject: typeof d.subject === 'string' ? d.subject : '',
    message: typeof d.message === 'string' ? d.message : '',
    status: (typeof d.status === 'string' ? d.status : 'recebido') as SupportTicketStatus,
    priority: (typeof d.priority === 'string' ? d.priority : 'media') as QualityPriority,
    appVersion: typeof d.appVersion === 'string' ? d.appVersion : APP_VERSION,
    staffReplyCount: typeof d.staffReplyCount === 'number' ? d.staffReplyCount : 0,
    userReplyCount: typeof d.userReplyCount === 'number' ? d.userReplyCount : 0,
    lastReplyRole:
      d.lastReplyRole === 'user' || d.lastReplyRole === 'staff' ? d.lastReplyRole : null,
    lastReplyAtIso:
      typeof d.lastReplyAtIso === 'string' && d.lastReplyAtIso ? d.lastReplyAtIso : null,
    firstStaffReplyAtIso:
      typeof d.firstStaffReplyAtIso === 'string' && d.firstStaffReplyAtIso
        ? d.firstStaffReplyAtIso
        : null,
    resolvedAtIso:
      typeof d.resolvedAtIso === 'string' && d.resolvedAtIso ? d.resolvedAtIso : null,
    assignedStaffUid:
      typeof d.assignedStaffUid === 'string' && d.assignedStaffUid ? d.assignedStaffUid : null,
    assignedStaffName:
      typeof d.assignedStaffName === 'string' && d.assignedStaffName ? d.assignedStaffName : null,
    userUnreadUpdate: Boolean(d.userUnreadUpdate),
    serviceRating,
    createdAtIso: typeof d.createdAtIso === 'string' ? d.createdAtIso : '',
    updatedAtIso: typeof d.updatedAtIso === 'string' ? d.updatedAtIso : '',
  };
}

export async function createSupportTicket(params: {
  ownerUid: string;
  requesterName: string;
  category: SupportTicketCategory;
  subject: string;
  message: string;
}): Promise<SupportTicketRecord> {
  const cleanSubject = params.subject.trim().slice(0, 140);
  const cleanMessage = params.message.trim().slice(0, 2000);
  if (cleanSubject.length < 4 || cleanMessage.length < 10) {
    throw new Error('Informe um assunto e uma mensagem clara para sua solicitação.');
  }

  const id = makeClientDocId('sup');
  const nowIso = new Date().toISOString();
  const payload = {
    ownerUid: params.ownerUid,
    requesterName: (params.requesterName || 'Estudante Tevok').trim().slice(0, 60),
    category: params.category,
    subject: cleanSubject,
    message: cleanMessage,
    status: 'recebido' as SupportTicketStatus,
    priority: 'media' as QualityPriority,
    appVersion: APP_VERSION,
    staffReplyCount: 0,
    userReplyCount: 0,
    lastReplyRole: 'user',
    lastReplyAtIso: nowIso,
    firstStaffReplyAtIso: '',
    resolvedAtIso: '',
    assignedStaffUid: '',
    assignedStaffName: '',
    userUnreadUpdate: false,
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, SUPPORT_TICKETS_COLLECTION, id), payload);
  return parseSupportTicketDoc(id, payload);
}

export async function listMySupportTickets(
  ownerUid: string,
  maxItems = 30,
): Promise<SupportTicketRecord[]> {
  if (!ownerUid) return [];
  const q = query(
    collection(db, SUPPORT_TICKETS_COLLECTION),
    where('ownerUid', '==', ownerUid),
    limit(Math.min(50, maxItems)),
  );
  const snap = await getDocs(q);
  const rows: SupportTicketRecord[] = [];
  snap.forEach((d) => rows.push(parseSupportTicketDoc(d.id, d.data() as Record<string, unknown>)));
  return rows.sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
}

export async function listAllSupportTicketsAdmin(maxItems = 100): Promise<SupportTicketRecord[]> {
  const q = query(
    collection(db, SUPPORT_TICKETS_COLLECTION),
    orderBy('updatedAtIso', 'desc'),
    limit(Math.min(100, maxItems)),
  );
  const snap = await getDocs(q);
  const rows: SupportTicketRecord[] = [];
  snap.forEach((d) => rows.push(parseSupportTicketDoc(d.id, d.data() as Record<string, unknown>)));
  return rows;
}

export async function listSupportTicketMessages(ticketId: string): Promise<SupportTicketMessage[]> {
  const q = query(
    collection(db, SUPPORT_TICKETS_COLLECTION, ticketId, 'messages'),
    orderBy('createdAtIso', 'asc'),
    limit(80),
  );
  const snap = await getDocs(q);
  const rows: SupportTicketMessage[] = [];
  snap.forEach((d) => {
    const data = d.data();
    rows.push({
      id: d.id,
      ticketId,
      authorRole: data.authorRole === 'staff' ? 'staff' : 'user',
      authorUid: typeof data.authorUid === 'string' ? data.authorUid : '',
      authorName: typeof data.authorName === 'string' ? data.authorName : 'Participante',
      body: typeof data.body === 'string' ? data.body : '',
      createdAtIso: typeof data.createdAtIso === 'string' ? data.createdAtIso : '',
    });
  });
  return rows;
}

export async function postUserSupportReply(params: {
  ticketId: string;
  authorUid: string;
  authorName: string;
  body: string;
}): Promise<SupportTicketMessage> {
  const cleanBody = params.body.trim().slice(0, 1600);
  if (cleanBody.length < 2) throw new Error('Escreva uma resposta antes de enviar.');
  const msgId = makeClientDocId('msg');
  const nowIso = new Date().toISOString();

  await setDoc(doc(db, SUPPORT_TICKETS_COLLECTION, params.ticketId, 'messages', msgId), {
    authorRole: 'user',
    authorUid: params.authorUid,
    authorName: (params.authorName || 'Estudante Tevok').trim().slice(0, 60),
    body: cleanBody,
    createdAtIso: nowIso,
    createdAt: serverTimestamp(),
  });

  await updateDoc(doc(db, SUPPORT_TICKETS_COLLECTION, params.ticketId), {
    userReplyCount: increment(1),
    lastReplyRole: 'user',
    lastReplyAtIso: nowIso,
    userUnreadUpdate: false,
    updatedAtIso: nowIso,
    updatedAt: serverTimestamp(),
  });

  return {
    id: msgId,
    ticketId: params.ticketId,
    authorRole: 'user',
    authorUid: params.authorUid,
    authorName: (params.authorName || 'Estudante Tevok').trim().slice(0, 60),
    body: cleanBody,
    createdAtIso: nowIso,
  };
}

export async function markSupportTicketReadByUser(ticketId: string): Promise<void> {
  try {
    await updateDoc(doc(db, SUPPORT_TICKETS_COLLECTION, ticketId), {
      userUnreadUpdate: false,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Best-effort read receipt
  }
}

export async function postStaffSupportReplyAdmin(params: {
  ticket: SupportTicketRecord;
  staffUid: string;
  staffName: string;
  body: string;
  nextStatus: SupportTicketStatus;
  priority: QualityPriority;
}): Promise<SupportTicketMessage> {
  const cleanBody = params.body.trim().slice(0, 2000);
  if (cleanBody.length < 2) throw new Error('Escreva uma resposta para o usuário.');
  const msgId = makeClientDocId('msg');
  const nowIso = new Date().toISOString();
  const safeStaffName = (params.staffName || 'Equipe Tevok').trim().slice(0, 60);

  await setDoc(doc(db, SUPPORT_TICKETS_COLLECTION, params.ticket.id, 'messages', msgId), {
    authorRole: 'staff',
    authorUid: params.staffUid,
    authorName: safeStaffName,
    body: cleanBody,
    createdAtIso: nowIso,
    createdAt: serverTimestamp(),
  });

  const firstStaffReplyAtIso = params.ticket.firstStaffReplyAtIso || nowIso;
  const resolvedAtIso =
    params.nextStatus === 'concluido'
      ? params.ticket.resolvedAtIso || nowIso
      : '';

  await updateDoc(doc(db, SUPPORT_TICKETS_COLLECTION, params.ticket.id), {
    status: params.nextStatus,
    priority: params.priority,
    staffReplyCount: increment(1),
    lastReplyRole: 'staff',
    lastReplyAtIso: nowIso,
    firstStaffReplyAtIso,
    resolvedAtIso,
    assignedStaffUid: params.staffUid.slice(0, 128),
    assignedStaffName: safeStaffName,
    userUnreadUpdate: true,
    updatedAtIso: nowIso,
    updatedAt: serverTimestamp(),
  });

  await writeQualityAuditLog({
    actorUid: params.staffUid,
    module: 'support_center',
    action: 'staff_reply_support_ticket',
    resourceType: 'support_ticket',
    resourceId: params.ticket.id,
    targetUid: params.ticket.ownerUid,
    summary: `Resposta enviada no chamado ${params.ticket.id} (status=${params.nextStatus})`,
  });

  return {
    id: msgId,
    ticketId: params.ticket.id,
    authorRole: 'staff',
    authorUid: params.staffUid,
    authorName: safeStaffName,
    body: cleanBody,
    createdAtIso: nowIso,
  };
}

export async function updateSupportTicketStatusAdmin(params: {
  ticket: SupportTicketRecord;
  status: SupportTicketStatus;
  priority: QualityPriority;
  staffUid: string;
  staffName: string;
}): Promise<void> {
  const nowIso = new Date().toISOString();
  const resolvedAtIso =
    params.status === 'concluido'
      ? params.ticket.resolvedAtIso || nowIso
      : '';
  await updateDoc(doc(db, SUPPORT_TICKETS_COLLECTION, params.ticket.id), {
    status: params.status,
    priority: params.priority,
    assignedStaffUid: params.staffUid.slice(0, 128),
    assignedStaffName: (params.staffName || 'Equipe Tevok').trim().slice(0, 60),
    resolvedAtIso,
    userUnreadUpdate: true,
    updatedAtIso: nowIso,
    updatedAt: serverTimestamp(),
  });

  await writeQualityAuditLog({
    actorUid: params.staffUid,
    module: 'support_center',
    action: 'update_support_status',
    resourceType: 'support_ticket',
    resourceId: params.ticket.id,
    targetUid: params.ticket.ownerUid,
    summary: `Chamado ${params.ticket.id} atualizado para ${params.status} (prioridade ${params.priority})`,
  });
}

export async function listSupportInternalNotesAdmin(
  ticketId: string,
): Promise<AdminInternalNoteRecord[]> {
  const q = query(
    collection(db, SUPPORT_TICKETS_COLLECTION, ticketId, 'internal_notes'),
    orderBy('createdAtIso', 'desc'),
    limit(30),
  );
  const snap = await getDocs(q);
  const rows: AdminInternalNoteRecord[] = [];
  snap.forEach((d) => {
    const data = d.data();
    rows.push({
      id: d.id,
      parentType: 'support',
      parentId: ticketId,
      authorUid: typeof data.authorUid === 'string' ? data.authorUid : '',
      authorName: typeof data.authorName === 'string' ? data.authorName : 'Equipe',
      body: typeof data.body === 'string' ? data.body : '',
      createdAtIso: typeof data.createdAtIso === 'string' ? data.createdAtIso : '',
    });
  });
  return rows;
}

export async function addSupportInternalNoteAdmin(params: {
  ticketId: string;
  authorUid: string;
  authorName: string;
  body: string;
}): Promise<AdminInternalNoteRecord> {
  const cleanBody = params.body.trim().slice(0, 1200);
  if (!cleanBody) throw new Error('Escreva uma anotação interna antes de salvar.');
  const id = makeClientDocId('note');
  const nowIso = new Date().toISOString();
  await setDoc(doc(db, SUPPORT_TICKETS_COLLECTION, params.ticketId, 'internal_notes', id), {
    authorUid: params.authorUid,
    authorName: (params.authorName || 'Equipe Tevok').trim().slice(0, 60),
    body: cleanBody,
    createdAtIso: nowIso,
    createdAt: serverTimestamp(),
  });
  return {
    id,
    parentType: 'support',
    parentId: params.ticketId,
    authorUid: params.authorUid,
    authorName: (params.authorName || 'Equipe Tevok').trim().slice(0, 60),
    body: cleanBody,
    createdAtIso: nowIso,
  };
}

export async function submitSupportTicketRating(params: {
  ticket: SupportTicketRecord;
  stars: number;
  comment?: string;
  reasonTags?: string[];
}): Promise<SupportServiceRating> {
  if (!canRateSupportTicket(params.ticket)) {
    throw new Error('A avaliação fica disponível apenas após o atendimento ser respondido e concluído.');
  }
  const nowIso = new Date().toISOString();
  const rating: SupportServiceRating = {
    stars: sanitizeStarRating(params.stars),
    comment: (params.comment ?? '').trim().slice(0, 600),
    reasonTags: (params.reasonTags ?? []).filter((t) => typeof t === 'string').slice(0, 4),
    ratedAtIso: params.ticket.serviceRating?.ratedAtIso || nowIso,
    updatedAtIso: nowIso,
  };

  await updateDoc(doc(db, SUPPORT_TICKETS_COLLECTION, params.ticket.id), {
    serviceRating: rating,
    updatedAtIso: nowIso,
    updatedAt: serverTimestamp(),
  });

  return rating;
}

// ============================================================================
// 3. GENERAL APP REVIEWS & PARTICIPATION TRACKING
// ============================================================================

function parseAppReviewDoc(uid: string, d: Record<string, unknown>): AppReviewRecord {
  return {
    uid,
    reviewerName: typeof d.reviewerName === 'string' ? d.reviewerName : 'Estudante',
    stars: sanitizeStarRating(Number(d.stars ?? 0)),
    reasons: sanitizeAppReviewReasons(Array.isArray(d.reasons) ? (d.reasons as string[]) : []),
    comment: typeof d.comment === 'string' ? d.comment : '',
    appVersion: typeof d.appVersion === 'string' ? d.appVersion : APP_VERSION,
    createdAtIso: typeof d.createdAtIso === 'string' ? d.createdAtIso : '',
    updatedAtIso: typeof d.updatedAtIso === 'string' ? d.updatedAtIso : '',
  };
}

export async function fetchMyAppReview(uid: string): Promise<AppReviewRecord | null> {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, APP_REVIEWS_COLLECTION, uid));
    if (!snap.exists()) return null;
    return parseAppReviewDoc(uid, snap.data() as Record<string, unknown>);
  } catch {
    return null;
  }
}

export async function saveMyAppReview(params: {
  uid: string;
  reviewerName: string;
  stars: number;
  reasons: readonly AppReviewReasonId[];
  comment?: string;
  existingCreatedAtIso?: string;
}): Promise<AppReviewRecord> {
  const nowIso = new Date().toISOString();
  const cleanReasons = sanitizeAppReviewReasons(params.reasons);
  const record: AppReviewRecord = {
    uid: params.uid,
    reviewerName: (params.reviewerName || 'Estudante Tevok').trim().slice(0, 60),
    stars: sanitizeStarRating(params.stars),
    reasons: cleanReasons,
    comment: (params.comment ?? '').trim().slice(0, 800),
    appVersion: APP_VERSION,
    createdAtIso: params.existingCreatedAtIso || nowIso,
    updatedAtIso: nowIso,
  };

  await setDoc(
    doc(db, APP_REVIEWS_COLLECTION, params.uid),
    {
      ...record,
      updatedAt: serverTimestamp(),
    },
    { merge: false },
  );

  return record;
}

export async function recordAppReviewPromptEvent(
  uid: string,
  outcome: 'shown' | 'snoozed' | 'dismissed' | 'rated',
): Promise<void> {
  if (!uid) return;
  try {
    const nowIso = new Date().toISOString();
    await setDoc(
      doc(db, APP_REVIEW_PROMPTS_COLLECTION, uid),
      {
        ownerUid: uid,
        lastOutcome: outcome,
        lastEventAtIso: nowIso,
        updatedAt: serverTimestamp(),
      },
      { merge: false },
    );
  } catch {
    // Non-blocking participation telemetry
  }
}

export async function listAllAppReviewsAdmin(maxItems = 100): Promise<{
  reviews: AppReviewRecord[];
  promptedUsersCount: number;
}> {
  const reviewsQ = query(
    collection(db, APP_REVIEWS_COLLECTION),
    orderBy('updatedAtIso', 'desc'),
    limit(Math.min(100, maxItems)),
  );
  const promptsQ = query(collection(db, APP_REVIEW_PROMPTS_COLLECTION), limit(200));

  const [reviewsSnap, promptsSnap] = await Promise.all([
    getDocs(reviewsQ),
    getDocs(promptsQ).catch(() => null),
  ]);

  const reviews: AppReviewRecord[] = [];
  reviewsSnap.forEach((d) =>
    reviews.push(parseAppReviewDoc(d.id, d.data() as Record<string, unknown>)),
  );

  const promptedUsersCount = promptsSnap ? promptsSnap.size : 0;
  return { reviews, promptedUsersCount };
}
