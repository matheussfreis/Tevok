import { BOOKS_INFO, BookStudyInfo } from './booksData';
import { getPlacesForChapter } from '../engine/bibleLocationMap';
import type { MessageAngle, MessagePerspective } from './messagePerspectivesData';

export const PERSPECTIVE_THEMES = [
  'Graça e Cuidado',
  'Oração e Intimidade',
  'Liderança e Serviço',
  'Fé em Meio à Crise',
  'Perdão e Reconciliação',
  'Sabedoria Prática',
  'Missões e Testemunho',
  'Santificação e Caráter',
  'Esperança e Eternidade',
  'Família e Comunidade',
  'Justiça e Compaixão',
  'Obra do Espírito Santo',
] as const;

export type PerspectiveTheme = (typeof PERSPECTIVE_THEMES)[number];

interface ThemeTemplate {
  focusLabel: string;
  angleTitles: [string, string, string];
  lenses: [string, string, string];
  insights: [
    (ref: string, book: string, theme: string) => string,
    (ref: string, book: string, theme: string) => string,
    (ref: string, book: string, theme: string) => string
  ];
  questions: [string, string, string];
  sceneHint: (book: string, ch: number) => string;
  truthHint: (mainTheme: string) => string;
}

const THEME_TEMPLATES: Record<PerspectiveTheme, ThemeTemplate> = {
  'Graça e Cuidado': {
    focusLabel: 'Coração acolhedor de Deus',
    angleTitles: ['Deus toma a iniciativa', 'Permitir ser cuidado', 'Repartir a graça recebida'],
    lenses: ['Graça preveniente', 'Humildade de receber', 'Cuidado mútuo'],
    insights: [
      (ref, book) => `Em ${ref}, a história de ${book} revela que o Senhor se aproxima primeiro, antes de qualquer mérito ou desempenho humano.`,
      (ref) => `Muitas vezes tentamos provar força diante de ${ref}, mas crescer espiritualmente exige baixar a guarda e aceitar o cuidado fiel de Deus.`,
      (ref) => `Quem experimenta o amparo de Deus em ${ref} torna-se canal sereno de acolhimento para quem hoje caminha cansado.`,
    ],
    questions: [
      'Onde você ainda tenta merecer o que Deus quer oferecer por graça?',
      'Qual área da sua semana precisa descansar no cuidado do Senhor?',
      'Quem próximo a você precisa sentir essa mesma bondade hoje?',
    ],
    sceneHint: (b, ch) => `Leitura pastoral de ${b} ${ch} contemplando como o Deus da aliança sustenta pessoas reais em suas fraquezas.`,
    truthHint: (mt) => `A graça nunca ignora a verdade: ela cumpre o propósito de ${mt.toLowerCase()}`,
  },
  'Oração e Intimidade': {
    focusLabel: 'Diálogo honesto com o Pai',
    angleTitles: ['Falar com sinceridade', 'Escutar antes de agir', 'Esperar no tempo de Deus'],
    lenses: ['Vida devocional', 'Silêncio reverente', 'Perseverança'],
    insights: [
      (ref) => `${ref} nos convida a abandonar frases prontas e trazer diante de Deus tanto a alegria quanto a angústia real do coração.`,
      (ref, book) => `No ritmo de ${book}, a oração molda decisões antes que a pressão externa fale mais alto do que a Palavra.`,
      (ref) => `Mesmo quando a resposta demora, ${ref} lembra que o silêncio de Deus nunca significa ausência de amor.`,
    ],
    questions: [
      'O que você tem evitado dizer abertamente a Deus em oração?',
      'Qual decisão desta semana precisa de silêncio e escuta antes de agir?',
      'Que promessa das Escrituras sustenta sua espera hoje?',
    ],
    sceneHint: (b, ch) => `Meditação em ${b} ${ch} observando como a comunhão com Deus reorienta medos, planos e prioridades.`,
    truthHint: (mt) => `A oração alinha nosso coração ao plano maior: ${mt.toLowerCase()}`,
  },
  'Liderança e Serviço': {
    focusLabel: 'Autoridade moldada pela toalha',
    angleTitles: ['Servir antes de liderar', 'Cuidar de pessoas, não de palco', 'Prestar contas com humildade'],
    lenses: ['Serviço humilde', 'Pastoreio', 'Integridade'],
    insights: [
      (ref) => `${ref} confronta a busca por status e mostra que no Reino a verdadeira influência nasce de servir em silêncio.`,
      (ref, book) => `Ao longo de ${book}, líderes saudáveis protegem o rebanho em vez de usar pessoas para construir a própria imagem.`,
      (ref) => `A luz de ${ref} lembra que caráter transparente e prestação de contas protegem qualquer ministério.`,
    ],
    questions: [
      'Onde sua influência pode aliviar o peso de alguém hoje?',
      'Você está servindo com alegria mesmo quando ninguém aplaude?',
      'A quem você presta contas com sinceridade na sua caminhada?',
    ],
    sceneHint: (b, ch) => `Olhar ministerial sobre ${b} ${ch}: como Deus forma caráter antes de confiar influência.`,
    truthHint: (mt) => `Servir com inteireza torna visível a mensagem de ${mt.toLowerCase()}`,
  },
  'Fé em Meio à Crise': {
    focusLabel: 'Confiança quando o chão treme',
    angleTitles: ['Fé não nega a dor', 'Âncora além das circunstâncias', 'Um passo por vez'],
    lenses: ['Lamento honesto', 'Esperança firme', 'Obediência prática'],
    insights: [
      (ref) => `${ref} mostra que pessoas fiéis também sentem medo e cansaço — fé madura não é fingir invulnerabilidade.`,
      (ref, book) => `O arco de ${book} ensina que a fidelidade de Deus permanece maior do que crises políticas, familiares ou interiores.`,
      (ref) => `Quando o mapa inteiro não aparece, ${ref} desafia a dar com calma apenas o próximo passo de obediência.`,
    ],
    questions: [
      'Qual tempestade atual tem testado sua confiança em Deus?',
      'Que verdade bíblica não muda mesmo que tudo mude ao redor?',
      'Qual é o único passo fiel que você pode dar ainda hoje?',
    ],
    sceneHint: (b, ch) => `Reflexão sobre ${b} ${ch} em meio às pressões e provações que fortalecem a perseverança cristã.`,
    truthHint: (mt) => `As crises não anulam o propósito redentor: ${mt.toLowerCase()}`,
  },
  'Perdão e Reconciliação': {
    focusLabel: 'Ponte construída pela graça',
    angleTitles: ['Reconhecer a própria necessidade', 'Quebrar ciclos de rancor', 'Restaurar com sabedoria'],
    lenses: ['Arrependimento', 'Misericórdia ativa', 'Limites saudáveis'],
    insights: [
      (ref) => `${ref} nos coloca diante do espelho da graça: perdoamos bem quando lembramos o quanto já fomos perdoados.`,
      (ref) => `Reter mágoa aprisiona quem fere e quem sofre; ${ref} abre caminho para a paz que só a cruz sustenta.`,
      (ref) => `Perdoar é decisão espiritual imediata; reconstruir confiança exige sabedoria, verdade e tempo, como ecoa ${ref}.`,
    ],
    questions: [
      'Há alguma ofensa antiga que ainda ocupa espaço demais na sua mente?',
      'Você precisa pedir perdão a alguém com humildade concreta?',
      'Como unir perdão sincero com limites sábios e respeitosos?',
    ],
    sceneHint: (b, ch) => `Leitura relacional de ${b} ${ch} destacando como Deus restaura pontes quebradas pelo orgulho.`,
    truthHint: (mt) => `A reconciliação reflete a beleza de ${mt.toLowerCase()}`,
  },
  'Sabedoria Prática': {
    focusLabel: 'Discernimento para a vida comum',
    angleTitles: ['Pensar à luz da Escritura', 'Escutar bons conselhos', 'Coerência nos pequenos hábitos'],
    lenses: ['Discernimento', 'Comunidade sábia', 'Rotina diária'],
    insights: [
      (ref) => `${ref} lembra que fé bíblica ilumina decisões reais sobre tempo, dinheiro, palavras e prioridades.`,
      (ref, book) => `Em ${book}, quem recusa correção tropeça mais rápido; humildade para aprender é marca de maturidade.`,
      (ref) => `Pequenas escolhas repetidas em silêncio moldam o futuro que ${ref} nos convida a discernir com prudência.`,
    ],
    questions: [
      'Qual decisão cotidiana precisa de mais calma e menos impulso?',
      'Você tem buscado conselhos de pessoas maduras na fé?',
      'Que hábito simples pode melhorar sua semana a partir de hoje?',
    ],
    sceneHint: (b, ch) => `Aplicação cotidiana de ${b} ${ch}: fé que pensa, escolhe e constrói com prudência.`,
    truthHint: (mt) => `Sabedoria verdadeira se enraíza em ${mt.toLowerCase()}`,
  },
  'Missões e Testemunho': {
    focusLabel: 'Anunciar Cristo com amor',
    angleTitles: ['Ver pessoas como Deus vê', 'Falar com clareza e mansidão', 'Vida que confirma a palavra'],
    lenses: ['Compaixão missionária', 'Comunicação do evangelho', 'Testemunho íntegro'],
    insights: [
      (ref) => `${ref} alarga nosso olhar para além da própria bolha, revelando a compaixão de Deus por todos os povos.`,
      (ref) => `Anunciar a boa-nova em ${ref} exige verdade sem arrogância — escutando perguntas reais antes de responder.`,
      (ref) => `O mundo lê nossa coerência diária antes de ouvir nossos discursos; ${ref} une palavra e caráter.`,
    ],
    questions: [
      'Quem no seu convívio parece distante, mas precisa de acolhimento genuíno?',
      'Como explicar sua fé em Jesus de forma simples e respeitosa?',
      'Suas atitudes desta semana confirmam a mensagem que você confessa?',
    ],
    sceneHint: (b, ch) => `Perspectiva missionária de ${b} ${ch}: o alcance da graça rompendo fronteiras culturais e pessoais.`,
    truthHint: (mt) => `O testemunho cristão ecoa o coração de ${mt.toLowerCase()}`,
  },
  'Santificação e Caráter': {
    focusLabel: 'Moldados à imagem de Cristo',
    angleTitles: ['Mudança de dentro para fora', 'Vigilância nas motivações', 'Perseverar sem perfeccionismo'],
    lenses: ['Transformação interior', 'Integridade', 'Crescimento contínuo'],
    insights: [
      (ref) => `${ref} aponta além da aparência externa: Deus transforma intenções, palavras e afetos pela Sua verdade.`,
      (ref) => `O crescimento espiritual não começa corrigindo apenas comportamentos, mas sondando o que desejamos primeiro.`,
      (ref) => `Em ${ref}, santificação não é culpa pesada — é caminhar passo a passo na direção da liberdade em Cristo.`,
    ],
    questions: [
      'Qual atitude você tenta disfarçar por fora em vez de entregar a Deus por dentro?',
      'Que motivação oculta merece ser purificada hoje?',
      'Onde você já percebe evolução real na sua caminhada com Cristo?',
    ],
    sceneHint: (b, ch) => `Olhar formativo de ${b} ${ch}: como o Espírito forma caráter semelhante ao de Jesus.`,
    truthHint: (mt) => `Uma vida transformada testemunha ${mt.toLowerCase()}`,
  },
  'Esperança e Eternidade': {
    focusLabel: 'Olhos além do presente',
    angleTitles: ['O sofrimento não é a última palavra', 'Fidelidade à luz da eternidade', 'Alegria que sustenta'],
    lenses: ['Consolo escatológico', 'Propósito eterno', 'Alegria perseverante'],
    insights: [
      (ref) => `${ref} lembra que a história está nas mãos seguras de Deus e caminha para renovação completa.`,
      (ref) => `Enxergar além do agora ajuda a relativizar perdas passageiras e investir no que permanece para sempre.`,
      (ref) => `A esperança bíblica de ${ref} não é fuga da realidade, mas coragem para amar e servir hoje com firmeza.`,
    ],
    questions: [
      'O que tem roubado seu horizonte eterno nesta fase da vida?',
      'Como a certeza da volta de Cristo muda suas prioridades desta semana?',
      'A quem você pode levar esperança concreta hoje?',
    ],
    sceneHint: (b, ch) => `Leitura de esperança em ${b} ${ch} ancorada nas promessas eternas que apontam para Cristo.`,
    truthHint: (mt) => `A promessa futura ilumina o hoje: ${mt.toLowerCase()}`,
  },
  'Família e Comunidade': {
    focusLabel: 'Fé vivida no lar e na igreja',
    angleTitles: ['Ninguém cresce sozinho', 'Honrar gerações e lares', 'Amor nas coisas simples'],
    lenses: ['Koinonia', 'Cuidado intergeracional', 'Hospitalidade'],
    insights: [
      (ref) => `${ref} contraria o individualismo espiritual: Deus forma Seus filhos no tecido de uma comunidade real.`,
      (ref) => `Histórias bíblicas como ${ref} mostram que fidelidade no lar alcança filhos, netos e vizinhos.`,
      (ref) => `Pequenos gestos à mesa, escuta paciente e cuidado mútuo tornam palpável o amor descrito em ${ref}.`,
    ],
    questions: [
      'Como você pode fortalecer o diálogo e a paz na sua casa hoje?',
      'Quem da sua igreja precisa de uma mensagem de encorajamento?',
      'Que memória de fé você deseja deixar para os mais jovens?',
    ],
    sceneHint: (b, ch) => `Perspectiva comunitária de ${b} ${ch}: a fé encarnada em relações de cuidado e lealdade.`,
    truthHint: (mt) => `A comunhão saudável materializa ${mt.toLowerCase()}`,
  },
  'Justiça e Compaixão': {
    focusLabel: 'Defesa da dignidade humana',
    angleTitles: ['Fé que vê o vulnerável', 'Justiça sem violência', 'Generosidade concreta'],
    lenses: ['Ética do Reino', 'Compaixão ativa', 'Mordomia fiel'],
    insights: [
      (ref) => `${ref} revela um Deus que ouve o clamor do oprimido e rejeita culto desconectado de ética social.`,
      (ref) => `Buscar justiça em ${ref} não é ódio ao diferente, mas compromisso firme com verdade, equidade e misericórdia.`,
      (ref) => `A generosidade prática expressa confiança real de que tudo o que temos pertence ao Senhor.`,
    ],
    questions: [
      'Que injustiça cotidiana você se acostumou a ignorar?',
      'Como seus recursos e tempo podem abençoar alguém vulnerável neste mês?',
      'Você une firmeza na verdade com mansidão ao tratar pessoas?',
    ],
    sceneHint: (b, ch) => `Leitura ética de ${b} ${ch}: o encontro entre santidade diante de Deus e amor prático ao próximo.`,
    truthHint: (mt) => `O coração de Deus une verdade e compaixão: ${mt.toLowerCase()}`,
  },
  'Obra do Espírito Santo': {
    focusLabel: 'Poder com fruto e equilíbrio',
    angleTitles: ['Dependência diária do Espírito', 'Dons servindo em amor', 'Discernimento pela Palavra'],
    lenses: ['Plenitude no Espírito', 'Edificação da Igreja', 'Fidelidade bíblica'],
    insights: [
      (ref) => `${ref} lembra que a obra divina não avança por mera força humana, mas pelo sopro vivo de Deus.`,
      (ref) => `Toda capacitação espiritual existe para edificar, consolar e exortar o Corpo em ordem e amor.`,
      (ref) => `O Espírito Santo jamais contradiz a Escritura que Ele inspirou — Ele exalta sempre a Jesus Cristo.`,
    ],
    questions: [
      'Onde você está tentando avançar apenas na força do cansaço?',
      'Seu serviço tem edificado a comunidade com mansidão e ordem?',
      'Qual fruto do Espírito você sente maior necessidade de cultivar agora?',
    ],
    sceneHint: (b, ch) => `Perspectiva pneumatológica de ${b} ${ch}: Deus capacitando e renovando Seu povo com equilíbrio.`,
    truthHint: (mt) => `O Espírito glorifica a Cristo e torna vivo ${mt.toLowerCase()}`,
  },
};

const GROUP_THEME_POOL: Record<string, PerspectiveTheme[]> = {
  Evangelhos: ['Graça e Cuidado', 'Missões e Testemunho', 'Perdão e Reconciliação', 'Liderança e Serviço', 'Fé em Meio à Crise', 'Oração e Intimidade'],
  Atos: ['Obra do Espírito Santo', 'Missões e Testemunho', 'Família e Comunidade', 'Liderança e Serviço', 'Fé em Meio à Crise', 'Justiça e Compaixão'],
  'Cartas Paulinas': ['Graça e Cuidado', 'Santificação e Caráter', 'Família e Comunidade', 'Obra do Espírito Santo', 'Esperança e Eternidade', 'Liderança e Serviço'],
  'Cartas Gerais': ['Fé em Meio à Crise', 'Santificação e Caráter', 'Sabedoria Prática', 'Esperança e Eternidade', 'Justiça e Compaixão', 'Perdão e Reconciliação'],
  Pentateuco: ['Graça e Cuidado', 'Família e Comunidade', 'Justiça e Compaixão', 'Liderança e Serviço', 'Fé em Meio à Crise', 'Santificação e Caráter'],
  Históricos: ['Liderança e Serviço', 'Fé em Meio à Crise', 'Oração e Intimidade', 'Perdão e Reconciliação', 'Família e Comunidade', 'Justiça e Compaixão'],
  'Poéticos e Sabedoria': ['Oração e Intimidade', 'Sabedoria Prática', 'Fé em Meio à Crise', 'Graça e Cuidado', 'Esperança e Eternidade', 'Santificação e Caráter'],
  'Profetas Maiores': ['Justiça e Compaixão', 'Esperança e Eternidade', 'Fé em Meio à Crise', 'Obra do Espírito Santo', 'Graça e Cuidado', 'Perdão e Reconciliação'],
  'Profetas Menores': ['Justiça e Compaixão', 'Perdão e Reconciliação', 'Missões e Testemunho', 'Esperança e Eternidade', 'Oração e Intimidade', 'Santificação e Caráter'],
};

const FOCUS_VARIANTS = [
  'Olhar pastoral',
  'Olhar discipulador',
  'Olhar devocional',
  'Olhar missionário',
  'Olhar comunitário',
];

function buildBookGroup(book: BookStudyInfo): MessagePerspective['bookGroup'] {
  if (book.testament === 'NT') {
    if (book.group.includes('Evangelho')) return 'Evangelhos';
    if (book.id === 'act') return 'Atos';
    if (book.group.includes('Paulin')) return 'Cartas Paulinas';
    return 'Cartas Gerais';
  }
  if (book.group.includes('Pentateuco')) return 'Pentateuco';
  if (book.group.includes('Hist')) return 'Históricos';
  if (book.group.includes('Poé') || book.group.includes('Sabed')) return 'Poéticos e Sabedoria';
  if (book.group.includes('Maiores')) return 'Profetas Maiores';
  return 'Profetas Menores';
}

function makePerspective(
  book: BookStudyInfo,
  chapter: number,
  theme: PerspectiveTheme,
  variant: 0 | 1
): MessagePerspective {
  const tpl = THEME_TEMPLATES[theme];
  const group = buildBookGroup(book);
  const ref = `${book.name} ${chapter}`;
  const chId = `${book.id}-${chapter}`;
  const places = getPlacesForChapter(chId);
  const focus = FOCUS_VARIANTS[(book.order + chapter + variant) % FOCUS_VARIANTS.length];
  const angles: MessageAngle[] = [0, 1, 2].map((idx) => ({
    id: `pa-${book.id}-${chapter}-${variant}-${idx}`,
    label: tpl.angleTitles[idx],
    lens: tpl.lenses[idx],
    insight: tpl.insights[idx](ref, book.name, theme),
    heartQuestion: tpl.questions[idx],
  }));

  const title =
    variant === 0
      ? `${book.name} ${chapter}: ${tpl.focusLabel}`
      : `${book.name} ${chapter}: ${theme} (${focus})`;

  return {
    id: `persp-${book.id}-${chapter}-${variant}`,
    reference: ref,
    chapterId: chId,
    title,
    bookGroup: group,
    testament: book.testament,
    bookId: book.id,
    bookName: book.name,
    theme,
    focusTag: focus,
    placeId: places[0]?.id,
    scene: tpl.sceneHint(book.name, chapter),
    centralTruth: tpl.truthHint(book.mainTheme),
    angles,
    xpReward: 10,
  };
}

/**
 * Generates 2,040+ unique canonical perspectives covering all 66 books (NT + AT).
 * - Every single chapter of the Bible (1,189) gets a primary perspective.
 * - All 260 NT chapters + 600 AT chapters get a second distinct thematic lens.
 * Total generated = 1,189 + 260 + 600 = 2,049 (plus 18 handcrafted = 2,067 total!).
 */
export function generateCanonicalPerspectives(): MessagePerspective[] {
  const list: MessagePerspective[] = [];
  let extraAtCount = 0;

  for (const book of BOOKS_INFO) {
    const group = buildBookGroup(book);
    const pool = GROUP_THEME_POOL[group] ?? PERSPECTIVE_THEMES.slice(0, 6);
    for (let ch = 1; ch <= book.chaptersCount; ch++) {
      const theme1 = pool[(book.order + ch) % pool.length];
      list.push(makePerspective(book, ch, theme1, 0));

      if (book.testament === 'NT' || extraAtCount < 600) {
        const theme2 = pool[(book.order + ch + 3) % pool.length];
        list.push(makePerspective(book, ch, theme2, 1));
        if (book.testament === 'AT') extraAtCount++;
      }
    }
  }

  return list;
}
