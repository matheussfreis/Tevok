import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Layers,
  Lock,
  Search,
  Sparkles,
} from 'lucide-react';
import { MANAGED_MODULES } from '../../config/adminModules';
import {
  buildCompactConfigSnapshot,
  getModuleGovernanceState,
  ModuleGovernanceState,
  PublicAppConfig,
  savePublicAppConfig,
} from '../../services/adminConfigService';
import { AnalyticsOverviewSummary } from '../../utils/analyticsAggregation';

interface AdminModulesTabProps {
  actorUid: string | null;
  appConfig: PublicAppConfig;
  analyticsSummary: AnalyticsOverviewSummary | null;
  canManageModules: boolean;
  onConfigSaved: (next: PublicAppConfig) => void;
  onAuditChanged: () => void;
}

const STATE_OPTIONS: Array<{ id: ModuleGovernanceState; label: string; style: string }> = [
  { id: 'active', label: 'Ativo', style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  { id: 'disabled', label: 'Desativado', style: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' },
  { id: 'maintenance', label: 'Em manutenção', style: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
  { id: 'hidden', label: 'Oculto', style: 'bg-slate-500/20 text-slate-700 dark:text-slate-300' },
];

export const AdminModulesTab: React.FC<AdminModulesTabProps> = ({
  actorUid,
  appConfig,
  analyticsSummary,
  canManageModules,
  onConfigSaved,
  onAuditChanged,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const metricsByMod = useMemo(() => {
    const map = new Map<string, { opens: number; completes: number }>();
    for (const m of analyticsSummary?.modules ?? []) {
      map.set(m.moduleId, { opens: m.opens, completes: m.completes });
    }
    return map;
  }, [analyticsSummary]);

  const categories = useMemo(() => {
    const s = new Set(['Todas']);
    MANAGED_MODULES.forEach((m) => s.add(m.category));
    return Array.from(s);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MANAGED_MODULES.filter((m) => {
      if (categoryFilter !== 'Todas' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter]);

  const handleStateChange = async (modId: string, nextState: ModuleGovernanceState) => {
    if (!actorUid || !canManageModules) return;
    const prevState = getModuleGovernanceState(modId, appConfig);
    if (prevState === nextState) return;
    setBusyId(modId);
    setFeedback(null);

    const nextModuleStates = { ...appConfig.moduleStates };
    if (nextState === 'active') {
      delete nextModuleStates[modId];
    } else {
      nextModuleStates[modId] = nextState;
    }

    const res = await savePublicAppConfig({
      actorUid,
      nextPartial: { moduleStates: nextModuleStates },
      auditMeta: {
        action: 'set_module_governance_state',
        settingKey: `moduleStates.${modId}`,
        previousValue: prevState,
        nextValue: nextState,
        category: 'modules',
        module: modId,
        resourceType: 'module',
        resourceId: modId,
        reversible: true,
        revertAction: 'restore_app_config',
        revertPayloadJson: JSON.stringify(buildCompactConfigSnapshot(appConfig)),
        summary: `Alterou estado do módulo "${modId}" de "${prevState}" para "${nextState}".`,
      },
    });
    setBusyId(null);
    if (res.ok) {
      onConfigSaved(res.config);
      onAuditChanged();
      setFeedback(`Módulo "${modId}" atualizado para "${nextState}".`);
    } else {
      setFeedback(`Erro ao atualizar módulo: ${res.error ?? 'falha desconhecida'}`);
    }
  };

  const handleToggleModuleFlag = async (modId: string) => {
    if (!actorUid || !canManageModules) return;
    const flagKey = `beta_${modId}`;
    const prevVal = Boolean(appConfig.moduleFlags?.[flagKey]);
    const nextFlags = { ...(appConfig.moduleFlags ?? {}), [flagKey]: !prevVal };
    setBusyId(`flag-${modId}`);
    const res = await savePublicAppConfig({
      actorUid,
      nextPartial: { moduleFlags: nextFlags },
      auditMeta: {
        action: 'toggle_module_flag',
        settingKey: `moduleFlags.${flagKey}`,
        previousValue: String(prevVal),
        nextValue: String(!prevVal),
        category: 'modules',
        module: modId,
        reversible: true,
        revertAction: 'restore_app_config',
        revertPayloadJson: JSON.stringify(buildCompactConfigSnapshot(appConfig)),
        summary: `${!prevVal ? 'Ativou' : 'Desativou'} flag experimental de "${modId}".`,
      },
    });
    setBusyId(null);
    if (res.ok) {
      onConfigSaved(res.config);
      onAuditChanged();
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#C89E3C]" />
          Controle Global dos Módulos ({MANAGED_MODULES.length})
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Alterne módulos entre Ativo, Desativado, Oculto ou Em Manutenção sem apagar dados dos estudantes. Módulos essenciais são protegidos.
        </p>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar módulo..."
            className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              Categoria: {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid md:grid-cols-2 gap-3.5">
        {filtered.map((m) => {
          const state = getModuleGovernanceState(m.id, appConfig);
          const metrics = metricsByMod.get(m.id);
          const betaOn = Boolean(appConfig.moduleFlags?.[`beta_${m.id}`]);
          const stateBadge =
            STATE_OPTIONS.find((s) => s.id === state) ?? STATE_OPTIONS[0];

          return (
            <div
              key={m.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {m.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {m.name}
                    </h3>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${stateBadge.style}`}>
                    {stateBadge.label}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {m.description}
                </p>
                {metrics && (
                  <div className="text-[11px] font-mono text-slate-500">
                    Uso no período: {metrics.opens} aberturas · {metrics.completes} conclusões
                  </div>
                )}
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                {m.essential ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                    <Lock className="w-3.5 h-3.5 text-[#C89E3C]" />
                    Essencial (sempre ativo)
                  </span>
                ) : (
                  <select
                    aria-label={`Estado de ${m.name}`}
                    value={state}
                    disabled={!canManageModules || busyId === m.id}
                    onChange={(e) =>
                      void handleStateChange(m.id, e.target.value as ModuleGovernanceState)
                    }
                    className="min-h-[36px] px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424] text-xs font-medium disabled:opacity-50"
                  >
                    {STATE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  disabled={!canManageModules || busyId === `flag-${m.id}`}
                  onClick={() => void handleToggleModuleFlag(m.id)}
                  className={`min-h-[34px] inline-flex items-center gap-1 px-2.5 rounded-xl border text-[11px] font-medium cursor-pointer disabled:opacity-50 ${
                    betaOn
                      ? 'border-[#C89E3C] bg-[#C89E3C]/15 text-[#8E6A18] dark:text-[#DFB858]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Beta: {betaOn ? 'Sim' : 'Não'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
