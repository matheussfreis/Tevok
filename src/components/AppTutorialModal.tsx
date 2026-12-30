import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  HelpCircle,
  Home,
  MousePointerClick,
  User,
  X,
} from 'lucide-react';
import { MainTab, ModuleId } from '../types/teolearn';
import { ArrowCarousel } from './ArrowCarousel';

interface TutorialStep {
  id: string;
  areaLabel: string;
  markerBadge: string;
  title: string;
  whereToClick: string;
  whatToDo: string;
  tip: string;
  actionLabel: string;
  targetTab?: MainTab;
  targetModule?: ModuleId;
  icon: React.FC<{ className?: string }>;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'step-inicio',
    areaLabel: 'Tela Inicial (Início)',
    markerBadge: '📍 Marcador 1: Botão Início (Casa) ou Card "Essencial agora"',
    title: 'Comece pelo card principal e pelos deveres do dia',
    whereToClick: 'Toque na aba "Início" no menu inferior/lateral e no botão dourado "Estudar" do card escuro.',
    whatToDo:
      'Aqui fica o seu próximo estudo recomendado do Novo Testamento e as 4 tarefas simples do dia (Provérbios, leitura, Salmo e Pergunta diária).',
    tip: 'Tudo foi feito de forma calma e organizada para você não se perder em listas longas.',
    actionLabel: 'Ir para o Início',
    targetTab: 'inicio',
    icon: Home,
  },
  {
    id: 'step-biblia',
    areaLabel: 'Leitura da Bíblia',
    markerBadge: '📍 Marcador 2: Aba "Bíblia" no menu principal',
    title: 'Leia com calma, versículo por versículo em carrossel',
    whereToClick: 'Toque em "Bíblia". Use as setas ou arraste para o lado para avançar a leitura.',
    whatToDo:
      'O app salva automaticamente onde você parou. Toque em palavras destacadas para ver explicações e no ícone de marcador para salvar passagens.',
    tip: 'Não há pressa: leia no seu próprio ritmo e com traduções externas oficiais (KJA, NVI, etc.).',
    actionLabel: 'Abrir Bíblia',
    targetTab: 'biblia',
    icon: BookOpen,
  },
  {
    id: 'step-aprender',
    areaLabel: 'Estudos e Escola Bíblica',
    markerBadge: '📍 Marcador 3: Aba "Aprender" e Central de Orações',
    title: 'Estude lições passo a passo e faça orações diárias',
    whereToClick: 'Toque em "Aprender" para acessar a Escola Bíblica, livros, personagens e orações.',
    whatToDo:
      'Siga as lições divididas em etapas fáceis. A Central de Orações separa momentos de reflexão e petição de forma limpa e acolhedora.',
    tip: 'Você pode abrir o módulo de termos para entender palavras menos comuns (como exegese ou Pentecostes) com um toque.',
    actionLabel: 'Explorar Minha Escola',
    targetTab: 'aprender',
    targetModule: 'hub',
    icon: GraduationCap,
  },
  {
    id: 'step-desafios',
    areaLabel: 'Quizzes e Fixação',
    markerBadge: '📍 Marcador 4: Aba "Desafios" e botão "Não sei"',
    title: 'Responda quizzes sem medo de errar',
    whereToClick: 'Toque em "Desafios" no menu. Se não souber uma resposta, clique em "Não sei".',
    whatToDo:
      'Dizer "Não sei" nunca penaliza você. O algoritmo agenda revisões inteligentes nos dias seguintes até você fixar o aprendizado com segurança.',
    tip: 'Seu rank individual evolui de Ferro V até Mestre I em 8 categorias (5 divisões de Ferro a Líder e 3 divisões em Mestre) conforme seu XP acumulado em estudos reais.',
    actionLabel: 'Abrir Desafios',
    targetTab: 'desafios',
    icon: HelpCircle,
  },
  {
    id: 'step-perfil',
    areaLabel: 'Perfil, Diário e Ajustes',
    markerBadge: '📍 Marcador 5: Aba "Perfil" e ícone de Engrenagem',
    title: 'Guarde suas anotações e personalize o tamanho do texto',
    whereToClick: 'Toque em "Perfil" para seu Diário Espiritual ou na Engrenagem no topo para Ajustes.',
    whatToDo:
      'Escreva suas reflexões pessoais no Diário e ajuste o tamanho das letras, fontes e tema (claro ou escuro) para o máximo conforto visual.',
    tip: 'Tudo fica salvo com segurança na sua conta na nuvem, sincronizado entre dispositivos.',
    actionLabel: 'Abrir meu Perfil',
    targetTab: 'perfil',
    icon: User,
  },
];

const TAB_MARKER_MAP: Array<{ id: MainTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'biblia', label: 'Bíblia', icon: BookOpen },
  { id: 'aprender', label: 'Aprender', icon: GraduationCap },
  { id: 'desafios', label: 'Desafios', icon: HelpCircle },
  { id: 'perfil', label: 'Perfil', icon: User },
];

interface AppTutorialModalProps {
  open: boolean;
  onClose: () => void;
  onNavigateTab: (tab: MainTab) => void;
  onOpenModule: (mod: ModuleId) => void;
}

export const AppTutorialModal: React.FC<AppTutorialModalProps> = ({
  open,
  onClose,
  onNavigateTab,
  onOpenModule,
}) => {
  const [stepIdx, setStepIdx] = useState(0);

  React.useEffect(() => {
    if (!open) return;
    document.body.classList.add('teolearn-modal-open');
    return () => {
      document.body.classList.remove('teolearn-modal-open');
    };
  }, [open]);

  if (!open) return null;

  const isLast = stepIdx === TUTORIAL_STEPS.length - 1;
  const current = TUTORIAL_STEPS[stepIdx] ?? TUTORIAL_STEPS[0];

  const handleClose = () => {
    setStepIdx(0);
    onClose();
  };

  const handleGoToStepArea = (step: TutorialStep) => {
    setStepIdx(0);
    onClose();
    if (step.targetModule && step.targetTab === 'aprender') {
      onOpenModule(step.targetModule);
    } else if (step.targetTab) {
      onNavigateTab(step.targetTab);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-tutorial-title"
      className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
    >
      <div className="bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl max-w-lg w-full max-h-[92dvh] flex flex-col shadow-2xl overflow-hidden animate-teolearn-modal">
        {/* Sticky always-visible header with X close button */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111C30]/95 backdrop-blur-sm shrink-0">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300">
              <Compass className="w-4 h-4 shrink-0" />
              <span>Guia visual simples</span>
            </div>
            <h2 id="app-tutorial-title" className="font-editorial text-xl font-semibold leading-tight mt-0.5">
              Aprenda a usar o app em 1 minuto
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar tutorial"
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-5 py-4 space-y-4">
          {/* Progress indicator */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Passo {stepIdx + 1} de {TUTORIAL_STEPS.length} · Toque nas setas ou arraste</span>
            <span className="font-mono tabular-nums font-semibold text-navy-900 dark:text-gold-300">
              {Math.round(((stepIdx + 1) / TUTORIAL_STEPS.length) * 100)}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gold-500 rounded-full transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${(stepIdx + 1) / TUTORIAL_STEPS.length})` }}
            />
          </div>

          {/* Visual mini map showing where the highlighted button lives */}
          <div className="rounded-2xl bg-[#0C1829] px-3 py-2.5 border border-white/10">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-2 text-center">
              Mapa dos botões do menu
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {TAB_MARKER_MAP.map((t) => {
                const TIcon = t.icon;
                const isTarget = current.targetTab === t.id;
                return (
                  <div
                    key={t.id}
                    className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl transition-all duration-300 ${
                      isTarget
                        ? 'bg-gold-400 text-navy-950 font-bold shadow-lg scale-[1.04] ring-2 ring-gold-200/80'
                        : 'bg-white/[0.05] text-slate-400'
                    }`}
                  >
                    <TIcon className="w-4 h-4" />
                    <span className="text-[10px] leading-none">{t.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <ArrowCarousel
            items={TUTORIAL_STEPS}
            controlledIndex={stepIdx}
            onIndexChange={setStepIdx}
            ariaLabel="Passos do tutorial automático"
            hideHeader
            showDots
            renderItem={(step) => {
              const Icon = step.icon;
              return (
                <div className="space-y-3.5 pt-1">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#0C1829] text-gold-300 flex items-center justify-center shrink-0 shadow-md">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                        {step.areaLabel}
                      </div>
                      <h3 className="font-editorial text-xl font-semibold leading-snug">
                        {step.title}
                      </h3>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs sm:text-sm">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-900 dark:text-gold-300">
                        <MousePointerClick className="w-4 h-4 shrink-0 text-gold-600" />
                        <span>Onde tocar</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                        {step.whereToClick}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
                      <div className="text-xs font-bold text-navy-900 dark:text-gold-300">
                        O que você faz aqui
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {step.whatToDo}
                      </p>
                    </div>
                  </div>

                  {/* Quick visual legend on step 1 */}
                  {step.id === 'step-inicio' && (
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="rounded-xl border border-emerald-300/70 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 flex items-center gap-2 text-emerald-900 dark:text-emerald-200">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                        <span><strong>Verde</strong> = tarefa feita hoje</span>
                      </div>
                      <div className="rounded-xl border border-gold-300/70 dark:border-gold-600/50 bg-gold-50 dark:bg-gold-500/10 px-3 py-2 flex items-center gap-2 text-gold-900 dark:text-gold-200">
                        <Compass className="w-4 h-4 shrink-0 text-gold-600" />
                        <span><strong>Dourado</strong> = próximo passo</span>
                      </div>
                    </div>
                  )}

                  {step.id === 'step-biblia' && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-white/[0.03] px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300">
                      <strong>Dica de foco:</strong> os menus de filtro e aparência ficam escondidos nos ícones do topo para você ler apenas a Palavra com conforto.
                    </div>
                  )}

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed px-1">
                    <strong>Lembrete:</strong> {step.tip}
                  </p>

                  <div>
                    <button
                      type="button"
                      onClick={() => handleGoToStepArea(step)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                    >
                      <span>{step.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            }}
          />
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0D1627] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium disabled:opacity-40 cursor-pointer disabled:cursor-default min-h-[42px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Anterior
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white cursor-pointer min-h-[42px]"
          >
            {current.id === TUTORIAL_STEPS[TUTORIAL_STEPS.length - 1].id ? 'Fechar guia' : 'Pular guia'}
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(TUTORIAL_STEPS.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer min-h-[42px]"
            >
              Próximo passo
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer min-h-[42px]"
            >
              <CheckCircle2 className="w-4 h-4" />
              Entendi, começar!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
