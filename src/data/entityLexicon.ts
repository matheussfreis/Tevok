import { ORIGINAL_WORDS } from './advancedData';
import { ATLAS_LOCATIONS, AtlasLocation } from './atlasData';
import { BIBLICAL_CHARACTERS, BiblicalCharacter } from './charactersData';

type OriginalWord = (typeof ORIGINAL_WORDS)[number];

export type LexiconEntityKind = 'city' | 'person' | 'original';

export interface OriginalWordLexiconItem {
  key: string;
  word: string;
  language: 'Grego koiné' | 'Hebraico bíblico' | 'Aramaico';
  originalScript: string;
  transliteration: string;
  pronunciation: string;
  meaning: string;
  exampleRef: string;
  moduleWordId?: string;
}

export interface MatchedEntity {
  kind: LexiconEntityKind;
  label: string;
  city?: AtlasLocation;
  person?: BiblicalCharacter;
  original?: OriginalWordLexiconItem;
}

const EXTRA_ORIGINAL_WORDS: OriginalWordLexiconItem[] = [
  {
    key: 'ágape',
    word: 'Ágape',
    language: 'Grego koiné',
    originalScript: 'ἀγάπη',
    transliteration: 'agápē',
    pronunciation: 'á-ga-pê',
    meaning: 'Amor sacrificial, intencional e incondicional, que busca o bem do outro independentemente de retorno; descreve o amor de Deus revelado em Cristo na cruz.',
    exampleRef: 'João 3:16; 1 Coríntios 13',
    moduleWordId: 'orig-agape',
  },
  {
    key: 'agape',
    word: 'Ágape',
    language: 'Grego koiné',
    originalScript: 'ἀγάπη',
    transliteration: 'agápē',
    pronunciation: 'á-ga-pê',
    meaning: 'Amor sacrificial, intencional e incondicional, que busca o bem do outro independentemente de retorno.',
    exampleRef: 'João 3:16; 1 Coríntios 13',
    moduleWordId: 'orig-agape',
  },
  {
    key: 'logos',
    word: 'Logos',
    language: 'Grego koiné',
    originalScript: 'λόγος',
    transliteration: 'lógos',
    pronunciation: 'ló-gos',
    meaning: 'Palavra, razão, mensagem ou expressão divina; em João 1:1 designa o Filho eterno, Jesus Cristo, como a revelação pessoal de Deus.',
    exampleRef: 'João 1:1, 14',
    moduleWordId: 'orig-logos',
  },
  {
    key: 'charis',
    word: 'Charis',
    language: 'Grego koiné',
    originalScript: 'χάρις',
    transliteration: 'cháris',
    pronunciation: 'khá-ris',
    meaning: 'Graça — favor imerecido e generoso concedido por Deus ao pecador, trazendo salvação e capacitação para viver em novidade de vida.',
    exampleRef: 'Efésios 2:8–9; 2 Coríntios 12:9',
    moduleWordId: 'orig-charis',
  },
  {
    key: 'charisma',
    word: 'Charisma',
    language: 'Grego koiné',
    originalScript: 'χάρισμα',
    transliteration: 'chárisma',
    pronunciation: 'khá-ris-ma',
    meaning: 'Dom ou presente gratuito concedido pelo Espírito Santo aos crentes para servir e edificar o corpo de Cristo (a Igreja).',
    exampleRef: '1 Coríntios 12:4; Romanos 12:6',
  },
  {
    key: 'pneuma',
    word: 'Pneuma',
    language: 'Grego koiné',
    originalScript: 'πνεῦμα',
    transliteration: 'pneûma',
    pronunciation: 'pneú-ma',
    meaning: 'Espírito, sopro ou vento; usado no Novo Testamento para o Espírito Santo e também para o espírito humano renovado por Deus.',
    exampleRef: 'João 4:24; Atos 2:4; Gálatas 5:22',
  },
  {
    key: 'koinonia',
    word: 'Koinonia',
    language: 'Grego koiné',
    originalScript: 'κοινωνία',
    transliteration: 'koinōnía',
    pronunciation: 'koi-no-ní-a',
    meaning: 'Comunhão profunda, participação mútua e parceria solidária na vida cristã e na missão do Evangelho.',
    exampleRef: 'Atos 2:42; Filipenses 1:5',
  },
  {
    key: 'pistis',
    word: 'Pistis',
    language: 'Grego koiné',
    originalScript: 'πίστις',
    transliteration: 'pístis',
    pronunciation: 'pís-tis',
    meaning: 'Fé, confiança firme e fidelidade; entrega relacional a Jesus Cristo e às promessas de Deus.',
    exampleRef: 'Romanos 5:1; Hebreus 11:1',
  },
  {
    key: 'metanoia',
    word: 'Metanoia',
    language: 'Grego koiné',
    originalScript: 'μετάνοια',
    transliteration: 'metánoia',
    pronunciation: 'me-tá-noi-a',
    meaning: 'Arrependimento autêntico: mudança profunda de mente, coração e direção de vida em resposta ao Evangelho.',
    exampleRef: 'Marcos 1:15; Atos 2:38',
  },
  {
    key: 'tetelestai',
    word: 'Tetelestai',
    language: 'Grego koiné',
    originalScript: 'τετέλεσται',
    transliteration: 'tetélestai',
    pronunciation: 'te-té-les-tai',
    meaning: '“Está consumado!” — termo usado também para dívida quitada por completo; Jesus proclamou na cruz que a obra da redenção foi plenamente paga.',
    exampleRef: 'João 19:30',
  },
  {
    key: 'ekklesia',
    word: 'Ekklesia',
    language: 'Grego koiné',
    originalScript: 'ἐκκλησία',
    transliteration: 'ekklēsía',
    pronunciation: 'ek-klê-sí-a',
    meaning: 'Assembleia convocada para fora; no NT refere-se à Igreja — a comunidade dos salvos reunida por Cristo, não apenas a um prédio.',
    exampleRef: 'Mateus 16:18; Atos 2:47',
  },
  {
    key: 'rhema',
    word: 'Rhema',
    language: 'Grego koiné',
    originalScript: 'ῥῆμα',
    transliteration: 'rhêma',
    pronunciation: 'rê-ma',
    meaning: 'Palavra falada ou declaração específica de Deus aplicada a uma situação ou coração.',
    exampleRef: 'Romanos 10:17; Efésios 6:17',
  },
  {
    key: 'doxa',
    word: 'Doxa',
    language: 'Grego koiné',
    originalScript: 'δόξα',
    transliteration: 'dóxa',
    pronunciation: 'dók-sa',
    meaning: 'Glória, esplendor, honra manifesta da presença de Deus, visível plenamente na face de Jesus Cristo.',
    exampleRef: 'João 1:14; 2 Coríntios 4:6',
  },
  {
    key: 'parakletos',
    word: 'Parakletos',
    language: 'Grego koiné',
    originalScript: 'παράκλητος',
    transliteration: 'paráklētos',
    pronunciation: 'pa-rá-klê-tos',
    meaning: 'Consolador, Ajudador, Advogado ou Intercessor; título dado por Jesus ao Espírito Santo (e a Cristo mesmo) como Aquele que é chamado para estar ao nosso lado.',
    exampleRef: 'João 14:16, 26; 1 João 2:1',
    moduleWordId: 'orig-parakletos',
  },
  {
    key: 'paráclito',
    word: 'Paráclito',
    language: 'Grego koiné',
    originalScript: 'παράκλητος',
    transliteration: 'paráklētos',
    pronunciation: 'pa-rá-klê-to',
    meaning: 'Consolador, Ajudador ou Advogado; aquele que é chamado para junto de nós para confortar, orientar e defender.',
    exampleRef: 'João 14:16; 1 João 2:1',
    moduleWordId: 'orig-parakletos',
  },
  {
    key: 'shalom',
    word: 'Shalom',
    language: 'Hebraico bíblico',
    originalScript: 'שָׁלוֹם',
    transliteration: 'šālôm',
    pronunciation: 'sha-lôm',
    meaning: 'Paz integral, plenitude, harmonia com Deus, consigo mesmo e com a comunidade — muito além de ausência de guerra.',
    exampleRef: 'Números 6:26; Isaías 9:6',
  },
  {
    key: 'hesed',
    word: 'Hesed',
    language: 'Hebraico bíblico',
    originalScript: 'חֶסֶד',
    transliteration: 'ḥesed',
    pronunciation: 'rré-sed',
    meaning: 'Amor leal, misericórdia fiel ligada à aliança de Deus que nunca abandona Seu povo mesmo quando falha.',
    exampleRef: 'Salmos 136:1; Lamentações 3:22',
  },
  {
    key: 'ruach',
    word: 'Ruach',
    language: 'Hebraico bíblico',
    originalScript: 'רוּחַ',
    transliteration: 'rûaḥ',
    pronunciation: 'rú-ahh',
    meaning: 'Espírito, sopro criador de Deus ou vento vivo que dá fôlego e capacitação espiritual.',
    exampleRef: 'Gênesis 1:2; Joel 2:28',
  },
  {
    key: 'bereshit',
    word: 'Bereshit',
    language: 'Hebraico bíblico',
    originalScript: 'בְּרֵאשִׁית',
    transliteration: 'bərēšîṯ',
    pronunciation: 'be-re-shít',
    meaning: '“No princípio” — primeira palavra do livro de Gênesis e da Torá, ecoando diretamente em João 1:1.',
    exampleRef: 'Gênesis 1:1',
  },
  {
    key: 'elohim',
    word: 'Elohim',
    language: 'Hebraico bíblico',
    originalScript: 'אֱלֹהִים',
    transliteration: 'ʾĕlōhîm',
    pronunciation: 'e-lo-rím',
    meaning: 'Deus Todo-Poderoso, Criador soberano dos céus e da terra (forma plural de majestade usada com verbos no singular).',
    exampleRef: 'Gênesis 1:1; Deuteronômio 6:4',
  },
  {
    key: 'adonai',
    word: 'Adonai',
    language: 'Hebraico bíblico',
    originalScript: 'אֲדֹנָי',
    transliteration: 'ʾăḏōnāy',
    pronunciation: 'a-do-nái',
    meaning: 'Senhor, Mestre soberano; usado reverentemente na tradição judaica ao ler em voz alta o nome sagrado YHWH.',
    exampleRef: 'Salmos 8:1; Isaías 6:1',
  },
  {
    key: 'abba',
    word: 'Abba',
    language: 'Aramaico',
    originalScript: 'אַבָּא',
    transliteration: 'ʾabbāʾ',
    pronunciation: 'á-ba',
    meaning: '“Pai / Paizinho” — tratamento íntimo e respeitoso usado por Jesus no Getsêmani e compartilhado com os filhos de Deus pelo Espírito.',
    exampleRef: 'Marcos 14:36; Romanos 8:15; Gálatas 4:6',
  },
  {
    key: 'maranata',
    word: 'Maranata',
    language: 'Aramaico',
    originalScript: 'מָרָנָא תָּא',
    transliteration: 'mārānāʾ tāʾ',
    pronunciation: 'ma-ra-ná-ta',
    meaning: '“Vem, Senhor!” — oração escatológica da Igreja primitiva expressando saudade e esperança ativa pela volta de Jesus.',
    exampleRef: '1 Coríntios 16:22; Apocalipse 22:20',
  },
  {
    key: 'hosana',
    word: 'Hosana',
    language: 'Aramaico',
    originalScript: 'הוֹשַׁע נָא',
    transliteration: 'hôšaʿ nāʾ',
    pronunciation: 'ho-za-ná',
    meaning: 'Originalmente súplica (“Salva-nos agora, Senhor!”) que se tornou exclamação de júbilo messiânico na entrada triunfal de Jesus.',
    exampleRef: 'Salmos 118:25; Mateus 21:9',
  },
  {
    key: 'aleluia',
    word: 'Aleluia',
    language: 'Hebraico bíblico',
    originalScript: 'הַלְלוּ־יָהּ',
    transliteration: 'haləlû-Yāh',
    pronunciation: 'a-le-lú-ia',
    meaning: '“Louvai ao Senhor (Yah)!” — imperativo alegre de adoração usado nos Salmos e nos cânticos celestiais de Apocalipse.',
    exampleRef: 'Salmos 150:1; Apocalipse 19:1',
  },
  {
    key: 'emanuel',
    word: 'Emanuel',
    language: 'Hebraico bíblico',
    originalScript: 'עִמָּנוּאֵל',
    transliteration: 'ʿimmānûʾēl',
    pronunciation: 'i-ma-nu-él',
    meaning: '“Deus conosco” — nome profético cumprido em Jesus Cristo, o Filho eterno que habitou entre nós.',
    exampleRef: 'Isaías 7:14; Mateus 1:23',
  },
];

// Merge ORIGINAL_WORDS from advancedData into the lookup map so any word in Module 11 is also matched automatically
const ORIGINAL_MAP = new Map<string, OriginalWordLexiconItem>();

const mapOriginalLang = (lang: OriginalWord['language']): OriginalWordLexiconItem['language'] => {
  if (lang === 'Hebraico bíblico') return 'Hebraico bíblico';
  if (lang === 'Aramaico') return 'Aramaico';
  return 'Grego koiné';
};

for (const w of EXTRA_ORIGINAL_WORDS) {
  ORIGINAL_MAP.set(w.key.toLowerCase(), w);
}

for (const ow of ORIGINAL_WORDS) {
  const cleanKey = ow.transliteration
    .replace(/[āēīōūăĕĭŏŭḥšṣṭ]/gi, (m) => {
      const rep: Record<string, string> = { ā: 'a', ē: 'e', ī: 'i', ō: 'o', ū: 'u', ḥ: 'h', š: 'sh' };
      return rep[m.toLowerCase()] ?? m;
    })
    .split(/\s+/)[0]
    .toLowerCase();
  if (cleanKey.length >= 3 && !ORIGINAL_MAP.has(cleanKey)) {
    ORIGINAL_MAP.set(cleanKey, {
      key: cleanKey,
      word: ow.transliteration,
      language: mapOriginalLang(ow.language),
      originalScript: ow.original,
      transliteration: ow.transliteration,
      pronunciation: ow.pronunciation,
      meaning: ow.meaning,
      exampleRef: ow.example,
      moduleWordId: ow.id,
    });
  }
}

// Build City / Place lookup map from ATLAS_LOCATIONS
const CITY_MAP = new Map<string, AtlasLocation>();
// Prioritize specific / non-ambiguous names and multi-word places
const AMBIGUOUS_CITY_WORDS = new Set(['mar', 'rio', 'monte', 'caminho', 'ilha', 'porto']);

for (const loc of ATLAS_LOCATIONS) {
  const full = loc.name.trim();
  if (full.length >= 4 && !AMBIGUOUS_CITY_WORDS.has(full.toLowerCase())) {
    CITY_MAP.set(full.toLowerCase(), loc);
  }
  // Aliases without parenthetical notes e.g. "Babilônia (Mesopotâmia)"
  const baseName = full.replace(/\s*\([^)]*\)\s*/g, '').trim();
  if (baseName.length >= 4 && !AMBIGUOUS_CITY_WORDS.has(baseName.toLowerCase())) {
    CITY_MAP.set(baseName.toLowerCase(), loc);
  }
}

// Helpful common short city aliases
const CITY_ALIASES: Array<[string, string]> = [
  ['Jerusalém', 'jerusalem'],
  ['Belém', 'belem'],
  ['Nazaré', 'nazare'],
  ['Cafarnaum', 'cafarnaum'],
  ['Samaria', 'samaria'],
  ['Jericó', 'jerico'],
  ['Antioquia', 'antioquia'],
  ['Éfeso', 'efeso'],
  ['Corinto', 'corinto'],
  ['Roma', 'roma'],
  ['Babilônia', 'babilonia'],
  ['Nínive', 'ninive'],
  ['Damasco', 'damasco'],
  ['Tarso', 'tarso'],
  ['Filipos', 'filipos'],
  ['Tessalônica', 'tessalonica'],
  ['Atenas', 'atenas'],
  ['Patmos', 'patmos'],
  ['Galileia', 'galileia'],
  ['Judeia', 'jerusalem'],
  ['Sicar', 'samaria'],
  ['Betânia', 'betania'],
  ['Cesareia', 'cesareia_maritima'],
  ['Cesaréia', 'cesareia_maritima'],
  ['Jope', 'jope'],
  ['Jopa', 'jope'],
  ['Monte Sinai', 'sinai'],
  ['Sinai', 'sinai'],
  ['Mar da Galileia', 'galileia'],
  ['Mar Morto', 'mar_morto'],
  ['Rio Jordão', 'jordao'],
  ['Egito', 'menfis'],
  ['Ponto', 'ponto'],
  ['Galácia', 'galacia'],
  ['Capadócia', 'capadocia'],
  ['Ásia', 'asia_provincia'],
  ['Bitínia', 'bitinia'],
];

for (const [alias, locId] of CITY_ALIASES) {
  const loc = ATLAS_LOCATIONS.find((l) => l.id === locId);
  if (loc && !CITY_MAP.has(alias.toLowerCase())) {
    CITY_MAP.set(alias.toLowerCase(), loc);
  }
}

// Build People / Characters lookup map from BIBLICAL_CHARACTERS
const PERSON_MAP = new Map<string, BiblicalCharacter>();
// Exclude ultra-generic single words or words colliding directly with Bible book names when used as book refs
// Note: Bible references like "João 4:5" or "Pedro 1:2" are ALWAYS parsed BEFORE entity matching in scriptureParser!
const PERSON_EXCLUSIONS = new Set(['o', 'a', 'e', 'de', 'da', 'do']);

for (const ch of BIBLICAL_CHARACTERS) {
  const cleanName = ch.name.replace(/\s*\([^)]*\)\s*/g, '').trim();
  if (cleanName.length >= 4 && !PERSON_EXCLUSIONS.has(cleanName.toLowerCase())) {
    PERSON_MAP.set(cleanName.toLowerCase(), ch);
  }
  const firstWord = cleanName.split(/\s+/)[0];
  // Avoid matching common multi-person first names that might be ambiguous unless clear, or pick main character
  if (
    firstWord &&
    firstWord.length >= 4 &&
    !['rei', 'mãe', 'mulher', 'filho', 'profeta', 'rainha'].includes(firstWord.toLowerCase()) &&
    !PERSON_MAP.has(firstWord.toLowerCase())
  ) {
    PERSON_MAP.set(firstWord.toLowerCase(), ch);
  }
}

// Ensure key famous biblical person aliases resolve cleanly (IDs prefixed with ch-)
const PERSON_PRIORITY_ALIASES: Array<[string, string]> = [
  ['Jesus', 'ch-jesus'],
  ['Jesus Cristo', 'ch-jesus'],
  ['Abraão', 'ch-abraao'],
  ['Moisés', 'ch-moises'],
  ['Davi', 'ch-davi'],
  ['Paulo', 'ch-paulo'],
  ['Saulo', 'ch-paulo'],
  ['Pedro', 'ch-pedro'],
  ['Simão Pedro', 'ch-pedro'],
  ['Elias', 'ch-elias'],
  ['Eliseu', 'ch-eliseu'],
  ['Isaías', 'ch-isaias'],
  ['Jeremias', 'ch-jeremias'],
  ['Ezequiel', 'ch-ezequiel'],
  ['Daniel', 'ch-daniel'],
  ['Ester', 'ch-ester'],
  ['Rute', 'ch-rute'],
  ['Salomão', 'ch-salomao'],
  ['Samuel', 'ch-samuel'],
  ['Josué', 'ch-josue'],
  ['Noé', 'ch-noe'],
  ['Jacó', 'ch-jaco'],
  ['Isaque', 'ch-isaque'],
  ['José do Egito', 'ch-jose-egito'],
  ['Maria', 'ch-maria-mae'],
  ['Maria Madalena', 'ch-maria-madalena'],
  ['Marta', 'ch-marta-maria'],
  ['Barnabé', 'ch-barnabe'],
  ['Timóteo', 'ch-timoteo'],
  ['Estêvão', 'ch-estevao'],
  ['João Batista', 'ch-joao-batista'],
  ['Mulher Samaritana', 'ch-samaritana'],
  ['Nicodemos', 'ch-nicodemos'],
  ['Zaqueu', 'ch-zaqueu'],
  ['Priscila', 'ch-priscila-aquila'],
  ['Áquila', 'ch-priscila-aquila'],
  ['Lídia', 'ch-lidia'],
  ['Apolo', 'ch-apolo'],
  ['Neemias', 'ch-neemias'],
  ['Esdras', 'ch-esdras'],
  ['Jonas', 'ch-jonas'],
  ['Gideão', 'ch-gideao'],
  ['Débora', 'ch-debora'],
  ['Ana', 'ch-ana'],
  ['Raabe', 'ch-raabe'],
  ['Jó', 'ch-jo'],
  ['Silvano', 'ch-silvano'],
  ['Silas', 'ch-silvano'],
];

for (const [alias, id] of PERSON_PRIORITY_ALIASES) {
  const found = BIBLICAL_CHARACTERS.find((c) => c.id === id);
  if (found) {
    PERSON_MAP.set(alias.toLowerCase(), found);
  }
}

export function lookupOriginalWord(term: string): OriginalWordLexiconItem | undefined {
  return ORIGINAL_MAP.get(term.trim().toLowerCase());
}

export function lookupCityLocation(name: string): AtlasLocation | undefined {
  return CITY_MAP.get(name.trim().toLowerCase());
}

export function lookupBiblicalPerson(name: string): BiblicalCharacter | undefined {
  return PERSON_MAP.get(name.trim().toLowerCase());
}

export function getAllOriginalLexiconWords(): OriginalWordLexiconItem[] {
  return Array.from(new Map(Array.from(ORIGINAL_MAP.values()).map((v) => [v.word, v])).values());
}

export function getEntityMatchersList(): Array<{ key: string; kind: LexiconEntityKind }> {
  const seen = new Set<string>();
  const entries: Array<{ key: string; kind: LexiconEntityKind }> = [];

  for (const k of ORIGINAL_MAP.keys()) {
    if (!seen.has(k)) {
      seen.add(k);
      entries.push({ key: k, kind: 'original' });
    }
  }
  for (const k of CITY_MAP.keys()) {
    if (!seen.has(k)) {
      seen.add(k);
      entries.push({ key: k, kind: 'city' });
    }
  }
  for (const k of PERSON_MAP.keys()) {
    if (!seen.has(k)) {
      seen.add(k);
      entries.push({ key: k, kind: 'person' });
    }
  }
  // Sort longest first so multi-word names match before single words
  return entries.sort((a, b) => b.key.length - a.key.length);
}

export function resolveMatchedEntity(rawText: string, kindHint?: LexiconEntityKind): MatchedEntity | null {
  const k = rawText.trim().toLowerCase();
  if (kindHint === 'original' || (!kindHint && ORIGINAL_MAP.has(k))) {
    const orig = ORIGINAL_MAP.get(k);
    if (orig) return { kind: 'original', label: rawText, original: orig };
  }
  if (kindHint === 'city' || (!kindHint && CITY_MAP.has(k))) {
    const city = CITY_MAP.get(k);
    if (city) return { kind: 'city', label: rawText, city };
  }
  if (kindHint === 'person' || (!kindHint && PERSON_MAP.has(k))) {
    const person = PERSON_MAP.get(k);
    if (person) return { kind: 'person', label: rawText, person };
  }
  return null;
}
