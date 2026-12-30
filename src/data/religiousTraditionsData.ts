/**
 * Tevok — Christian Traditions, Denominations & Doctrinal Contextualization Catalog (v0.5.6)
 *
 * FUNDAMENTAL DOCTRINAL SAFEGUARD:
 * - Tevok's central editorial identity remains strictly biblical and Baptist-Pentecostal
 *   (Sola Scriptura, salvation by grace through faith in Christ alone, exclusive worship of God,
 *   and biblical continuity of spiritual gifts with order and edification).
 * - This module NEVER alters core lessons, NEVER replaces biblical teachings, NEVER introduces
 *   veneration of saints, cult of images, or idolatry, and NEVER presents alternative traditions
 *   as Tevok's official teaching.
 * - Religious preference is treated as sensitive personal data (LGPD Art. 5º, II):
 *   strictly optional, editable, removable, private by default, isolated in owner-only storage,
 *   and NEVER automatically exposed in rankings, shares, analytics, or administrative views.
 */

export type ReligiousTraditionId =
  | 'catolico'
  | 'evangelico'
  | 'outra'
  | 'nao_informar';

export type ReligiousDenominationId =
  | 'batista'
  | 'assembleia_de_deus'
  | 'presbiteriano'
  | 'metodista'
  | 'pentecostal'
  | 'luterano'
  | 'adventista'
  | 'evangelico_geral'
  | 'outra_denominacao';

export type ReligiousPreferenceVisibility = 'private' | 'public';

export interface ReligiousPreference {
  traditionId: ReligiousTraditionId;
  denominationId?: ReligiousDenominationId | null;
  customLabel?: string;
  /** Strictly private by default (LGPD sensitive personal data). */
  visibility: ReligiousPreferenceVisibility;
  updatedAtIso: string;
}

export type ReligiousPromptStatus = 'pending' | 'snoozed' | 'dismissed' | 'completed';

export interface ReligiousPromptState {
  status: ReligiousPromptStatus;
  snoozedUntilIso?: string;
  dismissedAtIso?: string;
  respondedAtIso?: string;
  promptShownCount?: number;
}

export interface ReligiousTraditionOption {
  id: ReligiousTraditionId;
  label: string;
  shortLabel: string;
  description: string;
  supportsDenomination: boolean;
  supportsCustomLabel: boolean;
}

export interface ReligiousDenominationOption {
  id: ReligiousDenominationId;
  traditionId: 'evangelico';
  label: string;
  shortLabel: string;
  description: string;
  supportsCustomLabel?: boolean;
}

/**
 * Clean, non-redundant primary tradition hierarchy.
 * All evangelical/protestant denominations live cleanly under `evangelico`,
 * preventing duplicate or confusing top-level choices.
 */
export const RELIGIOUS_TRADITIONS: readonly ReligiousTraditionOption[] = [
  {
    id: 'evangelico',
    label: 'Evangélico',
    shortLabel: 'Evangélico',
    description: 'Igrejas evangélicas e protestantes — você pode especificar sua denominação abaixo.',
    supportsDenomination: true,
    supportsCustomLabel: false,
  },
  {
    id: 'catolico',
    label: 'Católico',
    shortLabel: 'Católico',
    description: 'Tradição Católica Apostólica Romana.',
    supportsDenomination: false,
    supportsCustomLabel: false,
  },
  {
    id: 'outra',
    label: 'Outra denominação ou tradição',
    shortLabel: 'Outra tradição',
    description: 'Outra comunidade ou tradição cristã (ex.: Ortodoxa, Anglicana, Congregacional).',
    supportsDenomination: false,
    supportsCustomLabel: true,
  },
  {
    id: 'nao_informar',
    label: 'Prefiro não informar',
    shortLabel: 'Não informado',
    description: 'Você pode usar o Tevok normalmente sem informar tradição religiosa.',
    supportsDenomination: false,
    supportsCustomLabel: false,
  },
] as const;

/**
 * Specific Christian denominations organized under the Evangelical tradition.
 * Covers every requested denomination without duplicating top-level choices.
 */
export const EVANGELICAL_DENOMINATIONS: readonly ReligiousDenominationOption[] = [
  {
    id: 'batista',
    traditionId: 'evangelico',
    label: 'Batista',
    shortLabel: 'Batista',
    description: 'Ênfase na autoridade das Escrituras, batismo de crentes e autonomia da igreja local.',
  },
  {
    id: 'assembleia_de_deus',
    traditionId: 'evangelico',
    label: 'Assembleia de Deus',
    shortLabel: 'Assembleia de Deus',
    description: 'Tradição pentecostal clássica com ênfase em missões, Escrituras e dons espirituais.',
  },
  {
    id: 'presbiteriano',
    traditionId: 'evangelico',
    label: 'Presbiteriano',
    shortLabel: 'Presbiteriano',
    description: 'Tradição reformada histórica com governo presbiteral e teologia do pacto.',
  },
  {
    id: 'metodista',
    traditionId: 'evangelico',
    label: 'Metodista',
    shortLabel: 'Metodista',
    description: 'Tradição wesleyana com ênfase na graça preveniente, santificação e serviço cristão.',
  },
  {
    id: 'pentecostal',
    traditionId: 'evangelico',
    label: 'Pentecostal',
    shortLabel: 'Pentecostal',
    description: 'Igrejas pentecostais e renovadas com ênfase na atualidade dos dons do Espírito.',
  },
  {
    id: 'luterano',
    traditionId: 'evangelico',
    label: 'Luterano',
    shortLabel: 'Luterano',
    description: 'Tradição da Reforma com foco na justificação pela fé somente e centralidade da cruz.',
  },
  {
    id: 'adventista',
    traditionId: 'evangelico',
    label: 'Adventista',
    shortLabel: 'Adventista',
    description: 'Ênfase na volta de Cristo, estudo profético e guarda do sábado.',
  },
  {
    id: 'evangelico_geral',
    traditionId: 'evangelico',
    label: 'Evangélico (sem denominação específica)',
    shortLabel: 'Evangélico',
    description: 'Comunidade evangélica independente ou sem denominação específica.',
  },
  {
    id: 'outra_denominacao',
    traditionId: 'evangelico',
    label: 'Outra denominação evangélica',
    shortLabel: 'Outra evangélica',
    description: 'Informe o nome da sua denominação ou comunidade, se desejar.',
    supportsCustomLabel: true,
  },
] as const;

const VALID_TRADITION_IDS = new Set<string>(RELIGIOUS_TRADITIONS.map((t) => t.id));
const VALID_DENOMINATION_IDS = new Set<string>(EVANGELICAL_DENOMINATIONS.map((d) => d.id));

export const MAX_CUSTOM_RELIGIOUS_LABEL_LEN = 50;
export const RELIGIOUS_INVITE_SNOOZE_DAYS = 14;
export const MAX_RELIGIOUS_INVITE_SHOWS = 3;

export function sanitizeCustomReligiousLabel(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw
    .replace(/[<>]/g, '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, MAX_CUSTOM_RELIGIOUS_LABEL_LEN);
}

export function normalizeReligiousPreference(
  raw: unknown,
  fallbackIso?: string,
): ReligiousPreference | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const traditionId = typeof obj.traditionId === 'string' && VALID_TRADITION_IDS.has(obj.traditionId)
    ? (obj.traditionId as ReligiousTraditionId)
    : null;
  if (!traditionId) return null;

  const rawDenom = typeof obj.denominationId === 'string' ? obj.denominationId : null;
  const denominationId: ReligiousDenominationId | null =
    traditionId === 'evangelico' && rawDenom && VALID_DENOMINATION_IDS.has(rawDenom)
      ? (rawDenom as ReligiousDenominationId)
      : null;

  const allowsCustom =
    traditionId === 'outra' ||
    (traditionId === 'evangelico' && denominationId === 'outra_denominacao');
  const customLabel = allowsCustom ? sanitizeCustomReligiousLabel(obj.customLabel) : undefined;

  const visibility: ReligiousPreferenceVisibility =
    traditionId === 'nao_informar'
      ? 'private'
      : obj.visibility === 'public'
      ? 'public'
      : 'private';

  const updatedAtIso =
    typeof obj.updatedAtIso === 'string' && obj.updatedAtIso.trim().length > 0
      ? obj.updatedAtIso.trim().slice(0, 40)
      : fallbackIso ?? new Date().toISOString();

  return {
    traditionId,
    ...(denominationId ? { denominationId } : { denominationId: null }),
    ...(customLabel ? { customLabel } : {}),
    visibility,
    updatedAtIso,
  };
}

export function normalizeReligiousPromptState(raw: unknown): ReligiousPromptState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { status: 'pending', promptShownCount: 0 };
  }
  const obj = raw as Record<string, unknown>;
  const validStatuses: ReligiousPromptStatus[] = ['pending', 'snoozed', 'dismissed', 'completed'];
  const status: ReligiousPromptStatus = validStatuses.includes(obj.status as ReligiousPromptStatus)
    ? (obj.status as ReligiousPromptStatus)
    : 'pending';
  const promptShownCount =
    typeof obj.promptShownCount === 'number' && Number.isFinite(obj.promptShownCount)
      ? Math.max(0, Math.min(20, Math.floor(obj.promptShownCount)))
      : 0;
  return {
    status,
    ...(typeof obj.snoozedUntilIso === 'string' && obj.snoozedUntilIso.length <= 40
      ? { snoozedUntilIso: obj.snoozedUntilIso }
      : {}),
    ...(typeof obj.dismissedAtIso === 'string' && obj.dismissedAtIso.length <= 40
      ? { dismissedAtIso: obj.dismissedAtIso }
      : {}),
    ...(typeof obj.respondedAtIso === 'string' && obj.respondedAtIso.length <= 40
      ? { respondedAtIso: obj.respondedAtIso }
      : {}),
    promptShownCount,
  };
}

/**
 * Semantic equality check for ReligiousPreference (ignores updatedAtIso and undefined vs null).
 */
export function areReligiousPreferencesEqual(
  a: ReligiousPreference | null | undefined,
  b: ReligiousPreference | null | undefined,
): boolean {
  const na = normalizeReligiousPreference(a);
  const nb = normalizeReligiousPreference(b);
  if (!na && !nb) return true;
  if (!na || !nb) return false;
  return (
    na.traditionId === nb.traditionId &&
    (na.denominationId ?? null) === (nb.denominationId ?? null) &&
    (na.customLabel ?? '') === (nb.customLabel ?? '') &&
    na.visibility === nb.visibility
  );
}

/**
 * Ensures profiles that already have a persisted religiousPreference are always recognized
 * as having completed the prompt — including legacy records saved without religiousPromptState.
 */
export function resolveEffectiveReligiousPromptState(
  pref: ReligiousPreference | null | undefined,
  promptState: ReligiousPromptState | null | undefined,
  fallbackNow?: Date,
): ReligiousPromptState {
  const normalizedPref = normalizeReligiousPreference(pref);
  const normalizedPrompt = normalizeReligiousPromptState(promptState);
  if (normalizedPref && normalizedPrompt.status !== 'completed') {
    const parsedTs = Date.parse(normalizedPref.updatedAtIso);
    const refDate = Number.isFinite(parsedTs)
      ? new Date(parsedTs)
      : fallbackNow ?? new Date();
    return buildCompletedReligiousPromptState(normalizedPrompt, refDate);
  }
  return normalizedPrompt;
}

/**
 * Formats the user's chosen tradition/denomination cleanly for private display.
 * Returns null if not set or if user chose "Prefiro não informar".
 */
export function formatReligiousPreferenceLabel(
  pref: ReligiousPreference | null | undefined,
  options?: { includeNotInformed?: boolean },
): string | null {
  if (!pref) return null;
  if (pref.traditionId === 'nao_informar') {
    return options?.includeNotInformed ? 'Prefiro não informar' : null;
  }
  if (pref.traditionId === 'catolico') return 'Católico';
  if (pref.traditionId === 'outra') {
    return pref.customLabel ? `Outra tradição · ${pref.customLabel}` : 'Outra denominação ou tradição';
  }
  if (pref.traditionId === 'evangelico') {
    if (!pref.denominationId || pref.denominationId === 'evangelico_geral') {
      return 'Evangélico';
    }
    if (pref.denominationId === 'outra_denominacao') {
      return pref.customLabel ? `Evangélico · ${pref.customLabel}` : 'Evangélico · Outra denominação';
    }
    const denom = EVANGELICAL_DENOMINATIONS.find((d) => d.id === pref.denominationId);
    return denom ? `Evangélico · ${denom.shortLabel}` : 'Evangélico';
  }
  return null;
}

export type ReligiousDisplayContext =
  | 'own_profile'
  | 'doctrinal_context'
  | 'ranking'
  | 'share_auto'
  | 'analytics'
  | 'admin'
  | 'public_profile_opt_in';

/**
 * Strict LGPD sensitive-data exposure gate.
 * Religious belief is NEVER automatically exposed in ranking, shares, analytics, or admin tools.
 */
export function canDisplayReligiousPreferenceInContext(
  pref: ReligiousPreference | null | undefined,
  context: ReligiousDisplayContext,
): boolean {
  if (!pref || pref.traditionId === 'nao_informar') return false;
  switch (context) {
    case 'own_profile':
    case 'doctrinal_context':
      return true;
    case 'public_profile_opt_in':
      return pref.visibility === 'public';
    case 'ranking':
    case 'share_auto':
    case 'analytics':
    case 'admin':
    default:
      return false;
  }
}

/**
 * Determines whether an existing user should see the discreet, non-blocking
 * invitation to optionally set their Christian tradition.
 * Never assumes religion from any signal and respects snooze/dismiss limits.
 */
export function shouldShowReligiousUpdateInvite(
  pref: ReligiousPreference | null | undefined,
  promptState: ReligiousPromptState | null | undefined,
  now: Date = new Date(),
): boolean {
  if (pref && VALID_TRADITION_IDS.has(pref.traditionId)) {
    return false;
  }
  const normalized = normalizeReligiousPromptState(promptState);
  if (normalized.status === 'dismissed' || normalized.status === 'completed') {
    return false;
  }
  if ((normalized.promptShownCount ?? 0) >= MAX_RELIGIOUS_INVITE_SHOWS) {
    return false;
  }
  if (normalized.status === 'snoozed' && normalized.snoozedUntilIso) {
    const until = Date.parse(normalized.snoozedUntilIso);
    if (Number.isFinite(until) && now.getTime() < until) {
      return false;
    }
  }
  return true;
}

export function buildSnoozedReligiousPromptState(
  prev: ReligiousPromptState | null | undefined,
  now: Date = new Date(),
): ReligiousPromptState {
  const current = normalizeReligiousPromptState(prev);
  const snoozeUntil = new Date(now.getTime() + RELIGIOUS_INVITE_SNOOZE_DAYS * 86_400_000);
  return {
    ...current,
    status: 'snoozed',
    snoozedUntilIso: snoozeUntil.toISOString(),
    promptShownCount: Math.min(MAX_RELIGIOUS_INVITE_SHOWS, (current.promptShownCount ?? 0) + 1),
  };
}

export function buildDismissedReligiousPromptState(
  prev: ReligiousPromptState | null | undefined,
  now: Date = new Date(),
): ReligiousPromptState {
  const current = normalizeReligiousPromptState(prev);
  return {
    ...current,
    status: 'dismissed',
    dismissedAtIso: now.toISOString(),
  };
}

export function buildCompletedReligiousPromptState(
  prev: ReligiousPromptState | null | undefined,
  now: Date = new Date(),
): ReligiousPromptState {
  const current = normalizeReligiousPromptState(prev);
  return {
    ...current,
    status: 'completed',
    respondedAtIso: now.toISOString(),
  };
}

/* ============================================================================
 * DOCTRINAL CONTEXTUALIZATION CATALOG (PRESERVING TEVOK'S CENTRAL DOCTRINE)
 * ============================================================================ */

export type DoctrinalContextTopicId =
  | 'dons_espirituais'
  | 'batismo_espirito'
  | 'manifestacoes_espirituais'
  | 'escatologia'
  | 'sacramentos_ordenancas'
  | 'eclesiologia_ministerios'
  | 'interpretacao_passagens';

export interface TraditionPerspectiveEntry {
  id: string;
  traditionLabel: string;
  /** Which user traditions/denominations match this lens for subtle reading context */
  matchesTraditions?: ReligiousTraditionId[];
  matchesDenominations?: ReligiousDenominationId[];
  summary: string;
  biblicalBasis: string[];
  historicalNote: string;
}

export interface DoctrinalContextTopic {
  id: DoctrinalContextTopicId;
  title: string;
  subtitle: string;
  keyPassages: string[];
  tevokPosition: {
    label: string;
    summary: string;
    biblicalBasis: string[];
    pastoralFocus: string;
  };
  historicalContext: string;
  convergences: string[];
  divergences: string[];
  perspectives: TraditionPerspectiveEntry[];
  /** Explicit doctrinal guardrail reaffirming Scripture & exclusive worship of God */
  doctrinalBoundaryNote: string;
}

export const CHRISTIAN_CONTEXTUAL_PERSPECTIVES: readonly DoctrinalContextTopic[] = [
  {
    id: 'dons_espirituais',
    title: 'Dons Espirituais e sua Continuidade',
    subtitle: 'Como diferentes tradições cristãs compreendem a atuação dos dons do Espírito na Igreja atual',
    keyPassages: ['1 Coríntios 12:1–11', '1 Coríntios 13:8–13', 'Romanos 12:4–8', 'Efésios 4:11–16'],
    tevokPosition: {
      label: 'Posição Editorial do Tevok (Batista Pentecostal)',
      summary:
        'O Tevok ensina a continuidade bíblica de todos os dons espirituais concedidos soberanamente pelo Espírito Santo para a edificação da Igreja, sempre submetidos à autoridade suprema das Escrituras, exercidos em amor (1Co 13) e com ordem e discernimento (1Co 14).',
      biblicalBasis: ['1Co 12:4–11', '1Co 14:1, 26, 39–40', 'Rm 12:6–8', '1Ts 5:19–21'],
      pastoralFocus:
        'Os dons nunca substituem o fruto do Espírito nem a centralidade de Cristo; existem para servir o Corpo e glorificar a Deus.',
    },
    historicalContext:
      'Desde o período pós-apostólico e especialmente após a Reforma Protestante e os avivamentos do século XX, teólogos cristãos debateram se os dons miraculosos (como línguas, profecia e curas) permaneceram ativos em toda a história da Igreja (continuísmo) ou cumpriram papel fundacional específico na era apostólica (cessacionismo).',
    convergences: [
      'O Espírito Santo é Deus, habita em todo cristão regenerado e distribui capacitações segundo a Sua soberania.',
      'As Escrituras são a regra suprema de fé; nenhuma experiência espiritual contradiz a Bíblia.',
      'O amor cristão (1Co 13) e o fruto do Espírito (Gl 5:22–23) são indispensáveis para a maturidade.',
    ],
    divergences: [
      'Se dons de sinal (línguas, interpretação, profecia, operações de milagres) continuam em operação normativa hoje.',
      'Como interpretar "quando vier o que é perfeito" em 1 Coríntios 13:10 (a volta de Cristo vs. o fechamento do cânon).',
    ],
    perspectives: [
      {
        id: 'dons-pentecostal',
        traditionLabel: 'Pentecostal e Assembleia de Deus (Continuísmo Clássico)',
        matchesDenominations: ['pentecostal', 'assembleia_de_deus'],
        summary:
          'Afirma a plena atualidade de todos os dons listados em 1Co 12, Rm 12 e Ef 4 até a volta de Cristo, valorizando a busca fervorosa acompanhada de discernimento bíblico.',
        biblicalBasis: ['At 2:17–18', '1Co 12:7–11', '1Co 14:1, 39'],
        historicalNote:
          'Consolidada nos avivamentos do início do século XX (como a Rua Azusa e a fundação da Assembleia de Deus no Brasil em 1911).',
      },
      {
        id: 'dons-batista',
        traditionLabel: 'Batista (Convivência entre Continuísmo Moderado e Cessacionismo)',
        matchesDenominations: ['batista', 'evangelico_geral'],
        summary:
          'Entre batistas há igrejas que abraçam a continuidade ordenada dos dons (como a linha Batista Renovada/Pentecostal) e igrejas batistas tradicionais que enfatizam os dons de serviço e ensino enquanto adotam cautela ou cessacionismo quanto aos dons de sinal.',
        biblicalBasis: ['Rm 12:6–8', 'Ef 2:20', '1Pe 4:10–11'],
        historicalNote:
          'Pela autonomia da igreja local, o campo batista abrange desde linhas tradicionais até o movimento Batista Nacional/Renovado.',
      },
      {
        id: 'dons-reformada',
        traditionLabel: 'Presbiteriana e Luterana Histórica (Cessacionismo / Continuísmo Cauteloso)',
        matchesDenominations: ['presbiteriano', 'luterano'],
        summary:
          'Historicamente, muitos teólogos reformados e luteranos entendem que dons revelacionais e de sinal autenticaram a pregação apostólica (Hb 2:3–4; Ef 2:20), mantendo plena continuidade dos dons de ensino, liderança, misericórdia e serviço — embora existam hoje reformados continuístas cautelosos.',
        biblicalBasis: ['Ef 2:20', 'Hb 2:3–4', '2Co 12:12'],
        historicalNote:
          'Enraizada na preocupação da Reforma em proteger a suficiência das Escrituras (Sola Scriptura) contra novas revelações normativas.',
      },
      {
        id: 'dons-metodista-adventista',
        traditionLabel: 'Metodista e Adventista (Ênfase Ministerial e Santificação)',
        matchesDenominations: ['metodista', 'adventista'],
        summary:
          'Metodistas enfatizam os dons como meios de graça para a missão e santificação comunitária; adventistas reconhecem dons espirituais para o serviço da igreja, com leitura histórica particular sobre o dom de profecia em Apocalipse 12:17 e 19:10.',
        biblicalBasis: ['Ef 4:11–13', '1Co 12:4–7', 'Ap 19:10'],
        historicalNote:
          'John Wesley valorizava a atuação viva do Espírito unida à disciplina bíblica e ao fruto ético.',
      },
      {
        id: 'dons-catolica',
        traditionLabel: 'Católica Romana (Carismas e Discernimento Eclesial)',
        matchesTraditions: ['catolico'],
        summary:
          'A teologia católica reconhece carismas extraordinários e ordinários concedidos pelo Espírito para a edificação da Igreja, submetidos ao discernimento da hierarquia eclesial, especialmente visíveis na Renovação Carismática Católica desde o Concílio Vaticano II.',
        biblicalBasis: ['1Co 12:7', 'Rm 12:6–8', '1Ts 5:19–21'],
        historicalNote:
          'A diferença estrutural em relação às igrejas evangélicas está no critério de autoridade: para os evangélicos, somente as Escrituras (Sola Scriptura) são norma suprema, sem mediação do Magistério.',
      },
    ],
    doctrinalBoundaryNote:
      'O Tevok mantém como critério inegociável a suficiência das Escrituras e o culto exclusivo a Deus Pai, Filho e Espírito Santo. Nenhuma manifestação ou tradição substitui a Palavra de Deus.',
  },
  {
    id: 'batismo_espirito',
    title: 'Batismo no Espírito Santo',
    subtitle: 'Relação entre regeneração, revestimento de poder e evidências espirituais',
    keyPassages: ['Atos 1:8', 'Atos 2:1–4', '1 Coríntios 12:13', 'Efésios 5:18'],
    tevokPosition: {
      label: 'Posição Editorial do Tevok (Batista Pentecostal)',
      summary:
        'Todo crente recebe o Espírito Santo na conversão (Rm 8:9; 1Co 12:13), e o Tevok também ensina a busca bíblica pelo revestimento de poder e plenitude do Espírito (At 1:8; Ef 5:18) para testemunho ousado, santidade e serviço frutífero.',
      biblicalBasis: ['Rm 8:9', '1Co 12:13', 'At 1:8', 'Ef 5:18'],
      pastoralFocus:
        'Evita tanto o elitismo espiritual (dividir cristãos em classes superiores e inferiores) quanto a frieza diante do poder transformador do Espírito.',
    },
    historicalContext:
      'A partir dos movimentos de santidade do século XIX e do pentecostalismo do século XX, consolidaram-se leituras distintas sobre se o "batismo no Espírito" ocorre exclusivamente na conversão ou também como experiência subsequente de capacitação para a missão.',
    convergences: [
      'Sem o Espírito Santo ninguém nasce de novo nem confessa Jesus como Senhor (Jo 3:5–8; 1Co 12:3).',
      'Todo cristão é chamado a andar no Espírito e ser cheio do Espírito continuamente (Gl 5:16; Ef 5:18).',
    ],
    divergences: [
      'Se o termo bíblico "batismo no Espírito" designa a incorporação inicial em Cristo (1Co 12:13) ou um revestimento subsequente de poder (At 1:8; 2:4).',
      'Se falar em línguas é evidência inicial obrigatória ou uma entre várias manifestações da plenitude espiritual.',
    ],
    perspectives: [
      {
        id: 'bat-esp-pentecostal',
        traditionLabel: 'Pentecostal Clássica / Assembleia de Deus',
        matchesDenominations: ['assembleia_de_deus', 'pentecostal'],
        summary:
          'Distingue a habitação do Espírito na conversão do batismo no Espírito Santo como experiência subsequente de revestimento de poder para testemunho, frequentemente associada ao falar em línguas como evidência inicial.',
        biblicalBasis: ['At 1:8', 'At 2:4', 'At 10:44–46', 'At 19:1–6'],
        historicalNote:
          'Baseia-se na leitura teológico-narrativa de Lucas–Atos como modelo contínuo para a missão da Igreja.',
      },
      {
        id: 'bat-esp-evangelica-classica',
        traditionLabel: 'Batista Tradicional, Presbiteriana e Luterana',
        matchesDenominations: ['batista', 'presbiteriano', 'luterano', 'evangelico_geral'],
        summary:
          'Ensina que todo crente é batizado no Espírito no momento da regeneração (1Co 12:13), sendo chamado a experimentar repetidos "enchimentos" do Espírito ao longo da vida (Ef 5:18) sem uma segunda bênção obrigatória.',
        biblicalBasis: ['1Co 12:13', 'Rm 8:9', 'Ef 1:13–14', 'Ef 5:18'],
        historicalNote:
          'Enfatiza a suficiência da obra de Cristo e a unidade espiritual de todos os crentes no Corpo.',
      },
      {
        id: 'bat-esp-wesleyana',
        traditionLabel: 'Metodista / Tradição Wesleyana',
        matchesDenominations: ['metodista'],
        summary:
          'Valoriza a obra profunda do Espírito na santificação progressiva e no aperfeiçoamento no amor, distinguindo regeneração e crescimento contínuo em graça.',
        biblicalBasis: ['1Ts 5:23', 'Rm 5:5', 'Ef 3:16–19'],
        historicalNote:
          'Historicamente serviu de ponte teológica entre o protestantismo clássico e o movimento de santidade.',
      },
      {
        id: 'bat-esp-catolica',
        traditionLabel: 'Católica Romana (Iniciação Cristã e Efusão do Espírito)',
        matchesTraditions: ['catolico'],
        summary:
          'Vincula a recepção do Espírito aos sacramentos do Batismo e da Confirmação (Crisma), enquanto grupos carismáticos falam em "efusão do Espírito" como renovação pessoal dessa graça.',
        biblicalBasis: ['At 8:14–17', 'Tt 3:5'],
        historicalNote:
          'Difere da leitura evangélica por estruturar a recepção da graça através do sistema sacramental institucional.',
      },
    ],
    doctrinalBoundaryNote:
      'Para o Tevok, a obra do Espírito Santo aponta sempre para Cristo, fortalece a fé na Bíblia e produz transformação real de caráter e serviço.',
  },
  {
    id: 'manifestacoes_espirituais',
    title: 'Manifestações Espirituais e Ordem no Culto',
    subtitle: 'Critérios bíblicos para discernimento, reverência e edificação comunitária',
    keyPassages: ['1 Coríntios 14:26–40', '1 Tessalonicenses 5:19–22', '1 João 4:1–3'],
    tevokPosition: {
      label: 'Posição Editorial do Tevok (Batista Pentecostal)',
      summary:
        'O culto cristão deve unir liberdade no Espírito com reverência, inteligibilidade e ordem bíblica ("faça-se tudo com decência e ordem", 1Co 14:40). Toda palavra profética ou manifestação é examinada pelas Escrituras.',
      biblicalBasis: ['1Co 14:26–33, 40', '1Ts 5:19–22', '1Jo 4:1'],
      pastoralFocus:
        'A presença de Deus não gera confusão; ela produz clareza, arrependimento, consolo e glória a Cristo.',
    },
    historicalContext:
      'Desde a igreja de Corinto no século I, comunidades cristãs enfrentam a tensão entre formalismo excessivo que sufoca a espontaneidade espiritual e desordem emocional que eclipsa a pregação clara do Evangelho.',
    convergences: [
      'Deus não é Deus de confusão, mas de paz (1Co 14:33).',
      'Toda manifestação espiritual precisa ser testada pela Palavra e pelo caráter de Cristo.',
    ],
    divergences: [
      'Grau de espontaneidade litúrgica versus estrutura litúrgica histórica no culto público.',
      'Forma prática de conduzir oração em línguas, profecia comunitária e imposição de mãos.',
    ],
    perspectives: [
      {
        id: 'manif-pentecostal',
        traditionLabel: 'Pentecostal / Assembleia de Deus',
        matchesDenominations: ['pentecostal', 'assembleia_de_deus'],
        summary:
          'Acolhe manifestações carismáticas no culto público (como profecia, oração por cura e línguas com interpretação), zelando para que sigam a direção pastoral e os limites de 1 Coríntios 14.',
        biblicalBasis: ['1Co 14:26–31', 'Tg 5:14–16'],
        historicalNote:
          'A tradição pentecostal madura sempre distinguiu fervor espiritual autêntico de excessos emocionais.',
      },
      {
        id: 'manif-reformada-luterana',
        traditionLabel: 'Presbiteriana, Luterana e Batista Tradicional',
        matchesDenominations: ['presbiteriano', 'luterano', 'batista'],
        summary:
          'Prioriza a centralidade da exposição bíblica, da oração congregacional ordenada e de cânticos doutrinariamente claros, adotando liturgia sóbria segundo o princípio regulador ou normativo do culto.',
        biblicalBasis: ['1Co 14:19, 40', 'Jo 4:24', '1Tm 4:13'],
        historicalNote:
          'A Reforma buscou restaurar a compreensibilidade do culto no idioma do povo com foco na pregação da Palavra.',
      },
      {
        id: 'manif-catolica',
        traditionLabel: 'Católica Romana (Liturgia Sacramental)',
        matchesTraditions: ['catolico'],
        summary:
          'Estrutura o culto principal em torno da liturgia da Missa com ritos fixos definidos pela Igreja, reservando expressões mais espontâneas a encontros e grupos de oração.',
        biblicalBasis: ['At 2:42', '1Co 11:23–26'],
        historicalNote:
          'Diferencia-se da visão protestante tanto pelo formato litúrgico quanto pela teologia da Eucaristia.',
      },
    ],
    doctrinalBoundaryNote:
      'O culto cristão segundo as Escrituras é prestado exclusivamente a Deus em espírito e em verdade (Jo 4:24), sem imagens, amuletos ou mediações humanas que substituam Jesus Cristo (1Tm 2:5).',
  },
  {
    id: 'escatologia',
    title: 'Escatologia e a Volta de Cristo',
    subtitle: 'O retorno visível de Jesus e as diferentes leituras históricas sobre o Milênio',
    keyPassages: ['Mateus 24:29–44', '1 Tessalonicenses 4:13–18', 'Apocalipse 20:1–15', 'Apocalipse 21:1–5'],
    tevokPosition: {
      label: 'Posição Editorial do Tevok (Batista Pentecostal)',
      summary:
        'O Tevok afirma com convicção o retorno literal, pessoal e visível de Jesus Cristo, a ressurreição dos mortos, o juízo justo de Deus e a restauração eterna em novos céus e nova terra. Reconhece com humildade bíblica que cristãos fiéis interpretam a cronologia do Milênio de modos distintos.',
      biblicalBasis: ['At 1:11', '1Ts 4:16–17', 'Ap 21:1–5', 'Tt 2:13'],
      pastoralFocus:
        'A escatologia bíblica existe para gerar vigilância, santidade e esperança ativa — não especulação de datas.',
    },
    historicalContext:
      'Desde os Pais da Igreja (Irineu, Agostinho) até a teologia moderna, os cristãos concordam no retorno triunfante de Cristo, mas interpretam de maneiras diferentes a natureza simbólica ou literal dos "mil anos" de Apocalipse 20.',
    convergences: [
      'Jesus Cristo voltará visivelmente em glória (At 1:11).',
      'Haverá ressurreição corporal, juízo final e vida eterna com Deus.',
      'Ninguém conhece o dia nem a hora (Mt 24:36).',
    ],
    divergences: [
      'Leitura pré-milenista (reino milenar literal após a volta de Cristo), amilenista (milênio como reinado espiritual presente de Cristo) e pós-milenista.',
      'Relação entre a Grande Tribulação e o arrebatamento da Igreja.',
    ],
    perspectives: [
      {
        id: 'esc-premil',
        traditionLabel: 'Batista, Pentecostal e Assembleia de Deus (Pré-milenismo)',
        matchesDenominations: ['batista', 'pentecostal', 'assembleia_de_deus', 'evangelico_geral'],
        summary:
          'Predominantemente pré-milenista (histórico ou dispensacional), aguarda a volta de Cristo antes de um reinado literal de mil anos sobre a terra, seguido pelo juízo final e eternidade.',
        biblicalBasis: ['1Ts 4:16–17', 'Ap 19:11–20:6', 'Zc 14:4'],
        historicalNote:
          'Muito difundida no evangelicalismo brasileiro desde o século XX.',
      },
      {
        id: 'esc-amil',
        traditionLabel: 'Presbiteriana, Luterana e Católica (Amilenismo Histórico)',
        matchesTraditions: ['catolico'],
        matchesDenominations: ['presbiteriano', 'luterano', 'metodista'],
        summary:
          'Entende os "mil anos" de Apocalipse 20 como linguagem apocalíptica simbólica para o período entre a primeira e a segunda vinda de Cristo, durante o qual Ele reina dos céus enquanto o Evangelho avança.',
        biblicalBasis: ['Ap 20:1–6', 'Mt 12:28–29', 'Jo 5:28–29'],
        historicalNote:
          'Formulada classicamente por Agostinho de Hipona e amplamente seguida pelos reformadores.',
      },
      {
        id: 'esc-adventista',
        traditionLabel: 'Adventista (Pré-milenismo com Milênio Celestial)',
        matchesDenominations: ['adventista'],
        summary:
          'Ensina o retorno literal e pré-milenar de Cristo, entendendo que durante os mil anos os redimidos permanecem no céu com Cristo antes da recriação final da terra.',
        biblicalBasis: ['1Ts 4:16–17', 'Ap 20:4–6', 'Ap 21:1–2'],
        historicalNote:
          'Tradição moldada no século XIX com forte ênfase em Daniel e Apocalipse.',
      },
    ],
    doctrinalBoundaryNote:
      'O Tevok rejeita sensacionalismo profético e marcação de datas, mantendo foco na esperança bíblica em Cristo e na fidelidade diária.',
  },
  {
    id: 'sacramentos_ordenancas',
    title: 'Ordenanças e Sacramentos: Batismo e Ceia',
    subtitle: 'Significado bíblico do Batismo e da Ceia do Senhor entre as tradições cristãs',
    keyPassages: ['Mateus 28:18–20', 'Romanos 6:3–4', '1 Coríntios 11:23–29', 'Lucas 22:19–20'],
    tevokPosition: {
      label: 'Posição Editorial do Tevok (Batista Pentecostal)',
      summary:
        'O Tevok reconhece duas ordenanças instituídas por Jesus: o Batismo nas águas por imersão para quem professa fé consciente em Cristo, e a Ceia do Senhor como memorial solene e comunhão espiritual com o sacrifício único de Cristo na cruz.',
      biblicalBasis: ['Mt 28:19', 'At 2:38, 41', 'Rm 6:3–4', '1Co 11:23–26'],
      pastoralFocus:
        'Nenhuma cerimônia externa salva por si mesma; a salvação é pela graça mediante a fé em Cristo (Ef 2:8–9), e as ordenanças testemunham visivelmente essa graça.',
    },
    historicalContext:
      'A natureza do batismo (crentes vs. crianças), o número de sacramentos/ordenanças (2 vs. 7) e o modo da presença de Cristo na Ceia estão entre os temas mais debatidos desde o século XVI.',
    convergences: [
      'Tanto o Batismo quanto a Ceia foram ordenados diretamente por Jesus Cristo.',
      'A Ceia proclama a morte redentora do Senhor até que Ele venha (1Co 11:26).',
    ],
    divergences: [
      'Número de ritos instituídos: duas ordenanças/sacramentos nas igrejas evangélicas versus sete sacramentos na tradição católica.',
      'Batismo exclusivo de crentes professos (credobatismo) versus batismo infantil (pedobatismo).',
      'Presença memorial/espiritual na Ceia versus consubstanciação (luterana) ou transubstanciação (católica).',
    ],
    perspectives: [
      {
        id: 'sac-batista-pentecostal',
        traditionLabel: 'Batista, Assembleia de Deus, Pentecostal e Adventista',
        matchesDenominations: ['batista', 'assembleia_de_deus', 'pentecostal', 'adventista', 'evangelico_geral'],
        summary:
          'Praticam o batismo por imersão somente para quem crê e professa fé pessoal em Cristo, e celebram a Ceia como memorial espiritual e comunhão da Igreja.',
        biblicalBasis: ['At 8:36–38', 'Rm 6:4', 'Lc 22:19', '1Co 11:24–26'],
        historicalNote:
          'Fiel ao modelo de profissão pessoal de fé observado nos relatos de Atos dos Apóstolos.',
      },
      {
        id: 'sac-reformada-metodista',
        traditionLabel: 'Presbiteriana e Metodista',
        matchesDenominations: ['presbiteriano', 'metodista'],
        summary:
          'Reconhecem dois sacramentos (Batismo e Ceia) como sinais e selos da graça; aceitam o batismo infantil dentro da teologia do pacto e afirmam a presença espiritual real de Cristo na Ceia mediante a fé.',
        biblicalBasis: ['At 2:39', 'Cl 2:11–12', '1Co 10:16'],
        historicalNote:
          'Formulada por João Calvino e mantida nas confissões reformadas e wesleyanas.',
      },
      {
        id: 'sac-luterana',
        traditionLabel: 'Luterana',
        matchesDenominations: ['luterano'],
        summary:
          'Reconhece Batismo e Ceia como meios eficazes da graça ligados à promessa da Palavra, ensinando que o corpo e o sangue de Cristo estão verdadeiramente presentes "em, com e sob" o pão e o vinho.',
        biblicalBasis: ['Mt 26:26–28', '1Co 10:16', 'Tt 3:5'],
        historicalNote:
          'Distinta tanto do simbolismo puro quanto da transubstanciação católica.',
      },
      {
        id: 'sac-catolica',
        traditionLabel: 'Católica Romana (Perspectiva Histórica Comparativa)',
        matchesTraditions: ['catolico'],
        summary:
          'Reconhece sete sacramentos e ensina a doutrina da transubstanciação na Eucaristia. Na tradição evangélica e no Tevok, porém, o sacrifício de Cristo é único e irrepetível (Hb 10:10–14) e somente Batismo e Ceia têm instituição bíblica direta.',
        biblicalBasis: ['Jo 6:51–56', '1Co 11:23–26', 'Hb 10:10–14'],
        historicalNote:
          'Ponto central de distinção entre a teologia católica romana e as tradições evangélicas desde a Reforma.',
      },
    ],
    doctrinalBoundaryNote:
      'O Tevok reafirma o sacrifício único, completo e suficiente de Jesus Cristo na cruz (Hb 10:12–14) e o acesso direto a Deus pela fé.',
  },
  {
    id: 'eclesiologia_ministerios',
    title: 'Igreja, Ministérios e Autoridade Espiritual',
    subtitle: 'Sacerdócio universal dos crentes e modelos bíblicos de governo eclesial',
    keyPassages: ['Efésios 4:11–16', '1 Pedro 2:5–9', '1 Timóteo 3:1–13', 'Mateus 18:15–20'],
    tevokPosition: {
      label: 'Posição Editorial do Tevok (Batista Pentecostal)',
      summary:
        'Jesus Cristo é o único Cabeça da Igreja (Cl 1:18). Todos os cristãos participam do sacerdócio real (1Pe 2:9) com acesso direto a Deus, enquanto pastores, presbíteros, diáconos e mestres servem o rebanho como cuidadores sob a autoridade da Palavra.',
      biblicalBasis: ['Cl 1:18', '1Pe 2:9', '1Pe 5:1–4', 'Ef 4:11–13'],
      pastoralFocus:
        'Liderança cristã é serviço humilde (Mc 10:42–45), nunca dominação sobre a consciência do crente.',
    },
    historicalContext:
      'Ao longo dos séculos, as igrejas organizaram sua administração em três grandes modelos: congregacional (autonomia da igreja local), presbiteral (conselhos de presbíteros) e episcopal (bispos em estrutura hierárquica).',
    convergences: [
      'A Igreja é o Corpo de Cristo chamada a pregar o Evangelho, discipular e amar o próximo.',
      'Líderes espirituais devem dar exemplo de integridade bíblica (1Tm 3; Tt 1).',
    ],
    divergences: [
      'Autonomia da igreja local (modelo congregacional) versus governança em sínodos/presbitérios ou hierarquia episcopal.',
      'Autoridade suprema exclusiva das Escrituras versus autoridade conjunta de Escritura, Tradição e Magistério.',
    ],
    perspectives: [
      {
        id: 'ecl-congregacional',
        traditionLabel: 'Batista e Congregacional (Autonomia Local)',
        matchesDenominations: ['batista', 'evangelico_geral'],
        summary:
          'Cada igreja local é autônoma sob o senhorio de Cristo, cooperando livremente com outras igrejas em missões e ensino.',
        biblicalBasis: ['At 6:3–6', 'Mt 18:17', '1Pe 2:9'],
        historicalNote:
          'Valoriza a responsabilidade direta da congregação e a liberdade de consciência diante das Escrituras.',
      },
      {
        id: 'ecl-presbiteral-episcopal-evang',
        traditionLabel: 'Presbiteriana, Assembleia de Deus, Metodista, Luterana e Adventista',
        matchesDenominations: ['presbiteriano', 'assembleia_de_deus', 'metodista', 'luterano', 'adventista'],
        summary:
          'Combinam liderança pastoral local com convenções, presbitérios, conferências ou associações regionais para cooperação missionária, disciplina e unidade doutrinária.',
        biblicalBasis: ['At 15:1–29', 'Tt 1:5', '1Tm 5:17'],
        historicalNote:
          'Inspira-se na cooperação entre igrejas vista no Concílio de Jerusalém (Atos 15).',
      },
      {
        id: 'ecl-catolica',
        traditionLabel: 'Católica Romana (Estrutura Episcopal e Sucessão Apostólica)',
        matchesTraditions: ['catolico'],
        summary:
          'Organiza-se de forma episcopal universal sob a autoridade do Bispo de Roma (Papa) e do colégio episcopal. A posição evangélica do Tevok mantém que somente Cristo é o fundamento e Cabeça supremo da Igreja (1Co 3:11; Cl 1:18).',
        biblicalBasis: ['Mt 16:18', '1Co 3:11', 'Cl 1:18'],
        historicalNote:
          'A interpretação de Mateus 16:18 é um dos principais divisores históricos entre catolicismo e protestantismo.',
      },
    ],
    doctrinalBoundaryNote:
      'Há um só Mediador entre Deus e os homens, Jesus Cristo (1Tm 2:5). Toda autoridade eclesial é derivada, limitada e sujeita às Escrituras.',
  },
  {
    id: 'interpretacao_passagens',
    title: 'Passagens com Diferentes Leituras Históricas',
    subtitle: 'Como a hermenêutica bíblica analisa textos debatidos entre tradições cristãs',
    keyPassages: ['Mateus 16:18', 'Romanos 9:14–24', 'Tiago 2:14–26', 'Hebreus 6:4–6'],
    tevokPosition: {
      label: 'Posição Editorial do Tevok (Batista Pentecostal)',
      summary:
        'O Tevok pratica a hermenêutica histórico-gramatical: a Escritura interpreta a própria Escritura. Passagens difíceis são lidas à luz do contexto imediato, do autor, do gênero literário e do ensino claro do conjunto do Novo Testamento.',
      biblicalBasis: ['2Tm 2:15', '2Pe 1:20–21', 'At 17:11'],
      pastoralFocus:
        'Onde a Bíblia é explícita, somos firmes; onde há debates secundários legítimos entre cristãos que amam a Palavra, cultivamos clareza e respeito.',
    },
    historicalContext:
      'Textos como Mateus 16:18 ("sobre esta pedra"), Romanos 9 (eleição e soberania), Tiago 2 (fé e obras) e Hebreus 6 (perseverança) receberam leituras diversas entre reformados, arminianos/wesleyanos, batistas, pentecostais e católicos.',
    convergences: [
      'A Bíblia é inspirada por Deus e coerente em sua mensagem central de redenção em Cristo.',
      'A fé salvadora verdadeira inevitavelmente produz fruto de obediência e amor (Ef 2:8–10; Tg 2:17).',
    ],
    divergences: [
      'Em Mateus 16:18: "esta pedra" refere-se à confissão de Pedro sobre Cristo (leitura evangélica) ou ao ofício de Pedro (leitura católica).',
      'Em Romanos 9 e Hebreus 6: equilíbrio entre soberania divina (ênfase reformada) e responsabilidade humana / possibilidade de apostasia (ênfase arminiana/wesleyana/pentecostal clássica).',
    ],
    perspectives: [
      {
        id: 'int-evang-arminiana',
        traditionLabel: 'Assembleia de Deus, Pentecostal, Metodista e Adventista',
        matchesDenominations: ['assembleia_de_deus', 'pentecostal', 'metodista', 'adventista'],
        summary:
          'Destacam a graça oferecida universalmente, a resposta real de fé humana capacitada pelo Espírito e as advertências sérias à perseverança em Cristo.',
        biblicalBasis: ['Jo 3:16', '1Tm 2:4', 'Hb 6:4–6', '2Pe 3:9'],
        historicalNote:
          'Alinhada à tradição arminiana-wesleyana e à maioria das igrejas pentecostais clássicas.',
      },
      {
        id: 'int-reformada-batista',
        traditionLabel: 'Presbiteriana, Luterana e Batista Reformada',
        matchesDenominations: ['presbiteriano', 'luterano', 'batista'],
        summary:
          'Acentuam a soberania absoluta de Deus na eleição e na preservação dos salvos (Jo 10:28–29), lendo Tiago 2 como confirmação de que obras evidenciam — e não conquistam — a justificação.',
        biblicalBasis: ['Rm 8:28–39', 'Jo 10:28–29', 'Ef 1:4–6', 'Ef 2:8–10'],
        historicalNote:
          'Muitas igrejas batistas combinam segurança eterna com forte ênfase evangelística e responsabilidade humana.',
      },
      {
        id: 'int-catolica',
        traditionLabel: 'Católica Romana (Leitura ligada à Tradição)',
        matchesTraditions: ['catolico'],
        summary:
          'Interpreta textos como Mateus 16:18 e Tiago 2:24 em conjunto com a Tradição apostólica e os concílios. O Tevok ensina, em harmonia com Paulo e Tiago, que a justificação é pela fé somente (Rm 3:28), produzindo obras como fruto e evidência viva.',
        biblicalBasis: ['Rm 3:28', 'Tg 2:17–24', 'Mt 16:16–18'],
        historicalNote:
          'A relação entre fé e obras foi o eixo central dos debates teológicos do século XVI.',
      },
    ],
    doctrinalBoundaryNote:
      'Toda interpretação no Tevok submete-se à autoridade da Bíblia Sagrada, preservando integralmente o Evangelho da graça e o culto exclusivo ao Deus Trino.',
  },
] as const;

export const DOCTRINAL_CONTEXT_BY_ID: ReadonlyMap<DoctrinalContextTopicId, DoctrinalContextTopic> =
  new Map(CHRISTIAN_CONTEXTUAL_PERSPECTIVES.map((t) => [t.id, t]));

/**
 * Finds the perspective entry within a topic that best matches the user's
 * selected tradition/denomination (if any), purely as a subtle reading highlight.
 * Never hides Tevok's main position or other Christian perspectives.
 */
export function findMatchingPerspectiveForUser(
  topic: DoctrinalContextTopic,
  pref: ReligiousPreference | null | undefined,
): TraditionPerspectiveEntry | null {
  if (!canDisplayReligiousPreferenceInContext(pref, 'doctrinal_context') || !pref) {
    return null;
  }
  if (pref.traditionId === 'evangelico' && pref.denominationId) {
    const byDenom = topic.perspectives.find((p) =>
      p.matchesDenominations?.includes(pref.denominationId!),
    );
    if (byDenom) return byDenom;
  }
  const byTrad = topic.perspectives.find((p) => p.matchesTraditions?.includes(pref.traditionId));
  return byTrad ?? null;
}
