export interface SermonExerciseV040 {
  id: string;
  type: 'Expositivo' | 'Temático';
  title: string;
  baseRef: string;
  objective: string;
  outlineSteps: string[];
  commonPitfall: string;
  selfCheckPrompt: string;
}

export interface OratoryExerciseV040 {
  id: string;
  title: string;
  focus: 'Clareza' | 'Estrutura' | 'Argumentação' | 'Expressão';
  prompt: string;
  timeMinutes: number;
  rubric: string[];
}

export interface BiblicalLanguageDrillV040 {
  id: string;
  language: 'Hebraico' | 'Grego';
  original: string;
  transliteration: string;
  glosses: string[];
  contextExample: string;
  warningNote: string;
  ref: string;
}

export interface ResponsibleGiftReflectionV040 {
  id: string;
  theme: string;
  biblicalBasis: string;
  guidingQuestions: string[];
  safeguardNote: string;
}

/**
 * Tevok v0.4.0 — Progressive, non-diagnostic Ministry Formation exercises
 * for Preaching, Oratory, Biblical Languages, and Responsible Gifts Reflection.
 * Explicitly NEVER claims to diagnose a person's spiritual gift automatically.
 */
export const SERMON_EXERCISES_V040: SermonExerciseV040[] = [
  {
    id: 'se-exo-3',
    type: 'Expositivo',
    title: 'Da sarça ardente à confiança na missão',
    baseRef: 'Êxodo 3:1–15',
    objective: 'Apresentar a soberania e fidelidade pactual de Deus como base para vencer o medo.',
    outlineSteps: [
      'Contexto: Moisés em Midiã após 40 anos longe do Egito',
      'Ideia central: Deus ouve o clamor do Seu povo e garante Sua presença fiel',
      'Divisões brotando dos verbos do texto: desci, enviei, estarei contigo',
      'Ligação cristológica: Jesus como o “Eu Sou” presente em João 8:58',
      'Aplicação pastoral: obediência humilde sem apoiar-se apenas na autossuficiência',
    ],
    commonPitfall: 'Transformar a sarça em metáfora arbitrária sem explicar a revelação do nome YHWH.',
    selfCheckPrompt: 'Sua ideia central poderia ser reconhecida por Moisés e pelos primeiros leitores?',
  },
  {
    id: 'se-rom-8',
    type: 'Expositivo',
    title: 'Nenhuma condenação e adoção no Espírito',
    baseRef: 'Romanos 8:1–17',
    objective: 'Equilibrar segurança em Cristo com chamada à mortificação do pecado.',
    outlineSteps: [
      'Problema resolvido pela cruz: a Lei expõe o pecado, Cristo vence a condenação (v. 1–4)',
      'Contraste: mentalidade da carne vs. mentalidade do Espírito (v. 5–11)',
      'Identidade: filhos adotivos que clamam “Aba, Pai” (v. 12–17)',
      'Aplicação: abandonar culpa paralisante e cultivar obediência filial diária',
    ],
    commonPitfall: 'Citar apenas o v. 1 sem mencionar o v. 13 sobre viver pelo Espírito.',
    selfCheckPrompt: 'Você distinguiu convicção saudável de pecado de condenação legalista?',
  },
  {
    id: 'se-tem-esperanca',
    type: 'Temático',
    title: 'Esperança cristã em tempos de luto e incerteza',
    baseRef: 'Salmo 23; João 11:25; 1 Tessalonicenses 4:13–18',
    objective: 'Conectar a promessa bíblica de presença divina e ressurreição sem negar a dor real.',
    outlineSteps: [
      'O luto honesto nas Escrituras (Sl 23:4; Jo 11:35)',
      'Cristo como a ressurreição e a vida (Jo 11:25)',
      'O consolo futuro da volta do Senhor (1 Ts 4:18)',
      'Prática comunitária: chorar com os que choram (Rm 12:15)',
    ],
    commonPitfall: 'Oferecer frases fáceis que minimizam a dor genuína da congregação.',
    selfCheckPrompt: 'Cada versículo citado respeitou seu próprio contexto antes de compor o tema?',
  },
];

export const ORATORY_EXERCISES_V040: OratoryExerciseV040[] = [
  {
    id: 'or-resumo-90s',
    title: 'Síntese em 90 segundos',
    focus: 'Clareza',
    prompt: 'Explique a ideia central de Gálatas 5:22–23 em voz alta em até 90 segundos sem usar jargões não explicados.',
    timeMinutes: 3,
    rubric: ['Frase inicial clara', 'Uma ideia central memorável', 'Linguagem acessível a um visitante'],
  },
  {
    id: 'or-transicao',
    title: 'Pontes lógicas entre pontos',
    focus: 'Estrutura',
    prompt: 'Conecte explicação histórica, teologia e aplicação prática usando transições naturais em vez de listas secas.',
    timeMinutes: 5,
    rubric: ['Conexão causal entre seções', 'Ritmo pausado', 'Retomada do versículo base'],
  },
  {
    id: 'or-objecao',
    title: 'Resposta mansa a uma objeção',
    focus: 'Argumentação',
    prompt: 'Responda em 2 minutos à pergunta: “Por que ler o Antigo Testamento hoje?” com firmeza bíblica e gentileza (1 Pe 3:15).',
    timeMinutes: 4,
    rubric: ['Respeito à pergunta', 'Argumento ancorado em texto real', 'Tom pastoral sem arrogância'],
  },
  {
    id: 'or-leitura-publica',
    title: 'Leitura expressiva das Escrituras',
    focus: 'Expressão',
    prompt: 'Leia o Salmo 121 em voz alta variando pausas, respiração e ênfase nas mudanças de voz sem dramatização artificial.',
    timeMinutes: 4,
    rubric: ['Dicção clara', 'Pausas naturais', 'Reverência coerente com o texto'],
  },
];

export const LANGUAGE_DRILLS_V040: BiblicalLanguageDrillV040[] = [
  {
    id: 'ld-heb-chesed',
    language: 'Hebraico',
    original: 'חֶסֶד',
    transliteration: 'chesed',
    glosses: ['amor leal', 'misericórdia pactual', 'bondade fiel'],
    contextExample: 'Salmo 136 repete em cada verso que o “chesed” do Senhor dura para sempre.',
    warningNote: 'Evite reduzir a “sentimento passageiro”; o termo envolve compromisso fiel de aliança.',
    ref: 'Êxodo 34:6; Salmo 136:1',
  },
  {
    id: 'ld-heb-shalom',
    language: 'Hebraico',
    original: 'שָׁלוֹם',
    transliteration: 'shalom',
    glosses: ['paz', 'integridade', 'bem-estar pleno', 'harmonia'],
    contextExample: 'Na bênção sacerdotal, shalom abrange reconciliação completa sob o favor divino.',
    warningNote: 'Não significa apenas ausência de conflito armado.',
    ref: 'Números 6:24–26; Isaías 9:6',
  },
  {
    id: 'ld-heb-ruach',
    language: 'Hebraico',
    original: 'רוּחַ',
    transliteration: 'ruach',
    glosses: ['espírito', 'sopro', 'vento', 'fôlego'],
    contextExample: 'O contexto decide se ruach traduz vento natural, fôlego humano ou Espírito de Deus.',
    warningNote: 'Nunca some todos os significados do léxico em um único versículo.',
    ref: 'Gênesis 1:2; Ezequiel 37:9',
  },
  {
    id: 'ld-grk-logos',
    language: 'Grego',
    original: 'λόγος',
    transliteration: 'logos',
    glosses: ['palavra', 'mensagem', 'relato', 'razão', 'o Verbo eterno'],
    contextExample: 'Em João 1:1, o contexto identifica Logos como a Pessoa eterna do Filho.',
    warningNote: 'Em Atos 19:38 o mesmo substantivo significa simplesmente “assunto/causa”.',
    ref: 'João 1:1, 14; Atos 19:38',
  },
  {
    id: 'ld-grk-charis',
    language: 'Grego',
    original: 'χάρις',
    transliteration: 'charis',
    glosses: ['graça', 'favor imerecido', 'dom', 'gratidão'],
    contextExample: 'Em Efésios 2:8, designa a iniciativa salvadora gratuita de Deus.',
    warningNote: 'Em Lucas 6:32–34 pode expressar “crédito/gratidão” — sempre confira o contexto.',
    ref: 'Efésios 2:8–9; Lucas 6:32',
  },
  {
    id: 'ld-grk-agape',
    language: 'Grego',
    original: 'ἀγάπη',
    transliteration: 'agapē',
    glosses: ['amor sacrificial', 'amor comprometido', 'estima'],
    contextExample: '1 Coríntios 13 descreve agapē como ação concreta paciente e bondosa.',
    warningNote: 'Evite exagerar a separação absoluta entre agapē e philia em todos os versículos (ex.: Jo 21).',
    ref: '1 Coríntios 13:4–7; João 21:15–17',
  },
];

export const RESPONSIBLE_GIFT_REFLECTIONS_V040: ResponsibleGiftReflectionV040[] = [
  {
    id: 'rg-servico',
    theme: 'Discernimento através do serviço real',
    biblicalBasis: '1 Coríntios 12:4–7; 1 Pedro 4:10–11',
    guidingQuestions: [
      'Em quais áreas práticas da igreja local tenho servido com constância e alegria?',
      'Outras pessoas maduras na fé confirmam edificação quando sirvo nesse espaço?',
      'Meu foco está em edificar o corpo de Cristo ou em obter reconhecimento pessoal?',
    ],
    safeguardNote: 'Nenhum teste automático define dons espirituais. O discernimento é comunitário, bíblico e progressivo.',
  },
  {
    id: 'rg-fruto',
    theme: 'Caráter (fruto) antes de performance (dom)',
    biblicalBasis: 'Gálatas 5:22–23; 1 Coríntios 13:1–3',
    guidingQuestions: [
      'Como reajo quando preciso cooperar com irmãos que pensam diferente de mim?',
      'Estou crescendo em mansidão, domínio próprio e amor sacrificial ao lado do aprendizado bíblico?',
    ],
    safeguardNote: 'Os dons capacitam para o serviço, mas o fruto do Espírito reflete a semelhança de Cristo no caráter.',
  },
];
