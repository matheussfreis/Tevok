/**
 * TEVOK v0.6.9 — Prestige Milestones & Honest Counting Engine (Single Source of Truth)
 *
 * Manages the two permanent constancy/heritage recognition systems:
 *  1. Active Days (`Atividade I` .. `Atividade VII`): 3, 7, 15, 30, 60, 180, 365
 *     distinct civil calendar days with genuine study/reading/practice activity.
 *     NEVER counts raw app opens (`onboardingComplete` / bare `lastActiveDate`) and
 *     NEVER conflates consecutive streaks (`streakDays`) with distinct active days.
 *  2. Account Age (`História I` .. `História XII`): 3d, 7d, 15d, 30d, 60d, 180d,
 *     1y, 2y, 3y, 4y, 5y, 10y derived strictly from immutable persisted DB creation
 *     metadata (`profile.createdLocalDate` / `profile.joinedAt`), using exact civil
 *     calendar arithmetic and leap-year-safe anniversary boundaries.
 */

import type { AchievementRarity, TeolearnState, UserProfile } from '../types/teolearn';
import { getLocalDateKey, getUserTimeZone } from '../utils/localDate';

export type ActivityTierLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type HistoryTierLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type PrestigeAchievementIconKey =
  | 'act_sprout'
  | 'act_seed_sun'
  | 'act_branch'
  | 'act_river_tree'
  | 'act_olive_crown'
  | 'act_solar_bloom'
  | 'act_eternal_sun'
  | 'hist_scroll_seal'
  | 'hist_quill_wax'
  | 'hist_hourglass'
  | 'hist_medallion'
  | 'hist_keystone'
  | 'hist_sundial'
  | 'hist_pillar_1'
  | 'hist_heraldic_2'
  | 'hist_arch_3'
  | 'hist_compass_4'
  | 'hist_crown_5'
  | 'hist_decade_relic';

export interface ActivityTierSpec {
  readonly level: ActivityTierLevel;
  readonly roman: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII';
  readonly label: string;
  readonly minDays: number;
  readonly frameId: string;
  readonly frameName: string;
  readonly frameDescription: string;
  readonly frameRarity: 'Comum' | 'Incomum' | 'Rara' | 'Épica' | 'Lendária' | 'Mítica';
  readonly ornamentLevel: 1 | 2 | 3 | 4 | 5 | 6;
  readonly achievementId: string;
  readonly achievementTitle: string;
  readonly achievementDescription: string;
  readonly achievementCriteriaLabel: string;
  readonly achievementRarity: AchievementRarity;
  readonly achievementIcon: PrestigeAchievementIconKey;
  readonly palette: {
    readonly primary: string;
    readonly secondary: string;
    readonly accent: string;
    readonly glow: string;
    readonly innerTrack: string;
  };
}

export interface HistoryTierSpec {
  readonly level: HistoryTierLevel;
  readonly roman:
    | 'I'
    | 'II'
    | 'III'
    | 'IV'
    | 'V'
    | 'VI'
    | 'VII'
    | 'VIII'
    | 'IX'
    | 'X'
    | 'XI'
    | 'XII';
  readonly label: string;
  readonly thresholdType: 'days' | 'years';
  readonly thresholdValue: number;
  readonly milestoneShortLabel: string;
  readonly frameId: string;
  readonly frameName: string;
  readonly frameDescription: string;
  readonly frameRarity: 'Comum' | 'Incomum' | 'Rara' | 'Épica' | 'Lendária' | 'Mítica';
  readonly ornamentLevel: 1 | 2 | 3 | 4 | 5 | 6;
  readonly achievementId: string;
  readonly achievementTitle: string;
  readonly achievementDescription: string;
  readonly achievementCriteriaLabel: string;
  readonly achievementRarity: AchievementRarity;
  readonly achievementIcon: PrestigeAchievementIconKey;
  readonly palette: {
    readonly primary: string;
    readonly secondary: string;
    readonly accent: string;
    readonly glow: string;
    readonly innerTrack: string;
  };
}

export const ACTIVITY_TIERS: readonly ActivityTierSpec[] = [
  {
    level: 1,
    roman: 'I',
    label: 'Atividade I',
    minDays: 3,
    frameId: 'frame:activity:level_1',
    frameName: 'Broto da Constância',
    frameDescription:
      'Filete botânico limpo com dois pequenos brotos nascentes celebrando seus 3 primeiros dias distintos de estudo ativo.',
    frameRarity: 'Comum',
    ornamentLevel: 1,
    achievementId: 'ach-activity-d3',
    achievementTitle: 'Primeiros Passos Firmes',
    achievementDescription:
      'Acumule 3 dias diferentes com estudo, leitura, revisão ou devocional registrados no Tevok.',
    achievementCriteriaLabel: '3 dias ativos distintos',
    achievementRarity: 'Comum',
    achievementIcon: 'act_sprout',
    palette: {
      primary: '#6FA67D',
      secondary: '#DFF5E3',
      accent: '#4E825C',
      glow: '#6FA67D38',
      innerTrack: '#112119',
    },
  },
  {
    level: 2,
    roman: 'II',
    label: 'Atividade II',
    minDays: 7,
    frameId: 'frame:activity:level_2',
    frameName: 'Pulso de Semente',
    frameDescription:
      'Bisel esmeralda sereno com folhas nascentes em simetria orgânica marcando 7 dias distintos de prática real.',
    frameRarity: 'Incomum',
    ornamentLevel: 2,
    achievementId: 'ach-activity-d7',
    achievementTitle: 'Uma Semana de Prática',
    achievementDescription:
      'Alcance 7 dias diferentes com participação ativa nas Escrituras ou módulos de formação.',
    achievementCriteriaLabel: '7 dias ativos distintos',
    achievementRarity: 'Comum',
    achievementIcon: 'act_seed_sun',
    palette: {
      primary: '#36B37E',
      secondary: '#D1FAE5',
      accent: '#1E8759',
      glow: '#36B37E40',
      innerTrack: '#0E241C',
    },
  },
  {
    level: 3,
    roman: 'III',
    label: 'Atividade III',
    minDays: 15,
    frameId: 'frame:activity:level_3',
    frameName: 'Ramo do Alvorecer',
    frameDescription:
      'Aro em jade acetinada e toques de ouro pálido com galhos ascendentes que expressam ritmo maduro em 15 dias ativos.',
    frameRarity: 'Incomum',
    ornamentLevel: 3,
    achievementId: 'ach-activity-d15',
    achievementTitle: 'Quinzena de Ritmo Vivo',
    achievementDescription:
      'Mantenha presença ativa em 15 dias diferentes de leitura bíblica, desafios ou prática devocional.',
    achievementCriteriaLabel: '15 dias ativos distintos',
    achievementRarity: 'Rara',
    achievementIcon: 'act_branch',
    palette: {
      primary: '#14B8A6',
      secondary: '#CCFBF1',
      accent: '#D4AF37',
      glow: '#14B8A644',
      innerTrack: '#0D2426',
    },
  },
  {
    level: 4,
    roman: 'IV',
    label: 'Atividade IV',
    minDays: 30,
    frameId: 'frame:activity:level_4',
    frameName: 'Vinha Junto às Águas',
    frameDescription:
      'Moldura dupla em esmeralda imperial e latão dourado com nervuras de oliveira contínuas pelos 30 dias ativos.',
    frameRarity: 'Rara',
    ornamentLevel: 4,
    achievementId: 'ach-activity-d30',
    achievementTitle: 'Trinta Dias de Constância',
    achievementDescription:
      'Some 30 dias diferentes de dedicação genuína às Escrituras, sem contar meras aberturas do aplicativo.',
    achievementCriteriaLabel: '30 dias ativos distintos',
    achievementRarity: 'Rara',
    achievementIcon: 'act_river_tree',
    palette: {
      primary: '#10B981',
      secondary: '#ECFDF5',
      accent: '#C89E3C',
      glow: '#10B9814C',
      innerTrack: '#0B231C',
    },
  },
  {
    level: 5,
    roman: 'V',
    label: 'Atividade V',
    minDays: 60,
    frameId: 'frame:activity:level_5',
    frameName: 'Coroa de Oliveira Viva',
    frameDescription:
      'Arquitetura botânica em ouro verdejante e halos entrelaçados celebrando 60 dias distintos de estudo perseverante.',
    frameRarity: 'Épica',
    ornamentLevel: 5,
    achievementId: 'ach-activity-d60',
    achievementTitle: 'Sessenta Dias Enraizado',
    achievementDescription:
      'Alcance 60 dias diferentes com atividade bíblica validada, firmando raízes profundas na Palavra.',
    achievementCriteriaLabel: '60 dias ativos distintos',
    achievementRarity: 'Épica',
    achievementIcon: 'act_olive_crown',
    palette: {
      primary: '#65B849',
      secondary: '#F2FCE2',
      accent: '#E2B852',
      glow: '#65B84955',
      innerTrack: '#122414',
    },
  },
  {
    level: 6,
    roman: 'VI',
    label: 'Atividade VI',
    minDays: 180,
    frameId: 'frame:activity:level_6',
    frameName: 'Solstício da Manhã',
    frameDescription:
      'Raios solares em ouro âmbar e folhas esmeraldas esculpidas para honrar 180 dias reais de caminhada ativa.',
    frameRarity: 'Lendária',
    ornamentLevel: 6,
    achievementId: 'ach-activity-d180',
    achievementTitle: 'Meio Ano de Luz Contínua',
    achievementDescription:
      'Complete 180 dias distintos com participação registrada na leitura, escola ou prática cristã.',
    achievementCriteriaLabel: '180 dias ativos distintos',
    achievementRarity: 'Lendária',
    achievementIcon: 'act_solar_bloom',
    palette: {
      primary: '#E6A93B',
      secondary: '#FFF4D2',
      accent: '#10B981',
      glow: '#E6A93B60',
      innerTrack: '#1F1B0E',
    },
  },
  {
    level: 7,
    roman: 'VII',
    label: 'Atividade VII',
    minDays: 365,
    frameId: 'frame:activity:level_7',
    frameName: 'Árvore da Vida · Ano Pleno',
    frameDescription:
      'Relíquia luminosa de 365 dias ativos: dupla auréola solar, ramagens douradas contínuas, gemas esmeraldas e esplendor radiante.',
    frameRarity: 'Mítica',
    ornamentLevel: 6,
    achievementId: 'ach-activity-d365',
    achievementTitle: 'Um Ano de Fiel Constância',
    achievementDescription:
      'Marco supremo de fidelidade diária acumulada: 365 dias distintos com estudo ativo comprovado no Tevok.',
    achievementCriteriaLabel: '365 dias ativos distintos',
    achievementRarity: 'Lendária',
    achievementIcon: 'act_eternal_sun',
    palette: {
      primary: '#F2CE6D',
      secondary: '#FFFDF0',
      accent: '#10B981',
      glow: '#F2CE6D78',
      innerTrack: '#15221B',
    },
  },
];

export const HISTORY_TIERS: readonly HistoryTierSpec[] = [
  {
    level: 1,
    roman: 'I',
    label: 'História I',
    thresholdType: 'days',
    thresholdValue: 3,
    milestoneShortLabel: '3 dias',
    frameId: 'frame:history:level_1',
    frameName: 'Alvorada do Registro',
    frameDescription:
      'Bisel discreto em pergaminho tostado e selo simples marcando seus 3 primeiros dias desde a criação da conta.',
    frameRarity: 'Comum',
    ornamentLevel: 1,
    achievementId: 'ach-history-d3',
    achievementTitle: 'Primeiras Páginas',
    achievementDescription:
      'Sua jornada registrada no Tevok completou 3 dias desde o nascimento da conta.',
    achievementCriteriaLabel: '3 dias de criação da conta',
    achievementRarity: 'Comum',
    achievementIcon: 'hist_scroll_seal',
    palette: {
      primary: '#A68B6B',
      secondary: '#EDE2D0',
      accent: '#7D6347',
      glow: '#A68B6B33',
      innerTrack: '#1D1814',
    },
  },
  {
    level: 2,
    roman: 'II',
    label: 'História II',
    thresholdType: 'days',
    thresholdValue: 7,
    milestoneShortLabel: '7 dias',
    frameId: 'frame:history:level_2',
    frameName: 'Fólio da Primeira Semana',
    frameDescription:
      'Aro clássico em bronze antigo com fecho de lacre marcando 7 dias de história no Tevok.',
    frameRarity: 'Comum',
    ornamentLevel: 2,
    achievementId: 'ach-history-d7',
    achievementTitle: 'Sete Dias de História',
    achievementDescription:
      'Sua conta alcançou 7 dias desde sua criação original registrada no banco de dados.',
    achievementCriteriaLabel: '7 dias de criação da conta',
    achievementRarity: 'Comum',
    achievementIcon: 'hist_quill_wax',
    palette: {
      primary: '#B5895A',
      secondary: '#F5E4CE',
      accent: '#8C6239',
      glow: '#B5895A3A',
      innerTrack: '#1F1812',
    },
  },
  {
    level: 3,
    roman: 'III',
    label: 'História III',
    thresholdType: 'days',
    thresholdValue: 15,
    milestoneShortLabel: '15 dias',
    frameId: 'frame:history:level_3',
    frameName: 'Estela da Quinzena',
    frameDescription:
      'Friso gravado em latão envelhecido com entalhes laterais clássicos para os 15 dias da sua conta.',
    frameRarity: 'Incomum',
    ornamentLevel: 2,
    achievementId: 'ach-history-d15',
    achievementTitle: 'Quinze Dias de Registro',
    achievementDescription:
      'Quinze dias completos desde a fundação histórica do seu perfil no Tevok.',
    achievementCriteriaLabel: '15 dias de criação da conta',
    achievementRarity: 'Comum',
    achievementIcon: 'hist_hourglass',
    palette: {
      primary: '#C2955B',
      secondary: '#F7EAD2',
      accent: '#996D34',
      glow: '#C2955B40',
      innerTrack: '#201911',
    },
  },
  {
    level: 4,
    roman: 'IV',
    label: 'História IV',
    thresholdType: 'days',
    thresholdValue: 30,
    milestoneShortLabel: '30 dias',
    frameId: 'frame:history:level_4',
    frameName: 'Medalhão do Primeiro Mês',
    frameDescription:
      'Estampa numismática em cobre nobre e marfim celebrando 30 dias de história preservada.',
    frameRarity: 'Rara',
    ornamentLevel: 3,
    achievementId: 'ach-history-d30',
    achievementTitle: 'Um Mês de Memória',
    achievementDescription:
      'Sua conta celebrou 30 dias corridos desde o registro inicial verificado.',
    achievementCriteriaLabel: '30 dias de criação da conta',
    achievementRarity: 'Rara',
    achievementIcon: 'hist_medallion',
    palette: {
      primary: '#C98A55',
      secondary: '#FCEAD6',
      accent: '#D4AF37',
      glow: '#C98A5546',
      innerTrack: '#231712',
    },
  },
  {
    level: 5,
    roman: 'V',
    label: 'História V',
    thresholdType: 'days',
    thresholdValue: 60,
    milestoneShortLabel: '60 dias',
    frameId: 'frame:history:level_5',
    frameName: 'Crônica Bimensal',
    frameDescription:
      'Pátina de bronze real e pedra angular heráldica celebrando 60 dias de jornada registrada.',
    frameRarity: 'Rara',
    ornamentLevel: 4,
    achievementId: 'ach-history-d60',
    achievementTitle: 'Dois Meses de Crônica',
    achievementDescription:
      'Sessenta dias desde a criação original do seu perfil na comunidade Tevok.',
    achievementCriteriaLabel: '60 dias de criação da conta',
    achievementRarity: 'Rara',
    achievementIcon: 'hist_keystone',
    palette: {
      primary: '#D19A4C',
      secondary: '#FDF0D5',
      accent: '#7C5A34',
      glow: '#D19A4C4C',
      innerTrack: '#211910',
    },
  },
  {
    level: 6,
    roman: 'VI',
    label: 'História VI',
    thresholdType: 'days',
    thresholdValue: 180,
    milestoneShortLabel: '180 dias',
    frameId: 'frame:history:level_6',
    frameName: 'Relógio Solar do Semestre',
    frameDescription:
      'Moldura de arquivo histórico com ponteiros cardeais gravados e rubi discreto pelos 180 dias de conta.',
    frameRarity: 'Épica',
    ornamentLevel: 4,
    achievementId: 'ach-history-d180',
    achievementTitle: 'Meio Ano de História',
    achievementDescription:
      'Meio ano completo (180 dias) desde o nascimento verificado da sua conta.',
    achievementCriteriaLabel: '180 dias de criação da conta',
    achievementRarity: 'Épica',
    achievementIcon: 'hist_sundial',
    palette: {
      primary: '#C89B47',
      secondary: '#FFF3D4',
      accent: '#A44A47',
      glow: '#C89B4752',
      innerTrack: '#1E1517',
    },
  },
  {
    level: 7,
    roman: 'VII',
    label: 'História VII',
    thresholdType: 'years',
    thresholdValue: 1,
    milestoneShortLabel: '1 ano',
    frameId: 'frame:history:level_7',
    frameName: 'Coluna do Primeiro Ano',
    frameDescription:
      'Marco inaugural anual em ouro antigo e carmesim de arquivo: celebra 1 ano exato de história no Tevok.',
    frameRarity: 'Épica',
    ornamentLevel: 5,
    achievementId: 'ach-history-y1',
    achievementTitle: 'Guardião de 1 Ano',
    achievementDescription:
      'Completou o 1º aniversário civil exato desde a data original de criação da conta.',
    achievementCriteriaLabel: '1 ano de criação da conta',
    achievementRarity: 'Épica',
    achievementIcon: 'hist_pillar_1',
    palette: {
      primary: '#D4A543',
      secondary: '#FFF4D8',
      accent: '#B54B4B',
      glow: '#D4A54358',
      innerTrack: '#221417',
    },
  },
  {
    level: 8,
    roman: 'VIII',
    label: 'História VIII',
    thresholdType: 'years',
    thresholdValue: 2,
    milestoneShortLabel: '2 anos',
    frameId: 'frame:history:level_8',
    frameName: 'Selo Duplo de Arquivo',
    frameDescription:
      'Dupla moldura heráldica com esmalte púrpura e brasões gêmeos honrando 2 anos completos de pertença.',
    frameRarity: 'Lendária',
    ornamentLevel: 5,
    achievementId: 'ach-history-y2',
    achievementTitle: 'Crônica de 2 Anos',
    achievementDescription:
      'Alcançou o 2º aniversário civil desde a fundação original do perfil no Tevok.',
    achievementCriteriaLabel: '2 anos de criação da conta',
    achievementRarity: 'Lendária',
    achievementIcon: 'hist_heraldic_2',
    palette: {
      primary: '#DBA848',
      secondary: '#FFF6DE',
      accent: '#8B5CF6',
      glow: '#DBA84862',
      innerTrack: '#1D162B',
    },
  },
  {
    level: 9,
    roman: 'IX',
    label: 'História IX',
    thresholdType: 'years',
    thresholdValue: 3,
    milestoneShortLabel: '3 anos',
    frameId: 'frame:history:level_9',
    frameName: 'Tríade Ancestral',
    frameDescription:
      'Arco tríplice imperial em ouro envelhecido, ônix e safira real celebrando 3 anos de história.',
    frameRarity: 'Lendária',
    ornamentLevel: 5,
    achievementId: 'ach-history-y3',
    achievementTitle: 'Fidelidade de 3 Anos',
    achievementDescription:
      'Celebrou 3 anos completos de existência desde o primeiro dia de sua conta no Tevok.',
    achievementCriteriaLabel: '3 anos de criação da conta',
    achievementRarity: 'Lendária',
    achievementIcon: 'hist_arch_3',
    palette: {
      primary: '#E0B24C',
      secondary: '#FFF7E0',
      accent: '#3B82F6',
      glow: '#E0B24C68',
      innerTrack: '#131B2E',
    },
  },
  {
    level: 10,
    roman: 'X',
    label: 'História X',
    thresholdType: 'years',
    thresholdValue: 4,
    milestoneShortLabel: '4 anos',
    frameId: 'frame:history:level_10',
    frameName: 'Rosa dos Ventos Antiga',
    frameDescription:
      'Quatro bastiões cardeais esculpidos em ouro filigranado e rubi imperial para honrar 4 anos de trajetória.',
    frameRarity: 'Lendária',
    ornamentLevel: 6,
    achievementId: 'ach-history-y4',
    achievementTitle: 'Marco de 4 Anos',
    achievementDescription:
      'Atingiu 4 anos civis completos de história preservada desde a criação da conta.',
    achievementCriteriaLabel: '4 anos de criação da conta',
    achievementRarity: 'Lendária',
    achievementIcon: 'hist_compass_4',
    palette: {
      primary: '#E5BA54',
      secondary: '#FFF9E8',
      accent: '#C94452',
      glow: '#E5BA546E',
      innerTrack: '#23131A',
    },
  },
  {
    level: 11,
    roman: 'XI',
    label: 'História XI',
    thresholdType: 'years',
    thresholdValue: 5,
    milestoneShortLabel: '5 anos',
    frameId: 'frame:history:level_11',
    frameName: 'Coroa do Quinquênio',
    frameDescription:
      'Relíquia real de cinco anos: coroa arquivística de cinco pontas, asas heráldicas e halo duplo estelar.',
    frameRarity: 'Mítica',
    ornamentLevel: 6,
    achievementId: 'ach-history-y5',
    achievementTitle: 'Pilar de 5 Anos',
    achievementDescription:
      'Cinco anos civis completos desde o nascimento original de sua conta no Tevok.',
    achievementCriteriaLabel: '5 anos de criação da conta',
    achievementRarity: 'Lendária',
    achievementIcon: 'hist_crown_5',
    palette: {
      primary: '#ECC460',
      secondary: '#FFFDF2',
      accent: '#9D4EDD',
      glow: '#ECC46078',
      innerTrack: '#1A132B',
    },
  },
  {
    level: 12,
    roman: 'XII',
    label: 'História XII',
    thresholdType: 'years',
    thresholdValue: 10,
    milestoneShortLabel: '10 anos',
    frameId: 'frame:history:level_12',
    frameName: 'Relíquia Secular · Década TEVOK',
    frameDescription:
      'Uma das mais raras relíquias de todo o Tevok: duodecágono imperial, esplendor celeste, asas duplas de arquivo e coroa da década para celebrar 10 anos de história.',
    frameRarity: 'Mítica',
    ornamentLevel: 6,
    achievementId: 'ach-history-y10',
    achievementTitle: 'Década Histórica do Tevok',
    achievementDescription:
      'Conquista extraordinária reservada a contas que completaram 10 anos civis desde sua criação original.',
    achievementCriteriaLabel: '10 anos de criação da conta',
    achievementRarity: 'Lendária',
    achievementIcon: 'hist_decade_relic',
    palette: {
      primary: '#F6D57A',
      secondary: '#FFFFFF',
      accent: '#D95B43',
      glow: '#F6D57A8C',
      innerTrack: '#1E1118',
    },
  },
];

export const ACTIVITY_ACHIEVEMENT_IDS: readonly string[] = ACTIVITY_TIERS.map(
  (t) => t.achievementId,
);

export const HISTORY_ACHIEVEMENT_IDS: readonly string[] = HISTORY_TIERS.map(
  (t) => t.achievementId,
);

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function isValidCivilYmd(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (year < 2000 || year > 2200 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Validates and normalizes an ISO string or `YYYY-MM-DD` date into a pure civil
 * calendar key (`YYYY-MM-DD`), returning null for malformed or impossible dates.
 */
export function normalizeCivilDateKey(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (!isValidCivilYmd(y, m, d)) return null;
  return `${match[1]}-${match[2]}-${match[3]}`;
}

function parseCivilYmd(dateKey: string): { year: number; month: number; day: number; utcMs: number } | null {
  const normalized = normalizeCivilDateKey(dateKey);
  if (!normalized) return null;
  const [yStr, mStr, dStr] = normalized.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  return {
    year,
    month,
    day,
    utcMs: Date.UTC(year, month - 1, day),
  };
}

/**
 * Extracts ONLY genuinely verified active study/reading/practice civil calendar days.
 *
 * Rules:
 * - Deduplicates multiple activities within the same calendar date into 1 active day.
 * - NEVER counts raw app opening (`onboardingComplete` or bare `lastActiveDate`).
 * - NEVER conflates consecutive streak (`streakDays`) with total active days.
 */
export function extractVerifiedActiveStudyDates(
  state: Pick<
    Partial<TeolearnState>,
    | 'activeStudyDates'
    | 'xpHistory'
    | 'attempts'
    | 'readingHistory'
    | 'dailyReadingDone'
    | 'proverbsCompletedDates'
    | 'dailyPsalmPrayedDates'
    | 'dailyActivityCounts'
    | 'dailyTaskHistory'
    | 'learningEvents'
    | 'christianFormationProgress'
    | 'christianFormationDiary'
    | 'quickStudyReconciliations'
  >,
  timeZone: string = getUserTimeZone(),
): string[] {
  const dates = new Set<string>();

  const addCivilOrInstant = (raw?: string | null) => {
    if (!raw || typeof raw !== 'string') return;
    const trimmed = raw.trim();
    // Exact YYYY-MM-DD civil key preserves exact day without timezone shift
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const norm = normalizeCivilDateKey(trimmed);
      if (norm) dates.add(norm);
      return;
    }
    // Full timestamp with time/zone -> convert to user's local calendar day
    if (trimmed.length > 10) {
      const dt = new Date(trimmed);
      if (!Number.isNaN(dt.getTime())) {
        const localKey = normalizeCivilDateKey(getLocalDateKey(dt, timeZone));
        if (localKey) dates.add(localKey);
        return;
      }
    }
    const fallback = normalizeCivilDateKey(trimmed);
    if (fallback) dates.add(fallback);
  };

  for (const d of state.activeStudyDates ?? []) {
    addCivilOrInstant(d);
  }
  for (const entry of state.xpHistory ?? []) {
    if (entry && typeof entry.xp === 'number' && entry.xp > 0) {
      addCivilOrInstant(entry.date);
    }
  }
  for (const attempt of state.attempts ?? []) {
    addCivilOrInstant(attempt?.timestamp);
  }
  for (const item of state.readingHistory ?? []) {
    addCivilOrInstant(item?.visitedAt);
  }
  for (const [dateStr, items] of Object.entries(state.dailyReadingDone ?? {})) {
    if (Array.isArray(items) && items.length > 0) {
      addCivilOrInstant(dateStr);
    }
  }
  for (const d of state.proverbsCompletedDates ?? []) {
    addCivilOrInstant(d);
  }
  for (const d of state.dailyPsalmPrayedDates ?? []) {
    addCivilOrInstant(d);
  }
  for (const [dateStr, bucket] of Object.entries(state.dailyActivityCounts ?? {})) {
    if (bucket && typeof bucket === 'object') {
      const total = Object.values(bucket).reduce(
        (acc, v) => acc + (typeof v === 'number' && v > 0 ? v : 0),
        0,
      );
      if (total > 0) addCivilOrInstant(dateStr);
    }
  }
  for (const entry of state.dailyTaskHistory ?? []) {
    if (entry && typeof entry.completedCount === 'number' && entry.completedCount > 0) {
      addCivilOrInstant(entry.date);
    }
  }
  for (const ev of state.learningEvents ?? []) {
    if (
      ev &&
      ev.origin !== 'sistema' &&
      ev.kind !== 'achievement_unlocked' &&
      ev.kind !== 'rank_up' &&
      ev.kind !== 'milestone'
    ) {
      addCivilOrInstant(ev.date);
    }
  }
  for (const ref of state.christianFormationProgress?.selfReflections ?? []) {
    addCivilOrInstant(ref?.date);
  }
  for (const diary of state.christianFormationDiary ?? []) {
    addCivilOrInstant(diary?.date);
  }
  for (const rec of state.quickStudyReconciliations ?? []) {
    if (rec && rec.studiesCredited > 0) {
      addCivilOrInstant(rec.reconciledAt);
    }
  }

  return Array.from(dates).sort();
}

export function countVerifiedActiveDays(
  state: Parameters<typeof extractVerifiedActiveStudyDates>[0],
  timeZone: string = getUserTimeZone(),
): number {
  return extractVerifiedActiveStudyDates(state, timeZone).length;
}

/**
 * Resolves the authentic civil creation date (`YYYY-MM-DD`) strictly from
 * immutable DB account creation metadata (`createdLocalDate` / `joinedAt`),
 * ignoring mutable display fields or user-supplied dates such as `birthDate`.
 */
export function resolveAuthenticAccountCreationDateKey(
  profile?: Pick<UserProfile, 'joinedAt' | 'createdLocalDate' | 'onboardingComplete'> | null,
  timeZone: string = getUserTimeZone(),
): string | null {
  if (!profile) return null;

  const fromLocal = normalizeCivilDateKey(profile.createdLocalDate);
  let fromJoined: string | null = null;

  if (typeof profile.joinedAt === 'string' && profile.joinedAt.trim()) {
    const raw = profile.joinedAt.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      fromJoined = normalizeCivilDateKey(raw);
    } else {
      const parsed = new Date(raw);
      if (!Number.isNaN(parsed.getTime())) {
        fromJoined = normalizeCivilDateKey(getLocalDateKey(parsed, timeZone));
      }
    }
  }

  return fromLocal ?? fromJoined ?? null;
}

export interface AccountAgeSnapshot {
  readonly creationDateKey: string | null;
  readonly todayDateKey: string;
  readonly elapsedDays: number;
  readonly elapsedYears: number;
}

/**
 * Computes exact elapsed civil days and exact calendar anniversary years
 * from persisted account creation metadata, properly accounting for leap years
 * and February 29 creations.
 */
export function computeAccountAgeSnapshot(
  profile?: Pick<UserProfile, 'joinedAt' | 'createdLocalDate' | 'onboardingComplete'> | null,
  now: Date | number = new Date(),
  timeZone: string = getUserTimeZone(),
): AccountAgeSnapshot {
  const nowDate = typeof now === 'number' ? new Date(now) : now;
  const todayDateKey = getLocalDateKey(nowDate, timeZone);
  const creationDateKey = resolveAuthenticAccountCreationDateKey(profile, timeZone);

  if (!creationDateKey) {
    return {
      creationDateKey: null,
      todayDateKey,
      elapsedDays: 0,
      elapsedYears: 0,
    };
  }

  const start = parseCivilYmd(creationDateKey);
  const end = parseCivilYmd(todayDateKey);
  if (!start || !end || end.utcMs <= start.utcMs) {
    return {
      creationDateKey,
      todayDateKey,
      elapsedDays: 0,
      elapsedYears: 0,
    };
  }

  const elapsedDays = Math.max(0, Math.floor((end.utcMs - start.utcMs) / 86_400_000));

  let elapsedYears = Math.max(0, end.year - start.year);
  // Adjust anniversary check for Feb 29 on non-leap years -> March 1 boundary
  const anniversaryMonth =
    start.month === 2 && start.day === 29 && !isLeapYear(end.year) ? 3 : start.month;
  const anniversaryDay =
    start.month === 2 && start.day === 29 && !isLeapYear(end.year) ? 1 : start.day;

  if (
    end.month < anniversaryMonth ||
    (end.month === anniversaryMonth && end.day < anniversaryDay)
  ) {
    elapsedYears = Math.max(0, elapsedYears - 1);
  }

  return {
    creationDateKey,
    todayDateKey,
    elapsedDays,
    elapsedYears,
  };
}

export function isHistoryTierReached(
  tier: HistoryTierSpec,
  snapshot: Pick<AccountAgeSnapshot, 'creationDateKey' | 'elapsedDays' | 'elapsedYears'>,
): boolean {
  if (!snapshot.creationDateKey) return false;
  if (tier.thresholdType === 'days') {
    return snapshot.elapsedDays >= tier.thresholdValue;
  }
  return snapshot.elapsedYears >= tier.thresholdValue;
}

export function getReachedActivityTiers(activeDaysCount: number): ActivityTierSpec[] {
  const safeDays = Math.max(0, Math.floor(Number.isFinite(activeDaysCount) ? activeDaysCount : 0));
  return ACTIVITY_TIERS.filter((t) => safeDays >= t.minDays);
}

export function getReachedHistoryTiers(
  snapshot: Pick<AccountAgeSnapshot, 'creationDateKey' | 'elapsedDays' | 'elapsedYears'>,
): HistoryTierSpec[] {
  return HISTORY_TIERS.filter((t) => isHistoryTierReached(t, snapshot));
}

export function hasUnlockedActivityTier(
  activeDaysCount: number,
  level: ActivityTierLevel,
): boolean {
  const tier = ACTIVITY_TIERS.find((t) => t.level === level);
  return tier ? activeDaysCount >= tier.minDays : false;
}

export function hasUnlockedHistoryTier(
  snapshot: Pick<AccountAgeSnapshot, 'creationDateKey' | 'elapsedDays' | 'elapsedYears'>,
  level: HistoryTierLevel,
): boolean {
  const tier = HISTORY_TIERS.find((t) => t.level === level);
  return tier ? isHistoryTierReached(tier, snapshot) : false;
}

export function formatHistoryProgressLabel(
  tier: HistoryTierSpec,
  snapshot: AccountAgeSnapshot,
): string {
  if (!snapshot.creationDateKey) {
    return 'Data de criação da conta ainda não registrada.';
  }
  if (isHistoryTierReached(tier, snapshot)) {
    return `Marco alcançado (${tier.milestoneShortLabel} de conta).`;
  }
  if (tier.thresholdType === 'days') {
    return `${snapshot.elapsedDays}/${tier.thresholdValue} dias desde a criação da conta.`;
  }
  const approxTargetDays = Math.round(tier.thresholdValue * 365.25);
  return `${snapshot.elapsedYears}/${tier.thresholdValue} ano(s) (${snapshot.elapsedDays}/${approxTargetDays} dias de conta).`;
}
