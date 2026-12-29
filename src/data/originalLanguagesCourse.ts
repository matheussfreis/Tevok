/**
 * Tevok Original Biblical Languages Structured Curriculum (v0.5.3)
 *
 * Covers Biblical Hebrew, Biblical Aramaic, and Koine Greek with:
 * - Complete alphabets, writing direction, pronunciation, and transliteration guides
 * - Roots, grammatical structures, and responsible semantic methodology
 * - Pedagogically relevant translation comparisons
 * - Progressive Beginner (6 stages) and Advanced (6 stages) learning tracks
 * - Interactive exercises and flashcards
 *
 * Strictly adheres to sound linguistic methodology (no false etymologies,
 * no illegitimate totality transfer, context governs word meaning).
 */

export type BiblicalLanguageKey = 'hebraico' | 'aramaico' | 'grego';
export type LanguageTrackLevel = 'iniciante' | 'avancado';

export interface AlphabetLetter {
  glyph: string;
  finalForm?: string;
  name: string;
  transliteration: string;
  pronunciation: string;
  note?: string;
}

export interface LanguageAlphabetGuide {
  id: BiblicalLanguageKey;
  title: string;
  direction: 'RTL' | 'LTR';
  directionLabel: string;
  scriptNote: string;
  canonicalScope: string;
  letters: AlphabetLetter[];
  readingTips: string[];
}

export const BIBLICAL_ALPHABETS: Record<BiblicalLanguageKey, LanguageAlphabetGuide> = {
  hebraico: {
    id: 'hebraico',
    title: 'Hebraico Bíblico',
    direction: 'RTL',
    directionLabel: 'Direita para a esquerda (←)',
    scriptNote:
      'Alfabeto consonantal de 22 letras. Os sinais vocálicos (nikkud) foram padronizados pelos massoretas (séc. VI–X d.C.) abaixo e acima das consoantes para preservar a pronúncia tradicional.',
    canonicalScope: 'Maior parte do Antigo Testamento (de Gênesis a Malaquias).',
    letters: [
      { glyph: 'א', name: 'Álefe', transliteration: 'ʾ', pronunciation: 'Consoante silenciosa (parada glotal)' },
      { glyph: 'ב', name: 'Bete', transliteration: 'b / v', pronunciation: '“b” com ponto (dagesh) ou “v” sem ponto' },
      { glyph: 'ג', name: 'Guímel', transliteration: 'g', pronunciation: '“g” duro como em “gato”' },
      { glyph: 'ד', name: 'Dálete', transliteration: 'd', pronunciation: '“d” como em “dado”' },
      { glyph: 'ה', name: 'Hê', transliteration: 'h', pronunciation: '“h” aspirado suave (como “r” leve no início)' },
      { glyph: 'ו', name: 'Vav', transliteration: 'v / w', pronunciation: '“v” (ou base para vogais ô / û)' },
      { glyph: 'ז', name: 'Záyin', transliteration: 'z', pronunciation: '“z” como em “zelo”' },
      { glyph: 'ח', name: 'Hete', transliteration: 'ḥ', pronunciation: '“rr” gutural forte (como “j” espanhol)' },
      { glyph: 'ט', name: 'Tete', transliteration: 'ṭ', pronunciation: '“t” enfático' },
      { glyph: 'י', name: 'Yode', transliteration: 'y', pronunciation: '“i” consonantal (como em “ioiô”)' },
      { glyph: 'כ', finalForm: 'ך', name: 'Kafe', transliteration: 'k / kh', pronunciation: '“k” com dagesh; “rr” gutural sem dagesh' },
      { glyph: 'ל', name: 'Lâmede', transliteration: 'l', pronunciation: '“l” como em “luz”' },
      { glyph: 'מ', finalForm: 'ם', name: 'Meme', transliteration: 'm', pronunciation: '“m” como em “mar”' },
      { glyph: 'נ', finalForm: 'ן', name: 'Nune', transliteration: 'n', pronunciation: '“n” como em “nome”' },
      { glyph: 'ס', name: 'Sâmeque', transliteration: 's', pronunciation: '“s” sibilante como em “sal”' },
      { glyph: 'ע', name: 'Áyin', transliteration: 'ʿ', pronunciation: 'Gutural profunda (frequentemente silenciosa hoje)' },
      { glyph: 'פ', finalForm: 'ף', name: 'Pê', transliteration: 'p / f', pronunciation: '“p” com dagesh; “f” sem dagesh' },
      { glyph: 'צ', finalForm: 'ץ', name: 'Tsade', transliteration: 'ts', pronunciation: '“ts” como em “pizza”' },
      { glyph: 'ק', name: 'Qofe', transliteration: 'q', pronunciation: '“k” posterior firme' },
      { glyph: 'ר', name: 'Reshe', transliteration: 'r', pronunciation: '“r” vibrante ou gutural suave' },
      { glyph: 'ש', name: 'Shin / Sin', transliteration: 'sh / s', pronunciation: '“x/ch” (ponto à direita שׁ) ou “s” (ponto à esquerda שׂ)' },
      { glyph: 'ת', name: 'Tav', transliteration: 't', pronunciation: '“t” como em “terra”' },
    ],
    readingTips: [
      'Cinco letras mudam de forma quando aparecem no final de uma palavra (formas sofit): ך, ם, ן, ף, ץ.',
      'A maioria das palavras hebraicas nasce de uma raiz de três consoantes (ex.: מ-ל-ך ligada a reinar/rei/reino).',
      'Sinais massoréticos (nikkud) ajudam o iniciante a ler vogais sem alterar nenhuma consoante do texto sagrado.',
    ],
  },
  aramaico: {
    id: 'aramaico',
    title: 'Aramaico Bíblico',
    direction: 'RTL',
    directionLabel: 'Direita para a esquerda (←)',
    scriptNote:
      'Língua semítica irmã do hebraico, que usa o mesmo alfabeto quadrático de 22 consoantes. Tornou-se a língua diplomática dos impérios assírio, babilônico e persa, e era o idioma cotidiano na Galileia e Judeia nos dias de Jesus.',
    canonicalScope:
      'Daniel 2:4b–7:28; Esdras 4:8–6:18 e 7:12–26; Jeremias 10:11; Gênesis 31:47 (duas palavras) e expressões preservadas no Novo Testamento.',
    letters: [
      { glyph: 'אַבָּא', name: 'Abba', transliteration: 'ʾabbā', pronunciation: 'a-BÁ', note: '“Pai” — intimidade filial reverente (Mc 14:36; Rm 8:15; Gl 4:6)' },
      { glyph: 'מָרָנָא תָא', name: 'Maranata', transliteration: 'mārānā tā', pronunciation: 'ma-ra-NA-tá', note: '“Vem, Senhor nosso!” (1 Co 16:22)' },
      { glyph: 'טַלִיתָא קוּמִי', name: 'Talita cumi', transliteration: 'ṭalîtā qûmî', pronunciation: 'ta-li-TÁ ku-MÍ', note: '“Menina, levanta-te!” (Mc 5:41)' },
      { glyph: 'אֶפַּתַח', name: 'Efatá', transliteration: 'ʾeppaṯaḥ', pronunciation: 'e-fa-TÁ', note: '“Abre-te!” (Mc 7:34)' },
      { glyph: 'בַּר אֱנָשׁ', name: 'Bar Enash', transliteration: 'bar ʾĕnāš', pronunciation: 'bar e-NASH', note: '“Filho do Homem” em Daniel 7:13, título messiânico favorito de Jesus' },
      { glyph: 'מַלְכוּתָא', name: 'Malkuta', transliteration: 'malkûtā', pronunciation: 'mal-ku-TÁ', note: '“O Reino” — soberania eterna de Deus em Daniel 2 e 7' },
    ],
    readingTips: [
      'No aramaico, o artigo definido (“o/a”) vem no FINAL do substantivo com o sufixo -ā (א), diferente do hebraico que usa o prefixo ha- (הַ).',
      '“Bar” significa “filho de” em aramaico (ex.: Simão Barjonas, Bartolomeu, Barnabé), equivalente ao hebraico “Ben”.',
      'Estudar o aramaico ilumina por que Daniel muda do hebraico para o aramaico ao tratar dos impérios gentílicos e por que os Evangelhos preservam falas íntimas de Jesus nessa língua.',
    ],
  },
  grego: {
    id: 'grego',
    title: 'Grego Koiné',
    direction: 'LTR',
    directionLabel: 'Esquerda para a direita (→)',
    scriptNote:
      'Grego comum do mundo mediterrâneo (séc. IV a.C.–IV d.C.), língua da Septuaginta (LXX) e de todo o Novo Testamento. Escrito com 24 letras contendo consoantes e vogais explícitas.',
    canonicalScope: 'Todo o Novo Testamento (27 livros) e a tradução grega do AT (Septuaginta).',
    letters: [
      { glyph: 'Α α', name: 'Alfa', transliteration: 'a', pronunciation: '“a” como em “pai”' },
      { glyph: 'Β β', name: 'Beta', transliteration: 'b', pronunciation: '“b” (no grego erasmiano) ou “v” (no moderno)' },
      { glyph: 'Γ γ', name: 'Gama', transliteration: 'g', pronunciation: '“g” duro; antes de γ/κ/χ/ξ soa como “n” (ex.: ángelos)' },
      { glyph: 'Δ δ', name: 'Delta', transliteration: 'd', pronunciation: '“d” como em “dom”' },
      { glyph: 'Ε ε', name: 'Épsilon', transliteration: 'e', pronunciation: '“e” breve como em “fé”' },
      { glyph: 'Ζ ζ', name: 'Zeta', transliteration: 'z', pronunciation: '“dz” ou “z”' },
      { glyph: 'Η η', name: 'Eta', transliteration: 'ē', pronunciation: '“ê” longo' },
      { glyph: 'Θ θ', name: 'Teta', transliteration: 'th', pronunciation: '“th” inglês como em “think”' },
      { glyph: 'Ι ι', name: 'Iota', transliteration: 'i', pronunciation: '“i” como em “vida”' },
      { glyph: 'Κ κ', name: 'Kapa', transliteration: 'k', pronunciation: '“k” como em “casa”' },
      { glyph: 'Λ λ', name: 'Lambda', transliteration: 'l', pronunciation: '“l” como em “luz”' },
      { glyph: 'Μ μ', name: 'Mi', transliteration: 'm', pronunciation: '“m” como em “mão”' },
      { glyph: 'Ν ν', name: 'Ni', transliteration: 'n', pronunciation: '“n” como em “novo”' },
      { glyph: 'Ξ ξ', name: 'Xi', transliteration: 'x', pronunciation: '“ks” como em “táxi”' },
      { glyph: 'Ο ο', name: 'Ômicron', transliteration: 'o', pronunciation: '“o” breve' },
      { glyph: 'Π π', name: 'Pi', transliteration: 'p', pronunciation: '“p” como em “paz”' },
      { glyph: 'Ρ ρ', name: 'Rô', transliteration: 'r', pronunciation: '“r” vibrante' },
      { glyph: 'Σ σ', finalForm: 'ς', name: 'Sigma', transliteration: 's', pronunciation: '“s” (usa ς no fim da palavra)' },
      { glyph: 'Τ τ', name: 'Tau', transliteration: 't', pronunciation: '“t” como em “tempo”' },
      { glyph: 'Υ υ', name: 'Ípsilon', transliteration: 'y / u', pronunciation: '“u” francês ou “i”' },
      { glyph: 'Φ φ', name: 'Fi', transliteration: 'ph', pronunciation: '“f” como em “fé”' },
      { glyph: 'Χ χ', name: 'Qui', transliteration: 'ch', pronunciation: '“rr” gutural (como em “Bach”)' },
      { glyph: 'Ψ ψ', name: 'Psi', transliteration: 'ps', pronunciation: '“ps” como em “salmo” (psalmós)' },
      { glyph: 'Ω ω', name: 'Ômega', transliteration: 'ō', pronunciation: '“ô” longo' },
    ],
    readingTips: [
      'A letra Sigma tem forma especial no final de palavras: ς (ex.: λόγος — lógos).',
      'Vogais iniciais carregam espírito suave (ἀ = sem aspiração) ou áspero (ἁ = som de “h”, ex.: ἅγιος = hágios, santo).',
      'A ordem das palavras no grego é flexível porque a função sintática (sujeito vs objeto) aparece nas terminações de caso.',
    ],
  },
};

export interface GrammarConcept {
  id: string;
  language: 'Hebraico' | 'Aramaico' | 'Grego Koiné' | 'Metodologia';
  title: string;
  summary: string;
  howItWorks: string;
  biblicalExample: {
    reference: string;
    original: string;
    transliteration: string;
    insight: string;
  };
  cautionNote: string;
}

export const LANGUAGE_GRAMMAR_CONCEPTS: GrammarConcept[] = [
  {
    id: 'gram-hb-roots',
    language: 'Hebraico',
    title: 'Raízes triliterais e famílias de palavras',
    summary: 'Como três consoantes formam verbos, substantivos e adjetivos ligados por um núcleo comum.',
    howItWorks:
      'No hebraico, a maioria das palavras deriva de uma raiz de três consoantes (shoresh). Alterando vogais, prefixos e sufixos, a mesma raiz gera toda uma família lexical — por exemplo, ק-ד-ש (q-d-sh) produz “ser santo” (qadash), “santo” (qadosh), “santidade” (qodesh) e “santuário” (miqdash).',
    biblicalExample: {
      reference: 'Isaías 6:3',
      original: 'קָדוֹשׁ קָדוֹשׁ קָדוֹשׁ',
      transliteration: 'qādôš qādôš qādôš',
      insight:
        'A tripla repetição do adjetivo em hebraico funciona como superlativo enfático, destacando a santidade absoluta de Deus.',
    },
    cautionNote:
      'Atenção: conhecer a raiz ajuda a mapear famílias lexicais, mas o significado real de uma palavra depende do seu uso no contexto, nunca de uma “etimologia secreta”.',
  },
  {
    id: 'gram-hb-binyanim',
    language: 'Hebraico',
    title: 'Os padrões verbais (Binyanim)',
    summary: 'Como a forma do verbo hebraico expressa voz ativa, passiva, intensiva, causativa ou reflexiva.',
    howItWorks:
      'O verbo hebraico opera em sete troncos principais (binyanim): Qal (ação simples), Niphal (passiva/reflexiva), Piel (intensiva/factitiva), Pual (passiva do Piel), Hiphil (causativa), Hophal (passiva do Hiphil) e Hitpael (reflexiva/recíproca).',
    biblicalExample: {
      reference: 'Gênesis 5:24',
      original: 'וַיִּתְהַלֵּךְ חֲנוֹךְ אֶת־הָאֱלֹהִים',
      transliteration: 'wayyithallēk ḥănôk ʾet-hāʾĕlōhîm',
      insight:
        'O verbo “andar” (halak) aparece no Hitpael, indicando caminhar contínuo, habitual e relacional com Deus — a mesma forma usada para Deus andando no jardim (Gn 3:8).',
    },
    cautionNote:
      'Nem todo Piel é “super intensivo” nem todo Hiphil é traduzível literalmente como “fazer fazer”; consulte sempre um léxico padrão.',
  },
  {
    id: 'gram-gr-cases',
    language: 'Grego Koiné',
    title: 'Sistema de casos e ordem enfática',
    summary: 'Por que o Grego Koiné pode colocar o complemento antes do sujeito sem perder a clareza.',
    howItWorks:
      'Substantivos, artigos e adjetivos gregos recebem terminações que indicam sua função na frase: Nominativo (sujeito/predicativo), Genitivo (posse/origem/qualidade), Dativo (objeto indireto/instrumento/esfera), Acusativo (objeto direto) e Vocativo (chamamento).',
    biblicalExample: {
      reference: 'João 1:1',
      original: 'καὶ θεὸς ἦν ὁ λόγος',
      transliteration: 'kai theos ēn ho logos',
      insight:
        '“ho logos” leva o artigo definido (sujeito: “o Verbo”), enquanto “theos” vem sem artigo antes do verbo (predicativo qualitativo enfático): o Verbo possui plenamente a natureza divina sem confundir as Pessoas do Pai e do Filho.',
    },
    cautionNote:
      'A ausência do artigo em grego não significa automaticamente “um” (indefinido); em predicativos antepostos ao verbo, frequentemente marca qualidade/natureza.',
  },
  {
    id: 'gram-gr-aspect',
    language: 'Grego Koiné',
    title: 'Aspecto verbal: Presente, Aoristo e Perfeito',
    summary: 'Como os tempos verbais gregos retratam a ação (em andamento, visão global ou resultado permanente).',
    howItWorks:
      'Fora do modo indicativo (e frequentemente nele), o grego enfatiza o aspecto da ação: Presente (processo contínuo ou habitual), Aoristo (ação vista como um todo, sem detalhar sua duração) e Perfeito (ação passada cujos efeitos permanecem vivos no presente).',
    biblicalExample: {
      reference: 'João 19:30',
      original: 'Τετέλεσται',
      transliteration: 'Tetélestai',
      insight:
        'Perfeito passivo de teleō (“consumar/quitar”): a obra redentora de Cristo foi plenamente concluída na cruz e seu efeito salvífico permanece vigente para sempre.',
    },
    cautionNote:
      'Evite o mito popular de que o aoristo sempre significa “ação pontual única de uma vez por todas”; ele pode descrever ações longas (como 46 anos de construção em Jo 2:20) vistas globalmente.',
  },
  {
    id: 'gram-ar-imperial',
    language: 'Aramaico',
    title: 'Aramaico em Daniel e nos Evangelhos',
    summary: 'Por que trechos canônicos foram preservados em aramaico e como isso ajuda na leitura fiel.',
    howItWorks:
      'Daniel 2:4b–7:28 foi escrito em aramaico imperial, língua internacional da época, justamente na seção que anuncia a soberania de Deus sobre todos os impérios gentílicos. No século I, Jesus pregava e orava cotidianamente em aramaico galileu, razão pela qual os Evangelhos preservam expressões carregadas de emoção.',
    biblicalExample: {
      reference: 'Marcos 14:36',
      original: 'Ἀββᾶ ὁ πατήρ',
      transliteration: 'Abba ho patēr',
      insight:
        'Marcos preserva o aramaico “Abba” seguido da tradução grega “ho patēr” (o Pai), revelando a confiança filial íntima e respeitosa de Jesus no Getsêmani.',
    },
    cautionNote:
      '“Abba” não era uma gíria infantil simplória (“papai” diminutivo apenas de bebês); era também o modo respeitoso e afetuoso com que filhos adultos se dirigiam ao pai.',
  },
  {
    id: 'gram-method-fallacies',
    language: 'Metodologia',
    title: 'Como evitar falácias linguísticas na exegese',
    summary: 'Princípios essenciais para usar Hebraico e Grego com rigor, humildade e fidelidade bíblica.',
    howItWorks:
      'Duas armadilhas comuns em estudos rasos são: (1) Falácia da raiz — achar que o sentido atual de uma palavra é a soma literal de sua origem antiga (ex.: ligar “dynamis” à “dinamite” moderna, invenção do séc. XIX); (2) Transferência ilegítima de totalidade — despejar todos os significados possíveis de um dicionário dentro de um único versículo.',
    biblicalExample: {
      reference: 'Romanos 1:16',
      original: 'δύναμις γὰρ θεοῦ ἐστιν',
      transliteration: 'dynamis gar theou estin',
      insight:
        '“Dynamis” significa poder, capacidade operante ou eficácia de Deus para salvar — não “explosão de dinamite”. O contexto de Romanos explica esse poder pela revelação da justiça de Deus.',
    },
    cautionNote:
      'Regra de ouro: palavras têm faixas semânticas, mas apenas o contexto da frase e do parágrafo determina o sentido exato em cada passagem.',
  },
];

export interface TranslationComparisonItem {
  id: string;
  term: string;
  original: string;
  language: 'Hebraico' | 'Grego Koiné' | 'Aramaico';
  reference: string;
  versions: Array<{ version: string; rendering: string }>;
  pedagogicalNote: string;
}

export const TRANSLATION_COMPARISONS: TranslationComparisonItem[] = [
  {
    id: 'tc-hesed',
    term: 'Hesed (חֶסֶד)',
    original: 'חֶסֶד',
    language: 'Hebraico',
    reference: 'Salmos 136:1',
    versions: [
      { version: 'ARA', rendering: '“a sua misericórdia dura para sempre”' },
      { version: 'NVI', rendering: '“o seu amor dura para sempre”' },
      { version: 'NAA', rendering: '“a sua misericórdia dura para sempre”' },
      { version: 'NVT', rendering: '“seu amor dura para sempre”' },
    ],
    pedagogicalNote:
      'Nenhuma palavra isolada em português esgota “hesed”: ela combina amor leal, fidelidade à aliança e misericórdia ativa. Comparar traduções ajuda a enxergar tanto o afeto (“amor”) quanto o compromisso pactual (“misericórdia/lealdade”).',
  },
  {
    id: 'tc-parakletos',
    term: 'Parákletos (παράκλητος)',
    original: 'παράκλητος',
    language: 'Grego Koiné',
    reference: 'João 14:16',
    versions: [
      { version: 'ARC / ARA', rendering: '“outro Consolador”' },
      { version: 'NVI', rendering: '“outro Conselheiro”' },
      { version: 'NAA / NVT', rendering: '“outro Auxiliador”' },
    ],
    pedagogicalNote:
      '“Parákletos” designa alguém chamado para estar ao lado como defensor, advogado, auxiliador e encorajador. Ler as três traduções juntas revela a riqueza da atuação do Espírito Santo junto aos discípulos.',
  },
  {
    id: 'tc-metanoia',
    term: 'Metánoia (μετάνοια)',
    original: 'μετάνοια',
    language: 'Grego Koiné',
    reference: 'Mateus 3:8 / Atos 3:19',
    versions: [
      { version: 'ARA / NVI', rendering: '“arrependimento” / “arrependam-se”' },
      { version: 'NTLH', rendering: '“mostrem que abandonaram os seus pecados”' },
    ],
    pedagogicalNote:
      'Mais do que remorso emocional passageiro, “metánoia” (em sintonia com o hebraico “shuv”, retornar) expressa mudança profunda de mente, direção e conduta voltada para Deus.',
  },
  {
    id: 'tc-ruach',
    term: 'Ruach (רוּחַ)',
    original: 'רוּחַ',
    language: 'Hebraico',
    reference: 'Gênesis 1:2 / Ezequiel 37:9',
    versions: [
      { version: 'ARA / NVI', rendering: '“o Espírito de Deus” (Gn 1:2) / “vento / espírito” (Ez 37:9)' },
      { version: 'Notas exegéticas', rendering: 'Sopro, vento ou Espírito conforme o contexto' },
    ],
    pedagogicalNote:
      'Em Ezequiel 37, o profeta faz um jogo proposital com os sentidos de “ruach” (vento, fôlego de vida e Espírito de Deus). Observar o termo original desvenda a unidade literária da visão do vale de ossos secos.',
  },
];

export interface LanguageTrackStage {
  id: string;
  track: LanguageTrackLevel;
  order: number;
  language: 'Hebraico' | 'Aramaico' | 'Grego Koiné' | 'Panorama' | 'Metodologia';
  title: string;
  durationMin: number;
  objective: string;
  explanation: string;
  biblicalFoundation: string;
  examples: Array<{ original: string; transliteration: string; meaning: string; ref: string }>;
  exercise: {
    prompt: string;
    options: [string, string, string];
    correctIndex: 0 | 1 | 2;
    feedback: string;
  };
}

export const LANGUAGE_TRACK_STAGES: LanguageTrackStage[] = [
  // TRILHA INICIANTE (6 etapas)
  {
    id: 'ini-01-mapa-idiomas',
    track: 'iniciante',
    order: 1,
    language: 'Panorama',
    title: 'Os três idiomas da Bíblia e por que importam',
    durationMin: 5,
    objective: 'Compreender onde aparecem Hebraico, Aramaico e Grego Koiné nas Escrituras.',
    explanation:
      'A Bíblia não foi escrita originalmente em português, mas em três línguas históricas: o Hebraico Bíblico (quase todo o Antigo Testamento), o Aramaico Bíblico (trechos diplomáticos de Daniel e Esdras, além de falas de Jesus preservadas nos Evangelhos) e o Grego Koiné (todo o Novo Testamento). Estudá-los não substitui boas traduções, mas ilumina nuances, conexões literárias e o mundo histórico dos autores inspirados.',
    biblicalFoundation: 'Neemias 8:8; Lucas 24:27; 2 Timóteo 3:16',
    examples: [
      { original: 'בְּרֵאשִׁית', transliteration: 'berēʾšît', meaning: 'No princípio (Hebraico)', ref: 'Gênesis 1:1' },
      { original: 'בַּר אֱנָשׁ', transliteration: 'bar ʾĕnāš', meaning: 'Filho do Homem (Aramaico)', ref: 'Daniel 7:13' },
      { original: 'Ἐν ἀρχῇ', transliteration: 'En archē', meaning: 'No princípio (Grego Koiné)', ref: 'João 1:1' },
    ],
    exercise: {
      prompt: 'Qual combinação descreve corretamente os idiomas originais dos dois Testamentos?',
      options: [
        'AT em Hebraico (com trechos em Aramaico) e NT em Grego Koiné.',
        'AT em Latim clássico e NT em Hebraico moderno.',
        'Todo o AT em Aramaico e todo o NT em Grego clássico de Atenas.',
      ],
      correctIndex: 0,
      feedback:
        'Exato! O AT foi escrito majoritariamente em Hebraico com porções em Aramaico (Dn 2–7; Ed 4–7), e todo o NT em Grego Koiné.',
    },
  },
  {
    id: 'ini-02-alfabeto-hebraico',
    track: 'iniciante',
    order: 2,
    language: 'Hebraico',
    title: 'Primeiros passos no alfabeto hebraico (Alef-Bet)',
    durationMin: 6,
    objective: 'Reconhecer a direção de leitura, as consoantes essenciais e o papel dos sinais vocálicos.',
    explanation:
      'O hebraico é lido da direita para a esquerda e possui 22 letras consonantais. Originalmente, os textos eram escritos sem vogais marcadas; séculos depois, os escribas massoretas adicionaram pequenos pontos e traços (nikkud) para preservar a leitura exata sem alterar nenhuma letra consonantal. Cinco letras (ך, ם, ן, ף, ץ) ganham forma alongada no final da palavra.',
    biblicalFoundation: 'Salmos 119 (poema acróstico organizado segundo as 22 letras do alfabeto hebraico)',
    examples: [
      { original: 'שָׁלוֹם', transliteration: 'šālôm', meaning: 'Paz, integridade, bem-estar pleno', ref: 'Números 6:26' },
      { original: 'תּוֹרָה', transliteration: 'tôrâ', meaning: 'Instrução, ensino, Lei', ref: 'Salmos 1:2' },
    ],
    exercise: {
      prompt: 'Por que o Salmo 119 possui exatamente 22 seções de 8 versículos cada?',
      options: [
        'Porque corresponde às 22 consoantes do alfabeto hebraico em formato acróstico.',
        'Porque havia 22 livros no Novo Testamento quando foi composto.',
        'Porque representa os 22 anos de reinado de Davi em Jerusalém.',
      ],
      correctIndex: 0,
      feedback:
        'Correto! Cada seção do Salmo 119 começa com uma das 22 letras do alfabeto hebraico, de Álefe (א) a Tav (ת).',
    },
  },
  {
    id: 'ini-03-alfabeto-grego',
    track: 'iniciante',
    order: 3,
    language: 'Grego Koiné',
    title: 'Alfabeto e leitura básica do Grego Koiné',
    durationMin: 6,
    objective: 'Identificar as 24 letras gregas, transliteração básica e espíritos iniciais.',
    explanation:
      'O Grego Koiné é lido da esquerda para a direita e possui 24 letras (de Alfa Α α até Ômega Ω ω), incluindo vogais explícitas. Muitas letras são familiares ao alfabeto latino, mas fique atento aos “falsos amigos”: ρ (rô) tem som de “r” (não “p”), η (eta) soa como “ê” (não “n”), e χ (qui) soa como “rr” gutural. A letra sigma usa σ no meio e ς no final da palavra.',
    biblicalFoundation: 'Apocalipse 1:8 (“Eu sou o Alfa e o Ômega”)',
    examples: [
      { original: 'λόγος', transliteration: 'lógos', meaning: 'Palavra, mensagem, razão revelada', ref: 'João 1:1' },
      { original: 'χάρις', transliteration: 'cháris', meaning: 'Graça, favor imerecido', ref: 'Efésios 2:8' },
    ],
    exercise: {
      prompt: 'Ao ler a palavra grega χάρις (graça), qual é a transliteração correta da letra final ς?',
      options: [
        'Sigma final (“s”).',
        'Cê cedilha (“ç”).',
        'Zeta final (“z”).',
      ],
      correctIndex: 0,
      feedback:
        'Muito bem! No Grego Koiné, o sigma muda de σ para ς quando aparece na última posição da palavra.',
    },
  },
  {
    id: 'ini-04-aramaico-jesus',
    track: 'iniciante',
    order: 4,
    language: 'Aramaico',
    title: 'O Aramaico de Daniel e as palavras de Jesus',
    durationMin: 5,
    objective: 'Reconhecer expressões aramaicas preservadas no texto bíblico e seu valor histórico.',
    explanation:
      'Após o exílio babilônico, o aramaico tornou-se a língua cotidiana da maioria dos judeus na Palestina. Nos Evangelhos, Marcos e Paulo preservam frases exatas em aramaico seguidas de sua tradução grega para leitores gentios — como “Abba” (Pai), “Talita cumi” (Menina, levanta-te) e “Maranata” (Vem, Senhor nosso!).',
    biblicalFoundation: 'Daniel 7:13–14; Marcos 5:41; Marcos 14:36; 1 Coríntios 16:22',
    examples: [
      { original: 'אַבָּא', transliteration: 'ʾabbā', meaning: 'Pai (confiança filial reverente)', ref: 'Romanos 8:15' },
      { original: 'מָרָנָא תָא', transliteration: 'mārānā tā', meaning: 'Vem, Senhor nosso!', ref: '1 Coríntios 16:22' },
    ],
    exercise: {
      prompt: 'Qual expressão aramaica preservada em 1 Coríntios 16:22 expressa o anseio pela volta de Cristo?',
      options: [
        'Maranata (“Vem, Senhor nosso!”).',
        'Talita cumi (“Menina, levanta-te!”).',
        'Efatá (“Abre-te!”).',
      ],
      correctIndex: 0,
      feedback:
        'Correto! “Maranata” (mārānā tā) era uma oração litúrgica da igreja primitiva esperando o retorno do Senhor.',
    },
  },
  {
    id: 'ini-05-vocabulario-alianca',
    track: 'iniciante',
    order: 5,
    language: 'Hebraico',
    title: 'Vocabulário essencial da Aliança no AT',
    durationMin: 6,
    objective: 'Dominar termos centrais da teologia do Antigo Testamento em seu contexto.',
    explanation:
      'Certas palavras hebraicas funcionam como pilares de todo o Antigo Testamento: hesed (amor leal e fiel à aliança), emet (fidelidade, firmeza, verdade), shalom (integridade plena diante de Deus) e ruach (vento, fôlego, Espírito). Reconhecê-las revela ecos profundos entre Salmos, Profetas e o Novo Testamento.',
    biblicalFoundation: 'Êxodo 34:6; Salmos 136:1; Números 6:24–26',
    examples: [
      { original: 'חֶסֶד', transliteration: 'ḥesed', meaning: 'Amor leal, misericórdia pactual', ref: 'Êxodo 34:6' },
      { original: 'אֱמֶת', transliteration: 'ʾĕmet', meaning: 'Fidelidade confiável, verdade firme', ref: 'Salmos 117:2' },
    ],
    exercise: {
      prompt: 'Qual termo hebraico sintetiza o amor leal e fiel de Deus à Sua aliança em Êxodo 34:6 e Salmo 136?',
      options: [
        'Hesed (חֶסֶד).',
        'Bereshit (בְּרֵאשִׁית).',
        'Hosana (הוֹשִׁיעָה נָּא).',
      ],
      correctIndex: 0,
      feedback:
        'Exatamente! “Hesed” expressa a lealdade amorosa e constante de Deus para com o Seu povo.',
    },
  },
  {
    id: 'ini-06-vocabulario-evangelho',
    track: 'iniciante',
    order: 6,
    language: 'Grego Koiné',
    title: 'Vocabulário essencial do Evangelho no NT',
    durationMin: 6,
    objective: 'Compreender termos centrais da mensagem apostólica e comparar traduções com discernimento.',
    explanation:
      'No Novo Testamento, termos como euangelion (boas novas), charis (graça), pistis (fé/confiança fiel), koinonia (comunhão participativa) e ekklesia (assembleia convocada / Igreja) moldam o vocabulário da fé cristã. Comparar versões como ARA, NVI, NAA e NTLH ajuda o iniciante a perceber essas riquezas mesmo antes de ler frases completas em grego.',
    biblicalFoundation: 'Romanos 1:16; Efésios 2:8–9; Atos 2:42',
    examples: [
      { original: 'εὐαγγέλιον', transliteration: 'euangélion', meaning: 'Boas novas, proclamação de salvação', ref: 'Marcos 1:1' },
      { original: 'κοινωνία', transliteration: 'koinōnía', meaning: 'Comunhão, participação mútua', ref: 'Atos 2:42' },
    ],
    exercise: {
      prompt: 'O que melhor descreve o sentido bíblico de “koinōnía” (κοινωνία) em Atos 2:42?',
      options: [
        'Participação mútua, partilha e comunhão ativa no Corpo de Cristo.',
        'Apenas uma saudação formal rápida na porta da sinagoga.',
        'Um cargo político do império romano.',
      ],
      correctIndex: 0,
      feedback:
        'Perfeito! Koinonia envolve vida compartilhada, cuidado mútuo e participação comum em Cristo.',
    },
  },

  // TRILHA AVANÇADA (6 etapas)
  {
    id: 'ava-01-raizes-binyanim',
    track: 'avancado',
    order: 1,
    language: 'Hebraico',
    title: 'Raízes triliterais e sistema verbal hebraico (Binyanim)',
    durationMin: 8,
    objective: 'Analisar como troncos verbais hebraicos alteram voz, causatividade e nuance narrativa.',
    explanation:
      'No estudo avançado do Hebraico, observar o binyan (tronco verbal) esclarece quem age e como a ação ocorre. Por exemplo, a raiz כ-ב-ד (k-b-d, “ser pesado/honrado”) no Qal significa “ser pesado/endurecido”, no Piel “honrar” (Êx 20:12) e no Hiphil “tornar pesado/endurecer”. Ainda assim, cada ocorrência precisa ser verificada no léxico e no contexto narrativo.',
    biblicalFoundation: 'Êxodo 20:12; Gênesis 5:24; Salmos 23:3',
    examples: [
      { original: 'כַּבֵּד', transliteration: 'kabbēd (Piel)', meaning: 'Honra (dar peso e dignidade)', ref: 'Êxodo 20:12' },
      { original: 'יַנְחֵנִי', transliteration: 'yanḥēnî (Hiphil)', meaning: 'Guia-me / conduz-me', ref: 'Salmos 23:3' },
    ],
    exercise: {
      prompt: 'Qual papel o tronco verbal Hiphil frequentemente desempenha no hebraico bíblico?',
      options: [
        'Indicar ação causativa (fazer alguém/algo realizar ou experimentar a ação).',
        'Transformar todo verbo em substantivo plural feminino.',
        'Eliminar o sujeito da oração em textos poéticos.',
      ],
      correctIndex: 0,
      feedback:
        'Correto! O Hiphil é caracteristicamente o tronco causativo ativo, sempre conferido no contexto e no léxico.',
    },
  },
  {
    id: 'ava-02-paralelismo-poesia',
    track: 'avancado',
    order: 2,
    language: 'Hebraico',
    title: 'Paralelismo hebraico e estrutura poética',
    durationMin: 7,
    objective: 'Interpretar Salmos e Provérbios pela relação entre linhas paralelas, não por rima sonora.',
    explanation:
      'A poesia hebraica não se baseia em rima de sons finais, mas em paralelismo de ideias: a segunda linha reforça, intensifica, contrasta ou completa a primeira (“A, e mais ainda, B”). Compreender isso evita criar doutrinas artificiais separando artificialmente termos que o poeta usou como par complementar (ex.: “alma” e “espírito” ou “lei” e “testemunho” em Salmos 19:7).',
    biblicalFoundation: 'Salmos 19:1–9; Provérbios 10:1; Isaías 55:6–9',
    examples: [
      { original: 'הַשָּׁמַיִם מְסַפְּרִים כְּבוֹד־אֵל', transliteration: 'haššāmayim mĕsappĕrîm kĕbôd-ʾēl', meaning: 'Os céus proclamam a glória de Deus // e o firmamento anuncia as obras de suas mãos', ref: 'Salmos 19:1' },
    ],
    exercise: {
      prompt: 'Qual erro interpretativo o conhecimento do paralelismo hebraico ajuda a evitar?',
      options: [
        'Forçar uma diferença técnica rígida entre dois sinônimos poéticos usados em paralelo.',
        'Ler os Salmos em ordem numérica do 1 ao 150.',
        'Comparar citações do AT feitas no Novo Testamento.',
      ],
      correctIndex: 0,
      feedback:
        'Excelente! Reconhecer o paralelismo evita inventar distinções artificiais onde o poeta reforça a mesma verdade com beleza.',
    },
  },
  {
    id: 'ava-03-casos-artigo-grego',
    track: 'avancado',
    order: 3,
    language: 'Grego Koiné',
    title: 'Sintaxe dos casos e uso do artigo no Grego Koiné',
    durationMin: 8,
    objective: 'Compreender como casos e artigo definem relações teológicas precisas nas cartas e Evangelhos.',
    explanation:
      'A sintaxe grega resolve perguntas decisivas de interpretação. O genitivo pode expressar posse, origem, objetivo ou qualidade; o artigo definido identifica o sujeito em frases equativas (como em Jo 1:1) e pode unir dois substantivos sob um só referente na regra de Granville Sharp (como em Tt 2:13: “nosso grande Deus e Salvador Jesus Cristo”).',
    biblicalFoundation: 'João 1:1; Tito 2:13; Romanos 3:22',
    examples: [
      { original: 'τοῦ μεγάλου θεοῦ καὶ σωτῆρος ἡμῶν', transliteration: 'tou megalou theou kai sōtēros hēmōn', meaning: 'Do nosso grande Deus e Salvador (um único artigo unindo ambos os títulos em Cristo)', ref: 'Tito 2:13' },
    ],
    exercise: {
      prompt: 'Em João 1:1 (“kai theos ēn ho logos”), como o leitor sabe que “o Verbo” é o sujeito da oração?',
      options: [
        'Porque “ho logos” leva o artigo definido no nominativo, identificando o sujeito.',
        'Porque no grego o sujeito sempre precisa ser a última palavra da frase.',
        'Porque “theos” está no caso acusativo plural.',
      ],
      correctIndex: 0,
      feedback:
        'Preciso! O artigo definido “ho” identifica “logos” como sujeito, e “theos” anteposto destaca sua natureza plenamente divina.',
    },
  },
  {
    id: 'ava-04-aspecto-verbal-grego',
    track: 'avancado',
    order: 4,
    language: 'Grego Koiné',
    title: 'Aspecto verbal grego sem mitos exegéticos',
    durationMin: 8,
    objective: 'Distinguir Presente, Aoristo e Perfeito com rigor gramatical moderno.',
    explanation:
      'A linguística grega contemporânea mostra que os tempos verbais comunicam sobretudo aspecto — o ponto de vista do autor sobre a ação: Imperfectivo (Presente/Imperfeito: ação vista de dentro, em desenvolvimento), Perfectivo (Aoristo: ação vista de fora, como um todo) e Estativo (Perfeito: estado resultante de uma ação concluída). Isso evita afirmações exageradas em sermões.',
    biblicalFoundation: 'João 19:30; Efésios 2:8 (“pela graça sois salvos” — particípio perfeito); 1 João 3:9',
    examples: [
      { original: 'ἐστε σεσῳσμένοι', transliteration: 'este sesōsmenoi', meaning: 'Fostes salvos e permaneceis salvos (perfeito perifrástico)', ref: 'Efésios 2:8' },
    ],
    exercise: {
      prompt: 'Qual afirmação sobre o tempo Aoristo no Grego Koiné é linguisticamente correta?',
      options: [
        'Retrata a ação como um todo (visão global), sem afirmar por si só que ela foi instantânea.',
        'Significa sempre uma ação instantânea de poucos segundos que nunca pode se repetir.',
        'Indica exclusivamente eventos no futuro distante.',
      ],
      correctIndex: 0,
      feedback:
        'Muito bem! O aoristo dá a visão global (perfectiva) da ação — a duração real vem do contexto, não apenas do tempo verbal.',
    },
  },
  {
    id: 'ava-05-septuaginta-ponte',
    track: 'avancado',
    order: 5,
    language: 'Panorama',
    title: 'A Septuaginta (LXX) como ponte entre Hebraico e Grego',
    durationMin: 7,
    objective: 'Entender como a tradução grega do AT moldou o vocabulário teológico do Novo Testamento.',
    explanation:
      'Traduzida entre os séculos III e II a.C. em Alexandria, a Septuaginta (LXX) verteu o Antigo Testamento hebraico para o Grego Koiné. Os apóstolos conheciam e citavam frequentemente a LXX: palavras gregas como “kyrios” (Senhor, traduzindo YHWH), “ekklesia” (assembleia de Israel / Igreja) e “diatheke” (aliança) carregam toda a memória teológica do Hebraico por trás do texto grego.',
    biblicalFoundation: 'Lucas 4:18–19 (citando Isaías 61); Hebreus 8:8–12 (citando Jeremias 31)',
    examples: [
      { original: 'קָהָל → ἐκκλησία', transliteration: 'qāhāl → ekklēsía', meaning: 'Assembleia do povo de Deus (AT) → Igreja (NT)', ref: 'Deuteronômio 9:10; Mateus 16:18' },
    ],
    exercise: {
      prompt: 'Por que estudar a Septuaginta (LXX) ajuda a compreender melhor o vocabulário do Novo Testamento?',
      options: [
        'Porque mostra quais termos gregos os judeus e apóstolos usavam para traduzir conceitos hebraicos do AT.',
        'Porque a LXX foi escrita depois do livro de Apocalipse.',
        'Porque ela substituiu completamente os manuscritos hebraicos.',
      ],
      correctIndex: 0,
      feedback:
        'Exato! A LXX funciona como uma ponte vocabular e teológica entre o Antigo e o Novo Testamento.',
    },
  },
  {
    id: 'ava-06-semantica-exegese',
    track: 'avancado',
    order: 6,
    language: 'Metodologia',
    title: 'Semântica contextual e crítica responsável de traduções',
    durationMin: 8,
    objective: 'Aplicar o estudo lexical com responsabilidade, evitando falácias etimológicas e leituras isoladas.',
    explanation:
      'O melhor estudante de idiomas bíblicos usa léxicos (como BDB, HALOT, BDAG) e compara traduções para testar hipóteses, nunca para inventar sentidos “ocultos” que contradizem o contexto claro da passagem. Lembre-se: (1) contexto imediato vence etimologia antiga; (2) não despeje todos os sentidos do dicionário num único verso; (3) considere o gênero literário e o argumento do livro.',
    biblicalFoundation: '2 Timóteo 2:15; Atos 17:11; Neemias 8:8',
    examples: [
      { original: 'ὀρθοτομοῦντα', transliteration: 'orthotomounta', meaning: 'Manejar bem / expor com retidão a palavra da verdade', ref: '2 Timóteo 2:15' },
    ],
    exercise: {
      prompt: 'Qual é o critério mais confiável para definir o sentido de uma palavra grega ou hebraica em um versículo?',
      options: [
        'O uso da palavra no contexto imediato da frase, do parágrafo e do livro bíblico.',
        'A semelhança sonora com alguma palavra moderna em português ou inglês.',
        'Somar todos os significados possíveis listados no dicionário ao mesmo tempo.',
      ],
      correctIndex: 0,
      feedback:
        'Impecável! O contexto imediato e literário determina o sentido preciso — jamais a sonoridade moderna ou a soma artificial de definições.',
    },
  },
];

export interface LanguageQuizItem {
  id: string;
  language: 'Hebraico' | 'Aramaico' | 'Grego Koiné' | 'Metodologia';
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  reference: string;
}

export const ORIGINAL_LANGUAGES_QUIZ: LanguageQuizItem[] = [
  {
    id: 'lq-1',
    language: 'Hebraico',
    prompt: 'Em que direção o Hebraico Bíblico é lido e quantas letras consonantais compõem seu alfabeto?',
    options: [
      'Da direita para a esquerda, com 22 consoantes.',
      'Da esquerda para a direita, com 24 consoantes.',
      'De cima para baixo, com 26 letras.',
      'Da direita para a esquerda, com 30 vogais.',
    ],
    correctIndex: 0,
    explanation:
      'O alfabeto hebraico (Alef-Bet) tem 22 consoantes e é lido da direita para a esquerda (RTL). Os sinais vocálicos (nikkud) são marcados ao redor das consoantes.',
    reference: 'Salmos 119',
  },
  {
    id: 'lq-2',
    language: 'Aramaico',
    prompt: 'Qual grande bloco do livro de Daniel foi originalmente redigido em Aramaico Bíblico?',
    options: [
      'Daniel 2:4b–7:28',
      'Daniel 1:1–2:3',
      'Daniel 9:1–12:13',
      'Apenas o capítulo 12',
    ],
    correctIndex: 0,
    explanation:
      'Daniel 2:4b–7:28 foi escrito em aramaico imperial, destacando a soberania universal de Deus sobre os reinos gentílicos.',
    reference: 'Daniel 2:4b–7:28',
  },
  {
    id: 'lq-3',
    language: 'Grego Koiné',
    prompt: 'O que o tempo perfeito em “Tetélestai” (Τετέλεσται, Jo 19:30) comunica teologicamente?',
    options: [
      'Uma obra plenamente concluída cujos resultados salvíficos permanecem vigentes.',
      'Uma ação que ainda não havia começado na cruz.',
      'Uma hipótese condicional sem cumprimento garantido.',
      'Um desejo futuro do narrador.',
    ],
    correctIndex: 0,
    explanation:
      'O perfeito grego retrata um estado presente resultante de uma ação completada: o sacrifício de Cristo foi consumado e seus efeitos continuam ativos.',
    reference: 'João 19:30',
  },
  {
    id: 'lq-4',
    language: 'Hebraico',
    prompt: 'Qual é a tradução mais fiel para o campo semântico de “hesed” (חֶסֶד) no AT?',
    options: [
      'Amor leal, misericórdia fiel ligada à aliança de Deus.',
      'Medo reverente diante de tempestades.',
      'Silêncio litúrgico no templo.',
      'Sabedoria matemática dos escribas.',
    ],
    correctIndex: 0,
    explanation:
      '“Hesed” une amor, fidelidade pactual e misericórdia prática — por isso diferentes traduções usam “amor” ou “misericórdia”.',
    reference: 'Salmos 136:1; Êxodo 34:6',
  },
  {
    id: 'lq-5',
    language: 'Metodologia',
    prompt: 'Por que explicar “dynamis” (Rm 1:16) dizendo que o evangelho é “dinamite” é uma falácia linguística?',
    options: [
      'Porque projeta uma invenção moderna (séc. XIX) de volta ao sentido do Grego Koiné do século I.',
      'Porque “dynamis” é uma palavra aramaica e não grega.',
      'Porque Paulo nunca usou a palavra “dynamis” em suas cartas.',
      'Porque o termo significa fraqueza humana em grego.',
    ],
    correctIndex: 0,
    explanation:
      'A dinamite foi inventada por Alfred Nobel em 1867. No século I, “dynamis” significava poder, capacidade eficaz ou força operante — não explosivo.',
    reference: 'Romanos 1:16',
  },
  {
    id: 'lq-6',
    language: 'Grego Koiné',
    prompt: 'Por que o termo “parákletos” (παράκλητος) em João 14:16 aparece como Consolador, Conselheiro ou Auxiliador em diferentes versões?',
    options: [
      'Porque designa alguém chamado para estar ao lado como defensor, auxiliador e encorajador.',
      'Porque existem três manuscritos contraditórios com palavras diferentes.',
      'Porque a palavra não tinha significado conhecido na antiguidade.',
      'Porque se refere exclusivamente a profetas do Antigo Testamento.',
    ],
    correctIndex: 0,
    explanation:
      '“Parákletos” reúne as ideias de assistência, defesa, consolo e orientação — diferentes traduções destacam facetas legítimas desse mesmo termo.',
    reference: 'João 14:16',
  },
];

export function countCompletedLanguageStages(rewardedActionIds: readonly string[] | undefined): {
  iniciante: number;
  avancado: number;
  total: number;
  totalAvailable: number;
} {
  const set = new Set(rewardedActionIds ?? []);
  let iniciante = 0;
  let avancado = 0;
  for (const st of LANGUAGE_TRACK_STAGES) {
    if (set.has(`study:language_stage:${st.id}`)) {
      if (st.track === 'iniciante') iniciante += 1;
      else avancado += 1;
    }
  }
  return {
    iniciante,
    avancado,
    total: iniciante + avancado,
    totalAvailable: LANGUAGE_TRACK_STAGES.length,
  };
}
