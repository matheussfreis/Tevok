import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  BookA,
  BookMarked,
  BookOpen,
  Compass,
  FlaskConical,
  Globe,
  GraduationCap,
  Heart,
  HelpCircle,
  Languages,
  Layers,
  Lightbulb,
  Map,
  Mic,
  Scale,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  X,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Star,
} from 'lucide-react';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { ATLAS_LOCATIONS, ATLAS_ROUTES } from '../data/atlasData';
import { LAB_STUDIES } from '../data/bibleLabData';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import {
  ALL_FORMATION_TOPICS,
  FORMATION_JOURNEYS,
} from '../data/christianFormationData';
import { ALL_COLLECTIBLES } from '../data/collectiblesRegistry';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { OT_TOTAL_STUDIES } from '../data/otStudies';
import { ALL_COMPARATIVE_PERSPECTIVES } from '../data/theologicalPerspectivesExtra';
import { MainTab, ModuleId } from '../types/teolearn';
import { useUiPref } from '../engine/uiPrefs';
import { playSoundCue } from '../engine/soundEffects';
import {
  markGuideModalSeen,
} from '../services/navigationSession';
import {
  getModuleGovernanceState,
  isModuleHidden,
  type PublicAppConfig,
} from '../services/adminConfigService';
import { SchoolFavoritesIntroModal } from './GuidedIntroModals';

interface SchoolHubProps {
  sessionScopeKey?: string;
  publicAppConfig?: PublicAppConfig;
  onOpenModule: (mod: ModuleId) => void;
  onNavigateTab: (tab: MainTab) => void;
}

const MODULES: Array<{
  num: string;
  id: ModuleId | 'goto-biblia' | 'goto-desafios' | 'bibliomancy';
  title: string;
  shortTitle: string;
  group: string;
  desc: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { num: '01', id: 'goto-biblia', title: 'Bíblia Sagrada Completa', shortTitle: 'Bíblia', group: 'Base', desc: '66 livros, 1.189 capítulos e 21 traduções externas com modo carrossel.', detail: 'Acesse o texto completo das Escrituras com marcação de versículos, histórico de leitura, modo carrossel ajustável e traduções comparadas.', icon: BookOpen },
  { num: '02', id: 'escola_at', title: 'Escola Bíblica — Antigo Testamento', shortTitle: 'Escola AT', group: 'Antigo Testamento', desc: `39 livros do AT em 5 divisões com ${OT_TOTAL_STUDIES} estudos estruturados.`, detail: `Trilha completa e independente do Antigo Testamento com ${OT_TOTAL_STUDIES} estudos em 12 seções cobrindo Pentateuco, Históricos, Poéticos, Profetas Maiores e Menores.`, icon: BookOpen },
  { num: '03', id: 'escola_nt', title: 'Escola Bíblica — Novo Testamento', shortTitle: 'Escola NT', group: 'Novo Testamento', desc: '27 livros do Novo Testamento com 216 lições passo a passo e 20 missões.', detail: 'Trilha independente do Novo Testamento com 216 lições passo a passo, verificação de aprendizado com "Não sei" e pontes com o AT.', icon: GraduationCap },
  { num: '04', id: 'goto-desafios', title: 'Central de Quizzes', shortTitle: 'Quizzes', group: 'Avaliação honesta', desc: 'Mais de 3.000 questões, filtro por livro/capítulo e opção “Não sei”.', detail: 'Treine seu conhecimento bíblico com correção adaptativa, sem punição por "Não sei" e agendamento automático de revisão espaçada.', icon: HelpCircle },
  { num: '05', id: 'oracao', title: 'Central de Orações', shortTitle: 'Orações', group: 'Vida devocional', desc: '600 orações por temas bíblicos e oração diária do Salmo do Dia em nome de Jesus.', detail: 'Orações guiadas por temas bíblicos e o Salmo do Dia com oração em nome de Jesus.', icon: Heart },
  { num: '06', id: 'proverbios', title: 'Provérbios do Dia', shortTitle: 'Provérbios', group: 'Sabedoria diária', desc: 'Um capítulo por dia do mês (1–31) com reflexão, desafio prático e oração.', detail: 'Leia o capítulo de Provérbios correspondente ao dia do mês com reflexão e oração.', icon: Lightbulb },
  { num: '07', id: 'revisao', title: 'Pontos Fracos e Revisão', shortTitle: 'Revisão', group: 'Inteligência local', desc: 'Diagnóstico por categoria, explicação guiada e Testes de Fixação rápidos.', detail: 'O algoritmo identifica suas lacunas de estudo e monta sessões de fixação personalizadas.', icon: Compass },
  { num: '08', id: 'livros', title: 'Livros da Bíblia', shortTitle: 'Livros', group: 'Contexto', desc: `66 livros completos com ${OT_TOTAL_STUDIES} estudos nos 39 livros do AT.`, detail: `Autoria, data, propósito, conexões com Cristo e ${OT_TOTAL_STUDIES} estudos progressivos integrados para os 39 livros do AT além dos 27 do NT.`, icon: BookMarked },
  { num: '09', id: 'personagens', title: 'Estudo de Personagens', shortTitle: 'Personagens', group: 'Enciclopédia', desc: `${BIBLICAL_CHARACTERS.length} perfis (AT + NT) com conexões cruzadas, Atlas e estudos.`, detail: `Enciclopédia com ${BIBLICAL_CHARACTERS.length} personagens categorizados, significado do nome, acontecimentos, referências cruzadas e estudos relacionados.`, icon: Users },
  { num: '10', id: 'termos', title: 'Termos e Palavras Difíceis', shortTitle: 'Termos', group: 'Glossário ativo', desc: `${GLOSSARY_TERMS.length} termos teológicos com originais, conexões e quiz.`, detail: `Glossário interativo com ${GLOSSARY_TERMS.length} conceitos bíblicos e teológicos em hebraico, aramaico e grego, diferenças interpretativas, flashcards e quiz com “Não sei”.`, icon: BookA },
  { num: '11', id: 'atlas', title: 'Atlas e Geografia Bíblica', shortTitle: 'Atlas', group: 'Investigação', desc: `Cartografia histórica com ${ATLAS_LOCATIONS.length} locais, ${ATLAS_ROUTES.length} rotas, categorias, coordenadas e arqueologia.`, detail: `Explore ${ATLAS_LOCATIONS.length} cidades, montes, rios, mares, impérios e regiões bíblicas com ${ATLAS_ROUTES.length} rotas, filtros e conexões com personagens e estudos.`, icon: Map },
  { num: '12', id: 'mundo', title: 'Mundo Bíblico', shortTitle: 'Mundo', group: 'Investigação', desc: '48 personalidades, história, cultura e linha do tempo bíblica.', detail: 'Entenda o pano de fundo histórico e cultural dos impérios, personagens e costumes nas Escrituras.', icon: Globe },
  { num: '13', id: 'laboratorio', title: 'Laboratório Bíblico', shortTitle: 'Laboratório', group: 'Investigação', desc: `${LAB_STUDIES.length} estudos estruturados, comparador de passagens, conexões e revisão prática.`, detail: `Ferramenta interativa com ${LAB_STUDIES.length} estudos bíblicos, comparador lado a lado, explorador de conexões (AT, personagens, termos e Atlas) e revisão com “Não sei”.`, icon: FlaskConical },
  { num: '14', id: 'teologia', title: 'Perspectivas da Mensagem', shortTitle: 'Perspectivas', group: 'Doutrina', desc: `2.000+ perspectivas (AT + NT) e ${ALL_COMPARATIVE_PERSPECTIVES.length} temas teológicos comparados lado a lado.`, detail: `Analise passagens sob múltiplos ângulos e compare ${ALL_COMPARATIVE_PERSPECTIVES.length} tradições e doutrinas com honestidade exegética e linha editorial Batista Pentecostal.`, icon: Scale },
  { num: '15', id: 'idiomas', title: 'Idiomas Originais', shortTitle: 'Idiomas', group: 'Investigação', desc: 'Hebraico bíblico, aramaico e grego koiné com rigor lexical.', detail: 'Estude o significado profundo de palavras originais como logos, agape, parakletos e hesed.', icon: Languages },
  { num: '16', id: 'pregador', title: 'Escola do Pregador', shortTitle: 'Pregador', group: 'Ministério', desc: 'Trilha de homilética em carrossel, exemplos reais, construtor e quiz.', detail: 'Aprenda a estruturar mensagens bíblicas com introdução, pontos centrais, apelo e aplicação prática.', icon: ScrollText },
  { num: '17', id: 'oratoria', title: 'Oratória e Comunicação', shortTitle: 'Oratória', group: 'Ministério', desc: 'Laboratório de voz e pausas, treinos com rubrica, simulador e quiz.', detail: 'Desenvolva clareza na transmissão da Palavra com exercícios cronometrados e rubrica de avaliação.', icon: Mic },
  { num: '18', id: 'dons', title: 'Escola dos Dons Espirituais', shortTitle: 'Dons', group: 'Ministério', desc: 'Discernimento Espírito vs. carne, catálogo, perfil visual e quiz.', detail: 'Descubra e avalie a aplicação dos dons espirituais para a edificação da Igreja.', icon: Sparkles },
  { num: '19', id: 'bibliomancy', title: 'Bibliomancia e Direção', shortTitle: 'Bibliomancia', group: 'Guia devocional', desc: '240+ passagens aleatórias com reflexão profunda, lente de Cristo e aplicação.', detail: 'Gere passagens aleatórias com orientação devocional, reflexão bíblica e aplicação prática imediata.', icon: Sparkles },
  { num: '20', id: 'gamificacao', title: '8 Ranks × 5 Divisões', shortTitle: 'Ranks', group: 'Acompanhamento', desc: 'De Ferro V a Mestre I com progressão gradual e metas recomendadas de domínio.', detail: 'Evolua pelas 8 categorias (Ferro, Bronze, Prata, Ouro, Platina, Diamante, Líder e Mestre) em divisões de V a I conforme seu XP acumulado.', icon: Award },
  { num: '21', id: 'conquistas', title: `Conquistas (${ALL_ACHIEVEMENTS.length})`, shortTitle: 'Conquistas', group: 'Recompensas', desc: `${ALL_ACHIEVEMENTS.length} medalhas em 13 categorias com raridades e barras de progresso.`, detail: `Desbloqueie ${ALL_ACHIEVEMENTS.length} medalhas (Comum, Rara, Épica e Lendária) com progresso em tempo real e validação anti-farming.`, icon: Trophy },
  { num: '22', id: 'formacao_crista', title: 'Formação Cristã', shortTitle: 'Formação Cristã', group: 'Caráter & Vida', desc: `${FORMATION_JOURNEYS.length} jornadas e ${ALL_FORMATION_TOPICS.length} temas práticos fundamentados na Bíblia.`, detail: `Desenvolvimento pessoal, caráter cristão, liderança, relacionamentos e maturidade espiritual em 5 etapas progressivas com diário privado e metas pessoais.`, icon: ShieldCheck },
  { num: '23', id: 'colecionaveis', title: `Colecionáveis (${ALL_COLLECTIBLES.length})`, shortTitle: 'Colecionáveis', group: 'Coleção', desc: `${ALL_COLLECTIBLES.length} flashcards bíblicos centralizados de Termos e Quizzes.`, detail: `Centralize, filtre e revise todos os seus flashcards descobertos durante a leitura, glossário e desafios em um único espaço expansível.`, icon: Layers },
];

export const SchoolHub: React.FC<SchoolHubProps> = ({
  sessionScopeKey,
  publicAppConfig,
  onOpenModule,
  onNavigateTab,
}) => {
  const resolveGovId = (rawId: (typeof MODULES)[number]['id']): string =>
    rawId === 'goto-biblia' ? 'biblia' : rawId === 'goto-desafios' ? 'quizzes' : rawId;

  const visibleModules = MODULES.filter((m) => !isModuleHidden(resolveGovId(m.id), publicAppConfig));
  const [activeModalModule, setActiveModalModule] = useState<(typeof MODULES)[number] | null>(null);
  const [showFavoritesGuide, setShowFavoritesGuide] = useState(false);
  const [favorites, setFavorites] = useUiPref<string[]>('teolearn_favorites_v1', [
    'goto-biblia',
    'escola_nt',
    'escola_at',
    'oracao',
  ]);

  // Automatic first-visit presentation is now handled centrally by SectionIntroModal (no duplicate modal).

  const handleCloseFavoritesGuide = () => {
    setShowFavoritesGuide(false);
    if (sessionScopeKey) {
      markGuideModalSeen(sessionScopeKey, 'school_favorites_intro');
    }
  };

  const holdTimerRef = useRef<any>(null);

  const handlePointerDown = (id: string) => {
    holdTimerRef.current = setTimeout(() => {
      setFavorites((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
      playSoundCue('achievement');
    }, 450);
  };

  const cancelHold = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const favoriteModules = visibleModules.filter((m) => favorites.includes(m.id));

  React.useEffect(() => {
    if (!activeModalModule) return;
    document.body.classList.add('teolearn-modal-open');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModalModule(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('teolearn-modal-open');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeModalModule]);

  return (
    <div className="space-y-4 animate-teolearn-fade">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
            Aprender
          </h1>
          <button
            type="button"
            data-testid="reopen-school-favorites-guide"
            aria-label="Abrir guia da página padrão e módulos favoritos"
            title="Como funcionam a página padrão e os favoritos"
            onClick={() => setShowFavoritesGuide(true)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-600 dark:hover:text-amber-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
          {visibleModules.length} módulos
        </span>
      </div>

      {/* Meus Favoritos Section */}
      {favoriteModules.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>Meus Favoritos ({favoriteModules.length})</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {favoriteModules.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={`fav-${m.num}`}
                  type="button"
                  onClick={() => setActiveModalModule(m)}
                  className="p-3 bg-gold-50/70 dark:bg-gold-500/10 border border-gold-300/60 dark:border-gold-500/30 rounded-2xl hover:border-gold-400 transition-all flex items-center gap-2.5 text-left cursor-pointer group shadow-xs"
                >
                  <div className="w-9 h-9 rounded-xl bg-gold-200 dark:bg-gold-500/20 flex items-center justify-center text-gold-800 dark:text-gold-300 shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-semibold leading-snug text-slate-900 dark:text-white block break-words">
                      {m.shortTitle}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug block break-words">
                      {m.group}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Icon Grid — avoids long scrolling */}
      <div className="grid grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
        {visibleModules.map((m) => {
          const Icon = m.icon;
          const isFav = favorites.includes(m.id);
          const govState = getModuleGovernanceState(resolveGovId(m.id), publicAppConfig);
          return (
            <button
              key={m.num}
              type="button"
              onPointerDown={() => handlePointerDown(m.id)}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onClick={() => setActiveModalModule(m)}
              aria-label={`${m.title} — ver detalhes`}
              className="relative p-3 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl hover:border-gold-400 dark:hover:border-gold-500/60 transition-all flex flex-col items-center justify-center gap-2 text-center cursor-pointer group shadow-xs hover:shadow-md min-h-[92px]"
            >
              {isFav && (
                <span className="absolute top-2 right-2 text-gold-500 dark:text-gold-300">
                  <Star className="w-3 h-3 fill-current" />
                </span>
              )}
              {govState !== 'active' && (
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-[9px] font-semibold text-amber-800 dark:text-amber-200">
                  {govState === 'maintenance' ? 'Manut.' : 'Pausa'}
                </span>
              )}
              <div className="w-10 h-10 rounded-xl bg-gold-100/80 dark:bg-gold-500/15 flex items-center justify-center text-gold-800 dark:text-gold-300 group-hover:scale-105 transition-transform">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] sm:text-xs font-semibold leading-tight text-slate-800 dark:text-slate-100 line-clamp-2">
                {m.shortTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Module Detail Modal — portaled to document.body to bypass transformed ancestors and center strictly in the visible viewport */}
      {activeModalModule &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-testid="school-module-modal-backdrop"
            className="teolearn-modal-viewport bg-navy-950/65 backdrop-blur-sm animate-teolearn-backdrop"
            onClick={() => setActiveModalModule(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={activeModalModule.title}
              data-testid="school-module-modal-dialog"
              className="bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-md max-h-[calc(100dvh-2rem-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] flex flex-col overflow-hidden shadow-2xl animate-teolearn-modal"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Fixed Modal Header */}
              <div className="flex items-start justify-between gap-2 px-5 pt-5 pb-3 sm:px-6 sm:pt-6 shrink-0 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-gold-100 dark:bg-gold-500/15 flex items-center justify-center text-gold-800 dark:text-gold-300 shrink-0">
                    {React.createElement(activeModalModule.icon, { className: 'w-5 h-5' })}
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 block">
                      {activeModalModule.num} · {activeModalModule.group}
                    </span>
                    <h3 className="font-editorial text-lg sm:text-xl font-semibold leading-tight text-slate-900 dark:text-white truncate">
                      {activeModalModule.title}
                    </h3>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const id = activeModalModule.id;
                      setFavorites((prev) =>
                        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                      );
                      playSoundCue('achievement');
                    }}
                    aria-label="Favoritar módulo"
                    title={favorites.includes(activeModalModule.id) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      favorites.includes(activeModalModule.id)
                        ? 'text-gold-500 bg-gold-100 dark:bg-gold-500/20'
                        : 'text-slate-400 hover:text-gold-500 hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${favorites.includes(activeModalModule.id) ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModalModule(null)}
                    aria-label="Fechar"
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Internal Modal Body */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <p>{activeModalModule.detail}</p>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  <strong>Resumo:</strong> {activeModalModule.desc}
                </div>
              </div>

              {/* Fixed Modal Footer */}
              <div className="flex items-center justify-end gap-2.5 px-5 py-4 sm:px-6 shrink-0 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0F1B2E]/60">
                <button
                  type="button"
                  onClick={() => setActiveModalModule(null)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const m = activeModalModule;
                    document.body.classList.remove('teolearn-modal-open');
                    setActiveModalModule(null);
                    if (m.id === 'goto-biblia') onNavigateTab('biblia');
                    else if (m.id === 'goto-desafios') onNavigateTab('desafios');
                    else onOpenModule(m.id as ModuleId);
                  }}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold shadow-md cursor-pointer"
                >
                  Abrir Módulo
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Direct shortcut comparing both independent Bible Schools */}
      {(!isModuleHidden('escola_at', publicAppConfig) || !isModuleHidden('escola_nt', publicAppConfig)) && (
        <section className="pt-2 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-2.5">
          {!isModuleHidden('escola_at', publicAppConfig) && (
            <button
              type="button"
              onClick={() => onOpenModule('escola_at')}
              className="py-3 px-4 rounded-xl border border-gold-300/60 dark:border-gold-500/30 bg-gold-50/50 dark:bg-gold-500/10 flex items-center justify-between text-left text-xs font-semibold text-navy-900 dark:text-gold-200 hover:border-gold-400 cursor-pointer"
            >
              <span>Escola Bíblica AT · 39 livros / {OT_TOTAL_STUDIES} estudos</span>
              <ArrowRight className="w-4 h-4 shrink-0 text-gold-600 dark:text-gold-300" />
            </button>
          )}
          {!isModuleHidden('escola_nt', publicAppConfig) && (
            <button
              type="button"
              onClick={() => onOpenModule('escola_nt')}
              className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] flex items-center justify-between text-left text-xs font-semibold text-navy-900 dark:text-white hover:border-gold-400 cursor-pointer"
            >
              <span>Escola Bíblica NT · 27 livros / 216 lições</span>
              <ArrowRight className="w-4 h-4 shrink-0 text-gold-600 dark:text-gold-300" />
            </button>
          )}
        </section>
      )}

      <SchoolFavoritesIntroModal
        open={showFavoritesGuide}
        onClose={handleCloseFavoritesGuide}
      />
    </div>
  );
};
