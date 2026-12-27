import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  ALL_66_BOOKS_CURRICULUM_MATRIX,
} from '../data/curriculumAudit';
import type { BookCurriculumMatrixEntry } from '../data/curriculumAudit/types';
import { runPedagogicalAudit } from '../utils/pedagogicalValidator';
import { auditRanksAndAchievements } from '../utils/ranksAndAchievementsAudit';
import { matchesSearchQuery } from '../utils/textSearch';
import { APP_VERSION_LABEL } from '../config/appMeta';
import { FilterStrip, FilterStripOption } from './ui/FilterStrip';

type PedagogyFilterKey = 'todos' | 'AT' | 'NT' | 'atencao';

const STATUS_STYLE: Record<BookCurriculumMatrixEntry['editorialStatus'], string> = {
  IMPLEMENTADO: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  PARCIALMENTE_IMPLEMENTADO: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  EM_DESENVOLVIMENTO: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  PENDENTE: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  NAO_VALIDADO: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
};

const STATUS_LABEL: Record<BookCurriculumMatrixEntry['editorialStatus'], string> = {
  IMPLEMENTADO: 'Implementado',
  PARCIALMENTE_IMPLEMENTADO: 'Parcial',
  EM_DESENVOLVIMENTO: 'Em desenv.',
  PENDENTE: 'Pendente',
  NAO_VALIDADO: 'Não validado',
};

export const AdminPedagogyAuditTab: React.FC = () => {
  const [filter, setFilter] = useState<PedagogyFilterKey>('todos');
  const [query, setQuery] = useState('');
  const [showIssues, setShowIssues] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const audit = useMemo(() => runPedagogicalAudit(), []);
  const ranksAudit = useMemo(() => auditRanksAndAchievements(), []);

  const attentionCount = useMemo(
    () =>
      ALL_66_BOOKS_CURRICULUM_MATRIX.filter(
        (b) => b.editorialStatus !== 'IMPLEMENTADO',
      ).length,
    [],
  );

  const filterOptions: ReadonlyArray<FilterStripOption<PedagogyFilterKey>> = useMemo(
    () => [
      { id: 'todos', label: 'Todos', count: 66 },
      { id: 'AT', label: 'Antigo Testamento', count: 39 },
      { id: 'NT', label: 'Novo Testamento', count: 27 },
      { id: 'atencao', label: 'Revisão prioritária', count: attentionCount },
    ],
    [attentionCount],
  );

  const filteredBooks = useMemo(() => {
    return ALL_66_BOOKS_CURRICULUM_MATRIX.filter((entry) => {
      if (filter === 'AT' && entry.testament !== 'AT') return false;
      if (filter === 'NT' && entry.testament !== 'NT') return false;
      if (filter === 'atencao' && entry.editorialStatus === 'IMPLEMENTADO') {
        return false;
      }
      if (!query.trim()) return true;
      return matchesSearchQuery(query, [
        entry.name,
        entry.bookId,
        entry.literaryCategory,
        entry.editorialStatus,
        entry.identifiedGaps.join(' '),
      ]);
    });
  }, [filter, query]);

  const buildTextReport = () => {
    const lines = [
      `TEVOK ${APP_VERSION_LABEL} — Relatório de Auditoria Pedagógica (66 livros / ${audit.totalLessons} lições)`,
      `Gerado em: ${new Date(audit.generatedAtIso).toLocaleString('pt-BR')}`,
      `Referências válidas: ${audit.validRefsCount}/${audit.totalLessons} (inválidas: ${audit.invalidRefsCount})`,
      `IDs duplicados: ${audit.duplicateIdsCount} | Títulos duplicados: ${audit.duplicateTitlesCount}`,
      `Cobertura média estimada: ${audit.averageCoveragePercent}% (teto honesto de 96% pré-revisão humana)`,
      `Ranks: ${ranksAudit.ranksCount} (monotônico: ${ranksAudit.ranksMonotonicXp ? 'sim' : 'não'}) | Conquistas: ${ranksAudit.totalAchievements} (duplicatas: ${ranksAudit.duplicateAchievementIds.length})`,
      '',
      'Livros com atenção editorial:',
      ...ALL_66_BOOKS_CURRICULUM_MATRIX.filter((b) => b.editorialStatus !== 'IMPLEMENTADO' || b.identifiedGaps.length > 0).map(
        (b) =>
          `- [${b.testament}] ${b.name}: ${b.existingLessonCount} aulas (rec. ${b.recommendedRange.min}–${b.recommendedRange.max}) | ${b.editorialStatus} | ${b.identifiedGaps.join('; ')}`,
      ),
    ];
    return lines.join('\n');
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(buildTextReport());
      setFeedback('Relatório copiado para a área de transferência.');
    } catch {
      setFeedback('Não foi possível copiar automaticamente neste navegador.');
    }
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const handleDownloadJson = () => {
    const payload = {
      generatedAtIso: audit.generatedAtIso,
      summary: audit,
      ranksAndAchievements: ranksAudit,
      matrix66Books: ALL_66_BOOKS_CURRICULUM_MATRIX,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tevok-auditoria-pedagogica-66-livros.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('Arquivo JSON exportado.');
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const handleDownloadCsv = () => {
    const headers = [
      'LivroID',
      'Livro',
      'Testamento',
      'Divisao',
      'Capitulos',
      'AulasAtuais',
      'RecMin',
      'RecMax',
      'Temas%',
      'Passagens%',
      'Contexto%',
      'Teologia%',
      'CoberturaGeral%',
      'StatusEditorial',
      'Lacunas',
    ];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = ALL_66_BOOKS_CURRICULUM_MATRIX.map((b) =>
      [
        b.bookId,
        b.name,
        b.testament,
        b.literaryCategory,
        b.chaptersCount,
        b.existingLessonCount,
        b.recommendedRange.min,
        b.recommendedRange.max,
        b.coverage.essentialThemesPercent,
        b.coverage.keyPassagesPercent,
        b.coverage.historicalContextPercent,
        b.coverage.theologicalPercent,
        b.coverage.overallPercent,
        b.editorialStatus,
        b.identifiedGaps.join(' | '),
      ]
        .map(escape)
        .join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tevok-matriz-curricular-66-livros.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('Arquivo CSV exportado.');
    window.setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <div className="space-y-5" data-testid="admin-pedagogy-tab">
      {/* KPI strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#0C1829] text-white border border-white/10 space-y-1">
          <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-gold-300" />
            Livros auditados
          </div>
          <div className="font-mono text-2xl font-semibold tabular-nums">
            {audit.totalBooks}
          </div>
          <div className="text-[11px] text-slate-400">
            {audit.otBooksCount} AT · {audit.ntBooksCount} NT
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            Aulas e referências
          </div>
          <div className="font-mono text-2xl font-semibold tabular-nums text-navy-900 dark:text-white">
            {audit.validRefsCount}/{audit.totalLessons}
          </div>
          <div className="text-[11px] text-slate-500">
            {audit.invalidRefsCount} inválidas · {audit.duplicateIdsCount} IDs dup.
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-gold-500" />
            Cobertura honesta média
          </div>
          <div className="font-mono text-2xl font-semibold tabular-nums text-navy-900 dark:text-white">
            {audit.averageCoveragePercent}%
          </div>
          <div className="text-[11px] text-slate-500">
            Teto 96% pré-revisão humana
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            Ranks e Conquistas
          </div>
          <div className="font-mono text-2xl font-semibold tabular-nums text-navy-900 dark:text-white">
            {ranksAudit.ranksCount} / {ranksAudit.totalAchievements}
          </div>
          <div className="text-[11px] text-slate-500">
            {attentionCount} livros em revisão prioritária
          </div>
        </div>
      </section>

      {/* Actions + Filter bar */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white">
              Matriz Curricular dos 66 Livros
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Auditoria estrutural de {audit.otLessonsCount} estudos AT e {audit.ntLessonsCount} lições NT sem declarações infladas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              Copiar resumo
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              JSON
            </button>
          </div>
        </div>

        {feedback && (
          <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300">
            {feedback}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <FilterStrip
            options={filterOptions}
            value={filter}
            onChange={setFilter}
            ariaLabel="Filtrar matriz curricular por testamento ou atenção"
          />
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar livro, divisão ou lacuna..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950/60 text-xs focus:outline-none focus:border-gold-400"
            />
          </div>
        </div>

        {/* 66-book matrix table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-semibold">Livro</th>
                <th className="py-2 pr-3 font-semibold">Test. / Divisão</th>
                <th className="py-2 pr-3 font-semibold">Aulas (Rec.)</th>
                <th className="py-2 pr-3 font-semibold">Temas</th>
                <th className="py-2 pr-3 font-semibold">Passagens</th>
                <th className="py-2 pr-3 font-semibold">Contexto</th>
                <th className="py-2 pr-3 font-semibold">Teologia</th>
                <th className="py-2 pr-3 font-semibold">Geral</th>
                <th className="py-2 pr-3 font-semibold">Status</th>
                <th className="py-2 font-semibold">Lacunas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredBooks.map((b) => (
                <tr key={b.bookId} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-3 font-semibold text-navy-900 dark:text-white whitespace-nowrap">
                    {b.name}
                    <span className="ml-1.5 font-mono text-[10px] text-slate-400">{b.chaptersCount}c</span>
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                    <span className="font-mono text-[10px] font-semibold mr-1.5 text-gold-700 dark:text-gold-300">
                      {b.testament}
                    </span>
                    {b.literaryCategory}
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap">
                    {b.existingLessonCount}
                    <span className="text-slate-400 ml-1">
                      ({b.recommendedRange.min}–{b.recommendedRange.max})
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{b.coverage.essentialThemesPercent}%</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{b.coverage.keyPassagesPercent}%</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{b.coverage.historicalContextPercent}%</td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums">{b.coverage.theologicalPercent}%</td>
                  <td className="py-2.5 pr-3 font-mono font-semibold tabular-nums text-navy-900 dark:text-gold-300">
                    {b.coverage.overallPercent}%
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${STATUS_STYLE[b.editorialStatus]}`}>
                      {STATUS_LABEL[b.editorialStatus]}
                    </span>
                  </td>
                  <td className="py-2.5 text-[11px] text-slate-600 dark:text-slate-400 max-w-xs">
                    {b.identifiedGaps.length > 0 ? b.identifiedGaps.join(' · ') : '—'}
                  </td>
                </tr>
              ))}
              {filteredBooks.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-6 text-center text-slate-500">
                    Nenhum livro corresponde ao filtro atual.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Collapsible validation issues */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 space-y-3">
        <button
          type="button"
          onClick={() => setShowIssues((v) => !v)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-navy-900 dark:text-white">
              Alertas e recomendações de auditoria ({audit.issues.length})
            </h3>
          </div>
          {showIssues ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {showIssues && (
          <div className="space-y-2 pt-1">
            {audit.issues.slice(0, 40).map((issue) => (
              <div
                key={issue.id}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/50 text-xs flex items-start justify-between gap-3"
              >
                <span className="text-slate-700 dark:text-slate-200 leading-relaxed">{issue.message}</span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300 shrink-0">
                  {issue.code}
                </span>
              </div>
            ))}
            {audit.issues.length === 0 && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                Nenhum alerta estrutural encontrado.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
