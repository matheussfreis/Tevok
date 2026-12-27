import { THEOLOGICAL_PERSPECTIVES } from './advancedData';
import { PERSPECTIVES_V040 } from './theologicalPerspectivesV040';

export type PerspectiveCategory =
  | 'Salvação e Graça'
  | 'Espírito Santo e Dons'
  | 'Escatologia'
  | 'Alianças e Escrituras'
  | 'Igreja e Ordenanças'
  | 'Vida Cristã e Apologética';

export const PERSPECTIVE_CATEGORIES: Array<'Todas' | PerspectiveCategory> = [
  'Todas',
  'Salvação e Graça',
  'Espírito Santo e Dons',
  'Escatologia',
  'Alianças e Escrituras',
  'Igreja e Ordenanças',
  'Vida Cristã e Apologética',
];

export interface ComparativePosition {
  name: string;
  summary: string;
  biblicalArguments: string;
  refs: string;
  historicalRepresentatives: string;
  critiques: string;
}

export interface ComparativePerspective {
  id: string;
  category: PerspectiveCategory;
  topic: string;
  introduction: string;
  historicalContext: string;
  refs: string;
  baptistPentecostalReference: string;
  positions: ComparativePosition[];
  consensus: string;
  divergences: string;
  openQuestions: string;
  relatedTermIds: string[];
  relatedCharacterIds: string[];
  relatedStudyIds: string[];
  relatedAtlasPlaceIds: string[];
}

export const DEDICATED_COMPARATIVE_PERSPECTIVES: ComparativePerspective[] = [
  {
    id: 'cp-arminianismo-calvinismo',
    category: 'Salvação e Graça',
    topic: 'Arminianismo e Calvinismo',
    introduction:
      'Um dos debates mais marcantes da teologia protestante sobre como a soberania graciosa de Deus e a resposta humana se relacionam na salvação.',
    historicalContext:
      'Emergiu no início do século XVII nos Países Baixos entre os seguidores de Jacó Armínio (Remonstrantes, 1610) e o Sínodo de Dort (1618–1619), que sistematizou os cinco pontos reformados.',
    refs: 'João 3:16; 6:37–44; Romanos 8:28–30; 9:10–23; Efésios 1:4–12; 1 Timóteo 2:4; 2 Pedro 3:9',
    baptistPentecostalReference:
      'Como linha editorial Batista Pentecostal (com forte raiz arminiana-evangélica clássica), enfatizamos que a salvação é inteiramente pela graça mediante a fé, genuinamente oferecida a todos, sem anular a soberania de Deus nem a responsabilidade humana.',
    positions: [
      {
        name: 'Arminianismo Clássico',
        summary:
          'Afirma a depravação total e a graça preveniente que habilita todo pecador a responder livremente ao evangelho. A eleição é condicional à fé prevista por Deus.',
        biblicalArguments:
          'Destaca o desejo salvífico universal de Deus, a possibilidade real de resistir à graça e os alertas de perseverança fiel em Hebreus.',
        refs: '1 Timóteo 2:4; 2 Pedro 3:9; Atos 7:51; João 3:16',
        historicalRepresentatives: 'Jacó Armínio, João Wesley, Charles Finney (tradição avivalista posterior)',
        critiques:
          'Críticos reformados questionam se a eleição condicional não daria excessivo peso à decisão humana em Romanos 9 e Efésios 1.',
      },
      {
        name: 'Calvinismo (Tradição Reformada)',
        summary:
          'Enfatiza a soberania absoluta de Deus na eleição incondicional, graça eficaz (irresistível) e preservação segura dos eleitos até o fim.',
        biblicalArguments:
          'Apoia-se na ênfase de Jesus e Paulo sobre a iniciativa eterna do Pai em atrair e ressuscitar espiritualmente os mortos em pecado.',
        refs: 'João 6:37, 44; Romanos 8:29–30; 9:15–18; Efésios 1:4–5',
        historicalRepresentatives: 'João Calvino, Agostinho de Hipona (precursor), Jonathan Edwards, Charles Spurgeon',
        critiques:
          'Críticos arminianos perguntam como conciliar a expiação limitada e a graça irresistível com apelos universais como 1 Timóteo 2:4 e Mateus 23:37.',
      },
      {
        name: 'Batistas Gerais vs. Particulares / Molinismo',
        summary:
          'Dentro do universo batista e evangélico há tanto Batistas Gerais (arminianos) quanto Particulares (reformados), além do molinismo (conhecimento médio de Deus).',
        biblicalArguments:
          'Busca manter simultaneamente onisciência exaustiva divina e liberdade humana genuína sem cair em fatalismo.',
        refs: '1 Samuel 23:10–13; Atos 2:23; Romanos 11:33–36',
        historicalRepresentatives: 'Balthasar Hubmaier, Thomas Helwys (Batistas Gerais); John Gill, Andrew Fuller (Batistas Particulares)',
        critiques:
          'Teólogos de ambos os lados consideram o molinismo filosoficamente complexo e difícil de provar apenas pela exegese direta.',
      },
    ],
    consensus:
      'Ambas as tradições históricas confessam a depravação humana, a necessidade absoluta da graça, a salvação exclusivamente por Cristo e a autoridade final das Escrituras.',
    divergences:
      'Natureza da eleição (incondicional vs. condicional), alcance da expiação, resistibilidade da graça e segurança eterna condicional vs. incondicional.',
    openQuestions:
      'O mistério exato de como a presciência eterna de Deus coexiste com escolhas humanas moralmente responsáveis permanece além da compreensão humana completa.',
    relatedTermIds: ['term-graca', 'term-soberania-divina', 'term-justificacao', 'term-eleicao'],
    relatedCharacterIds: ['ch-paulo', 'ch-joao', 'ch-pedro', 'ch-jaco'],
    relatedStudyIds: ['ot-gen-12', 'ot-exo-03'],
    relatedAtlasPlaceIds: ['roma', 'efeso', 'jerusalem'],
  },
  {
    id: 'cp-predestinacao-livre-arbitrio',
    category: 'Salvação e Graça',
    topic: 'Predestinação e Livre-Arbítrio',
    introduction:
      'Examina o que a Bíblia ensina sobre o propósito soberano de Deus e a responsabilidade real das decisões morais e espirituais humanas.',
    historicalContext:
      'Desde Agostinho e Pelágio (século V), a Igreja rejeitou o pelagianismo (salvação por esforço humano) e debateu o papel preciso da graça sobre a vontade ferida pelo pecado.',
    refs: 'Deuteronômio 30:19; Josué 24:15; Atos 2:23; Romanos 8:29; Efésios 1:11; Filipenses 2:12–13',
    baptistPentecostalReference:
      'O texto bíblico afirma simultaneamente a soberania do plano divino e o chamado sincero ao arrependimento e fé. Rejeitamos tanto o fatalismo quanto a autossuficiência humana.',
    positions: [
      {
        name: 'Compatibilismo (Ênfase Reformada)',
        summary:
          'Define liberdade como escolher conforme o desejo mais forte do coração; regenerado por Deus, o pecador escolhe Cristo voluntariamente.',
        biblicalArguments:
          'Salienta passagens que atribuem a própria fé e o querer ao dom e obra de Deus.',
        refs: 'Filipenses 2:13; Efésios 2:8–9; Ezequiel 36:26–27',
        historicalRepresentatives: 'Agostinho, João Calvino, Jonathan Edwards',
        critiques:
          'Opositores questionam se um desejo predeterminado ainda constitui liberdade moral genuína em casos de rejeição.',
      },
      {
        name: 'Libertarianismo Cooperativo (Graça Preveniente)',
        summary:
          'Ensina que Deus concede graça prévia restaurando a capacidade real de dizer “sim” ou “não” ao chamado divino.',
        biblicalArguments:
          'Apoia-se nos convites explícitos para escolher a vida e na responsabilização direta pela incredulidade.',
        refs: 'Deuteronômio 30:19; Josué 24:15; Mateus 23:37; João 5:40',
        historicalRepresentatives: 'Jacó Armínio, João Wesley, Roger Olson',
        critiques:
          'Críticos reformados alertam para o risco de diminuir o mérito exclusivo da iniciativa divina na conversão.',
      },
    ],
    consensus:
      'Nenhuma tradição evangélica ortodoxa ensina salvação por obras ou nega que o ser humano prestará contas diante de Deus.',
    divergences:
      'O conceito filosófico de liberdade (compatibilista vs. libertariano) e a ordem lógica entre regeneração e fé.',
    openQuestions:
      'A própria Escritura frequentemente coloca lado a lado soberania divina e escolha humana (como em Atos 2:23 e Filipenses 2:12–13) sem dissolver a tensão.',
    relatedTermIds: ['term-soberania-divina', 'term-providencia', 'term-graca', 'term-regeneracao'],
    relatedCharacterIds: ['ch-josue', 'ch-moises', 'ch-paulo'],
    relatedStudyIds: ['ot-deu-09', 'ot-jos-08'],
    relatedAtlasPlaceIds: ['siquem', 'jerusalem', 'gosen'],
  },
  {
    id: 'cp-continuismo-cessacionismo',
    category: 'Espírito Santo e Dons',
    topic: 'Continuísmo e Cessacionismo',
    introduction:
      'Analisa se todos os dons espirituais descritos no Novo Testamento — incluindo profecia, línguas e cura — permanecem ativos na Igreja até o retorno de Cristo.',
    historicalContext:
      'A questão ganhou nova visibilidade no século XX com o avivamento pentecostal (1901–1906) e a renovação carismática, gerando diálogo exegético intenso entre evangélicos.',
    refs: '1 Coríntios 12–14; Atos 2:17–18, 39; Efésios 2:20; 4:11–13; 1 Tessalonicenses 5:19–22',
    baptistPentecostalReference:
      'Como identidade Batista Pentecostal, cremos na continuidade bíblica de todos os dons do Espírito (continuísmo equilibrado), sempre sujeitos à autoridade final das Escrituras e ao fruto do Espírito.',
    positions: [
      {
        name: 'Continuísmo Pentecostal e Renovado',
        summary:
          'Todos os dons permanecem disponíveis para edificação da Igreja até a volta de Cristo (“o que é perfeito” em 1 Co 13:10), sob ordem e discernimento.',
        biblicalArguments:
          'Nenhum versículo afirma explicitamente o fim dos dons ao término do século I; Atos 2:39 amplia a promessa a todas as gerações.',
        refs: '1 Coríntios 1:7; 12:7–11; 14:1, 39; 1 Tessalonicenses 5:19–21',
        historicalRepresentatives: 'William Seymour, Donald Gee, Wayne Grudem, Craig Keener',
        critiques:
          'Cessacionistas alertam contra abusos, supostas revelações equivalentes à Bíblia e falta de rigor em alegações de milagres.',
      },
      {
        name: 'Cessacionismo Clássico / Moderado',
        summary:
          'Dons extraordinários/revelatórios (apóstolos fundacionais, profecia, línguas, sinais autenticadores) cumpriram seu papel com a conclusão do cânon bíblico.',
        biblicalArguments:
          'Efésios 2:20 descreve apóstolos e profetas como fundamento único; Hebreus 2:3–4 liga sinais à confirmação inicial da mensagem apostólica.',
        refs: 'Efésios 2:20; Hebreus 2:3–4; 2 Coríntios 12:12; 1 Coríntios 13:8–10',
        historicalRepresentatives: 'B. B. Warfield, John MacArthur, R. C. Sproul (cessacionismo moderado)',
        critiques:
          'Continuístas apontam que a maioria dos cessacionistas interpreta “o que é perfeito” como a segunda vinda (não o cânon) e que Deus continua agindo por milagres.',
      },
    ],
    consensus:
      'Ambas as tradições afirmam o cânon bíblico fechado (nenhuma nova Escritura), o senhorio de Cristo, o poder de Deus para curar segundo Sua vontade e a primazia do amor (1 Co 13).',
    divergences:
      'Permanência contemporânea dos dons de profecia, línguas, interpretação e dons de sinais operacionais.',
    openQuestions:
      'A distinção prática entre profecia fundacional/canônica e profecia congregacional sujeita a julgamento (1 Co 14:29).',
    relatedTermIds: ['term-dons-espirituais', 'term-pneumatologia', 'term-fruto-do-espirito', 'term-inspiracao-biblica'],
    relatedCharacterIds: ['ch-paulo', 'ch-pedro', 'ch-joel'],
    relatedStudyIds: ['ot-jol-03', 'ot-num-04'],
    relatedAtlasPlaceIds: ['corinto', 'jerusalem', 'efeso'],
  },
  {
    id: 'cp-premilenismo',
    category: 'Escatologia',
    topic: 'Pré-milenismo (Histórico e Dispensacional)',
    introduction:
      'Posição escatológica que ensina que Jesus Cristo retornará visivelmente ANTES de instaurar Seu reinado literal de mil anos sobre a terra.',
    historicalContext:
      'Presente já nos primeiros séculos (chamado quiliasmo, p. ex. Pápias, Justino Mártir e Irineu), ressurgiu fortemente entre batistas, pentecostais e evangélicos desde o século XIX.',
    refs: 'Apocalipse 19:11–20:6; Zacarias 14:1–9; Isaías 11:1–10; Atos 3:20–21; 1 Coríntios 15:23–26',
    baptistPentecostalReference:
      'A maioria das igrejas Batistas Pentecostais e Assembleias adota o pré-milenismo — vendo na volta literal de Cristo e em Seu reino uma esperança concreta de justiça restaurada.',
    positions: [
      {
        name: 'Pré-milenismo Histórico',
        summary:
          'A Igreja passa por tribulações antes da volta única de Cristo, que então derrota o mal e inaugura o milênio literal antes do juízo final.',
        biblicalArguments:
          'Lê Apocalipse 20 em sequência cronológica após Apocalipse 19 e vê a Igreja vivendo em vigilância até a parúsia.',
        refs: 'Apocalipse 19:11–20:6; Mateus 24:29–31; 1 Tessalonicenses 4:16–17',
        historicalRepresentatives: 'Irineu de Lyon, Justino Mártir, George Eldon Ladd, Charles Spurgeon',
        critiques:
          'Amilenistas questionam se a mistura entre ressurretos glorificados e nações mortais no milênio se harmoniza com o restante do NT.',
      },
      {
        name: 'Pré-milenismo Dispensacional',
        summary:
          'Distingue Israel e Igreja no plano de Deus; defende o arrebatamento pré-tribulacionista seguido de 7 anos de tribulação e milênio com restauração de Israel.',
        biblicalArguments:
          'Interpreta promessas territoriais e nacionais do AT de modo literal a Israel e distingue a vinda pelos santos da vinda com os santos.',
        refs: 'Daniel 9:24–27; Romanos 11:25–29; 1 Tessalonicenses 4:17; Zacarias 14',
        historicalRepresentatives: 'John Nelson Darby, C. I. Scofield, Charles Ryrie, John Walvoord',
        critiques:
          'Críticos (inclusive pré-milenistas históricos) apontam que o arrebatamento em duas fases e o hiato de 7 anos não são explícitos em um único texto.',
      },
    ],
    consensus:
      'Concorda na volta pessoal, visível e gloriosa de Cristo, na ressurreição dos mortos e na vitória final e eterna do Reino de Deus.',
    divergences:
      'Natureza do arrebatamento, relação exata entre Israel e Igreja e o papel literal dos “mil anos” em Apocalipse 20.',
    openQuestions:
      'Como harmonizar os detalhes simbólicos de Apocalipse 20 com as profecias de Isaías 65 e Zacarias 14.',
    relatedTermIds: ['term-escatologia', 'term-alianca', 'term-cristologia'],
    relatedCharacterIds: ['ch-joao', 'ch-daniel', 'ch-zacarias', 'ch-isaias'],
    relatedStudyIds: ['ot-dan-06', 'ot-zec-06', 'ot-isa-14'],
    relatedAtlasPlaceIds: ['patmos', 'jerusalem', 'monte_oliveiras'],
  },
  {
    id: 'cp-amilenismo',
    category: 'Escatologia',
    topic: 'Amilenismo',
    introduction:
      'Interpretação que entende os “mil anos” de Apocalipse 20 como linguagem simbólica do reinado presente de Cristo no céu e através da Igreja entre a primeira e a segunda vinda.',
    historicalContext:
      'Consolidado por Agostinho no século V, tornou-se historicamente a visão predominante na tradição reformada clássica, luterana e parte do catolicismo e anglicanismo.',
    refs: 'Apocalipse 20:1–10; Mateus 12:28–29; Efésios 2:6; 2 Pedro 3:10–13; João 5:28–29',
    baptistPentecostalReference:
      'Embora o pré-milenismo seja majoritário em nosso meio pentecostal, reconhecemos o amilenismo como uma interpretação cristã ortodoxa respeitável que exalta a vitória já inaugurada de Cristo.',
    positions: [
      {
        name: 'Amilenismo (Milenismo Inaugurado)',
        summary:
          'A “amarração de Satanás” começou na cruz/ressurreição (impedindo-o de enganar as nações quanto ao evangelho); o retorno de Cristo traz ressurreição geral e novos céus e nova terra.',
        biblicalArguments:
          'Respeita o gênero apocalíptico altamente simbólico de Apocalipse e lê “mil” como completude (cf. Sl 50:10).',
        refs: 'Mateus 12:29; Lucas 10:18; Colossenses 2:15; Apocalipse 20:1–6',
        historicalRepresentatives: 'Agostinho de Hipona, Martim Lutero, João Calvino, Anthony Hoekema, Kim Riddlebarger',
        critiques:
          'Pré-milenistas perguntam como conciliar a prisão de Satanás com a descrição de 1 Pedro 5:8 (“leão que ruge”) e se as duas ressurreições de Ap 20:4–5 não indicam intervalo real.',
      },
    ],
    consensus:
      'Rejeita qualquer escatologia sem volta literal de Cristo; afirma o juízo final, ressurreição corporal e a eternidade gloriosa com o Senhor.',
    divergences:
      'Interpretação literal vs. simbólica de Apocalipse 20 e se haverá um estado intermediário terreno de mil anos antes da eternidade.',
    openQuestions:
      'O significado preciso de “primeira ressurreição” em Apocalipse 20:5 (regeneração espiritual/vida com Cristo no céu vs. ressurreição física).',
    relatedTermIds: ['term-escatologia', 'term-hermeneutica', 'term-exegese'],
    relatedCharacterIds: ['ch-joao', 'ch-pedro', 'ch-paulo'],
    relatedStudyIds: ['ot-dan-05', 'ot-isa-14'],
    relatedAtlasPlaceIds: ['patmos', 'jerusalem'],
  },
  {
    id: 'cp-posmilenismo',
    category: 'Escatologia',
    topic: 'Pós-milenismo',
    introduction:
      'Ensina que o avanço do evangelho pelo poder do Espírito Santo transformará progressivamente as nações, resultando em uma longa era de paz e justiça antes do retorno final de Cristo.',
    historicalContext:
      'Ganhou força entre puritanos e pregadores de grandes avivamentos nos séculos XVII–XIX (como Jonathan Edwards), declinou após as guerras mundiais e ressurgiu moderadamente entre alguns reformados.',
    refs: 'Mateus 13:31–33; 28:18–20; Salmo 2:8; 72:8–11; Isaías 2:2–4; 1 Coríntios 15:25',
    baptistPentecostalReference:
      'Valorizamos o otimismo missionário do pós-milenismo quanto ao poder do evangelho, mas mantemos sobriedade diante dos alertas bíblicos sobre tribulação e apostasia antes da volta de Cristo.',
    positions: [
      {
        name: 'Pós-milenismo Clássico / Otimista',
        summary:
          'A Grande Comissão não fracassará na história: a pregação bíblica e a ação do Espírito vencerão gradualmente o mal antes da segunda vinda.',
        biblicalArguments:
          'Apoia-se nas parábolas do grão de mostarda e do fermento e nas promessas de que o conhecimento do Senhor encherá a terra.',
        refs: 'Mateus 13:31–33; Isaías 11:9; Salmo 110:1–2; 1 Coríntios 15:25',
        historicalRepresentatives: 'Jonathan Edwards, Charles Hodge, Loraine Boettner, Kenneth Gentry',
        critiques:
          'Pré e amilenistas apontam os textos de Mateus 24 e 2 Timóteo 3, que descrevem aumento da iniquidade e perseguição até o fim.',
      },
    ],
    consensus:
      'Todos os cristãos ortodoxos esperam o retorno pessoal e físico de Cristo e o triunfo definitivo do Seu Reino.',
    divergences:
      'Trajetória histórica da Igreja até a volta de Jesus (progresso espiritual amplo vs. trigo e joio crescendo até a colheita).',
    openQuestions:
      'Em que medida Isaías 2 e 11 se cumprem na missão atual da Igreja, no milênio futuro ou na nova criação eterna.',
    relatedTermIds: ['term-escatologia', 'term-reino-de-deus', 'term-pneumatologia'],
    relatedCharacterIds: ['ch-isaias', 'ch-miqueias', 'ch-paulo'],
    relatedStudyIds: ['ot-isa-02', 'ot-mic-03'],
    relatedAtlasPlaceIds: ['jerusalem', 'antioquia', 'roma'],
  },
  {
    id: 'cp-arrebatamento',
    category: 'Escatologia',
    topic: 'Diferentes Interpretações do Arrebatamento',
    introduction:
      'Estudo comparativo sobre o momento do encontro dos crentes com Cristo nos ares (1 Tessalonicenses 4:16–17) em relação ao período de grande tribulação.',
    historicalContext:
      'Todos os cristãos afirmam o arrebatamento bíblico (“seremos arrebatados”); a divergência surgiu principalmente a partir do século XIX quanto à sua cronologia exata.',
    refs: '1 Tessalonicenses 4:13–18; 5:1–9; Mateus 24:29–31; 1 Coríntios 15:51–52; Apocalipse 3:10; 7:14',
    baptistPentecostalReference:
      'Nossa postura editorial Batista Pentecostal mantém a vigilância prática como prioridade central: quer Cristo venha antes, durante ou ao fim da tribulação, nossa vocação é viver santos e preparados hoje.',
    positions: [
      {
        name: 'Pré-tribulacionismo',
        summary:
          'A Igreja é arrebatada antes dos sete anos de tribulação, preservada da ira divina derramada sobre o mundo (1 Ts 5:9; Ap 3:10).',
        biblicalArguments:
          'Nota que a palavra “Igreja” desaparece de Apocalipse 4–18 e enfatiza a iminência constante da volta de Cristo.',
        refs: '1 Tessalonicenses 1:10; 5:9; Apocalipse 3:10; João 14:2–3',
        historicalRepresentatives: 'J. N. Darby, C. I. Scofield, Tim LaHaye, Stanley Horton',
        critiques:
          'Críticos afirmam que Mateus 24 e 1 Ts 4 não indicam explicitamente duas vindas separadas por sete anos.',
      },
      {
        name: 'Meso-tribulacionismo / Pré-ira',
        summary:
          'A Igreja atravessa a perseguição inicial causada pelo mal humano/Anticristo, mas é retirada antes do derramamento da ira final de Deus.',
        biblicalArguments:
          'Distingue perseguição aos santos (permitida) da ira escatológica de Deus, associando o arrebatamento à sétima trombeta ou ao meio da semana de Daniel.',
        refs: 'Apocalipse 11:15; Mateus 24:21–22, 29; 1 Tessalonicenses 5:9',
        historicalRepresentatives: 'Gleason Archer, Marvin Rosenthal, Robert Van Kampen',
        critiques:
          'Pré e pós-tribulacionistas divergem sobre onde exatamente termina a perseguição humana e começa a ira divina em Apocalipse.',
      },
      {
        name: 'Pós-tribulacionismo',
        summary:
          'O encontro nos ares ocorre em um único retorno glorioso ao final da tribulação, quando os santos recebem o Rei que volta à terra.',
        biblicalArguments:
          'Lê 1 Ts 4:16–17 junto a Mateus 24:29–31 como um mesmo evento público acompanhado de trombeta.',
        refs: 'Mateus 24:29–31; 2 Tessalonicenses 2:1–4; 1 Coríntios 15:52',
        historicalRepresentatives: 'George Eldon Ladd, Robert Gundry, Douglas Moo',
        critiques:
          'Pré-tribulacionistas questionam o sentido da iminência se sinais específicos da tribulação precisam ocorrer primeiro.',
      },
    ],
    consensus:
      'Todos creem no arrebatamento literal, na ressurreição dos mortos em Cristo, no encontro eterno com o Senhor e na necessidade de vigilância santa.',
    divergences:
      'Relação cronológica com a tribulação e se a vinda de Cristo ocorrerá em uma ou duas etapas visíveis.',
    openQuestions:
      'O significado de “guardar da hora da provação” em Apocalipse 3:10 (retirar fisicamente da terra vs. proteger espiritualmente no meio da provação).',
    relatedTermIds: ['term-escatologia', 'term-arrebatamento', 'term-parusia'],
    relatedCharacterIds: ['ch-paulo', 'ch-joao', 'ch-daniel'],
    relatedStudyIds: ['ot-dan-07', 'ot-dan-08'],
    relatedAtlasPlaceIds: ['tessalonica', 'patmos', 'jerusalem'],
  },
  {
    id: 'cp-dispensacionalismo',
    category: 'Alianças e Escrituras',
    topic: 'Dispensacionalismo',
    introduction:
      'Sistema de interpretação bíblica que organiza a história da redenção em administrações (“dispensações”) sucessivas, destacando a distinção entre Israel e Igreja.',
    historicalContext:
      'Sistematizado no século XIX (Irmãos de Plymouth) e popularizado pela Bíblia de Scofield; evoluiu de formas clássicas para revisadas e progressivas.',
    refs: 'Efésios 1:10; 3:2; Gálatas 3:23–25; Romanos 9–11; Jeremias 31:31–34',
    baptistPentecostalReference:
      'Muitas igrejas pentecostais e batistas aproveitam a clareza didática das etapas bíblicas e o apreço pelas profecias literais, mantendo porém a centralidade absoluta da graça salvadora única em Cristo em todas as eras.',
    positions: [
      {
        name: 'Dispensacionalismo Clássico / Revisado',
        summary:
          'Enfatiza hermenêutica gramático-histórica consistente, separação clara entre o programa para Israel nacional e a Igreja e cumprimento futuro de promessas territoriais.',
        biblicalArguments:
          'Apoia-se em promessas incondicionais a Abraão e Davi que não parecem esgotadas apenas na Igreja espiritual.',
        refs: 'Gênesis 15:18; 2 Samuel 7:16; Romanos 11:25–29',
        historicalRepresentatives: 'J. N. Darby, Lewis Sperry Chafer, Charles Ryrie, Dwight Pentecost',
        critiques:
          'Teólogos da aliança acusam a distinção excessiva de fragmentar a unidade do único povo de Deus em Gálatas 3 e Efésios 2.',
      },
      {
        name: 'Dispensacionalismo Progressivo',
        summary:
          'Aproxima-se da teologia da aliança reconhecendo um plano redentor mais unificado (Cristo já reina espiritualmente), mantendo porém futuro distinto para Israel étnico.',
        biblicalArguments:
          'Une o “já” da Igreja (Ef 2) com o “ainda não” da restauração futura de Israel (Rm 11).',
        refs: 'Atos 2:30–36; Efésios 2:11–22; Romanos 11:17–26',
        historicalRepresentatives: 'Craig Blaising, Darrell Bock, Robert Saucy',
        critiques:
          'Considerado muito próximo do pacto pelos dispensacionalistas clássicos e ainda demasiado dualista por pactuais.',
      },
    ],
    consensus:
      'Afirma que a salvação sempre foi pela graça mediante a fé em Deus e na obra de Cristo, nunca por mérito legal.',
    divergences:
      'Grau de continuidade ou descontinuidade entre o Antigo e o Novo Testamento e entre Israel e a Igreja.',
    openQuestions:
      'Como ler as promessas do AT aplicadas pelo NT à Igreja (p. ex., 1 Pe 2:9) preservando o sentido original de Romanos 11.',
    relatedTermIds: ['term-alianca', 'term-hermeneutica', 'term-escatologia'],
    relatedCharacterIds: ['ch-abraao', 'ch-davi', 'ch-paulo', 'ch-jeremias'],
    relatedStudyIds: ['ot-gen-08', 'ot-2sa-05', 'ot-jer-08'],
    relatedAtlasPlaceIds: ['jerusalem', 'hebrom', 'efeso'],
  },
  {
    id: 'cp-teologia-alianca',
    category: 'Alianças e Escrituras',
    topic: 'Teologia da Aliança (Pactual)',
    introduction:
      'Estrutura a Bíblia inteira em torno das alianças de Deus (Obras/Criação, Graça e Redenção), enfatizando a unidade do povo de Deus desde Abraão até a Igreja.',
    historicalContext:
      'Desenvolvida na Reforma Protestante (Zuínglio, Calvino, Confissão de Westminster), também influenciou o federalismo batista particular (Confissão de Londres de 1689).',
    refs: 'Gênesis 3:15; 17:7; Jeremias 31:31–34; Gálatas 3:7–29; Efésios 2:11–22; Hebreus 8:6–13',
    baptistPentecostalReference:
      'Apreciamos profundamente a unidade redentora da Aliança da Graça destacada por esta tradição — mas como batistas, distinguimos a membresia regenerada da Nova Aliança (batismo apenas de crentes confessos).',
    positions: [
      {
        name: 'Teologia da Aliança Pedobatista (Reformada)',
        summary:
          'Vê continuidade direta entre circuncisão e batismo infantil como sinais do pacto para crentes e seus filhos.',
        biblicalArguments:
          'Destaca promessas às famílias e casas batizadas em Atos.',
        refs: 'Gênesis 17:7; Atos 2:39; 16:15, 31–33; Colossenses 2:11–12',
        historicalRepresentatives: 'João Calvino, Herman Bavinck, Meredith Kline, Michael Horton',
        critiques:
          'Batistas argumentam que a Nova Aliança (Jr 31:34) exige conhecimento pessoal e regenerado do Senhor antes do sinal.',
      },
      {
        name: 'Teologia da Aliança Batista (1689 / Nova Aliança)',
        summary:
          'Mantém a unidade da história da graça, mas ensina que a Nova Aliança inaugura uma comunidade exclusivamente regenerada.',
        biblicalArguments:
          'Enfatiza o cumprimento pleno em Cristo e a prática exclusiva de batismo de discípulos que professam fé.',
        refs: 'Jeremias 31:31–34; Hebreus 8:6–13; Mateus 28:19; Atos 8:36–38',
        historicalRepresentatives: 'Nehemiah Coxe, Benjamin Keach, Peter Gentry, Stephen Wellum (Nova Aliança)',
        critiques:
          'Pedobatistas questionam se restringir o sinal aos adultos não cria descontinuidade excessiva com os filhos de crentes na história da aliança.',
      },
    ],
    consensus:
      'Ambas veem Gênesis 3:15 até Apocalipse 22 como uma única história de redenção centrada em Jesus Cristo.',
    divergences:
      'Destinatários do batismo (infantil pactual vs. credobatismo) e estrutura exata entre Antiga e Nova Aliança.',
    openQuestions:
      'Qual o alcance exato da continuidade entre a lei moral do Sinai e a “lei de Cristo” (Gálatas 6:2).',
    relatedTermIds: ['term-alianca', 'term-nova-alianca', 'term-graca', 'term-redencao'],
    relatedCharacterIds: ['ch-abraao', 'ch-moises', 'ch-jeremias', 'ch-paulo'],
    relatedStudyIds: ['ot-gen-03', 'ot-gen-07', 'ot-exo-06', 'ot-jer-08'],
    relatedAtlasPlaceIds: ['sinai', 'jerusalem', 'hebrom'],
  },
  {
    id: 'cp-passagens-controversas',
    category: 'Alianças e Escrituras',
    topic: 'Interpretações de Passagens Controversas',
    introduction:
      'Examina princípios hermenêuticos para ler textos bíblicos difíceis (ex.: 1 Coríntios 11, 1 Coríntios 15:29, 1 Pedro 3:19, Hebreus 6:4–6 e Tiago 2:24) com honestidade e equilíbrio.',
    historicalContext:
      'Desde os Pais da Igreja, os cristãos distinguem doutrinas essenciais e claras de passagens secundárias ou culturalmente complexas que exigem humildade exegética.',
    refs: 'Hebreus 6:4–6; Tiago 2:14–26; 1 Coríntios 11:2–16; 15:29; 1 Pedro 3:18–22; 2 Pedro 3:15–16',
    baptistPentecostalReference:
      'Seguimos o princípio clássico de interpretar textos obscuros à luz dos textos claros, sem distorcer a gramática para confirmar preconceitos nem dividir a Igreja por questões secundárias.',
    positions: [
      {
        name: 'Leitura Contextual-Histórica Integrada',
        summary:
          'Distingue princípios morais eternos de expressões culturais do século I (como o véu em Corinto) e compara cada passagem com o conjunto da Escritura.',
        biblicalArguments:
          'Tiago 2:24 não contradiz Romanos 3:28 porque Paulo combate justificação por obras da lei e Tiago combate fé morta sem frutos.',
        refs: 'Romanos 3:28; Tiago 2:17–24; 1 Coríntios 11:1–16',
        historicalRepresentatives: 'Agostinho, Martim Lutero, F. F. Bruce, Gordon Fee, Grant Osborne',
        critiques:
          'Exige cuidado para não usar “contexto cultural” como pretexto para relativizar mandamentos morais explícitos e universais.',
      },
      {
        name: 'Leitura Literal-Restritiva de Costumes',
        summary:
          'Tende a preservar práticas culturais antigas (como uso do véu em cultos) como sinal visível permanente de obediência ao texto.',
        biblicalArguments:
          'Aponta o argumento da criação em 1 Coríntios 11:8–9 como fundamento acima da cultura local de Corinto.',
        refs: '1 Coríntios 11:3–16; 1 Pedro 3:1–6',
        historicalRepresentatives: 'Tradições anabatistas históricas (menonitas) e setores evangélicos tradicionais',
        critiques:
          'Outros intérpretes observam que o próprio v. 15–16 indica conexão com costumes locais e o cabelo como sinal natural.',
      },
    ],
    consensus:
      'Nenhuma passagem obscura jamais anula a clareza do evangelho da salvação pela graça em Cristo Jesus.',
    divergences:
      'Grau de aplicação direta de normas culturais de época e interpretação precisa de textos como 1 Pe 3:19 (“espíritos em prisão”) e Hb 6:4–6.',
    openQuestions:
      'O sentido exato de “batizar-se pelos mortos” (1 Co 15:29), que já conta com dezenas de hipóteses respeitosas sem consenso único.',
    relatedTermIds: ['term-hermeneutica', 'term-exegese', 'term-isegese', 'term-inspiracao-biblica'],
    relatedCharacterIds: ['ch-paulo', 'ch-pedro', 'ch-tiago'],
    relatedStudyIds: ['ot-job-08', 'ot-ecc-05'],
    relatedAtlasPlaceIds: ['corinto', 'jerusalem', 'roma'],
  },
];

function inferLegacyCategory(topic: string): PerspectiveCategory {
  const t = topic.toLowerCase();
  if (t.includes('salva') || t.includes('perseveran') || t.includes('santifica')) return 'Salvação e Graça';
  if (t.includes('espírito') || t.includes('espirito') || t.includes('dons') || t.includes('oração') || t.includes('batalha')) {
    return 'Espírito Santo e Dons';
  }
  if (t.includes('escatolog') || t.includes('milênio')) return 'Escatologia';
  if (t.includes('aliança') || t.includes('escritur') || t.includes('trindade') || t.includes('cristologia')) {
    return 'Alianças e Escrituras';
  }
  if (t.includes('batismo') || t.includes('igreja') || t.includes('miss') || t.includes('adora')) {
    return 'Igreja e Ordenanças';
  }
  return 'Vida Cristã e Apologética';
}

function inferRelatedForLegacy(id: string): Pick<ComparativePerspective, 'relatedTermIds' | 'relatedCharacterIds' | 'relatedStudyIds' | 'relatedAtlasPlaceIds'> {
  const map: Record<string, Pick<ComparativePerspective, 'relatedTermIds' | 'relatedCharacterIds' | 'relatedStudyIds' | 'relatedAtlasPlaceIds'>> = {
    'th-salvacao': { relatedTermIds: ['term-graca', 'term-justificacao', 'term-redencao'], relatedCharacterIds: ['ch-paulo', 'ch-abraao'], relatedStudyIds: ['ot-gen-08'], relatedAtlasPlaceIds: ['roma', 'jerusalem'] },
    'th-espirito': { relatedTermIds: ['term-pneumatologia', 'term-batismo-no-espirito-santo', 'term-dons-espirituais'], relatedCharacterIds: ['ch-pedro', 'ch-joel'], relatedStudyIds: ['ot-jol-03'], relatedAtlasPlaceIds: ['jerusalem'] },
    'th-dons': { relatedTermIds: ['term-dons-espirituais', 'term-fruto-do-espirito', 'term-pneumatologia'], relatedCharacterIds: ['ch-paulo', 'ch-pedro'], relatedStudyIds: ['ot-num-04'], relatedAtlasPlaceIds: ['corinto'] },
    'th-batismo-ceia': { relatedTermIds: ['term-eclesiologia', 'term-alianca'], relatedCharacterIds: ['ch-joao-batista', 'ch-paulo'], relatedStudyIds: ['ot-exo-04'], relatedAtlasPlaceIds: ['jordao', 'jerusalem'] },
    'th-escatologia': { relatedTermIds: ['term-escatologia', 'term-parusia'], relatedCharacterIds: ['ch-daniel', 'ch-joao'], relatedStudyIds: ['ot-dan-06', 'ot-zec-06'], relatedAtlasPlaceIds: ['patmos', 'jerusalem'] },
    'th-igreja': { relatedTermIds: ['term-eclesiologia'], relatedCharacterIds: ['ch-pedro', 'ch-paulo', 'ch-timoteo'], relatedStudyIds: [], relatedAtlasPlaceIds: ['efeso', 'antioquia'] },
    'th-nova-alianca': { relatedTermIds: ['term-alianca', 'term-nova-alianca'], relatedCharacterIds: ['ch-moises', 'ch-jeremias'], relatedStudyIds: ['ot-exo-06', 'ot-jer-08'], relatedAtlasPlaceIds: ['sinai', 'jerusalem'] },
  };
  return (
    map[id] ?? {
      relatedTermIds: ['term-hermeneutica', 'term-exegese'],
      relatedCharacterIds: ['ch-jesus', 'ch-paulo'],
      relatedStudyIds: ['ot-psa-01'],
      relatedAtlasPlaceIds: ['jerusalem'],
    }
  );
}

const CONVERTED_LEGACY_PERSPECTIVES: ComparativePerspective[] = THEOLOGICAL_PERSPECTIVES.map((item) => ({
  id: item.id,
  category: inferLegacyCategory(item.topic),
  topic: item.topic,
  introduction: item.definition,
  historicalContext: item.context,
  refs: item.refs,
  baptistPentecostalReference: item.baptistPentecostal,
  positions: [
    {
      name: 'Referência Batista Pentecostal',
      summary: item.baptistPentecostal,
      biblicalArguments: item.arguments,
      refs: item.refs,
      historicalRepresentatives: 'Tradição batista histórica e movimento pentecostal bíblico',
      critiques: 'Diálogo fraterno contínuo com tradições reformadas, wesleyanas, anglicanas e católicas quanto a ênfases secundárias.',
    },
    {
      name: 'Outras Tradições Cristãs',
      summary: item.otherViews,
      biblicalArguments: 'Diferentes leituras históricas partem dos mesmos textos-chave, dando pesos distintos a continuidade bíblica, liturgia ou soberania.',
      refs: item.refs,
      historicalRepresentatives: 'Teologias reformada, luterana, wesleyana, anglicana, ortodoxa e católica conforme o tema',
      critiques: 'Avaliar sempre cada posição à luz do texto bíblico em seu contexto histórico-literário.',
    },
  ],
  consensus: item.consensus,
  divergences: 'Variações de ênfase interpretativa e prática denominacional apresentadas acima — sem negar a unidade no evangelho essencial.',
  openQuestions: 'Questões secundárias que convidam à humildade, ao diálogo respeitoso e à busca fiel nas Escrituras.',
  ...inferRelatedForLegacy(item.id),
}));

export const ALL_COMPARATIVE_PERSPECTIVES: ComparativePerspective[] = [
  ...DEDICATED_COMPARATIVE_PERSPECTIVES,
  ...CONVERTED_LEGACY_PERSPECTIVES,
  ...PERSPECTIVES_V040,
];
