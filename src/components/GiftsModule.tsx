import React, { useMemo, useState } from 'react';
import { MinistryExercisesV040Panel } from './MinistryExercisesV040Panel';
import { AlertTriangle, ArrowLeft, CheckCircle2, ShieldCheck, SlidersHorizontal, Sparkles, XCircle } from 'lucide-react';
import { ArrowCarousel } from './ArrowCarousel';
import { InlineDomainQuiz } from './InlineDomainQuiz';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { GIFT_SELF_ASSESSMENT, PRACTICAL_SCENARIOS, SPIRIT_FRUIT, SPIRITUAL_GIFTS } from '../data/giftsData';
import { getDomainQuizQuestions } from '../engine/megaQuizBank';
import { QuizAttempt, QuizQuestion, TeolearnState, TranslationId } from '../types/teolearn';

interface GiftsModuleProps {
  state: TeolearnState;
  onBack: () => void;
  onSaveGiftAnswer: (id: string, value: number) => void;
  onRecordAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>, question: QuizQuestion) => void;
  onCompleteGiftsQuiz: (correctCount: number, totalCount: number) => void;
  translation?: TranslationId;
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  onOpenBibleChapter?: (chapterId: string) => void;
}

const DISCERNMENT_PILLARS = [
  {
    id: 'dp-1',
    title: '1. Teste da Palavra (Escrituras)',
    reference: '1 João 4:1; 1 Tessalonicenses 5:20–21',
    spiritSign: 'Concorda integralmente com o caráter e o ensino claro da Bíblia. Nunca contradiz o evangelho nem cria “novas revelações” acima da Escritura.',
    fleshSign: 'Pede para ignorar um versículo claro, inventa regras pessoais ou diz “Deus me revelou algo que você não pode questionar”.',
    question: 'Esta impressão ou fala resiste ao exame calmo da Bíblia aberta?',
  },
  {
    id: 'dp-2',
    title: '2. Teste de Cristo (Cristologia)',
    reference: '1 João 4:2–3; João 16:14',
    spiritSign: 'O Espírito Santo sempre glorifica Jesus Cristo — Sua cruz, ressurreição, suficiência e santidade.',
    fleshSign: 'O centro da conversa vira a pessoa do “profeta”, vaidade pessoal, dinheiro ou medo espiritual.',
    question: 'Isso me aproxima de Jesus com humildade ou exalta o ego de alguém?',
  },
  {
    id: 'dp-3',
    title: '3. Teste do Fruto e da Paz',
    reference: 'Gálatas 5:22–23; Tiago 3:17',
    spiritSign: 'Produz amor, mansidão, domínio próprio, verdade pura e paz lúcida — mesmo quando confronta um pecado com firmeza.',
    fleshSign: 'Nasce de raiva impulsiva, ciúme, pânico imediato, ansiedade acelerada ou necessidade de aprovação.',
    question: 'Qual fruto aparece no meu caráter e no ambiente após obedecer a essa direção?',
  },
  {
    id: 'dp-4',
    title: '4. Teste da Edificação e Ordem',
    reference: '1 Coríntios 14:3, 29, 40',
    spiritSign: 'Visa edificação, exortação e consolação do Corpo, respeitando a ordem no culto e o discernimento da comunidade madura.',
    fleshSign: 'Gera confusão, competição entre dons, acusações públicas ou constrangimento de pessoas vulneráveis.',
    question: 'A igreja local é fortalecida e lideranças maduras confirmam com sabedoria?',
  },
];

export const GiftsModule: React.FC<GiftsModuleProps> = ({
  state,
  onBack,
  onSaveGiftAnswer,
  onRecordAttempt,
  onCompleteGiftsQuiz,
  translation,
  glossaryPopovers,
  scripturePopovers,
  onOpenBibleChapter,
}) => {
  const activeTrans = translation ?? state.preferences.defaultTranslation;
  const gPop = glossaryPopovers ?? state.preferences.glossaryPopovers;
  const sPop = scripturePopovers ?? state.preferences.scripturePopovers;
  const rich = (text: string, enableGloss = gPop) => (
    <RichBibleText
      text={text}
      translation={activeTrans}
      enableGlossary={enableGloss}
      enableScripture={sPop}
      enableEntities
      enableOriginalWords
      onOpenBibleChapter={onOpenBibleChapter}
    />
  );

  const [tab, setTab] = useState<'catalogo' | 'discernir' | 'fruto' | 'autoconhecimento' | 'pratica' | 'quiz'>('discernir');
  const [showMenu, setShowMenu] = useState(false);
  const [groupFilter, setGroupFilter] = useState<string>('Todos');
  const [selectedGiftId, setSelectedGiftId] = useState(SPIRITUAL_GIFTS[0].id);
  const [discernIdx, setDiscernIdx] = useState(0);

  const giftsQuestions = useMemo(() => getDomainQuizQuestions('dons'), []);
  const filteredGifts = SPIRITUAL_GIFTS.filter((g) => groupFilter === 'Todos' || g.group === groupFilter);
  const selectedGift = SPIRITUAL_GIFTS.find((g) => g.id === selectedGiftId) ?? SPIRITUAL_GIFTS[0];

  const tendencies = useMemo(() => {
    return GIFT_SELF_ASSESSMENT.map((q) => ({
      area: q.area,
      score: state.giftAssessmentAnswers[q.id] ?? 0,
    }))
      .filter((t) => t.score > 0)
      .sort((a, b) => b.score - a.score);
  }, [state.giftAssessmentAnswers]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">Dons Espirituais</h1>
          <InfoPopover
            title="Dons e Discernimento"
            body={`${SPIRITUAL_GIFTS.length} dons catalogados, 4 testes bíblicos de discernimento, ${PRACTICAL_SCENARIOS.length} cenários práticos, ${GIFT_SELF_ASSESSMENT.length} afinidades e ${giftsQuestions.length} questões.`}
            align="left"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowMenu((v) => !v)}
          aria-label="Alternar seção de dons"
          title="Escolher seção"
          className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
            showMenu
              ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {tab === 'discernir' ? 'Discernir' : tab === 'catalogo' ? 'Catálogo' : tab === 'fruto' ? 'Fruto' : tab === 'autoconhecimento' ? 'Afinidades' : tab === 'pratica' ? 'Prática' : 'Quiz'}
          </span>
        </button>
      </div>

      {showMenu && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 p-2 bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm animate-pop-in">
          {[
            { id: 'discernir' as const, label: 'Discernir a Voz' },
            { id: 'catalogo' as const, label: `Catálogo (${SPIRITUAL_GIFTS.length})` },
            { id: 'fruto' as const, label: `Fruto (${SPIRIT_FRUIT.length})` },
            { id: 'autoconhecimento' as const, label: `Afinidades (${GIFT_SELF_ASSESSMENT.length})` },
            { id: 'pratica' as const, label: `Prática (${PRACTICAL_SCENARIOS.length})` },
            { id: 'quiz' as const, label: `Quiz (${giftsQuestions.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setShowMenu(false);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                tab === t.id
                  ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* DISCERNIMENTO: ESPÍRITO SANTO VS EMOÇÃO/CARNE */}
      {tab === 'discernir' && (
        <div className="space-y-4">
          <ArrowCarousel
            items={DISCERNMENT_PILLARS}
            controlledIndex={discernIdx}
            onIndexChange={setDiscernIdx}
            ariaLabel="Critérios bíblicos de discernimento espiritual"
            hideHeader
            renderItem={(p) => (
              <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial text-2xl font-semibold">{p.title}</h3>
                  <span className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    {rich(p.reference, false)}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4" />
                      Sinais do Espírito Santo
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{rich(p.spiritSign)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-300">
                      <XCircle className="w-4 h-4" />
                      Alertas de Emoção / Carne
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{rich(p.fleshSign)}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/30 text-xs sm:text-sm font-medium text-navy-900 dark:text-gold-200 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0 mt-0.5" />
                  <span>Pergunta de bolso: {p.question}</span>
                </div>
              </div>
            )}
          />

          <div className="flex flex-wrap gap-2 justify-end">
            <button
              type="button"
              onClick={() => setTab('quiz')}
              className="px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
            >
              Testar discernimento no Quiz →
            </button>
          </div>
        </div>
      )}

      {/* CATÁLOGO DE DONS */}
      {tab === 'catalogo' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['Todos', 'Manifestação (1 Co 12:4–11)', 'Ministeriais (Ef 4:11–13)', 'Serviço (Rm 12:6–8)'].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  groupFilter === g
                    ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950'
                    : 'bg-white dark:bg-[#111C30] border-slate-300 dark:border-slate-700'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
              {filteredGifts.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGiftId(g.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                    g.id === selectedGift.id
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-500/20 dark:border-gold-400'
                      : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                  }`}
                >
                  <div className="font-semibold text-sm">{g.name}</div>
                  <div className={`text-[11px] mt-0.5 ${g.id === selectedGift.id ? 'text-gold-300' : 'text-slate-500'}`}>
                    {g.reference} · {g.group.split(' ')[0]}
                  </div>
                </button>
              ))}
            </aside>

            <article className="lg:col-span-8 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
              <header className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="text-xs text-gold-700 dark:text-gold-300 font-medium">{selectedGift.group} · {rich(selectedGift.reference, false)}</div>
                <h2 className="font-editorial text-3xl font-semibold mt-1">{selectedGift.name}</h2>
              </header>

              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h3 className="font-semibold mb-1">O que é</h3>
                  <p className="text-slate-700 dark:text-slate-300">{rich(selectedGift.whatIs)}</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Finalidade</h3>
                  <p className="text-slate-700 dark:text-slate-300">{rich(selectedGift.purpose)}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-navy-50 dark:bg-white/[0.04] border border-navy-200 dark:border-slate-700">
                  <div className="text-xs font-semibold text-navy-800 dark:text-gold-300 mb-1">Tradição Batista Pentecostal</div>
                  <p className="text-slate-700 dark:text-slate-200">{rich(selectedGift.baptistPentecostal)}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Outras tradições</div>
                  <p className="text-slate-700 dark:text-slate-300">{rich(selectedGift.otherTraditions)}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h3 className="font-semibold mb-1">Como crescer com equilíbrio</h3>
                  <p className="text-slate-700 dark:text-slate-300">{rich(selectedGift.howToGrow)}</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Uso responsável</h3>
                  <p className="text-slate-700 dark:text-slate-300">{rich(selectedGift.responsibleUse)}</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-rose-700 dark:text-rose-400">Erros a evitar</h3>
                  <p className="text-slate-700 dark:text-slate-300">{rich(selectedGift.errorsToAvoid)}</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-emerald-700 dark:text-emerald-400">Edificação da Igreja</h3>
                  <p className="text-slate-700 dark:text-slate-300">{rich(selectedGift.churchEdification)}</p>
                </div>
              </div>
            </article>
          </div>
        </div>
      )}

      {/* FRUTO DO ESPÍRITO */}
      {tab === 'fruto' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400 reading-measure">
            {rich('Gálatas 5:22–23 descreve o Fruto do Espírito — diferente dos dons (que são capacitações de serviço), o fruto reflete o caráter cristão que todo crente é chamado a cultivar.')}
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SPIRIT_FRUIT.map((f) => (
              <div key={f.name} className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1.5">
                <h2 className="font-editorial text-xl font-semibold">{f.name}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">{rich(f.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AUTOCONHECIMENTO / PERFIL VISUAL */}
      {tab === 'autoconhecimento' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="font-editorial text-2xl font-semibold">Autoconhecimento ministerial</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Este questionário indica apenas <strong>tendências e interesses de serviço</strong> — nunca representa confirmação espiritual automática nem concessão de autoridade ministerial.
              </p>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {GIFT_SELF_ASSESSMENT.map((q) => {
                const val = state.giftAssessmentAnswers[q.id] ?? 0;
                return (
                  <div key={q.id} className="py-4 space-y-2.5">
                    <div className="text-sm">
                      <span className="font-semibold text-gold-700 dark:text-gold-300">{q.area}:</span>{' '}
                      {q.prompt}
                    </div>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => onSaveGiftAnswer(q.id, n)}
                          className={`w-10 h-10 rounded-lg border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                            val === n
                              ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950'
                              : 'border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                      <span className="text-[11px] text-slate-500 ml-2">1 = raramente · 5 = muito</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-xl font-semibold">Perfil visual de afinidades</h3>
            {tendencies.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Responda as afirmações ao lado para visualizar seu mapa de afinidades de serviço.
              </p>
            ) : (
              <div className="space-y-3">
                {tendencies.map((t, i) => (
                  <div key={t.area} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium flex items-center gap-1.5">
                        {i === 0 && <Sparkles className="w-3.5 h-3.5 text-gold-500" />}
                        {t.area}
                      </span>
                      <span className="font-mono text-xs tabular-nums">{t.score * 20}%</span>
                    </div>
                    <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          i === 0 ? 'bg-gold-500' : 'bg-navy-700 dark:bg-gold-400/70'
                        }`}
                        style={{ width: `${(t.score / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
              Converse com sua liderança local e observe como seu serviço edifica a comunidade ao longo do tempo.
            </p>
          </div>
        </div>
      )}

      {/* SITUAÇÕES PRÁTICAS */}
      {tab === 'pratica' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Diretriz inegociável: evite manipulação espiritual, promessas de cura garantida ou substituição de cuidados médicos profissionais.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {PRACTICAL_SCENARIOS.map((sc) => (
              <div key={sc.id} className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
                <h2 className="font-editorial text-xl font-semibold">{sc.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400"><strong>Situação:</strong> {rich(sc.situation)}</p>
                <p className="text-sm text-slate-800 dark:text-slate-200"><strong>Postura responsável:</strong> {rich(sc.responsibleResponse)}</p>
                <p className="text-xs text-rose-700 dark:text-rose-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <strong>Atenção:</strong> {rich(sc.warning)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUIZ DE DONS E DISCERNIMENTO */}
      {tab === 'quiz' && (
        <InlineDomainQuiz
          title="Quiz de Dons Espirituais e Discernimento"
          subtitle="Discernir o Espírito Santo vs. emoção/carne, 1 Co 12–14 e ética pastoral"
          questions={giftsQuestions}
          translation={activeTrans}
          glossaryPopovers={gPop}
          scripturePopovers={sPop}
          soundEffects={state.preferences.soundEffects}
          completedCount={state.giftsQuizzesCompleted ?? 0}
          onRecordAttempt={onRecordAttempt}
          onCompleteSession={onCompleteGiftsQuiz}
          onOpenBibleChapter={onOpenBibleChapter}
        />
      )}
      <MinistryExercisesV040Panel kind="gifts" />
    </div>
  );
};
