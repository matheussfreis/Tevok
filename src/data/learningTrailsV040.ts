import type { ModuleId, TeolearnState } from '../types/teolearn';

export interface StructuredTrailStep {
  label: string;
  targetModule: ModuleId;
  targetId?: string;
}

export interface StructuredLearningTrail {
  id: string;
  title: string;
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  objective: string;
  prerequisiteTrailIds: string[];
  recommendedBookIds: string[];
  recommendedUnitPrefixes: string[];
  recommendedPerspectiveIds: string[];
  deepeningPath: string;
  steps: StructuredTrailStep[];
  evaluateProgress: (state: TeolearnState) => { completed: number; target: number; percent: number };
}

function clampPct(done: number, target: number): { completed: number; target: number; percent: number } {
  const c = Math.max(0, Math.min(target, done));
  return { completed: c, target, percent: target > 0 ? Math.round((c / target) * 100) : 0 };
}

/**
 * Tevok v0.4.0 — 10 progressive, verifiable learning trails extending the
 * 8-stage progression model introduced in v0.3.0. All metrics derive strictly
 * from real user progress — zero fabricated percentages or extra Firestore writes.
 */
export const LEARNING_TRAILS_V040: readonly StructuredLearningTrail[] = [
  {
    id: 'trail-conhecendo-biblia',
    title: 'Conhecendo a Bíblia',
    level: 'Iniciante',
    objective: 'Compreender estrutura, grandes alianças e visão panorâmica de Gênesis a Apocalipse.',
    prerequisiteTrailIds: [],
    recommendedBookIds: ['gen', 'mat', 'act'],
    recommendedUnitPrefixes: ['ot-gen-', 'nt-mat'],
    recommendedPerspectiveIds: [],
    deepeningPath: 'Avançar para Pentateuco e Vida de Jesus em paralelo.',
    steps: [
      { label: 'Estudos iniciais de Gênesis (AT)', targetModule: 'escola_at', targetId: 'gen' },
      { label: 'Evangelho de Mateus (NT)', targetModule: 'escola_nt' },
      { label: 'Panorama dos 66 livros', targetModule: 'livros' },
    ],
    evaluateProgress: (s) =>
      clampPct(
        s.completedUnitIds.filter((id) => id.startsWith('ot-gen-') || id.startsWith('nt-mat')).length +
          Math.min(2, s.studiedBookIds.length),
        8,
      ),
  },
  {
    id: 'trail-pentateuco',
    title: 'Pentateuco',
    level: 'Iniciante',
    objective: 'Dominar criação, patriarcas, êxodo, aliança do Sinai, santidade e preparação da terra.',
    prerequisiteTrailIds: ['trail-conhecendo-biblia'],
    recommendedBookIds: ['gen', 'exo', 'lev', 'num', 'deu'],
    recommendedUnitPrefixes: ['ot-gen-', 'ot-exo-', 'ot-lev-', 'ot-num-', 'ot-deu-'],
    recommendedPerspectiveIds: [],
    deepeningPath: 'Comparar Êxodo e Levítico com Hebreus 8–10 no Laboratório.',
    steps: [
      { label: 'Gênesis — Alianças e origens', targetModule: 'escola_at', targetId: 'gen' },
      { label: 'Êxodo — Redenção e Sinai', targetModule: 'escola_at', targetId: 'exo' },
      { label: 'Estudo Êxodo 3 no Laboratório', targetModule: 'laboratorio' },
    ],
    evaluateProgress: (s) =>
      clampPct(
        s.completedUnitIds.filter((id) =>
          /^ot-(gen|exo|lev|num|deu)-/.test(id),
        ).length,
        12,
      ),
  },
  {
    id: 'trail-historia-israel',
    title: 'História de Israel',
    level: 'Intermediário',
    objective: 'Acompanhar conquista, juízes, monarquia, divisão, exílio e retorno pós-exílico.',
    prerequisiteTrailIds: ['trail-pentateuco'],
    recommendedBookIds: ['jos', 'jdg', '1sa', '2sa', '1ki', '2ki', 'ezr', 'neh'],
    recommendedUnitPrefixes: ['ot-jos-', 'ot-jdg-', 'ot-1sa-', 'ot-2sa-', 'ot-1ki-', 'ot-2ki-'],
    recommendedPerspectiveIds: [],
    deepeningPath: 'Cruzar Assíria, Babilônia e Pérsia na enciclopédia Mundo Bíblico.',
    steps: [
      { label: 'Livros Históricos (AT)', targetModule: 'escola_at', targetId: '1sa' },
      { label: 'Civilizações antigas no Mundo Bíblico', targetModule: 'mundo' },
      { label: 'Rotas históricas no Atlas', targetModule: 'atlas' },
    ],
    evaluateProgress: (s) =>
      clampPct(
        s.completedUnitIds.filter((id) =>
          /^ot-(jos|jdg|rut|1sa|2sa|1ki|2ki|1ch|2ch|ezr|neh|est)-/.test(id),
        ).length,
        10,
      ),
  },
  {
    id: 'trail-profetas',
    title: 'Profetas',
    level: 'Intermediário',
    objective: 'Interpretar oráculos de juízo, esperança messiânica e a promessa da Nova Aliança.',
    prerequisiteTrailIds: ['trail-historia-israel'],
    recommendedBookIds: ['isa', 'jer', 'ezk', 'dan', 'hos', 'jol'],
    recommendedUnitPrefixes: ['ot-isa-', 'ot-jer-', 'ot-ezk-', 'ot-dan-'],
    recommendedPerspectiveIds: [],
    deepeningPath: 'Investigar Isaías 53 e Jeremias 31 no Laboratório Bíblico.',
    steps: [
      { label: 'Isaías — Esperança messiânica', targetModule: 'escola_at', targetId: 'isa' },
      { label: 'Jeremias — Nova Aliança', targetModule: 'escola_at', targetId: 'jer' },
      { label: 'Laboratório: Daniel 7 e Isaías 53', targetModule: 'laboratorio' },
    ],
    evaluateProgress: (s) =>
      clampPct(
        s.completedUnitIds.filter((id) =>
          /^ot-(isa|jer|lam|ezk|dan|hos|jol|amo|oba|jon|mic|nah|hab|zep|hag|zec|mal)-/.test(id),
        ).length,
        10,
      ),
  },
  {
    id: 'trail-vida-jesus',
    title: 'Vida de Jesus',
    level: 'Iniciante',
    objective: 'Conhecer ensino, milagres, cruz e ressurreição nos quatro Evangelhos.',
    prerequisiteTrailIds: [],
    recommendedBookIds: ['mat', 'mrk', 'luk', 'jhn'],
    recommendedUnitPrefixes: ['nt-mat', 'nt-mrk', 'nt-luk', 'nt-jhn'],
    recommendedPerspectiveIds: [],
    deepeningPath: 'Comparar Bem-aventuranças de Mateus 5 e Lucas 6 no Laboratório.',
    steps: [
      { label: 'Evangelhos na Escola NT', targetModule: 'escola_nt' },
      { label: 'Galileia e Jerusalém no Atlas', targetModule: 'atlas' },
      { label: 'Quiz focado nos Evangelhos', targetModule: 'quizzes' },
    ],
    evaluateProgress: (s) =>
      clampPct(
        s.completedUnitIds.filter((id) =>
          /^nt-(mat|mrk|luk|jhn)/.test(id),
        ).length,
        12,
      ),
  },
  {
    id: 'trail-igreja-primitiva',
    title: 'Igreja Primitiva',
    level: 'Intermediário',
    objective: 'Estudar Pentecostes, expansão missionária em Atos e a teologia das cartas apostólicas.',
    prerequisiteTrailIds: ['trail-vida-jesus'],
    recommendedBookIds: ['act', 'rom', '1co', 'gal', 'eph'],
    recommendedUnitPrefixes: ['nt-act', 'nt-rom', 'nt-1co', 'nt-gal', 'nt-eph'],
    recommendedPerspectiveIds: ['cp-v040-governo-igreja', 'cp-v040-missiologia'],
    deepeningPath: 'Seguir as viagens missionárias de Paulo no Atlas Bíblico.',
    steps: [
      { label: 'Atos e cartas paulinas (NT)', targetModule: 'escola_nt' },
      { label: 'Rotas paulinas no Atlas', targetModule: 'atlas' },
      { label: 'Estudo Atos 2 no Laboratório', targetModule: 'laboratorio' },
    ],
    evaluateProgress: (s) =>
      clampPct(
        s.completedUnitIds.filter((id) =>
          /^nt-(act|rom|1co|2co|gal|eph|php|col|1th|2th)/.test(id),
        ).length,
        12,
      ),
  },
  {
    id: 'trail-doutrinas',
    title: 'Doutrinas Fundamentais',
    level: 'Intermediário',
    objective: 'Consolidar soteriologia, cristologia, pneumatologia, eclesiologia e escatologia com equilíbrio.',
    prerequisiteTrailIds: ['trail-conhecendo-biblia'],
    recommendedBookIds: ['rom', 'eph', 'heb'],
    recommendedUnitPrefixes: ['nt-rom', 'nt-eph', 'nt-heb'],
    recommendedPerspectiveIds: [
      'cp-v040-antropologia',
      'cp-v040-hamartiologia',
      'cp-v040-ordenancas',
      'cp-v040-continuidade-cessacao',
    ],
    deepeningPath: 'Explorar tradições cristãs com respeito e clareza Batista Pentecostal.',
    steps: [
      { label: 'Perspectivas Teológicas comparadas', targetModule: 'teologia' },
      { label: 'Glossário teológico essencial', targetModule: 'termos' },
      { label: 'Quiz interdisciplinar de doutrina', targetModule: 'quizzes' },
    ],
    evaluateProgress: (s) =>
      clampPct(s.exploredPerspectiveIds.length + Math.min(4, s.masteredTermIds.length), 10),
  },
  {
    id: 'trail-interpretacao',
    title: 'Interpretação Bíblica',
    level: 'Avançado',
    objective: 'Dominar método histórico-gramatical, gêneros literários, exegese e uso contextual de idiomas.',
    prerequisiteTrailIds: ['trail-doutrinas'],
    recommendedBookIds: ['pro', 'dan', 'rev'],
    recommendedUnitPrefixes: [],
    recommendedPerspectiveIds: ['cp-v040-hermeneutica', 'cp-v040-tb-vs-ts'],
    deepeningPath: 'Registrar 5 análises próprias no Caderno de Descobertas do Laboratório.',
    steps: [
      { label: 'Estudos de investigação textual', targetModule: 'laboratorio' },
      { label: 'Hermenêutica em Perspectivas', targetModule: 'teologia' },
      { label: 'Vocabulário hebraico e grego', targetModule: 'idiomas' },
    ],
    evaluateProgress: (s) =>
      clampPct(
        s.savedDiscoveries.length +
          s.attempts.filter((a) => a.category.toLowerCase().includes('herm') || a.category.toLowerCase().includes('exeg')).length +
          Math.min(4, s.masteredTermIds.length),
        8,
      ),
  },
  {
    id: 'trail-contexto-historico',
    title: 'Contexto Histórico',
    level: 'Intermediário',
    objective: 'Relacionar arqueologia, civilizações antigas, rotas geográficas e evidência documental.',
    prerequisiteTrailIds: ['trail-conhecendo-biblia'],
    recommendedBookIds: ['exo', 'dan', 'act'],
    recommendedUnitPrefixes: [],
    recommendedPerspectiveIds: ['cp-v040-historia-doutrinas'],
    deepeningPath: 'Comparar evidência, interpretação e hipótese em cada ficha arqueológica.',
    steps: [
      { label: 'Enciclopédia Mundo Bíblico', targetModule: 'mundo' },
      { label: 'Atlas Bíblico (118 locais)', targetModule: 'atlas' },
      { label: 'Personagens históricos integrados', targetModule: 'personagens' },
    ],
    evaluateProgress: (s) =>
      clampPct((s.atlasVisitedPlaceIds?.length ?? 0) + Math.min(4, s.studiedCharacterIds.length), 10),
  },
  {
    id: 'trail-ministerial',
    title: 'Formação Ministerial',
    level: 'Avançado',
    objective: 'Desenvolver fidelidade expositiva, clareza comunicativa, base linguística e serviço responsável.',
    prerequisiteTrailIds: ['trail-interpretacao', 'trail-doutrinas'],
    recommendedBookIds: ['1ti', '2ti', 'tit', '1co'],
    recommendedUnitPrefixes: ['nt-1ti', 'nt-2ti', 'nt-tit'],
    recommendedPerspectiveIds: ['cp-v040-governo-igreja', 'cp-v040-continuidade-cessacao'],
    deepeningPath: 'Elaborar esboços expositivos e refletir sobre dons junto à liderança da igreja local.',
    steps: [
      { label: 'Laboratório de Pregação', targetModule: 'pregador' },
      { label: 'Treino de Oratória', targetModule: 'oratoria' },
      { label: 'Dons & Discernimento responsável', targetModule: 'dons' },
    ],
    evaluateProgress: (s) =>
      clampPct(s.sermons.filter((x) => !x.isSample).length * 2 + s.classSimulations.length, 6),
  },
];

export interface AdaptedLearningTrail extends StructuredLearningTrail {
  progress: { completed: number; target: number; percent: number };
  matchedByInterest: boolean;
  interestNote?: string;
}

export function evaluateAllLearningTrails(state: TeolearnState) {
  return LEARNING_TRAILS_V040.map((trail) => ({
    ...trail,
    progress: trail.evaluateProgress(state),
  }));
}

export function getAdaptedLearningTrails(state: TeolearnState): AdaptedLearningTrail[] {
  const interests = state.dailyGoalConfig?.focusInterests ?? [];
  const interestSet = new Set(interests);

  return LEARNING_TRAILS_V040.map((trail) => {
    const progress = trail.evaluateProgress(state);
    let matchedByInterest = false;
    let interestNote: string | undefined;

    if (
      interestSet.has('historia_biblica') &&
      (trail.id === 'trail-historia-israel' || trail.id === 'trail-contexto-historico')
    ) {
      matchedByInterest = true;
      interestNote =
        trail.id === 'trail-historia-israel'
          ? 'Destacada pelo seu interesse em História Bíblica — integra Livros Históricos, civilizações e Atlas.'
          : 'Alinhada ao seu interesse em História e Contexto Bíblico.';
    } else if (
      interestSet.has('biblia_fundamentos') &&
      (trail.id === 'trail-conhecendo-biblia' || trail.id === 'trail-pentateuco' || trail.id === 'trail-vida-jesus')
    ) {
      matchedByInterest = true;
      interestNote = 'Recomendada para fortalecer sua base bíblica.';
    } else if (
      interestSet.has('dons_ministerio') &&
      (trail.id === 'trail-ministerial' || trail.id === 'trail-igreja-primitiva')
    ) {
      matchedByInterest = true;
      interestNote = 'Alinhada ao seu interesse em Dons e Serviço.';
    } else if (
      interestSet.has('teologia_apologetica') &&
      (trail.id === 'trail-doutrinas' || trail.id === 'trail-interpretacao')
    ) {
      matchedByInterest = true;
      interestNote = 'Alinhada ao seu interesse em Doutrina, Termos e Exegese.';
    } else if (
      interestSet.has('oracao_devocional') &&
      (trail.id === 'trail-vida-jesus' || trail.id === 'trail-profetas')
    ) {
      matchedByInterest = true;
      interestNote = 'Conecta leitura devocional e espiritualidade bíblica.';
    }

    return {
      ...trail,
      progress,
      matchedByInterest,
      interestNote,
    };
  });
}
