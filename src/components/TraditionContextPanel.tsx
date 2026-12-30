import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Scale, ShieldCheck } from 'lucide-react';
import {
  DOCTRINAL_CONTEXT_BY_ID,
  findMatchingPerspectiveForUser,
  formatReligiousPreferenceLabel,
  type DoctrinalContextTopicId,
  type ReligiousPreference,
} from '../data/religiousTraditionsData';

interface TraditionContextPanelProps {
  topicId: DoctrinalContextTopicId;
  religiousPreference?: ReligiousPreference | null;
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Discreet, collapsible Christian contextualization panel (v0.5.6).
 *
 * STRICT DOCTRINAL INTEGRITY:
 * - Always presents Tevok's official biblical position (Batista Pentecostal) clearly first.
 * - Shows historically recognized Christian perspectives with biblical references, historical
 *   context, convergences, and divergences without ever altering Tevok's core teachings.
 * - Subtly highlights the perspective aligned with the student's informed tradition (if any)
 *   strictly as a reading lens, never hiding Scripture or other Christian views.
 */
export const TraditionContextPanel: React.FC<TraditionContextPanelProps> = ({
  topicId,
  religiousPreference,
  defaultOpen = false,
  className = '',
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const topic = DOCTRINAL_CONTEXT_BY_ID.get(topicId);

  const matchedPerspective = useMemo(
    () => (topic ? findMatchingPerspectiveForUser(topic, religiousPreference) : null),
    [topic, religiousPreference],
  );
  const userTraditionLabel = useMemo(
    () => formatReligiousPreferenceLabel(religiousPreference),
    [religiousPreference],
  );

  if (!topic) return null;

  return (
    <section
      data-testid={`tradition-context-panel-${topic.id}`}
      className={`rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#101C2E] overflow-hidden ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gold-500/12 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300 flex items-center justify-center shrink-0 mt-0.5">
            <Scale className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-gold-700 dark:text-gold-300">
                Contextualização entre tradições cristãs
              </span>
              {userTraditionLabel && matchedPerspective && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  · Nota para {userTraditionLabel}
                </span>
              )}
            </div>
            <h4 className="text-sm font-semibold text-navy-950 dark:text-white leading-snug mt-0.5">
              {topic.title}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              {topic.subtitle}
            </p>
          </div>
        </div>
        <span className="text-slate-400 dark:text-slate-500 shrink-0">
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-white/10 space-y-4">
          {/* 1. Tevok's Primary Biblical Position (Unchanged) */}
          <div className="rounded-xl border border-gold-400/35 bg-gold-50/55 dark:bg-gold-500/[0.08] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-navy-950 dark:text-gold-200 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-gold-700 dark:text-gold-300" />
                {topic.tevokPosition.label}
              </span>
              <span className="text-[11px] font-medium text-gold-800 dark:text-gold-300/90">
                {topic.tevokPosition.biblicalBasis.join(' · ')}
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
              {topic.tevokPosition.summary}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 italic leading-relaxed">
              {topic.tevokPosition.pastoralFocus}
            </p>
          </div>

          {/* 2. Historical Context + Convergences / Divergences */}
          <div className="space-y-2.5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Contexto histórico e teológico
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1">
                {topic.historicalContext}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-emerald-200/70 dark:border-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-500/[0.05] p-3 space-y-1.5">
                <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  Convergências cristãs centrais
                </p>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                  {topic.convergences.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02] p-3 space-y-1.5">
                <p className="text-[11px] font-semibold text-navy-900 dark:text-slate-200">
                  Onde surgem leituras distintas
                </p>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                  {topic.divergences.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* 3. Historically Recognized Christian Perspectives */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Principais perspectivas cristãs reconhecidas
            </p>
            <div className="space-y-2">
              {topic.perspectives.map((persp) => {
                const isUserLens = matchedPerspective?.id === persp.id;
                return (
                  <div
                    key={persp.id}
                    className={`rounded-xl border p-3 space-y-1.5 ${
                      isUserLens
                        ? 'border-gold-500/55 bg-gold-50/40 dark:bg-gold-500/[0.07]'
                        : 'border-slate-200/80 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-navy-950 dark:text-white">
                        {persp.traditionLabel}
                      </span>
                      {isUserLens && (
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-gold-700 dark:text-gold-300">
                          Sua tradição informada
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {persp.summary}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Base citada: {persp.biblicalBasis.join(', ')}</span>
                      <span className="italic">{persp.historicalNote}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Doctrinal Safeguard Footer */}
          <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] px-3 py-2.5 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {topic.doctrinalBoundaryNote}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
