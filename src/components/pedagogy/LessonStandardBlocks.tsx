import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Lightbulb,
  Target,
} from 'lucide-react';
import {
  PedagogicalStageKey,
  TEVOK_PEDAGOGICAL_STAGES,
} from '../../data/curriculumAudit/types';

/**
 * Reusable Official TEVOK Pedagogical Pattern (v0.3.0):
 * CONHECER -> COMPREENDER -> INTERPRETAR -> RELACIONAR -> APLICAR -> ENSINAR
 */
export const LessonStageRail: React.FC<{
  activeStage?: PedagogicalStageKey;
  completedStages?: ReadonlyArray<PedagogicalStageKey>;
  onSelectStage?: (stage: PedagogicalStageKey) => void;
}> = ({ activeStage = 'conhecer', completedStages = [], onSelectStage }) => {
  const completedSet = new Set(completedStages);
  return (
    <div
      aria-label="Etapas do padrão pedagógico Tevok"
      className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin"
    >
      {TEVOK_PEDAGOGICAL_STAGES.map((st, idx) => {
        const isActive = st.key === activeStage;
        const isDone = completedSet.has(st.key);
        const Comp = onSelectStage ? 'button' : 'div';
        return (
          <React.Fragment key={st.key}>
            <Comp
              {...(onSelectStage
                ? { type: 'button' as const, onClick: () => onSelectStage(st.key) }
                : {})}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                isActive
                  ? 'bg-[#C89E3C] text-[#08101C] border-[#C89E3C]'
                  : isDone
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'
              } ${onSelectStage ? 'cursor-pointer' : ''}`}
            >
              <span className="font-mono text-[10px] opacity-80">{st.order}</span>
              <span>{st.label}</span>
              {isDone && <CheckCircle2 className="w-3 h-3 shrink-0" />}
            </Comp>
            {idx < TEVOK_PEDAGOGICAL_STAGES.length - 1 && (
              <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const LessonHeaderBlock: React.FC<{
  testament: 'AT' | 'NT';
  bookName: string;
  orderLabel: string;
  difficulty: string;
  estimatedMin: number;
  title: string;
  subtitle?: string;
  referenceNode?: React.ReactNode;
}> = ({
  testament,
  bookName,
  orderLabel,
  difficulty,
  estimatedMin,
  title,
  subtitle,
  referenceNode,
}) => (
  <header className="space-y-1.5">
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-[#A77D20] dark:text-[#DFB858]">
      <span>{testament === 'AT' ? 'Escola AT' : 'Escola NT'}</span>
      <span>·</span>
      <span>{bookName}</span>
      <span>·</span>
      <span>{orderLabel}</span>
      <span>·</span>
      <span>{difficulty}</span>
      <span>·</span>
      <span className="inline-flex items-center gap-1">
        <Clock className="w-3 h-3" /> {estimatedMin} min
      </span>
    </div>
    <h2 className="font-editorial text-xl sm:text-2xl font-semibold leading-snug text-slate-900 dark:text-white">
      {title}
    </h2>
    {subtitle && (
      <p className="text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>
    )}
    {referenceNode && <div className="pt-0.5 text-xs text-slate-600 dark:text-slate-300">{referenceNode}</div>}
  </header>
);

export const LessonSectionCard: React.FC<{
  stage: string;
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  tone?: 'default' | 'gold' | 'navy' | 'emerald';
  children: React.ReactNode;
}> = ({ stage, title, icon: Icon = BookOpen, tone = 'default', children }) => {
  const toneCls =
    tone === 'gold'
      ? 'bg-[#C89E3C]/10 border-[#C89E3C]/35 dark:bg-[#C89E3C]/10 dark:border-[#C89E3C]/35'
      : tone === 'navy'
      ? 'bg-slate-900 text-slate-100 border-slate-800 dark:bg-[#091220] dark:border-white/10'
      : tone === 'emerald'
      ? 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/25 dark:border-emerald-800/60'
      : 'bg-slate-50/80 border-slate-200 dark:bg-[#091220]/70 dark:border-white/10';

  return (
    <section className={`rounded-2xl border p-4 space-y-2 ${toneCls}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="w-4 h-4 text-[#C89E3C] dark:text-[#DFB858] shrink-0" />
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-800 dark:text-slate-100">
            {title}
          </h3>
        </div>
        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
          {stage}
        </span>
      </div>
      <div className="text-sm leading-relaxed">{children}</div>
    </section>
  );
};

export const LessonObjectivesBlock: React.FC<{ objectives: ReadonlyArray<string> }> = ({
  objectives,
}) => (
  <LessonSectionCard stage="1 · Conhecer" title="Objetivos de aprendizagem" icon={Target} tone="gold">
    <ul className="space-y-1">
      {objectives.map((obj, idx) => (
        <li key={idx} className="flex items-start gap-2 text-slate-800 dark:text-slate-100">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#C89E3C] dark:text-[#DFB858] shrink-0 mt-1" />
          <span>{obj}</span>
        </li>
      ))}
    </ul>
  </LessonSectionCard>
);

export const LessonSummaryBlock: React.FC<{ items: ReadonlyArray<string> }> = ({ items }) => (
  <LessonSectionCard stage="6 · Ensinar" title="Resumo dos aprendizados" icon={Lightbulb} tone="emerald">
    <ul className="space-y-1">
      {items.map((item, idx) => (
        <li key={idx} className="flex items-start gap-2 text-slate-700 dark:text-slate-200">
          <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  </LessonSectionCard>
);

export const LessonProgressBar: React.FC<{
  completed: number;
  total: number;
  label: string;
}> = ({ completed, total, label }) => {
  const pct = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <span className="font-mono tabular-nums text-[#A77D20] dark:text-[#DFB858] font-semibold">
          {completed}/{total} ({pct}%)
        </span>
      </div>
      <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#C89E3C] to-[#DFB858] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
