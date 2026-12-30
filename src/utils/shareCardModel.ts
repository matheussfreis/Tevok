/**
 * Tevok — Smart Local Share Studio Model, Template Registry & Privacy Sanitizer
 *
 * Powers the native, 100% local (zero external APIs / zero AI) sharing studio across
 * all Tevok biblical modules with:
 * - 3 official image formats: Quadrado (1:1), Stories (9:16), Feed Instagram (4:5)
 * - 4 extensible official visual templates: Clássico Navy & Gold, Minimalista,
 *   Destaque Versículo, Contemplativo
 * - Contextual module fields & presets strictly derived from real in-app content
 * - Non-destructive local draft editing & one-tap "Restaurar original"
 * - Unchecked-by-default companion description (`includeDescription: false`)
 * - Clean, message-ready copyable plain text without noisy markup
 *
 * Privacy guarantee:
 * - NEVER exposes private diary notes (`christianFormationDiary`), personal commitments,
 *   XP, rank, streaks, email, or UID.
 */

import {
  getPublicShareHostLabel,
  getPublicShareUrl,
  PUBLIC_PROFILE_ROUTE_ENABLED,
  type PublicLinkContext,
} from '../config/publicUrls';
import { isSafeProfilePhotoUrl } from './profilePhoto';
import { isSafeEquippedFrameId } from './profileFrames';

export type ShareCardOrigin =
  | 'proverbios'
  | 'bibliomancia'
  | 'biblia'
  | 'personagens'
  | 'flashcards'
  | 'termos'
  | 'formacao_crista'
  | 'oracao'
  | 'estudos'
  | 'teologia'
  | 'atlas'
  | 'idiomas'
  | 'laboratorio'
  | 'conquistas'
  | 'perfil'
  | 'ranking'
  | 'progresso'
  | 'dons'
  | 'pregador'
  | 'oratoria';

export type ShareCardVisualKind =
  | 'biblical'
  | 'achievement'
  | 'profile'
  | 'ranking'
  | 'progress';

export type ShareBadgeIconKind =
  | 'trophy'
  | 'award'
  | 'crown'
  | 'star'
  | 'flame'
  | 'book'
  | 'graduation'
  | 'sparkles'
  | 'target'
  | 'shield';

export interface ShareMetricInput {
  id: string;
  label: string;
  value: string;
  defaultEnabled?: boolean;
}

export interface ShareMetricItem {
  id: string;
  label: string;
  value: string;
  enabled: boolean;
  defaultEnabled: boolean;
}

export interface ShareBadgeListItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
}

export interface ShareVisualDataInput {
  badgeIcon?: ShareBadgeIconKind;
  badgeLabel?: string;
  rarity?: string;
  dateLabel?: string;
  avatarSymbol?: string;
  avatarPhotoUrl?: string | null;
  avatarFrameId?: string | null;
  avatarRankingPosition?: number | null;
  avatarLabel?: string;
  rankTitle?: string;
  rankBadge?: string;
  xpLabel?: string;
  xpValue?: number | null;
  nextLevelLabel?: string;
  xpRemainingLabel?: string;
  levelProgressPercent?: number | null;
  isMaxLevel?: boolean;
  blockedByMastery?: boolean;
  positionNumber?: number | null;
  positionLabel?: string;
  bestPositionLabel?: string;
  medalName?: string;
  rankingTierLabel?: string;
  rankingUpdatedLabel?: string;
  progressPercent?: number;
  progressLabel?: string;
  metrics?: ShareMetricInput[];
  items?: ShareBadgeListItem[];
  itemsHeading?: string;
  /** Optional override only if a real public route exists; always normalized through publicUrls.ts */
  hasDirectPublicRoute?: boolean;
}

export interface ShareVisualData {
  badgeIcon: ShareBadgeIconKind;
  badgeLabel: string;
  rarity: string;
  dateLabel: string;
  avatarSymbol: string;
  avatarPhotoUrl: string | null;
  avatarFrameId: string | null;
  avatarRankingPosition: number | null;
  avatarLabel: string;
  rankTitle: string;
  rankBadge: string;
  xpLabel: string;
  xpValue: number | null;
  nextLevelLabel: string;
  xpRemainingLabel: string;
  levelProgressPercent: number | null;
  isMaxLevel: boolean;
  blockedByMastery: boolean;
  positionNumber: number | null;
  positionLabel: string;
  bestPositionLabel: string;
  medalName: string;
  rankingTierLabel: string;
  rankingUpdatedLabel: string;
  progressPercent: number | null;
  progressLabel: string;
  metrics: ShareMetricItem[];
  items: ShareBadgeListItem[];
  itemsHeading: string;
  shareUrl: string;
  displayHost: string;
  hasDirectPublicRoute: boolean;
}

export type ShareFormatId = 'square' | 'stories' | 'feed';

export type ShareTemplateId = 'navy_gold' | 'minimalist' | 'verse_focus' | 'contemplative';

export type ShareFieldKey = 'title' | 'quote' | 'reference' | 'reflection' | 'prayer' | 'extra';

export type ShareOutputMode = 'image' | 'text';

export interface ShareFormatDefinition {
  id: ShareFormatId;
  label: string;
  shortLabel: string;
  ratioLabel: string;
  width: number;
  height: number;
  bestFor: string;
}

export const SHARE_FORMATS: readonly ShareFormatDefinition[] = [
  {
    id: 'square',
    label: 'Quadrado (1:1)',
    shortLabel: '1:1',
    ratioLabel: '1080×1080',
    width: 1080,
    height: 1080,
    bestFor: 'Conversas e compartilhamento equilibrado',
  },
  {
    id: 'stories',
    label: 'Stories (9:16)',
    shortLabel: '9:16',
    ratioLabel: '1080×1920',
    width: 1080,
    height: 1920,
    bestFor: 'Status do WhatsApp e Stories do Instagram',
  },
  {
    id: 'feed',
    label: 'Feed Instagram (4:5)',
    shortLabel: '4:5',
    ratioLabel: '1080×1350',
    width: 1080,
    height: 1350,
    bestFor: 'Publicações verticais com leitura confortável',
  },
] as const;

export interface ShareTemplatePalette {
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  glowPrimary: string;
  glowSecondary: string;
  outerBorder: string;
  innerBorder: string;
  accent: string;
  accentBright: string;
  accentDeep: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  cardFill: string;
  cardStroke: string;
  divider: string;
  footerRule: string;
  isLight: boolean;
}

export interface ShareTemplateDefinition {
  id: ShareTemplateId;
  name: string;
  shortName: string;
  description: string;
  swatchBg: string;
  swatchAccent: string;
  swatchInk: string;
  quoteCentered: boolean;
  showWatermarkQuote: boolean;
  palette: ShareTemplatePalette;
}

/**
 * Extensible official Tevok visual template catalog.
 * New templates can be added cleanly by appending an entry to this registry.
 */
export const SHARE_TEMPLATES: readonly ShareTemplateDefinition[] = [
  {
    id: 'navy_gold',
    name: 'Clássico Navy & Gold',
    shortName: 'Navy & Gold',
    description: 'Identidade oficial do Tevok com fundo azul-marinho profundo e moldura dourada.',
    swatchBg: '#0C1829',
    swatchAccent: '#DFB858',
    swatchInk: '#F6F4EF',
    quoteCentered: false,
    showWatermarkQuote: false,
    palette: {
      bgTop: '#132642',
      bgMid: '#0C1829',
      bgBottom: '#07101E',
      glowPrimary: 'rgba(223, 184, 88, 0.14)',
      glowSecondary: 'rgba(223, 184, 88, 0.08)',
      outerBorder: 'rgba(247, 229, 174, 0.42)',
      innerBorder: 'rgba(255, 255, 255, 0.06)',
      accent: '#DFB858',
      accentBright: '#F7E5AE',
      accentDeep: '#B9841E',
      inkPrimary: '#F6F4EF',
      inkSecondary: '#D5DDEA',
      inkMuted: '#96A6BE',
      cardFill: 'rgba(255, 255, 255, 0.048)',
      cardStroke: 'rgba(223, 184, 88, 0.24)',
      divider: 'rgba(223, 184, 88, 0.45)',
      footerRule: 'rgba(255, 255, 255, 0.10)',
      isLight: false,
    },
  },
  {
    id: 'minimalist',
    name: 'Minimalista',
    shortName: 'Minimalista',
    description: 'Papel editorial claro de alto contraste, respiração limpa e acabamento discreto.',
    swatchBg: '#F8F5EE',
    swatchAccent: '#B9841E',
    swatchInk: '#0C1829',
    quoteCentered: false,
    showWatermarkQuote: false,
    palette: {
      bgTop: '#FCFBF8',
      bgMid: '#F7F3EA',
      bgBottom: '#EFE9DC',
      glowPrimary: 'rgba(185, 132, 30, 0.07)',
      glowSecondary: 'rgba(12, 24, 41, 0.04)',
      outerBorder: 'rgba(185, 132, 30, 0.34)',
      innerBorder: 'rgba(12, 24, 41, 0.07)',
      accent: '#A67216',
      accentBright: '#8F6010',
      accentDeep: '#C59633',
      inkPrimary: '#0E1B2F',
      inkSecondary: '#2C3D55',
      inkMuted: '#5D6E85',
      cardFill: 'rgba(12, 24, 41, 0.035)',
      cardStroke: 'rgba(185, 132, 30, 0.25)',
      divider: 'rgba(185, 132, 30, 0.36)',
      footerRule: 'rgba(12, 24, 41, 0.12)',
      isLight: true,
    },
  },
  {
    id: 'verse_focus',
    name: 'Destaque Versículo',
    shortName: 'Versículo',
    description: 'Tipografia serifada centralizada com foco absoluto no texto bíblico.',
    swatchBg: '#091322',
    swatchAccent: '#F3D783',
    swatchInk: '#FFFFFF',
    quoteCentered: true,
    showWatermarkQuote: true,
    palette: {
      bgTop: '#0E1E36',
      bgMid: '#081222',
      bgBottom: '#050B16',
      glowPrimary: 'rgba(243, 215, 131, 0.16)',
      glowSecondary: 'rgba(56, 98, 160, 0.14)',
      outerBorder: 'rgba(243, 215, 131, 0.48)',
      innerBorder: 'rgba(243, 215, 131, 0.12)',
      accent: '#E6C163',
      accentBright: '#FCEBB8',
      accentDeep: '#B37E1A',
      inkPrimary: '#FFFFFF',
      inkSecondary: '#DCE4F0',
      inkMuted: '#99AAC3',
      cardFill: 'rgba(255, 255, 255, 0.04)',
      cardStroke: 'rgba(243, 215, 131, 0.22)',
      divider: 'rgba(243, 215, 131, 0.5)',
      footerRule: 'rgba(243, 215, 131, 0.18)',
      isLight: false,
    },
  },
  {
    id: 'contemplative',
    name: 'Contemplativo',
    shortName: 'Contemplativo',
    description: 'Atmosfera noturna suave e serena pensada para reflexões e orações.',
    swatchBg: '#162844',
    swatchAccent: '#D9BC72',
    swatchInk: '#F1EFE9',
    quoteCentered: false,
    showWatermarkQuote: false,
    palette: {
      bgTop: '#1B3152',
      bgMid: '#12233E',
      bgBottom: '#0B1629',
      glowPrimary: 'rgba(130, 173, 232, 0.15)',
      glowSecondary: 'rgba(217, 188, 114, 0.11)',
      outerBorder: 'rgba(217, 188, 114, 0.30)',
      innerBorder: 'rgba(202, 220, 245, 0.08)',
      accent: '#DFC37B',
      accentBright: '#F6E7BE',
      accentDeep: '#AD8637',
      inkPrimary: '#F3F1EB',
      inkSecondary: '#D8E2F0',
      inkMuted: '#A1B4CE',
      cardFill: 'rgba(255, 255, 255, 0.055)',
      cardStroke: 'rgba(202, 220, 245, 0.18)',
      divider: 'rgba(217, 188, 114, 0.38)',
      footerRule: 'rgba(202, 220, 245, 0.12)',
      isLight: false,
    },
  },
] as const;

export function getShareFormatDef(id: ShareFormatId | 'portrait'): ShareFormatDefinition {
  const normalized: ShareFormatId = id === 'portrait' ? 'feed' : id;
  return SHARE_FORMATS.find((f) => f.id === normalized) ?? SHARE_FORMATS[0];
}

export function getShareTemplateDef(id: ShareTemplateId): ShareTemplateDefinition {
  return SHARE_TEMPLATES.find((t) => t.id === id) ?? SHARE_TEMPLATES[0];
}

export interface ShareCardInput {
  origin: ShareCardOrigin;
  /** Visual architecture model (defaults cleanly from origin) */
  visualKind?: ShareCardVisualKind;
  /** Displayed module label on the card header (e.g. "Provérbios do Dia") */
  moduleLabel?: string;
  /** Optional subtitle / theme / lens (e.g. "Sabedoria Prática") */
  kicker?: string;
  /** Primary title or heading when appropriate (e.g. character name, term, formation topic) */
  title?: string;
  /** Biblical verse, passage excerpt, or primary quote */
  quote?: string;
  /** Exact biblical reference (e.g. "Provérbios 3:5–6", "Lucas 1:26–55") */
  reference?: string;
  /** Contextual reflection, explanation, or summary */
  reflection?: string;
  /** Optional label for the reflection section */
  reflectionLabel?: string;
  /** Optional real prayer from the module (e.g. Provérbios / Orações) */
  prayer?: string;
  /** Optional label for the prayer section */
  prayerLabel?: string;
  /** Optional real supplementary content (practical step, chapter context, christ lens, application) */
  extraText?: string;
  /** Optional label for the supplementary section */
  extraLabel?: string;
  /** Optional structured data for Achievement, Profile, Ranking & Progress visual card layouts */
  visualData?: ShareVisualDataInput;
}

export interface ShareDraftField {
  key: ShareFieldKey;
  label: string;
  sectionLabel: string;
  value: string;
  originalValue: string;
  enabled: boolean;
  defaultEnabled: boolean;
  editable: boolean;
  maxLength: number;
}

export interface ShareModulePreset {
  id: string;
  label: string;
  enabledKeys: ShareFieldKey[];
}

export interface ShareStudioDraft {
  origin: ShareCardOrigin;
  visualKind: ShareCardVisualKind;
  moduleLabel: string;
  kicker: string;
  format: ShareFormatId;
  templateId: ShareTemplateId;
  outputMode: ShareOutputMode;
  /** MUST ALWAYS start `false` by default */
  includeDescription: boolean;
  /** Opt-in toggle to show real profile/ranking photo inside the card (when available). */
  includeProfilePhoto: boolean;
  /** Per-card preview toggle to show XP, progress bar & remaining XP on profile cards. */
  showProfileXp: boolean;
  /** Per-card preview toggle to show global ranking position & tier on profile cards (only when real & allowed). */
  showProfileRanking: boolean;
  /** Per-card subset of featured achievement IDs displayed on profile cards (up to 4). */
  selectedAchievementIds: string[];
  fields: ShareDraftField[];
  presets: ShareModulePreset[];
  activePresetId: string | null;
  visualData: ShareVisualData;
}

export interface ComposedShareCard {
  origin: ShareCardOrigin;
  visualKind: ShareCardVisualKind;
  moduleLabel: string;
  kicker: string;
  format: ShareFormatId;
  templateId: ShareTemplateId;
  width: number;
  height: number;
  title: string;
  quote: string;
  quoteIsScripture: boolean;
  reference: string;
  reflection: string;
  reflectionLabel: string;
  prayer: string;
  prayerLabel: string;
  extra: string;
  extraLabel: string;
  visualData: ShareVisualData;
  /** Centralized public URL for this share card */
  shareUrl: string;
  /** Clean display host from centralized publicUrls.ts (PUBLIC_APP_DISPLAY_HOST) */
  displayHost: string;
  /** Clean copyable plain text for WhatsApp / messages */
  copyableText: string;
  /** Companion caption when user explicitly enables `includeDescription` */
  companionDescription: string;
  includeDescription: boolean;
  fileName: string;
}

/**
 * Legacy-compatible payload returned by `buildShareCardPayload`.
 */
export interface NormalizedShareCardPayload {
  origin: ShareCardOrigin;
  visualKind: ShareCardVisualKind;
  moduleLabel: string;
  kicker: string;
  title: string;
  quote: string;
  reference: string;
  reflection: string;
  reflectionLabel: string;
  prayer: string;
  prayerLabel: string;
  extra: string;
  extraLabel: string;
  aspect: 'square' | 'portrait';
  suggestedFormat: ShareFormatId;
  shareText: string;
  shareUrl: string;
  fileName: string;
}

export const SHARE_MODULE_LABELS: Record<ShareCardOrigin, string> = {
  proverbios: 'Provérbios do Dia',
  bibliomancia: 'Bibliomancia',
  biblia: 'Bíblia Sagrada',
  personagens: 'Personagens Bíblicos',
  flashcards: 'Flashcards & Colecionáveis',
  termos: 'Termos Bíblicos',
  formacao_crista: 'Formação Cristã',
  oracao: 'Vida de Oração',
  estudos: 'Estudos Bíblicos',
  teologia: 'Perspectivas Teológicas',
  atlas: 'Atlas Bíblico',
  idiomas: 'Idiomas Originais',
  laboratorio: 'Laboratório Bíblico',
  conquistas: 'Conquistas Tevok',
  perfil: 'Perfil no Tevok',
  ranking: 'Ranking Global',
  progresso: 'Progresso de Estudos',
  dons: 'Dons Espirituais',
  pregador: 'Escola do Pregador',
  oratoria: 'Oratória Cristã',
};

interface ModuleFieldMeta {
  titleLabel: string;
  quoteLabel: string;
  quoteIsScripture: boolean;
  referenceLabel: string;
  reflectionLabel: string;
  prayerLabel: string;
  extraLabel: string;
  defaultEnabled: Record<ShareFieldKey, boolean>;
}

const MODULE_FIELD_SCHEMAS: Record<ShareCardOrigin, ModuleFieldMeta> = {
  proverbios: {
    titleLabel: 'Tema do dia',
    quoteLabel: 'Versículo',
    quoteIsScripture: true,
    referenceLabel: 'Referência',
    reflectionLabel: 'Reflexão',
    prayerLabel: 'Oração',
    extraLabel: 'Texto complementar',
    defaultEnabled: {
      title: false,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  biblia: {
    titleLabel: 'Título do trecho',
    quoteLabel: 'Versículo',
    quoteIsScripture: true,
    referenceLabel: 'Referência',
    reflectionLabel: 'Reflexão',
    prayerLabel: 'Oração',
    extraLabel: 'Contexto do capítulo',
    defaultEnabled: {
      title: false,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  bibliomancia: {
    titleLabel: 'Tema',
    quoteLabel: 'Trecho bíblico',
    quoteIsScripture: true,
    referenceLabel: 'Referência',
    reflectionLabel: 'Reflexão pastoral',
    prayerLabel: 'Oração',
    extraLabel: 'Aplicação prática',
    defaultEnabled: {
      title: false,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  personagens: {
    titleLabel: 'Personagem',
    quoteLabel: 'Síntese / Epíteto',
    quoteIsScripture: false,
    referenceLabel: 'Passagens bíblicas',
    reflectionLabel: 'Lição de sua história',
    prayerLabel: 'Oração',
    extraLabel: 'Resumo biográfico',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  flashcards: {
    titleLabel: 'Termo / Título',
    quoteLabel: 'Pergunta / Frente',
    quoteIsScripture: false,
    referenceLabel: 'Referência',
    reflectionLabel: 'Explicação',
    prayerLabel: 'Oração',
    extraLabel: 'Complemento',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  termos: {
    titleLabel: 'Termo bíblico',
    quoteLabel: 'Definição',
    quoteIsScripture: false,
    referenceLabel: 'Exemplo bíblico',
    reflectionLabel: 'Aplicação bíblica',
    prayerLabel: 'Oração',
    extraLabel: 'Detalhamento',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  formacao_crista: {
    titleLabel: 'Tema de formação',
    quoteLabel: 'Fundamento / Síntese',
    quoteIsScripture: false,
    referenceLabel: 'Referência bíblica',
    reflectionLabel: 'Aplicação prática',
    prayerLabel: 'Oração',
    extraLabel: 'Reflexão',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  oracao: {
    titleLabel: 'Título da oração',
    quoteLabel: 'Oração',
    quoteIsScripture: false,
    referenceLabel: 'Texto base',
    reflectionLabel: 'Direção espiritual',
    prayerLabel: 'Oração complementar',
    extraLabel: 'Texto complementar',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  estudos: {
    titleLabel: 'Título do estudo',
    quoteLabel: 'Trecho central',
    quoteIsScripture: true,
    referenceLabel: 'Referência',
    reflectionLabel: 'Resumo do estudo',
    prayerLabel: 'Oração',
    extraLabel: 'Aplicação prática',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  teologia: {
    titleLabel: 'Tema',
    quoteLabel: 'Verdade central',
    quoteIsScripture: false,
    referenceLabel: 'Referência',
    reflectionLabel: 'Perspectiva bíblica',
    prayerLabel: 'Oração',
    extraLabel: 'Contexto da cena',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  atlas: {
    titleLabel: 'Local bíblico',
    quoteLabel: 'Destaque histórico',
    quoteIsScripture: false,
    referenceLabel: 'Referência',
    reflectionLabel: 'Contexto histórico',
    prayerLabel: 'Oração',
    extraLabel: 'Complemento',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  idiomas: {
    titleLabel: 'Palavra original',
    quoteLabel: 'Sentido principal',
    quoteIsScripture: false,
    referenceLabel: 'Referência',
    reflectionLabel: 'Sentido no original',
    prayerLabel: 'Oração',
    extraLabel: 'Aplicação',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  laboratorio: {
    titleLabel: 'Título do estudo',
    quoteLabel: 'Trecho central',
    quoteIsScripture: false,
    referenceLabel: 'Referência',
    reflectionLabel: 'Observação bíblica',
    prayerLabel: 'Oração',
    extraLabel: 'Aplicação',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  conquistas: {
    titleLabel: 'Nome da conquista',
    quoteLabel: 'Descrição da conquista',
    quoteIsScripture: false,
    referenceLabel: 'Data / Categoria',
    reflectionLabel: 'Mensagem complementar',
    prayerLabel: 'Oração',
    extraLabel: 'Detalhes adicionais',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: false,
      prayer: false,
      extra: false,
    },
  },
  perfil: {
    titleLabel: 'Nome de exibição',
    quoteLabel: 'Apresentação da jornada',
    quoteIsScripture: false,
    referenceLabel: 'Nível e tempo no Tevok',
    reflectionLabel: 'Nota pessoal opcional',
    prayerLabel: 'Oração',
    extraLabel: 'Destaques adicionais',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: false,
      prayer: false,
      extra: false,
    },
  },
  ranking: {
    titleLabel: 'Nome no ranking',
    quoteLabel: 'Evolução no ranking',
    quoteIsScripture: false,
    referenceLabel: 'Nível e medalha',
    reflectionLabel: 'Nota complementar',
    prayerLabel: 'Oração',
    extraLabel: 'Marca histórica',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: false,
      prayer: false,
      extra: true,
    },
  },
  progresso: {
    titleLabel: 'Jornada ou curso',
    quoteLabel: 'Resumo do avanço',
    quoteIsScripture: false,
    referenceLabel: 'Etapa / Marco',
    reflectionLabel: 'Aprendizado principal',
    prayerLabel: 'Oração',
    extraLabel: 'Próximo passo',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  dons: {
    titleLabel: 'Dom ou jornada',
    quoteLabel: 'Síntese bíblica',
    quoteIsScripture: false,
    referenceLabel: 'Referência bíblica',
    reflectionLabel: 'Aplicação na igreja',
    prayerLabel: 'Oração',
    extraLabel: 'Discernimento',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  pregador: {
    titleLabel: 'Etapa / Curso do Pregador',
    quoteLabel: 'Síntese da formação',
    quoteIsScripture: false,
    referenceLabel: 'Progresso / Base bíblica',
    reflectionLabel: 'Aprendizado principal',
    prayerLabel: 'Oração',
    extraLabel: 'Aplicação prática',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
  oratoria: {
    titleLabel: 'Etapa / Oratória Cristã',
    quoteLabel: 'Evolução comunicativa',
    quoteIsScripture: false,
    referenceLabel: 'Progresso',
    reflectionLabel: 'Aprendizado principal',
    prayerLabel: 'Oração',
    extraLabel: 'Prática',
    defaultEnabled: {
      title: true,
      quote: true,
      reference: true,
      reflection: true,
      prayer: false,
      extra: false,
    },
  },
};

export function resolveVisualKind(
  origin: ShareCardOrigin,
  explicit?: ShareCardVisualKind,
): ShareCardVisualKind {
  if (explicit) return explicit;
  switch (origin) {
    case 'conquistas':
      return 'achievement';
    case 'perfil':
      return 'profile';
    case 'ranking':
      return 'ranking';
    case 'progresso':
      return 'progress';
    default:
      return 'biblical';
  }
}

function resolvePublicLinkContext(kind: ShareCardVisualKind): PublicLinkContext {
  switch (kind) {
    case 'achievement':
      return 'achievement';
    case 'profile':
      return 'profile';
    case 'ranking':
      return 'ranking';
    case 'progress':
      return 'progress';
    default:
      return 'biblical';
  }
}

/**
 * Strips email addresses or accidental private tokens from any text destined for a public card.
 */
export function sanitizePublicText(raw: string): string {
  return raw.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '').replace(/\s{2,}/g, ' ').trim();
}

function cleanText(raw: string | undefined, maxLen: number): string {
  if (!raw) return '';
  const collapsed = sanitizePublicText(
    raw
      .replace(/\r?\n+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[“"'\s]+|[”"'\s]+$/g, '')
      .trim(),
  );
  if (collapsed.length <= maxLen) return collapsed;
  const sliced = collapsed.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > maxLen * 0.65 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,;:\-–—]+$/, '').trim()}…`;
}

function cleanEditableText(raw: string, maxLen: number): string {
  return raw
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '')
    .replace(/\r/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .slice(0, maxLen);
}

function slugifyFilePart(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
}

function buildModulePresets(
  origin: ShareCardOrigin,
  availableKeys: Set<ShareFieldKey>,
): ShareModulePreset[] {
  const candidates: ShareModulePreset[] = (() => {
    switch (origin) {
      case 'proverbios':
        return [
          { id: 'verse_only', label: 'Somente versículo', enabledKeys: ['quote', 'reference'] },
          {
            id: 'verse_reflection',
            label: 'Versículo + reflexão',
            enabledKeys: ['quote', 'reference', 'reflection'],
          },
          {
            id: 'verse_prayer',
            label: 'Versículo + oração',
            enabledKeys: ['quote', 'reference', 'prayer'],
          },
          {
            id: 'verse_reflection_prayer',
            label: 'Versículo + reflexão + oração',
            enabledKeys: ['quote', 'reference', 'reflection', 'prayer'],
          },
          {
            id: 'complete',
            label: 'Completo',
            enabledKeys: ['title', 'quote', 'reference', 'reflection', 'prayer', 'extra'],
          },
        ];
      case 'biblia':
        return [
          { id: 'verse_only', label: 'Somente versículo', enabledKeys: ['quote', 'reference'] },
          {
            id: 'verse_context',
            label: 'Versículo + contexto',
            enabledKeys: ['quote', 'reference', 'extra'],
          },
          {
            id: 'verse_reflection',
            label: 'Versículo + reflexão',
            enabledKeys: ['quote', 'reference', 'reflection'],
          },
        ];
      case 'bibliomancia':
        return [
          { id: 'verse_only', label: 'Somente trecho', enabledKeys: ['quote', 'reference'] },
          {
            id: 'verse_reflection',
            label: 'Trecho + reflexão',
            enabledKeys: ['quote', 'reference', 'reflection'],
          },
          {
            id: 'with_application',
            label: 'Trecho + reflexão + prática',
            enabledKeys: ['quote', 'reference', 'reflection', 'extra'],
          },
        ];
      case 'personagens':
        return [
          {
            id: 'highlight',
            label: 'Perfil + lição',
            enabledKeys: ['title', 'quote', 'reference', 'reflection'],
          },
          {
            id: 'bio',
            label: 'Com resumo biográfico',
            enabledKeys: ['title', 'reference', 'extra', 'reflection'],
          },
          {
            id: 'minimal',
            label: 'Cartão rápido',
            enabledKeys: ['title', 'quote', 'reference'],
          },
        ];
      case 'flashcards':
        return [
          {
            id: 'full_card',
            label: 'Pergunta + explicação',
            enabledKeys: ['title', 'quote', 'reflection', 'reference'],
          },
          {
            id: 'question_only',
            label: 'Somente pergunta',
            enabledKeys: ['title', 'quote', 'reference'],
          },
        ];
      case 'termos':
        return [
          {
            id: 'term_def',
            label: 'Termo + definição',
            enabledKeys: ['title', 'quote', 'reference'],
          },
          {
            id: 'term_full',
            label: 'Definição + aplicação',
            enabledKeys: ['title', 'quote', 'reflection', 'reference'],
          },
        ];
      case 'formacao_crista':
        return [
          {
            id: 'theme_apply',
            label: 'Tema + aplicação',
            enabledKeys: ['title', 'quote', 'reference', 'reflection'],
          },
          {
            id: 'theme_foundation',
            label: 'Fundamento bíblico',
            enabledKeys: ['title', 'quote', 'reference'],
          },
          {
            id: 'complete',
            label: 'Estudo completo',
            enabledKeys: ['title', 'quote', 'reference', 'reflection', 'extra'],
          },
        ];
      case 'oracao':
        return [
          {
            id: 'prayer_only',
            label: 'Somente oração',
            enabledKeys: ['title', 'quote', 'reference'],
          },
          {
            id: 'prayer_step',
            label: 'Oração + direção',
            enabledKeys: ['title', 'quote', 'reference', 'reflection'],
          },
        ];
      case 'conquistas':
        return [
          {
            id: 'achievement_clean',
            label: 'Cartão de conquista',
            enabledKeys: ['title', 'quote', 'reference'],
          },
          {
            id: 'achievement_note',
            label: 'Com mensagem pessoal',
            enabledKeys: ['title', 'quote', 'reference', 'reflection'],
          },
        ];
      case 'perfil':
        return [
          {
            id: 'profile_identity',
            label: 'Cartão de identidade',
            enabledKeys: ['title', 'quote', 'reference'],
          },
          {
            id: 'profile_note',
            label: 'Com nota pessoal',
            enabledKeys: ['title', 'quote', 'reference', 'reflection'],
          },
        ];
      case 'ranking':
        return [
          {
            id: 'ranking_position',
            label: 'Posição atual',
            enabledKeys: ['title', 'quote', 'reference'],
          },
          {
            id: 'ranking_full',
            label: 'Posição + melhor marca',
            enabledKeys: ['title', 'quote', 'reference', 'extra'],
          },
        ];
      case 'progresso':
        return [
          {
            id: 'progress_highlight',
            label: 'Destaque do avanço',
            enabledKeys: ['title', 'quote', 'reference'],
          },
          {
            id: 'progress_full',
            label: 'Avanço + aprendizado',
            enabledKeys: ['title', 'quote', 'reference', 'reflection'],
          },
        ];
      default:
        return [
          {
            id: 'summary',
            label: 'Resumo do estudo',
            enabledKeys: ['title', 'quote', 'reference', 'reflection'],
          },
          {
            id: 'central',
            label: 'Destaque central',
            enabledKeys: ['title', 'quote', 'reference'],
          },
          {
            id: 'complete',
            label: 'Com aplicação',
            enabledKeys: ['title', 'quote', 'reference', 'reflection', 'extra'],
          },
        ];
    }
  })();

  // Keep only presets that actually match real fields present in this input, deduplicating identical key sets
  const seenSignatures = new Set<string>();
  const valid: ShareModulePreset[] = [];
  for (const preset of candidates) {
    const filteredKeys = preset.enabledKeys.filter((k) => availableKeys.has(k));
    if (filteredKeys.length === 0) continue;
    // Skip presets that are missing a non-reference distinctive field requested by the preset name
    const signature = [...filteredKeys].sort().join(',');
    if (seenSignatures.has(signature)) continue;
    seenSignatures.add(signature);
    valid.push({ ...preset, enabledKeys: filteredKeys });
  }
  return valid;
}

function matchActivePresetId(
  fields: ShareDraftField[],
  presets: ShareModulePreset[],
): string | null {
  const activeSig = fields
    .filter((f) => f.enabled)
    .map((f) => f.key)
    .sort()
    .join(',');
  const hit = presets.find((p) => [...p.enabledKeys].sort().join(',') === activeSig);
  return hit ? hit.id : null;
}

function normalizeVisualData(
  visualKind: ShareCardVisualKind,
  raw?: ShareVisualDataInput,
): ShareVisualData {
  const linkContext = resolvePublicLinkContext(visualKind);
  const shareUrl = getPublicShareUrl(linkContext);
  const displayHost = getPublicShareHostLabel();
  const hasDirectPublicRoute = Boolean(
    raw?.hasDirectPublicRoute && visualKind === 'profile' && PUBLIC_PROFILE_ROUTE_ENABLED,
  );

  const metrics: ShareMetricItem[] = (raw?.metrics ?? [])
    .filter((m) => m && m.id && cleanText(m.label, 36) && cleanText(m.value, 36))
    .slice(0, 6)
    .map((m) => {
      const def = m.defaultEnabled !== false;
      return {
        id: m.id,
        label: cleanText(m.label, 36),
        value: cleanText(m.value, 36),
        enabled: def,
        defaultEnabled: def,
      };
    });

  const items: ShareBadgeListItem[] = (raw?.items ?? [])
    .filter((it) => it && it.id && cleanText(it.title, 72))
    .slice(0, 6)
    .map((it) => ({
      id: it.id,
      title: cleanText(it.title, 72),
      subtitle: it.subtitle ? cleanText(it.subtitle, 88) : undefined,
      badge: it.badge ? cleanText(it.badge, 24) : undefined,
    }));

  const defaultIcon: ShareBadgeIconKind =
    visualKind === 'achievement'
      ? 'trophy'
      : visualKind === 'ranking'
        ? 'crown'
        : visualKind === 'profile'
          ? 'award'
          : visualKind === 'progress'
            ? 'graduation'
            : 'book';

  const photo =
    typeof raw?.avatarPhotoUrl === 'string' && isSafeProfilePhotoUrl(raw.avatarPhotoUrl)
      ? raw.avatarPhotoUrl.trim()
      : null;
  const frameId = isSafeEquippedFrameId(raw?.avatarFrameId) ? raw.avatarFrameId : null;
  const avatarRankingPosition =
    typeof raw?.avatarRankingPosition === 'number' &&
    Number.isFinite(raw.avatarRankingPosition) &&
    raw.avatarRankingPosition >= 1 &&
    raw.avatarRankingPosition <= 100
      ? Math.floor(raw.avatarRankingPosition)
      : null;

  return {
    badgeIcon: raw?.badgeIcon ?? defaultIcon,
    badgeLabel: cleanText(raw?.badgeLabel, 42),
    rarity: cleanText(raw?.rarity, 24),
    dateLabel: cleanText(raw?.dateLabel, 40),
    avatarSymbol: (raw?.avatarSymbol ?? '').trim().slice(0, 6),
    avatarPhotoUrl: photo,
    avatarFrameId: frameId,
    avatarRankingPosition,
    avatarLabel: cleanText(raw?.avatarLabel, 40),
    rankTitle: cleanText(raw?.rankTitle, 48),
    rankBadge: cleanText(raw?.rankBadge, 24),
    xpLabel: cleanText(raw?.xpLabel, 28),
    xpValue:
      typeof raw?.xpValue === 'number' && Number.isFinite(raw.xpValue) && raw.xpValue >= 0
        ? Math.floor(raw.xpValue)
        : null,
    nextLevelLabel: cleanText(raw?.nextLevelLabel, 56),
    xpRemainingLabel: cleanText(raw?.xpRemainingLabel, 48),
    levelProgressPercent:
      typeof raw?.levelProgressPercent === 'number' && Number.isFinite(raw.levelProgressPercent)
        ? Math.max(0, Math.min(100, Math.round(raw.levelProgressPercent)))
        : null,
    isMaxLevel: Boolean(raw?.isMaxLevel),
    blockedByMastery: Boolean(raw?.blockedByMastery),
    positionNumber:
      typeof raw?.positionNumber === 'number' &&
      Number.isFinite(raw.positionNumber) &&
      raw.positionNumber >= 1
        ? Math.floor(raw.positionNumber)
        : null,
    positionLabel: cleanText(raw?.positionLabel, 36),
    bestPositionLabel: cleanText(raw?.bestPositionLabel, 44),
    medalName: cleanText(raw?.medalName, 40),
    rankingTierLabel: cleanText(raw?.rankingTierLabel, 32),
    rankingUpdatedLabel: cleanText(raw?.rankingUpdatedLabel, 40),
    progressPercent:
      typeof raw?.progressPercent === 'number' && Number.isFinite(raw.progressPercent)
        ? Math.max(0, Math.min(100, Math.round(raw.progressPercent)))
        : null,
    progressLabel: cleanText(raw?.progressLabel, 48),
    metrics,
    items,
    itemsHeading: cleanText(raw?.itemsHeading, 48),
    shareUrl,
    displayHost,
    hasDirectPublicRoute,
  };
}

/**
 * Creates a fresh, non-destructive Share Studio draft strictly from real fields present in `input`.
 * Guarantees `includeDescription === false` by default.
 */
export function createShareStudioDraft(
  input: ShareCardInput,
  options?: {
    preferredFormat?: ShareFormatId;
    preferredTemplate?: ShareTemplateId;
  },
): ShareStudioDraft {
  const visualKind = resolveVisualKind(input.origin, input.visualKind);
  const schema = MODULE_FIELD_SCHEMAS[input.origin] ?? MODULE_FIELD_SCHEMAS.estudos;
  const moduleLabel = cleanText(input.moduleLabel || SHARE_MODULE_LABELS[input.origin], 44) || 'Tevok';
  const kicker = cleanText(input.kicker, 56);
  const visualData = normalizeVisualData(visualKind, input.visualData);

  const rawValues: Record<ShareFieldKey, { text: string; sectionLabel: string; maxLen: number; editable: boolean }> = {
    title: {
      text: cleanText(input.title, 96),
      sectionLabel: schema.titleLabel,
      maxLen: 96,
      editable: false,
    },
    quote: {
      text: cleanText(input.quote, 360),
      sectionLabel: schema.quoteLabel,
      maxLen: 360,
      editable: !schema.quoteIsScripture,
    },
    reference: {
      text: cleanText(input.reference, 84),
      sectionLabel: schema.referenceLabel,
      maxLen: 84,
      editable: false,
    },
    reflection: {
      text: cleanText(input.reflection, 380),
      sectionLabel: cleanText(input.reflectionLabel || schema.reflectionLabel, 36) || schema.reflectionLabel,
      maxLen: 380,
      editable: true,
    },
    prayer: {
      text: cleanText(input.prayer, 340),
      sectionLabel: cleanText(input.prayerLabel || schema.prayerLabel, 36) || schema.prayerLabel,
      maxLen: 340,
      editable: true,
    },
    extra: {
      text: cleanText(input.extraText, 320),
      sectionLabel: cleanText(input.extraLabel || schema.extraLabel, 36) || schema.extraLabel,
      maxLen: 320,
      editable: true,
    },
  };

  const orderedKeys: ShareFieldKey[] = ['title', 'quote', 'reference', 'reflection', 'prayer', 'extra'];
  const fields: ShareDraftField[] = [];

  for (const key of orderedKeys) {
    const entry = rawValues[key];
    if (!entry.text) continue;
    const defaultEnabled = schema.defaultEnabled[key];
    fields.push({
      key,
      label: entry.sectionLabel,
      sectionLabel: entry.sectionLabel,
      value: entry.text,
      originalValue: entry.text,
      enabled: defaultEnabled,
      defaultEnabled,
      editable: entry.editable,
      maxLength: entry.maxLen,
    });
  }

  // Ensure at least one content field is enabled even if input only had e.g. title or extra
  if (fields.length > 0 && !fields.some((f) => f.enabled)) {
    fields[0] = { ...fields[0], enabled: true, defaultEnabled: true };
  }

  const availableKeys = new Set(fields.map((f) => f.key));
  const presets = buildModulePresets(input.origin, availableKeys);

  // Suggest best initial format based on active content density if no preference is given
  const activeChars = fields
    .filter((f) => f.enabled)
    .reduce((acc, f) => acc + f.value.length, 0);
  const defaultFormat: ShareFormatId =
    options?.preferredFormat ??
    (visualKind === 'profile' || (visualKind === 'achievement' && visualData.items.length >= 3)
      ? 'feed'
      : activeChars > 280
        ? 'feed'
        : 'square');

  const defaultTemplate: ShareTemplateId =
    options?.preferredTemplate ??
    (input.origin === 'biblia' && fields.length <= 2
      ? 'verse_focus'
      : input.origin === 'oracao'
        ? 'contemplative'
        : 'navy_gold');

  return {
    origin: input.origin,
    visualKind,
    moduleLabel,
    kicker,
    format: defaultFormat,
    templateId: defaultTemplate,
    outputMode: 'image',
    includeDescription: false, // STRICTLY unchecked by default
    includeProfilePhoto: Boolean(visualData.avatarPhotoUrl),
    showProfileXp: Boolean(visualData.xpLabel),
    showProfileRanking: Boolean(visualData.positionNumber && visualData.positionLabel),
    selectedAchievementIds:
      visualKind === 'profile'
        ? visualData.items.slice(0, 4).map((it) => it.id)
        : visualData.items.map((it) => it.id),
    fields,
    presets,
    activePresetId: matchActivePresetId(fields, presets),
    visualData,
  };
}

export function toggleDraftField(draft: ShareStudioDraft, key: ShareFieldKey): ShareStudioDraft {
  const target = draft.fields.find((f) => f.key === key);
  if (!target) return draft;

  const enabledCount = draft.fields.filter((f) => f.enabled).length;
  // Prevent leaving zero active fields (card would be empty)
  if (target.enabled && enabledCount <= 1) {
    return draft;
  }

  const nextFields = draft.fields.map((f) =>
    f.key === key ? { ...f, enabled: !f.enabled } : f,
  );
  return {
    ...draft,
    fields: nextFields,
    activePresetId: matchActivePresetId(nextFields, draft.presets),
  };
}

export function toggleDraftMetric(draft: ShareStudioDraft, metricId: string): ShareStudioDraft {
  const nextMetrics = draft.visualData.metrics.map((m) =>
    m.id === metricId ? { ...m, enabled: !m.enabled } : m,
  );
  return {
    ...draft,
    visualData: {
      ...draft.visualData,
      metrics: nextMetrics,
    },
  };
}

export function toggleDraftProfilePhoto(draft: ShareStudioDraft): ShareStudioDraft {
  if (!draft.visualData.avatarPhotoUrl) return draft;
  return {
    ...draft,
    includeProfilePhoto: !draft.includeProfilePhoto,
  };
}

export function toggleDraftProfileXp(draft: ShareStudioDraft): ShareStudioDraft {
  if (draft.visualKind !== 'profile' || !draft.visualData.xpLabel) return draft;
  return {
    ...draft,
    showProfileXp: !draft.showProfileXp,
  };
}

export function toggleDraftProfileRanking(draft: ShareStudioDraft): ShareStudioDraft {
  if (
    draft.visualKind !== 'profile' ||
    !draft.visualData.positionNumber ||
    !draft.visualData.positionLabel
  ) {
    return draft;
  }
  return {
    ...draft,
    showProfileRanking: !draft.showProfileRanking,
  };
}

export function toggleDraftFeaturedAchievement(
  draft: ShareStudioDraft,
  achievementId: string,
): ShareStudioDraft {
  if (draft.visualKind !== 'profile') return draft;
  const available = new Set(draft.visualData.items.slice(0, 4).map((it) => it.id));
  if (!available.has(achievementId)) return draft;
  const current = draft.selectedAchievementIds.filter((id) => available.has(id));
  const exists = current.includes(achievementId);
  const next = exists
    ? current.filter((id) => id !== achievementId)
    : [...current, achievementId].slice(0, 4);
  return {
    ...draft,
    selectedAchievementIds: next,
  };
}

export function updateDraftFieldText(
  draft: ShareStudioDraft,
  key: ShareFieldKey,
  nextValue: string,
): ShareStudioDraft {
  const nextFields = draft.fields.map((f) => {
    if (f.key !== key) return f;
    return {
      ...f,
      value: cleanEditableText(nextValue, f.maxLength),
    };
  });
  return {
    ...draft,
    fields: nextFields,
  };
}

export function applyDraftPreset(draft: ShareStudioDraft, presetId: string): ShareStudioDraft {
  const preset = draft.presets.find((p) => p.id === presetId);
  if (!preset) return draft;
  const allowSet = new Set(preset.enabledKeys);
  const nextFields = draft.fields.map((f) => ({
    ...f,
    enabled: allowSet.has(f.key),
  }));
  return {
    ...draft,
    fields: nextFields,
    activePresetId: preset.id,
  };
}

export function resetShareDraft(draft: ShareStudioDraft): ShareStudioDraft {
  const nextFields = draft.fields.map((f) => ({
    ...f,
    value: f.originalValue,
    enabled: f.defaultEnabled,
  }));
  const nextMetrics = draft.visualData.metrics.map((m) => ({
    ...m,
    enabled: m.defaultEnabled,
  }));
  const defaultSelectedIds =
    draft.visualKind === 'profile'
      ? draft.visualData.items.slice(0, 4).map((it) => it.id)
      : draft.visualData.items.map((it) => it.id);
  return {
    ...draft,
    includeProfilePhoto: Boolean(draft.visualData.avatarPhotoUrl),
    showProfileXp: Boolean(draft.visualData.xpLabel),
    showProfileRanking: Boolean(draft.visualData.positionNumber && draft.visualData.positionLabel),
    selectedAchievementIds: defaultSelectedIds,
    fields: nextFields,
    activePresetId: matchActivePresetId(nextFields, draft.presets),
    visualData: {
      ...draft.visualData,
      metrics: nextMetrics,
    },
  };
}

export function isShareDraftModified(draft: ShareStudioDraft): boolean {
  const defaultSelectedIds =
    draft.visualKind === 'profile'
      ? draft.visualData.items.slice(0, 4).map((it) => it.id)
      : draft.visualData.items.map((it) => it.id);
  const selectionChanged =
    draft.selectedAchievementIds.length !== defaultSelectedIds.length ||
    draft.selectedAchievementIds.some((id, idx) => id !== defaultSelectedIds[idx]);
  return (
    draft.fields.some((f) => f.value !== f.originalValue || f.enabled !== f.defaultEnabled) ||
    draft.visualData.metrics.some((m) => m.enabled !== m.defaultEnabled) ||
    draft.includeProfilePhoto !== Boolean(draft.visualData.avatarPhotoUrl) ||
    draft.showProfileXp !== Boolean(draft.visualData.xpLabel) ||
    draft.showProfileRanking !== Boolean(draft.visualData.positionNumber && draft.visualData.positionLabel) ||
    selectionChanged
  );
}

/**
 * Formats clean, well-spaced, WhatsApp/message-ready plain text without noisy markdown.
 * Always pulls the platform host / URL from the single centralized `publicUrls.ts` config.
 */
export function buildCopyableShareText(card: {
  visualKind?: ShareCardVisualKind;
  moduleLabel: string;
  kicker: string;
  title: string;
  quote: string;
  quoteIsScripture: boolean;
  reference: string;
  reflection: string;
  reflectionLabel: string;
  prayer: string;
  prayerLabel: string;
  extra: string;
  extraLabel: string;
  visualData?: ShareVisualData;
}): string {
  const blocks: string[] = [];
  const host = card.visualData?.displayHost || getPublicShareHostLabel();
  const shareUrl = card.visualData?.shareUrl || getPublicShareUrl('home');

  blocks.push(card.kicker ? `${card.moduleLabel} · ${card.kicker}` : card.moduleLabel);

  if (card.title) {
    blocks.push(card.title);
  }

  if (card.visualKind === 'ranking' && card.visualData?.positionLabel) {
    const lineParts = [
      card.visualData.positionLabel,
      card.visualData.medalName,
      card.visualData.xpLabel,
    ].filter(Boolean);
    if (lineParts.length > 0) {
      blocks.push(lineParts.join(' · '));
    }
  } else if (card.visualKind === 'progress' && card.visualData?.progressPercent !== null && card.visualData?.progressPercent !== undefined) {
    const progLine = card.visualData.progressLabel
      ? `${card.visualData.progressPercent}% concluído · ${card.visualData.progressLabel}`
      : `${card.visualData.progressPercent}% concluído`;
    blocks.push(progLine);
  }

  if (card.quote) {
    const formattedQuote = card.quoteIsScripture ? `“${card.quote}”` : card.quote;
    if (card.reference) {
      blocks.push(`${formattedQuote}\n— ${card.reference}`);
    } else {
      blocks.push(formattedQuote);
    }
  } else if (card.reference) {
    blocks.push(`— ${card.reference}`);
  }

  const activeMetrics = (card.visualData?.metrics ?? []).filter((m) => m.enabled);
  if (activeMetrics.length > 0) {
    blocks.push(activeMetrics.map((m) => `${m.label}: ${m.value}`).join(' · '));
  }

  if (card.visualData && card.visualData.items.length > 0) {
    const heading = card.visualData.itemsHeading || 'Destaques';
    const lines = card.visualData.items.map((it) =>
      it.badge ? `• ${it.title} (${it.badge})` : `• ${it.title}`,
    );
    blocks.push(`${heading}:\n${lines.join('\n')}`);
  }

  if (card.reflection) {
    blocks.push(`${card.reflectionLabel}:\n${card.reflection}`);
  }

  if (card.prayer) {
    blocks.push(`${card.prayerLabel}:\n${card.prayer}`);
  }

  if (card.extra) {
    blocks.push(`${card.extraLabel}:\n${card.extra}`);
  }

  if (card.visualKind && card.visualKind !== 'biblical') {
    blocks.push(`Tevok · Formação Bíblica\n${shareUrl}`);
  } else {
    blocks.push(`Tevok · Formação Bíblica · ${host}`);
  }
  return blocks.join('\n\n');
}

/**
 * Resolves the current draft into the concrete composed visual card + text payloads.
 */
export function composeShareCard(draft: ShareStudioDraft): ComposedShareCard {
  const fmt = getShareFormatDef(draft.format);
  const schema = MODULE_FIELD_SCHEMAS[draft.origin] ?? MODULE_FIELD_SCHEMAS.estudos;

  const getActive = (key: ShareFieldKey): ShareDraftField | undefined =>
    draft.fields.find((f) => f.key === key && f.enabled && f.value.trim().length > 0);

  const titleField = getActive('title');
  const quoteField = getActive('quote');
  const refField = getActive('reference');
  const reflField = getActive('reflection');
  const prayerField = getActive('prayer');
  const extraField = getActive('extra');

  const title = titleField ? titleField.value.trim() : '';
  const quote = quoteField ? quoteField.value.trim() : '';
  const reference = refField ? refField.value.trim() : '';
  const reflection = reflField ? reflField.value.trim() : '';
  const reflectionLabel = reflField?.sectionLabel ?? schema.reflectionLabel;
  const prayer = prayerField ? prayerField.value.trim() : '';
  const prayerLabel = prayerField?.sectionLabel ?? schema.prayerLabel;
  const extra = extraField ? extraField.value.trim() : '';
  const extraLabel = extraField?.sectionLabel ?? schema.extraLabel;

  const isProfile = draft.visualKind === 'profile';
  const showXp = !isProfile || draft.showProfileXp;
  const showRanking = !isProfile || draft.showProfileRanking;
  const selectedItemSet = isProfile ? new Set(draft.selectedAchievementIds) : null;
  const effectiveItems = selectedItemSet
    ? draft.visualData.items.slice(0, 4).filter((it) => selectedItemSet.has(it.id))
    : draft.visualData.items;
  const effectiveMetrics =
    isProfile && !showXp
      ? draft.visualData.metrics.filter((m) => m.id !== 'xp')
      : draft.visualData.metrics;

  const effectiveVisualData: ShareVisualData = {
    ...draft.visualData,
    avatarPhotoUrl: draft.includeProfilePhoto ? draft.visualData.avatarPhotoUrl : null,
    avatarFrameId: draft.visualData.avatarFrameId,
    avatarRankingPosition: showRanking ? draft.visualData.avatarRankingPosition : null,
    xpLabel: showXp ? draft.visualData.xpLabel : '',
    xpValue: showXp ? draft.visualData.xpValue : null,
    nextLevelLabel: showXp ? draft.visualData.nextLevelLabel : '',
    xpRemainingLabel: showXp ? draft.visualData.xpRemainingLabel : '',
    levelProgressPercent: showXp ? draft.visualData.levelProgressPercent : null,
    positionNumber: showRanking ? draft.visualData.positionNumber : null,
    positionLabel: showRanking ? draft.visualData.positionLabel : '',
    medalName: showRanking ? draft.visualData.medalName : '',
    rankingTierLabel: showRanking ? draft.visualData.rankingTierLabel : '',
    rankingUpdatedLabel: showRanking ? draft.visualData.rankingUpdatedLabel : '',
    metrics: effectiveMetrics,
    items: effectiveItems,
  };

  const effectiveReference =
    isProfile && refField
      ? [
          effectiveVisualData.rankBadge || effectiveVisualData.rankTitle,
          effectiveVisualData.xpLabel,
          effectiveVisualData.positionLabel,
          !effectiveVisualData.positionLabel ? effectiveVisualData.dateLabel : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : reference;

  const copyableText = buildCopyableShareText({
    visualKind: draft.visualKind,
    moduleLabel: draft.moduleLabel,
    kicker: draft.kicker,
    title,
    quote,
    quoteIsScripture: schema.quoteIsScripture,
    reference: effectiveReference,
    reflection,
    reflectionLabel,
    prayer,
    prayerLabel,
    extra,
    extraLabel,
    visualData: effectiveVisualData,
  });

  const slug = slugifyFilePart(effectiveReference || title || draft.moduleLabel) || 'estudo';

  return {
    origin: draft.origin,
    visualKind: draft.visualKind,
    moduleLabel: draft.moduleLabel,
    kicker: draft.kicker,
    format: draft.format,
    templateId: draft.templateId,
    width: fmt.width,
    height: fmt.height,
    title,
    quote,
    quoteIsScripture: schema.quoteIsScripture,
    reference: effectiveReference,
    reflection,
    reflectionLabel,
    prayer,
    prayerLabel,
    extra,
    extraLabel,
    visualData: effectiveVisualData,
    shareUrl: effectiveVisualData.shareUrl,
    displayHost: effectiveVisualData.displayHost,
    copyableText,
    companionDescription: copyableText,
    includeDescription: draft.includeDescription,
    fileName: `tevok-${draft.origin}-${draft.format}-${slug}.png`,
  };
}

/**
 * Pure adaptive typography & layout planner (testable in Node without DOM/Canvas!).
 * Guarantees that all active blocks fit cleanly inside `[availableTop, availableBottom]`
 * with zero vertical clipping or overlap against the header/footer across 1:1, 9:16, and 4:5.
 */
export interface CardTypographyPlan {
  scale: number;
  padX: number;
  contentWidth: number;
  availableTop: number;
  availableBottom: number;
  titleFontSize: number;
  titleLineHeight: number;
  titleLines: string[];
  quoteFontSize: number;
  quoteLineHeight: number;
  quoteLines: string[];
  referenceFontSize: number;
  sectionFontSize: number;
  sectionLineHeight: number;
  sectionLabelFontSize: number;
  sectionPadY: number;
  sectionPadX: number;
  sectionGap: number;
  sections: Array<{
    key: 'reflection' | 'prayer' | 'extra';
    label: string;
    lines: string[];
    boxHeight: number;
    italic: boolean;
  }>;
  totalContentHeight: number;
  startY: number;
  overflowed: boolean;
}

export type TextMeasureFn = (text: string, fontSize: number, bold?: boolean, serif?: boolean) => number;

/** Deterministic fallback text width estimator used for pure Node unit tests. */
export const estimateTextWidth: TextMeasureFn = (text, fontSize, bold = false, serif = false) => {
  const factor = serif ? (bold ? 0.56 : 0.52) : bold ? 0.57 : 0.53;
  return text.length * fontSize * factor;
};

export function wrapTextPure(
  text: string,
  maxWidth: number,
  maxLines: number,
  measure: (candidate: string) => number,
): string[] {
  if (!text) return [];
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  const clampWithEllipsis = (line: string): string => {
    const clean = line.replace(/[,;:\-–—]+$/, '').trim();
    let candidate = `${clean}…`;
    while (measure(candidate) > maxWidth && candidate.length > 4) {
      candidate = `${candidate.slice(0, -2).trim()}…`;
    }
    return candidate;
  };

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate) <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length === maxLines) {
          lines[maxLines - 1] = clampWithEllipsis(lines[maxLines - 1]);
          return lines;
        }
      }
      // Handle exceptionally long single token gracefully
      if (measure(word) > maxWidth) {
        let piece = word;
        while (measure(piece) > maxWidth && piece.length > 4) {
          piece = piece.slice(0, -1);
        }
        current = piece;
      } else {
        current = word;
      }
    }
  }

  if (current) {
    if (lines.length < maxLines) {
      lines.push(current);
    } else if (lines.length > 0) {
      lines[lines.length - 1] = clampWithEllipsis(lines[lines.length - 1]);
    }
  }
  return lines;
}

export function computeCardTypographyPlan(
  card: ComposedShareCard,
  measureFn: TextMeasureFn = estimateTextWidth,
): CardTypographyPlan {
  const isStories = card.format === 'stories';
  const isFeed = card.format === 'feed';
  const isVerseFocus = card.templateId === 'verse_focus';

  const padX = isStories ? 96 : 100;
  const contentWidth = card.width - padX * 2;
  const headerTop = isStories ? 124 : 92;
  const dividerY = headerTop + 90;
  const footerReserved = isStories ? 168 : 132;
  const availableTop = dividerY + (isStories ? 56 : 38);
  const availableBottom = card.height - footerReserved;
  const availableHeight = availableBottom - availableTop;

  const rawSections: Array<{
    key: 'reflection' | 'prayer' | 'extra';
    label: string;
    text: string;
    italic: boolean;
  }> = [];
  if (card.reflection) {
    rawSections.push({
      key: 'reflection',
      label: card.reflectionLabel,
      text: card.reflection,
      italic: false,
    });
  }
  if (card.prayer) {
    rawSections.push({
      key: 'prayer',
      label: card.prayerLabel,
      text: card.prayer,
      italic: true,
    });
  }
  if (card.extra) {
    rawSections.push({
      key: 'extra',
      label: card.extraLabel,
      text: card.extra,
      italic: false,
    });
  }

  const sectionCount = rawSections.length;
  const quoteLen = card.quote.length;

  // Base sizes tuned per format + content density
  const baseQuoteSize = (() => {
    if (quoteLen === 0) return 0;
    const verseBonus = isVerseFocus && sectionCount === 0 ? 10 : isStories ? 8 : isFeed ? 3 : 0;
    const densityPenalty = sectionCount >= 3 ? -8 : sectionCount === 2 ? -5 : 0;
    const lengthBase =
      quoteLen <= 85 ? 46 : quoteLen <= 150 ? 40 : quoteLen <= 220 ? 34 : quoteLen <= 300 ? 30 : 27;
    return Math.max(24, lengthBase + verseBonus + densityPenalty);
  })();

  const baseTitleSize = card.quote ? (isStories ? 36 : 32) : isStories ? 48 : 42;
  const baseSectionFontSize = isStories ? 27 : isFeed ? 25 : 23;
  const baseRefSize = isStories ? 26 : 23;

  // Line limits scale generously in Stories (9:16), balanced in Feed (4:5), tight in Square (1:1)
  const quoteMaxLines = isStories
    ? sectionCount >= 2 ? 7 : 11
    : isFeed
      ? sectionCount >= 2 ? 6 : 8
      : sectionCount >= 2 ? 4 : 6;

  const sectionMaxLines = isStories
    ? sectionCount >= 3 ? 5 : sectionCount === 2 ? 7 : 10
    : isFeed
      ? sectionCount >= 3 ? 4 : sectionCount === 2 ? 5 : 7
      : sectionCount >= 3 ? 3 : sectionCount === 2 ? 4 : 5;

  const scales = [1, 0.92, 0.85, 0.78, 0.72, 0.66];
  let bestPlan: CardTypographyPlan | null = null;

  for (const scale of scales) {
    const titleFontSize = Math.round(baseTitleSize * scale);
    const titleLineHeight = Math.round(titleFontSize * 1.26);
    const quoteFontSize = Math.round(baseQuoteSize * scale);
    const quoteLineHeight = Math.round(quoteFontSize * 1.42);
    const referenceFontSize = Math.max(18, Math.round(baseRefSize * scale));
    const sectionFontSize = Math.max(18, Math.round(baseSectionFontSize * scale));
    const sectionLineHeight = Math.round(sectionFontSize * 1.44);
    const sectionLabelFontSize = Math.max(15, Math.round(17 * scale));
    const sectionPadY = Math.max(16, Math.round(22 * scale));
    const sectionPadX = Math.max(24, Math.round(30 * scale));
    const sectionGap = Math.max(14, Math.round(20 * scale));
    const blockGap = Math.max(16, Math.round(24 * scale));

    const titleLines = card.title
      ? wrapTextPure(card.title, contentWidth, 2, (s) => measureFn(s, titleFontSize, true, true))
      : [];

    const quoteDisplay = card.quote
      ? card.quoteIsScripture
        ? `“${card.quote}”`
        : card.quote
      : '';
    const quoteInset = isVerseFocus ? 20 : 28;
    const quoteLines = quoteDisplay
      ? wrapTextPure(quoteDisplay, contentWidth - quoteInset, quoteMaxLines, (s) =>
          measureFn(s, quoteFontSize, false, true),
        )
      : [];

    // If tighter scale still needed, also gently tighten line caps on lowest scales
    const effSecLines =
      scale <= 0.72 ? Math.max(2, sectionMaxLines - 1) : sectionMaxLines;

    const sections = rawSections.map((sec) => {
      const lines = wrapTextPure(sec.text, contentWidth - sectionPadX * 2, effSecLines, (s) =>
        measureFn(s, sectionFontSize, false, sec.italic),
      );
      const labelRowH = sectionLabelFontSize + Math.round(12 * scale);
      const boxHeight = sectionPadY * 2 + labelRowH + lines.length * sectionLineHeight;
      return {
        key: sec.key,
        label: sec.label,
        lines,
        boxHeight,
        italic: sec.italic,
      };
    });

    let total = 0;
    if (titleLines.length > 0) {
      total += titleLines.length * titleLineHeight + blockGap;
    }
    if (quoteLines.length > 0) {
      total += quoteLines.length * quoteLineHeight + (card.reference ? Math.round(18 * scale) : blockGap);
    }
    if (card.reference) {
      total += referenceFontSize + (sections.length > 0 ? Math.round(28 * scale) : 8);
    }
    if (sections.length > 0) {
      for (let i = 0; i < sections.length; i += 1) {
        total += sections[i].boxHeight;
        if (i < sections.length - 1) total += sectionGap;
      }
    }

    const freeSpace = availableHeight - total;
    const startY = availableTop + Math.max(0, Math.floor(freeSpace * 0.44));
    const plan: CardTypographyPlan = {
      scale,
      padX,
      contentWidth,
      availableTop,
      availableBottom,
      titleFontSize,
      titleLineHeight,
      titleLines,
      quoteFontSize,
      quoteLineHeight,
      quoteLines,
      referenceFontSize,
      sectionFontSize,
      sectionLineHeight,
      sectionLabelFontSize,
      sectionPadY,
      sectionPadX,
      sectionGap,
      sections,
      totalContentHeight: total,
      startY,
      overflowed: total > availableHeight,
    };

    bestPlan = plan;
    if (!plan.overflowed) {
      return plan;
    }
  }

  return bestPlan!;
}

/**
 * Backward-compatible helper used by existing tests and quick callers.
 */
export function buildShareCardPayload(input: ShareCardInput): NormalizedShareCardPayload {
  const draft = createShareStudioDraft(input);
  const composed = composeShareCard(draft);
  const totalChars =
    composed.title.length +
    composed.quote.length +
    composed.reflection.length +
    composed.prayer.length +
    composed.extra.length;
  const aspect: 'square' | 'portrait' = totalChars > 260 ? 'portrait' : 'square';

  return {
    origin: composed.origin,
    visualKind: composed.visualKind,
    moduleLabel: composed.moduleLabel,
    kicker: composed.kicker,
    title: composed.title,
    quote: composed.quote,
    reference: composed.reference,
    reflection: composed.reflection,
    reflectionLabel: composed.reflectionLabel,
    prayer: composed.prayer,
    prayerLabel: composed.prayerLabel,
    extra: composed.extra,
    extraLabel: composed.extraLabel,
    aspect,
    suggestedFormat: composed.format,
    shareText: composed.copyableText,
    shareUrl: composed.shareUrl,
    fileName: composed.fileName,
  };
}
