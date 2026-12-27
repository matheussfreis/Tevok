import React, { useEffect, useState } from 'react';
import { MinistryExercisesV040Panel } from './MinistryExercisesV040Panel';
import { ArrowLeft, CheckCircle2, HelpCircle } from 'lucide-react';
import {
  ORIGINAL_WORDS,
} from '../data/advancedData';
import { TranslationId } from '../types/teolearn';
import {
  buildOriginalWordStudyCheck,
  makeStudyActionKey,
  STUDY_XP_RULES,
  type StudyRewardRequest,
} from '../utils/studyXp';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { StudyVerificationBar } from './StudyVerificationBar';

interface LanguagesModuleProps {
  onBack: () => void;
  translation?: TranslationId;
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  rewardedActionIds?: string[];
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
}

export const LanguagesModule: React.FC<LanguagesModuleProps> = ({
  onBack,
  translation = 'kja',
  glossaryPopovers = true,
  scripturePopovers = true,
  rewardedActionIds = [],
  onCompleteStudyReward,
  onOpenBibleChapter,
}) => {
  const rich = (text: string) => (
    <RichBibleText
      text={text}
      translation={translation}
      enableGlossary={glossaryPopovers}
      enableScripture={scripturePopovers}
      onOpenBibleChapter={onOpenBibleChapter}
    />
  );
  const [filter, setFilter] = useState<'Todos' | 'Grego koiné' | 'Hebraico bíblico' | 'Aramaico'>(
    'Todos',
  );
  const [studiedWordIds, setStudiedWordIds] = useState<string[]>([]);
  void studiedWordIds;

  const words = ORIGINAL_WORDS.filter((w) => filter === 'Todos' || w.language === filter);
  const xpAmount = STUDY_XP_RULES.original_word.defaultXp;

  useEffect(() => {
    setStudiedWordIds(rewardedActionIds);
  }, [rewardedActionIds]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
            Idiomas Originais
          </h1>
          <InfoPopover
            title="Rigor lexical e gramatical"
            body="Baseado em fontes lexicais e gramaticais confiáveis de hebraico bíblico, aramaico e grego koiné, sem interpretações inventadas por som."
            align="left"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-white/10 rounded-xl">
          {(['Todos', 'Grego koiné', 'Hebraico bíblico', 'Aramaico'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setFilter(lang)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                filter === lang
                  ? 'bg-white dark:bg-navy-900 shadow-sm text-navy-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'Grego koiné' ? 'Grego' : lang === 'Hebraico bíblico' ? 'Hebraico' : lang}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {words.map((w) => {
          const actionKey = makeStudyActionKey('original_word', w.id);
          const isCompleted = rewardedActionIds.includes(actionKey);
          const check = buildOriginalWordStudyCheck(w);

          return (
            <article
              key={w.id}
              className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <div className="text-xs text-gold-700 dark:text-gold-300 font-medium inline-flex items-center gap-1.5">
                      <span>
                        {w.language} · {w.occurrences}
                      </span>
                      {isCompleted && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      )}
                    </div>
                    <div className="font-editorial text-2xl font-semibold mt-1">
                      {w.transliteration}
                    </div>
                    <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      Pronúncia aproximada: {w.pronunciation}
                    </div>
                  </div>
                  <div
                    className="text-3xl sm:text-4xl font-semibold text-navy-900 dark:text-white shrink-0"
                    dir={w.language === 'Grego koiné' ? 'ltr' : 'rtl'}
                  >
                    {w.original}
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Significado lexical:</strong>{' '}
                    <span className="text-slate-700 dark:text-slate-300">{rich(w.meaning)}</span>
                  </p>
                  <p>
                    <strong>Comparação de traduções:</strong>{' '}
                    <span className="text-slate-700 dark:text-slate-300">
                      {rich(w.comparison)}
                    </span>
                  </p>
                  <p>
                    <strong>Contexto gramatical:</strong>{' '}
                    <span className="text-slate-700 dark:text-slate-300">{rich(w.grammar)}</span>
                  </p>
                  <p className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    <strong>Exemplo bíblico:</strong> {rich(w.example)}
                  </p>
                </div>
              </div>

              {onCompleteStudyReward && (
                <StudyVerificationBar
                  compact
                  category="original_word"
                  itemId={w.id}
                  title={`Termo original: ${w.transliteration}`}
                  xpAmount={xpAmount}
                  isCompleted={isCompleted}
                  check={check}
                  onConfirmStudy={() =>
                    onCompleteStudyReward({
                      category: 'original_word',
                      itemId: w.id,
                      title: `${w.transliteration} (${w.original})`,
                      subtitle: `${w.language} · Léxico estudado`,
                      verified: true,
                    })
                  }
                />
              )}
              {!onCompleteStudyReward && (
                <div className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                  <HelpCircle className="w-3 h-3" />
                  <span>Estudo lexical disponível</span>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <MinistryExercisesV040Panel kind="languages" />
    </div>
  );
};
