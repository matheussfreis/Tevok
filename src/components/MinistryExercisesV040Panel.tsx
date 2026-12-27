import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldCheck, Sparkles } from 'lucide-react';
import {
  LANGUAGE_DRILLS_V040,
  ORATORY_EXERCISES_V040,
  RESPONSIBLE_GIFT_REFLECTIONS_V040,
  SERMON_EXERCISES_V040,
} from '../data/ministryV040';

interface MinistryExercisesV040PanelProps {
  kind: 'preaching' | 'oratory' | 'languages' | 'gifts';
}

/**
 * Reusable collapsible progressive exercises panel for Tevok v0.4.0 Ministry Formation.
 * Keeps Gifts strictly reflective and non-diagnostic.
 */
export const MinistryExercisesV040Panel: React.FC<MinistryExercisesV040PanelProps> = ({ kind }) => {
  const [open, setOpen] = useState(false);

  const meta = {
    preaching: {
      title: `Exercícios Práticos de Pregação (${SERMON_EXERCISES_V040.length})`,
      subtitle: 'Modelos expositivos e temáticos com alerta homilético e autoavaliação.',
    },
    oratory: {
      title: `Práticas de Oratória (${ORATORY_EXERCISES_V040.length})`,
      subtitle: 'Treinos curtos de clareza, estrutura, argumentação e expressão.',
    },
    languages: {
      title: `Exercícios Contextuais Hebraico & Grego (${LANGUAGE_DRILLS_V040.length})`,
      subtitle: 'Atenção semântica em contexto real — evitando falácias etimológicas.',
    },
    gifts: {
      title: `Reflexões Responsáveis sobre Serviço & Dons (${RESPONSIBLE_GIFT_REFLECTIONS_V040.length})`,
      subtitle: 'Guia reflexivo bíblico — o Tevok nunca diagnostica dons espirituais automaticamente.',
    },
  }[kind];

  return (
    <section
      data-testid={`ministry-v040-${kind}`}
      className="bg-white dark:bg-[#111C30] border border-gold-400/35 rounded-2xl overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-white/[0.03]"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-navy-900 dark:text-gold-300">
            {kind === 'gifts' ? <ShieldCheck className="w-4 h-4 shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0" />}
            <span>{meta.title}</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{meta.subtitle}</p>
        </div>
        {open ? <ChevronUp className="w-4 h-4 shrink-0 text-slate-400" /> : <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />}
      </button>

      {open && (
        <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs">
          {kind === 'preaching' &&
            SERMON_EXERCISES_V040.map((ex) => (
              <div key={ex.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-navy-900 dark:text-white">{ex.title}</span>
                  <span className="font-mono text-[11px] text-gold-700 dark:text-gold-300">{ex.type} · {ex.baseRef}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{ex.objective}</p>
                <ol className="list-decimal pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                  {ex.outlineSteps.map((st) => <li key={st}>{st}</li>)}
                </ol>
                <p className="text-[11px] text-amber-700 dark:text-amber-300"><strong>Evite:</strong> {ex.commonPitfall}</p>
                <p className="text-[11px] text-slate-500 italic">Autoavaliação: {ex.selfCheckPrompt}</p>
              </div>
            ))}

          {kind === 'oratory' && (
            <div className="grid sm:grid-cols-2 gap-3">
              {ORATORY_EXERCISES_V040.map((ex) => (
                <div key={ex.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-navy-900 dark:text-white">{ex.title}</span>
                    <span className="font-mono text-[10px] text-gold-700 dark:text-gold-300">{ex.focus} · {ex.timeMinutes}m</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{ex.prompt}</p>
                  <ul className="list-disc pl-4 text-[11px] text-slate-500 space-y-0.5">
                    {ex.rubric.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {kind === 'languages' && (
            <div className="grid sm:grid-cols-2 gap-3">
              {LANGUAGE_DRILLS_V040.map((dr) => (
                <div key={dr.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-navy-900 dark:text-white">{dr.original} · {dr.transliteration}</span>
                    <span className="font-mono text-[10px] text-gold-700 dark:text-gold-300">{dr.language}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200"><strong>Sentidos em contexto:</strong> {dr.glosses.join(' · ')}</p>
                  <p className="text-slate-600 dark:text-slate-300">{dr.contextExample} ({dr.ref})</p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-300"><strong>Atenção:</strong> {dr.warningNote}</p>
                </div>
              ))}
            </div>
          )}

          {kind === 'gifts' &&
            RESPONSIBLE_GIFT_REFLECTIONS_V040.map((g) => (
              <div key={g.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-navy-900 dark:text-white">{g.theme}</span>
                  <span className="font-mono text-[11px] text-gold-700 dark:text-gold-300">{g.biblicalBasis}</span>
                </div>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                  {g.guidingQuestions.map((q) => <li key={q}>{q}</li>)}
                </ul>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">{g.safeguardNote}</p>
              </div>
            ))}
        </div>
      )}
    </section>
  );
};
