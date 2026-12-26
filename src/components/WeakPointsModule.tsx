import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Target,
  Zap,
} from 'lucide-react';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { SCHOOL_UNITS } from '../data/schoolData';
import {
  analyzeWeakPoints,
  buildAdaptiveTracks,
  NT_GOSPELS_WHY,
  summarizeOutcomes,
} from '../engine/adaptiveEngine';
import { ModuleId, TeolearnState } from '../types/teolearn';

interface WeakPointsModuleProps {
  state: TeolearnState;
  onBack?: () => void;
  onSelectTrack: (trackId: string) => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onOpenModule: (mod: ModuleId, targetId?: string) => void;
  onStartFixationTest: (category?: string) => void;
  onReviewSingleQuestion?: (questionId: string) => void;
}

export const WeakPointsModule: React.FC<WeakPointsModuleProps> = ({
  state,
  onBack,
  onSelectTrack,
  onOpenBibleChapter,
  onOpenModule,
  onStartFixationTest,
  onReviewSingleQuestion,
}) => {
  const [filterUrgency, setFilterUrgency] = useState<'todos' | 'alta' | 'media' | 'estavel'>('todos');

  const weakPoints = useMemo(() => analyzeWeakPoints(state, SCHOOL_UNITS), [state]);
  const tracks = useMemo(() => buildAdaptiveTracks(state, SCHOOL_UNITS), [state]);
  const outcomes = useMemo(() => summarizeOutcomes(state.attempts), [state.attempts]);
  const pendingReviewList = useMemo(
    () =>
      state.reviews
        .filter((r) => !r.mastered && r.itemType === 'question')
        .sort((a, b) => (a.reason === 'idk' && b.reason !== 'idk' ? -1 : a.reason !== 'idk' && b.reason === 'idk' ? 1 : 0)),
    [state.reviews]
  );
  const pendingIdk = pendingReviewList.filter((r) => r.reason === 'idk').length;
  const learnedIdkCount = state.learnedIdkQuestionIds?.length ?? 0;
  const pendingWrong = pendingReviewList.filter((r) => r.reason === 'wrong').length;

  const filteredWeak = weakPoints.filter((w) => filterUrgency === 'todos' || w.urgency === filterUrgency);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar"
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
            Pontos Fracos e Revisão
          </h1>
          <InfoPopover
            title="Diagnóstico contínuo e correções guiadas"
            body="Separamos acertos, erros e “Não sei”. Ao corrigir uma dúvida, mostramos primeiro a explicação bíblica e reenviamos apenas a questão que falhou."
            align="left"
          />
        </div>

        <button
          type="button"
          onClick={() =>
            pendingReviewList.length > 0 && onReviewSingleQuestion
              ? onReviewSingleQuestion(pendingReviewList[0].refId)
              : onStartFixationTest()
          }
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-xs hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5" />
          {pendingReviewList.length > 0 ? 'Corrigir próxima' : 'Teste de Fixação'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Honest Summary Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Acertos confirmados</div>
          <div className="text-2xl font-semibold tabular-nums mt-1 text-emerald-700 dark:text-emerald-400">
            {outcomes.correct}
          </div>
          <div className="text-xs text-slate-500 mt-1">Conhecimento demonstrado</div>
        </div>
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Erros pendentes</div>
          <div className="text-2xl font-semibold tabular-nums mt-1 text-rose-700 dark:text-rose-400">
            {pendingWrong}
          </div>
          <div className="text-xs text-slate-500 mt-1">Aguardando revisão</div>
        </div>
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">“Não sei” pendentes</div>
          <div className="text-2xl font-semibold tabular-nums mt-1 text-gold-700 dark:text-gold-300">
            {pendingIdk}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Aprendidos: {learnedIdkCount} · prior. aprendizado
          </div>
        </div>
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Testes de fixação</div>
          <div className="text-2xl font-semibold tabular-nums mt-1 text-navy-900 dark:text-white">
            {state.fixationTestsCompleted ?? 0}
          </div>
          <div className="text-xs text-slate-500 mt-1">Concluídos no total</div>
        </div>
      </section>

      {/* Pending Single-Question Corrections ("Não sei" & Wrong) */}
      {pendingReviewList.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-2xl font-semibold">
                Questões para corrigir ({pendingReviewList.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ao corrigir uma dúvida, explicamos o assunto primeiro e depois você responde somente aquela questão.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {pendingReviewList.slice(0, 6).map((rev) => (
              <div
                key={rev.id}
                className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`font-semibold ${
                        rev.reason === 'idk'
                          ? 'text-gold-700 dark:text-gold-300'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {rev.reason === 'idk' ? '“Não sei” para aprender' : 'Erro para corrigir'}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">{rev.category}</span>
                  </div>
                  <p className="text-sm font-medium text-navy-900 dark:text-slate-100 leading-snug">
                    {rev.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onReviewSingleQuestion
                      ? onReviewSingleQuestion(rev.refId)
                      : onStartFixationTest(rev.category)
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold hover:opacity-95 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  Explicar e corrigir só esta →
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Weak Points Breakdown */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-editorial text-2xl font-semibold">Mapa de categorias</h2>
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-white/10 rounded-lg">
            {[
              { id: 'todos' as const, label: 'Todas' },
              { id: 'alta' as const, label: 'Prioridade alta' },
              { id: 'media' as const, label: 'Atenção' },
              { id: 'estavel' as const, label: 'Estáveis' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterUrgency(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  filterUrgency === tab.id
                    ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredWeak.length === 0 ? (
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
            <Target className="w-8 h-8 text-gold-500 mx-auto" />
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="font-editorial text-xl font-semibold">
                {weakPoints.length === 0
                  ? 'Ainda não há dados suficientes'
                  : 'Nenhum item nesta faixa de prioridade'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {weakPoints.length === 0
                  ? 'Faça um Teste de Fixação ou um quiz adaptativo para o algoritmo mapear exatamente onde concentrar seus estudos.'
                  : 'Alterne o filtro acima para ver todas as suas áreas avaliadas.'}
              </p>
            </div>
            {weakPoints.length === 0 && (
              <button
                type="button"
                onClick={() => onStartFixationTest('Evangelhos')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm"
              >
                Fazer diagnóstico rápido dos Evangelhos
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <ArrowCarousel
            items={filteredWeak}
            ariaLabel="Categorias de pontos fracos"
            subtitle="Use as setas para focar em uma área por vez"
            renderItem={(item) => {
              const Icon =
                item.urgency === 'alta'
                  ? item.idk > 0
                    ? HelpCircle
                    : AlertCircle
                  : item.urgency === 'media'
                  ? Target
                  : CheckCircle2;
              const toneClass =
                item.urgency === 'alta'
                  ? 'text-rose-700 dark:text-rose-400'
                  : item.urgency === 'media'
                  ? 'text-gold-700 dark:text-gold-300'
                  : 'text-emerald-700 dark:text-emerald-400';

              return (
                <div
                  key={item.category}
                  className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className={`inline-flex items-center gap-1.5 text-xs font-medium ${toneClass}`}>
                          <Icon className="w-3.5 h-3.5" />
                          {item.urgency === 'alta'
                            ? 'Prioridade alta'
                            : item.urgency === 'media'
                            ? 'Reforço recomendado'
                            : 'Estável'}
                        </div>
                        <h3 className="font-editorial text-2xl font-semibold">{item.category}</h3>
                      </div>
                      <span className="font-mono text-xl font-semibold tabular-nums text-navy-900 dark:text-gold-300">
                        {item.masteryPercent}%
                      </span>
                    </div>

                    <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-transform duration-300 origin-left ${
                          item.urgency === 'alta'
                            ? 'bg-rose-500'
                            : item.urgency === 'media'
                            ? 'bg-gold-500'
                            : 'bg-emerald-600'
                        }`}
                        style={{ transform: `scaleX(${Math.max(0.04, item.masteryPercent / 100)})` }}
                      />
                    </div>

                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Acertos: {item.correct} · Erros: {item.wrong} · Não sei: {item.idk}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.actionTip}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onStartFixationTest(item.category)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold hover:opacity-95 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Fixar agora
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenBibleChapter(item.suggestedChapterId)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Ler capítulo base
                    </button>
                    {item.suggestedUnitId && (
                      <button
                        type="button"
                        onClick={() => onOpenModule('escola', item.suggestedUnitId)}
                        className="text-xs font-medium text-navy-700 dark:text-gold-300 hover:underline px-2 cursor-pointer"
                      >
                        Ver aula →
                      </button>
                    )}
                  </div>
                </div>
              );
            }}
          />
        )}
      </section>

      {/* Different Tracks to Follow */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-editorial text-2xl font-semibold">Escolha sua trilha de estudo</h2>
              <InfoPopover
                title="Por que os 4 Evangelhos e o NT vêm primeiro?"
                body={NT_GOSPELS_WHY}
              />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Você pode alternar de trilha a qualquer momento — o algoritmo destaca a recomendação inicial ideal.
            </p>
          </div>
        </div>

        <ArrowCarousel
          items={tracks}
          ariaLabel="Trilhas de reforço"
          subtitle="Use ← / → para comparar trilhas"
          renderItem={(track) => {
            const isActive = state.profile.activeTrackId === track.id;
            const doneCount = track.steps.filter((s) => s.done).length;
            const pct = track.steps.length === 0 ? 0 : Math.round((doneCount / track.steps.length) * 100);

            return (
              <div
                key={track.id}
                className={`rounded-2xl border p-5 sm:p-6 space-y-4 flex flex-col justify-between transition-colors ${
                  isActive
                    ? 'bg-white dark:bg-[#111C30] border-gold-500 shadow-sm'
                    : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className={track.recommended ? 'text-gold-700 dark:text-gold-300 font-semibold' : ''}>
                          {track.recommended ? 'Recomendada' : track.focusTag}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{doneCount}/{track.steps.length} etapas</span>
                      </div>
                      <h3 className="font-editorial text-xl font-semibold leading-snug">
                        {track.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{track.subtitle}</p>
                    </div>
                    <InfoPopover
                      align="right"
                      title="Por que seguir esta trilha"
                      body={track.whyRecommended}
                      label={`Por que seguir ${track.title}`}
                    />
                  </div>

                  <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gold-500 transition-transform duration-300 origin-left"
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
                  </div>

                  <ol className="space-y-2 pt-1">
                    {track.steps.map((step, i) => (
                      <li key={step.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (step.module === 'biblia' && step.targetId) {
                              onOpenBibleChapter(step.targetId);
                            } else if (step.module === 'revisao') {
                              onStartFixationTest(step.targetId);
                            } else {
                              onOpenModule(step.module, step.targetId);
                            }
                          }}
                          className="w-full text-left flex items-center justify-between gap-3 py-1.5 px-2 -mx-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 text-sm transition-colors cursor-pointer"
                        >
                          <span className={`flex items-center gap-2.5 ${step.done ? 'text-slate-400 line-through' : ''}`}>
                            <span className={`font-mono text-xs tabular-nums w-5 text-center ${step.done ? 'text-emerald-600' : 'text-gold-700 dark:text-gold-300'}`}>
                              {step.done ? '✓' : `${i + 1}`}
                            </span>
                            <span>{step.label}</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-gold-50 text-gold-800 dark:bg-gold-500/20 dark:text-gold-200 border border-gold-300 dark:border-gold-500/40'
                        : 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 hover:opacity-95'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    {isActive ? 'Trilha ativa no painel' : 'Ativar esta trilha'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextStep = track.steps.find((s) => !s.done) ?? track.steps[0];
                      if (!nextStep) return;
                      if (nextStep.module === 'biblia' && nextStep.targetId) onOpenBibleChapter(nextStep.targetId);
                      else if (nextStep.module === 'revisao') onStartFixationTest(nextStep.targetId);
                      else onOpenModule(nextStep.module, nextStep.targetId);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-navy-700 dark:text-gold-300 hover:underline cursor-pointer"
                  >
                    Próximo passo
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          }}
        />
      </section>
    </div>
  );
};
