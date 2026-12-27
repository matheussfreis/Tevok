import React, { useMemo, useState } from 'react';
import {
  BookHeart,
  CheckCircle2,
  Compass,
  Layers,
  ListChecks,
  Lock,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  ALL_FORMATION_TOPICS,
  FORMATION_CATEGORIES,
  FORMATION_JOURNEYS,
} from '../../data/christianFormationData';
import {
  ALL_COLLECTIBLES,
  COLLECTIBLE_CATEGORIES,
} from '../../data/collectiblesRegistry';
import { DAILY_TASK_MODULE_REGISTRY } from '../../engine/dailyGoals';
import {
  PublicAppConfig,
  savePublicAppConfig,
} from '../../services/adminConfigService';
import { AnalyticsOverviewSummary } from '../../utils/analyticsAggregation';

interface AdminTasksCollectiblesTabProps {
  mode: 'tarefas_jornadas' | 'colecionaveis';
  actorUid: string | null;
  appConfig: PublicAppConfig;
  analyticsSummary: AnalyticsOverviewSummary | null;
  canManageContent: boolean;
  onConfigSaved: (next: PublicAppConfig) => void;
  onAuditChanged: () => void;
}

export const AdminTasksCollectiblesTab: React.FC<AdminTasksCollectiblesTabProps> = ({
  mode,
  actorUid,
  appConfig,
  analyticsSummary,
  canManageContent,
  onConfigSaved,
  onAuditChanged,
}) => {
  const [search, setSearch] = useState('');
  const [colCatFilter, setColCatFilter] = useState<string>('all');
  const [colVisibleLimit, setColVisibleLimit] = useState(30);
  const [busyFlag, setBusyFlag] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const metricsMap = useMemo(() => {
    const m = new Map<string, { opens: number; starts: number; completes: number; rate: number }>();
    for (const row of analyticsSummary?.modules ?? []) {
      m.set(row.moduleId, {
        opens: row.opens,
        starts: row.starts,
        completes: row.completes,
        rate: row.completionRate,
      });
    }
    return m;
  }, [analyticsSummary]);

  const toggleFlag = async (flagKey: string, label: string) => {
    if (!actorUid || !canManageContent) return;
    const prev = Boolean(appConfig.moduleFlags?.[flagKey]);
    setBusyFlag(flagKey);
    const res = await savePublicAppConfig({
      actorUid,
      nextPartial: {
        moduleFlags: { ...(appConfig.moduleFlags ?? {}), [flagKey]: !prev },
      },
      auditMeta: {
        action: 'toggle_feature_flag',
        settingKey: `moduleFlags.${flagKey}`,
        previousValue: String(prev),
        nextValue: String(!prev),
        category: 'content',
        module: mode,
        summary: `${!prev ? 'Ativou' : 'Desativou'} recurso "${label}".`,
      },
    });
    setBusyFlag(null);
    if (res.ok) {
      onConfigSaved(res.config);
      onAuditChanged();
      setFeedback(`Sinalizador "${label}" atualizado.`);
    }
  };

  if (mode === 'tarefas_jornadas') {
    const dailyMetric = metricsMap.get('tarefas_diarias');
    const formationMetric = metricsMap.get('formacao_crista');
    const q = search.trim().toLowerCase();
    const filteredTopics = ALL_FORMATION_TOPICS.filter((t) => {
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.shortSummary.toLowerCase().includes(q);
    });

    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-[#C89E3C]" />
            Tarefas Diárias &amp; Formação Cristã
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Governança dos 14 módulos de Tarefas Diárias (iniciando com 3 metas essenciais, política anti-XP duplicado) e das 10 jornadas / 49 temas de Formação Cristã.
          </p>
        </div>

        {feedback && (
          <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Módulos nas Tarefas', value: String(DAILY_TASK_MODULE_REGISTRY.length), sub: '3 ativos por padrão inicial' },
            { label: 'Sessões Tarefas Diárias', value: String(dailyMetric?.opens ?? 0), sub: `${dailyMetric?.completes ?? 0} conclusões no período` },
            { label: 'Formação Cristã', value: `${FORMATION_JOURNEYS.length} jornadas`, sub: `${ALL_FORMATION_TOPICS.length} temas · ${FORMATION_CATEGORIES.length} categorias` },
            { label: 'Uso Formação Cristã', value: String(formationMetric?.opens ?? 0), sub: `${formationMetric?.completes ?? 0} conclusões no período` },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
              <span className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold block">{k.label}</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums block mt-0.5">{k.value}</span>
              <span className="text-[11px] text-slate-500 block">{k.sub}</span>
            </div>
          ))}
        </div>

        {/* LGPD Privacy Isolation Reminder */}
        <div className="rounded-2xl border border-emerald-300/60 dark:border-emerald-700/40 bg-emerald-50/70 dark:bg-emerald-950/20 p-3.5 flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200">
          <Lock className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <strong>Isolamento LGPD garantido:</strong> O Diário Evolutivo da Formação Cristã (<code className="font-mono">christianFormationDiary</code>) e as notas pessoais permanecem estritamente restritos ao titular (<code className="font-mono">isOwner</code>) e nunca aparecem nesta Central Administrativa.
          </div>
        </div>

        {/* Quick Operational Flags */}
        {canManageContent && (
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'daily_tasks_wizard_enabled', label: 'Assistente guiado em 3 passos (Tarefas Diárias)' },
              { key: 'formation_recommendations_enabled', label: 'Recomendações de jornadas na Home' },
            ].map((flag) => {
              const enabled = appConfig.moduleFlags?.[flag.key] !== false;
              return (
                <button
                  key={flag.key}
                  type="button"
                  disabled={busyFlag === flag.key}
                  onClick={() => void toggleFlag(flag.key, flag.label)}
                  className={`min-h-[38px] inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                    enabled
                      ? 'border-[#C89E3C] bg-[#C89E3C]/10 text-[#8E6A18] dark:text-[#DFB858]'
                      : 'border-slate-300 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{flag.label}: {enabled ? 'Ativo' : 'Pausado'}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* 14 Daily Task Modules */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Registro dos 14 Módulos de Tarefas Diárias (Política module_only)
            </h3>
            <span className="text-[11px] text-slate-500">Zero XP duplicado</span>
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#0A1424] text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Tarefa / Módulo</th>
                  <th className="py-2.5 px-3">Categoria</th>
                  <th className="py-2.5 px-3">Meta padrão</th>
                  <th className="py-2.5 px-3">Início padrão</th>
                  <th className="py-2.5 px-3 text-right">Aberturas</th>
                  <th className="py-2.5 px-4 text-right">Conclusões</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {DAILY_TASK_MODULE_REGISTRY.map((item) => {
                  const m = metricsMap.get(item.moduleId);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                      <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">
                        {item.label}
                        <span className="block text-[10px] font-mono text-slate-400">{item.id}</span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{item.category}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-200">
                        {item.defaultTarget} {item.unitLabel} ({item.minTarget}–{item.maxTarget})
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          item.defaultEnabled
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500'
                        }`}>
                          {item.defaultEnabled ? 'Inicial (3)' : 'Opcional'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{m?.opens ?? 0}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">{m?.completes ?? 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
            {DAILY_TASK_MODULE_REGISTRY.map((item) => {
              const m = metricsMap.get(item.moduleId);
              return (
                <div key={item.id} className="p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">{item.label}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      item.defaultEnabled ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500'
                    }`}>
                      {item.defaultEnabled ? 'Inicial' : 'Opcional'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {item.category} · Meta {item.defaultTarget} {item.unitLabel} · {m?.opens ?? 0} abert. / {m?.completes ?? 0} concl.
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Formação Cristã Journeys & Topics */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#C89E3C]" />
              Jornadas de Formação Cristã ({FORMATION_JOURNEYS.length}) &amp; Temas ({ALL_FORMATION_TOPICS.length})
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar temas..."
                className="w-full min-h-[36px] pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] text-xs"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {FORMATION_JOURNEYS.map((j) => (
              <div key={j.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <strong className="text-slate-900 dark:text-white">{j.title}</strong>
                  <span className="font-mono text-[10px] text-[#8E6A18] dark:text-[#DFB858] shrink-0">
                    +{j.completionXpBonus} XP
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">{j.subtitle}</p>
                <div className="text-[10px] text-slate-400 font-mono">
                  {j.topicIds.length} temas · {j.anchorReference}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Temas encontrados ({filteredTopics.length})
            </div>
            <div className="grid sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1 text-xs">
              {filteredTopics.map((t) => (
                <div key={t.id} className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 dark:text-white truncate">{t.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">{t.shortSummary}</div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">+{t.xpReward} XP</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ==================== COLECIONÁVEIS ====================
  const colMetric = metricsMap.get('colecionaveis');
  const qCol = search.trim().toLowerCase();
  const filteredCollectibles = ALL_COLLECTIBLES.filter((c) => {
    if (colCatFilter !== 'all' && c.categoryId !== colCatFilter) return false;
    if (!qCol) return true;
    return (
      c.title.toLowerCase().includes(qCol) ||
      c.subCategory.toLowerCase().includes(qCol) ||
      c.id.toLowerCase().includes(qCol)
    );
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <BookHeart className="w-5 h-5 text-[#C89E3C]" />
          Gestão de Colecionáveis &amp; Flashcards ({ALL_COLLECTIBLES.length})
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Catálogo centralizado de flashcards de Termos Teológicos e Quizzes, mais categorias estruturais preparadas para futuras coleções.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Itens no catálogo', value: String(ALL_COLLECTIBLES.length), sub: 'Migração idempotente ativa' },
          { label: 'Categorias ativas', value: String(COLLECTIBLE_CATEGORIES.filter((c) => c.active).length), sub: `${COLLECTIBLE_CATEGORIES.length} totais na arquitetura` },
          { label: 'Aberturas no período', value: String(colMetric?.opens ?? 0), sub: 'Módulo colecionaveis' },
          { label: 'Revisões concluídas', value: String(colMetric?.completes ?? 0), sub: `Taxa ${colMetric?.rate ?? 0}%` },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
            <span className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold block">{k.label}</span>
            <span className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums block mt-0.5">{k.value}</span>
            <span className="text-[11px] text-slate-500 block">{k.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {COLLECTIBLE_CATEGORIES.map((cat) => {
          const count = ALL_COLLECTIBLES.filter((i) => i.categoryId === cat.id).length;
          return (
            <div key={cat.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">{cat.label}</h3>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                  cat.active
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500'
                }`}>
                  {cat.active ? 'Ativa' : 'Em preparação'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{cat.description}</p>
              <div className="text-[11px] font-mono text-slate-700 dark:text-slate-200 pt-1">
                {count} itens · Origem: {cat.sourceLabel}
              </div>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar colecionável por título, subcategoria ou ID..."
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] text-xs"
            />
          </div>
          <select
            value={colCatFilter}
            onChange={(e) => setColCatFilter(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1424] text-xs"
          >
            <option value="all">Todas as categorias</option>
            {COLLECTIBLE_CATEGORIES.filter((c) => c.active).map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {filteredCollectibles.slice(0, colVisibleLimit).map((item) => (
            <div key={item.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] space-y-1">
              <div className="flex items-start justify-between gap-2">
                <strong className="text-slate-900 dark:text-white line-clamp-1">{item.title}</strong>
                <Layers className="w-3.5 h-3.5 text-[#C89E3C] shrink-0" />
              </div>
              <div className="text-[11px] text-slate-500 line-clamp-2">{item.back}</div>
              <div className="text-[10px] font-mono text-slate-400">
                {item.subCategory} · {item.sourceLabel}
              </div>
            </div>
          ))}
        </div>

        {filteredCollectibles.length > colVisibleLimit && (
          <div className="pt-1 flex justify-center">
            <button
              type="button"
              onClick={() => setColVisibleLimit((v) => v + 40)}
              className="min-h-[38px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:border-[#C89E3C]"
            >
              Mostrar mais ({filteredCollectibles.length - colVisibleLimit} restantes)
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
