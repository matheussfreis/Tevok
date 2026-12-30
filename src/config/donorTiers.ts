/**
 * TEVOK v0.6.8 — Progressive Donor Recognition Tiers (Single Source of Truth)
 *
 * Pure, side-effect-free configuration and deterministic calculation engine
 * for the 10 progressive Donor recognition levels (`Doador I` .. `Doador X`).
 *
 * Integrity & Scope Governance:
 * - Cumulative amounts are stored and evaluated strictly in integer BRL **centavos**
 *   to eliminate floating-point boundary rounding errors (e.g. R$ 19,99 vs R$ 20,00).
 * - Only donations with `status === 'verified'` count toward the cumulative total.
 *   Pending, refunded, and revoked transactions NEVER grant or preserve donor levels.
 * - Zero payment checkout, gateways, billing, or user-side simulations are implemented here.
 * - Deduplication uses normalized `providerRef` keys so the same transaction can never be counted twice.
 */

export type DonorLevelNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type DonorAchievementIconKey =
  | 'seed_heart'
  | 'olive_hands'
  | 'open_lamp'
  | 'shield_heart'
  | 'laurel_chalice'
  | 'radiant_arch'
  | 'beacon_crest'
  | 'guardian_wings'
  | 'imperial_seal'
  | 'legacy_halo';

export interface DonorTierSpec {
  readonly level: DonorLevelNumber;
  readonly roman: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII' | 'VIII' | 'IX' | 'X';
  readonly tierKey: string;
  readonly label: string;
  readonly hallmarkLabel: string;
  /** Exact cumulative minimum in integer BRL centavos (R$ 1 = 100 centavos). */
  readonly minAmountCents: number;
  readonly minAmountBrlLabel: string;
  /** Exclusive ornamental frame ID in `profileFrames.ts`. */
  readonly frameId: string;
  readonly frameName: string;
  readonly frameDescription: string;
  readonly frameRarity: 'Incomum' | 'Rara' | 'Épica' | 'Lendária' | 'Mítica';
  /** Exclusive individual achievement ID in `achievementsData.ts`. */
  readonly achievementId: string;
  readonly achievementTitle: string;
  readonly achievementDescription: string;
  readonly achievementRarity: 'Comum' | 'Rara' | 'Épica' | 'Lendária';
  readonly achievementIcon: DonorAchievementIconKey;
  /** Distinct warm sanctuary palette escalating organically from I to X (never simple recolors). */
  readonly palette: {
    readonly primary: string;
    readonly secondary: string;
    readonly accent: string;
    readonly glow: string;
    readonly innerTrack: string;
    readonly badgeBg: string;
    readonly badgeEnd: string;
    readonly badgeText: string;
  };
}

/** Legacy donor achievement ID retained seamlessly for Level 1 (`Doador I` — Primeiro Gesto). */
export const LEGACY_DONOR_ACHIEVEMENT_ID = 'ach-dev-donor-supporter' as const;
/** Legacy donor frame ID retained seamlessly for Level 1 (`Doador I`). */
export const LEGACY_DONOR_FRAME_ID = 'frame:donor:patron' as const;

export const DONOR_TIERS: readonly DonorTierSpec[] = [
  {
    level: 1,
    roman: 'I',
    tierKey: 'doador_1',
    label: 'Doador I',
    hallmarkLabel: 'DOADOR I',
    minAmountCents: 100, // R$ 1,00
    minAmountBrlLabel: 'R$ 1',
    frameId: LEGACY_DONOR_FRAME_ID,
    frameName: 'Semente do Santuário',
    frameDescription:
      'Filete delicado em ouro champagne acetinado com brotos de oliveira e pérola discreta no ápice — o primeiro gesto que sustenta a missão gratuita do Tevok.',
    frameRarity: 'Incomum',
    achievementId: LEGACY_DONOR_ACHIEVEMENT_ID,
    achievementTitle: 'Primeiro Gesto',
    achievementDescription:
      'Conquistada ao confirmar sua primeira contribuição verificada em apoio ao Tevok (mínimo acumulado de R$ 1).',
    achievementRarity: 'Comum',
    achievementIcon: 'seed_heart',
    palette: {
      primary: '#D4B47A',
      secondary: '#F8ECD0',
      accent: '#B99254',
      glow: '#D4B47A38',
      innerTrack: '#1D1815',
      badgeBg: '#271E18',
      badgeEnd: '#3B2C20',
      badgeText: '#F8ECD0',
    },
  },
  {
    level: 2,
    roman: 'II',
    tierKey: 'doador_2',
    label: 'Doador II',
    hallmarkLabel: 'DOADOR II',
    minAmountCents: 2000, // R$ 20,00
    minAmountBrlLabel: 'R$ 20',
    frameId: 'frame:donor:level_2',
    frameName: 'Filigrana de Oliveira',
    frameDescription:
      'Bisel duplo em ouro mel e bronze claro com volutas entrelaçadas nos cantos, pares de folhas de oliveira e laço losangular delicado.',
    frameRarity: 'Incomum',
    achievementId: 'ach-dev-donor-l2',
    achievementTitle: 'Generosidade',
    achievementDescription:
      'Reconhece quem alcançou R$ 20 em contribuições verificadas acumuladas, fortalecendo o ensino bíblico gratuito.',
    achievementRarity: 'Comum',
    achievementIcon: 'olive_hands',
    palette: {
      primary: '#C99B63',
      secondary: '#F5E1BE',
      accent: '#A87444',
      glow: '#C99B6342',
      innerTrack: '#1F1714',
      badgeBg: '#2C1E16',
      badgeEnd: '#463020',
      badgeText: '#F7E5C6',
    },
  },
  {
    level: 3,
    roman: 'III',
    tierKey: 'doador_3',
    label: 'Doador III',
    hallmarkLabel: 'DOADOR III',
    minAmountCents: 5000, // R$ 50,00
    minAmountBrlLabel: 'R$ 50',
    frameId: 'frame:donor:level_3',
    frameName: 'Medalhão da Candeia',
    frameDescription:
      'Estrutura chanfrada escalonada em ouro terracota e marfim cálido com suportes arquitetônicos nos cantos, cabochões laterais âmbar e coração esculpido.',
    frameRarity: 'Rara',
    achievementId: 'ach-dev-donor-l3',
    achievementTitle: 'Colaborador',
    achievementDescription:
      'Concedida ao atingir R$ 50 em doações verificadas acumuladas, contribuindo diretamente com a evolução contínua do aplicativo.',
    achievementRarity: 'Rara',
    achievementIcon: 'open_lamp',
    palette: {
      primary: '#D98F5C',
      secondary: '#FCE8D0',
      accent: '#BA6540',
      glow: '#D98F5C48',
      innerTrack: '#221514',
      badgeBg: '#331D18',
      badgeEnd: '#522C21',
      badgeText: '#FCEAD5',
    },
  },
  {
    level: 4,
    roman: 'IV',
    tierKey: 'doador_4',
    label: 'Doador IV',
    hallmarkLabel: 'DOADOR IV',
    minAmountCents: 10000, // R$ 100,00
    minAmountBrlLabel: 'R$ 100',
    frameId: 'frame:donor:level_4',
    frameName: 'Arco do Santuário',
    frameDescription:
      'Moldura metálica em canal profundo de ouro velho e cobre rosado com escudos rebitados nos cantos, fechos laterais e coração alado em relevo.',
    frameRarity: 'Rara',
    achievementId: 'ach-dev-donor-l4',
    achievementTitle: 'Apoiador',
    achievementDescription:
      'Marca R$ 100 acumulados em doações verificadas em sustentação da estrutura educacional aberta do Tevok.',
    achievementRarity: 'Rara',
    achievementIcon: 'shield_heart',
    palette: {
      primary: '#E0A85B',
      secondary: '#FFF0CE',
      accent: '#C96F4C',
      glow: '#E0A85B4C',
      innerTrack: '#241616',
      badgeBg: '#361E19',
      badgeEnd: '#583024',
      badgeText: '#FFF1D4',
    },
  },
  {
    level: 5,
    roman: 'V',
    tierKey: 'doador_5',
    label: 'Doador V',
    hallmarkLabel: 'DOADOR V',
    minAmountCents: 20000, // R$ 200,00
    minAmountBrlLabel: 'R$ 200',
    frameId: 'frame:donor:level_5',
    frameName: 'Cálice de Ouro Rosé',
    frameDescription:
      'Faixa nobre dupla em ouro champagne e rosé acetinado, louros ornamentais nos cantos com pedras âmbar-rubi e tríade de raios de luz sobre a crista.',
    frameRarity: 'Épica',
    achievementId: 'ach-dev-donor-l5',
    achievementTitle: 'Benfeitor',
    achievementDescription:
      'Homenageia quem soma R$ 200 em doações verificadas, impulsionando estudos gratuitos para milhares de leitores.',
    achievementRarity: 'Rara',
    achievementIcon: 'laurel_chalice',
    palette: {
      primary: '#E6B26C',
      secondary: '#FFF4DC',
      accent: '#CE6B63',
      glow: '#E6B26C56',
      innerTrack: '#261419',
      badgeBg: '#3B1B20',
      badgeEnd: '#5F2B30',
      badgeText: '#FFF4E0',
    },
  },
  {
    level: 6,
    roman: 'VI',
    tierKey: 'doador_6',
    label: 'Doador VI',
    hallmarkLabel: 'DOADOR VI',
    minAmountCents: 50000, // R$ 500,00
    minAmountBrlLabel: 'R$ 500',
    frameId: 'frame:donor:level_6',
    frameName: 'Ateliê Luminoso',
    frameDescription:
      'Aro iluminado com borda de aura discreta, medalhões rendados nos cantos, arabescos laterais esculpidos e crista radiante de cinco raios.',
    frameRarity: 'Épica',
    achievementId: 'ach-dev-donor-l6',
    achievementTitle: 'Grande Benfeitor',
    achievementDescription:
      'Celebra R$ 500 acumulados em doações verificadas, fortalecendo de forma duradoura a missão de formação cristã.',
    achievementRarity: 'Épica',
    achievementIcon: 'radiant_arch',
    palette: {
      primary: '#E9BC62',
      secondary: '#FFF6DE',
      accent: '#D97757',
      glow: '#E9BC6262',
      innerTrack: '#21161C',
      badgeBg: '#351D17',
      badgeEnd: '#5C3120',
      badgeText: '#FFF6E2',
    },
  },
  {
    level: 7,
    roman: 'VII',
    tierKey: 'doador_7',
    label: 'Doador VII',
    hallmarkLabel: 'DOADOR VII',
    minAmountCents: 100000, // R$ 1.000,00
    minAmountBrlLabel: 'R$ 1.000',
    frameId: 'frame:donor:level_7',
    frameName: 'Arco Catedral',
    frameDescription:
      'Arquitetura escalonada inspirada em arcos clássicos de santuário, filete interno perolado, ramos duplos de oliveira e coroa elevada com gemas laterais.',
    frameRarity: 'Lendária',
    achievementId: 'ach-dev-donor-l7',
    achievementTitle: 'Patrocinador',
    achievementDescription:
      'Reconhecimento nobre por atingir R$ 1.000 em contribuições verificadas acumuladas em favor do Tevok.',
    achievementRarity: 'Épica',
    achievementIcon: 'beacon_crest',
    palette: {
      primary: '#EBBF58',
      secondary: '#FFF8E4',
      accent: '#B84A4A',
      glow: '#EBBF586E',
      innerTrack: '#211218',
      badgeBg: '#39151C',
      badgeEnd: '#63252C',
      badgeText: '#FFF8E6',
    },
  },
  {
    level: 8,
    roman: 'VIII',
    tierKey: 'doador_8',
    label: 'Doador VIII',
    hallmarkLabel: 'DOADOR VIII',
    minAmountCents: 200000, // R$ 2.000,00
    minAmountBrlLabel: 'R$ 2.000',
    frameId: 'frame:donor:level_8',
    frameName: 'Auréola do Guardião',
    frameDescription:
      'Duplo trilho em ouro brunido e rubi borgonha profundo com rosetas barrocas esculpidas, arcos de auréola flutuantes e coração alado luminoso.',
    frameRarity: 'Lendária',
    achievementId: 'ach-dev-donor-l8',
    achievementTitle: 'Guardião do TEVOK',
    achievementDescription:
      'Dedicada aos mantenedores que somaram R$ 2.000 verificados, zelando pela continuidade e independência do projeto.',
    achievementRarity: 'Lendária',
    achievementIcon: 'guardian_wings',
    palette: {
      primary: '#F0C764',
      secondary: '#FFF9E8',
      accent: '#9E3144',
      glow: '#F0C76478',
      innerTrack: '#1E0E16',
      badgeBg: '#320F1C',
      badgeEnd: '#5B1A2D',
      badgeText: '#FFF9E8',
    },
  },
  {
    level: 9,
    roman: 'IX',
    tierKey: 'doador_9',
    label: 'Doador IX',
    hallmarkLabel: 'DOADOR IX',
    minAmountCents: 500000, // R$ 5.000,00
    minAmountBrlLabel: 'R$ 5.000',
    frameId: 'frame:donor:level_9',
    frameName: 'Santuário Imperial',
    frameDescription:
      'Tríade rara em marfim pérola, ouro antigo e granada real com meridiano pontilhado celestial, colunas duplas de louro e gemas e resplendor solar imperial.',
    frameRarity: 'Mítica',
    achievementId: 'ach-dev-donor-l9',
    achievementTitle: 'Benemérito',
    achievementDescription:
      'Condecoração rara concedida ao alcançar R$ 5.000 em doações verificadas acumuladas em prol da obra educacional.',
    achievementRarity: 'Lendária',
    achievementIcon: 'imperial_seal',
    palette: {
      primary: '#F2CE6C',
      secondary: '#FFFDF5',
      accent: '#B5384B',
      glow: '#F2CE6C86',
      innerTrack: '#1C0D15',
      badgeBg: '#2C101B',
      badgeEnd: '#5B2230',
      badgeText: '#FFFDF4',
    },
  },
  {
    level: 10,
    roman: 'X',
    tierKey: 'doador_10',
    label: 'Doador X',
    hallmarkLabel: 'LEGADO · DOADOR X',
    minAmountCents: 1000000, // R$ 10.000,00
    minAmountBrlLabel: 'R$ 10.000',
    frameId: 'frame:donor:level_10',
    frameName: 'Legado TEVOK',
    frameDescription:
      'Obra máxima da filantropia no Tevok: triplo bisel em ouro herança, marfim diamante e esmalte âmbar real, auréola celestial pulsante, coroas barrocas nos cantos, asas completas de oliveira estelar e coroa suprema do Legado.',
    frameRarity: 'Mítica',
    achievementId: 'ach-dev-donor-l10',
    achievementTitle: 'Legado TEVOK',
    achievementDescription:
      'A honra mais elevada de generosidade do Tevok, conferida a quem alcançou R$ 10.000 ou mais em contribuições verificadas acumuladas.',
    achievementRarity: 'Lendária',
    achievementIcon: 'legacy_halo',
    palette: {
      primary: '#F7D774',
      secondary: '#FFFFFF',
      accent: '#D4574A',
      glow: '#F7D7749E',
      innerTrack: '#160C16',
      badgeBg: '#210F1D',
      badgeEnd: '#542A1B',
      badgeText: '#FFFDF2',
    },
  },
];

export const DONOR_TIER_BY_LEVEL = new Map<number, DonorTierSpec>(
  DONOR_TIERS.map((tier) => [tier.level, tier]),
);

export const DONOR_TIER_BY_KEY = new Map<string, DonorTierSpec>(
  DONOR_TIERS.map((tier) => [tier.tierKey, tier]),
);

export const DONOR_TIER_BY_ACHIEVEMENT_ID = new Map<string, DonorTierSpec>(
  DONOR_TIERS.map((tier) => [tier.achievementId, tier]),
);

export const DONOR_TIER_BY_FRAME_ID = new Map<string, DonorTierSpec>(
  DONOR_TIERS.map((tier) => [tier.frameId, tier]),
);

export const DONOR_ACHIEVEMENT_IDS: readonly string[] = DONOR_TIERS.map((t) => t.achievementId);

export const DONOR_ACHIEVEMENT_ID_SET = new Set<string>(DONOR_ACHIEVEMENT_IDS);

export const DONOR_FRAME_ID_SET = new Set<string>(DONOR_TIERS.map((t) => t.frameId));

/**
 * Formats integer centavos cleanly into Brazilian Real currency string (e.g. 1999 -> "R$ 19,99").
 */
export function formatBrlFromCents(cents: number): string {
  const safe = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
  return (safe / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: safe % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Safely parses a BRL user input (e.g. "20", "19,99", "1.000,50") into integer centavos.
 * Returns null if invalid, negative, zero, or above sanity cap (R$ 10.000.000).
 */
export function parseBrlInputToCents(raw: string | number): number | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return null;
    const cents = Math.round(raw * 100);
    return cents >= 1 && cents <= 1_000_000_000 ? cents : null;
  }
  const trimmed = raw.trim().replace(/^R\$\s*/i, '').replace(/\s+/g, '');
  if (!trimmed) return null;
  let normalized = trimmed;
  if (normalized.includes(',') && normalized.includes('.')) {
    normalized = normalized.replace(/\./g, '').replace(',', '.');
  } else if (normalized.includes(',')) {
    normalized = normalized.replace(',', '.');
  }
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  const cents = Math.round(parsed * 100);
  return cents >= 1 && cents <= 1_000_000_000 ? cents : null;
}

/**
 * Normalizes a transaction/provider reference string into a deterministic deduplication key.
 * Prevents the same transaction from ever being counted twice regardless of casing or spaces.
 */
export function normalizeDonationProviderRef(providerRef: string): string {
  return providerRef.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 96);
}

/**
 * Produces a deterministic Firestore document ID derived from normalized `providerRef`
 * so duplicate submissions collide idempotently on the exact same document ID.
 */
export function buildDeterministicDonationDocId(providerRef: string): string {
  const normalized = normalizeDonationProviderRef(providerRef);
  const slug = normalized
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  // Deterministic FNV-1a 32-bit hash ensures distinct punctuation refs never collide
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0');
  return `don_${slug || 'ref'}_${hex}`.slice(0, 120);
}

export interface DonationLedgerEntryLike {
  readonly amountCents?: number;
  readonly status: 'pending' | 'verified' | 'refunded' | 'revoked';
  readonly providerRef?: string;
  readonly donorTier?: string;
}

/**
 * Computes the cumulative total in integer centavos across ALL valid, confirmed,
 * non-refunded, non-revoked donations, with strict deduplication by `providerRef`.
 *
 * Backward compatibility: legacy v0.6.5 verified records written without `amountCents`
 * default cleanly to `100` centavos (R$ 1,00 -> Doador I) so existing donors never lose recognition.
 */
export function computeCumulativeVerifiedDonationsCents(
  records: readonly DonationLedgerEntryLike[],
): number {
  const seenRefs = new Set<string>();
  let total = 0;

  for (const rec of records) {
    if (rec.status !== 'verified') continue;
    const rawRef = typeof rec.providerRef === 'string' ? rec.providerRef : '';
    const refKey = rawRef ? normalizeDonationProviderRef(rawRef) : '';
    if (refKey) {
      if (seenRefs.has(refKey)) continue;
      seenRefs.add(refKey);
    }

    const cents =
      typeof rec.amountCents === 'number' && Number.isFinite(rec.amountCents)
        ? Math.max(0, Math.round(rec.amountCents))
        : 100; // Legacy v0.6.5 verified records without explicit amountCents map safely to R$ 1 (Doador I)
    total += cents;
  }

  return total;
}

/**
 * Resolves the highest Donor level (`0` = not a donor, `1..10` = `Doador I..X`)
 * strictly from cumulative verified centavos.
 */
export function resolveDonorLevelFromTotalCents(totalCents: number): 0 | DonorLevelNumber {
  const safe = Number.isFinite(totalCents) ? Math.max(0, Math.floor(totalCents)) : 0;
  let reached: 0 | DonorLevelNumber = 0;
  for (const tier of DONOR_TIERS) {
    if (safe >= tier.minAmountCents) {
      reached = tier.level;
    } else {
      break;
    }
  }
  return reached;
}

/**
 * Returns the DonorTierSpec for a given level (`1..10`), or null for `0`.
 */
export function getDonorTierSpec(level: number | null | undefined): DonorTierSpec | null {
  if (typeof level !== 'number' || !Number.isFinite(level)) return null;
  return DONOR_TIER_BY_LEVEL.get(Math.floor(level)) ?? null;
}

/**
 * Resolves the next donor tier above the current cumulative total (null when at Doador X).
 */
export function resolveNextDonorTier(totalCents: number): {
  nextTier: DonorTierSpec | null;
  remainingCents: number;
  progressPercent: number;
} {
  const level = resolveDonorLevelFromTotalCents(totalCents);
  if (level >= 10) {
    return { nextTier: null, remainingCents: 0, progressPercent: 100 };
  }
  const currentMin = level === 0 ? 0 : (DONOR_TIER_BY_LEVEL.get(level)?.minAmountCents ?? 0);
  const nextTier = DONOR_TIER_BY_LEVEL.get(level + 1) ?? null;
  if (!nextTier) {
    return { nextTier: null, remainingCents: 0, progressPercent: 100 };
  }
  const span = Math.max(1, nextTier.minAmountCents - currentMin);
  const progress = Math.max(0, Math.min(100, Math.round(((totalCents - currentMin) / span) * 100)));
  return {
    nextTier,
    remainingCents: Math.max(0, nextTier.minAmountCents - Math.max(0, Math.floor(totalCents))),
    progressPercent: progress,
  };
}

/**
 * Resolves all unlocked donor achievement IDs cascading from level `1` up to `reachedLevel`.
 * Example: reaching `Doador IV` unlocks `Primeiro Gesto`, `Generosidade`, `Colaborador`, and `Apoiador`.
 */
export function resolveUnlockedDonorAchievementIds(
  reachedLevel: 0 | DonorLevelNumber,
): string[] {
  if (reachedLevel < 1) return [];
  return DONOR_TIERS.filter((tier) => tier.level <= reachedLevel).map((tier) => tier.achievementId);
}

/**
 * Resolves all unlocked donor frame IDs cascading from level `1` up to `reachedLevel`.
 */
export function resolveUnlockedDonorFrameIds(
  reachedLevel: 0 | DonorLevelNumber,
): string[] {
  if (reachedLevel < 1) return [];
  return DONOR_TIERS.filter((tier) => tier.level <= reachedLevel).map((tier) => tier.frameId);
}

/**
 * Recomputes the exact sanitized `/user_recognitions/{uid}` `awardIds` after a verified donation
 * is added, refunded, or revoked — STRICTLY preserving all non-donor community awards!
 */
export function reconcileDonorAwardIds(
  existingAwardIds: readonly string[],
  newReachedLevel: 0 | DonorLevelNumber,
): string[] {
  const nonDonorAwards = existingAwardIds.filter((id) => !DONOR_ACHIEVEMENT_ID_SET.has(id));
  const donorAwards = resolveUnlockedDonorAchievementIds(newReachedLevel);
  const out: string[] = [];
  const seen = new Set<string>();
  for (const id of [...nonDonorAwards, ...donorAwards]) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/**
 * Checks whether a given `recognitionSet` qualifies for a specific donor tier level.
 * Reaching a higher tier (`level M > N`) automatically satisfies lower tier `N` as well
 * so cascading unlocks always remain consistent.
 */
export function hasVerifiedDonorRecognitionForLevel(
  recognitionSet: ReadonlySet<string>,
  requiredLevel: DonorLevelNumber,
): boolean {
  for (const tier of DONOR_TIERS) {
    if (tier.level >= requiredLevel && recognitionSet.has(tier.achievementId)) {
      return true;
    }
  }
  return false;
}
