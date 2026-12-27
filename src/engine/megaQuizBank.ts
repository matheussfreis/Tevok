import { QUIZ_BANK } from '../data/quizData';
import { CURATED_EXPANDED_QUESTIONS } from '../data/challengesExpandedData';
import { getDomainQuestions, getMinistryAndAtlasQuizQuestions, QuizDomain } from '../data/ministryQuizData';
import { EXPANDED_QUIZ_QUESTIONS_V040 } from '../data/quizExpandedV040';
import { CompetencyKey, Difficulty, QuizQuestion } from '../types/teolearn';

interface BookFact {
  id: string;
  name: string;
  abbrev: string;
  testament: 'AT' | 'NT';
  group: string;
  chapters: number;
  author: string;
  period: string;
  theme: string;
  keyEvent: string;
  keyRef: string;
  keyVerseSnippet: string;
  audience: string;
  character: string;
  characterClue: string;
  practicalLesson: string;
  difficultyBias: Difficulty;
  wrongFactStatement: string;
}

interface PersonFact {
  id: string;
  name: string;
  testament: 'AT' | 'NT';
  role: string;
  clue: string;
  bookRef: string;
  keyAction: string;
  category: string;
  lesson: string;
  difficulty: Difficulty;
}

interface PassageFact {
  id: string;
  testament: 'AT' | 'NT';
  bookName: string;
  ref: string;
  category: string;
  title: string;
  quoteWithBlank: string;
  missingPhrase: string;
  wrongPhrases: [string, string, string];
  meaning: string;
  misreading: string;
  difficulty: Difficulty;
}

const BOOK_FACTS: BookFact[] = [
  // ===================== ANTIGO TESTAMENTO (39) =====================
  {
    id: 'gen', name: 'Gênesis', abbrev: 'Gn', testament: 'AT', group: 'Pentateuco', chapters: 50,
    author: 'Moisés (tradição judaico-cristã)', period: 'Origens até c. 1800 a.C.',
    theme: 'criação, queda, aliança com os patriarcas e providência',
    keyEvent: 'criação dos céus e da terra e o chamado de Abraão', keyRef: 'Gênesis 1:1',
    keyVerseSnippet: 'No princípio criou Deus os céus e a terra.', audience: 'Israel no deserto',
    character: 'Abraão', characterClue: 'pai da fé chamado para sair de Ur e ser bênção às nações',
    practicalLesson: 'Deus é Criador soberano e cumpre promessas mesmo em meio a falhas humanas.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Gênesis relata a construção do Templo de Salomão em Jerusalém.',
  },
  {
    id: 'exo', name: 'Êxodo', abbrev: 'Êx', testament: 'AT', group: 'Pentateuco', chapters: 40,
    author: 'Moisés (tradição judaico-cristã)', period: 'Séc. XV ou XIII a.C.',
    theme: 'libertação do Egito, aliança no Sinai e tabernáculo',
    keyEvent: 'travessia do Mar Vermelho e entrega dos Dez Mandamentos', keyRef: 'Êxodo 3:14',
    keyVerseSnippet: 'EU SOU O QUE SOU.', audience: 'povo liberto do Egito',
    character: 'Moisés', characterClue: 'libertador chamado junto à sarça ardente no Sinai',
    practicalLesson: 'Deus ouve o clamor do oprimido e liberta para um relacionamento de aliança.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Êxodo narra o exílio de Judá na Babilônia sob Nabucodonosor.',
  },
  {
    id: 'lev', name: 'Levítico', abbrev: 'Lv', testament: 'AT', group: 'Pentateuco', chapters: 27,
    author: 'Moisés (tradição judaico-cristã)', period: 'Período do Sinai',
    theme: 'santidade de Deus, sacrifícios, sacerdócio e pureza comunitária',
    keyEvent: 'instruções para o Dia da Expiação e festas sagradas', keyRef: 'Levítico 19:2',
    keyVerseSnippet: 'Santos sereis, porque eu, o Senhor vosso Deus, sou santo.', audience: 'sacerdotes levitas e Israel',
    character: 'Arão', characterClue: 'primeiro sumo sacerdote de Israel e irmão de Moisés',
    practicalLesson: 'A santidade de Deus aponta para a obra perfeita de Cristo em Hebreus.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Levítico conta a história dos apóstolos em Antioquia.',
  },
  {
    id: 'num', name: 'Números', abbrev: 'Nm', testament: 'AT', group: 'Pentateuco', chapters: 36,
    author: 'Moisés (tradição judaico-cristã)', period: '40 anos no deserto',
    theme: 'censos, peregrinação pelo deserto e fidelidade de Deus apesar da murmuração',
    keyEvent: 'envio dos doze espias à terra de Canaã', keyRef: 'Números 6:24–26',
    keyVerseSnippet: 'O Senhor te abençoe e te guarde.', audience: 'geração do êxodo e nova geração',
    character: 'Josué e Calebe', characterClue: 'os dois espias que confiaram na promessa divina',
    practicalLesson: 'A incredulidade atrasa o avanço, mas a misericórdia de Deus renova gerações.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Números é uma coletânea de salmos musicais do rei Davi.',
  },
  {
    id: 'deu', name: 'Deuteronômio', abbrev: 'Dt', testament: 'AT', group: 'Pentateuco', chapters: 34,
    author: 'Moisés (tradição judaico-cristã)', period: 'Planícies de Moabe',
    theme: 'renovação da aliança, amor a Deus de todo coração e obediência em Canaã',
    keyEvent: 'discursos finais de Moisés antes da entrada na terra prometida', keyRef: 'Deuteronômio 6:4–5',
    keyVerseSnippet: 'Ouve, Israel, o Senhor nosso Deus é o único Senhor.', audience: 'nova geração de Israel',
    character: 'Moisés no monte Nebo', characterClue: 'contemplou a terra prometida antes de morrer',
    practicalLesson: 'A obediência verdadeira nasce do amor sincero a Deus, citado por Jesus.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Deuteronômio foi escrito pelo apóstolo Paulo em Roma.',
  },
  {
    id: 'jos', name: 'Josué', abbrev: 'Js', testament: 'AT', group: 'Históricos', chapters: 24,
    author: 'Tradição atribui a Josué e compiladores posteriores', period: 'Conquista de Canaã',
    theme: 'travessia do Jordão, posse da terra e fidelidade às promessas de Deus',
    keyEvent: 'queda das muralhas de Jericó e renovação em Siquém', keyRef: 'Josué 1:9',
    keyVerseSnippet: 'Esforça-te e tem bom ânimo; não temas.', audience: 'Israel estabelecendo-se em Canaã',
    character: 'Josué', characterClue: 'sucessor de Moisés que liderou a travessia do Jordão',
    practicalLesson: 'Coragem bíblica brota da certeza da presença constante de Deus.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Josué descreve a queda de Jerusalém diante de Roma.',
  },
  {
    id: 'jdg', name: 'Juízes', abbrev: 'Jz', testament: 'AT', group: 'Históricos', chapters: 21,
    author: 'Autor anônimo (tradição cita Samuel)', period: 'Antes da monarquia',
    theme: 'ciclo de pecado, opressão, clamor e libertação por juízes',
    keyEvent: 'livramento de Israel por meio de Débora, Gideão e Sansão', keyRef: 'Juízes 21:25',
    keyVerseSnippet: 'Cada qual fazia o que parecia reto aos seus olhos.', audience: 'Israel durante o início da monarquia',
    character: 'Débora', characterClue: 'profetisa e juíza que liderou Israel em vitória',
    practicalLesson: 'Quando abandonamos a Palavra, repetimos ciclos de crise até voltar ao Senhor.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Juízes ensina as regras das ofertas de cereais no tabernáculo.',
  },
  {
    id: 'rut', name: 'Rute', abbrev: 'Rt', testament: 'AT', group: 'Históricos', chapters: 4,
    author: 'Autor anônimo', period: 'Época dos juízes',
    theme: 'lealdade, providência, redenção familiar e inclusão de estrangeiros',
    keyEvent: 'acolhimento de Rute por Boaz e linhagem de Davi', keyRef: 'Rute 1:16',
    keyVerseSnippet: 'O teu povo é o meu povo, e o teu Deus é o meu Deus.', audience: 'Israel',
    character: 'Rute', characterClue: 'moabita fiel à sogra Noemi e bisavó do rei Davi',
    practicalLesson: 'Deus inclui pessoas humildes e estrangeiras em Sua história de redenção.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Rute é uma carta profética endereçada a Nínive.',
  },
  {
    id: '1sa', name: '1 Samuel', abbrev: '1Sm', testament: 'AT', group: 'Históricos', chapters: 31,
    author: 'Compilação atribuída a Samuel, Natã e Gade', period: 'c. 1100–1010 a.C.',
    theme: 'transição dos juízes para a monarquia: Samuel, Saul e Davi',
    keyEvent: 'unção de Davi e vitória contra Golias', keyRef: '1 Samuel 16:7',
    keyVerseSnippet: 'O homem vê o que está diante dos olhos, porém o Senhor olha para o coração.', audience: 'Israel',
    character: 'Samuel', characterClue: 'último juiz e profeta que ungiu Saul e Davi',
    practicalLesson: 'Obediência sincera vale mais do que rituais externos diante de Deus.',
    difficultyBias: 'Fácil', wrongFactStatement: '1 Samuel relata as viagens missionárias de Paulo na Grécia.',
  },
  {
    id: '2sa', name: '2 Samuel', abbrev: '2Sm', testament: 'AT', group: 'Históricos', chapters: 24,
    author: 'Compilação profética antiga', period: 'c. 1010–970 a.C.',
    theme: 'reinado de Davi, aliança davídica e consequências do pecado',
    keyEvent: 'promessa de um reino eterno da casa de Davi', keyRef: '2 Samuel 7:16',
    keyVerseSnippet: 'A tua casa e o teu reino serão firmados para sempre.', audience: 'Israel',
    character: 'Davi', characterClue: 'rei de Judá e Israel que estabeleceu Jerusalém como capital',
    practicalLesson: 'Mesmo grandes líderes precisam de arrependimento honesto e graça perdoadora.',
    difficultyBias: 'Intermediário', wrongFactStatement: '2 Samuel é o último livro profético do Antigo Testamento.',
  },
  {
    id: '1ki', name: '1 Reis', abbrev: '1Rs', testament: 'AT', group: 'Históricos', chapters: 22,
    author: 'Compilador deuteronomista', period: 'c. 970–853 a.C.',
    theme: 'glória de Salomão, construção do templo, divisão do reino e profeta Elias',
    keyEvent: 'dedicação do templo e confronto de Elias no monte Carmelo', keyRef: '1 Reis 18:21',
    keyVerseSnippet: 'Até quando coxeareis entre dois pensamentos?', audience: 'Judá no exílio',
    character: 'Elias', characterClue: 'profeta que enfrentou os profetas de Baal no monte Carmelo',
    practicalLesson: 'Sabedoria sem fidelidade constante ao Senhor leva à divisão espiritual.',
    difficultyBias: 'Intermediário', wrongFactStatement: '1 Reis narra a vida de Moisés no palácio do Egito.',
  },
  {
    id: '2ki', name: '2 Reis', abbrev: '2Rs', testament: 'AT', group: 'Históricos', chapters: 25,
    author: 'Compilador deuteronomista', period: 'c. 853–560 a.C.',
    theme: 'queda de Samaria (722 a.C.) e destruição de Jerusalém (586 a.C.)',
    keyEvent: 'ministério de Eliseu e exílio babilônico de Judá', keyRef: '2 Reis 17:7–18',
    keyVerseSnippet: 'Pecaram os filhos de Israel contra o Senhor seu Deus.', audience: 'exilados de Judá',
    character: 'Eliseu', characterClue: 'sucessor de Elias que curou Naamã no rio Jordão',
    practicalLesson: 'Ignorar continuamente os avisos divinos traz consequências históricas reais.',
    difficultyBias: 'Intermediário', wrongFactStatement: '2 Reis contém a carta aos Hebreus sobre o sacerdócio de Cristo.',
  },
  {
    id: '1ch', name: '1 Crônicas', abbrev: '1Cr', testament: 'AT', group: 'Históricos', chapters: 29,
    author: 'Tradição atribui a Esdras', period: 'Pós-exílio',
    theme: 'genealogias, adoração no templo e preparativos de Davi para a casa de Deus',
    keyEvent: 'trazendo a arca para Jerusalém com música e gratidão', keyRef: '1 Crônicas 16:34',
    keyVerseSnippet: 'Louvai ao Senhor, porque ele é bom.', audience: 'comunidade pós-exílica',
    character: 'Davi organizador do culto', characterClue: 'reuniu levitas e músicos para louvar continuamente ao Senhor',
    practicalLesson: 'Deus preserva a história de Seu povo e valoriza a adoração reverente.',
    difficultyBias: 'Avançado', wrongFactStatement: '1 Crônicas narra a pregação de Jonas na cidade de Nínive.',
  },
  {
    id: '2ch', name: '2 Crônicas', abbrev: '2Cr', testament: 'AT', group: 'Históricos', chapters: 36,
    author: 'Tradição atribui a Esdras', period: 'Pós-exílio',
    theme: 'templo de Salomão, avivamentos dos reis de Judá e decreto de Ciro',
    keyEvent: 'dedicação do templo e reformas de Ezequias e Josias', keyRef: '2 Crônicas 7:14',
    keyVerseSnippet: 'Se o meu povo, que se chama pelo meu nome, se humilhar e orar...', audience: 'judeus retornados',
    character: 'Josias', characterClue: 'jovem rei que promoveu grande reforma ao reencontrar o livro da Lei',
    practicalLesson: 'Buscar a Deus com humildade renova famílias e comunidades inteiras.',
    difficultyBias: 'Avançado', wrongFactStatement: '2 Crônicas descreve o apedrejamento de Estêvão em Atos.',
  },
  {
    id: 'ezr', name: 'Esdras', abbrev: 'Ed', testament: 'AT', group: 'Históricos', chapters: 10,
    author: 'Esdras / compilador pós-exílio', period: 'c. 538–458 a.C.',
    theme: 'retorno do exílio, reconstrução do templo e ensino fiel da Lei',
    keyEvent: 'decreto de Ciro e recomeço dos cultos em Jerusalém', keyRef: 'Esdras 7:10',
    keyVerseSnippet: 'Esdras havia preparado o seu coração para buscar a lei do Senhor.', audience: 'povo em Jerusalém',
    character: 'Esdras', characterClue: 'escriba e sacerdote dedicado a estudar, cumprir e ensinar a Lei',
    practicalLesson: 'A restauração espiritual exige reconstruir o altar e voltar à Escritura.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Esdras é um livro poético com 150 cânticos litúrgicos.',
  },
  {
    id: 'neh', name: 'Neemias', abbrev: 'Ne', testament: 'AT', group: 'Históricos', chapters: 13,
    author: 'Neemias / compilador', period: 'c. 445 a.C.',
    theme: 'reconstrução dos muros de Jerusalém, oração e liderança íntegra',
    keyEvent: 'muros reedificados em 52 dias e leitura pública da Palavra', keyRef: 'Neemias 8:10',
    keyVerseSnippet: 'A alegria do Senhor é a vossa força.', audience: 'povo restaurado',
    character: 'Neemias', characterClue: 'copeiro do rei persa que liderou a reconstrução dos muros',
    practicalLesson: 'Liderança cristã combina oração constante, planejamento claro e integridade.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Neemias narra as pragas do Egito antes da Páscoa.',
  },
  {
    id: 'est', name: 'Ester', abbrev: 'Et', testament: 'AT', group: 'Históricos', chapters: 10,
    author: 'Autor anônimo', period: 'Império Persa (c. 483–473 a.C.)',
    theme: 'providência invisível de Deus na preservação do povo judeu',
    keyEvent: 'intercessão corajosa de Ester e origem da festa de Purim', keyRef: 'Ester 4:14',
    keyVerseSnippet: 'Quem sabe se para tal tempo como este chegaste a este reino?', audience: 'judeus na diáspora persa',
    character: 'Ester', characterClue: 'rainha judia na Pérsia que arriscou a vida para salvar seu povo',
    practicalLesson: 'Mesmo quando Deus parece silencioso, Sua providência protege Seu propósito.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Ester é uma carta do Novo Testamento sobre a Ceia do Senhor.',
  },
  {
    id: 'job', name: 'Jó', abbrev: 'Jó', testament: 'AT', group: 'Poéticos', chapters: 42,
    author: 'Autor anônimo', period: 'Cenário patriarcal antigo',
    theme: 'sofrimento justo, sabedoria divina e soberania de Deus acima de nossas explicações',
    keyEvent: 'diálogos de Jó com amigos e resposta de Deus no redemoinho', keyRef: 'Jó 19:25',
    keyVerseSnippet: 'Porque eu sei que o meu Redentor vive.', audience: 'todos os que sofrem',
    character: 'Jó', characterClue: 'homem íntegro de Uz que perseverou em meio a grandes perdas',
    practicalLesson: 'Nem todo sofrimento é castigo direto por pecado pessoal.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Jó conta a conquista da cidade de Jericó pelas trombetas.',
  },
  {
    id: 'psa', name: 'Salmos', abbrev: 'Sl', testament: 'AT', group: 'Poéticos', chapters: 150,
    author: 'Davi, Asafe, filhos de Corá, Salomão, Moisés e outros', period: 'Séculos XV–V a.C.',
    theme: 'orações, louvores, lamentos, confiança e promessas messiânicas',
    keyEvent: 'coleção de cânticos do culto e da espiritualidade de Israel', keyRef: 'Salmos 23:1',
    keyVerseSnippet: 'O Senhor é o meu pastor, nada me faltará.', audience: 'povo de Deus em todas as gerações',
    character: 'Asafe e Davi', characterClue: 'compositores de cânticos usados na adoração de Jerusalém',
    practicalLesson: 'Podemos orar com total sinceridade diante de Deus tanto na alegria quanto na dor.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Salmos possui apenas 12 capítulos escritos em Roma.',
  },
  {
    id: 'pro', name: 'Provérbios', abbrev: 'Pv', testament: 'AT', group: 'Poéticos', chapters: 31,
    author: 'Salomão (principalmente), Agur e Lemuel', period: 'c. 970–700 a.C.',
    theme: 'sabedoria prática enraizada no temor do Senhor',
    keyEvent: 'conselhos sobre caráter, palavras, trabalho, família e justiça', keyRef: 'Provérbios 1:7',
    keyVerseSnippet: 'O temor do Senhor é o princípio do conhecimento.', audience: 'jovens e buscadores de sabedoria',
    character: 'Salomão', characterClue: 'rei sábio ligado à maior parte dos provérbios bíblicos',
    practicalLesson: 'Sabedoria bíblica se demonstra nas escolhas diárias de honestidade e mansidão.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Provérbios relata o batismo de Jesus no rio Jordão.',
  },
  {
    id: 'ecc', name: 'Eclesiastes', abbrev: 'Ec', testament: 'AT', group: 'Poéticos', chapters: 12,
    author: 'O Pregador (Qohelet, tradicionalmente Salomão)', period: 'Israel antigo',
    theme: 'sentido da vida, finitude humana e alegria encontrada em Deus',
    keyEvent: 'reflexão sobre vaidade sem Deus e propósito eterno', keyRef: 'Eclesiastes 12:13',
    keyVerseSnippet: 'Teme a Deus e guarda os seus mandamentos.', audience: 'leitores reflexivos',
    character: 'Qohelet (Pregador)', characterClue: 'sábio que investigou riquezas e prazeres sob o sol',
    practicalLesson: 'Sem eternidade em Deus, nenhuma conquista terrena preenche plenamente a alma.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Eclesiastes é uma das cartas pastorais de Paulo a Timóteo.',
  },
  {
    id: 'sng', name: 'Cantares', abbrev: 'Ct', testament: 'AT', group: 'Poéticos', chapters: 8,
    author: 'Atribuído a Salomão', period: 'Israel antigo',
    theme: 'beleza do amor conjugal fiel como dádiva de Deus',
    keyEvent: 'poemas dialogados celebrando o amor e o compromisso', keyRef: 'Cantares 8:7',
    keyVerseSnippet: 'As muitas águas não podem apagar este amor.', audience: 'Israel',
    character: 'Sulamita', characterClue: 'protagonista dos poemas de amor em Cantares',
    practicalLesson: 'A Bíblia celebra o afeto puro e a fidelidade no casamento.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Cantares narra o sermão de Pedro no dia de Pentecostes.',
  },
  {
    id: 'isa', name: 'Isaías', abbrev: 'Is', testament: 'AT', group: 'Profetas Maiores', chapters: 66,
    author: 'Isaías, filho de Amoz', period: 'c. 740–680 a.C.',
    theme: 'santidade de Deus, juízo, consolo e o Servo Sofredor messiânico',
    keyEvent: 'visão do trono santo e cântico de Isaías 53', keyRef: 'Isaías 53:5',
    keyVerseSnippet: 'Ele foi ferido por causa das nossas transgressões.', audience: 'Judá e Jerusalém',
    character: 'Isaías', characterClue: 'profeta de Jerusalém que viu o Senhor num alto trono',
    practicalLesson: 'Isaías é o profeta mais citado no NT por apontar claramente para o Messias.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Isaías possui 6 capítulos escritos para a igreja de Corinto.',
  },
  {
    id: 'jer', name: 'Jeremias', abbrev: 'Jr', testament: 'AT', group: 'Profetas Maiores', chapters: 52,
    author: 'Jeremias (com auxílio do escriba Baruque)', period: 'c. 627–586 a.C.',
    theme: 'chamado ao arrependimento, juízo iminente e promessa da Nova Aliança',
    keyEvent: 'anúncio da Nova Aliança escrita no coração (Jr 31)', keyRef: 'Jeremias 31:31',
    keyVerseSnippet: 'Farei uma nova aliança com a casa de Israel.', audience: 'Judá antes e durante o exílio',
    character: 'Jeremias', characterClue: 'chamado de profeta chorão por interceder com dor por seu povo',
    practicalLesson: 'Mesmo diante de rejeição, anunciar a verdade com amor honra a Deus.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Jeremias narra o encontro de Jesus com Nicodemos à noite.',
  },
  {
    id: 'lam', name: 'Lamentações', abbrev: 'Lm', testament: 'AT', group: 'Profetas Maiores', chapters: 5,
    author: 'Tradição atribui a Jeremias', period: 'Após 586 a.C.',
    theme: 'luto pela queda de Jerusalém e esperança na misericórdia renovada',
    keyEvent: 'poemas acrósticos sobre a dor e a fidelidade divina', keyRef: 'Lamentações 3:22–23',
    keyVerseSnippet: 'As misericórdias do Senhor são a causa de não sermos consumidos.', audience: 'sobreviventes de Judá',
    character: 'Baruque e Jeremias', characterClue: 'testemunhas do luto pela destruição do primeiro templo',
    practicalLesson: 'A dor sincera pode coexistir com confiança firme na fidelidade de Deus.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Lamentações é o livro mais longo da Bíblia, com 150 capítulos.',
  },
  {
    id: 'ezk', name: 'Ezequiel', abbrev: 'Ez', testament: 'AT', group: 'Profetas Maiores', chapters: 48,
    author: 'Ezequiel, sacerdote exilado', period: 'c. 593–571 a.C.',
    theme: 'glória de Deus, responsabilidade pessoal, coração novo e vale de ossos secos',
    keyEvent: 'visão do vale de ossos secos e promessa do Espírito', keyRef: 'Ezequiel 36:26',
    keyVerseSnippet: 'Dar-vos-ei um coração novo e porei dentro de vós um espírito novo.', audience: 'exilados na Babilônia',
    character: 'Ezequiel', characterClue: 'sacerdote e profeta que teve visões junto ao rio Quebar',
    practicalLesson: 'O Espírito Santo traz vida onde parecia haver apenas sequidão.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Ezequiel é uma carta de João sobre a vida de Jesus em Caná.',
  },
  {
    id: 'dan', name: 'Daniel', abbrev: 'Dn', testament: 'AT', group: 'Profetas Maiores', chapters: 12,
    author: 'Daniel', period: 'Babilônia e Pérsia (séc. VI a.C.)',
    theme: 'fidelidade em cultura hostil e soberania eterna do Reino de Deus',
    keyEvent: 'fornalha ardente, cova dos leões e visão do Filho do Homem', keyRef: 'Daniel 7:13–14',
    keyVerseSnippet: 'O seu domínio é um domínio eterno.', audience: 'judeus no exílio',
    character: 'Daniel', characterClue: 'jovem fiel na Babilônia preservado na cova dos leões',
    practicalLesson: 'É possível viver com excelência pública sem negociar a fé em Deus.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Daniel narra o batismo do eunuco etíope por Filipe.',
  },
  {
    id: 'hos', name: 'Oséias', abbrev: 'Os', testament: 'AT', group: 'Profetas Menores', chapters: 14,
    author: 'Oséias', period: 'Séc. VIII a.C.',
    theme: 'amor leal e perseverante de Deus diante da infidelidade de Israel',
    keyEvent: 'aliança conjugal simbólica ilustrando o coração de Deus', keyRef: 'Oséias 6:6',
    keyVerseSnippet: 'Pois quero a misericórdia, e não o sacrifício.', audience: 'Reino do Norte (Israel)',
    character: 'Oséias', characterClue: 'profeta cuja história familiar simbolizou o amor perdoador de Deus',
    practicalLesson: 'Jesus cita Oséias 6:6 para mostrar que Deus deseja misericórdia real.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Oséias relata a ascensão de Jesus no monte das Oliveiras.',
  },
  {
    id: 'jol', name: 'Joel', abbrev: 'Jl', testament: 'AT', group: 'Profetas Menores', chapters: 3,
    author: 'Joel', period: 'Judá',
    theme: 'arrependimento coletivo e promessa do derramamento do Espírito Santo',
    keyEvent: 'profecia citada por Pedro no dia de Pentecostes', keyRef: 'Joel 2:28',
    keyVerseSnippet: 'Derramarei o meu Espírito sobre toda a carne.', audience: 'Judá',
    character: 'Joel', characterClue: 'profeta que anunciou o derramamento do Espírito sobre jovens e velhos',
    practicalLesson: 'O cumprimento de Joel 2 em Atos 2 conecta diretamente AT e NT.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Joel narra a fuga de Paulo em um cesto em Damasco.',
  },
  {
    id: 'amo', name: 'Amós', abbrev: 'Am', testament: 'AT', group: 'Profetas Menores', chapters: 9,
    author: 'Amós (pastor de Tecoa)', period: 'c. 760 a.C.',
    theme: 'justiça social, defesa do pobre e autenticidade no culto',
    keyEvent: 'chamado para que a justiça corra como águas', keyRef: 'Amós 5:24',
    keyVerseSnippet: 'Corra, porém, o juízo como as águas.', audience: 'Reino do Norte (Israel)',
    character: 'Amós', characterClue: 'pastor de ovelhas chamado para profetizar contra a injustiça em Betel',
    practicalLesson: 'Adoração que agrada a Deus sempre vem acompanhada de justiça e compaixão.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Amós é um evangelho sinótico sobre os milagres na Galileia.',
  },
  {
    id: 'oba', name: 'Obadias', abbrev: 'Ob', testament: 'AT', group: 'Profetas Menores', chapters: 1,
    author: 'Obadias', period: 'Após queda de Jerusalém',
    theme: 'orgulho punido, solidariedade fraterna e soberania do Senhor',
    keyEvent: 'mensagem profética dirigida a Edom', keyRef: 'Obadias 1:15',
    keyVerseSnippet: 'O dia do Senhor está perto sobre todas as nações.', audience: 'Judá e Edom',
    character: 'Obadias', characterClue: 'autor do livro mais curto do Antigo Testamento',
    practicalLesson: 'A soberba diante da dor do próximo desagrada profundamente a Deus.',
    difficultyBias: 'Especialista', wrongFactStatement: 'Obadias tem 48 capítulos sobre a reconstrução do templo.',
  },
  {
    id: 'jon', name: 'Jonas', abbrev: 'Jn', testament: 'AT', group: 'Profetas Menores', chapters: 4,
    author: 'Autor anônimo / tradição cita Jonas', period: 'Séc. VIII a.C.',
    theme: 'compaixão universal de Deus até por nações inimigas',
    keyEvent: 'fuga para Társis e arrependimento de Nínive', keyRef: 'Jonas 4:2',
    keyVerseSnippet: 'Tu és Deus clemente e misericordioso, tardio em irar-se.', audience: 'Israel',
    character: 'Jonas', characterClue: 'profeta engolido por um grande peixe ao fugir do chamado a Nínive',
    practicalLesson: 'A graça de Deus é maior do que nossos preconceitos humanos.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Jonas é uma carta enviada às sete igrejas da Ásia.',
  },
  {
    id: 'mic', name: 'Miquéias', abbrev: 'Mq', testament: 'AT', group: 'Profetas Menores', chapters: 7,
    author: 'Miquéias de Moresete', period: 'Séc. VIII a.C.',
    theme: 'justiça, misericórdia, humildade e nascimento do Messias em Belém',
    keyEvent: 'profecia sobre Belém Efrata (Mq 5:2)', keyRef: 'Miquéias 6:8',
    keyVerseSnippet: 'Que pratiques a justiça, ames a benignidade e andes humildemente.', audience: 'Judá e Samaria',
    character: 'Miquéias', characterClue: 'profeta contemporâneo de Isaías que anunciou Belém como berço do Messias',
    practicalLesson: 'A fé verdadeira resume-se em justiça, misericórdia e humildade com Deus.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Miquéias descreve o naufrágio de Paulo em Malta.',
  },
  {
    id: 'nam', name: 'Naum', abbrev: 'Na', testament: 'AT', group: 'Profetas Menores', chapters: 3,
    author: 'Naum', period: 'c. 663–612 a.C.',
    theme: 'justiça divina sobre a crueldade imperial de Nínive e refúgio para os fiéis',
    keyEvent: 'anúncio da queda final do império assírio', keyRef: 'Naum 1:7',
    keyVerseSnippet: 'O Senhor é bom, uma fortaleza no dia da angústia.', audience: 'Judá',
    character: 'Naum', characterClue: 'profeta cujo nome significa consolo e anunciou a queda de Nínive',
    practicalLesson: 'Deus é tardio em irar-se, mas também faz justiça diante da opressão.',
    difficultyBias: 'Especialista', wrongFactStatement: 'Naum é um dos quatro Evangelhos do Novo Testamento.',
  },
  {
    id: 'hab', name: 'Habacuque', abbrev: 'Hc', testament: 'AT', group: 'Profetas Menores', chapters: 3,
    author: 'Habacuque', period: 'Final do séc. VII a.C.',
    theme: 'confiança inabalável e fé perseverante diante de perguntas difíceis',
    keyEvent: 'diálogo honesto com Deus e cântico final de confiança', keyRef: 'Habacuque 2:4',
    keyVerseSnippet: 'O justo pela sua fé viverá.', audience: 'Judá',
    character: 'Habacuque', characterClue: 'profeta que escreveu que o justo viverá pela fé',
    practicalLesson: 'Podemos levar dúvidas sinceras a Deus e descansar em Sua bondade.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Habacuque narra a construção da arca de Noé.',
  },
  {
    id: 'zep', name: 'Sofonias', abbrev: 'Sf', testament: 'AT', group: 'Profetas Menores', chapters: 3,
    author: 'Sofonias', period: 'Reinado de Josias',
    theme: 'o dia do Senhor, purificação e alegria de Deus sobre o remanescente fiel',
    keyEvent: 'promessa de Deus se regozijando com cânticos pelo Seu povo', keyRef: 'Sofonias 3:17',
    keyVerseSnippet: 'O Senhor teu Deus está no meio de ti, poderoso para salvar.', audience: 'Judá',
    character: 'Sofonias', characterClue: 'profeta contemporâneo de Jeremias no reinado de Josias',
    practicalLesson: 'Mesmo em meio à correção, Deus promete alegria restaurada aos humildes.',
    difficultyBias: 'Especialista', wrongFactStatement: 'Sofonias contém a parábola do bom samaritano.',
  },
  {
    id: 'hag', name: 'Ageu', abbrev: 'Ag', testament: 'AT', group: 'Profetas Menores', chapters: 2,
    author: 'Ageu', period: '520 a.C.',
    theme: 'prioridade espiritual e incentivo à reconstrução do segundo templo',
    keyEvent: 'chamado para considerar os próprios caminhos e retomar a obra', keyRef: 'Ageu 2:9',
    keyVerseSnippet: 'A glória desta última casa será maior do que a da primeira.', audience: 'judeus pós-exílio',
    character: 'Ageu', characterClue: 'profeta que encorajou Zorobabel a reconstruir o templo',
    practicalLesson: 'Priorizar a obra de Deus ordena todas as demais áreas da vida.',
    difficultyBias: 'Especialista', wrongFactStatement: 'Ageu relata o concílio de Jerusalém em Atos 15.',
  },
  {
    id: 'zec', name: 'Zacarias', abbrev: 'Zc', testament: 'AT', group: 'Profetas Menores', chapters: 14,
    author: 'Zacarias', period: 'c. 520–480 a.C.',
    theme: 'visões de esperança, dependência do Espírito e o Rei humilde messiânico',
    keyEvent: 'anúncio do Rei entrando em Jerusalém montado num jumento', keyRef: 'Zacarias 4:6',
    keyVerseSnippet: 'Não por força nem por violência, mas pelo meu Espírito.', audience: 'comunidade pós-exílica',
    character: 'Zacarias', characterClue: 'profeta das visões noturnas que anunciou o Rei humilde em Jerusalém',
    practicalLesson: 'A obra espiritual depende do poder do Espírito Santo, não apenas de força humana.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Zacarias narra o sonho de José no Egito sobre as sete vacas.',
  },
  {
    id: 'mal', name: 'Malaquias', abbrev: 'Ml', testament: 'AT', group: 'Profetas Menores', chapters: 4,
    author: 'Malaquias', period: 'c. 430 a.C.',
    theme: 'fidelidade na aliança, culto sincero e promessa do mensageiro antes do Senhor',
    keyEvent: 'último livro profético do AT apontando para João Batista e Cristo', keyRef: 'Malaquias 3:1',
    keyVerseSnippet: 'Eis que eu envio o meu mensageiro, que preparará o caminho.', audience: 'Judá pós-exílio',
    character: 'Malaquias', characterClue: 'último profeta do AT que anunciou o preparo do caminho do Messias',
    practicalLesson: 'Deus merece nossa adoração inteira, e não sobras distraídas.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Malaquias é a primeira carta escrita aos Tessalonicenses.',
  },

  // ===================== NOVO TESTAMENTO (27) =====================
  {
    id: 'mat', name: 'Mateus', abbrev: 'Mt', testament: 'NT', group: 'Evangelhos', chapters: 28,
    author: 'Mateus (apóstolo e ex-publicano)', period: 'c. 50–70 d.C.',
    theme: 'Jesus como Rei Messias que cumpre o Antigo Testamento e ensina o Reino',
    keyEvent: 'Sermão do Monte e a Grande Comissão às nações', keyRef: 'Mateus 28:19–20',
    keyVerseSnippet: 'Eis que eu estou convosco todos os dias, até a consumação dos séculos.', audience: 'leitores de origem judaica e toda a Igreja',
    character: 'Mateus (Levi)', characterClue: 'antigo coletor de impostos chamado por Jesus para segui-Lo',
    practicalLesson: 'Jesus cumpre a Lei e aprofunda o ensino até as intenções do coração.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Mateus relata o exílio babilônico de Daniel e Ezequiel.',
  },
  {
    id: 'mrk', name: 'Marcos', abbrev: 'Mc', testament: 'NT', group: 'Evangelhos', chapters: 16,
    author: 'João Marcos (associado a Pedro)', period: 'c. 55–68 d.C.',
    theme: 'Jesus como Servo sofredor de ação imediata e poder libertador',
    keyEvent: 'narrativa ágil dos milagres, serviço e cruz de Cristo', keyRef: 'Marcos 10:45',
    keyVerseSnippet: 'O Filho do Homem não veio para ser servido, mas para servir.', audience: 'leitores gentios e romanos',
    character: 'João Marcos', characterClue: 'cooperador de Pedro e Barnabé autor do Evangelho mais curto',
    practicalLesson: 'A grandeza no Reino de Deus se mede pelo serviço humilde.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Marcos é o livro mais longo do Novo Testamento, com 28 capítulos.',
  },
  {
    id: 'luk', name: 'Lucas', abbrev: 'Lc', testament: 'NT', group: 'Evangelhos', chapters: 24,
    author: 'Lucas (médico e companheiro de Paulo)', period: 'c. 60–62 d.C.',
    theme: 'Jesus como Salvador compassivo de todos os povos, guiado pelo Espírito',
    keyEvent: 'parábolas exclusivas do bom samaritano e do filho pródigo', keyRef: 'Lucas 19:10',
    keyVerseSnippet: 'O Filho do Homem veio buscar e salvar o que se havia perdido.', audience: 'Teófilo e leitores gentios',
    character: 'Lucas', characterClue: 'médico amado que escreveu um Evangelho e o livro de Atos',
    practicalLesson: 'A misericórdia de Jesus alcança marginalizados, pobres e arrependidos.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Lucas foi escrito por Moisés antes da entrada em Canaã.',
  },
  {
    id: 'jhn', name: 'João', abbrev: 'Jo', testament: 'NT', group: 'Evangelhos', chapters: 21,
    author: 'João (apóstolo)', period: 'c. 85–95 d.C.',
    theme: 'divindade de Jesus como o Verbo eterno, sete sinais e vida eterna pela fé',
    keyEvent: 'diálogos com Nicodemos e a mulher samaritana em Sicar', keyRef: 'João 3:16',
    keyVerseSnippet: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito.', audience: 'igrejas em geral e buscadores',
    character: 'João apóstolo', characterClue: 'discípulo amado que destacou os sete sinais de Jesus',
    practicalLesson: 'Crer em Jesus transforma a vida hoje e garante vida eterna.',
    difficultyBias: 'Fácil', wrongFactStatement: 'João começa com uma longa genealogia de Abraão até José.',
  },
  {
    id: 'act', name: 'Atos', abbrev: 'At', testament: 'NT', group: 'Histórico', chapters: 28,
    author: 'Lucas', period: 'c. 62–64 d.C.',
    theme: 'Pentecostes, nascimento da Igreja e expansão missionária até Roma',
    keyEvent: 'derramamento do Espírito Santo em Jerusalém e viagens de Paulo', keyRef: 'Atos 1:8',
    keyVerseSnippet: 'Recebereis poder, ao descer sobre vós o Espírito Santo.', audience: 'Teófilo e toda a Igreja',
    character: 'Pedro e Paulo', characterClue: 'colunas missionárias narradas da Judeia até Roma',
    practicalLesson: 'O Espírito capacita crentes comuns a testemunhar com coragem e amor.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Atos relata a construção da arca da aliança no deserto.',
  },
  {
    id: 'rom', name: 'Romanos', abbrev: 'Rm', testament: 'NT', group: 'Cartas Paulinas', chapters: 16,
    author: 'Paulo (apóstolo)', period: 'c. 57 d.C. (em Corinto)',
    theme: 'exposição sistemática do evangelho: justificação pela fé e vida no Espírito',
    keyEvent: 'ensino sobre a graça em Rm 3–5 e vitória no Espírito em Rm 8', keyRef: 'Romanos 8:1',
    keyVerseSnippet: 'Nenhuma condenação há para os que estão em Cristo Jesus.', audience: 'igreja em Roma',
    character: 'Febe', characterClue: 'diaconisa de Cencreia recomendada por Paulo ao final de Romanos',
    practicalLesson: 'Nenhuma culpa supera a graça de Cristo nem nos separa do amor de Deus.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Romanos afirma que a salvação depende apenas de rituais cerimoniais.',
  },
  {
    id: '1co', name: '1 Coríntios', abbrev: '1Co', testament: 'NT', group: 'Cartas Paulinas', chapters: 16,
    author: 'Paulo (apóstolo)', period: 'c. 55 d.C. (em Éfeso)',
    theme: 'unidade da Igreja, sabedoria da cruz, dons espirituais, amor e ressurreição',
    keyEvent: 'ensino sobre dons (cap. 12), amor (cap. 13) e ordem no culto (cap. 14)', keyRef: '1 Coríntios 13:13',
    keyVerseSnippet: 'Agora permanecem a fé, a esperança e o amor; porém o maior destes é o amor.', audience: 'igreja em Corinto',
    character: 'Apolo', characterClue: 'mestre eloquente citado nas divisões corrigidas em Corinto',
    practicalLesson: 'Todo dom espiritual deve ser exercido com ordem, humildade e amor.',
    difficultyBias: 'Fácil', wrongFactStatement: '1 Coríntios proíbe completamente o uso de dons espirituais no culto.',
  },
  {
    id: '2co', name: '2 Coríntios', abbrev: '2Co', testament: 'NT', group: 'Cartas Paulinas', chapters: 13,
    author: 'Paulo (apóstolo)', period: 'c. 55–56 d.C.',
    theme: 'força na fraqueza, ministério da reconciliação e generosidade alegre',
    keyEvent: 'defesa pastoral do ministério e o espinho na carne', keyRef: '2 Coríntios 12:9',
    keyVerseSnippet: 'A minha graça te basta, porque o meu poder se aperfeiçoa na fraqueza.', audience: 'igreja em Corinto',
    character: 'Tito', characterClue: 'cooperador que levou boas notícias de Corinto a Paulo',
    practicalLesson: 'Nossas fragilidades tornam-se palco para a suficiência da graça de Cristo.',
    difficultyBias: 'Intermediário', wrongFactStatement: '2 Coríntios narra a fuga de Elias para o monte Horebe.',
  },
  {
    id: 'gal', name: 'Gálatas', abbrev: 'Gl', testament: 'NT', group: 'Cartas Paulinas', chapters: 6,
    author: 'Paulo (apóstolo)', period: 'c. 48–55 d.C.',
    theme: 'liberdade cristã pela graça e vida guiada pelo fruto do Espírito',
    keyEvent: 'confronto contra o legalismo e lista do fruto do Espírito (Gl 5)', keyRef: 'Gálatas 5:22–23',
    keyVerseSnippet: 'Mas o fruto do Espírito é: amor, alegria, paz, paciência...', audience: 'igrejas da Galácia',
    character: 'Barnabé em Antioquia', characterClue: 'citado por Paulo no debate sobre liberdade diante dos gentios',
    practicalLesson: 'Somos justificados somente pela fé em Cristo, nunca por obras da Lei.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Gálatas defende que os gentios devem guardar todos os rituais judaicos para salvação.',
  },
  {
    id: 'eph', name: 'Efésios', abbrev: 'Ef', testament: 'NT', group: 'Cartas Paulinas', chapters: 6,
    author: 'Paulo (apóstolo)', period: 'c. 60–62 d.C. (prisão)',
    theme: 'riquezas em Cristo, unidade judeu-gentio, dons ministeriais e armadura de Deus',
    keyEvent: 'salvação pela graça (Ef 2) e armadura espiritual (Ef 6)', keyRef: 'Efésios 2:8–9',
    keyVerseSnippet: 'Porque pela graça sois salvos, mediante a fé; e isto não vem de vós.', audience: 'igrejas em Éfeso e Ásia Menor',
    character: 'Tíquico', characterClue: 'portador fiel da carta aos Efésios enviada da prisão',
    practicalLesson: 'A salvação é dom gratuito que gera unidade e boas obras práticas.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Efésios é um livro histórico do Antigo Testamento sobre reis.',
  },
  {
    id: 'php', name: 'Filipenses', abbrev: 'Fp', testament: 'NT', group: 'Cartas Paulinas', chapters: 4,
    author: 'Paulo (apóstolo)', period: 'c. 61 d.C. (prisão)',
    theme: 'alegria em Cristo, humildade de Jesus e contentamento em toda situação',
    keyEvent: 'hino da humilhação e exaltação de Cristo (Fp 2)', keyRef: 'Filipenses 4:13',
    keyVerseSnippet: 'Tudo posso naquele que me fortalece.', audience: 'igreja em Filipos',
    character: 'Epafrodito', characterClue: 'enviado de Filipos para cuidar de Paulo na prisão',
    practicalLesson: 'A alegria cristã independe das circunstâncias e brota da presença de Cristo.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Filipenses relata a queda das muralhas de Jericó.',
  },
  {
    id: 'col', name: 'Colossenses', abbrev: 'Cl', testament: 'NT', group: 'Cartas Paulinas', chapters: 4,
    author: 'Paulo (apóstolo)', period: 'c. 60–62 d.C. (prisão)',
    theme: 'supremacia e suficiência absoluta de Cristo sobre tudo',
    keyEvent: 'hino cristológico de Cl 1:15–20 refutando sincretismos', keyRef: 'Colossenses 1:18',
    keyVerseSnippet: 'Para que em tudo tenha a preeminência.', audience: 'igreja em Colossos',
    character: 'Epafras', characterClue: 'evangelizador que levou o evangelho a Colossos e orava por eles',
    practicalLesson: 'Em Cristo temos plenitude; não precisamos de fórmulas místicas extras.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Colossenses descreve a travessia do Mar Vermelho.',
  },
  {
    id: '1th', name: '1 Tessalonicenses', abbrev: '1Ts', testament: 'NT', group: 'Cartas Paulinas', chapters: 5,
    author: 'Paulo, Silvano e Timóteo', period: 'c. 50–51 d.C.',
    theme: 'firmeza na fé, santificação e esperança na volta gloriosa de Jesus',
    keyEvent: 'consolo sobre os mortos em Cristo e volta do Senhor (cap. 4)', keyRef: '1 Tessalonicenses 5:16–18',
    keyVerseSnippet: 'Regozijai-vos sempre. Orai sem cessar. Em tudo dai graças.', audience: 'igreja em Tessalônica',
    character: 'Silvano (Silas)', characterClue: 'cooperador que acompanhou Paulo na fundação da igreja em Tessalônica',
    practicalLesson: 'A esperança na volta de Cristo inspira santidade, gratidão e consolo.',
    difficultyBias: 'Intermediário', wrongFactStatement: '1 Tessalonicenses contém a lista dos juízes de Israel.',
  },
  {
    id: '2th', name: '2 Tessalonicenses', abbrev: '2Ts', testament: 'NT', group: 'Cartas Paulinas', chapters: 3,
    author: 'Paulo, Silvano e Timóteo', period: 'c. 51 d.C.',
    theme: 'equilíbrio sobre o dia do Senhor, perseverança e trabalho diligente',
    keyEvent: 'correção de rumores apocalípticos apressados e incentivo à firmeza', keyRef: '2 Tessalonicenses 3:3',
    keyVerseSnippet: 'Mas fiel é o Senhor, que vos confortará e guardará do maligno.', audience: 'igreja em Tessalônica',
    character: 'Igreja perseverante de Tessalônica', characterClue: 'comunidade elogiada por crescer em fé e amor mesmo sob perseguição',
    practicalLesson: 'Esperar Jesus não significa cruzar os braços, mas trabalhar com fidelidade.',
    difficultyBias: 'Avançado', wrongFactStatement: '2 Tessalonicenses manda abandonar o trabalho e marcar datas exatas.',
  },
  {
    id: '1ti', name: '1 Timóteo', abbrev: '1Tm', testament: 'NT', group: 'Cartas Paulinas', chapters: 6,
    author: 'Paulo (apóstolo)', period: 'c. 63–65 d.C.',
    theme: 'organização pastoral, sã doutrina e caráter de presbíteros e diáconos',
    keyEvent: 'critérios éticos para liderança cristã local (cap. 3)', keyRef: '1 Timóteo 4:12',
    keyVerseSnippet: 'Sê o exemplo dos fiéis na palavra, no trato, no amor.', audience: 'Timóteo em Éfeso',
    character: 'Timóteo', characterClue: 'jovem discípulo de Paulo incumbido de cuidar da igreja em Éfeso',
    practicalLesson: 'Caráter exemplar é requisito essencial para quem lidera e ensina na igreja.',
    difficultyBias: 'Intermediário', wrongFactStatement: '1 Timóteo relata o dilúvio nos dias de Noé.',
  },
  {
    id: '2ti', name: '2 Timóteo', abbrev: '2Tm', testament: 'NT', group: 'Cartas Paulinas', chapters: 4,
    author: 'Paulo (apóstolo)', period: 'c. 66–67 d.C.',
    theme: 'legado final de Paulo, inspiração das Escrituras e fidelidade até o fim',
    keyEvent: 'declaração sobre a Escritura inspirada e o bom combate', keyRef: '2 Timóteo 3:16',
    keyVerseSnippet: 'Toda a Escritura é divinamente inspirada e proveitosa para ensinar.', audience: 'Timóteo',
    character: 'Loide e Eunice', characterClue: 'avó e mãe que transmitiram fé sincera ao jovem Timóteo',
    practicalLesson: 'A Escritura capacita completamente o cristão para toda boa obra.',
    difficultyBias: 'Intermediário', wrongFactStatement: '2 Timóteo ensina as medidas da arca construída por Noé.',
  },
  {
    id: 'tit', name: 'Tito', abbrev: 'Tt', testament: 'NT', group: 'Cartas Paulinas', chapters: 3,
    author: 'Paulo (apóstolo)', period: 'c. 63–65 d.C.',
    theme: 'liderança saudável em Creta, graça que educa e boas obras',
    keyEvent: 'instruções para constituir presbíteros e viver de modo sóbrio', keyRef: 'Tito 2:11–12',
    keyVerseSnippet: 'A graça de Deus se há manifestado, trazendo salvação a todos os homens.', audience: 'Tito na ilha de Creta',
    character: 'Tito', characterClue: 'enviado de Paulo à ilha de Creta para organizar as igrejas',
    practicalLesson: 'A graça salvadora nos educa a viver com domínio próprio, justiça e bondade.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Tito narra a divisão do reino após Salomão.',
  },
  {
    id: 'phm', name: 'Filemom', abbrev: 'Fm', testament: 'NT', group: 'Cartas Paulinas', chapters: 1,
    author: 'Paulo (apóstolo)', period: 'c. 60–62 d.C.',
    theme: 'perdão, reconciliação e nova irmandade em Cristo acima de barreiras sociais',
    keyEvent: 'pedido para acolher Onésimo não mais como servo, mas como irmão', keyRef: 'Filemom 1:16',
    keyVerseSnippet: 'Não já como servo, antes, mais do que servo, como irmão amado.', audience: 'Filemom em Colossos',
    character: 'Onésimo', characterClue: 'servo convertido que retornou reconciliado a Filemom',
    practicalLesson: 'O evangelho transforma relações quebradas em comunhão fraterna.',
    difficultyBias: 'Avançado', wrongFactStatement: 'Filemom tem 16 capítulos sobre o retorno do exílio.',
  },
  {
    id: 'heb', name: 'Hebreus', abbrev: 'Hb', testament: 'NT', group: 'Cartas Gerais', chapters: 13,
    author: 'Autor anônimo do círculo apostólico', period: 'Antes de 70 d.C.',
    theme: 'supremacia de Cristo como Sumo Sacerdote da Nova Aliança',
    keyEvent: 'sacrifício único de Cristo e galeria da fé no capítulo 11', keyRef: 'Hebreus 11:1',
    keyVerseSnippet: 'Ora, a fé é o firme fundamento das coisas que se esperam.', audience: 'cristãos de origem judaica',
    character: 'Melquisedeque (tipo)', characterClue: 'rei e sacerdote citado em Hebreus como figura do sacerdócio superior de Cristo',
    practicalLesson: 'Olhando firmemente para Jesus, perseveramos mesmo sob pressão.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Hebreus ordena repetir sacrifícios anuais de animais para sempre.',
  },
  {
    id: 'jas', name: 'Tiago', abbrev: 'Tg', testament: 'NT', group: 'Cartas Gerais', chapters: 5,
    author: 'Tiago (irmão do Senhor, líder em Jerusalém)', period: 'c. 45–49 d.C.',
    theme: 'sabedoria prática, controle da língua e fé viva demonstrada em obras',
    keyEvent: 'ensino prático sobre ouvir e praticar a Palavra', keyRef: 'Tiago 1:22',
    keyVerseSnippet: 'E sede cumpridores da palavra, e não somente ouvintes.', audience: 'cristãos judeus na diáspora',
    character: 'Tiago de Jerusalém', characterClue: 'líder da igreja em Jerusalém que destacou a fé visível em atos de amor',
    practicalLesson: 'Fé genuína não é discurso vazio, mas serviço concreto e domínio da língua.',
    difficultyBias: 'Fácil', wrongFactStatement: 'Tiago ensina que não precisamos amar nem ajudar os necessitados.',
  },
  {
    id: '1pe', name: '1 Pedro', abbrev: '1Pe', testament: 'NT', group: 'Cartas Gerais', chapters: 5,
    author: 'Pedro (apóstolo)', period: 'c. 62–64 d.C.',
    theme: 'esperança viva em meio a provações, santidade e testemunho manso',
    keyEvent: 'sacerdócio real dos crentes e firmeza diante do sofrimento injusto', keyRef: '1 Pedro 3:15',
    keyVerseSnippet: 'Estai sempre preparados para responder com mansidão e temor.', audience: 'igrejas dispersas na Ásia Menor',
    character: 'Pedro', characterClue: 'pescador e apóstolo que escreveu sobre esperança viva aos peregrinos',
    practicalLesson: 'Responder a críticas com mansidão e boa conduta honra o evangelho.',
    difficultyBias: 'Intermediário', wrongFactStatement: '1 Pedro relata as dez pragas enviadas sobre o Egito.',
  },
  {
    id: '2pe', name: '2 Pedro', abbrev: '2Pe', testament: 'NT', group: 'Cartas Gerais', chapters: 3,
    author: 'Pedro (apóstolo)', period: 'c. 64–67 d.C.',
    theme: 'crescimento na graça, alerta contra falsos mestres e paciência de Deus',
    keyEvent: 'origem divina das profecias e promessa de novos céus e nova terra', keyRef: '2 Pedro 3:9',
    keyVerseSnippet: 'O Senhor não retarda a sua promessa, mas é longânimo.', audience: 'igrejas cristãs',
    character: 'Testemunha da transfiguração', characterClue: 'apóstolo que recordou a voz no monte santo em 2 Pedro 1',
    practicalLesson: 'A paciência de Deus visa conduzir mais pessoas ao arrependimento.',
    difficultyBias: 'Avançado', wrongFactStatement: '2 Pedro narra a coroação do rei Davi em Hebrom.',
  },
  {
    id: '1jn', name: '1 João', abbrev: '1Jo', testament: 'NT', group: 'Cartas Gerais', chapters: 5,
    author: 'João (apóstolo)', period: 'c. 85–95 d.C.',
    theme: 'luz, amor fraternal verdadeiro e certeza da vida eterna em Cristo',
    keyEvent: 'definição prática de que Deus é amor e comunhão na luz', keyRef: '1 João 4:8',
    keyVerseSnippet: 'Aquele que não ama não conhece a Deus; porque Deus é amor.', audience: 'igrejas da Ásia Menor',
    character: 'Comunidade joanina', characterClue: 'igrejas instruídas a amar de fato e em verdade',
    practicalLesson: 'Amor a Deus sempre se prova no amor prático aos irmãos.',
    difficultyBias: 'Fácil', wrongFactStatement: '1 João nega que Jesus veio em carne real.',
  },
  {
    id: '2jn', name: '2 João', abbrev: '2Jo', testament: 'NT', group: 'Cartas Gerais', chapters: 1,
    author: 'João (apóstolo)', period: 'c. 85–95 d.C.',
    theme: 'andar na verdade e no amor com discernimento doutrinário',
    keyEvent: 'alerta contra mestres que negam a vinda real de Cristo em carne', keyRef: '2 João 1:6',
    keyVerseSnippet: 'E o amor é este: que andemos segundo os seus mandamentos.', audience: 'à senhora eleita e seus filhos',
    character: 'O presbítero', characterClue: 'título usado por João ao abrir sua segunda e terceira cartas',
    practicalLesson: 'Verdade e amor caminham sempre juntos na vida cristã saudável.',
    difficultyBias: 'Especialista', wrongFactStatement: '2 João possui 21 capítulos narrando sinais na Galileia.',
  },
  {
    id: '3jn', name: '3 João', abbrev: '3Jo', testament: 'NT', group: 'Cartas Gerais', chapters: 1,
    author: 'João (apóstolo)', period: 'c. 85–95 d.C.',
    theme: 'hospitalidade cristã e cooperação com missionários da verdade',
    keyEvent: 'elogio a Gaio e Demétrio e alerta sobre o orgulho de Diótrefes', keyRef: '3 João 1:11',
    keyVerseSnippet: 'Amado, não sigas o mal, mas o bem.', audience: 'Gaio',
    character: 'Gaio', characterClue: 'irmão amado elogiado por acolher obreiros fiéis',
    practicalLesson: 'Apoiar missionários com hospitalidade é cooperar com a verdade.',
    difficultyBias: 'Especialista', wrongFactStatement: '3 João relata a entrada triunfal de Jesus em Jerusalém.',
  },
  {
    id: 'jud', name: 'Judas', abbrev: 'Jd', testament: 'NT', group: 'Cartas Gerais', chapters: 1,
    author: 'Judas (irmão de Tiago)', period: 'c. 65–80 d.C.',
    theme: 'batalhar com firmeza pela fé entregue aos santos e edificar-se na oração',
    keyEvent: 'alerta contra distorção da graça em libertinagem e bela doxologia final', keyRef: 'Judas 1:24–25',
    keyVerseSnippet: 'Àquele que é poderoso para vos guardar de tropeçar.', audience: 'igrejas cristãs',
    character: 'Judas, irmão de Tiago', characterClue: 'autor da breve carta que termina com célebre doxologia',
    practicalLesson: 'A graça genuína nunca é desculpa para desobediência moral.',
    difficultyBias: 'Especialista', wrongFactStatement: 'Judas é o livro que narra a criação dos animais no Éden.',
  },
  {
    id: 'rev', name: 'Apocalipse', abbrev: 'Ap', testament: 'NT', group: 'Profético', chapters: 22,
    author: 'João (apóstolo na ilha de Patmos)', period: 'c. 95 d.C.',
    theme: 'soberania de Cristo ressurreto, cartas às sete igrejas e vitória final eterna',
    keyEvent: 'visão do Cordeiro no trono e novos céus e nova terra', keyRef: 'Apocalipse 21:4',
    keyVerseSnippet: 'E Deus limpará de seus olhos toda a lágrima.', audience: 'sete igrejas da Ásia e toda a Igreja',
    character: 'João em Patmos', characterClue: 'apóstolo exilado na ilha de Patmos que registrou visões de esperança',
    practicalLesson: 'O futuro pertence a Cristo: persevere com fé e esperança ativa.',
    difficultyBias: 'Intermediário', wrongFactStatement: 'Apocalipse ensina que o mal vence no final da história.',
  },
];

const PERSON_FACTS: PersonFact[] = [
  // Antigo Testamento
  { id: 'at-noe', name: 'Noé', testament: 'AT', role: 'patriarca', clue: 'obedeceu a Deus construindo uma arca diante da corrupção do mundo', bookRef: 'Gênesis 6–9', keyAction: 'preservou sua família e os animais durante o dilúvio', category: 'Personagens', lesson: 'A obediência paciente persevera mesmo antes de chover.', difficulty: 'Fácil' },
  { id: 'at-sara', name: 'Sara', testament: 'AT', role: 'matriarca', clue: 'esposa de Abraão que deu à luz Isaque na velhice pela promessa divina', bookRef: 'Gênesis 17–21', keyAction: 'tornou-se mãe da linhagem da promessa', category: 'Personagens', lesson: 'Nada é impossível para o cumprimento da promessa de Deus.', difficulty: 'Fácil' },
  { id: 'at-jaco', name: 'Jacó (Israel)', testament: 'AT', role: 'patriarca', clue: 'teve seu nome mudado para Israel após lutar junto ao vau de Jaboque', bookRef: 'Gênesis 32:28', keyAction: 'tornou-se pai das doze tribos de Israel', category: 'Personagens', lesson: 'Deus transforma até pessoas falhas em portadoras de Sua graça.', difficulty: 'Intermediário' },
  { id: 'at-jose', name: 'José do Egito', testament: 'AT', role: 'governador', clue: 'vendido pelos irmãos, interpretou sonhos e salvou povos da fome no Egito', bookRef: 'Gênesis 37–50', keyAction: 'perdoou seus irmãos dizendo que Deus tornou o mal em bem', category: 'Personagens', lesson: 'O perdão sincero liberta famílias e honra a providência divina.', difficulty: 'Fácil' },
  { id: 'at-miria', name: 'Miriã', testament: 'AT', role: 'profetisa', clue: 'irmã de Moisés que liderou o cântico de celebração após o Mar Vermelho', bookRef: 'Êxodo 15:20–21', keyAction: 'conduziu o louvor de Israel pela libertação do Egito', category: 'Personagens', lesson: 'Celebrar as vitórias de Deus fortalece a memória da fé.', difficulty: 'Intermediário' },
  { id: 'at-raabe', name: 'Raabe', testament: 'AT', role: 'mulher de fé em Jericó', clue: 'protegeu os espias de Israel e entrou na genealogia de Jesus', bookRef: 'Josué 2; Hebreus 11:31', keyAction: 'creu no Deus de Israel e salvou sua família', category: 'Personagens', lesson: 'A graça de Deus redime histórias inesperadas pela fé.', difficulty: 'Intermediário' },
  { id: 'at-gideao', name: 'Gideão', testament: 'AT', role: 'juiz', clue: 'liderou um pequeno grupo de 300 homens contra os midianitas', bookRef: 'Juízes 7', keyAction: 'venceu confiando na força do Senhor, não em grandes números', category: 'Personagens', lesson: 'Deus não depende da multidão para cumprir Suas promessas.', difficulty: 'Fácil' },
  { id: 'at-ana', name: 'Ana', testament: 'AT', role: 'mãe de oração', clue: 'orou com lágrimas no tabernáculo e consagrou seu filho Samuel ao Senhor', bookRef: '1 Samuel 1–2', keyAction: 'derramou a alma diante de Deus e louvou em fé', category: 'Personagens', lesson: 'A oração sincera e perseverante agrada ao coração de Deus.', difficulty: 'Intermediário' },
  { id: 'at-jonatas', name: 'Jônatas', testament: 'AT', role: 'príncipe e amigo leal', clue: 'filho de Saul que protegeu Davi com amizade fiel', bookRef: '1 Samuel 18–20', keyAction: 'fez aliança de lealdade com Davi apesar do ciúme de Saul', category: 'Personagens', lesson: 'A verdadeira amizade não compete com o propósito de Deus.', difficulty: 'Intermediário' },
  { id: 'at-nata', name: 'Natã', testament: 'AT', role: 'profeta', clue: 'confrontou Davi com sabedoria usando a parábola do homem rico e da cordeira', bookRef: '2 Samuel 12', keyAction: 'anunciou tanto a aliança davídica quanto a correção necessária', category: 'Personagens', lesson: 'Verdade dita com sabedoria leva ao arrependimento genuíno.', difficulty: 'Avançado' },
  { id: 'at-ezequias', name: 'Ezequias', testament: 'AT', role: 'rei de Judá', clue: 'orou quando Senaqueribe cercou Jerusalém e restaurou o culto no templo', bookRef: '2 Reis 18–20', keyAction: 'buscou o Senhor diante de grave ameaça militar', category: 'Personagens', lesson: 'Na crise extrema, nossa primeira atitude deve ser a oração.', difficulty: 'Avançado' },
  { id: 'at-mardoqueu', name: 'Mardoqueu', testament: 'AT', role: 'tutor de Ester', clue: 'encorajou Ester a interceder pelo povo judeu na corte persa', bookRef: 'Ester 4', keyAction: 'manteve fidelidade e coragem na diáspora persa', category: 'Personagens', lesson: 'Encorajar outros na hora decisiva salva vidas.', difficulty: 'Avançado' },
  { id: 'at-sadraque', name: 'Sadraque, Mesaque e Abednego', testament: 'AT', role: 'jovens fiéis', clue: 'recusaram adorar a estátua de ouro e foram livrados da fornalha ardente', bookRef: 'Daniel 3', keyAction: 'mantiveram fidelidade absoluta mesmo diante da morte', category: 'Personagens', lesson: 'Fidelidade a Deus não depende de livramento imediato.', difficulty: 'Fácil' },
  { id: 'at-zorobabel', name: 'Zorobabel', testament: 'AT', role: 'governador', clue: 'liderou o primeiro grupo que retornou para reedificar o templo em Jerusalém', bookRef: 'Esdras 3; Zacarias 4:6', keyAction: 'reconstruiu o altar e lançou os alicerces do templo', category: 'Personagens', lesson: 'Não despreze o dia dos pequenos começos.', difficulty: 'Especialista' },
  { id: 'at-hulda', name: 'Hulda', testament: 'AT', role: 'profetisa', clue: 'consultada na época do rei Josias para confirmar as palavras do livro da Lei', bookRef: '2 Reis 22:14–20', keyAction: 'entregou com fidelidade a palavra divina na reforma de Judá', category: 'Personagens', lesson: 'Deus sempre levantou servos e servas fiéis para proclamar Sua verdade.', difficulty: 'Especialista' },
  // Novo Testamento
  { id: 'nt-joaobatista', name: 'João Batista', testament: 'NT', role: 'precursor do Messias', clue: 'batizava no rio Jordão e apresentou Jesus como o Cordeiro de Deus', bookRef: 'João 1:29; Mateus 3', keyAction: 'preparou o caminho do Senhor pregando arrependimento', category: 'Evangelhos', lesson: 'Importa que Cristo cresça e que eu diminua.', difficulty: 'Fácil' },
  { id: 'nt-maria', name: 'Maria de Nazaré', testament: 'NT', role: 'mãe de Jesus', clue: 'respondeu com fé ao anjo Gabriel e entoou o cântico do Magnificat', bookRef: 'Lucas 1:26–55', keyAction: 'acolheu com humildade o cumprimento da promessa messiânica', category: 'Evangelhos', lesson: 'Submissão confiante à Palavra de Deus gera bênção eterna.', difficulty: 'Fácil' },
  { id: 'nt-nicodemos', name: 'Nicodemos', testament: 'NT', role: 'mestre fariseu', clue: 'procurou Jesus à noite e ouviu sobre nascer de novo em João 3', bookRef: 'João 3:1–16; 19:39', keyAction: 'passou da curiosidade tímida à coragem de honrar Jesus na sepultura', category: 'Evangelhos', lesson: 'Ninguém está longe demais ou religioso demais para nascer de novo.', difficulty: 'Fácil' },
  { id: 'nt-samaritana', name: 'Mulher samaritana', testament: 'NT', role: 'testemunha em Sicar', clue: 'conversou com Jesus junto ao poço de Jacó sobre água viva e adoração', bookRef: 'João 4:1–42', keyAction: 'deixou o cântaro e anunciou Cristo à sua cidade inteira', category: 'Evangelhos', lesson: 'Quem encontra Jesus não guarda a boa notícia só para si.', difficulty: 'Fácil' },
  { id: 'nt-zaqueu', name: 'Zaqueu', testament: 'NT', role: 'chefe dos publicanos', clue: 'subiu numa árvore em Jericó para ver Jesus e restituiu bens com alegria', bookRef: 'Lucas 19:1–10', keyAction: 'demonstrou arrependimento real transformando suas finanças', category: 'Evangelhos', lesson: 'Encontro verdadeiro com Jesus produz reparação e generosidade.', difficulty: 'Fácil' },
  { id: 'nt-marta-maria', name: 'Marta e Maria de Betânia', testament: 'NT', role: 'irmãs de Lázaro', clue: 'hospedaram Jesus em Betânia; uma servia enquanto a outra ouvia aos pés do Mestre', bookRef: 'Lucas 10:38–42; João 11', keyAction: 'testemunharam a ressurreição de Lázaro e adoraram a Cristo', category: 'Evangelhos', lesson: 'O serviço saudável precisa estar alicerçado na escuta atenta de Jesus.', difficulty: 'Fácil' },
  { id: 'nt-estevao', name: 'Estêvão', testament: 'NT', role: 'diácono e primeiro mártir', clue: 'cheio de fé e do Espírito Santo, perdoou seus perseguidores ao morrer', bookRef: 'Atos 6–7', keyAction: 'proclamou a história da salvação diante do Sinédrio com coragem', category: 'Atos', lesson: 'A presença do Espírito dá coragem e espírito perdoador nas provações.', difficulty: 'Intermediário' },
  { id: 'nt-filipe', name: 'Filipe (evangelista)', testament: 'NT', role: 'diácono e evangelista', clue: 'explicou Isaías 53 ao oficial etíope na estrada para Gaza', bookRef: 'Atos 8:5–40', keyAction: 'levou o evangelho a Samaria e ao continente africano', category: 'Atos', lesson: 'Conhecer bem o AT à luz de Jesus capacita a evangelizar qualquer pessoa.', difficulty: 'Intermediário' },
  { id: 'nt-cornelio', name: 'Cornélio', testament: 'NT', role: 'centurião romano', clue: 'temia a Deus e viu o Espírito Santo descer sobre sua casa gentia em Cesareia', bookRef: 'Atos 10', keyAction: 'abriu a porta da missão universal aos gentios', category: 'Atos', lesson: 'Deus não faz acepção de pessoas: o evangelho é para todas as nações.', difficulty: 'Intermediário' },
  { id: 'nt-barnabe', name: 'Barnabé', testament: 'NT', role: 'filho da consolação', clue: 'acolheu Paulo recém-convertido e encorajou João Marcos após uma falha', bookRef: 'Atos 4:36; 9:27; 11:22–26', keyAction: 'serviu como ponte de unidade e formação de novos líderes', category: 'Atos', lesson: 'A igreja precisa de encorajadores que enxergam potencial nas pessoas.', difficulty: 'Intermediário' },
  { id: 'nt-lidia', name: 'Lídia', testament: 'NT', role: 'comerciante de púrpura', clue: 'teve o coração aberto pelo Senhor junto ao rio em Filipos e hospedou os missionários', bookRef: 'Atos 16:14–15', keyAction: 'tornou-se anfitriã da primeira igreja registrada na Europa', category: 'Atos', lesson: 'Hospitalidade generosa sustenta a expansão do evangelho.', difficulty: 'Avançado' },
  { id: 'nt-priscila-aquila', name: 'Priscila e Áquila', testament: 'NT', role: 'casal missionário', clue: 'fazedores de tendas que instruíram Apolo com mansidão e exatidão', bookRef: 'Atos 18:2, 26; Romanos 16:3', keyAction: 'transformaram sua profissão e casa em base de ensino bíblico', category: 'Cartas Paulinas', lesson: 'Qualquer profissão pode servir ao avanço do Reino de Deus.', difficulty: 'Avançado' },
  { id: 'nt-silas', name: 'Silas (Silvano)', testament: 'NT', role: 'companheiro missionário', clue: 'cantou hinos com Paulo na prisão em Filipos à meia-noite', bookRef: 'Atos 16:25', keyAction: 'testemunhou com louvor mesmo preso e ferido', category: 'Atos', lesson: 'O louvor em meio à adversidade impacta até os que nos cercam.', difficulty: 'Intermediário' },
  { id: 'nt-andre', name: 'André', testament: 'NT', role: 'apóstolo', clue: 'irmão de Pedro conhecido por apresentar pessoas a Jesus, inclusive o menino dos pães', bookRef: 'João 1:40–42; 6:8', keyAction: 'trouxe Simão Pedro e outros buscadores até Cristo', category: 'Evangelhos', lesson: 'Convidar um amigo para conhecer Jesus pode mudar uma história inteira.', difficulty: 'Intermediário' },
  { id: 'nt-tome', name: 'Tomé', testament: 'NT', role: 'apóstolo', clue: 'confessou "Senhor meu, e Deus meu!" ao encontrar o Cristo ressurreto', bookRef: 'João 20:24–29', keyAction: 'passou da dúvida honesta à confissão clara da divindade de Jesus', category: 'Evangelhos', lesson: 'Jesus acolhe dúvidas sinceras e fortalece a fé na Sua ressurreição.', difficulty: 'Fácil' },
  { id: 'nt-ana-nt', name: 'Ana (profetisa no templo)', testament: 'NT', role: 'serva de oração', clue: 'não se afastava do templo em oração e anunciou o menino Jesus aos que esperavam redenção', bookRef: 'Lucas 2:36–38', keyAction: 'reconheceu o Messias ainda bebê e louvou a Deus', category: 'Evangelhos', lesson: 'Constância em oração mantém o coração sensível ao agir de Deus.', difficulty: 'Avançado' },
  { id: 'nt-simeao', name: 'Simeão', testament: 'NT', role: 'homem justo e piedoso', clue: 'guiado pelo Espírito, tomou o menino Jesus nos braços e declarou vê-Lo como luz para os gentios', bookRef: 'Lucas 2:25–32', keyAction: 'anunciou que Cristo é salvação para todos os povos', category: 'Evangelhos', lesson: 'A promessa de salvação abrange tanto Israel quanto as nações.', difficulty: 'Avançado' },
  { id: 'nt-tabita', name: 'Tabita (Dorcas)', testament: 'NT', role: 'discípula em Jope', clue: 'notável em boas obras e esmolas confeccionando roupas para viúvas', bookRef: 'Atos 9:36–42', keyAction: 'serviu a comunidade com cuidado prático e compaixão', category: 'Atos', lesson: 'Obra social feita em amor é testemunho vivo do evangelho.', difficulty: 'Avançado' },
];

const PASSAGE_FACTS: PassageFact[] = [
  // AT passages
  { id: 'p-at-1', testament: 'AT', bookName: 'Salmos', ref: 'Salmos 119:105', category: 'Livros Poéticos', title: 'Palavra como lâmpada', quoteWithBlank: 'Lâmpada para os meus pés é a tua ____, e luz para o meu caminho.', missingPhrase: 'palavra', wrongPhrases: ['riqueza', 'espada', 'fama'], meaning: 'A Escritura orienta cada passo prático e ilumina as decisões futuras.', misreading: 'A Bíblia serve apenas como amuleto fechado sem leitura.', difficulty: 'Fácil' },
  { id: 'p-at-2', testament: 'AT', bookName: 'Provérbios', ref: 'Provérbios 3:5–6', category: 'Livros Poéticos', title: 'Confiança integral', quoteWithBlank: 'Confia no Senhor de todo o teu ____, e não te estribes no teu próprio entendimento.', missingPhrase: 'coração', wrongPhrases: ['dinheiro', 'orgulho', 'exército'], meaning: 'Discernimento real nasce de depender do Senhor em cada decisão.', misreading: 'Significa nunca usar a razão nem pedir conselhos sábios.', difficulty: 'Fácil' },
  { id: 'p-at-3', testament: 'AT', bookName: 'Isaías', ref: 'Isaías 40:31', category: 'Antigo Testamento', title: 'Renovação no Senhor', quoteWithBlank: 'Os que esperam no Senhor renovarão as suas ____; subirão com asas como águias.', missingPhrase: 'forças', wrongPhrases: ['dívidas', 'armas', 'muralhas'], meaning: 'Esperar com fé ativa em Deus restaura o vigor espiritual no cansaço.', misreading: 'Promessa de ausência total de dificuldades físicas.', difficulty: 'Fácil' },
  { id: 'p-at-4', testament: 'AT', bookName: 'Salmos', ref: 'Salmos 46:1', category: 'Livros Poéticos', title: 'Refúgio presente', quoteWithBlank: 'Deus é o nosso refúgio e fortaleza, ____ bem presente na angústia.', missingPhrase: 'socorro', wrongPhrases: ['silêncio', 'enigma', 'castigo'], meaning: 'Na crise, Deus não se distancia; Ele permanece acessível como amparo.', misreading: 'Quem confia em Deus nunca atravessa momentos de angústia.', difficulty: 'Fácil' },
  { id: 'p-at-5', testament: 'AT', bookName: 'Jeremias', ref: 'Jeremias 29:11', category: 'Antigo Testamento', title: 'Planos de paz', quoteWithBlank: 'Pensamentos de paz, e não de mal, para vos dar o ____ que esperais.', missingPhrase: 'fim (futuro)', wrongPhrases: ['império', 'ouro', 'vingança'], meaning: 'Contexto original: consolo aos exilados na Babilônia prometendo restauração no tempo de Deus.', misreading: 'Usar isoladamente como garantia de sucesso financeiro imediato.', difficulty: 'Intermediário' },
  { id: 'p-at-6', testament: 'AT', bookName: 'Salmos', ref: 'Salmos 1:1–2', category: 'Livros Poéticos', title: 'Prazer na Lei', quoteWithBlank: 'Antes tem o seu prazer na ____ do Senhor, e nela medita de dia e de noite.', missingPhrase: 'lei', wrongPhrases: ['riqueza', 'guerra', 'política'], meaning: 'Felicidade duradoura brota de meditar constantemente na Palavra.', misreading: 'Leitura apressada substitui reflexão diária.', difficulty: 'Fácil' },
  { id: 'p-at-7', testament: 'AT', bookName: 'Isaías', ref: 'Isaías 9:6', category: 'Antigo Testamento', title: 'O Menino prometido', quoteWithBlank: 'Maravilhoso Conselheiro, Deus Forte, Pai da Eternidade, Príncipe da ____.', missingPhrase: 'Paz', wrongPhrases: ['Guerra', 'Espada', 'Prata'], meaning: 'Profecia messiânica cumprida em Jesus Cristo, nossa verdadeira paz.', misreading: 'Referia-se a um império meramente político temporário.', difficulty: 'Intermediário' },
  { id: 'p-at-8', testament: 'AT', bookName: 'Miquéias', ref: 'Miquéias 5:2', category: 'Antigo Testamento', title: 'Belém Efrata', quoteWithBlank: 'De ti me sairá o que governará em Israel... desde os dias da ____.', missingPhrase: 'eternidade', wrongPhrases: ['infância', 'batalha', 'seca'], meaning: 'Anunciou tanto o berço humilde (Belém) quanto a origem eterna do Messias.', misreading: 'Era apenas um dado geográfico sem ligação com o NT.', difficulty: 'Avançado' },
  { id: 'p-at-9', testament: 'AT', bookName: 'Deuteronômio', ref: 'Deuteronômio 6:5', category: 'Pentateuco', title: 'Grande Mandamento', quoteWithBlank: 'Amarás, pois, o Senhor teu Deus de todo o teu coração, de toda a tua alma e de todas as tuas ____.', missingPhrase: 'forças', wrongPhrases: ['moedas', 'roupas', 'regras'], meaning: 'Jesus afirmou que este é o maior de todos os mandamentos (Mt 22:37).', misreading: 'Amar a Deus dispensa amar o próximo.', difficulty: 'Fácil' },
  { id: 'p-at-10', testament: 'AT', bookName: 'Gênesis', ref: 'Gênesis 50:20', category: 'Pentateuco', title: 'Providência divina', quoteWithBlank: 'Vós bem intentastes mal contra mim, porém Deus o tornou em ____.', missingPhrase: 'bem', wrongPhrases: ['vingança', 'esquecimento', 'silêncio'], meaning: 'A soberania divina transforma até injustiças em instrumentos de preservação.', misreading: 'Justifica praticar o mal contra os outros.', difficulty: 'Intermediário' },
  { id: 'p-at-11', testament: 'AT', bookName: 'Provérbios', ref: 'Provérbios 15:1', category: 'Livros Poéticos', title: 'Resposta branda', quoteWithBlank: 'A resposta ____ desvia o furor, mas a palavra dura suscita a ira.', missingPhrase: 'branda', wrongPhrases: ['alta', 'irônica', 'rápida'], meaning: 'Domínio próprio ao falar promove paz e evita escalada de conflitos.', misreading: 'Ser manso significa tolerar mentiras ou injustiça.', difficulty: 'Fácil' },
  { id: 'p-at-12', testament: 'AT', bookName: 'Salmos', ref: 'Salmos 51:10', category: 'Livros Poéticos', title: 'Coração puro', quoteWithBlank: 'Cria em mim, ó Deus, um coração puro e renova em mim um espírito ____.', missingPhrase: 'reto', wrongPhrases: ['altivo', 'amargo', 'indiferente'], meaning: 'O verdadeiro arrependimento pede transformação interior, não só alívio da culpa.', misreading: 'Sacrifícios externos bastavam sem mudança de coração.', difficulty: 'Intermediário' },

  // NT passages
  { id: 'p-nt-1', testament: 'NT', bookName: 'João', ref: 'João 14:6', category: 'Evangelhos', title: 'Caminho, verdade e vida', quoteWithBlank: 'Eu sou o ____, e a verdade, e a vida; ninguém vem ao Pai, senão por mim.', missingPhrase: 'caminho', wrongPhrases: ['anjo', 'templo', 'ritual'], meaning: 'Jesus é o único mediador vivo que reconcilia o ser humano com o Pai.', misreading: 'Todos os caminhos religiosos contraditórios conduzem igualmente ao Pai.', difficulty: 'Fácil' },
  { id: 'p-nt-2', testament: 'NT', bookName: 'Mateus', ref: 'Mateus 6:33', category: 'Evangelhos', title: 'Prioridade do Reino', quoteWithBlank: 'Mas buscai primeiro o reino de Deus, e a sua ____, e todas estas coisas vos serão acrescentadas.', missingPhrase: 'justiça', wrongPhrases: ['riqueza', 'popularidade', 'política'], meaning: 'Colocar Deus no centro liberta da ansiedade desmedida pelo amanhã.', misreading: 'Significa abandonar trabalho e responsabilidade familiar.', difficulty: 'Fácil' },
  { id: 'p-nt-3', testament: 'NT', bookName: 'Mateus', ref: 'Mateus 11:28', category: 'Evangelhos', title: 'Descanso em Cristo', quoteWithBlank: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos ____.', missingPhrase: 'aliviarei', wrongPhrases: ['acusarei', 'afastarei', 'cobraremos'], meaning: 'Jesus oferece descanso espiritual para a alma exausta de fardos.', misreading: 'O fardo de Cristo dispensa obediência amorosa.', difficulty: 'Fácil' },
  { id: 'p-nt-4', testament: 'NT', bookName: 'Romanos', ref: 'Romanos 1:16', category: 'Cartas Paulinas', title: 'Poder do evangelho', quoteWithBlank: 'Não me envergonho do evangelho de Cristo, pois é o ____ de Deus para salvação.', missingPhrase: 'poder', wrongPhrases: ['museu', 'código', 'hábito'], meaning: 'O evangelho transforma realmente vidas de judeus e gentios pela fé.', misreading: 'Trata-se apenas de filosofia moral abstrata.', difficulty: 'Fácil' },
  { id: 'p-nt-5', testament: 'NT', bookName: 'Romanos', ref: 'Romanos 12:2', category: 'Cartas Paulinas', title: 'Renovação da mente', quoteWithBlank: 'Transformai-vos pela renovação do vosso ____.', missingPhrase: 'entendimento', wrongPhrases: ['guarda-roupa', 'salário', 'status'], meaning: 'A transformação cristã começa por alinhar nossa mente à vontade de Deus.', misreading: 'Conformar-se ao mundo é estratégia indispensável de evangelismo.', difficulty: 'Fácil' },
  { id: 'p-nt-6', testament: 'NT', bookName: 'João', ref: 'João 8:32', category: 'Evangelhos', title: 'Verdade que liberta', quoteWithBlank: 'E conhecereis a ____, e a verdade vos libertará.', missingPhrase: 'verdade', wrongPhrases: ['sorte', 'fama', 'lei antiga'], meaning: 'No contexto (v. 31), refere-se a permanecer na Palavra de Cristo e ser livre do pecado.', misreading: 'Qualquer opinião pessoal liberta igualmente.', difficulty: 'Fácil' },
  { id: 'p-nt-7', testament: 'NT', bookName: 'Atos', ref: 'Atos 4:12', category: 'Atos', title: 'Único Salvador', quoteWithBlank: 'E em nenhum outro há ____, porque também debaixo do céu nenhum outro nome há.', missingPhrase: 'salvação', wrongPhrases: ['riqueza', 'ciência', 'arte'], meaning: 'Pedro proclama diante do Sinédrio a suficiência exclusiva de Jesus Cristo.', misreading: 'Era apenas um conselho cultural restrito ao século I.', difficulty: 'Intermediário' },
  { id: 'p-nt-8', testament: 'NT', bookName: '1 João', ref: '1 João 1:9', category: 'Cartas Gerais', title: 'Confissão e perdão', quoteWithBlank: 'Se ____ os nossos pecados, ele é fiel e justo para nos perdoar.', missingPhrase: 'confessarmos', wrongPhrases: ['escondermos', 'ignorarmos', 'culparmos'], meaning: 'Deus perdoa e purifica quem reconhece com sinceridade suas falhas.', misreading: 'A graça autoriza continuar pecando sem arrependimento.', difficulty: 'Fácil' },
  { id: 'p-nt-9', testament: 'NT', bookName: 'Gálatas', ref: 'Gálatas 2:20', category: 'Cartas Paulinas', title: 'Cristo vive em mim', quoteWithBlank: 'Já estou crucificado com Cristo; e vivo, não mais eu, mas ____ vive em mim.', missingPhrase: 'Cristo', wrongPhrases: ['Moisés', 'o medo', 'o ego'], meaning: 'A identidade central do crente passa a ser a união pela fé com o Filho de Deus.', misreading: 'Anula a personalidade e responsabilidade individual.', difficulty: 'Intermediário' },
  { id: 'p-nt-10', testament: 'NT', bookName: 'Efésios', ref: 'Efésios 4:32', category: 'Cartas Paulinas', title: 'Perdão mútuo', quoteWithBlank: 'Antes, sede uns para com os outros benignos, misericordiosos, ____ uns aos outros.', missingPhrase: 'perdoando-vos', wrongPhrases: ['julgando-vos', 'evitando-vos', 'cobrando-vos'], meaning: 'Perdoamos como também fomos gratuitamente perdoados em Cristo.', misreading: 'Perdoar exige fingir que o erro nunca doeu.', difficulty: 'Fácil' },
  { id: 'p-nt-11', testament: 'NT', bookName: 'Filipenses', ref: 'Filipenses 4:6–7', category: 'Cartas Paulinas', title: 'Paz que guarda o coração', quoteWithBlank: 'E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e ____.', missingPhrase: 'sentimentos (mentes)', wrongPhrases: ['cofres', 'cargos', 'troféus'], meaning: 'A oração acompanhada de ações de graças substitui a ansiedade pela paz de Cristo.', misreading: 'Quem ora nunca sente tristeza ou cansaço.', difficulty: 'Fácil' },
  { id: 'p-nt-12', testament: 'NT', bookName: 'Hebreus', ref: 'Hebreus 12:2', category: 'Cartas Gerais', title: 'Olhando para Jesus', quoteWithBlank: 'Olhando para Jesus, autor e consumador da ____.', missingPhrase: 'fé', wrongPhrases: ['sorte', 'fama', 'política'], meaning: 'Perseverança na corrida cristã exige manter os olhos fixos em Cristo.', misreading: 'O crente corre sozinho sem exemplo nem auxílio.', difficulty: 'Intermediário' },
  { id: 'p-nt-13', testament: 'NT', bookName: '1 Coríntios', ref: '1 Coríntios 10:13', category: 'Cartas Paulinas', title: 'Fidelidade na tentação', quoteWithBlank: 'Fiel é Deus, que não vos deixará ____ acima do que podeis.', missingPhrase: 'tentar', wrongPhrases: ['estudar', 'amar', 'cantar'], meaning: 'Em toda tentação, Deus providencia caminho de escape e firmeza.', misreading: 'Elimina nossa responsabilidade de fugir do pecado.', difficulty: 'Intermediário' },
  { id: 'p-nt-14', testament: 'NT', bookName: 'Tiago', ref: 'Tiago 1:5', category: 'Cartas Gerais', title: 'Pedir sabedoria', quoteWithBlank: 'Se algum de vós tem falta de ____, peça-a a Deus, que a todos dá liberalmente.', missingPhrase: 'sabedoria', wrongPhrases: ['sorte', 'vingança', 'vaidade'], meaning: 'Deus concede sabedoria prática a quem pede com fé sincera.', misreading: 'Dispensa estudar as Escrituras e ouvir bons conselhos.', difficulty: 'Fácil' },
  { id: 'p-nt-15', testament: 'NT', bookName: 'Apocalipse', ref: 'Apocalipse 3:20', category: 'Novo Testamento', title: 'Porta da comunhão', quoteWithBlank: 'Eis que estou à porta, e bato; se alguém ouvir a minha ____ e abrir a porta...', missingPhrase: 'voz', wrongPhrases: ['taxa', 'ordem fria', 'espada'], meaning: 'Convite amoroso de Cristo para restaurar comunhão sincera com Sua igreja.', misreading: 'Jesus força a entrada sem desejar resposta voluntária.', difficulty: 'Fácil' },
  { id: 'p-nt-16', testament: 'NT', bookName: 'Colossenses', ref: 'Colossenses 3:23', category: 'Cartas Paulinas', title: 'Trabalho para o Senhor', quoteWithBlank: 'E tudo quanto fizerdes, fazei-o de todo o coração, como ao ____.', missingPhrase: 'Senhor', wrongPhrases: ['aplauso', 'chefe apenas', 'dinheiro'], meaning: 'A fé dignifica todo trabalho honesto feito com excelência e dedicação.', misreading: 'Somente tarefas religiosas na igreja têm valor para Deus.', difficulty: 'Fácil' },
  { id: 'p-nt-17', testament: 'NT', bookName: '1 Pedro', ref: '1 Pedro 5:7', category: 'Cartas Gerais', title: 'Cuidado divino', quoteWithBlank: 'Lançando sobre ele toda a vossa ____, porque ele tem cuidado de vós.', missingPhrase: 'ansiedade', wrongPhrases: ['responsabilidade', 'arrogância', 'fama'], meaning: 'Entregamos nossas preocupações em oração porque o Pai cuida de nós.', misreading: 'Indica indiferença diante dos deveres diários.', difficulty: 'Fácil' },
  { id: 'p-nt-18', testament: 'NT', bookName: '2 Timóteo', ref: '2 Timóteo 1:7', category: 'Cartas Paulinas', title: 'Espírito de poder', quoteWithBlank: 'Deus não nos deu o espírito de temor, mas de fortaleza, e de amor, e de ____.', missingPhrase: 'moderação', wrongPhrases: ['confusão', 'raiva', 'soberba'], meaning: 'O Espírito capacita com coragem equilibrada, amor maduro e domínio próprio.', misreading: 'Fé madura nunca sente receio em momentos difíceis.', difficulty: 'Intermediário' },
];

const COMPETENCIES: CompetencyKey[] = [
  'compreensao',
  'retencao',
  'interpretacao',
  'aplicacao',
  'comunicacao',
];

const DIFFICULTIES: Difficulty[] = ['Fácil', 'Intermediário', 'Avançado', 'Especialista'];

const AT_GROUPS = ['Pentateuco', 'Históricos', 'Poéticos', 'Profetas Maiores', 'Profetas Menores'];
const NT_GROUPS = ['Evangelhos', 'Histórico', 'Cartas Paulinas', 'Cartas Gerais', 'Profético'];

function rotatePick<T>(arr: T[], start: number, count: number, exclude: (x: T) => boolean): T[] {
  const out: T[] = [];
  for (let i = 0; i < arr.length && out.length < count; i++) {
    const item = arr[(start + i) % arr.length];
    if (!exclude(item) && !out.includes(item)) out.push(item);
  }
  return out;
}

function buildOptionsWithIndex(correct: string, distractors: string[], seed: number): { options: string[]; correctIndex: number } {
  const cleanCorrect = correct.trim();
  const uniqueDistractors: string[] = [];
  for (const d of distractors) {
    const trimmed = d.trim();
    if (trimmed && trimmed.toLowerCase() !== cleanCorrect.toLowerCase() && !uniqueDistractors.some((x) => x.toLowerCase() === trimmed.toLowerCase())) {
      uniqueDistractors.push(trimmed);
    }
    if (uniqueDistractors.length === 3) break;
  }
  // Safe fallbacks if ever short
  const fillers = ['Nenhuma das anteriores', 'Não consta na Bíblia', 'Tradição apócrifa', 'Outro período'];
  let f = 0;
  while (uniqueDistractors.length < 3 && f < fillers.length) {
    const candidate = fillers[f++];
    if (candidate.toLowerCase() !== cleanCorrect.toLowerCase() && !uniqueDistractors.includes(candidate)) {
      uniqueDistractors.push(candidate);
    }
  }
  const pos = Math.abs(seed) % 4;
  const options = [...uniqueDistractors];
  options.splice(pos, 0, cleanCorrect);
  return { options, correctIndex: pos };
}

function chapterDistractors(target: number, seed: number): string[] {
  const deltas = [
    [3, 7, -2],
    [4, -3, 11],
    [6, 12, -4],
    [2, 5, 9],
  ][Math.abs(seed) % 4];
  const candidates = deltas.map((d) => {
    const val = Math.max(1, target + d);
    return val === target ? target + d + 6 : val;
  });
  const unique: number[] = [];
  for (const c of candidates) {
    if (c !== target && c > 0 && !unique.includes(c)) unique.push(c);
  }
  let bump = 1;
  while (unique.length < 3) {
    const v = target + bump * 2;
    if (!unique.includes(v)) unique.push(v);
    bump++;
  }
  return unique.slice(0, 3).map((n) => `${n} ${n === 1 ? 'capítulo' : 'capítulos'}`);
}

function generateBookQuestions(book: BookFact, idx: number, sameTestament: BookFact[], otherTestament: BookFact[]): QuizQuestion[] {
  const qs: QuizQuestion[] = [];
  const otherBooks = rotatePick(sameTestament, idx * 3 + 1, 10, (b) => b.id === book.id);
  const wrongTestamentBooks = rotatePick(otherTestament, idx * 2 + 1, 4, () => false);
  const wrongGroupList = (book.testament === 'AT' ? AT_GROUPS : NT_GROUPS).filter((g) => g !== book.group);
  const prevBook = sameTestament[idx - 1];
  const nextBook = sameTestament[idx + 1];
  const cat = book.testament === 'AT' ? (book.group === 'Poéticos' ? 'Livros Poéticos' : book.group === 'Pentateuco' ? 'Pentateuco' : 'Antigo Testamento') : (book.group === 'Evangelhos' ? 'Evangelhos' : book.group === 'Cartas Paulinas' ? 'Cartas Paulinas' : book.group === 'Histórico' ? 'Atos' : 'Novo Testamento');

  const pushQ = (
    suffix: string,
    format: QuizQuestion['format'],
    difficulty: Difficulty,
    prompt: string,
    correct: string,
    distractors: string[],
    explanation: string,
    contextualization: string,
    competency: CompetencyKey,
    reference = book.keyRef,
    overrideOptions?: { options: string[]; correctIndex: number }
  ) => {
    const built = overrideOptions ?? buildOptionsWithIndex(correct, distractors, idx * 17 + suffix.length * 7 + qs.length);
    qs.push({
      id: `mega-${book.testament.toLowerCase()}-${book.id}-${suffix}`,
      category: cat,
      testament: book.testament,
      format,
      difficulty,
      prompt,
      options: built.options,
      correctIndex: built.correctIndex,
      reference,
      explanation,
      contextualization,
      competency,
    });
  };

  // 1. Testamento
  pushQ('test-tf', 'true_false', 'Fácil',
    `Verdadeiro ou falso: O livro de ${book.name} pertence ao ${book.testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento'}.`,
    'Verdadeiro', ['Falso'],
    `Verdadeiro. ${book.name} integra o ${book.testament === 'NT' ? 'Novo Testamento (27 livros)' : 'Antigo Testamento (39 livros)'}, na divisão "${book.group}".`,
    `Localizar cada livro no testamento correto facilita o estudo cronológico e teológico.`,
    'compreensao', book.keyRef, { options: ['Verdadeiro', 'Falso'], correctIndex: 0 }
  );

  // 2. Grupo / Divisão
  pushQ('group-mc', 'multiple_choice', 'Fácil',
    `A qual divisão literária da Bíblia pertence o livro de ${book.name}?`,
    book.group,
    wrongGroupList.slice(0, 3).concat(book.testament === 'NT' ? 'Pentateuco' : 'Evangelhos'),
    `${book.name} pertence ao grupo "${book.group}" no ${book.testament === 'NT' ? 'Novo' : 'Antigo'} Testamento.`,
    `Cada divisão possui características literárias próprias que orientam a boa interpretação.`,
    'compreensao'
  );

  const answerLeaksInPrompt = (promptText: string, answerText: string): boolean => {
    const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const base = answerText.split('(')[0]?.trim() || answerText;
    const ansNorm = norm(base);
    if (ansNorm.length < 3) return false;
    const esc = ansNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?<![\\p{L}\\d])${esc}(?![\\p{L}\\d])`, 'iu').test(norm(promptText));
  };

  // 3. Tema principal -> identify_book
  const themePrompt = `Identifique o livro que tem como tema principal: ${book.theme}.`;
  if (!answerLeaksInPrompt(themePrompt, book.name)) {
    pushQ('theme-id', 'identify_book', book.difficultyBias,
      themePrompt,
      book.name,
      otherBooks.slice(0, 3).map((b) => b.name),
      `O livro de ${book.name} desenvolve centralmente: ${book.theme}.`,
      `Período / cenário associado: ${book.period}.`,
      'compreensao'
    );
  }

  // 4. Evento-chave -> identify_book
  const eventPrompt = `Em qual livro bíblico encontra-se em destaque: ${book.keyEvent}?`;
  if (!answerLeaksInPrompt(eventPrompt, book.name)) {
    pushQ('event-id', 'identify_book', 'Intermediário',
      eventPrompt,
      book.name,
      otherBooks.slice(1, 4).map((b) => b.name),
      `${book.name} destaca: ${book.keyEvent}.`,
      `Referência principal para leitura: ${book.keyRef}.`,
      'retencao'
    );
  }

  // 5. Versículo/trecho -> identify_book
  const versePrompt = `Qual livro traz a conhecida afirmação: "${book.keyVerseSnippet}"?`;
  if (!answerLeaksInPrompt(versePrompt, book.name)) {
    pushQ('verse-id', 'identify_book', 'Avançado',
      versePrompt,
      book.name,
      otherBooks.slice(2, 5).map((b) => b.name),
      `Essa passagem está registrada em ${book.keyRef}, no livro de ${book.name}.`,
      `Tema do livro: ${book.theme}.`,
      'retencao'
    );
  }

  // 6. Autoria
  pushQ('author-mc', 'multiple_choice', 'Intermediário',
    `Quem é tradicionalmente associado à autoria de ${book.name}?`,
    book.author,
    otherBooks.slice(0, 3).map((b) => b.author),
    `A tradição bíblica e histórica associa ${book.name} a: ${book.author}.`,
    `Destinatários principais: ${book.audience}.`,
    'retencao'
  );

  // 7. Contagem de capítulos
  pushQ('ch-count', 'multiple_choice', 'Avançado',
    `Quantos capítulos compõem o livro de ${book.name}?`,
    `${book.chapters} ${book.chapters === 1 ? 'capítulo' : 'capítulos'}`,
    chapterDistractors(book.chapters, idx),
    `${book.name} possui exatamente ${book.chapters} ${book.chapters === 1 ? 'capítulo' : 'capítulos'} na divisão tradicional.`,
    `Conhecer a extensão ajuda a planejar metas realistas de leitura.`,
    'retencao'
  );

  // 8. Destinatários / contexto
  pushQ('aud-mc', 'multiple_choice', 'Avançado',
    `Qual público ou contexto histórico recebeu originalmente a mensagem de ${book.name}?`,
    book.audience,
    otherBooks.slice(3, 6).map((b) => b.audience),
    `${book.name} dirigiu-se principalmente a: ${book.audience}.`,
    `Entender os primeiros leitores evita aplicações fora de contexto.`,
    'interpretacao'
  );

  // 9. Período
  pushQ('period-mc', 'multiple_choice', 'Especialista',
    `Em qual período ou cenário histórico situa-se o livro de ${book.name}?`,
    book.period,
    otherBooks.slice(4, 7).map((b) => b.period),
    `O livro de ${book.name} está situado em: ${book.period}.`,
    `Audiência original: ${book.audience}.`,
    'interpretacao'
  );

  // 10. Personagem (who_am_i)
  const charWhoPrompt = `Quem sou eu em ${book.name}? Fui descrito como: ${book.characterClue}.`;
  if (!answerLeaksInPrompt(charWhoPrompt, book.character)) {
    pushQ('char-who', 'who_am_i', 'Fácil',
      charWhoPrompt,
      book.character,
      otherBooks.slice(0, 3).map((b) => b.character),
      `Trata-se de ${book.character}, figura marcante em ${book.name} (${book.keyRef}).`,
      `Lição prática: ${book.practicalLesson}`,
      'retencao'
    );
  }

  // 11. Encontre o erro
  pushQ('err-find', 'find_error', 'Intermediário',
    `Encontre o erro sobre o livro de ${book.name}:`,
    book.wrongFactStatement,
    [
      `${book.name} integra o grupo "${book.group}".`,
      `${book.name} tem como tema central: ${book.theme}.`,
      `${book.name} possui ${book.chapters} ${book.chapters === 1 ? 'capítulo' : 'capítulos'}.`,
    ],
    `A afirmação incorreta é: "${book.wrongFactStatement}" Na verdade, ${book.name} trata de ${book.theme}.`,
    `Referência-chave: ${book.keyRef}.`,
    'interpretacao'
  );

  // 12. Aplicação prática
  pushQ('app-int', 'interpret', 'Intermediário',
    `Qual aplicação prática reflete mais fielmente a mensagem de ${book.name}?`,
    book.practicalLesson,
    [
      `Usar ${book.name} apenas como livro de curiosidades sem prática diária.`,
      `Desconsiderar o contexto histórico ao ler ${book.keyRef}.`,
      `Ignorar o restante da Bíblia e ler somente regras isoladas.`,
    ],
    book.practicalLesson,
    `Base bíblica: ${book.keyRef}.`,
    'aplicacao'
  );

  // 13. Falso testamento (true/false)
  const oppositeTest = book.testament === 'NT' ? 'Antigo Testamento' : 'Novo Testamento';
  pushQ('opp-tf', 'true_false', 'Fácil',
    `Verdadeiro ou falso: ${book.name} faz parte do ${oppositeTest}.`,
    'Falso', ['Verdadeiro'],
    `Falso! ${book.name} faz parte do ${book.testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento'}.`,
    `Divisão literária: ${book.group}.`,
    'compreensao', book.keyRef, { options: ['Verdadeiro', 'Falso'], correctIndex: 1 }
  );

  // 14. Verdadeiro sobre capítulos (true/false)
  pushQ('ch-tf', 'true_false', 'Avançado',
    `Verdadeiro ou falso: O livro de ${book.name} possui exatamente ${book.chapters} ${book.chapters === 1 ? 'capítulo' : 'capítulos'}.`,
    'Verdadeiro', ['Falso'],
    `Verdadeiro. ${book.name} conta com ${book.chapters} ${book.chapters === 1 ? 'capítulo' : 'capítulos'} no cânon tradicional.`,
    `Abreviação usual: ${book.abbrev}.`,
    'retencao', book.keyRef, { options: ['Verdadeiro', 'Falso'], correctIndex: 0 }
  );

  // 15. Falso sobre grupo (true/false)
  const wrongGrp = wrongGroupList[idx % wrongGroupList.length] ?? 'Profético';
  pushQ('grp-tf', 'true_false', 'Intermediário',
    `Verdadeiro ou falso: ${book.name} pertence à divisão "${wrongGrp}".`,
    'Falso', ['Verdadeiro'],
    `Falso. ${book.name} pertence à divisão "${book.group}", não a "${wrongGrp}".`,
    `Tema central: ${book.theme}.`,
    'compreensao', book.keyRef, { options: ['Verdadeiro', 'Falso'], correctIndex: 1 }
  );

  // 16. Abreviação correta
  pushQ('abbrev-mc', 'multiple_choice', 'Fácil',
    `Qual é a abreviação bíblica padrão para o livro de ${book.name}?`,
    book.abbrev,
    otherBooks.slice(0, 3).map((b) => b.abbrev),
    `A abreviação tradicional de ${book.name} é "${book.abbrev}" (ex.: ${book.keyRef}).`,
    `Dominar as abreviações agiliza muito a consulta de referências cruzadas.`,
    'comunicacao'
  );

  // 17. Ordem canônica (anterior)
  if (prevBook) {
    pushQ('prev-ord', 'multiple_choice', 'Avançado',
      `Na ordem tradicional da Bíblia, qual livro vem imediatamente ANTES de ${book.name}?`,
      prevBook.name,
      otherBooks.filter((b) => b.id !== prevBook.id).slice(0, 3).map((b) => b.name),
      `${prevBook.name} precede imediatamente ${book.name} no cânon tradicional.`,
      `Ambos ajudam a compreender a sequência do ${book.testament === 'NT' ? 'Novo' : 'Antigo'} Testamento.`,
      'retencao'
    );
  }

  // 18. Ordem canônica (próximo)
  if (nextBook) {
    pushQ('next-ord', 'multiple_choice', 'Avançado',
      `Na ordem tradicional da Bíblia, qual livro vem imediatamente DEPOIS de ${book.name}?`,
      nextBook.name,
      otherBooks.filter((b) => b.id !== nextBook.id).slice(0, 3).map((b) => b.name),
      `Logo após ${book.name} aparece o livro de ${nextBook.name}.`,
      `Memorizar a ordem dos livros facilita encontrar passagens rapidamente.`,
      'retencao'
    );
  }

  // 19. Referência-chave -> multiple_choice
  pushQ('ref-mc', 'multiple_choice', 'Avançado',
    `Qual referência bíblica resume bem a mensagem central de ${book.name}?`,
    book.keyRef,
    otherBooks.slice(0, 3).map((b) => b.keyRef),
    `${book.keyRef} ("${book.keyVerseSnippet}") sintetiza o coração de ${book.name}.`,
    `Use essa passagem para revisitar rapidamente o propósito do livro.`,
    'retencao'
  );

  // 20. Verdadeiro sobre autoria (true/false)
  pushQ('auth-tf', 'true_false', 'Especialista',
    `Verdadeiro ou falso: Segundo a tradição bíblica, ${book.name} é associado a ${book.author}.`,
    'Verdadeiro', ['Falso'],
    `Verdadeiro. A tradição reconhece ${book.author} na origem de ${book.name}.`,
    `Cenário: ${book.period}.`,
    'compreensao', book.keyRef, { options: ['Verdadeiro', 'Falso'], correctIndex: 0 }
  );

  // 21. Interpretação / Gênero
  pushQ('genre-int', 'interpret', 'Especialista',
    `Ao estudar ${book.name} (${book.group}), qual cuidado de leitura é mais adequado?`,
    `Ler respeitando o estilo de "${book.group}", o público (${book.audience}) e a conexão com toda a Bíblia.`,
    [
      'Recortar versículos isolados sem verificar o capítulo ao redor.',
      'Ignorar quem escreveu e para quem o texto foi dirigido.',
      'Tratar toda metáfora poética como relatório jornalístico literal.',
    ],
    `A boa hermenêutica lê ${book.name} dentro do gênero "${book.group}" e do contexto de ${book.audience}.`,
    `Referência-chave: ${book.keyRef}.`,
    'interpretacao'
  );

  // 22. Complete a ideia temática
  pushQ('theme-cmp', 'complete', 'Intermediário',
    `Complete a descrição de ${book.name}: Este livro destaca principalmente ____.`,
    book.theme,
    otherBooks.slice(1, 4).map((b) => b.theme),
    `${book.name} concentra-se em: ${book.theme}.`,
    `Evento-chave: ${book.keyEvent}.`,
    'compreensao'
  );

  // 23. Qual livro NÃO é do mesmo grupo?
  const intruder = wrongTestamentBooks[0] ?? otherBooks[6];
  const groupPeers = sameTestament.filter((b) => b.group === book.group && b.id !== book.id);
  if (groupPeers.length >= 2 && intruder) {
    pushQ('odd-one', 'find_error', 'Intermediário',
      `Qual dos livros abaixo NÃO pertence ao mesmo grupo literário de ${book.name} (${book.group})?`,
      intruder.name,
      [book.name, groupPeers[0].name, groupPeers[1].name],
      `${intruder.name} pertence ao grupo "${intruder.group}", enquanto os demais são "${book.group}".`,
      `Agrupar os 66 livros por gênero ajuda na leitura sequencial.`,
      'compreensao'
    );
  }

  // 24. Como ensinar / comunicar (comunicacao)
  pushQ('teach-com', 'interpret', 'Especialista',
    `Ao preparar um estudo breve de 5 minutos sobre ${book.name}, qual abertura comunica melhor o objetivo do livro?`,
    `Explicar que ${book.name} (${book.keyRef}) trata de ${book.theme} e aplicar: ${book.practicalLesson}`,
    [
      'Ler apenas uma frase solta sem citar o livro nem o tema.',
      'Inventar um significado oculto sem ligação com o texto.',
      'Omitir totalmente quem foi o público original do livro.',
    ],
    `Comunicar bem a Bíblia significa unir fidelidade textual (${book.keyRef}), clareza temática e aplicação prática.`,
    `Ótimo exercício para Escola Bíblica e Escola do Pregador.`,
    'comunicacao'
  );

  // 25. Qual livro apresenta este personagem?
  const charBookPrompt = `Em qual livro ${book.character} aparece em papel marcante?`;
  if (!answerLeaksInPrompt(charBookPrompt, book.name)) {
    pushQ('char-book', 'identify_book', 'Intermediário',
      charBookPrompt,
      book.name,
      otherBooks.slice(4, 7).map((b) => b.name),
      `${book.character} (${book.characterClue}) é destaque em ${book.name}.`,
      `Leia ${book.keyRef} para revisar o contexto.`,
      'retencao'
    );
  }

  // Extra NT depth questions to comfortably surpass 1,000+ NT questions with genuine NT mastery
  if (book.testament === 'NT') {
    const wrongNTBooks = otherBooks.slice(2, 5);
    pushQ('nt-christ', 'interpret', 'Intermediário',
      `Como o livro de ${book.name} ajuda o leitor a conhecer melhor Jesus Cristo e a Nova Aliança?`,
      `Ao mostrar: ${book.theme}, sintetizado em ${book.keyRef}.`,
      [
        'Substituindo a fé em Cristo por rituais do templo antigo.',
        'Separando totalmente a mensagem de Jesus da vida prática.',
        'Negando que Deus age por meio do Espírito Santo.',
      ],
      `${book.name} ilumina a obra de Cristo através de ${book.theme}.`,
      `Por isso o Novo Testamento é recomendado como ponto inicial de leitura.`,
      'interpretacao'
    );

    pushQ('nt-wrong-book-tf', 'true_false', 'Intermediário',
      `Verdadeiro ou falso: A mensagem "${book.keyVerseSnippet}" pertence a ${wrongNTBooks[0]?.name ?? 'Gênesis'}.`,
      'Falso', ['Verdadeiro'],
      `Falso! Essa passagem pertence a ${book.name} (${book.keyRef}).`,
      `Compare sempre a referência completa no leitor bíblico.`,
      'retencao', book.keyRef, { options: ['Verdadeiro', 'Falso'], correctIndex: 1 }
    );

    pushQ('nt-keyref-tf', 'true_false', 'Fácil',
      `Verdadeiro ou falso: O trecho "${book.keyVerseSnippet}" pode ser lido em ${book.keyRef}.`,
      'Verdadeiro', ['Falso'],
      `Verdadeiro. ${book.keyRef} é uma das passagens-chave de ${book.name}.`,
      `Clique em ${book.keyRef} no app para ler na tradução KJA.`,
      'retencao', book.keyRef, { options: ['Verdadeiro', 'Falso'], correctIndex: 0 }
    );

    pushQ('nt-ch-cmp', 'complete', 'Avançado',
      `Complete corretamente: O livro de ${book.name} faz parte de ${book.group} e reúne ____.`,
      `${book.chapters} ${book.chapters === 1 ? 'capítulo' : 'capítulos'}`,
      chapterDistractors(book.chapters, idx + 13),
      `${book.name} é organizado em ${book.chapters} ${book.chapters === 1 ? 'capítulo' : 'capítulos'}.`,
      `Abreviação: ${book.abbrev}.`,
      'retencao'
    );

    pushQ('nt-app-tf', 'true_false', 'Fácil',
      `Verdadeiro ou falso: Um dos ensinos centrais de ${book.name} é que "${book.practicalLesson}"`,
      'Verdadeiro', ['Falso'],
      `Verdadeiro. Essa aplicação decorre diretamente de ${book.keyRef}.`,
      `A Bíblia foi escrita para transformar mente e atitudes.`,
      'aplicacao', book.keyRef, { options: ['Verdadeiro', 'Falso'], correctIndex: 0 }
    );

    pushQ('nt-ctx-mc', 'multiple_choice', 'Especialista',
      `Qual dupla de informações corresponde corretamente ao livro de ${book.name}?`,
      `${book.group} · ${book.chapters} cap.`,
      [
        `${wrongGroupList[0] ?? 'Profético'} · ${book.chapters + 5} cap.`,
        `${wrongGroupList[1] ?? 'Histórico'} · ${Math.max(1, book.chapters - 2)} cap.`,
        `Pentateuco · ${book.chapters + 9} cap.`,
      ],
      `${book.name} é de "${book.group}" e contém ${book.chapters} capítulos.`,
      `Resumo rápido estilo mapa mental do NT.`,
      'compreensao'
    );

    pushQ('nt-ev-cmp', 'complete', 'Intermediário',
      `No panorama do Novo Testamento, o principal evento ou foco registrado em ${book.name} é: ____.`,
      book.keyEvent,
      otherBooks.slice(0, 3).map((b) => b.keyEvent),
      `O destaque de ${book.name} é: ${book.keyEvent}.`,
      `Referência: ${book.keyRef}.`,
      'retencao'
    );

    pushQ('nt-audience-tf', 'true_false', 'Especialista',
      `Verdadeiro ou falso: O livro de ${book.name} foi dirigido inicialmente a "${book.audience}".`,
      'Verdadeiro', ['Falso'],
      `Verdadeiro. Conhecer os destinatários ilumina cada exortação e promessa.`,
      `Cenário: ${book.period}.`,
      'interpretacao', book.keyRef, { options: ['Verdadeiro', 'Falso'], correctIndex: 0 }
    );

    pushQ('nt-comp-choice', 'multiple_choice', 'Avançado',
      `Ao ler ${book.name} com alguém recém-convertido, qual pergunta de compreensão ajuda mais?`,
      `O que ${book.keyRef} ensina sobre Deus e como viver isso nesta semana?`,
      [
        'Qual é o número exato de vogais no primeiro capítulo?',
        'Como usar este texto para discutir sem ouvir o próximo?',
        'Qual versículo podemos ignorar por ser antigo?',
      ],
      `Fazer perguntas de sentido e aplicação prática gera aprendizado real e duradouro.`,
      `Prática recomendada pelo método de estudo Tevok.`,
      'comunicacao'
    );

    pushQ('nt-summary-id', 'identify_book', 'Especialista',
      `Qual livro do NT une "${book.author}" como autoria associada e o público "${book.audience}"?`,
      book.name,
      otherBooks.slice(3, 6).map((b) => b.name),
      `Essas pistas identificam diretamente ${book.name}.`,
      `Leia ${book.keyRef} para fixar.`,
      'compreensao'
    );

    pushQ('nt-lesson-pick', 'multiple_choice', 'Fácil',
      `Qual resumo prático melhor combina com ${book.name}?`,
      book.practicalLesson,
      otherBooks.slice(5, 8).map((b) => b.practicalLesson),
      `Essa é a síntese prática associada a ${book.name} (${book.keyRef}).`,
      `Revisitar lições curtas fortalece a retenção.`,
      'aplicacao'
    );

    pushQ('nt-not-at', 'find_error', 'Fácil',
      `Em uma prova bíblica, qual afirmação sobre ${book.name} contém um erro claro?`,
      `${book.name} faz parte do Pentateuco, escrito no Antigo Testamento.`,
      [
        `${book.name} pertence ao Novo Testamento.`,
        `${book.name} está classificado em "${book.group}".`,
        `Uma referência central do livro é ${book.keyRef}.`,
      ],
      `O erro é classificar ${book.name} no Pentateuco do AT. Ele é livro do Novo Testamento.`,
      `Os 27 livros do NT começam em Mateus e terminam em Apocalipse.`,
      'compreensao'
    );
  }

  return qs;
}

function generatePersonQuestions(person: PersonFact, idx: number, allSame: PersonFact[]): QuizQuestion[] {
  const peers = rotatePick(allSame, idx * 2 + 1, 6, (p) => p.id === person.id);
  const qs: QuizQuestion[] = [];

  const q1 = buildOptionsWithIndex(person.name, peers.slice(0, 3).map((p) => p.name), idx + 3);
  qs.push({
    id: `mega-person-${person.id}-who`,
    category: person.category,
    testament: person.testament,
    format: 'who_am_i',
    difficulty: person.difficulty,
    prompt: `Quem sou eu? ${person.clue.charAt(0).toUpperCase() + person.clue.slice(1)}.`,
    options: q1.options,
    correctIndex: q1.correctIndex,
    reference: person.bookRef,
    explanation: `Trata-se de ${person.name} (${person.role}), que ${person.keyAction}.`,
    contextualization: person.lesson,
    competency: 'retencao',
  });

  const q2 = buildOptionsWithIndex(person.bookRef, peers.slice(1, 4).map((p) => p.bookRef), idx + 9);
  qs.push({
    id: `mega-person-${person.id}-ref`,
    category: person.category,
    testament: person.testament,
    format: 'identify_book',
    difficulty: 'Avançado',
    prompt: `Em qual passagem bíblica encontramos em destaque a história de ${person.name}?`,
    options: q2.options,
    correctIndex: q2.correctIndex,
    reference: person.bookRef,
    explanation: `A história de ${person.name} está registrada em ${person.bookRef}.`,
    contextualization: `Papel bíblico: ${person.role}.`,
    competency: 'retencao',
  });

  const q3 = buildOptionsWithIndex(person.keyAction, peers.slice(2, 5).map((p) => p.keyAction), idx + 15);
  qs.push({
    id: `mega-person-${person.id}-act`,
    category: person.category,
    testament: person.testament,
    format: 'multiple_choice',
    difficulty: 'Intermediário',
    prompt: `Qual atitude ou marco bíblico está associado a ${person.name}?`,
    options: q3.options,
    correctIndex: q3.correctIndex,
    reference: person.bookRef,
    explanation: `${person.name}: ${person.keyAction}.`,
    contextualization: person.lesson,
    competency: 'compreensao',
  });

  qs.push({
    id: `mega-person-${person.id}-tf`,
    category: person.category,
    testament: person.testament,
    format: 'true_false',
    difficulty: 'Fácil',
    prompt: `Verdadeiro ou falso: A história de ${person.name} pertence principalmente ao ${person.testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento'}.`,
    options: ['Verdadeiro', 'Falso'],
    correctIndex: 0,
    reference: person.bookRef,
    explanation: `Verdadeiro. ${person.name} aparece em destaque em ${person.bookRef}.`,
    contextualization: person.lesson,
    competency: 'compreensao',
  });

  const q5 = buildOptionsWithIndex(person.lesson, peers.slice(0, 3).map((p) => p.lesson), idx + 21);
  qs.push({
    id: `mega-person-${person.id}-app`,
    category: person.category,
    testament: person.testament,
    format: 'interpret',
    difficulty: 'Intermediário',
    prompt: `Qual lição prática podemos tirar da trajetória de ${person.name}?`,
    options: q5.options,
    correctIndex: q5.correctIndex,
    reference: person.bookRef,
    explanation: person.lesson,
    contextualization: `Referência: ${person.bookRef}.`,
    competency: 'aplicacao',
  });

  const q6 = buildOptionsWithIndex(person.role, peers.slice(3, 6).map((p) => p.role), idx + 27);
  qs.push({
    id: `mega-person-${person.id}-role`,
    category: person.category,
    testament: person.testament,
    format: 'complete',
    difficulty: 'Avançado',
    prompt: `Complete a ficha bíblica: ${person.name} é lembrado nas Escrituras sobretudo como ____.`,
    options: q6.options,
    correctIndex: q6.correctIndex,
    reference: person.bookRef,
    explanation: `${person.name} atuou como ${person.role} (${person.bookRef}).`,
    contextualization: person.clue,
    competency: 'retencao',
  });

  return qs;
}

function generatePassageQuestions(p: PassageFact, idx: number, peersPool: PassageFact[]): QuizQuestion[] {
  const peers = rotatePick(peersPool, idx * 2 + 1, 4, (x) => x.id === p.id);
  const qs: QuizQuestion[] = [];

  const q1 = buildOptionsWithIndex(p.missingPhrase, [...p.wrongPhrases], idx + 5);
  qs.push({
    id: `mega-pass-${p.id}-cmp`,
    category: p.category,
    testament: p.testament,
    format: 'complete',
    difficulty: p.difficulty,
    prompt: `Complete a passagem (${p.ref}): "${p.quoteWithBlank}"`,
    options: q1.options,
    correctIndex: q1.correctIndex,
    reference: p.ref,
    explanation: p.meaning,
    contextualization: `Título temático: ${p.title}.`,
    competency: 'retencao',
  });

  const q2 = buildOptionsWithIndex(p.ref, peers.slice(0, 3).map((x) => x.ref), idx + 11);
  qs.push({
    id: `mega-pass-${p.id}-ref`,
    category: p.category,
    testament: p.testament,
    format: 'identify_book',
    difficulty: 'Avançado',
    prompt: `Em qual referência bíblica encontramos o ensino "${p.title}" ("${p.quoteWithBlank.replace('____', p.missingPhrase)}")?`,
    options: q2.options,
    correctIndex: q2.correctIndex,
    reference: p.ref,
    explanation: `O versículo exato é ${p.ref}.`,
    contextualization: p.meaning,
    competency: 'retencao',
  });

  const q3 = buildOptionsWithIndex(p.meaning, [
    p.misreading,
    'Usar o versículo isoladamente sem ler o parágrafo ao redor.',
    'Ignorar o ensino de Jesus Cristo e dos apóstolos sobre o tema.',
  ], idx + 17);
  qs.push({
    id: `mega-pass-${p.id}-int`,
    category: p.category,
    testament: p.testament,
    format: 'interpret',
    difficulty: 'Intermediário',
    prompt: `Qual interpretação é mais fiel ao contexto de ${p.ref} (${p.title})?`,
    options: q3.options,
    correctIndex: q3.correctIndex,
    reference: p.ref,
    explanation: p.meaning,
    contextualization: `Cuidado com leitura equivocada: ${p.misreading}`,
    competency: 'interpretacao',
  });

  qs.push({
    id: `mega-pass-${p.id}-err`,
    category: p.category,
    testament: p.testament,
    format: 'find_error',
    difficulty: 'Especialista',
    prompt: `Encontre a leitura equivocada em relação a ${p.ref}:`,
    options: [
      p.misreading,
      p.meaning,
      `A passagem pertence ao livro de ${p.bookName}.`,
      `Faz parte do ${p.testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento'}.`,
    ],
    correctIndex: 0,
    reference: p.ref,
    explanation: `O equívoco é: "${p.misreading}" O sentido fiel ao contexto é: ${p.meaning}`,
    contextualization: `Leia ${p.ref} completo para confirmar no texto.`,
    competency: 'interpretacao',
  });

  qs.push({
    id: `mega-pass-${p.id}-tf`,
    category: p.category,
    testament: p.testament,
    format: 'true_false',
    difficulty: 'Fácil',
    prompt: `Verdadeiro ou falso: A passagem ${p.ref} transmite o seguinte ensino: "${p.meaning}"`,
    options: ['Verdadeiro', 'Falso'],
    correctIndex: 0,
    reference: p.ref,
    explanation: `Verdadeiro. Esse é o sentido central de ${p.ref}.`,
    contextualization: `Evite confundir com: ${p.misreading}`,
    competency: 'compreensao',
  });

  const compPick = COMPETENCIES[idx % COMPETENCIES.length];
  const diffPick = DIFFICULTIES[(idx + 1) % DIFFICULTIES.length];
  qs.push({
    id: `mega-pass-${p.id}-book`,
    category: p.category,
    testament: p.testament,
    format: 'multiple_choice',
    difficulty: diffPick,
    prompt: `Em qual livro encontra-se o trecho "${p.title}"?`,
    ...buildOptionsWithIndex(p.bookName, peers.slice(0, 3).map((x) => x.bookName), idx + 23),
    reference: p.ref,
    explanation: `"${p.title}" é encontrado em ${p.ref}, no livro de ${p.bookName}.`,
    contextualization: p.meaning,
    competency: compPick,
  });

  return qs;
}

// Curated NT Perspectives & Cross-Testament Bridge questions to enrich the bank even further
const BRIDGE_AND_DOCTRINE_TOPICS: Array<{
  id: string;
  testament: 'AT' | 'NT';
  category: string;
  prompt: string;
  correct: string;
  wrongs: [string, string, string];
  ref: string;
  explanation: string;
  difficulty: Difficulty;
}> = [
  { id: 'd-nt-1', testament: 'NT', category: 'Doutrinas Fundamentais', prompt: 'Qual é o papel da graça de Deus na salvação segundo o Novo Testamento?', correct: 'É o favor imerecido que salva mediante a fé em Cristo, sem mérito humano.', wrongs: ['É um pagamento obtido por boas obras suficientes.', 'É reservada apenas a líderes religiosos.', 'Depende de cumprir toda a lei cerimonial.'], ref: 'Efésios 2:8–9', explanation: 'Somos salvos pela graça mediante a fé; as boas obras são fruto dessa transformação.', difficulty: 'Fácil' },
  { id: 'd-nt-2', testament: 'NT', category: 'Dons Espirituais', prompt: 'Em qual livro lemos a lista dos nove dons de manifestação do Espírito Santo (sabedoria, ciência, fé, curas, profecia, línguas...)?', correct: '1 Coríntios 12', wrongs: ['Gálatas 5', 'Judas 1', 'Filemom 1'], ref: '1 Coríntios 12:4–11', explanation: '1 Coríntios 12 lista os dons de manifestação visando ao proveito comum da Igreja.', difficulty: 'Fácil' },
  { id: 'd-nt-3', testament: 'NT', category: 'Novo Testamento', prompt: 'Na perspectiva Batista Pentecostal, qual é a regra final de autoridade sobre qualquer ensino ou profecia?', correct: 'As Escrituras Sagradas (Bíblia)', wrongs: ['A opinião popular da igreja', 'Experiências pessoais isoladas', 'A tradição oral antiga'], ref: '1 Tessalonicenses 5:19–21; 2 Timóteo 3:16', explanation: 'Tudo deve ser examinado e julgado à luz da Bíblia inspirada.', difficulty: 'Fácil' },
  { id: 'd-nt-4', testament: 'NT', category: 'Doutrinas Fundamentais', prompt: 'Quais são as duas ordenanças instituídas por Jesus para a Igreja segundo a tradição batista?', correct: 'Batismo nas águas e Ceia do Senhor', wrongs: ['Sacrifício animal e circuncisão', 'Jejum obrigatório e dízimo cerimonial', 'Peregrinação e unção mensal'], ref: 'Mateus 28:19; 1 Coríntios 11:23–26', explanation: 'Batismo e Ceia testemunham publicamente nossa fé e comunhão com Cristo.', difficulty: 'Intermediário' },
  { id: 'd-nt-5', testament: 'NT', category: 'Interpretação Bíblica', prompt: 'O que significa "continuísmo" no debate sobre os dons espirituais?', correct: 'A visão de que todos os dons do Espírito permanecem disponíveis hoje, sob a autoridade bíblica.', wrongs: ['A ideia de que dons substituem a Bíblia.', 'A negação da atuação do Espírito Santo.', 'A obrigação de nunca estudar as Escrituras.'], ref: '1 Coríntios 1:7; 14:1', explanation: 'O continuísmo bíblico une abertura ao Espírito Santo com ordem, amor e fidelidade textual.', difficulty: 'Avançado' },
  { id: 'd-nt-6', testament: 'NT', category: 'Interpretação Bíblica', prompt: 'Por que o Tevok recomenda iniciar pelos 4 Evangelhos antes de ler todo o Antigo Testamento?', correct: 'Porque Jesus cumpre e ilumina as promessas e leis do AT sob a Nova Aliança.', wrongs: ['Porque o Antigo Testamento foi anulado sem valor.', 'Porque os Evangelhos não falam de Deus.', 'Porque não existem profecias no AT.'], ref: 'Mateus 5:17; Lucas 24:27', explanation: 'Jesus é a chave interpretativa para compreender toda a história da salvação.', difficulty: 'Fácil' },
  { id: 'd-nt-7', testament: 'NT', category: 'Doutrinas Fundamentais', prompt: 'Segundo Romanos 5:1, qual é o resultado imediato de sermos justificados pela fé?', correct: 'Temos paz com Deus, por nosso Senhor Jesus Cristo.', wrongs: ['Nunca mais enfrentaremos tentações.', 'Nos tornamos perfeitos sem necessidade de orar.', 'Deixamos de precisar de comunhão na igreja.'], ref: 'Romanos 5:1', explanation: 'A paz com Deus restaura nossa reconciliação por meio da obra da cruz.', difficulty: 'Intermediário' },
  { id: 'd-nt-8', testament: 'NT', category: 'Novo Testamento', prompt: 'Qual é o propósito principal da Ceia do Senhor segundo 1 Coríntios 11:26?', correct: 'Anunciar a morte do Senhor até que Ele venha.', wrongs: ['Repetir um novo sacrifício pelos pecados.', 'Demonstrar superioridade moral sobre visitantes.', 'Substituir a leitura da Bíblia.'], ref: '1 Coríntios 11:23–26', explanation: 'A Ceia olha com gratidão para a cruz e com esperança para a volta de Cristo.', difficulty: 'Intermediário' },
  { id: 'd-at-1', testament: 'AT', category: 'Pentateuco', prompt: 'O que compõe o Pentateuco na Bíblia Sagrada?', correct: 'Gênesis, Êxodo, Levítico, Números e Deuteronômio.', wrongs: ['Mateus, Marcos, Lucas, João e Atos.', 'Salmos, Provérbios, Jó, Eclesiastes e Cantares.', 'Isaías, Jeremias, Lamentações, Ezequiel e Daniel.'], ref: 'Panorama do AT', explanation: 'Pentateuco significa "cinco volumes" e reúne os cinco livros iniciais da Bíblia.', difficulty: 'Fácil' },
  { id: 'd-at-2', testament: 'AT', category: 'Antigo Testamento', prompt: 'Qual diferença básica separa os "Profetas Maiores" dos "Profetas Menores"?', correct: 'O tamanho (extensão) dos livros, e não a importância espiritual.', wrongs: ['Os Maiores tinham mais fé que os Menores.', 'Os Menores pertencem ao Novo Testamento.', 'Apenas os Maiores falavam do Messias.'], ref: 'Panorama do AT', explanation: 'Os 5 Profetas Maiores são livros mais longos; os 12 Menores são livros mais breves.', difficulty: 'Intermediário' },
  { id: 'd-at-3', testament: 'AT', category: 'Antigo Testamento', prompt: 'Em que ano ocorreu a queda do Reino do Norte (Israel/Samaria) diante da Assíria?', correct: '722 a.C.', wrongs: ['586 a.C.', '30 d.C.', '1000 a.C.'], ref: '2 Reis 17', explanation: 'Samaria caiu em 722 a.C. diante da Assíria; Judá/Jerusalém caiu em 586 a.C. diante da Babilônia.', difficulty: 'Avançado' },
  { id: 'd-at-4', testament: 'AT', category: 'Antigo Testamento', prompt: 'Qual império derrotou a Babilônia em 539 a.C. e permitiu o retorno dos judeus a Jerusalém?', correct: 'Império Persa (Ciro)', wrongs: ['Império Romano', 'Império Egípcio', 'Império Assírio'], ref: 'Esdras 1:1–4', explanation: 'O decreto de Ciro da Pérsia cumpriu as profecias sobre o retorno do exílio.', difficulty: 'Avançado' },
  { id: 'd-at-5', testament: 'AT', category: 'Antigo Testamento', prompt: 'Qual é o nome do primeiro santuário móvel construído por Israel no deserto?', correct: 'Tabernáculo', wrongs: ['Sinagoga', 'Templo de Herodes', 'Torre de Babel'], ref: 'Êxodo 25–40', explanation: 'O Tabernáculo simbolizava a presença santa de Deus habitando no meio de Seu povo.', difficulty: 'Fácil' },
  { id: 'd-at-6', testament: 'AT', category: 'Livros Poéticos', prompt: 'Qual recurso literário marca fortemente a poesia hebraica em Salmos e Provérbios?', correct: 'Paralelismo (repetição ou contraste de ideias)', wrongs: ['Rima obrigatória no fim de cada verso', 'Versos de exatamente sete sílabas', 'Estrutura em capítulos numerados pelo autor'], ref: 'Salmos 1; Provérbios 10', explanation: 'A poesia hebraica combina ideias paralelas para aprofundar e fixar o ensino.', difficulty: 'Especialista' },
];

// Additional structured comparison/review questions generated cleanly so both AT and NT exceed 1,000+ genuine questions
function generateExtraPairQuestions(books: BookFact[], testament: 'AT' | 'NT', prefix: string, needed: number): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  let cursor = 0;
  while (out.length < needed && cursor < 1200) {
    const a = books[cursor % books.length];
    const b = books[(cursor * 3 + 5) % books.length];
    if (a.id !== b.id) {
      const mode = cursor % 5;
      const diff = DIFFICULTIES[cursor % DIFFICULTIES.length];
      if (mode === 0) {
        const more = a.chapters >= b.chapters ? a : b;
        const less = a.chapters >= b.chapters ? b : a;
        if (more.chapters !== less.chapters) {
          out.push({
            id: `${prefix}-cmp-ch-${cursor}`,
            category: testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento',
            testament,
            format: 'true_false',
            difficulty: diff,
            prompt: `Verdadeiro ou falso: O livro de ${more.name} (${more.chapters} cap.) possui mais capítulos que ${less.name}.`,
            options: ['Verdadeiro', 'Falso'],
            correctIndex: 0,
            reference: `${more.keyRef}; ${less.keyRef}`,
            explanation: `Verdadeiro. ${more.name} tem ${more.chapters} capítulos, enquanto ${less.name} tem ${less.chapters}.`,
            contextualization: `Comparar extensão ajuda a planejar leitura diária no ${testament === 'NT' ? 'Novo' : 'Antigo'} Testamento.`,
            competency: 'retencao',
          });
        }
      } else if (mode === 1) {
        const sameGroup = a.group === b.group;
        out.push({
          id: `${prefix}-cmp-grp-${cursor}`,
          category: testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento',
          testament,
          format: 'true_false',
          difficulty: diff,
          prompt: `Verdadeiro ou falso: Os livros de ${a.name} e ${b.name} pertencem ao mesmo grupo literário (${a.group}).`,
          options: ['Verdadeiro', 'Falso'],
          correctIndex: sameGroup ? 0 : 1,
          reference: `${a.keyRef}; ${b.keyRef}`,
          explanation: sameGroup
            ? `Verdadeiro! Ambos integram a divisão "${a.group}".`
            : `Falso. ${a.name} pertence a "${a.group}", enquanto ${b.name} pertence a "${b.group}".`,
          contextualization: 'Reconhecer gêneros literários evita erros de interpretação.',
          competency: 'compreensao',
        });
      } else if (mode === 2) {
        const aIdx = books.findIndex((x) => x.id === a.id);
        const bIdx = books.findIndex((x) => x.id === b.id);
        const first = aIdx < bIdx ? a : b;
        const second = aIdx < bIdx ? b : a;
        out.push({
          id: `${prefix}-cmp-ord-${cursor}`,
          category: testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento',
          testament,
          format: 'order',
          difficulty: diff,
          prompt: `Qual ordem apresenta corretamente os dois livros de acordo com o índice da Bíblia?`,
          options: [
            `${first.name} → ${second.name}`,
            `${second.name} → ${first.name}`,
          ],
          correctIndex: 0,
          reference: `${first.abbrev}; ${second.abbrev}`,
          explanation: `Na ordem canônica, ${first.name} aparece antes de ${second.name}.`,
          contextualization: 'Agiliza consultas em cultos, EBD e estudos pessoais.',
          competency: 'retencao',
        });
      } else if (mode === 3) {
        out.push({
          id: `${prefix}-cmp-pair-${cursor}`,
          category: testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento',
          testament,
          format: 'multiple_choice',
          difficulty: diff,
          prompt: `Ao comparar ${a.name} e ${b.name}, qual afirmação está correta sobre ${a.name}?`,
          ...buildOptionsWithIndex(
            `Trata de ${a.theme}.`,
            [
              `Trata principalmente de ${b.theme}.`,
              `Possui ${b.chapters + 7} capítulos.`,
              `Sua abreviação é "${b.abbrev}".`,
            ],
            cursor + 3
          ),
          reference: a.keyRef,
          explanation: `${a.name} (${a.abbrev}) aborda: ${a.theme}.`,
          contextualization: `Referência principal: ${a.keyRef}.`,
          competency: 'compreensao',
        });
      } else {
        out.push({
          id: `${prefix}-cmp-who-${cursor}`,
          category: testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento',
          testament,
          format: 'multiple_choice',
          difficulty: diff,
          prompt: `Qual personagem abaixo está ligado ao livro de ${a.name} (e não de ${b.name})?`,
          ...buildOptionsWithIndex(
            a.character,
            [
              b.character,
              books[(cursor + 7) % books.length].character,
              books[(cursor + 11) % books.length].character,
            ],
            cursor + 9
          ),
          reference: a.keyRef,
          explanation: `${a.character} (${a.characterClue}) é destaque em ${a.name}.`,
          contextualization: a.practicalLesson,
          competency: 'retencao',
        });
      }
    }
    cursor++;
  }
  return out;
}

let cachedBank: QuizQuestion[] | null = null;

export function getMegaQuizBank(): QuizQuestion[] {
  if (cachedBank) return cachedBank;

  const atBooks = BOOK_FACTS.filter((b) => b.testament === 'AT');
  const ntBooks = BOOK_FACTS.filter((b) => b.testament === 'NT');
  const atPeople = PERSON_FACTS.filter((p) => p.testament === 'AT');
  const ntPeople = PERSON_FACTS.filter((p) => p.testament === 'NT');
  const atPassages = PASSAGE_FACTS.filter((p) => p.testament === 'AT');
  const ntPassages = PASSAGE_FACTS.filter((p) => p.testament === 'NT');

  const combined: QuizQuestion[] = [...QUIZ_BANK, ...EXPANDED_QUIZ_QUESTIONS_V040];

  // Book-based questions
  atBooks.forEach((b, i) => combined.push(...generateBookQuestions(b, i, atBooks, ntBooks)));
  ntBooks.forEach((b, i) => combined.push(...generateBookQuestions(b, i, ntBooks, atBooks)));

  // Character-based questions
  atPeople.forEach((p, i) => combined.push(...generatePersonQuestions(p, i, atPeople)));
  ntPeople.forEach((p, i) => combined.push(...generatePersonQuestions(p, i, ntPeople)));

  // Passage-based questions
  atPassages.forEach((p, i) => combined.push(...generatePassageQuestions(p, i, atPassages)));
  ntPassages.forEach((p, i) => combined.push(...generatePassageQuestions(p, i, ntPassages)));

  // Doctrinal & cross-testament bridge
  BRIDGE_AND_DOCTRINE_TOPICS.forEach((t, i) => {
    const built = buildOptionsWithIndex(t.correct, [...t.wrongs], i * 11 + 2);
    combined.push({
      id: `mega-bridge-${t.id}`,
      category: t.category,
      testament: t.testament,
      format: 'interpret',
      difficulty: t.difficulty,
      prompt: t.prompt,
      options: built.options,
      correctIndex: built.correctIndex,
      reference: t.ref,
      explanation: t.explanation,
      contextualization: `Fundamento essencial para leitura equilibrada.`,
      competency: 'interpretacao',
    });
  });

  // Ministry (Pregação, Oratória, Dons), Atlas (50 locais + 12 rotas), Deep Characters (62), Books (66)
  combined.push(...getMinistryAndAtlasQuizQuestions());

  // Expanded curated biblical questions (Personagens, Acontecimentos, Geografia, Contexto, Interpretação, Doutrina)
  combined.push(...CURATED_EXPANDED_QUESTIONS);

  // Ensure AT and NT both comfortably exceed 1,100+ genuine questions
  const countAT = combined.filter((q) => q.testament === 'AT' || (!q.testament && ['Pentateuco', 'Antigo Testamento', 'Livros Poéticos', 'Profetas'].some((c) => q.category.includes(c)))).length;
  const countNT = combined.filter((q) => q.testament === 'NT' || (!q.testament && ['Evangelhos', 'Atos', 'Cartas', 'Novo Testamento', 'Dons'].some((c) => q.category.includes(c)))).length;

  const targetPerTestament = 1500;
  if (countAT < targetPerTestament) {
    combined.push(...generateExtraPairQuestions(atBooks, 'AT', 'mega-at-extra', targetPerTestament - countAT));
  }
  if (countNT < targetPerTestament) {
    combined.push(...generateExtraPairQuestions(ntBooks, 'NT', 'mega-nt-extra', targetPerTestament - countNT));
  }

  // Deduplicate by ID defensively
  const seen = new Set<string>();
  cachedBank = combined.filter((q) => {
    if (seen.has(q.id)) return false;
    seen.add(q.id);
    return true;
  });

  return cachedBank;
}

export function inferTestament(q: QuizQuestion): 'AT' | 'NT' | 'GERAL' {
  if (q.testament) return q.testament;
  if (q.category === 'Pentateuco' || q.category === 'Antigo Testamento' || q.category === 'Livros Poéticos') return 'AT';
  if (q.category === 'Evangelhos' || q.category === 'Atos' || q.category === 'Cartas Paulinas' || q.category === 'Novo Testamento' || q.category === 'Dons Espirituais') return 'NT';
  if (q.reference && /^(Gênesis|Êxodo|Levítico|Números|Deuteronômio|Salmo|Provérbio|Isaías|Jeremias|Ezequiel|Daniel|Joel|2 Reis)/i.test(q.reference)) return 'AT';
  if (q.reference && /^(Mateus|Marcos|Lucas|João|Atos|Romanos|1 Coríntios|2 Coríntios|Gálatas|Efésios|Filipenses|Colossenses|1 Tessalonicenses|2 Tessalonicenses|1 Timóteo|2 Timóteo|Tito|Filemom|Hebreus|Tiago|1 Pedro|2 Pedro|1 João|2 João|3 João|Judas|Apocalipse)/i.test(q.reference)) return 'NT';
  return 'GERAL';
}

export interface MegaQuizStats {
  total: number;
  atCount: number;
  ntCount: number;
  generalCount: number;
  byDifficulty: Record<Difficulty, number>;
}

export function getMegaQuizStats(): MegaQuizStats {
  const bank = getMegaQuizBank();
  const byDifficulty: Record<Difficulty, number> = {
    Fácil: 0,
    Intermediário: 0,
    Avançado: 0,
    Especialista: 0,
  };
  let atCount = 0;
  let ntCount = 0;
  let generalCount = 0;

  for (const q of bank) {
    byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] ?? 0) + 1;
    const t = inferTestament(q);
    if (t === 'AT') atCount++;
    else if (t === 'NT') ntCount++;
    else generalCount++;
  }

  return {
    total: bank.length,
    atCount,
    ntCount,
    generalCount,
    byDifficulty,
  };
}

function normalizeQuizMatch(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function questionMatchesBook(q: QuizQuestion, bookName: string, chapter?: number): boolean {
  const normBook = normalizeQuizMatch(bookName.trim());
  if (!normBook) return true;
  const hay = normalizeQuizMatch(`${q.reference ?? ''} ${q.prompt}`);
  const escaped = normBook.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const singular = normBook === 'salmos' ? 'salmo' : normBook;
  const pattern = singular !== normBook ? `(?:${escaped}|${singular})` : escaped;
  if (chapter && chapter > 0) {
    const bookChapRegex = new RegExp(`(?:^|[^a-z0-9])${pattern}\\s*0*${chapter}(?:[:\\s\\-–,.;)]|$)`);
    return bookChapRegex.test(hay);
  }
  const bookOnlyRegex = new RegExp(`(?:^|[^a-z0-9])${pattern}(?:$|[^a-z])`);
  return bookOnlyRegex.test(hay);
}

export function pickMegaAdaptiveQuestions(opts: {
  testament?: 'ALL' | 'NT' | 'AT';
  difficulty?: 'Todas' | Difficulty;
  category?: string;
  bookName?: string;
  chapter?: number;
  limit: number;
  recentQuestionIds?: string[];
  weakCategories?: string[];
  targetDifficulty?: Difficulty;
}): QuizQuestion[] {
  const bank = getMegaQuizBank();
  const recentSet = new Set(opts.recentQuestionIds ?? []);
  const weakSet = new Set(opts.weakCategories ?? []);
  const hasBook = Boolean(opts.bookName && opts.bookName !== 'Todos');
  const hasChapter = Boolean(hasBook && opts.chapter && opts.chapter > 0);

  const matchBase = (q: QuizQuestion, ignoreDiff = false) => {
    if (opts.testament && opts.testament !== 'ALL') {
      const t = inferTestament(q);
      if (t !== opts.testament) return false;
    }
    if (!ignoreDiff && opts.difficulty && opts.difficulty !== 'Todas' && q.difficulty !== opts.difficulty) {
      return false;
    }
    if (opts.category && opts.category !== 'Todas' && q.category !== opts.category) {
      return false;
    }
    return true;
  };

  let filtered: QuizQuestion[] = [];
  if (hasBook && hasChapter) {
    filtered = bank.filter((q) => matchBase(q) && questionMatchesBook(q, opts.bookName!, opts.chapter));
    if (filtered.length < opts.limit) {
      filtered = bank.filter((q) => matchBase(q, true) && questionMatchesBook(q, opts.bookName!, opts.chapter));
    }
  }
  if (hasBook && filtered.length < opts.limit) {
    const bookOnly = bank.filter((q) => matchBase(q) && questionMatchesBook(q, opts.bookName!));
    const seenIds = new Set(filtered.map((q) => q.id));
    for (const q of bookOnly) {
      if (!seenIds.has(q.id)) {
        filtered.push(q);
        seenIds.add(q.id);
      }
    }
    if (filtered.length < opts.limit) {
      const bookRelaxed = bank.filter((q) => matchBase(q, true) && questionMatchesBook(q, opts.bookName!));
      for (const q of bookRelaxed) {
        if (!seenIds.has(q.id)) {
          filtered.push(q);
          seenIds.add(q.id);
        }
      }
    }
  }

  if (!hasBook || filtered.length === 0) {
    filtered = bank.filter((q) => matchBase(q));
    if (filtered.length < opts.limit) {
      filtered = bank.filter((q) => matchBase(q, true));
    }
  }

  // Deterministic-yet-fresh scoring prioritizing unseen, weak categories, exact chapter/book, and target difficulty
  const nowSeed = Math.floor(Date.now() / 1000) % 997;
  const scored = filtered.map((q, idx) => {
    let score = 0;
    if (hasBook && hasChapter && questionMatchesBook(q, opts.bookName!, opts.chapter)) score += 60;
    else if (hasBook && questionMatchesBook(q, opts.bookName!)) score += 35;
    if (!recentSet.has(q.id)) score += 30;
    if (weakSet.has(q.category)) score += 20;
    if (opts.targetDifficulty && q.difficulty === opts.targetDifficulty) score += 12;
    const hash = Math.abs(Math.sin(idx * 12.9898 + nowSeed * 78.233) * 43758.5453) % 1;
    score += hash * 15;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const selected: QuizQuestion[] = [];
  const usedPrompts = new Set<string>();
  for (const item of scored) {
    if (selected.length >= opts.limit) break;
    if (usedPrompts.has(item.q.prompt)) continue;
    usedPrompts.add(item.q.prompt);
    selected.push(item.q);
  }
  return selected;
}

export function getDomainQuizQuestions(domain: QuizDomain): QuizQuestion[] {
  return getDomainQuestions(domain);
}

/**
 * Picks a fresh, adaptive Daily Question targeting gaps / unseen questions
 * without repeating the same static card every day.
 */
export function getDailyAdaptiveQuestion(opts: {
  dateStr: string;
  recentQuestionIds?: string[];
  weakCategories?: string[];
  preferredDifficulty?: Difficulty;
}): QuizQuestion {
  const bank = getMegaQuizBank();
  const recentSet = new Set(opts.recentQuestionIds ?? []);
  const weakSet = new Set(opts.weakCategories ?? []);

  // Simple stable date hash so the same day returns the same question until answered
  let dayHash = 0;
  for (let i = 0; i < opts.dateStr.length; i++) {
    dayHash = (dayHash * 31 + opts.dateStr.charCodeAt(i)) % 1000003;
  }

  let best: QuizQuestion = bank[dayHash % bank.length];
  let bestScore = -1;
  // Sample a deterministic wide slice so daily selection is fast & diverse across all categories
  const step = Math.max(1, Math.floor(bank.length / 240));
  for (let i = dayHash % step; i < bank.length; i += step) {
    const q = bank[i];
    if (q.format === 'true_false') continue; // Prefer richer multiple-choice daily questions
    let score = 0;
    if (!recentSet.has(q.id)) score += 30;
    if (weakSet.has(q.category)) score += 20;
    if (opts.preferredDifficulty && q.difficulty === opts.preferredDifficulty) score += 10;
    if (['Pregação e Homilética', 'Oratória e Comunicação', 'Dons e Discernimento', 'Atlas e Geografia'].includes(q.category)) {
      score += 4;
    }
    const jitter = ((i * 2654435761 + dayHash) >>> 0) % 100;
    score += jitter / 100;
    if (score > bestScore) {
      bestScore = score;
      best = q;
    }
  }
  return best;
}

