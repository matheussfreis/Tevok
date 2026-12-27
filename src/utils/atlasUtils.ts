import {
  ATLAS_LOCATIONS,
  AtlasCategory,
  AtlasCertainty,
  AtlasLocation,
  AtlasMacroRegion,
  AtlasPeriod,
} from '../data/atlasData';
import { ATLAS_CATEGORY_LABELS } from '../data/atlasExtra';

export const ATLAS_CATEGORY_OPTIONS: Array<{ id: 'all' | AtlasCategory; label: string }> = [
  { id: 'all', label: 'Todas as categorias' },
  ...(Object.entries(ATLAS_CATEGORY_LABELS) as Array<[AtlasCategory, string]>).map(([id, label]) => ({
    id,
    label,
  })),
];

export function getLocationCategory(loc: AtlasLocation): AtlasCategory {
  if (loc.category) return loc.category;
  const id = loc.id.toLowerCase();
  if (id.startsWith('monte_') || id === 'sinai' || id === 'ararate') return 'monte';
  if (id.startsWith('rio_') || id === 'jordao') return 'rio';
  if (id.startsWith('mar_')) return 'mar';
  if (id.startsWith('deserto_')) return 'deserto';
  if (['galileia', 'samaria', 'judeia', 'ponto', 'galacia', 'capadocia', 'asia_provincia', 'bitinia', 'chipre', 'creta', 'malta', 'patmos'].includes(id)) {
    return 'regiao';
  }
  if (['edom', 'moabe'].includes(id)) return 'reino';
  return 'cidade';
}

export const ATLAS_PERIOD_OPTIONS: Array<{ id: 'all' | AtlasPeriod; label: string }> = [
  { id: 'all', label: 'Todos os períodos' },
  { id: 'patriarcas_exodo', label: 'Patriarcas e Êxodo' },
  { id: 'juizes_monarquia', label: 'Juízes e Monarquia' },
  { id: 'exilio_retorno', label: 'Exílio e Retorno' },
  { id: 'evangelhos', label: 'Ministério de Jesus' },
  { id: 'igreja_primitiva', label: 'Igreja Primitiva e Paulo' },
];

export const ATLAS_MACRO_REGION_OPTIONS: Array<{ id: 'all' | AtlasMacroRegion; label: string }> = [
  { id: 'all', label: 'Todas as regiões' },
  { id: 'terra_santa', label: 'Terra Santa (Israel/Judá)' },
  { id: 'siria_fenicia', label: 'Síria e Fenícia' },
  { id: 'asia_menor', label: 'Ásia Menor e Chipre' },
  { id: 'grecia_italia', label: 'Grécia e Itália' },
  { id: 'egito_sinai', label: 'Egito e Sinai' },
  { id: 'mesopotamia_persia', label: 'Mesopotâmia e Pérsia' },
];

const PATRIARCH_EXODUS_IDS = new Set([
  'ur', 'hara', 'siquem', 'betel', 'hebrom', 'berseba', 'gosen', 'menfis',
  'cades', 'sinai', 'edom', 'moabe', 'monte_nebo', 'ararate', 'mar_morto',
  'rio_eufrates', 'rio_tigre', 'rio_nilo', 'mar_vermelho', 'deserto_sinai',
  'deserto_para', 'monte_moria', 'zoa', 'sodoma',
]);

const JUDGES_MONARCHY_IDS = new Set([
  'jerico', 'silo', 'siquem', 'jerusalem', 'belem', 'hebrom', 'samaria', 'da',
  'berseba', 'megido', 'monte_carmelo', 'en_gedi', 'massada', 'gaza', 'tiro',
  'sidom', 'damasco', 'jope', 'ninive', 'petra', 'jordao', 'moabe', 'betel',
  'gibeao', 'laquis', 'jezreel', 'rama', 'asdode', 'gate', 'monte_gerizim',
  'monte_ebal', 'monte_tabor', 'monte_hermom', 'monte_moria', 'imperio_assirio',
  'assur', 'reino_saba', 'rio_eufrates', 'rio_tigre',
]);

const EXILE_RETURN_IDS = new Set([
  'jerusalem', 'carquemis', 'babilonia', 'susa', 'ninive', 'qumran', 'damasco', 'egito', 'menfis',
  'imperio_babilonico', 'imperio_persa', 'ecbatana', 'persepolis', 'tebas', 'rio_eufrates', 'rio_tigre',
]);

const GOSPELS_IDS = new Set([
  'belem', 'nazare', 'cana', 'cafarnaum', 'betsaida', 'magdala', 'galileia',
  'tiberiades', 'cesareia_filipe', 'jordao', 'deserto_judeia', 'jerico', 'jerusalem',
  'betania', 'emaus', 'siquem', 'samaria', 'tiro', 'sidom', 'menfis',
]);

const EARLY_CHURCH_IDS = new Set([
  'jerusalem', 'samaria', 'gaza', 'lida', 'jope', 'cesareia_maritima', 'damasco',
  'antioquia', 'seleucia', 'tarso', 'chipre', 'salamina', 'pafos', 'perge',
  'antioquia_pisidia', 'iconio', 'listra', 'derbe', 'galacia', 'ponto', 'capadocia',
  'asia_provincia', 'bitinia', 'efeso', 'esmirna', 'pergamo', 'tiatira', 'sardes',
  'filadelfia', 'laodiceia', 'hierapolis', 'colossos', 'mileto', 'patmos', 'troade',
  'filipos', 'tessalonica', 'bereia', 'atenas', 'corinto', 'cencreia', 'creta',
  'malta', 'siracusa', 'roma', 'alexandria', 'tiro', 'sidom',
]);

export function getLocationPeriods(loc: AtlasLocation): AtlasPeriod[] {
  const periods: AtlasPeriod[] = [];
  if (PATRIARCH_EXODUS_IDS.has(loc.id)) periods.push('patriarcas_exodo');
  if (JUDGES_MONARCHY_IDS.has(loc.id)) periods.push('juizes_monarquia');
  if (EXILE_RETURN_IDS.has(loc.id)) periods.push('exilio_retorno');
  if (GOSPELS_IDS.has(loc.id)) periods.push('evangelhos');
  if (EARLY_CHURCH_IDS.has(loc.id)) periods.push('igreja_primitiva');
  if (periods.length === 0) {
    if (loc.testament === 'AT') periods.push('juizes_monarquia');
    else if (loc.testament === 'NT') periods.push('igreja_primitiva');
    else periods.push('juizes_monarquia', 'evangelhos');
  }
  return periods;
}

export function getLocationMacroRegion(loc: AtlasLocation): AtlasMacroRegion {
  if (['roma', 'malta', 'siracusa', 'filipos', 'tessalonica', 'bereia', 'atenas', 'corinto', 'cencreia', 'creta'].includes(loc.id)) {
    return 'grecia_italia';
  }
  if (['gosen', 'menfis', 'alexandria', 'cades', 'sinai', 'rio_nilo', 'mar_vermelho', 'deserto_sinai', 'deserto_para', 'tebas', 'zoa'].includes(loc.id)) {
    return 'egito_sinai';
  }
  if (['hara', 'carquemis', 'ninive', 'babilonia', 'ur', 'susa', 'ararate', 'rio_eufrates', 'rio_tigre', 'imperio_assirio', 'imperio_babilonico', 'imperio_persa', 'assur', 'ecbatana', 'persepolis', 'reino_saba'].includes(loc.id)) {
    return 'mesopotamia_persia';
  }
  if (['antioquia', 'seleucia', 'tiro', 'sidom', 'damasco'].includes(loc.id)) {
    return 'siria_fenicia';
  }
  if (
    ['ponto', 'galacia', 'capadocia', 'asia_provincia', 'bitinia', 'patmos', 'efeso',
      'esmirna', 'pergamo', 'tiatira', 'sardes', 'filadelfia', 'laodiceia', 'hierapolis',
      'colossos', 'mileto', 'troade', 'antioquia_pisidia', 'iconio', 'listra', 'derbe',
      'perge', 'tarso', 'chipre', 'salamina', 'pafos'].includes(loc.id)
  ) {
    return 'asia_menor';
  }
  return 'terra_santa';
}

export function getLocationCertainty(loc: AtlasLocation): AtlasCertainty {
  return loc.certainty ?? 'confirmed';
}

export function getCertaintyShortLabel(certainty: AtlasCertainty): 'Confirmada' | 'Tradicional' | 'Hipotética' {
  switch (certainty) {
    case 'debated':
      return 'Hipotética';
    case 'probable':
      return 'Tradicional';
    case 'confirmed':
    default:
      return 'Confirmada';
  }
}

export function getCertaintyLabel(certainty: AtlasCertainty): string {
  switch (certainty) {
    case 'debated':
      return 'Hipotética · Localização debatida';
    case 'probable':
      return 'Tradicional · Identificação provável';
    case 'confirmed':
    default:
      return 'Confirmada · Sítio histórico confirmado';
  }
}

export const ATLAS_CERTAINTY_OPTIONS: Array<{ id: 'all' | AtlasCertainty; label: string }> = [
  { id: 'all', label: 'Todas as classificações' },
  { id: 'confirmed', label: 'Confirmada' },
  { id: 'probable', label: 'Tradicional' },
  { id: 'debated', label: 'Hipotética' },
];

export interface AtlasFilterOptions {
  period: 'all' | AtlasPeriod;
  macroRegion: 'all' | AtlasMacroRegion;
  category?: 'all' | AtlasCategory;
  certainty?: 'all' | AtlasCertainty;
  showCitiesAT: boolean;
  showCitiesNT: boolean;
  showUncertainOnly?: boolean;
  query?: string;
}

export function filterAtlasLocations(
  locations: AtlasLocation[],
  opts: AtlasFilterOptions
): AtlasLocation[] {
  const normQ = (opts.query ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  return locations.filter((loc) => {
    if (loc.testament === 'AT' && !opts.showCitiesAT) return false;
    if (loc.testament === 'NT' && !opts.showCitiesNT) return false;
    if (loc.testament === 'Ambos' && !opts.showCitiesAT && !opts.showCitiesNT) return false;

    if (opts.period !== 'all' && !getLocationPeriods(loc).includes(opts.period)) {
      return false;
    }

    if (opts.macroRegion !== 'all' && getLocationMacroRegion(loc) !== opts.macroRegion) {
      return false;
    }

    if (opts.category && opts.category !== 'all' && getLocationCategory(loc) !== opts.category) {
      return false;
    }

    if (opts.certainty && opts.certainty !== 'all' && getLocationCertainty(loc) !== opts.certainty) {
      return false;
    }

    if (opts.showUncertainOnly && getLocationCertainty(loc) === 'confirmed') {
      return false;
    }

    if (normQ) {
      const hay = [
        loc.name,
        loc.region,
        loc.modernHint ?? '',
        ...(loc.historicalNames ?? []),
        loc.refs,
      ]
        .join(' ')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (!hay.includes(normQ)) return false;
    }

    return true;
  });
}

export function countDebatedLocations(locations: AtlasLocation[] = ATLAS_LOCATIONS): number {
  return locations.filter((l) => getLocationCertainty(l) !== 'confirmed').length;
}

export function getAtlasCertaintyCounts(locations: AtlasLocation[] = ATLAS_LOCATIONS): {
  confirmed: number;
  probable: number;
  debated: number;
} {
  let confirmed = 0;
  let probable = 0;
  let debated = 0;
  for (const loc of locations) {
    const c = getLocationCertainty(loc);
    if (c === 'debated') debated += 1;
    else if (c === 'probable') probable += 1;
    else confirmed += 1;
  }
  return { confirmed, probable, debated };
}
