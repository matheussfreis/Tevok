/**
 * TEVOK v0.6.1 — Serviço Firestore para Financeiro, Simulações Salvas e Roadmap Estratégico
 *
 * Princípios de segurança e economia de cota:
 * - Todas as coleções são estritamente administrativas (/admin_expenses, /admin_finance_config,
 *   /admin_simulations, /admin_roadmap), protegidas server-side por firestore.rules.
 * - Consultas sempre paginadas/limitadas (limit <= 150) e sob demanda (sem polling/onSnapshot).
 * - Toda alteração grava trilha auditável em /admin_logs e atualiza telemetria local de sessão.
 * - Zero acesso a dados privados de usuários (/private, study_data/library).
 */

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { recordAdminAuditLog } from './adminConfigService';
import { trackSessionFirestoreOp } from './runtimeLogger';
import {
  AdminExpenseItem,
  AdminFinanceBudgetConfig,
  DEFAULT_FINANCE_BUDGET_CONFIG,
  ExpenseCategory,
  ExpenseCurrency,
  ExpensePeriodicity,
  ExpenseStatus,
} from '../utils/adminFinance';
import {
  SavedAdminSimulation,
  ScenarioPresetId,
  SimulationKind,
} from '../utils/adminSimulators';
import {
  AdminRoadmapTask,
  RoadmapCategory,
  RoadmapPriority,
  RoadmapStatus,
} from '../utils/adminRoadmap';

function makeSafeDocId(prefix: string): string {
  const rnd = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rnd}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

// ── Financeiro: Despesas (/admin_expenses) & Orçamento (/admin_finance_config) ─

export async function fetchAdminExpenses(maxItems = 150): Promise<{
  expenses: AdminExpenseItem[];
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(150, Math.floor(maxItems)));
  try {
    const q = query(collection(db, 'admin_expenses'), orderBy('dateIso', 'desc'), limit(safeLimit));
    const snap = await getDocs(q);
    trackSessionFirestoreOp('read', 'admin_expenses', Math.max(1, snap.docs.length));
    const expenses: AdminExpenseItem[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        title: typeof data.title === 'string' ? data.title : 'Despesa',
        category: (typeof data.category === 'string' ? data.category : 'outros') as ExpenseCategory,
        amount: typeof data.amount === 'number' && Number.isFinite(data.amount) ? data.amount : 0,
        currency: data.currency === 'USD' ? 'USD' : 'BRL',
        dateIso: typeof data.dateIso === 'string' ? data.dateIso : '',
        periodicity: (
          data.periodicity === 'mensal' || data.periodicity === 'anual' ? data.periodicity : 'pontual'
        ) as ExpensePeriodicity,
        status: (
          data.status === 'pago' || data.status === 'pendente' || data.status === 'cancelado'
            ? data.status
            : 'planejado'
        ) as ExpenseStatus,
        notes: typeof data.notes === 'string' ? data.notes : '',
        createdAtIso: typeof data.createdAtIso === 'string' ? data.createdAtIso : '',
        updatedAtIso: typeof data.updatedAtIso === 'string' ? data.updatedAtIso : '',
        createdByUid: typeof data.createdByUid === 'string' ? data.createdByUid : '',
      };
    });
    return { expenses };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_expenses', 1);
    return {
      expenses: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function saveAdminExpense(params: {
  actorUid: string;
  id?: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  currency: ExpenseCurrency;
  dateIso: string;
  periodicity: ExpensePeriodicity;
  status: ExpenseStatus;
  notes: string;
  createdAtIso?: string;
}): Promise<{ ok: boolean; item?: AdminExpenseItem; error?: string }> {
  const cleanTitle = params.title.trim().slice(0, 120);
  if (!cleanTitle) return { ok: false, error: 'Informe a descrição da despesa.' };
  const safeAmount = Number(params.amount);
  if (!Number.isFinite(safeAmount) || safeAmount < 0 || safeAmount > 10_000_000) {
    return { ok: false, error: 'Informe um valor numérico válido (>= 0).' };
  }
  const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(params.dateIso)
    ? params.dateIso
    : new Date().toISOString().slice(0, 10);

  const docId = params.id?.trim() || makeSafeDocId('exp');
  const nowIso = new Date().toISOString();
  const createdAtIso = params.createdAtIso || nowIso;
  const cleanNotes = params.notes.trim().slice(0, 400);

  try {
    await setDoc(doc(db, 'admin_expenses', docId), {
      title: cleanTitle,
      category: params.category,
      amount: Number(safeAmount.toFixed(2)),
      currency: params.currency,
      dateIso: cleanDate,
      periodicity: params.periodicity,
      status: params.status,
      notes: cleanNotes,
      createdAtIso,
      updatedAtIso: nowIso,
      createdByUid: params.actorUid,
      updatedAt: serverTimestamp(),
    });
    trackSessionFirestoreOp('write', 'admin_expenses', 1);

    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'finance',
      module: 'admin_expenses',
      severity: 'info',
      action: params.id ? 'update_expense' : 'create_expense',
      resourceType: 'admin_expense',
      resourceId: docId,
      nextValue: `${params.currency} ${safeAmount.toFixed(2)} (${params.status})`,
      result: 'success',
      summary: `${params.id ? 'Atualizou' : 'Registrou'} despesa "${cleanTitle}" (${params.currency} ${safeAmount.toFixed(2)} · ${params.status}).`.slice(
        0,
        400,
      ),
    });

    return {
      ok: true,
      item: {
        id: docId,
        title: cleanTitle,
        category: params.category,
        amount: Number(safeAmount.toFixed(2)),
        currency: params.currency,
        dateIso: cleanDate,
        periodicity: params.periodicity,
        status: params.status,
        notes: cleanNotes,
        createdAtIso,
        updatedAtIso: nowIso,
        createdByUid: params.actorUid,
      },
    };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_expenses', 1);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function deleteAdminExpense(params: {
  actorUid: string;
  expenseId: string;
  title: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await deleteDoc(doc(db, 'admin_expenses', params.expenseId));
    trackSessionFirestoreOp('delete', 'admin_expenses', 1);
    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'finance',
      module: 'admin_expenses',
      severity: 'warn',
      action: 'delete_expense',
      resourceType: 'admin_expense',
      resourceId: params.expenseId,
      result: 'success',
      summary: `Removeu despesa "${params.title.slice(0, 100)}".`,
    });
    return { ok: true };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_expenses', 1);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function fetchAdminFinanceConfig(): Promise<{
  config: AdminFinanceBudgetConfig;
  error?: string;
}> {
  try {
    const snap = await getDoc(doc(db, 'admin_finance_config', 'budget_settings'));
    trackSessionFirestoreOp('read', 'admin_finance_config', 1);
    if (!snap.exists()) {
      return { config: { ...DEFAULT_FINANCE_BUDGET_CONFIG } };
    }
    const d = snap.data() as Record<string, unknown>;
    return {
      config: {
        monthlyBudgetBrl:
          typeof d.monthlyBudgetBrl === 'number' && Number.isFinite(d.monthlyBudgetBrl)
            ? Math.max(0, d.monthlyBudgetBrl)
            : 0,
        annualBudgetBrl:
          typeof d.annualBudgetBrl === 'number' && Number.isFinite(d.annualBudgetBrl)
            ? Math.max(0, d.annualBudgetBrl)
            : 0,
        usdToBrlRate:
          typeof d.usdToBrlRate === 'number' && Number.isFinite(d.usdToBrlRate) && d.usdToBrlRate > 0
            ? d.usdToBrlRate
            : DEFAULT_FINANCE_BUDGET_CONFIG.usdToBrlRate,
        notes: typeof d.notes === 'string' ? d.notes : '',
        updatedAtIso: typeof d.updatedAtIso === 'string' ? d.updatedAtIso : '',
        updatedByUid: typeof d.updatedByUid === 'string' ? d.updatedByUid : '',
      },
    };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_finance_config', 1);
    return {
      config: { ...DEFAULT_FINANCE_BUDGET_CONFIG },
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function saveAdminFinanceConfig(params: {
  actorUid: string;
  monthlyBudgetBrl: number;
  annualBudgetBrl: number;
  usdToBrlRate: number;
  notes: string;
}): Promise<{ ok: boolean; config?: AdminFinanceBudgetConfig; error?: string }> {
  const monthlyBudgetBrl = Math.max(0, Math.min(10_000_000, Number(params.monthlyBudgetBrl) || 0));
  const annualBudgetBrl = Math.max(0, Math.min(100_000_000, Number(params.annualBudgetBrl) || 0));
  const usdToBrlRate = Math.max(1, Math.min(20, Number(params.usdToBrlRate) || 5.8));
  const cleanNotes = params.notes.trim().slice(0, 400);
  const nowIso = new Date().toISOString();

  try {
    await setDoc(doc(db, 'admin_finance_config', 'budget_settings'), {
      monthlyBudgetBrl: Number(monthlyBudgetBrl.toFixed(2)),
      annualBudgetBrl: Number(annualBudgetBrl.toFixed(2)),
      usdToBrlRate: Number(usdToBrlRate.toFixed(2)),
      notes: cleanNotes,
      updatedAtIso: nowIso,
      updatedByUid: params.actorUid,
      updatedAt: serverTimestamp(),
    });
    trackSessionFirestoreOp('write', 'admin_finance_config', 1);

    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'finance',
      module: 'admin_finance_config',
      severity: 'info',
      action: 'update_budget_settings',
      resourceType: 'admin_finance_config',
      resourceId: 'budget_settings',
      nextValue: `Mensal R$ ${monthlyBudgetBrl.toFixed(2)} · USD ${usdToBrlRate.toFixed(2)}`,
      result: 'success',
      summary: `Atualizou orçamento mensal (R$ ${monthlyBudgetBrl.toFixed(2)}) e câmbio USD/BRL (${usdToBrlRate.toFixed(2)}).`,
    });

    return {
      ok: true,
      config: {
        monthlyBudgetBrl: Number(monthlyBudgetBrl.toFixed(2)),
        annualBudgetBrl: Number(annualBudgetBrl.toFixed(2)),
        usdToBrlRate: Number(usdToBrlRate.toFixed(2)),
        notes: cleanNotes,
        updatedAtIso: nowIso,
        updatedByUid: params.actorUid,
      },
    };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_finance_config', 1);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

// ── Simulações Salvas (/admin_simulations) — 100% Isoladas de Produção ───────

export async function fetchSavedAdminSimulations(maxItems = 50): Promise<{
  simulations: SavedAdminSimulation[];
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(50, Math.floor(maxItems)));
  try {
    const q = query(
      collection(db, 'admin_simulations'),
      orderBy('updatedAt', 'desc'),
      limit(safeLimit),
    );
    const snap = await getDocs(q);
    trackSessionFirestoreOp('read', 'admin_simulations', Math.max(1, snap.docs.length));
    const simulations: SavedAdminSimulation[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        name: typeof data.name === 'string' ? data.name : 'Simulação',
        kind: (
          data.kind === 'financial' || data.kind === 'monetization' ? data.kind : 'growth_infra'
        ) as SimulationKind,
        scenarioPreset: (
          data.scenarioPreset === 'conservador' ||
          data.scenarioPreset === 'moderado' ||
          data.scenarioPreset === 'acelerado'
            ? data.scenarioPreset
            : 'personalizado'
        ) as ScenarioPresetId,
        notes: typeof data.notes === 'string' ? data.notes : '',
        assumptionsJson: typeof data.assumptionsJson === 'string' ? data.assumptionsJson : '{}',
        summaryJson: typeof data.summaryJson === 'string' ? data.summaryJson : '{}',
        headlineMetric: typeof data.headlineMetric === 'string' ? data.headlineMetric : '',
        createdAtIso: typeof data.createdAtIso === 'string' ? data.createdAtIso : '',
        createdByUid: typeof data.createdByUid === 'string' ? data.createdByUid : '',
      };
    });
    return { simulations };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_simulations', 1);
    return {
      simulations: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function saveAdminSimulationRecord(params: {
  actorUid: string;
  name: string;
  kind: SimulationKind;
  scenarioPreset: ScenarioPresetId;
  notes: string;
  assumptions: unknown;
  summary: unknown;
  headlineMetric: string;
}): Promise<{ ok: boolean; simulation?: SavedAdminSimulation; error?: string }> {
  const cleanName = params.name.trim().slice(0, 120);
  if (!cleanName) return { ok: false, error: 'Informe um nome para salvar a simulação.' };

  const docId = makeSafeDocId('sim');
  const nowIso = new Date().toISOString();
  const assumptionsJson = JSON.stringify(params.assumptions ?? {}).slice(0, 8000);
  const summaryJson = JSON.stringify(params.summary ?? {}).slice(0, 12000);
  const cleanNotes = params.notes.trim().slice(0, 400);
  const cleanHeadline = params.headlineMetric.trim().slice(0, 180);

  try {
    await setDoc(doc(db, 'admin_simulations', docId), {
      name: cleanName,
      kind: params.kind,
      scenarioPreset: params.scenarioPreset,
      notes: cleanNotes,
      assumptionsJson,
      summaryJson,
      headlineMetric: cleanHeadline,
      createdAtIso: nowIso,
      createdByUid: params.actorUid,
      updatedAt: serverTimestamp(),
    });
    trackSessionFirestoreOp('write', 'admin_simulations', 1);

    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'simulation',
      module: 'admin_simulations',
      severity: 'info',
      action: 'save_simulation',
      resourceType: 'admin_simulation',
      resourceId: docId,
      simulationMode: true,
      result: 'success',
      summary: `Salvou simulação isolada "${cleanName}" (${params.kind} · ${params.scenarioPreset}).`,
    });

    return {
      ok: true,
      simulation: {
        id: docId,
        name: cleanName,
        kind: params.kind,
        scenarioPreset: params.scenarioPreset,
        notes: cleanNotes,
        assumptionsJson,
        summaryJson,
        headlineMetric: cleanHeadline,
        createdAtIso: nowIso,
        createdByUid: params.actorUid,
      },
    };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_simulations', 1);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function deleteAdminSimulationRecord(params: {
  actorUid: string;
  simulationId: string;
  name: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await deleteDoc(doc(db, 'admin_simulations', params.simulationId));
    trackSessionFirestoreOp('delete', 'admin_simulations', 1);
    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'simulation',
      module: 'admin_simulations',
      severity: 'info',
      action: 'delete_simulation',
      resourceType: 'admin_simulation',
      resourceId: params.simulationId,
      simulationMode: true,
      result: 'success',
      summary: `Removeu simulação "${params.name.slice(0, 100)}".`,
    });
    return { ok: true };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_simulations', 1);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

// ── Roadmap Estratégico (/admin_roadmap) ─────────────────────────────────────

export async function fetchAdminRoadmapTasks(maxItems = 100): Promise<{
  tasks: AdminRoadmapTask[];
  loadedFromFirestore: boolean;
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(100, Math.floor(maxItems)));
  try {
    const q = query(
      collection(db, 'admin_roadmap'),
      orderBy('updatedAt', 'desc'),
      limit(safeLimit),
    );
    const snap = await getDocs(q);
    trackSessionFirestoreOp('read', 'admin_roadmap', Math.max(1, snap.docs.length));
    const tasks: AdminRoadmapTask[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        title: typeof data.title === 'string' ? data.title : 'Tarefa',
        category: (typeof data.category === 'string' ? data.category : 'infraestrutura') as RoadmapCategory,
        priority: (
          data.priority === 'critica' ||
          data.priority === 'alta' ||
          data.priority === 'baixa'
            ? data.priority
            : 'media'
        ) as RoadmapPriority,
        status: (
          data.status === 'em_andamento' ||
          data.status === 'bloqueada' ||
          data.status === 'concluida'
            ? data.status
            : 'planejada'
        ) as RoadmapStatus,
        description: typeof data.description === 'string' ? data.description : '',
        dependencies: typeof data.dependencies === 'string' ? data.dependencies : '',
        dueDateIso: typeof data.dueDateIso === 'string' ? data.dueDateIso : '',
        owner: typeof data.owner === 'string' ? data.owner : '',
        plannedCostBrl:
          typeof data.plannedCostBrl === 'number' && Number.isFinite(data.plannedCostBrl)
            ? data.plannedCostBrl
            : 0,
        actualCostBrl:
          typeof data.actualCostBrl === 'number' && Number.isFinite(data.actualCostBrl)
            ? data.actualCostBrl
            : 0,
        completionCriteria:
          typeof data.completionCriteria === 'string' ? data.completionCriteria : '',
        updatedAtIso: typeof data.updatedAtIso === 'string' ? data.updatedAtIso : '',
        updatedByUid: typeof data.updatedByUid === 'string' ? data.updatedByUid : '',
      };
    });
    return { tasks, loadedFromFirestore: snap.docs.length > 0 };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_roadmap', 1);
    return {
      tasks: [],
      loadedFromFirestore: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function saveAdminRoadmapTask(params: {
  actorUid: string;
  id?: string;
  title: string;
  category: RoadmapCategory;
  priority: RoadmapPriority;
  status: RoadmapStatus;
  description: string;
  dependencies: string;
  dueDateIso: string;
  owner: string;
  plannedCostBrl: number;
  actualCostBrl: number;
  completionCriteria: string;
}): Promise<{ ok: boolean; task?: AdminRoadmapTask; error?: string }> {
  const cleanTitle = params.title.trim().slice(0, 140);
  if (!cleanTitle) return { ok: false, error: 'Informe o título da tarefa.' };

  const docId = params.id?.trim() || makeSafeDocId('road');
  const nowIso = new Date().toISOString();
  const plannedCostBrl = Number(
    Math.max(0, Math.min(10_000_000, Number(params.plannedCostBrl) || 0)).toFixed(2),
  );
  const actualCostBrl = Number(
    Math.max(0, Math.min(10_000_000, Number(params.actualCostBrl) || 0)).toFixed(2),
  );
  const dueDateIso = /^\d{4}-\d{2}-\d{2}$/.test(params.dueDateIso) ? params.dueDateIso : '';

  const payload = {
    title: cleanTitle,
    category: params.category,
    priority: params.priority,
    status: params.status,
    description: params.description.trim().slice(0, 600),
    dependencies: params.dependencies.trim().slice(0, 300),
    dueDateIso,
    owner: params.owner.trim().slice(0, 80),
    plannedCostBrl,
    actualCostBrl,
    completionCriteria: params.completionCriteria.trim().slice(0, 400),
    updatedAtIso: nowIso,
    updatedByUid: params.actorUid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'admin_roadmap', docId), payload);
    trackSessionFirestoreOp('write', 'admin_roadmap', 1);

    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'roadmap',
      module: 'admin_roadmap',
      severity: 'info',
      action: params.id ? 'update_roadmap_task' : 'create_roadmap_task',
      resourceType: 'admin_roadmap',
      resourceId: docId,
      nextValue: `${params.status} · ${params.priority}`,
      result: 'success',
      summary: `${params.id ? 'Atualizou' : 'Criou'} item de roadmap "${cleanTitle}" (${params.category} · ${params.status}).`.slice(
        0,
        400,
      ),
    });

    return {
      ok: true,
      task: {
        id: docId,
        title: payload.title,
        category: payload.category,
        priority: payload.priority,
        status: payload.status,
        description: payload.description,
        dependencies: payload.dependencies,
        dueDateIso: payload.dueDateIso,
        owner: payload.owner,
        plannedCostBrl: payload.plannedCostBrl,
        actualCostBrl: payload.actualCostBrl,
        completionCriteria: payload.completionCriteria,
        updatedAtIso: payload.updatedAtIso,
        updatedByUid: payload.updatedByUid,
      },
    };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_roadmap', 1);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function deleteAdminRoadmapTask(params: {
  actorUid: string;
  taskId: string;
  title: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await deleteDoc(doc(db, 'admin_roadmap', params.taskId));
    trackSessionFirestoreOp('delete', 'admin_roadmap', 1);
    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'roadmap',
      module: 'admin_roadmap',
      severity: 'warn',
      action: 'delete_roadmap_task',
      resourceType: 'admin_roadmap',
      resourceId: params.taskId,
      result: 'success',
      summary: `Removeu item de roadmap "${params.title.slice(0, 100)}".`,
    });
    return { ok: true };
  } catch (err) {
    trackSessionFirestoreOp('error', 'admin_roadmap', 1);
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
