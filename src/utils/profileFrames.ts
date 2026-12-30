/**
 * TEVOK v0.6.3 — Centralized Ornamental Profile Frames & Inventory Engine
 *
 * Pure, side-effect-free source of truth for:
 *  1. All 38 Rank Tier Ornamental Frames (Ferro V..I through Líder V..I + Mestre III..I)
 *  2. Exclusive Rare/Epic/Legendary Achievement Frames
 *  3. Verified Community & Recognition Frames (Alpha, Beta, Contributors, Supporters, Pioneers)
 *  4. Dynamic Global Ranking Position Frames (Top 100, Top 50, Top 10, Top 3, #1)
 *  5. Future Subscriber Frames (catalog prepared cleanly without billing/checkout)
 *
 * Governance & Integrity Rules:
 *  - Every frame unlock is computed deterministically from real verified state:
 *      • Rank frames: real XP / reached rank tier (permanently retained once earned)
 *      • Achievement frames: real unlocked achievements
 *      • Community frames: admin-verified `/user_recognitions/{uid}` only (never auto-granted)
 *      • Dynamic ranking frames: strictly real live global ranking position (1..100);
 *        automatically deactivated the moment the user loses that position, without
 *        ever revoking permanent frames earned via ranks, achievements, or recognitions.
 *      • Subscriber frames: future benefit only (`isPurchasableNow: false`), never unlockable
 *        client-side in v0.6.3.
 *  - Client tampering with `equippedFrameId` is neutralized by `resolveEffectiveProfileFrame`.
 */

import {
  DIVISION_TO_ROMAN,
  RANK_CATEGORY_SPECS,
  resolveRankFromXp,
  TOTAL_RANK_TIERS,
  type RankCategorySpec,
} from './rankSystem';
import {
  DONOR_TIERS,
  hasVerifiedDonorRecognitionForLevel,
  type DonorLevelNumber,
} from '../config/donorTiers';
import {
  ACTIVITY_TIERS,
  computeAccountAgeSnapshot,
  countVerifiedActiveDays,
  formatHistoryProgressLabel,
  HISTORY_TIERS,
  isHistoryTierReached,
  type ActivityTierLevel,
  type HistoryTierLevel,
} from '../config/prestigeOrnaments';
import type {
  MinistryCategory,
  RankDivisionNumber,
  RankDivisionRoman,
  TeolearnState,
  UserProfile,
} from '../types/teolearn';

export type ProfileFrameCategory =
  | 'rank'
  | 'conquista'
  | 'comunidade'
  | 'doador'
  | 'atividade'
  | 'historia'
  | 'ranking'
  | 'assinante';

export type ProfileFrameRarity =
  | 'Comum'
  | 'Incomum'
  | 'Rara'
  | 'Épica'
  | 'Lendária'
  | 'Mítica';

export type FrameOrnamentStyle =
  | 'classic_bezel'
  | 'notched_crest'
  | 'filigree_arch'
  | 'imperial_laurel'
  | 'platinum_chevron'
  | 'diamond_crystal'
  | 'faceted_prism'
  | 'sovereign_halo'
  | 'lider_sovereign'
  | 'celestial_crown'
  | 'mestre_grand_2'
  | 'mestre_supreme_1'
  | 'achievement_seal'
  | 'community_sigil'
  | 'community_alpha_relic'
  | 'community_beta_seal'
  | 'donor_sanctuary'
  | 'activity_constancy'
  | 'history_chronicle'
  | 'ranking_laurel'
  | 'subscriber_velvet'
  | 'subscriber_editorial'
  | 'subscriber_imperial';

export interface ProfileFramePalette {
  readonly primary: string;
  readonly secondary: string;
  readonly accent: string;
  readonly glow: string;
  readonly innerTrack: string;
}

export interface ProfileFrameDefinition {
  readonly id: string;
  readonly name: string;
  readonly shortLabel: string;
  readonly category: ProfileFrameCategory;
  readonly rarity: ProfileFrameRarity;
  readonly description: string;
  readonly unlockRequirement: string;
  readonly isPermanent: boolean;
  readonly isDynamic: boolean;
  readonly isFutureSubscriber?: boolean;
  readonly ornamentStyle: FrameOrnamentStyle;
  /** Visual complexity tier 1..6 for progressive ring refinement */
  readonly ornamentLevel: 1 | 2 | 3 | 4 | 5 | 6;
  readonly palette: ProfileFramePalette;
  /** Rank metadata (only for category === 'rank') */
  readonly rankCategory?: MinistryCategory;
  readonly rankDivision?: RankDivisionNumber;
  readonly rankDivisionRoman?: RankDivisionRoman;
  /** 1..38 ascending index across all rank tiers */
  readonly rankTierIndex?: number;
  readonly rankMinXp?: number;
  /** Achievement unlock ID (for 'conquista', 'atividade', and 'historia') */
  readonly requiredAchievementId?: string;
  /** Verified recognition IDs that unlock this frame (for 'comunidade' and 'doador') */
  readonly requiredRecognitionIds?: readonly string[];
  /** Donor tier key (only for category === 'doador', e.g. 'doador_1'..'doador_10') */
  readonly donorTier?: string;
  /** Progressive donor level 1..10 (only for category === 'doador') */
  readonly donorLevel?: DonorLevelNumber;
  /** Optional minimum cumulative amount in BRL centavos (only for category === 'doador') */
  readonly donorMinAmountCents?: number;
  /** Active-days tier level 1..7 (only for category === 'atividade') */
  readonly activityLevel?: ActivityTierLevel;
  /** Account-age tier level 1..12 (only for category === 'historia') */
  readonly historyLevel?: HistoryTierLevel;
  /** Short hallmark label rendered on card rim / Share Card PNG */
  readonly hallmarkLabel?: string;
  /** Maximum real ranking position allowed for dynamic activation (1, 3, 10, 50, 100) */
  readonly maxRankingPosition?: 1 | 3 | 10 | 50 | 100;
  readonly sortOrder: number;
}

export interface CommunityRecognitionCategorySpec {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly awardIds: readonly string[];
  readonly frameId: string;
  readonly extensible?: boolean;
}

export const COMMUNITY_RECOGNITION_CATEGORIES: readonly CommunityRecognitionCategorySpec[] = [
  {
    id: 'alpha',
    label: 'Alpha Tester & Fase Alpha',
    description: 'Participantes verificados dos primeiros testes Alpha do Tevok.',
    awardIds: ['ach-dev-alpha-tester', 'ach-dev-alpha-participant'],
    frameId: 'frame:community:alpha',
  },
  {
    id: 'beta',
    label: 'Beta Tester & Fase Beta',
    description: 'Testadores verificados que validaram recursos e estabilidade na fase Beta.',
    awardIds: ['ach-dev-beta-tester', 'ach-dev-beta-participant'],
    frameId: 'frame:community:beta',
  },
  {
    id: 'contributor',
    label: 'Colaborador da Evolução',
    description: 'Membros que enviaram reportes úteis, sugestões ou melhorias verificadas.',
    awardIds: ['ach-dev-test-collaborator', 'ach-dev-evolution-contributor'],
    frameId: 'frame:community:contributor',
  },
  {
    id: 'supporter',
    label: 'Apoiador de Fase Especial & Fundador',
    description: 'Apoiadores iniciais e membros fundadores reconhecidos pela equipe.',
    awardIds: ['ach-dev-early-supporter', 'ach-dev-founding-member'],
    frameId: 'frame:community:supporter',
  },
  {
    id: 'pioneer',
    label: 'Pioneiro & Explorador',
    description: 'Usuários pioneiros que acompanharam marcos históricos do Tevok.',
    awardIds: ['ach-dev-pioneer', 'ach-dev-feature-explorer'],
    frameId: 'frame:community:pioneer',
    extensible: true,
  },
];

function deriveRankFrameRarity(rankNumber: number, division: RankDivisionNumber): ProfileFrameRarity {
  if (rankNumber === 8) return division === 1 ? 'Mítica' : 'Lendária';
  if (rankNumber === 7) return division <= 2 ? 'Lendária' : 'Épica';
  if (rankNumber === 6) return division <= 2 ? 'Épica' : 'Rara';
  if (rankNumber === 5) return division === 1 ? 'Épica' : 'Rara';
  if (rankNumber === 4) return division <= 2 ? 'Rara' : 'Incomum';
  if (rankNumber === 3) return division <= 2 ? 'Incomum' : 'Comum';
  return 'Comum';
}

function deriveRankOrnamentStyle(
  spec: RankCategorySpec,
  division: RankDivisionNumber,
): FrameOrnamentStyle {
  switch (spec.id) {
    case 'ferro':
      return 'classic_bezel';
    case 'bronze':
      return 'notched_crest';
    case 'prata':
      return 'filigree_arch';
    case 'ouro':
      return 'imperial_laurel';
    case 'platina':
      return 'platinum_chevron';
    case 'diamante':
      return 'diamond_crystal';
    case 'lider':
      return division === 1 ? 'lider_sovereign' : 'sovereign_halo';
    case 'mestre':
    default:
      if (division === 1) return 'mestre_supreme_1';
      if (division === 2) return 'mestre_grand_2';
      return 'celestial_crown';
  }
}

function deriveRankOrnamentLevel(
  spec: RankCategorySpec,
  division: RankDivisionNumber,
): 1 | 2 | 3 | 4 | 5 | 6 {
  if (spec.id === 'ferro') return 1;
  if (spec.id === 'bronze') return division === 1 ? 2 : 1;
  if (spec.id === 'prata') return division <= 2 ? 3 : 2;
  if (spec.id === 'ouro') return division <= 2 ? 4 : division === 3 ? 3 : 2;
  if (spec.id === 'platina' || spec.id === 'diamante') return (6 - division) as 1 | 2 | 3 | 4 | 5;
  if (spec.id === 'lider') {
    if (division === 1) return 6;
    if (division === 2) return 5;
    return 4;
  }
  if (spec.id === 'mestre') {
    if (division === 1) return 6;
    if (division === 2) return 5;
    return 4;
  }
  return 2;
}

function deriveRankPalette(spec: RankCategorySpec, division: RankDivisionNumber): ProfileFramePalette {
  if (spec.id === 'lider' && division === 1) {
    return {
      primary: '#E0BA5A',
      secondary: '#FFF8D8',
      accent: '#2563EB',
      glow: '#E0BA5A5C',
      innerTrack: '#0F1C3A',
    };
  }
  if (spec.id === 'mestre') {
    if (division === 1) {
      return {
        primary: '#F7D774',
        secondary: '#FFFFFF',
        accent: '#C94452',
        glow: '#F7D77478',
        innerTrack: '#1F111A',
      };
    }
    if (division === 2) {
      return {
        primary: '#ECC45E',
        secondary: '#FFF7D6',
        accent: '#2563EB',
        glow: '#ECC45E64',
        innerTrack: '#121E3A',
      };
    }
  }
  return {
    primary: spec.theme.accentHex,
    secondary: spec.theme.highlightHex,
    accent: spec.theme.borderHex,
    glow: `${spec.theme.accentHex}44`,
    innerTrack: spec.theme.tintHex,
  };
}

function buildAllRankFrames(): ProfileFrameDefinition[] {
  const frames: ProfileFrameDefinition[] = [];
  let tierIndex = 0;

  for (const spec of RANK_CATEGORY_SPECS) {
    for (let idx = 0; idx < spec.divisions.length; idx++) {
      const division = spec.divisions[idx];
      const roman = DIVISION_TO_ROMAN[division];
      tierIndex += 1;
      const minXp = spec.minXp + idx * spec.divisionStepXp;
      const id = `frame:rank:${spec.id}_${division}`;
      const fullRankName = `${spec.title} ${roman}`;

      frames.push({
        id,
        name: `Moldura ${fullRankName}`,
        shortLabel: fullRankName,
        category: 'rank',
        rarity: deriveRankFrameRarity(spec.rank, division),
        description:
          spec.id === 'lider' && division === 1
            ? 'Arquitetura heráldica de comando em azul-soberano e ouro brunido reservada à divisão máxima de Liderança.'
            : spec.id === 'mestre' && division === 1
              ? 'O ápice supremo de estudos do Tevok: coroa imperial de sete pontas em ouro branco, auréola estelar e esmalte rubi.'
              : spec.id === 'mestre' && division === 2
                ? 'Diadema real em eletro dourado e safira lapidada com louros duplos — o penúltimo degrau da maestria.'
                : spec.id === 'mestre' && division === 3
                  ? 'Coroa inaugural da ordem dos Mestres em ouro antigo e filigrana clássica.'
                  : `Moldura ornamental exclusiva concedida ao alcançar a divisão ${fullRankName}.`,
        unlockRequirement: `Alcançar o rank ${fullRankName} (${minXp.toLocaleString('pt-BR')} XP)`,
        isPermanent: true,
        isDynamic: false,
        ornamentStyle: deriveRankOrnamentStyle(spec, division),
        ornamentLevel: deriveRankOrnamentLevel(spec, division),
        palette: deriveRankPalette(spec, division),
        rankCategory: spec.title,
        rankDivision: division,
        rankDivisionRoman: roman,
        rankTierIndex: tierIndex,
        rankMinXp: minXp,
        ...(spec.id === 'lider' && division === 1
          ? { hallmarkLabel: 'LÍDER I' }
          : spec.id === 'mestre'
            ? { hallmarkLabel: `MESTRE ${roman}` }
            : {}),
        sortOrder: 100 + tierIndex,
      });
    }
  }
  return frames;
}

export const RANK_PROFILE_FRAMES: readonly ProfileFrameDefinition[] = buildAllRankFrames();

export const ACHIEVEMENT_PROFILE_FRAMES: readonly ProfileFrameDefinition[] = [
  {
    id: 'frame:ach:fidelidade_30',
    name: 'Aliança de Constância',
    shortLabel: 'Constância 30d',
    category: 'conquista',
    rarity: 'Rara',
    description: 'Moldura de ouro fosco com detalhes em louro celebrando 30 dias seguidos de estudo.',
    unlockRequirement: 'Conquista "Mês de fidelidade" (30 dias de sequência)',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'achievement_seal',
    ornamentLevel: 3,
    palette: {
      primary: '#C89E3C',
      secondary: '#F5DC8E',
      accent: '#9A7420',
      glow: '#C89E3C40',
      innerTrack: '#1A2438',
    },
    requiredAchievementId: 'ach-streak-30',
    sortOrder: 301,
  },
  {
    id: 'frame:ach:raizes_60',
    name: 'Raízes Junto às Águas',
    shortLabel: 'Raízes 60d',
    category: 'conquista',
    rarity: 'Épica',
    description: 'Moldura esmeralda e ouro editorial inspirada no Salmo 1 para 60 dias firmes.',
    unlockRequirement: 'Conquista "Sessenta dias de raiz" (60 dias de sequência)',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'imperial_laurel',
    ornamentLevel: 4,
    palette: {
      primary: '#10B981',
      secondary: '#A7F3D0',
      accent: '#DFB858',
      glow: '#10B98140',
      innerTrack: '#0F2421',
    },
    requiredAchievementId: 'ach-streak-60',
    sortOrder: 302,
  },
  {
    id: 'frame:ach:leitor_100',
    name: 'Pergaminho Centenário',
    shortLabel: '100 Capítulos',
    category: 'conquista',
    rarity: 'Rara',
    description: 'Filigrana azul-marinho e pergaminho dourado por alcançar 100 capítulos lidos.',
    unlockRequirement: 'Conquista de 100 capítulos bíblicos lidos',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'filigree_arch',
    ornamentLevel: 3,
    palette: {
      primary: '#3B82F6',
      secondary: '#BFDBFE',
      accent: '#DFB858',
      glow: '#3B82F640',
      innerTrack: '#0F1F3A',
    },
    requiredAchievementId: 'ach-cap-100',
    sortOrder: 303,
  },
  {
    id: 'frame:ach:evangelhos_4',
    name: 'Harmonia dos Quatro Evangelhos',
    shortLabel: '4 Evangelhos',
    category: 'conquista',
    rarity: 'Épica',
    description: 'Quatro vértices iluminados representando Mateus, Marcos, Lucas e João.',
    unlockRequirement: 'Conquista "Os Quatro Evangelhos"',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'faceted_prism',
    ornamentLevel: 4,
    palette: {
      primary: '#D4AF37',
      secondary: '#FFF2C6',
      accent: '#60A5FA',
      glow: '#D4AF3745',
      innerTrack: '#16243D',
    },
    requiredAchievementId: 'ach-4-evangelhos',
    sortOrder: 304,
  },
  {
    id: 'frame:ach:nt_27',
    name: 'Selo do Novo Testamento',
    shortLabel: 'NT Completo',
    category: 'conquista',
    rarity: 'Lendária',
    description: 'Ornamento soberano reservado a quem concluiu os estudos dos 27 livros do NT.',
    unlockRequirement: 'Concluir os estudos de todos os 27 livros do Novo Testamento',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'sovereign_halo',
    ornamentLevel: 5,
    palette: {
      primary: '#E5C158',
      secondary: '#FFF8DC',
      accent: '#A855F7',
      glow: '#E5C15855',
      innerTrack: '#1B1A33',
    },
    requiredAchievementId: 'ach-nt-27',
    sortOrder: 305,
  },
  {
    id: 'frame:ach:mordomo_dons',
    name: 'Cálice da Multiforme Graça',
    shortLabel: '24 Dons',
    category: 'conquista',
    rarity: 'Épica',
    description: 'Moldura de safira e ouro celebrando o estudo completo dos 24 dons espirituais.',
    unlockRequirement: 'Conquista "Mordomo da multiforme graça" (24 dons concluídos)',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'achievement_seal',
    ornamentLevel: 4,
    palette: {
      primary: '#6366F1',
      secondary: '#E0E7FF',
      accent: '#DFB858',
      glow: '#6366F145',
      innerTrack: '#151B38',
    },
    requiredAchievementId: 'ach-gift-study-24',
    sortOrder: 306,
  },
  {
    id: 'frame:ach:discernimento_pleno',
    name: 'Coroa do Discernimento',
    shortLabel: 'Discernimento',
    category: 'conquista',
    rarity: 'Lendária',
    description: 'Aura refinada concedida pela conclusão integral das 4 jornadas de dons.',
    unlockRequirement: 'Conquista "Discernimento completo das Escrituras"',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'celestial_crown',
    ornamentLevel: 5,
    palette: {
      primary: '#F59E0B',
      secondary: '#FEF3C7',
      accent: '#38BDF8',
      glow: '#F59E0B50',
      innerTrack: '#1E1A12',
    },
    requiredAchievementId: 'ach-gift-theme-4',
    sortOrder: 307,
  },
];

export const COMMUNITY_PROFILE_FRAMES: readonly ProfileFrameDefinition[] = [
  {
    id: 'frame:community:alpha',
    name: 'Selo Histórico Alpha Test',
    shortLabel: 'Alpha Test',
    category: 'comunidade',
    rarity: 'Lendária',
    description:
      'Relíquia histórica de pioneiro com brasão dourado α, asas esculpidas e meridiano celeste para participantes verificados da fase Alpha.',
    unlockRequirement: 'Reconhecimento oficial de Tester ou Participante Alpha (verificado pela equipe)',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'community_alpha_relic',
    ornamentLevel: 6,
    palette: {
      primary: '#E0BA52',
      secondary: '#FFF8D6',
      accent: '#38BDF8',
      glow: '#E0BA5264',
      innerTrack: '#101E38',
    },
    hallmarkLabel: 'ALPHA TEST',
    requiredRecognitionIds: ['ach-dev-alpha-tester', 'ach-dev-alpha-participant'],
    sortOrder: 401,
  },
  {
    id: 'frame:community:beta',
    name: 'Selo Sentinela Beta Test',
    shortLabel: 'Beta Test',
    category: 'comunidade',
    rarity: 'Épica',
    description:
      'Escudo facetado em ciano cristalino, prata polida e ouro de validação para testadores verificados da fase Beta do Tevok.',
    unlockRequirement: 'Reconhecimento oficial de Tester ou Participante Beta (verificado pela equipe)',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'community_beta_seal',
    ornamentLevel: 5,
    palette: {
      primary: '#38BDF8',
      secondary: '#ECFEFF',
      accent: '#DFB858',
      glow: '#38BDF855',
      innerTrack: '#0C2138',
    },
    hallmarkLabel: 'BETA TEST',
    requiredRecognitionIds: ['ach-dev-beta-tester', 'ach-dev-beta-participant'],
    sortOrder: 402,
  },
  {
    id: 'frame:community:contributor',
    name: 'Insígnia do Colaborador',
    shortLabel: 'Colaborador',
    category: 'comunidade',
    rarity: 'Épica',
    description: 'Homenagem permanente a quem contribuiu ativamente com testes, reportes e evolução.',
    unlockRequirement: 'Reconhecimento oficial de Colaborador verificado pela equipe',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'imperial_laurel',
    ornamentLevel: 4,
    palette: {
      primary: '#14B8A6',
      secondary: '#CCFBF1',
      accent: '#DFB858',
      glow: '#14B8A645',
      innerTrack: '#0E2427',
    },
    requiredRecognitionIds: ['ach-dev-test-collaborator', 'ach-dev-evolution-contributor'],
    sortOrder: 403,
  },
  {
    id: 'frame:community:supporter',
    name: 'Brasão de Apoiador Especial',
    shortLabel: 'Apoiador',
    category: 'comunidade',
    rarity: 'Lendária',
    description: 'Moldura comemorativa permanente para apoiadores de fases especiais e fundadores.',
    unlockRequirement: 'Reconhecimento oficial de Apoiador Inicial ou Membro Fundador',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'sovereign_halo',
    ornamentLevel: 5,
    palette: {
      primary: '#E0A83E',
      secondary: '#FEF3C7',
      accent: '#F43F5E',
      glow: '#E0A83E50',
      innerTrack: '#221824',
    },
    requiredRecognitionIds: ['ach-dev-early-supporter', 'ach-dev-founding-member'],
    sortOrder: 404,
  },
  {
    id: 'frame:community:pioneer',
    name: 'Estrela dos Pioneiros',
    shortLabel: 'Pioneiro',
    category: 'comunidade',
    rarity: 'Rara',
    description: 'Marca histórica permanente concedida a pioneiros e exploradores verificados.',
    unlockRequirement: 'Reconhecimento oficial de Pioneiro ou Explorador de Recursos',
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'filigree_arch',
    ornamentLevel: 3,
    palette: {
      primary: '#818CF8',
      secondary: '#E0E7FF',
      accent: '#DFB858',
      glow: '#818CF845',
      innerTrack: '#151B38',
    },
    requiredRecognitionIds: ['ach-dev-pioneer', 'ach-dev-feature-explorer'],
    sortOrder: 405,
  },
];

export const DYNAMIC_RANKING_PROFILE_FRAMES: readonly ProfileFrameDefinition[] = [
  {
    id: 'frame:ranking:top100',
    name: 'Emblema Top 100 Global',
    shortLabel: 'Top 100',
    category: 'ranking',
    rarity: 'Incomum',
    description: 'Moldura dinâmica ativa exclusivamente enquanto seu perfil estiver entre os 100 melhores.',
    unlockRequirement: 'Estar atualmente entre 1º e 100º no Ranking Global (ativa apenas enquanto mantiver a posição)',
    isPermanent: false,
    isDynamic: true,
    ornamentStyle: 'ranking_laurel',
    ornamentLevel: 2,
    palette: {
      primary: '#64748B',
      secondary: '#E2E8F0',
      accent: '#C89E3C',
      glow: '#94A3B838',
      innerTrack: '#121E33',
    },
    maxRankingPosition: 100,
    sortOrder: 501,
  },
  {
    id: 'frame:ranking:top50',
    name: 'Emblema Top 50 Global',
    shortLabel: 'Top 50',
    category: 'ranking',
    rarity: 'Rara',
    description: 'Moldura dinâmica ativa exclusivamente enquanto seu perfil estiver entre os 50 melhores.',
    unlockRequirement: 'Estar atualmente entre 1º e 50º no Ranking Global (ativa apenas enquanto mantiver a posição)',
    isPermanent: false,
    isDynamic: true,
    ornamentStyle: 'ranking_laurel',
    ornamentLevel: 3,
    palette: {
      primary: '#10B981',
      secondary: '#A7F3D0',
      accent: '#DFB858',
      glow: '#10B98142',
      innerTrack: '#0F2229',
    },
    maxRankingPosition: 50,
    sortOrder: 502,
  },
  {
    id: 'frame:ranking:top10',
    name: 'Louros Top 10 Global',
    shortLabel: 'Top 10',
    category: 'ranking',
    rarity: 'Épica',
    description: 'Moldura dinâmica de safira e ouro reservada aos 10 primeiros colocados atuais.',
    unlockRequirement: 'Estar atualmente entre 1º e 10º no Ranking Global (ativa apenas enquanto mantiver a posição)',
    isPermanent: false,
    isDynamic: true,
    ornamentStyle: 'ranking_laurel',
    ornamentLevel: 4,
    palette: {
      primary: '#3B82F6',
      secondary: '#DBEAFE',
      accent: '#E5C158',
      glow: '#3B82F64D',
      innerTrack: '#0F1F3D',
    },
    maxRankingPosition: 10,
    sortOrder: 503,
  },
  {
    id: 'frame:ranking:top3',
    name: 'Pódio Top 3 Global',
    shortLabel: 'Top 3',
    category: 'ranking',
    rarity: 'Lendária',
    description: 'Moldura dinâmica de pódio ativa somente enquanto ocupar o 1º, 2º ou 3º lugar.',
    unlockRequirement: 'Estar atualmente no Pódio Top 3 do Ranking Global (ativa apenas enquanto mantiver a posição)',
    isPermanent: false,
    isDynamic: true,
    ornamentStyle: 'sovereign_halo',
    ornamentLevel: 5,
    palette: {
      primary: '#E5C158',
      secondary: '#FFF4C7',
      accent: '#F59E0B',
      glow: '#E5C1585C',
      innerTrack: '#241B0D',
    },
    maxRankingPosition: 3,
    sortOrder: 504,
  },
  {
    id: 'frame:ranking:rank1',
    name: 'Coroa do 1º Lugar Global',
    shortLabel: '1º Lugar',
    category: 'ranking',
    rarity: 'Mítica',
    description: 'Moldura dinâmica soberana concedida exclusivamente ao atual 1º colocado do Ranking Global.',
    unlockRequirement: 'Ocupar atualmente a 1ª posição no Ranking Global (desativa automaticamente ao perder o 1º lugar)',
    isPermanent: false,
    isDynamic: true,
    ornamentStyle: 'celestial_crown',
    ornamentLevel: 6,
    palette: {
      primary: '#F5D061',
      secondary: '#FFFBE6',
      accent: '#F97316',
      glow: '#F5D06170',
      innerTrack: '#291D08',
    },
    maxRankingPosition: 1,
    sortOrder: 505,
  },
];

export const FUTURE_SUBSCRIBER_PROFILE_FRAMES: readonly ProfileFrameDefinition[] = [
  {
    id: 'frame:subscriber:ouro_editorial',
    name: 'Edição Ouro Editorial',
    shortLabel: 'Assinante Ouro',
    category: 'assinante',
    rarity: 'Épica',
    description:
      'Acabamento editorial de alto luxo com chanfro duplo em ouro acetinado, veludo marinho e fechos tipográficos dourados preparado para futuros assinantes (sem cobrança ativa).',
    unlockRequirement: 'Reservada para futuros planos de assinatura/apoio (indisponível para compra nesta versão)',
    isPermanent: false,
    isDynamic: false,
    isFutureSubscriber: true,
    ornamentStyle: 'subscriber_editorial',
    ornamentLevel: 5,
    palette: {
      primary: '#DFBA54',
      secondary: '#FFF8DE',
      accent: '#B08A30',
      glow: '#DFBA544D',
      innerTrack: '#131F36',
    },
    hallmarkLabel: 'ASSINANTE OURO',
    sortOrder: 601,
  },
  {
    id: 'frame:subscriber:safira_imperial',
    name: 'Safira Imperial',
    shortLabel: 'Assinante Safira',
    category: 'assinante',
    rarity: 'Lendária',
    description:
      'Peça institucional de prestígio em safira real lapidada, platina espelhada e diadema imperial em ouro branco preparada para futuros assinantes (sem cobrança ativa).',
    unlockRequirement: 'Reservada para futuros planos de assinatura/apoio (indisponível para compra nesta versão)',
    isPermanent: false,
    isDynamic: false,
    isFutureSubscriber: true,
    ornamentStyle: 'subscriber_imperial',
    ornamentLevel: 6,
    palette: {
      primary: '#3B82F6',
      secondary: '#EFF6FF',
      accent: '#F2CE6D',
      glow: '#3B82F65C',
      innerTrack: '#0A1633',
    },
    hallmarkLabel: 'SAFIRA IMPERIAL',
    sortOrder: 602,
  },
];

export const DONOR_PROFILE_FRAMES: readonly ProfileFrameDefinition[] = DONOR_TIERS.map((tier) => ({
  id: tier.frameId,
  name: `${tier.label} · ${tier.frameName}`,
  shortLabel: tier.label,
  category: 'doador' as const,
  rarity: tier.frameRarity,
  description: tier.frameDescription,
  unlockRequirement: `Mínimo acumulado de ${tier.minAmountBrlLabel} em doações confirmadas e verificadas pela equipe/backend.`,
  isPermanent: true,
  isDynamic: false,
  ornamentStyle: 'donor_sanctuary' as const,
  ornamentLevel: (tier.level <= 2
    ? 2
    : tier.level <= 4
      ? 3
      : tier.level <= 6
        ? 4
        : tier.level <= 8
          ? 5
          : 6) as 1 | 2 | 3 | 4 | 5 | 6,
  palette: {
    primary: tier.palette.primary,
    secondary: tier.palette.secondary,
    accent: tier.palette.accent,
    glow: tier.palette.glow,
    innerTrack: tier.palette.innerTrack,
  },
  donorTier: tier.tierKey,
  donorLevel: tier.level,
  donorMinAmountCents: tier.minAmountCents,
  hallmarkLabel: tier.hallmarkLabel,
  requiredRecognitionIds: [tier.achievementId],
  sortOrder: 450 + tier.level,
}));

export const ACTIVITY_PROFILE_FRAMES: readonly ProfileFrameDefinition[] = ACTIVITY_TIERS.map(
  (tier) => ({
    id: tier.frameId,
    name: `${tier.label} · ${tier.frameName}`,
    shortLabel: `${tier.label} (${tier.minDays}d)`,
    category: 'atividade' as const,
    rarity: tier.frameRarity,
    description: tier.frameDescription,
    unlockRequirement: `Acumular ${tier.minDays} dias distintos com atividade bíblica validada (sem contar aberturas simples).`,
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'activity_constancy' as const,
    ornamentLevel: tier.ornamentLevel,
    palette: tier.palette,
    activityLevel: tier.level,
    requiredAchievementId: tier.achievementId,
    ...(tier.level >= 6 ? { hallmarkLabel: tier.level === 7 ? '365 DIAS ATIVOS' : '180 DIAS ATIVOS' } : {}),
    sortOrder: 470 + tier.level,
  }),
);

export const HISTORY_PROFILE_FRAMES: readonly ProfileFrameDefinition[] = HISTORY_TIERS.map(
  (tier) => ({
    id: tier.frameId,
    name: `${tier.label} · ${tier.frameName}`,
    shortLabel: `${tier.label} (${tier.milestoneShortLabel})`,
    category: 'historia' as const,
    rarity: tier.frameRarity,
    description: tier.frameDescription,
    unlockRequirement: `Completar ${tier.milestoneShortLabel} desde a data original imutável de criação da conta no banco de dados.`,
    isPermanent: true,
    isDynamic: false,
    ornamentStyle: 'history_chronicle' as const,
    ornamentLevel: tier.ornamentLevel,
    palette: tier.palette,
    historyLevel: tier.level,
    requiredAchievementId: tier.achievementId,
    ...(tier.level >= 11 ? { hallmarkLabel: tier.level === 12 ? '10 ANOS TEVOK' : '5 ANOS TEVOK' } : {}),
    sortOrder: 485 + tier.level,
  }),
);

export const ALL_PROFILE_FRAMES: readonly ProfileFrameDefinition[] = [
  ...RANK_PROFILE_FRAMES,
  ...ACHIEVEMENT_PROFILE_FRAMES,
  ...COMMUNITY_PROFILE_FRAMES,
  ...DONOR_PROFILE_FRAMES,
  ...ACTIVITY_PROFILE_FRAMES,
  ...HISTORY_PROFILE_FRAMES,
  ...DYNAMIC_RANKING_PROFILE_FRAMES,
  ...FUTURE_SUBSCRIBER_PROFILE_FRAMES,
];

const FRAME_BY_ID = new Map<string, ProfileFrameDefinition>(
  ALL_PROFILE_FRAMES.map((frame) => [frame.id, frame]),
);

export const FRAME_ID_REGEX = /^[a-z0-9:_-]{4,64}$/;

export function isSafeEquippedFrameId(value: unknown): value is string {
  if (typeof value !== 'string' || !FRAME_ID_REGEX.test(value)) return false;
  const frame = FRAME_BY_ID.get(value);
  if (!frame) return false;
  if (frame.isFutureSubscriber || value.startsWith('frame:subscriber:')) return false;
  return true;
}

export function getProfileFrameById(id: string | null | undefined): ProfileFrameDefinition | null {
  if (!id || typeof id !== 'string') return null;
  return FRAME_BY_ID.get(id) ?? null;
}

/**
 * Returns the highest dynamic ranking frame corresponding to a real position (1..100).
 * Returns null if position is missing or outside 1..100.
 */
export function resolveHighestDynamicRankingFrame(
  position: number | null | undefined,
): ProfileFrameDefinition | null {
  if (typeof position !== 'number' || !Number.isFinite(position)) return null;
  const pos = Math.floor(position);
  if (pos < 1 || pos > 100) return null;
  if (pos === 1) return FRAME_BY_ID.get('frame:ranking:rank1') ?? null;
  if (pos <= 3) return FRAME_BY_ID.get('frame:ranking:top3') ?? null;
  if (pos <= 10) return FRAME_BY_ID.get('frame:ranking:top10') ?? null;
  if (pos <= 50) return FRAME_BY_ID.get('frame:ranking:top50') ?? null;
  return FRAME_BY_ID.get('frame:ranking:top100') ?? null;
}

export function isDynamicRankingFrameEligibleForPosition(
  frame: ProfileFrameDefinition,
  position: number | null | undefined,
): boolean {
  if (!frame.isDynamic || !frame.maxRankingPosition) return false;
  if (typeof position !== 'number' || !Number.isFinite(position)) return false;
  const pos = Math.floor(position);
  return pos >= 1 && pos <= frame.maxRankingPosition;
}

export type RankingPositionTier =
  | 'rank1'
  | 'rank2'
  | 'rank3'
  | 'rank4'
  | 'rank5'
  | 'rank6'
  | 'rank7'
  | 'rank8'
  | 'rank9'
  | 'rank10'
  | 'top30'
  | 'top50'
  | 'top100';

export type RankingPositionOrnament =
  | 'crown'
  | 'twin_diamonds'
  | 'diamond'
  | 'crest_gem'
  | 'chevron'
  | 'bar_gold'
  | 'pip'
  | 'none';

export interface RankingPositionBadgeSpec {
  readonly position: number;
  readonly label: string;
  readonly shortLabel: string;
  readonly tier: RankingPositionTier;
  readonly ornament: RankingPositionOrnament;
  readonly bg: string;
  readonly bgMid?: string;
  readonly bgEnd: string;
  readonly border: string;
  readonly text: string;
  readonly accent: string;
  readonly glow?: string;
  /** Weight class 1 (discreet) .. 6 (sovereign heirloom gold) for progressive visual scale. */
  readonly prestigeLevel: 1 | 2 | 3 | 4 | 5 | 6;
}

const RANKING_TIER_VISUALS: Record<
  RankingPositionTier,
  Omit<RankingPositionBadgeSpec, 'position' | 'label' | 'shortLabel' | 'tier'>
> = {
  rank1: {
    ornament: 'crown',
    bg: '#A67C1E',
    bgMid: '#FFE694',
    bgEnd: '#B88924',
    border: '#FFF9DF',
    text: '#09111E',
    accent: '#FFFDF2',
    glow: 'rgba(245, 208, 97, 0.58)',
    prestigeLevel: 6,
  },
  rank2: {
    ornament: 'twin_diamonds',
    bg: '#64748B',
    bgMid: '#F1F5F9',
    bgEnd: '#8697AE',
    border: '#FFFFFF',
    text: '#0A1526',
    accent: '#E2E8F0',
    glow: 'rgba(226, 232, 240, 0.45)',
    prestigeLevel: 5,
  },
  rank3: {
    ornament: 'diamond',
    bg: '#8C4D27',
    bgMid: '#F0B684',
    bgEnd: '#9E5629',
    border: '#FFE0C2',
    text: '#1B0C04',
    accent: '#FFD3A6',
    glow: 'rgba(224, 152, 92, 0.42)',
    prestigeLevel: 5,
  },
  rank4: {
    ornament: 'crest_gem',
    bg: '#2A134A',
    bgMid: '#3E1C6B',
    bgEnd: '#522485',
    border: '#D8B4FE',
    text: '#F5ECFF',
    accent: '#C084FC',
    glow: 'rgba(192, 132, 252, 0.34)',
    prestigeLevel: 4,
  },
  rank5: {
    ornament: 'crest_gem',
    bg: '#431122',
    bgMid: '#5E1830',
    bgEnd: '#7A213F',
    border: '#FDA4AF',
    text: '#FFE6EA',
    accent: '#FB7185',
    glow: 'rgba(251, 113, 133, 0.32)',
    prestigeLevel: 4,
  },
  rank6: {
    ornament: 'chevron',
    bg: '#0E2454',
    bgMid: '#17377B',
    bgEnd: '#1E4698',
    border: '#93C5FD',
    text: '#EFF6FF',
    accent: '#60A5FA',
    glow: 'rgba(96, 165, 250, 0.30)',
    prestigeLevel: 4,
  },
  rank7: {
    ornament: 'chevron',
    bg: '#0A3144',
    bgMid: '#0F4660',
    bgEnd: '#155C7A',
    border: '#67E8F9',
    text: '#ECFEFF',
    accent: '#22D3EE',
    glow: 'rgba(34, 211, 238, 0.28)',
    prestigeLevel: 4,
  },
  rank8: {
    ornament: 'chevron',
    bg: '#0A3527',
    bgMid: '#0E4B37',
    bgEnd: '#136146',
    border: '#6EE7B7',
    text: '#ECFDF5',
    accent: '#34D399',
    glow: 'rgba(52, 211, 153, 0.28)',
    prestigeLevel: 4,
  },
  rank9: {
    ornament: 'chevron',
    bg: '#102F3B',
    bgMid: '#18424F',
    bgEnd: '#1F5261',
    border: '#E5C66B',
    text: '#FDF2CE',
    accent: '#DFB858',
    glow: 'rgba(223, 184, 88, 0.26)',
    prestigeLevel: 3,
  },
  rank10: {
    ornament: 'bar_gold',
    bg: '#0C1E3F',
    bgMid: '#153161',
    bgEnd: '#1C3E7A',
    border: '#F0CF77',
    text: '#FEF3C7',
    accent: '#F0CF77',
    glow: 'rgba(240, 207, 119, 0.28)',
    prestigeLevel: 3,
  },
  top30: {
    ornament: 'pip',
    bg: '#12203A',
    bgEnd: '#1D3358',
    border: '#7FA9E6',
    text: '#DCEAFF',
    accent: '#60A5FA',
    prestigeLevel: 2,
  },
  top50: {
    ornament: 'pip',
    bg: '#10242A',
    bgEnd: '#17373F',
    border: '#63BEA7',
    text: '#D8F5ED',
    accent: '#34D399',
    prestigeLevel: 2,
  },
  top100: {
    ornament: 'none',
    bg: '#131E30',
    bgEnd: '#1E2C42',
    border: '#8395B0',
    text: '#CBD5E1',
    accent: '#94A3B8',
    prestigeLevel: 1,
  },
};

export function resolveRankingPositionTier(position: number): RankingPositionTier {
  if (position === 1) return 'rank1';
  if (position === 2) return 'rank2';
  if (position === 3) return 'rank3';
  if (position === 4) return 'rank4';
  if (position === 5) return 'rank5';
  if (position === 6) return 'rank6';
  if (position === 7) return 'rank7';
  if (position === 8) return 'rank8';
  if (position === 9) return 'rank9';
  if (position === 10) return 'rank10';
  if (position <= 30) return 'top30';
  if (position <= 50) return 'top50';
  return 'top100';
}

/**
 * Formats the progressive Top 100 visual identification badge (`TOP 1` .. `TOP 100`)
 * placed directly below the user's profile photograph.
 * Returns null when the position is invalid, missing, or outside Top 100 (`>= 101`).
 */
export function formatRankingPositionBadge(
  position: number | null | undefined,
): RankingPositionBadgeSpec | null {
  if (typeof position !== 'number' || !Number.isFinite(position)) return null;
  const pos = Math.floor(position);
  if (pos < 1 || pos > 100) return null;
  const tier = resolveRankingPositionTier(pos);
  return {
    position: pos,
    label: `TOP ${pos}`,
    shortLabel: `#${pos}`,
    tier,
    ...RANKING_TIER_VISUALS[tier],
  };
}

export interface FrameInventoryInput {
  readonly xp: number;
  readonly unlockedAchievementIds?: readonly string[];
  readonly specialRecognitionIds?: readonly string[];
  readonly persistedUnlockedFrameIds?: readonly string[];
  readonly currentRankingPosition?: number | null;
  /** Verified distinct active-day state snapshot (optional, enables live fallback check alongside unlockedAchievementIds). */
  readonly activityState?: Parameters<typeof countVerifiedActiveDays>[0] | null;
  /** Persisted immutable account creation metadata for live Account Age milestone evaluation. */
  readonly accountProfile?: Pick<UserProfile, 'joinedAt' | 'createdLocalDate' | 'onboardingComplete'> | null;
  /** Optional reference clock for deterministic testing. */
  readonly now?: Date | number;
  /** Future monetization readiness — always false (no billing implemented). */
  readonly isActiveSubscriber?: boolean;
}

export interface ProfileFrameInventoryItem {
  readonly frame: ProfileFrameDefinition;
  readonly unlocked: boolean;
  readonly statusLabel: string;
  readonly reason: string;
}

export interface ResolvedProfileFrameInventory {
  readonly items: readonly ProfileFrameInventoryItem[];
  readonly unlockedFrameIds: readonly string[];
  readonly permanentUnlockedFrameIds: readonly string[];
  readonly activeDynamicFrameIds: readonly string[];
  readonly countsByCategory: Record<ProfileFrameCategory, { unlocked: number; total: number }>;
  readonly totalUnlocked: number;
  readonly totalCatalog: number;
}

/**
 * Centralized inventory resolver:
 * Computes unlocked & locked frames across all categories with strict deduplication
 * and zero risk of client-forged dynamic/subscriber/community/donor unlocks.
 */
export function resolveProfileFrameInventory(
  input: FrameInventoryInput,
): ResolvedProfileFrameInventory {
  const rankState = resolveRankFromXp(Math.max(0, Number.isFinite(input.xp) ? input.xp : 0));
  const rankSpec = RANK_CATEGORY_SPECS[rankState.orderIndex] ?? RANK_CATEGORY_SPECS[0];
  const currentRankFrameId = `frame:rank:${rankSpec.id}_${rankState.subLevel}`;
  const currentRankFrame = FRAME_BY_ID.get(currentRankFrameId);
  const currentRankTierIndex = currentRankFrame?.rankTierIndex ?? 1;

  const unlockedAchSet = new Set(input.unlockedAchievementIds ?? []);
  const recognitionSet = new Set(input.specialRecognitionIds ?? []);
  // Only allow persisted permanent rank frames (e.g. if rank migration preserved history)
  const persistedRankSet = new Set(
    (input.persistedUnlockedFrameIds ?? []).filter(
      (id) => id.startsWith('frame:rank:') && FRAME_BY_ID.has(id),
    ),
  );

  const verifiedActiveDays = input.activityState
    ? countVerifiedActiveDays(input.activityState)
    : 0;
  const accountAgeSnap = input.accountProfile
    ? computeAccountAgeSnapshot(input.accountProfile, input.now)
    : null;

  const items: ProfileFrameInventoryItem[] = [];
  const unlockedIds: string[] = [];
  const permanentIds: string[] = [];
  const activeDynamicIds: string[] = [];
  const countsByCategory: Record<ProfileFrameCategory, { unlocked: number; total: number }> = {
    rank: { unlocked: 0, total: 0 },
    conquista: { unlocked: 0, total: 0 },
    comunidade: { unlocked: 0, total: 0 },
    doador: { unlocked: 0, total: 0 },
    atividade: { unlocked: 0, total: 0 },
    historia: { unlocked: 0, total: 0 },
    ranking: { unlocked: 0, total: 0 },
    assinante: { unlocked: 0, total: 0 },
  };

  for (const frame of ALL_PROFILE_FRAMES) {
    countsByCategory[frame.category].total += 1;
    let unlocked = false;
    let statusLabel = 'Bloqueada';
    let reason = frame.unlockRequirement;

    if (frame.category === 'rank') {
      const reachedByXp = (frame.rankTierIndex ?? 999) <= currentRankTierIndex;
      const preserved = persistedRankSet.has(frame.id);
      unlocked = reachedByXp || preserved;
      if (unlocked) {
        statusLabel = 'Desbloqueada (Permanente)';
        reason = `Conquistada ao atingir ${frame.shortLabel}.`;
      }
    } else if (frame.category === 'conquista') {
      unlocked = Boolean(frame.requiredAchievementId && unlockedAchSet.has(frame.requiredAchievementId));
      if (unlocked) {
        statusLabel = 'Desbloqueada (Permanente)';
        reason = 'Conquista especial desbloqueada.';
      }
    } else if (frame.category === 'comunidade') {
      unlocked = Boolean(
        frame.requiredRecognitionIds?.some((recId) => recognitionSet.has(recId)),
      );
      if (unlocked) {
        statusLabel = 'Reconhecimento Verificado';
        reason = 'Concedida permanentemente pela equipe do Tevok.';
      }
    } else if (frame.category === 'doador') {
      // Strictly verified server/admin donation recognition only (never from client-persisted unlockedFrameIds).
      unlocked = frame.donorLevel
        ? hasVerifiedDonorRecognitionForLevel(recognitionSet, frame.donorLevel)
        : Boolean(frame.requiredRecognitionIds?.some((recId) => recognitionSet.has(recId)));
      if (unlocked) {
        statusLabel = `Doador Verificado (${frame.shortLabel})`;
        reason = 'Concedida permanentemente em reconhecimento às suas contribuições verificadas acumuladas.';
      } else {
        statusLabel = `Exclusiva (${frame.shortLabel})`;
        reason = frame.unlockRequirement;
      }
    } else if (frame.category === 'atividade') {
      const tier = ACTIVITY_TIERS.find((t) => t.level === frame.activityLevel);
      const reachedLive = Boolean(tier && input.activityState && verifiedActiveDays >= tier.minDays);
      const reachedAch = Boolean(frame.requiredAchievementId && unlockedAchSet.has(frame.requiredAchievementId));
      unlocked = reachedLive || reachedAch;
      if (unlocked) {
        statusLabel = 'Constância Verificada (Permanente)';
        reason = tier
          ? `Desbloqueada permanentemente ao acumular ${tier.minDays} dias ativos distintos.`
          : 'Desbloqueada permanentemente por constância de estudo.';
      } else if (tier && input.activityState) {
        statusLabel = `${verifiedActiveDays}/${tier.minDays} dias ativos`;
        reason = `Faltam ${Math.max(1, tier.minDays - verifiedActiveDays)} dia(s) ativo(s) distinto(s).`;
      }
    } else if (frame.category === 'historia') {
      const tier = HISTORY_TIERS.find((t) => t.level === frame.historyLevel);
      const reachedLive = Boolean(tier && accountAgeSnap && isHistoryTierReached(tier, accountAgeSnap));
      const reachedAch = Boolean(frame.requiredAchievementId && unlockedAchSet.has(frame.requiredAchievementId));
      unlocked = reachedLive || reachedAch;
      if (unlocked) {
        statusLabel = 'História Verificada (Permanente)';
        reason = tier
          ? `Marco permanente de ${tier.milestoneShortLabel} desde a criação da conta.`
          : 'Marco permanente de tempo de conta.';
      } else if (tier && accountAgeSnap) {
        statusLabel = 'Em progresso (Conta)';
        reason = formatHistoryProgressLabel(tier, accountAgeSnap);
      }
    } else if (frame.category === 'ranking') {
      unlocked = isDynamicRankingFrameEligibleForPosition(frame, input.currentRankingPosition);
      if (unlocked) {
        statusLabel = `Ativa (#${Math.floor(input.currentRankingPosition!)})`;
        reason = 'Ativa enquanto mantiver esta faixa no Ranking Global.';
      } else {
        statusLabel = 'Dinâmica (Inativa)';
        reason = frame.unlockRequirement;
      }
    } else if (frame.category === 'assinante') {
      // Strictly inactive unless future verified subscription architecture enables it
      unlocked = Boolean(input.isActiveSubscriber);
      statusLabel = unlocked ? 'Ativa (Assinante)' : 'Futuro Benefício';
      reason = frame.unlockRequirement;
    }

    if (unlocked) {
      countsByCategory[frame.category].unlocked += 1;
      unlockedIds.push(frame.id);
      if (frame.isPermanent) permanentIds.push(frame.id);
      if (frame.isDynamic) activeDynamicIds.push(frame.id);
    }

    items.push({ frame, unlocked, statusLabel, reason });
  }

  return {
    items,
    unlockedFrameIds: unlockedIds,
    permanentUnlockedFrameIds: permanentIds,
    activeDynamicFrameIds: activeDynamicIds,
    countsByCategory,
    totalUnlocked: unlockedIds.length,
    totalCatalog: ALL_PROFILE_FRAMES.length,
  };
}

export interface EffectiveProfileFrameResult {
  readonly activeFrame: ProfileFrameDefinition | null;
  readonly activeFrameId: string | null;
  readonly dynamicFrameExpired: boolean;
  readonly expiredFrameId: string | null;
  readonly fallbackApplied: boolean;
  readonly rankingBadge: RankingPositionBadgeSpec | null;
}

/**
 * Resolves the exact frame to render on a profile avatar & share card.
 *
 * Priority & Autonomy Rules:
 *  1. If user explicitly selected `equippedFrameId === null`, render NO frame.
 *  2. If user selected a frame that is currently unlocked (permanent OR active dynamic ranking),
 *     render that frame.
 *  3. If user selected a dynamic ranking frame and subsequently lost that ranking position,
 *     automatically deactivate the dynamic frame (`dynamicFrameExpired: true`) and fall back
 *     to `fallbackPermanentFrameId` (if still unlocked) or `null` — NEVER mutating or revoking
 *     any permanent frame in inventory.
 *  4. If `equippedFrameId` is tampered/unknown/locked (e.g. locked achievement or future subscriber),
 *     reject safely and render `null`.
 */
export function resolveEffectiveProfileFrame(params: {
  readonly equippedFrameId?: string | null;
  readonly fallbackPermanentFrameId?: string | null;
  readonly inventory: ResolvedProfileFrameInventory;
  readonly currentRankingPosition?: number | null;
  readonly hideRankingBadge?: boolean;
  /**
   * When false, live global ranking snapshot is still loading or unavailable in this session.
   * Equipped dynamic ranking frames are preserved visually without premature auto-deactivation.
   */
  readonly rankingStatusResolved?: boolean;
}): EffectiveProfileFrameResult {
  const rankingStatusResolved = params.rankingStatusResolved ?? true;
  const rankingBadge = params.hideRankingBadge
    ? null
    : formatRankingPositionBadge(params.currentRankingPosition);

  const unlockedSet = new Set(params.inventory.unlockedFrameIds);
  const requestedId = params.equippedFrameId ?? null;

  if (!requestedId) {
    return {
      activeFrame: null,
      activeFrameId: null,
      dynamicFrameExpired: false,
      expiredFrameId: null,
      fallbackApplied: false,
      rankingBadge,
    };
  }

  const requestedFrame = getProfileFrameById(requestedId);
  if (!requestedFrame) {
    return {
      activeFrame: null,
      activeFrameId: null,
      dynamicFrameExpired: false,
      expiredFrameId: null,
      fallbackApplied: false,
      rankingBadge,
    };
  }

  if (unlockedSet.has(requestedFrame.id)) {
    return {
      activeFrame: requestedFrame,
      activeFrameId: requestedFrame.id,
      dynamicFrameExpired: false,
      expiredFrameId: null,
      fallbackApplied: false,
      rankingBadge,
    };
  }

  // Dynamic ranking frame: guard against premature wipe while ranking status is unresolved
  if (requestedFrame.isDynamic) {
    if (!rankingStatusResolved) {
      return {
        activeFrame: requestedFrame,
        activeFrameId: requestedFrame.id,
        dynamicFrameExpired: false,
        expiredFrameId: null,
        fallbackApplied: false,
        rankingBadge,
      };
    }

    const fallbackId = params.fallbackPermanentFrameId ?? null;
    const fallbackFrame =
      fallbackId && unlockedSet.has(fallbackId) ? getProfileFrameById(fallbackId) : null;
    if (fallbackFrame && fallbackFrame.isPermanent) {
      return {
        activeFrame: fallbackFrame,
        activeFrameId: fallbackFrame.id,
        dynamicFrameExpired: true,
        expiredFrameId: requestedFrame.id,
        fallbackApplied: true,
        rankingBadge,
      };
    }
    return {
      activeFrame: null,
      activeFrameId: null,
      dynamicFrameExpired: true,
      expiredFrameId: requestedFrame.id,
      fallbackApplied: false,
      rankingBadge,
    };
  }

  // Locked permanent or future subscriber frame -> silently rejected
  return {
    activeFrame: null,
    activeFrameId: null,
    dynamicFrameExpired: false,
    expiredFrameId: null,
    fallbackApplied: false,
    rankingBadge,
  };
}

/**
 * Validates a public leaderboard participant's frame ID strictly against their
 * public XP (rank frames) and actual live position (dynamic ranking frames),
 * plus known achievement/community frames that already passed server-side checks.
 * Never allows a public ranking entry to display a dynamic ranking frame above
 * its real current position or a future subscriber frame.
 */
export function resolvePublicLeaderboardFrame(params: {
  readonly equippedFrameId?: string | null;
  readonly xp: number;
  readonly position: number;
  readonly isAnonymous?: boolean;
}): ProfileFrameDefinition | null {
  if (params.isAnonymous) return null;
  const frame = getProfileFrameById(params.equippedFrameId);
  if (!frame) return null;
  if (frame.isFutureSubscriber) return null;

  if (frame.isDynamic) {
    return isDynamicRankingFrameEligibleForPosition(frame, params.position) ? frame : null;
  }

  if (frame.category === 'rank') {
    const rankState = resolveRankFromXp(Math.max(0, params.xp));
    const rankSpec = RANK_CATEGORY_SPECS[rankState.orderIndex] ?? RANK_CATEGORY_SPECS[0];
    const maxTierFrame = FRAME_BY_ID.get(`frame:rank:${rankSpec.id}_${rankState.subLevel}`);
    const maxTierIdx = maxTierFrame?.rankTierIndex ?? 1;
    return (frame.rankTierIndex ?? 999) <= maxTierIdx ? frame : null;
  }

  // Achievement, verified community, donor, active-days, and account-history frames are valid cosmetic displays
  if (
    frame.category === 'conquista' ||
    frame.category === 'comunidade' ||
    frame.category === 'doador' ||
    frame.category === 'atividade' ||
    frame.category === 'historia'
  ) {
    return frame;
  }

  return null;
}

export function getExpectedRankFramesCount(): number {
  return TOTAL_RANK_TIERS;
}
