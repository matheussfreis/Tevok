import { BibleBookMeta, TranslationId } from '../types/teolearn';
import {
  getTranslationBlockReason,
  isRemoteTranslationFetchEnabled,
} from '../services/adminConfigService';
import { recordSessionLog } from '../services/runtimeLogger';

export interface BibleTranslationMeta {
  id: TranslationId;
  short: string;
  label: string;
  style: 'Equivalência formal' | 'Equivalência dinâmica' | 'Linguagem contemporânea' | 'Tradição clássica';
  description: string;
  recommendedFor: string;
  bundledOffline: boolean;
  fileName: string;
}

/**
 * All 21 Portuguese full 66-book translations are loaded exclusively from external open databases
 * (thiagobodruk/bible via jsDelivr CDN + GitHub Raw mirror) and cached permanently in IndexedDB after download.
 */
export const ALL_TRANSLATIONS: BibleTranslationMeta[] = [
  {
    id: 'kja',
    short: 'KJA',
    label: 'King James Atualizada',
    style: 'Equivalência formal',
    description: 'Tradução padrão do Tevok. Mantém fidelidade aos textos originais com português claro e reverente.',
    recommendedFor: 'Padrão recomendado para leitura diária, estudo e memorização.',
    bundledOffline: false,
    fileName: 'pt_kja.json',
  },
  {
    id: 'nvi',
    short: 'NVI',
    label: 'Nova Versão Internacional',
    style: 'Equivalência dinâmica',
    description: 'Equilibra fidelidade aos textos originais com leitura natural em português atual.',
    recommendedFor: 'Recomendada para iniciantes e leitura diária contínua.',
    bundledOffline: false,
    fileName: 'pt_nvi.json',
  },
  {
    id: 'arc',
    short: 'ARC',
    label: 'Almeida Revista e Corrigida',
    style: 'Tradição clássica',
    description: 'Tradução clássica tradicional em português, amplamente usada em igrejas e cultos.',
    recommendedFor: 'Ideal para quem prefere o vocabulário tradicional e memorização.',
    bundledOffline: false,
    fileName: 'pt_arc.json',
  },
  {
    id: 'ara',
    short: 'ARA',
    label: 'Almeida Revista e Atualizada',
    style: 'Equivalência formal',
    description: 'Combina linguagem clássica revisada com abordagem mais literal aos originais.',
    recommendedFor: 'Ótima para estudo aprofundado e comparação textual.',
    bundledOffline: false,
    fileName: 'pt_ara.json',
  },
  {
    id: 'acf',
    short: 'ACF',
    label: 'Almeida Corrigida Fiel',
    style: 'Tradição clássica',
    description: 'Baseada no Textus Receptus, preservando estrutura e vocabulário tradicionais.',
    recommendedFor: 'Leitores que preferem a tradição textual clássica.',
    bundledOffline: false,
    fileName: 'pt_acf.json',
  },
  {
    id: 'naa',
    short: 'NAA',
    label: 'Nova Almeida Atualizada',
    style: 'Equivalência formal',
    description: 'Revisão atual da Almeida que preserva precisão literal com vocabulário moderno.',
    recommendedFor: 'Equilíbrio entre fidelidade literal e clareza atual.',
    bundledOffline: false,
    fileName: 'pt_naa.json',
  },
  {
    id: 'ntlh',
    short: 'NTLH',
    label: 'Nova Tradução na Linguagem de Hoje',
    style: 'Linguagem contemporânea',
    description: 'Linguagem simples, direta e cotidiana, feita para compreensão imediata.',
    recommendedFor: 'Excelente para quem está começando a ler a Bíblia agora.',
    bundledOffline: false,
    fileName: 'pt_ntlh.json',
  },
  {
    id: 'nvt',
    short: 'NVT',
    label: 'Nova Versão Transformadora',
    style: 'Equivalência dinâmica',
    description: 'Texto fluido e contemporâneo que prioriza clareza de sentido sem perder fidelidade.',
    recommendedFor: 'Leitura devocional, corrida e estudos em grupo.',
    bundledOffline: false,
    fileName: 'pt_nvt.json',
  },
  {
    id: 'a21',
    short: 'A21',
    label: 'Almeida Século 21',
    style: 'Equivalência formal',
    description: 'Atualização da tradição Almeida para o português contemporâneo com enfoque formal.',
    recommendedFor: 'Estudo detalhado e leitura expositiva.',
    bundledOffline: false,
    fileName: 'pt_a21.json',
  },
  {
    id: 'aa',
    short: 'AA',
    label: 'Almeida Revisada Imprensa Bíblica',
    style: 'Tradição clássica',
    description: 'Edição clássica da tradição Almeida com vocabulário tradicional.',
    recommendedFor: 'Referência histórica e consulta comparada.',
    bundledOffline: false,
    fileName: 'pt_aa.json',
  },
  {
    id: 'bkj',
    short: 'BKJ',
    label: 'Bíblia King James Fiel 1611',
    style: 'Tradição clássica',
    description: 'Tradução em português ligada à linhagem clássica da King James.',
    recommendedFor: 'Comparação textual com a tradição clássica.',
    bundledOffline: false,
    fileName: 'pt_bkj.json',
  },
  {
    id: 'nbv',
    short: 'NBV',
    label: 'Nova Bíblia Viva',
    style: 'Linguagem contemporânea',
    description: 'Estilo narrativo acessível que facilita a leitura contínua de trechos longos.',
    recommendedFor: 'Leitura corrida de Evangelhos e livros históricos.',
    bundledOffline: false,
    fileName: 'pt_nbv.json',
  },
  {
    id: 'ol',
    short: 'OL',
    label: 'O Livro',
    style: 'Linguagem contemporânea',
    description: 'Abordagem de paráfrase em português atual focada em facilitar a compreensão do sentido.',
    recommendedFor: 'Apoio complementar em leitura paralela.',
    bundledOffline: false,
    fileName: 'pt_ol.json',
  },
  {
    id: 'nvi2011',
    short: 'NVI11',
    label: 'Nova Versão Internacional (2011)',
    style: 'Equivalência dinâmica',
    description: 'Edição revisada da NVI com ajustes de vocabulário em português atual.',
    recommendedFor: 'Comparação direta com a edição clássica da NVI.',
    bundledOffline: false,
    fileName: 'pt_nvi2011.json',
  },
  {
    id: 'rc69',
    short: 'RC69',
    label: 'Almeida Revista e Corrigida (1969)',
    style: 'Tradição clássica',
    description: 'Edição tradicional de 1969 da linhagem Almeida, com português clássico.',
    recommendedFor: 'Estudo histórico das traduções em português.',
    bundledOffline: false,
    fileName: 'pt_rc69.json',
  },
  {
    id: 'tb',
    short: 'TB',
    label: 'Tradução Brasileira',
    style: 'Equivalência formal',
    description: 'Tradução formal histórica produzida no Brasil a partir dos idiomas originais.',
    recommendedFor: 'Análise mais literal e pesquisa histórica.',
    bundledOffline: false,
    fileName: 'pt_tb.json',
  },
  {
    id: 'vfl',
    short: 'VFL',
    label: 'Versão Fácil de Ler',
    style: 'Linguagem contemporânea',
    description: 'Frases curtas e vocabulário simples voltados para máxima acessibilidade.',
    recommendedFor: 'Novos leitores e estudos introdutórios.',
    bundledOffline: false,
    fileName: 'pt_vfl.json',
  },
  {
    id: 'bpt09',
    short: 'BPT09',
    label: 'Bíblia para Todos (2009)',
    style: 'Linguagem contemporânea',
    description: 'Tradução interconfessional em português claro e direto.',
    recommendedFor: 'Leitura acessível e comparação de expressões.',
    bundledOffline: false,
    fileName: 'pt_bpt09.json',
  },
  {
    id: 'avm',
    short: 'AVM',
    label: 'Ave Maria',
    style: 'Tradição clássica',
    description: 'Tradução católica tradicional em português, útil para leitura comparada.',
    recommendedFor: 'Comparação textual entre tradições.',
    bundledOffline: false,
    fileName: 'pt_avm.json',
  },
  {
    id: 'matos',
    short: 'MATOS',
    label: 'Matos Soares',
    style: 'Tradição clássica',
    description: 'Tradução clássica historicamente baseada na Vulgata Latina.',
    recommendedFor: 'Pesquisa histórica e estudo comparado.',
    bundledOffline: false,
    fileName: 'pt_matos.json',
  },
  {
    id: 'pastoral',
    short: 'PAST',
    label: 'Bíblia Pastoral',
    style: 'Linguagem contemporânea',
    description: 'Linguagem direta e acessível utilizada em leitura comunitária.',
    recommendedFor: 'Leitura simples e comparação de traduções.',
    bundledOffline: false,
    fileName: 'pt_pastoral.json',
  },
];

export const FULL_BIBLE_BOOKS: BibleBookMeta[] = [
  // Antigo Testamento (39)
  { id: 'gen', index: 0, name: 'Gênesis', abbrev: 'Gn', jsonAbbrev: 'gn', testament: 'AT', group: 'Pentateuco', chaptersCount: 50 },
  { id: 'exo', index: 1, name: 'Êxodo', abbrev: 'Êx', jsonAbbrev: 'ex', testament: 'AT', group: 'Pentateuco', chaptersCount: 40 },
  { id: 'lev', index: 2, name: 'Levítico', abbrev: 'Lv', jsonAbbrev: 'lv', testament: 'AT', group: 'Pentateuco', chaptersCount: 27 },
  { id: 'num', index: 3, name: 'Números', abbrev: 'Nm', jsonAbbrev: 'nm', testament: 'AT', group: 'Pentateuco', chaptersCount: 36 },
  { id: 'deu', index: 4, name: 'Deuteronômio', abbrev: 'Dt', jsonAbbrev: 'dt', testament: 'AT', group: 'Pentateuco', chaptersCount: 34 },
  { id: 'jos', index: 5, name: 'Josué', abbrev: 'Js', jsonAbbrev: 'js', testament: 'AT', group: 'Históricos', chaptersCount: 24 },
  { id: 'jdg', index: 6, name: 'Juízes', abbrev: 'Jz', jsonAbbrev: 'jz', testament: 'AT', group: 'Históricos', chaptersCount: 21 },
  { id: 'rut', index: 7, name: 'Rute', abbrev: 'Rt', jsonAbbrev: 'rt', testament: 'AT', group: 'Históricos', chaptersCount: 4 },
  { id: '1sa', index: 8, name: '1 Samuel', abbrev: '1Sm', jsonAbbrev: '1sm', testament: 'AT', group: 'Históricos', chaptersCount: 31 },
  { id: '2sa', index: 9, name: '2 Samuel', abbrev: '2Sm', jsonAbbrev: '2sm', testament: 'AT', group: 'Históricos', chaptersCount: 24 },
  { id: '1ki', index: 10, name: '1 Reis', abbrev: '1Rs', jsonAbbrev: '1rs', testament: 'AT', group: 'Históricos', chaptersCount: 22 },
  { id: '2ki', index: 11, name: '2 Reis', abbrev: '2Rs', jsonAbbrev: '2rs', testament: 'AT', group: 'Históricos', chaptersCount: 25 },
  { id: '1ch', index: 12, name: '1 Crônicas', abbrev: '1Cr', jsonAbbrev: '1cr', testament: 'AT', group: 'Históricos', chaptersCount: 29 },
  { id: '2ch', index: 13, name: '2 Crônicas', abbrev: '2Cr', jsonAbbrev: '2cr', testament: 'AT', group: 'Históricos', chaptersCount: 36 },
  { id: 'ezr', index: 14, name: 'Esdras', abbrev: 'Ed', jsonAbbrev: 'ed', testament: 'AT', group: 'Históricos', chaptersCount: 10 },
  { id: 'neh', index: 15, name: 'Neemias', abbrev: 'Ne', jsonAbbrev: 'ne', testament: 'AT', group: 'Históricos', chaptersCount: 13 },
  { id: 'est', index: 16, name: 'Ester', abbrev: 'Et', jsonAbbrev: 'et', testament: 'AT', group: 'Históricos', chaptersCount: 10 },
  { id: 'job', index: 17, name: 'Jó', abbrev: 'Jó', jsonAbbrev: 'jó', testament: 'AT', group: 'Poéticos', chaptersCount: 42 },
  { id: 'psa', index: 18, name: 'Salmos', abbrev: 'Sl', jsonAbbrev: 'sl', testament: 'AT', group: 'Poéticos', chaptersCount: 150 },
  { id: 'pro', index: 19, name: 'Provérbios', abbrev: 'Pv', jsonAbbrev: 'pv', testament: 'AT', group: 'Poéticos', chaptersCount: 31 },
  { id: 'ecc', index: 20, name: 'Eclesiastes', abbrev: 'Ec', jsonAbbrev: 'ec', testament: 'AT', group: 'Poéticos', chaptersCount: 12 },
  { id: 'sng', index: 21, name: 'Cantares', abbrev: 'Ct', jsonAbbrev: 'ct', testament: 'AT', group: 'Poéticos', chaptersCount: 8 },
  { id: 'isa', index: 22, name: 'Isaías', abbrev: 'Is', jsonAbbrev: 'is', testament: 'AT', group: 'Profetas Maiores', chaptersCount: 66 },
  { id: 'jer', index: 23, name: 'Jeremias', abbrev: 'Jr', jsonAbbrev: 'jr', testament: 'AT', group: 'Profetas Maiores', chaptersCount: 52 },
  { id: 'lam', index: 24, name: 'Lamentações', abbrev: 'Lm', jsonAbbrev: 'lm', testament: 'AT', group: 'Profetas Maiores', chaptersCount: 5 },
  { id: 'ezk', index: 25, name: 'Ezequiel', abbrev: 'Ez', jsonAbbrev: 'ez', testament: 'AT', group: 'Profetas Maiores', chaptersCount: 48 },
  { id: 'dan', index: 26, name: 'Daniel', abbrev: 'Dn', jsonAbbrev: 'dn', testament: 'AT', group: 'Profetas Maiores', chaptersCount: 12 },
  { id: 'hos', index: 27, name: 'Oséias', abbrev: 'Os', jsonAbbrev: 'os', testament: 'AT', group: 'Profetas Menores', chaptersCount: 14 },
  { id: 'jol', index: 28, name: 'Joel', abbrev: 'Jl', jsonAbbrev: 'jl', testament: 'AT', group: 'Profetas Menores', chaptersCount: 3 },
  { id: 'amo', index: 29, name: 'Amós', abbrev: 'Am', jsonAbbrev: 'am', testament: 'AT', group: 'Profetas Menores', chaptersCount: 9 },
  { id: 'oba', index: 30, name: 'Obadias', abbrev: 'Ob', jsonAbbrev: 'ob', testament: 'AT', group: 'Profetas Menores', chaptersCount: 1 },
  { id: 'jon', index: 31, name: 'Jonas', abbrev: 'Jn', jsonAbbrev: 'jn', testament: 'AT', group: 'Profetas Menores', chaptersCount: 4 },
  { id: 'mic', index: 32, name: 'Miquéias', abbrev: 'Mq', jsonAbbrev: 'mq', testament: 'AT', group: 'Profetas Menores', chaptersCount: 7 },
  { id: 'nam', index: 33, name: 'Naum', abbrev: 'Na', jsonAbbrev: 'na', testament: 'AT', group: 'Profetas Menores', chaptersCount: 3 },
  { id: 'hab', index: 34, name: 'Habacuque', abbrev: 'Hc', jsonAbbrev: 'hc', testament: 'AT', group: 'Profetas Menores', chaptersCount: 3 },
  { id: 'zep', index: 35, name: 'Sofonias', abbrev: 'Sf', jsonAbbrev: 'sf', testament: 'AT', group: 'Profetas Menores', chaptersCount: 3 },
  { id: 'hag', index: 36, name: 'Ageu', abbrev: 'Ag', jsonAbbrev: 'ag', testament: 'AT', group: 'Profetas Menores', chaptersCount: 2 },
  { id: 'zec', index: 37, name: 'Zacarias', abbrev: 'Zc', jsonAbbrev: 'zc', testament: 'AT', group: 'Profetas Menores', chaptersCount: 14 },
  { id: 'mal', index: 38, name: 'Malaquias', abbrev: 'Ml', jsonAbbrev: 'ml', testament: 'AT', group: 'Profetas Menores', chaptersCount: 4 },
  // Novo Testamento (27)
  { id: 'mat', index: 39, name: 'Mateus', abbrev: 'Mt', jsonAbbrev: 'mt', testament: 'NT', group: 'Evangelhos', chaptersCount: 28 },
  { id: 'mrk', index: 40, name: 'Marcos', abbrev: 'Mc', jsonAbbrev: 'mc', testament: 'NT', group: 'Evangelhos', chaptersCount: 16 },
  { id: 'luk', index: 41, name: 'Lucas', abbrev: 'Lc', jsonAbbrev: 'lc', testament: 'NT', group: 'Evangelhos', chaptersCount: 24 },
  { id: 'jhn', index: 42, name: 'João', abbrev: 'Jo', jsonAbbrev: 'jo', testament: 'NT', group: 'Evangelhos', chaptersCount: 21 },
  { id: 'act', index: 43, name: 'Atos', abbrev: 'At', jsonAbbrev: 'atos', testament: 'NT', group: 'Histórico', chaptersCount: 28 },
  { id: 'rom', index: 44, name: 'Romanos', abbrev: 'Rm', jsonAbbrev: 'rm', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 16 },
  { id: '1co', index: 45, name: '1 Coríntios', abbrev: '1Co', jsonAbbrev: '1co', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 16 },
  { id: '2co', index: 46, name: '2 Coríntios', abbrev: '2Co', jsonAbbrev: '2co', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 13 },
  { id: 'gal', index: 47, name: 'Gálatas', abbrev: 'Gl', jsonAbbrev: 'gl', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 6 },
  { id: 'eph', index: 48, name: 'Efésios', abbrev: 'Ef', jsonAbbrev: 'ef', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 6 },
  { id: 'php', index: 49, name: 'Filipenses', abbrev: 'Fp', jsonAbbrev: 'fp', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 4 },
  { id: 'col', index: 50, name: 'Colossenses', abbrev: 'Cl', jsonAbbrev: 'cl', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 4 },
  { id: '1th', index: 51, name: '1 Tessalonicenses', abbrev: '1Ts', jsonAbbrev: '1ts', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 5 },
  { id: '2th', index: 52, name: '2 Tessalonicenses', abbrev: '2Ts', jsonAbbrev: '2ts', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 3 },
  { id: '1ti', index: 53, name: '1 Timóteo', abbrev: '1Tm', jsonAbbrev: '1tm', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 6 },
  { id: '2ti', index: 54, name: '2 Timóteo', abbrev: '2Tm', jsonAbbrev: '2tm', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 4 },
  { id: 'tit', index: 55, name: 'Tito', abbrev: 'Tt', jsonAbbrev: 'tt', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 3 },
  { id: 'phm', index: 56, name: 'Filemom', abbrev: 'Fm', jsonAbbrev: 'fm', testament: 'NT', group: 'Cartas Paulinas', chaptersCount: 1 },
  { id: 'heb', index: 57, name: 'Hebreus', abbrev: 'Hb', jsonAbbrev: 'hb', testament: 'NT', group: 'Cartas Gerais', chaptersCount: 13 },
  { id: 'jas', index: 58, name: 'Tiago', abbrev: 'Tg', jsonAbbrev: 'tg', testament: 'NT', group: 'Cartas Gerais', chaptersCount: 5 },
  { id: '1pe', index: 59, name: '1 Pedro', abbrev: '1Pe', jsonAbbrev: '1pe', testament: 'NT', group: 'Cartas Gerais', chaptersCount: 5 },
  { id: '2pe', index: 60, name: '2 Pedro', abbrev: '2Pe', jsonAbbrev: '2pe', testament: 'NT', group: 'Cartas Gerais', chaptersCount: 3 },
  { id: '1jn', index: 61, name: '1 João', abbrev: '1Jo', jsonAbbrev: '1jo', testament: 'NT', group: 'Cartas Gerais', chaptersCount: 5 },
  { id: '2jn', index: 62, name: '2 João', abbrev: '2Jo', jsonAbbrev: '2jo', testament: 'NT', group: 'Cartas Gerais', chaptersCount: 1 },
  { id: '3jn', index: 63, name: '3 João', abbrev: '3Jo', jsonAbbrev: '3jo', testament: 'NT', group: 'Cartas Gerais', chaptersCount: 1 },
  { id: 'jud', index: 64, name: 'Judas', abbrev: 'Jd', jsonAbbrev: 'jd', testament: 'NT', group: 'Cartas Gerais', chaptersCount: 1 },
  { id: 'rev', index: 65, name: 'Apocalipse', abbrev: 'Ap', jsonAbbrev: 'ap', testament: 'NT', group: 'Profético', chaptersCount: 22 },
];

export interface RawBibleBook {
  abbrev: string;
  name: string;
  chapters: string[][];
}

export type RawBibleData = RawBibleBook[];

const BIBLE_DB_NAME = 'teolearn_bibles_cache';
const BIBLE_STORE = 'translations';
const REMOTE_MIRRORS = [
  'https://cdn.jsdelivr.net/gh/thiagobodruk/bible@master/json/',
  'https://raw.githubusercontent.com/thiagobodruk/bible/master/json/',
];

const memoryCache = new Map<TranslationId, RawBibleData>();
const inflight = new Map<TranslationId, Promise<RawBibleData>>();

function openBibleCacheDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(BIBLE_DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(BIBLE_STORE)) {
          req.result.createObjectStore(BIBLE_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readCachedTranslation(id: TranslationId): Promise<RawBibleData | null> {
  const db = await openBibleCacheDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(BIBLE_STORE, 'readonly');
      const req = tx.objectStore(BIBLE_STORE).get(id);
      req.onsuccess = () => resolve((req.result as RawBibleData) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeCachedTranslation(id: TranslationId, data: RawBibleData): Promise<void> {
  const db = await openBibleCacheDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(BIBLE_STORE, 'readwrite');
      tx.objectStore(BIBLE_STORE).put(data, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getCachedTranslationIds(): Promise<TranslationId[]> {
  const db = await openBibleCacheDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(BIBLE_STORE, 'readonly');
      const req = tx.objectStore(BIBLE_STORE).getAllKeys();
      req.onsuccess = () => {
        const stored = (req.result ?? []).map(String) as TranslationId[];
        resolve(Array.from(new Set(stored)));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

function parseRawBible(text: string): RawBibleData {
  const cleaned = text.replace(/^\uFEFF/, '');
  const data = JSON.parse(cleaned) as RawBibleData;
  if (!Array.isArray(data) || data.length < 66) {
    throw new Error('Formato de Bíblia inválido ou incompleto.');
  }
  return data;
}

export class TranslationBlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TranslationBlockedError';
  }
}

export async function loadBibleTranslation(
  id: TranslationId,
  scope: 'bibleTexts' | 'terms' | 'specificModules' = 'bibleTexts',
): Promise<RawBibleData> {
  const cachedMem = memoryCache.get(id);
  if (cachedMem) return cachedMem;

  const existingPromise = inflight.get(id);
  if (existingPromise) return existingPromise;

  const meta = ALL_TRANSLATIONS.find((t) => t.id === id) ?? ALL_TRANSLATIONS[0];

  const promise = (async () => {
    // 1. Check IndexedDB cache first (permanently cached after external download)
    const idbData = await readCachedTranslation(meta.id);
    if (idbData && idbData.length >= 66) {
      memoryCache.set(meta.id, idbData);
      return idbData;
    }

    // 2. Enforce global admin lock (full or granular) on new remote translation downloads
    if (!isRemoteTranslationFetchEnabled(scope)) {
      const reason = getTranslationBlockReason();
      recordSessionLog({
        category: 'translation',
        module: 'bibleLibrary',
        severity: 'warn',
        message: `Download remoto de ${meta.short} bloqueado pela configuração administrativa.`,
      });
      throw new TranslationBlockedError(reason);
    }

    // 3. Fetch exclusively from external Bible databases (jsDelivr CDN -> GitHub Raw fallback)
    let lastError: Error | null = null;
    for (const mirror of REMOTE_MIRRORS) {
      try {
        const res = await fetch(`${mirror}${meta.fileName}`);
        if (!res.ok) continue;
        const data = parseRawBible(await res.text());
        memoryCache.set(meta.id, data);
        void writeCachedTranslation(meta.id, data);
        return data;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }
    recordSessionLog({
      category: 'translation',
      module: 'bibleLibrary',
      severity: 'error',
      message: `Falha ao carregar tradução ${meta.short} das bases externas.`,
      technicalDetails: lastError?.message,
    });
    throw (
      lastError ??
      new Error(`Não foi possível carregar ${meta.short} da base externa. Verifique sua conexão.`)
    );
  })();

  inflight.set(id, promise);
  try {
    return await promise;
  } finally {
    inflight.delete(id);
  }
}

export function parseChapterId(chapterId: string): { book: BibleBookMeta; chapter: number } {
  const [bookId, chStr] = chapterId.split('-');
  const book = FULL_BIBLE_BOOKS.find((b) => b.id === bookId) ?? FULL_BIBLE_BOOKS[42]; // João default
  const num = Number(chStr);
  const chapter = Number.isFinite(num) && num >= 1 && num <= book.chaptersCount ? num : 1;
  return { book, chapter };
}

export function getAdjacentChapterId(chapterId: string, dir: -1 | 1): string | null {
  const { book, chapter } = parseChapterId(chapterId);
  if (dir === 1) {
    if (chapter < book.chaptersCount) return `${book.id}-${chapter + 1}`;
    const nextBook = FULL_BIBLE_BOOKS[book.index + 1];
    return nextBook ? `${nextBook.id}-1` : null;
  }
  if (chapter > 1) return `${book.id}-${chapter - 1}`;
  const prevBook = FULL_BIBLE_BOOKS[book.index - 1];
  return prevBook ? `${prevBook.id}-${prevBook.chaptersCount}` : null;
}

export function getChapterTestamentMap(): Record<string, 'AT' | 'NT'> {
  const map: Record<string, 'AT' | 'NT'> = {};
  for (const b of FULL_BIBLE_BOOKS) {
    for (let c = 1; c <= b.chaptersCount; c++) {
      map[`${b.id}-${c}`] = b.testament;
    }
  }
  return map;
}

export interface FullBibleSearchHit {
  chapterId: string;
  bookName: string;
  testament: 'AT' | 'NT';
  chapter: number;
  verseNumber: number;
  reference: string;
  text: string;
}

function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function searchFullBible(
  data: RawBibleData,
  query: string,
  scope: 'all' | 'NT' | 'AT' | string = 'all',
  limit = 60
): FullBibleSearchHit[] {
  const q = normalizeSearch(query);
  if (!q) return [];

  const hits: FullBibleSearchHit[] = [];

  for (const book of FULL_BIBLE_BOOKS) {
    if (scope === 'NT' && book.testament !== 'NT') continue;
    if (scope === 'AT' && book.testament !== 'AT') continue;
    if (scope !== 'all' && scope !== 'NT' && scope !== 'AT' && book.id !== scope) continue;

    const rawBook = data[book.index];
    if (!rawBook) continue;
    const normBook = normalizeSearch(book.name);
    const normAbbrev = normalizeSearch(book.abbrev);

    for (let cIdx = 0; cIdx < rawBook.chapters.length; cIdx++) {
      const verses = rawBook.chapters[cIdx];
      const chNum = cIdx + 1;
      const refBase = `${normBook} ${chNum}`;
      const abbrevBase = `${normAbbrev} ${chNum}`;
      const exactChapterMatch = q === refBase || q === abbrevBase;

      for (let vIdx = 0; vIdx < verses.length; vIdx++) {
        const text = verses[vIdx];
        const vNum = vIdx + 1;
        const refMatch = exactChapterMatch || q === `${refBase}:${vNum}` || q === `${abbrevBase}:${vNum}`;
        if (refMatch || (q.length >= 2 && normalizeSearch(text).includes(q))) {
          hits.push({
            chapterId: `${book.id}-${chNum}`,
            bookName: book.name,
            testament: book.testament,
            chapter: chNum,
            verseNumber: vNum,
            reference: `${book.name} ${chNum}:${vNum}`,
            text,
          });
          if (hits.length >= limit) return hits;
        }
      }
    }
  }

  return hits;
}

export const CURATED_READING_PLANS = [
  {
    id: 'plan-evangelhos-4',
    title: 'Os 4 Evangelhos (Recomendação Inicial)',
    recommended: true,
    duration: 'Trilha base · Novo Testamento',
    description:
      'Comece por Jesus! Como Ele cumpriu as promessas do Antigo Testamento e inaugurou a Nova Aliança, ler os Evangelhos primeiro ilumina toda a Bíblia.',
    chapters: ['jhn-1', 'jhn-4', 'mat-5', 'mrk-1', 'luk-15'],
  },
  {
    id: 'plan-nova-alianca',
    title: 'Fundamentos do Novo Testamento',
    recommended: true,
    duration: '6 leituras essenciais',
    description:
      'Dos Evangelhos à Igreja em Atos e às cartas de Paulo: entenda a graça, o Espírito Santo e a vida prática cristã.',
    chapters: ['jhn-3', 'act-2', 'rom-8', '1co-12', '1co-13', 'eph-2'],
  },
  {
    id: 'plan-origens-salmos',
    title: 'Raízes do Antigo Testamento',
    recommended: false,
    duration: '5 passagens-chave',
    description:
      'Criação, confiança no Senhor e promessas messiânicas lidas com a chave interpretativa de Cristo.',
    chapters: ['gen-1', 'gen-12', 'exo-20', 'psa-23', 'isa-53'],
  },
];
