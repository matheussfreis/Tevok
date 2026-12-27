/**
 * Tevok — Independent Contextual Section & Module Presentations
 *
 * Replaces the legacy sequential 5-step onboarding tutorial with short, focused,
 * independent dark-theme presentations shown automatically ONLY on the user's
 * first visit to each main section or key module.
 *
 * Guarantees:
 * - Never chains presentations sequentially at login.
 * - Dismissing/closing marks that single presentation as seen permanently.
 * - Reopenable on demand inside the corresponding section.
 * - Scoped strictly per `(uid, profileSlot)` in IndexedDB AND synced in `profile.seenIntros`.
 */

import type { MainTab, ModuleId } from '../types/teolearn';

export type SectionIntroId =
  | 'inicio'
  | 'biblia'
  | 'aprender'
  | 'desafios'
  | 'perfil'
  | 'atlas'
  | 'escola'
  | 'oracoes'
  | 'livros'
  | 'personagens'
  | 'termos'
  | 'pregador'
  | 'laboratorio';

export interface SectionIntroItem {
  readonly id: SectionIntroId;
  readonly category: 'section' | 'module';
  readonly badge: string;
  readonly title: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly tip: string;
  readonly ctaLabel: string;
  readonly targetTab?: MainTab;
  readonly targetModule?: ModuleId;
}

export const SECTION_INTROS: Record<SectionIntroId, SectionIntroItem> = {
  inicio: {
    id: 'inicio',
    category: 'section',
    badge: 'Seção Início',
    title: 'Seu ponto de partida diário',
    summary:
      'Reúne o estudo recomendado para hoje e suas metas rápidas, sem poluição visual.',
    highlights: [
      'Retome sua leitura bíblica ou lição em andamento com um toque.',
      'Acompanhe Provérbios, Salmo, leitura diária e a pergunta do dia.',
      'Seu progresso é salvo localmente primeiro e sincronizado com segurança na nuvem.',
    ],
    tip: 'Use esta tela para manter constância com calma, poucos minutos por dia.',
    ctaLabel: 'Começar no Início',
    targetTab: 'inicio',
  },
  biblia: {
    id: 'biblia',
    category: 'section',
    badge: 'Seção Bíblia',
    title: 'Leitura serena em 21 traduções',
    summary:
      'Leia com foco total, marcações e retome exatamente do versículo onde parou.',
    highlights: [
      'Sugerimos começar pelos 4 Evangelhos para conhecer Cristo como chave das Escrituras.',
      'Toque em termos destacados para explicações rápidas e salve marcadores ou notas.',
      'O avanço de leitura é guardado localmente e enviado à nuvem em lotes econômicos.',
    ],
    tip: 'Você pode trocar de livro ou tradução a qualquer momento pelo menu do topo.',
    ctaLabel: 'Ir para a leitura',
    targetTab: 'biblia',
  },
  aprender: {
    id: 'aprender',
    category: 'section',
    badge: 'Seção Aprender',
    title: 'Central organizada de módulos',
    summary:
      'Todos os recursos de Escola Bíblica, Atlas, Orações e ferramentas em uma grade limpa.',
    highlights: [
      'Fixe módulos nos Favoritos tocando na estrela ou segurando o ícone.',
      'Cada módulo salva seu próprio avanço dentro do perfil ativo.',
      'Explore os temas no seu ritmo, sem precisar seguir uma única ordem.',
    ],
    tip: 'Se quiser rever estas apresentações depois, reative em Configurações → Notificações e comportamento.',
    ctaLabel: 'Explorar módulos',
    targetTab: 'aprender',
  },
  desafios: {
    id: 'desafios',
    category: 'section',
    badge: 'Central de Quizzes',
    title: 'Pratique e fixe sem medo de errar',
    summary:
      'Escolha modalidade, tema e ritmo para testar sua compreensão bíblica e teológica.',
    highlights: [
      'A opção “Não sei” não penaliza você — ela agenda revisões inteligentes.',
      'Quizzes interrompidos ficam salvos localmente para você continuar depois.',
      'Somente resultados concluídos são consolidados e sincronizados na nuvem.',
    ],
    tip: 'A evolução do seu rank depende de consistência e domínio real, não apenas de XP.',
    ctaLabel: 'Abrir desafios',
    targetTab: 'desafios',
  },
  perfil: {
    id: 'perfil',
    category: 'section',
    badge: 'Seção Perfil',
    title: 'Sua identidade e progresso real',
    summary:
      'Acompanhe indicadores claros, atividades recentes, diário e preferências deste perfil.',
    highlights: [
      'Personalize nome e ícone sem afetar os outros perfis da mesma conta.',
      'Consulte estatísticas detalhadas, Ranks e Conquistas quando quiser.',
      'Exporte backup em JSON ou gerencie preferências de estudo de forma organizada.',
    ],
    tip: 'Alterações de tema ficam salvas imediatamente no dispositivo sem gravações excessivas.',
    ctaLabel: 'Ver meu perfil',
    targetTab: 'perfil',
  },
  atlas: {
    id: 'atlas',
    category: 'module',
    badge: 'Atlas Bíblico',
    title: 'Explore a geografia das Escrituras',
    summary:
      'Mapa interativo com zoom suave, períodos históricos e locais bíblicos verificáveis.',
    highlights: [
      'Filtre por época, região e grau de confirmação arqueológica.',
      'Toque nos marcadores para ver contexto histórico e passagens relacionadas.',
      'Os locais visitados são registrados em lote para economizar requisições.',
    ],
    tip: 'Use dois dedos ou os controles de zoom para aproximar regiões com precisão.',
    ctaLabel: 'Explorar o Atlas',
    targetModule: 'atlas',
  },
  escola: {
    id: 'escola',
    category: 'module',
    badge: 'Escola Bíblica',
    title: 'Lições guiadas passo a passo',
    summary:
      'Estudos estruturados do Novo Testamento com leitura bíblica integrada e aplicação.',
    highlights: [
      'Cada lição divide o conteúdo em passos curtos e fáceis de retomar.',
      'Links bíblicos abrem o texto direto no leitor sem perder sua posição na aula.',
      'A conclusão de cada lição é sincronizada com segurança no seu perfil.',
    ],
    tip: 'Prefere mais ou menos profundidade? Ajuste em Perfil → Preferências de estudo.',
    ctaLabel: 'Iniciar estudos',
    targetModule: 'escola',
  },
  oracoes: {
    id: 'oracoes',
    category: 'module',
    badge: 'Central de Orações',
    title: 'Momentos guiados de oração e devoção',
    summary:
      'Organização calma para orações temáticas, Salmo do dia e acompanhamento espiritual.',
    highlights: [
      'Separe leituras de reflexão, intercessão e gratidão de forma serena.',
      'Registre orações realizadas para manter sua rotina espiritual visível.',
      'Tudo permanece estritamente isolado no seu perfil ativo.',
    ],
    tip: 'Combine a leitura do Salmo diário com uma breve oração antes de encerrar o dia.',
    ctaLabel: 'Entrar nas orações',
    targetModule: 'oracao',
  },
  livros: {
    id: 'livros',
    category: 'module',
    badge: 'Panorama dos Livros',
    title: 'Entenda cada livro da Bíblia',
    summary:
      'Autoria, contexto histórico, temas centrais e estrutura de toda a Biblioteca Bíblica.',
    highlights: [
      'Veja rapidamente como cada livro se conecta à história da redenção.',
      'Marque livros estudados para acompanhar seu avanço panorâmico.',
      'Salte direto para os capítulos principais no leitor.',
    ],
    tip: 'Consulte esta área antes de começar a leitura de um livro novo.',
    ctaLabel: 'Ver livros',
    targetModule: 'livros',
  },
  personagens: {
    id: 'personagens',
    category: 'module',
    badge: 'Personagens Bíblicos',
    title: 'Histórias, virtudes e lições práticas',
    summary:
      'Perfis objetivos das principais figuras do Antigo e do Novo Testamento.',
    highlights: [
      'Entenda o papel histórico e espiritual de cada personagem.',
      'Consulte referências bíblicas diretas sobre sua trajetória.',
      'Marque personagens estudados para reforçar seu repertório.',
    ],
    tip: 'Compare personagens de épocas diferentes para perceber padrões bíblicos.',
    ctaLabel: 'Conhecer personagens',
    targetModule: 'personagens',
  },
  termos: {
    id: 'termos',
    category: 'module',
    badge: 'Dicionário Teológico',
    title: 'Conceitos explicados com clareza',
    summary:
      'Glossário objetivo para entender palavras bíblicas e teológicas sem complicação.',
    highlights: [
      'Definições diretas para termos como exegese, aliança, graça e escatologia.',
      'Marque termos dominados para registrar sua evolução de vocabulário.',
      'O mesmo dicionário também apoia os links destacados durante a leitura.',
    ],
    tip: 'Use a busca rápida sempre que encontrar um conceito novo nas lições.',
    ctaLabel: 'Explorar termos',
    targetModule: 'termos',
  },
  pregador: {
    id: 'pregador',
    category: 'module',
    badge: 'Estúdio do Pregador',
    title: 'Estruture esboços e ensinos',
    summary:
      'Ferramenta prática para organizar sermões expositivos, temáticos e estudos em grupo.',
    highlights: [
      'Crie esboços com texto-base, objetivo, tópicos e aplicações práticas.',
      'Seus rascunhos e esboços salvos acompanham você entre dispositivos.',
      'Conteúdo totalmente isolado no perfil ativo.',
    ],
    tip: 'Comece pelo texto-base e pelo objetivo principal antes de preencher os tópicos.',
    ctaLabel: 'Abrir estúdio',
    targetModule: 'pregador',
  },
  laboratorio: {
    id: 'laboratorio',
    category: 'module',
    badge: 'Laboratório Bíblico',
    title: 'Investigue passagens em profundidade',
    summary:
      'Estudos guiados de observação, interpretação e aplicação para ir além da leitura rápida.',
    highlights: [
      'Analise contexto literário, conexões entre textos e perguntas de reflexão.',
      'Salve suas descobertas no perfil para revisitar mais tarde.',
      'Excelente apoio para preparo de aulas e devocionais profundos.',
    ],
    tip: 'Anote uma aplicação concreta sempre que concluir uma investigação.',
    ctaLabel: 'Abrir laboratório',
    targetModule: 'laboratorio',
  },
};

export const SECTION_INTRO_IDS: readonly SectionIntroId[] = [
  'inicio',
  'biblia',
  'aprender',
  'desafios',
  'perfil',
  'atlas',
  'escola',
  'oracoes',
  'livros',
  'personagens',
  'termos',
  'pregador',
  'laboratorio',
] as const;

export const MAIN_SECTION_INTRO_IDS: readonly SectionIntroId[] = [
  'inicio',
  'biblia',
  'aprender',
  'desafios',
  'perfil',
] as const;

/**
 * Resolves the independent contextual intro id for the currently visible screen.
 * Returns `null` for utility/admin screens that don't need an intro modal.
 */
export function resolveCurrentSectionIntroId(
  activeTab: MainTab,
  activeModule: ModuleId,
): SectionIntroId | null {
  if (activeTab === 'aprender') {
    if (!activeModule || activeModule === 'hub') return 'aprender';
    switch (activeModule) {
      case 'atlas':
        return 'atlas';
      case 'escola':
        return 'escola';
      case 'oracao':
        return 'oracoes';
      case 'livros':
        return 'livros';
      case 'personagens':
        return 'personagens';
      case 'termos':
        return 'termos';
      case 'pregador':
        return 'pregador';
      case 'laboratorio':
        return 'laboratorio';
      default:
        return null;
    }
  }
  return activeTab;
}

/**
 * Logical-OR union merge of seen intro flags across local IndexedDB and cloud profile state.
 * Once dismissed/seen on any device for this profile, it stays seen unless explicitly reset.
 */
export function mergeSeenIntros(
  ...sources: Array<Record<string, boolean> | undefined | null>
): Record<string, boolean> {
  const merged: Record<string, boolean> = {};
  for (const src of sources) {
    if (!src || typeof src !== 'object') continue;
    for (const [k, v] of Object.entries(src)) {
      if (v === true) {
        merged[k] = true;
      }
    }
  }
  return merged;
}

export function isIntroSeen(
  seenMap: Record<string, boolean> | undefined | null,
  introId: SectionIntroId,
): boolean {
  return Boolean(seenMap && seenMap[introId] === true);
}

/**
 * Checks whether two `seenIntros` maps contain identical true keys (avoids no-op state updates/writes).
 */
export function areSeenIntrosEqual(
  a: Record<string, boolean> | undefined | null,
  b: Record<string, boolean> | undefined | null,
): boolean {
  const keysA = Object.keys(a ?? {}).filter((k) => a?.[k] === true).sort();
  const keysB = Object.keys(b ?? {}).filter((k) => b?.[k] === true).sort();
  if (keysA.length !== keysB.length) return false;
  for (let i = 0; i < keysA.length; i++) {
    if (keysA[i] !== keysB[i]) return false;
  }
  return true;
}
