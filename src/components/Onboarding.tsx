import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Compass,
  Sparkles,
  User,
} from 'lucide-react';
import {
  MasteryFocus,
  QuizAttempt,
  SelfKnowledgeLevel,
  TranslationId,
  UserProfile,
} from '../types/teolearn';
import { DiagnosticAnalysis } from '../engine/adaptiveEngine';
import { ALL_TRANSLATIONS, BibleTranslationMeta } from '../engine/bibleLibrary';
import { createProfileCreationTimestamps } from '../utils/profileIdentity';
import { TranslationDescriptionExpander } from './TranslationDescriptionExpander';

interface OnboardingProps {
  initialProfile: UserProfile;
  onComplete: (
    profile: UserProfile,
    diagnosticAttempts: QuizAttempt[],
    analysis: DiagnosticAnalysis | null,
    preferredTranslation?: TranslationId
  ) => void;
  onSkip: (name?: string) => void;
}

type Phase = 'landing' | 'setup';

interface FamiliarityOption {
  id: string;
  label: string;
  subtitle: string;
  selfKnowledge: SelfKnowledgeLevel;
  experience: UserProfile['experience'];
  readingDuration: UserProfile['readingDuration'];
}

const FAMILIARITY_OPTIONS: FamiliarityOption[] = [
  {
    id: 'iniciante',
    label: 'Estou começando agora',
    subtitle: 'Quero passos simples, linguagem clara e acolhimento desde o início.',
    selfKnowledge: 'nenhum',
    experience: 'Iniciante',
    readingDuration: 'menos_6m',
  },
  {
    id: 'ocasional',
    label: 'Leio de vez em quando',
    subtitle: 'Já conheço algumas passagens e quero criar constância.',
    selfKnowledge: 'baixo',
    experience: 'Leitor ocasional',
    readingDuration: '6m_a_2a',
  },
  {
    id: 'frequente',
    label: 'Leio com frequência',
    subtitle: 'Quero organizar melhor meus estudos e aprofundar o contexto.',
    selfKnowledge: 'moderado',
    experience: 'Estudante regular',
    readingDuration: '2a_a_5a',
  },
  {
    id: 'aprofundado',
    label: 'Já estudo e ensino',
    subtitle: 'Busco ferramentas de estudo, revisão e preparo de mensagens.',
    selfKnowledge: 'avancado',
    experience: 'Líder ou professor',
    readingDuration: 'mais_5a',
  },
];

interface FocusOption {
  id: string;
  label: string;
  subtitle: string;
  focuses: MasteryFocus[];
  trackId: string;
  goal: string;
}

const FOCUS_OPTIONS: FocusOption[] = [
  {
    id: 'evangelhos',
    label: 'Conhecer Jesus nos Evangelhos',
    subtitle: 'Começar pelos ensinos, milagres e caminho de Cristo.',
    focuses: ['evangelhos', 'novo_testamento'],
    trackId: 'track-evangelhos',
    goal: 'Conhecer Jesus nos Evangelhos e crescer na fé',
  },
  {
    id: 'habito',
    label: 'Criar o hábito diário de leitura',
    subtitle: 'Leituras curtas por dia com acompanhamento simples.',
    focuses: ['evangelhos', 'novo_testamento'],
    trackId: 'track-evangelhos',
    goal: 'Manter uma rotina constante e leve nas Escrituras',
  },
  {
    id: 'panorama',
    label: 'Entender a história e os livros da Bíblia',
    subtitle: 'Conectar personagens, contexto e mensagem de cada livro.',
    focuses: ['novo_testamento', 'antigo_testamento', 'interpretacao'],
    trackId: 'track-evangelhos',
    goal: 'Compreender o panorama geral e o contexto bíblico',
  },
  {
    id: 'ensino',
    label: 'Estudar com profundidade e compartilhar',
    subtitle: 'Aprofundar doutrinas, revisão e preparo de estudos.',
    focuses: ['doutrina', 'pregacao_dons'],
    trackId: 'track-evangelhos',
    goal: 'Aprofundar o conhecimento bíblico e servir no ensino',
  },
];

const FEATURED_TRANSLATION_IDS: TranslationId[] = ['kja', 'nvi', 'ntlh', 'arc', 'ara', 'nvt'];
const TOTAL_STEPS = 4;

export const Onboarding: React.FC<OnboardingProps> = ({
  initialProfile,
  onComplete,
  onSkip,
}) => {
  const [phase, setPhase] = useState<Phase>('landing');
  const [step, setStep] = useState<number>(1);
  const [showQuickStart, setShowQuickStart] = useState(false);

  const [name, setName] = useState(initialProfile.name || '');
  const [ageInput, setAgeInput] = useState<string>(
    initialProfile.age && initialProfile.age > 0 ? String(initialProfile.age) : ''
  );
  const [familiarityId, setFamiliarityId] = useState<string>('iniciante');
  const [dailyMinutes, setDailyMinutes] = useState<number>(initialProfile.dailyMinutes || 10);
  const [selectedTranslation, setSelectedTranslation] = useState<TranslationId>('kja');
  const [focusId, setFocusId] = useState<string>('evangelhos');
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  const [expandedTranslations, setExpandedTranslations] = useState<Record<string, boolean>>({});

  const toggleTranslationDescription = (id: TranslationId) => {
    setExpandedTranslations((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const featuredTranslations = useMemo(
    () =>
      FEATURED_TRANSLATION_IDS.map((id) => ALL_TRANSLATIONS.find((t) => t.id === id)).filter(
        (t): t is BibleTranslationMeta => Boolean(t)
      ),
    []
  );

  const otherTranslations = useMemo(
    () => ALL_TRANSLATIONS.filter((t) => !FEATURED_TRANSLATION_IDS.includes(t.id)),
    []
  );

  const activeTranslationMeta = useMemo(
    () => ALL_TRANSLATIONS.find((t) => t.id === selectedTranslation) ?? ALL_TRANSLATIONS[0],
    [selectedTranslation]
  );

  const parsedAge = useMemo(() => {
    const num = parseInt(ageInput.trim(), 10);
    if (!Number.isFinite(num) || num < 8 || num > 110) return undefined;
    return num;
  }, [ageInput]);

  const trimmedName = name.trim();
  const canProceedStep = step === 1 ? trimmedName.length >= 2 : true;

  const finishProfileCreation = () => {
    const familiarity =
      FAMILIARITY_OPTIONS.find((f) => f.id === familiarityId) ?? FAMILIARITY_OPTIONS[0];
    const focus = FOCUS_OPTIONS.find((f) => f.id === focusId) ?? FOCUS_OPTIONS[0];

    const freshCreation = createProfileCreationTimestamps();
    const preserveExistingCreation = Boolean(initialProfile.onboardingComplete && initialProfile.joinedAt);

    const finalProfile: UserProfile = {
      ...initialProfile,
      name: trimmedName || 'Estudante',
      age: parsedAge ?? initialProfile.age ?? 0,
      experience: familiarity.experience,
      selfKnowledge: familiarity.selfKnowledge,
      readingDuration: familiarity.readingDuration,
      strongerTestament: 'equilibrado',
      masteryFocus: focus.focuses,
      activeTrackId: focus.trackId,
      goal: focus.goal,
      dailyMinutes,
      category: preserveExistingCreation ? initialProfile.category : 'Ferro',
      preferredDepth: 'Essencial',
      algorithmRankTitle: preserveExistingCreation ? initialProfile.algorithmRankTitle : 'Ferro V',
      algorithmRankReason:
        'Seu ponto de partida no Tevok. Sua evolução acompanha suas leituras, lições e desafios no seu ritmo.',
      rankMigrationVersion: 2,
      joinedAt: preserveExistingCreation ? initialProfile.joinedAt : freshCreation.joinedAt,
      createdLocalDate: preserveExistingCreation
        ? initialProfile.createdLocalDate
        : freshCreation.createdLocalDate,
      onboardingComplete: true,
      diagnosticComplete: false,
    };

    onComplete(finalProfile, [], null, selectedTranslation);
  };

  /* ───────────────────────────────
     1. PRIMEIRA PÁGINA — APRESENTAÇÃO INICIAL
     Curta, limpa, acolhedora e direta (Navy & Gold)
     ─────────────────────────────── */
  if (phase === 'landing') {
    return (
      <div className="min-h-[100dvh] bg-[#0C1829] text-white flex flex-col justify-between relative overflow-hidden">
        {/* Subtle radial gold glow — atmospheric depth without visual clutter */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[36rem] h-[22rem] rounded-full opacity-20 blur-3xl"
          style={{
            background: 'radial-gradient(circle, #C89E3C 0%, rgba(200,158,60,0) 70%)',
          }}
        />

        {/* Top Brand Bar */}
        <header className="relative z-10 w-full max-w-2xl mx-auto px-6 pt-[max(1.5rem,env(safe-area-inset-top))] flex items-center justify-between">
          <div className="flex flex-col items-start">
            <span className="font-display text-lg font-bold tracking-tight text-white block leading-none">
              Te<span className="text-[#DFB858]">vok</span>
            </span>
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#DFB858] font-medium mt-1">
              Ensino &amp; Estudo Bíblico
            </span>
          </div>
          <span className="text-xs text-slate-300/80 hidden sm:inline">
            Para todos os níveis
          </span>
        </header>

        {/* Centered Inviting Hero */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-8">
          <div className="w-full max-w-lg text-center space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFB858]">
              Bem-vindo ao seu espaço de estudo
            </p>

            <h1
              className="font-display text-3xl sm:text-5xl font-bold leading-[1.14] text-white"
              style={{ textWrap: 'balance' }}
            >
              Entenda a Bíblia com calma, clareza e propósito.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-md mx-auto">
              Leia as Escrituras, aprenda no seu ritmo e construa uma rotina leve — feito
              para acolher quem está começando hoje e acompanhar quem já caminha na fé.
            </p>

            {/* Primary CTA + Optional Direct Entry */}
            <div className="pt-2 space-y-3 max-w-sm mx-auto">
              <button
                type="button"
                onClick={() => {
                  setPhase('setup');
                  setStep(1);
                }}
                className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#C89E3C] to-[#DFB858] text-[#0C1829] font-bold text-base shadow-[0_12px_30px_rgba(200,158,60,0.32)] hover:brightness-105 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Começar minha jornada</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              {!showQuickStart ? (
                <button
                  type="button"
                  onClick={() => setShowQuickStart(true)}
                  className="w-full min-h-[44px] text-xs sm:text-sm font-medium text-slate-300 hover:text-[#DFB858] transition cursor-pointer"
                >
                  Prefere entrar direto? Clique aqui
                </button>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSkip(trimmedName || 'Estudante');
                  }}
                  className="p-3.5 rounded-2xl bg-white/5 border border-white/15 space-y-2.5 text-left"
                >
                  <label
                    htmlFor="teolearn-quick-name"
                    className="block text-xs font-medium text-slate-200"
                  >
                    Seu nome para entrar direto (tradução KJA):
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="teolearn-quick-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex.: Maria ou João"
                      autoFocus
                      className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#14253D] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#DFB858]"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-4 rounded-xl bg-white text-[#0C1829] font-semibold text-sm hover:bg-slate-100 transition cursor-pointer"
                    >
                      Entrar
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </main>

        {/* Quiet Footer Reassurance */}
        <footer className="relative z-10 w-full max-w-2xl mx-auto px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 text-center">
          <p className="text-xs text-slate-400 leading-relaxed">
            Sem provas iniciais · Sincronizado na nuvem · 100% no seu ritmo
          </p>
        </footer>
      </div>
    );
  }

  /* ───────────────────────────────
     2. CRIAÇÃO DE PERFIL SIMPLIFICADA (4 PASSOS, SEM QUIZ)
     ─────────────────────────────── */
  const progressPercent = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-[100dvh] bg-[#0B1220] text-slate-100 flex flex-col">
      {/* Top Progress Header */}
      <header className="sticky top-0 z-20 bg-[#0B1220]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-xl mx-auto px-4 sm:px-6 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3">
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <button
              type="button"
              onClick={() => {
                if (step > 1) {
                  setStep(step - 1);
                } else {
                  setPhase('landing');
                }
              }}
              className="min-h-[40px] px-2.5 -ml-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/10 transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>

            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DFB858] tabular-nums">
              Passo {step} de {TOTAL_STEPS}
            </span>
          </div>

          <div
            className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C89E3C] to-[#E9C86E] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Step Content */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {step === 1 && (
          <section className="space-y-6 animate-teolearn-fade">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#DFB858]">
                <User className="w-4 h-4" />
                <span>Seu perfil</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                Como podemos chamar você?
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                Usamos seu nome apenas para personalizar sua experiência no Tevok.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="profile-name" className="block text-sm font-semibold text-slate-200">
                  Seu nome
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Digite seu nome ou apelido"
                  autoFocus
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#111C30] border border-white/15 text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-[#DFB858] focus:ring-2 focus:ring-[#DFB858]/25"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-age" className="block text-sm font-semibold text-slate-200">
                  Idade <span className="font-normal text-slate-400">(opcional)</span>
                </label>
                <input
                  id="profile-age"
                  type="number"
                  inputMode="numeric"
                  min={8}
                  max={110}
                  value={ageInput}
                  onChange={(e) => setAgeInput(e.target.value)}
                  placeholder="Ex.: 28"
                  className="w-full sm:w-44 min-h-[48px] px-4 rounded-xl bg-[#111C30] border border-white/15 text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-[#DFB858] focus:ring-2 focus:ring-[#DFB858]/25"
                />
              </div>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-6 animate-teolearn-fade">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#DFB858]">
                <Clock className="w-4 h-4" />
                <span>Seu ritmo</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                Qual é a sua familiaridade com a Bíblia hoje?
              </h1>
              <p className="text-sm text-slate-400">
                Não há avaliação nem prova inicial — é só para deixar o início confortável para você.
              </p>
            </div>

            <div className="space-y-2.5">
              {FAMILIARITY_OPTIONS.map((option) => {
                const active = familiarityId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFamiliarityId(option.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                      active
                        ? 'bg-[#172844] text-white border-[#DFB858]'
                        : 'bg-[#111C30] text-slate-100 border-white/10 hover:border-[#DFB858]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-sm sm:text-base">{option.label}</div>
                        <p className={`text-xs sm:text-sm ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                          {option.subtitle}
                        </p>
                      </div>
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                          active
                            ? 'bg-[#DFB858] border-[#DFB858] text-[#0B1220]'
                            : 'border-white/25'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 space-y-2.5">
              <div className="text-sm font-semibold text-slate-200">
                Meta diária de estudo
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[5, 10, 15, 30].map((mins) => {
                  const active = dailyMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDailyMinutes(mins)}
                      className={`min-h-[46px] rounded-xl border text-sm font-semibold tabular-nums transition cursor-pointer ${
                        active
                          ? 'bg-[#172844] text-[#DFB858] border-[#DFB858]'
                          : 'bg-[#111C30] text-slate-200 border-white/10 hover:border-[#DFB858]/50'
                      }`}
                    >
                      {mins} min
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-5 animate-teolearn-fade">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#DFB858]">
                <BookOpen className="w-4 h-4" />
                <span>Tradução bíblica</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                Escolha sua tradução preferida
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                A <strong className="text-slate-200">KJA</strong> já vem selecionada como padrão. Traduções mais literais
                seguem de perto a forma original; traduções contemporâneas usam frases mais simples
                no dia a dia. Você pode trocar quando quiser.
              </p>
            </div>

            {/* Selected Translation Summary Card */}
            <div className="p-4 rounded-2xl bg-[#172844] border border-[#DFB858]/35 text-white space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-base text-[#DFB858]">
                  {activeTranslationMeta.short} — {activeTranslationMeta.label}
                </span>
                <span className="text-[11px] font-medium text-slate-300 shrink-0">
                  {activeTranslationMeta.style}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {activeTranslationMeta.description}
              </p>
              <p className="text-xs text-[#DFB858]/90">
                {activeTranslationMeta.recommendedFor}
              </p>
            </div>

            {/* Featured Translations with Individual Full Description Expanders */}
            <div className="space-y-2.5">
              {featuredTranslations.map((tr) => {
                const active = selectedTranslation === tr.id;
                const isDefault = tr.id === 'kja';
                const isExpanded = Boolean(expandedTranslations[tr.id]);
                return (
                  <div
                    key={tr.id}
                    role="radio"
                    aria-checked={active}
                    tabIndex={0}
                    onClick={() => setSelectedTranslation(tr.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedTranslation(tr.id);
                      }
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                      active
                        ? 'bg-[#172844] border-[#DFB858]'
                        : 'bg-[#111C30] border-white/10 hover:border-[#DFB858]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-snug">
                          <span className="font-bold text-sm text-white">{tr.short}</span>
                          <span className="text-sm font-medium text-slate-200">{tr.label}</span>
                          {isDefault && (
                            <span className="text-[11px] font-semibold text-[#DFB858]">
                              · Padrão
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Abordagem: <span className="font-medium text-slate-300">{tr.style}</span>
                        </p>
                        <TranslationDescriptionExpander
                          text={tr.description}
                          expanded={isExpanded}
                          onToggle={() => toggleTranslationDescription(tr.id)}
                          className="text-xs text-slate-300 leading-relaxed"
                          buttonClassName="text-[11px] font-medium text-[#DFB858] hover:text-amber-200"
                        />
                      </div>
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                          active
                            ? 'bg-[#DFB858] border-[#DFB858] text-[#0B1220]'
                            : 'border-white/25'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Expandable List of Remaining Translations (each with full individual expander) */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAllTranslations((v) => !v)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-white/15 bg-[#111C30] text-sm font-semibold text-slate-200 hover:bg-[#172844] transition flex items-center justify-between cursor-pointer"
              >
                <span>
                  {showAllTranslations
                    ? 'Ocultar outras traduções'
                    : `Ver mais ${otherTranslations.length} traduções disponíveis`}
                </span>
                <span className="text-xs text-slate-400 tabular-nums">
                  {ALL_TRANSLATIONS.length} no total
                </span>
              </button>

              {showAllTranslations && (
                <div className="mt-2.5 space-y-2 max-h-80 overflow-y-auto pr-1">
                  {otherTranslations.map((tr) => {
                    const active = selectedTranslation === tr.id;
                    const isExpanded = Boolean(expandedTranslations[tr.id]);
                    return (
                      <div
                        key={tr.id}
                        role="radio"
                        aria-checked={active}
                        tabIndex={0}
                        onClick={() => setSelectedTranslation(tr.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedTranslation(tr.id);
                          }
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                          active
                            ? 'bg-[#172844] border-[#DFB858]'
                            : 'bg-[#111C30] border-white/10 hover:border-[#DFB858]/50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="text-sm font-semibold text-white leading-snug">
                              {tr.short} · {tr.label}
                            </div>
                            <p className="text-[11px] text-slate-400">
                              {tr.style} · {tr.recommendedFor}
                            </p>
                            <TranslationDescriptionExpander
                              text={tr.description}
                              expanded={isExpanded}
                              onToggle={() => toggleTranslationDescription(tr.id)}
                              className="text-xs text-slate-300 leading-relaxed"
                              buttonClassName="text-[11px] font-medium text-[#DFB858] hover:text-amber-200"
                            />
                          </div>
                          {active && (
                            <Check className="w-4 h-4 text-[#DFB858] shrink-0 mt-0.5" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="space-y-6 animate-teolearn-fade">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#DFB858]">
                <Compass className="w-4 h-4" />
                <span>Último passo</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                Por onde você prefere começar, {trimmedName || 'amigo'}?
              </h1>
              <p className="text-sm text-slate-400">
                Todos os módulos ficam livres dentro do aplicativo. Esta escolha apenas destaca um
                bom ponto de partida na sua página inicial.
              </p>
            </div>

            <div className="space-y-2.5">
              {FOCUS_OPTIONS.map((option) => {
                const active = focusId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFocusId(option.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                      active
                        ? 'bg-[#172844] text-white border-[#DFB858]'
                        : 'bg-[#111C30] text-slate-100 border-white/10 hover:border-[#DFB858]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-sm sm:text-base">{option.label}</div>
                        <p className={`text-xs sm:text-sm ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                          {option.subtitle}
                        </p>
                      </div>
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                          active
                            ? 'bg-[#DFB858] border-[#DFB858] text-[#0B1220]'
                            : 'border-white/25'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-[#111C30] border border-[#DFB858]/25 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#DFB858] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Pronto para entrar: tradução <strong className="text-white">{activeTranslationMeta.short}</strong> · meta
                de <strong className="text-white">{dailyMinutes} min/dia</strong>. Sem quiz inicial — você já começa
                diretamente na sua página inicial.
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Bottom Sticky Action Footer */}
      <footer className="sticky bottom-0 z-20 bg-[#0B1220]/95 backdrop-blur-md border-t border-white/10">
        <div className="max-w-xl mx-auto px-4 sm:px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {step < TOTAL_STEPS ? (
            <button
              type="button"
              disabled={!canProceedStep}
              onClick={() => setStep(step + 1)}
              className="w-full min-h-[52px] px-6 py-3 rounded-2xl bg-gradient-to-r from-[#C89E3C] to-[#DFB858] text-[#0C1829] font-bold text-base hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finishProfileCreation}
              className="w-full min-h-[52px] px-6 py-3 rounded-2xl bg-gradient-to-r from-[#C89E3C] to-[#DFB858] text-[#0C1829] font-bold text-base shadow-[0_8px_24px_rgba(200,158,60,0.28)] hover:brightness-105 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Criar perfil e começar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
