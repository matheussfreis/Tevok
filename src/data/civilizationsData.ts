export interface BiblicalCivilization {
  id: string;
  name: string;
  period: string;
  region: string;
  testament: 'AT' | 'NT' | 'Ambos';
  summary: string;
  bibleConnection: string;
  culturalHighlights: string;
  refs: string;
  checkQuestion: string;
  checkOptions: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
}

export const BIBLICAL_CIVILIZATIONS: readonly BiblicalCivilization[] = [
  {
    id: 'israelitas',
    name: 'Israelitas (Hebreus)',
    period: 'c. 2000 a.C. – séc. I d.C.',
    region: 'Canaã / Judá / Israel',
    testament: 'Ambos',
    summary:
      'Povo da aliança descendente dos patriarcas Abraão, Isaque e Jacó, organizado inicialmente em doze tribos e depois nos reinos de Israel e Judá.',
    bibleConnection:
      'Receberam a Torá no Sinai, centralizaram o culto em Jerusalém e preservaram as Escrituras que preparam a vinda do Messias.',
    culturalHighlights:
      'Monoteísmo ético, calendário festivo agrícola e histórico (Páscoa, Pentecostes, Tabernáculos), guarda do sábado e ênfase na memória comunitária.',
    refs: 'Gênesis 12:1-3; Êxodo 19:5-6; Deuteronômio 6:4-9; Romanos 9:4-5',
    checkQuestion: 'Qual característica distinguia a fé dos israelitas no Antigo Oriente Próximo?',
    checkOptions: [
      'Panteão dividido por estações do ano',
      'Monoteísmo ético ligado à aliança no Sinai',
      'Culto imperial obrigatório ao faraó',
    ],
    correctIndex: 1,
  },
  {
    id: 'egipcios',
    name: 'Egípcios',
    period: 'c. 3100 a.C. – 30 a.C.',
    region: 'Vale do Rio Nilo (África)',
    testament: 'Ambos',
    summary:
      'Uma das civilizações mais antigas e estáveis da Antiguidade, estruturada ao longo das cheias anuais do rio Nilo sob governo faraônico.',
    bibleConnection:
      'Refúgio na fome de José, cenário da escravidão e do Êxodo, além de abrigo para a família de Jesus contra Herodes.',
    culturalHighlights:
      'Escrita hieroglífica e hierática, astronomia aplicada ao calendário solar, monumentos funerários e forte ligação entre religião e estado.',
    refs: 'Gênesis 41:37-44; Êxodo 1:8-14; Isaías 19:19-25; Mateus 2:13-15',
    checkQuestion: 'Qual recurso geográfico sustentava a agricultura e a economia do Egito antigo?',
    checkOptions: [
      'As cheias regulares do rio Nilo',
      'As chuvas alpinas do monte Líbano',
      'O comércio exclusivo pelo mar Báltico',
    ],
    correctIndex: 0,
  },
  {
    id: 'assirios',
    name: 'Assírios',
    period: 'c. 911 – 612 a.C. (Neoassírio)',
    region: 'Alta Mesopotâmia (Nínive / Assur)',
    testament: 'AT',
    summary:
      'Império militar mesopotâmico conhecido pelo exército organizado, carros de cerco, rede de estradas reais e política de deportação de povos conquistados.',
    bibleConnection:
      'Conquistaram o Reino do Norte (Israel/Samaria) em 722 a.C., cercaram Jerusalém nos dias de Ezequias e ouviram o chamado ao arrependimento em Nínive via Jonas.',
    culturalHighlights:
      'Biblioteca de Assurbanipal em Nínive com milhares de tábuas cuneiformes, baixos-relevos em palácios e administração provincial centralizada.',
    refs: '2 Reis 17:5-6; 2 Reis 19:35-36; Jonas 3:1-10; Naum 1–3',
    checkQuestion: 'Qual capital assíria recebeu a pregação de Jonas e também foi retratada por Naum?',
    checkOptions: ['Susa', 'Nínive', 'Damasco'],
    correctIndex: 1,
  },
  {
    id: 'babilonios',
    name: 'Babilônios (Caldeus)',
    period: 'c. 626 – 539 a.C. (Neobabilônico)',
    region: 'Baixa Mesopotâmia (Rio Eufrates)',
    testament: 'Ambos',
    summary:
      'Potência mesopotâmica que sucedeu à Assíria sob Nabopolassar e Nabucodonosor II, transformando a Babilônia em metrópole monumental.',
    bibleConnection:
      'Destruíram o primeiro Templo de Jerusalém em 586 a.C. e conduziram Judá ao Exílio, onde atuaram profetas como Ezequiel e Daniel.',
    culturalHighlights:
      'Zigurates (como Etemenanki), observação astronômica avançada, código jurídico de Hamurábi (período anterior) e o nascimento da tradição das sinagogas na diáspora.',
    refs: '2 Reis 24–25; Daniel 1–4; Jeremias 29:4-7; Salmos 137',
    checkQuestion: 'Que evento central para a história de Judá ocorreu sob o domínio babilônico em 586 a.C.?',
    checkOptions: [
      'A construção do segundo Templo por Esdras',
      'A destruição de Jerusalém e o início do Exílio principal',
      'A divisão da Grécia pelos diádocos',
    ],
    correctIndex: 1,
  },
  {
    id: 'persas',
    name: 'Persas (Aquemênidas)',
    period: '550 – 330 a.C.',
    region: 'Planalto Iraniano até o Mediterrâneo',
    testament: 'AT',
    summary:
      'Império fundado por Ciro II que substituiu a política de destruição cultural por um sistema de satrapias tolerante às religiões locais.',
    bibleConnection:
      'Ciro autorizou o retorno dos judeus do exílio e a reconstrução do Templo; Dario, Assuero e Artaxerxes aparecem em Esdras, Neemias e Ester.',
    culturalHighlights:
      'Uso do aramaico imperial como língua administrativa, sistema postal rápido pela Estrada Real e o Cilindro de Ciro documentando repatriações.',
    refs: '2 Crônicas 36:22-23; Esdras 1:1-4; Neemias 2:1-8; Isaías 45:1',
    checkQuestion: 'Como a política persa se diferenciou da babilônica para os judeus exilados?',
    checkOptions: [
      'Proibiu qualquer leitura em aramaico ou hebraico',
      'Autorizou o retorno a Jerusalém e a reconstrução do Templo',
      'Transferiu todos os sacerdotes para Esparta',
    ],
    correctIndex: 1,
  },
  {
    id: 'gregos',
    name: 'Gregos (Mundo Helenístico)',
    period: '331 – 63 a.C. (influência contínua no NT)',
    region: 'Grécia, Ásia Menor e cidades helenísticas',
    testament: 'NT',
    summary:
      'Cultura difundida pelas conquistas de Alexandre, o Grande, que unificou cidades do Mediterrâneo oriental pelo idioma grego koiné e instituições cívicas.',
    bibleConnection:
      'Possibilitou a tradução do AT para o grego (Septuaginta) e deu ao Novo Testamento seu idioma original de alcance internacional.',
    culturalHighlights:
      'Ágoras para debate filosófico (como em Atenas), ginásios, urbanismo em rede viária e escolas como estoicismo e epicurismo mencionadas em Atos.',
    refs: 'Atos 17:16-34; Romanos 1:14-16; 1 Coríntios 1:22-24; Gálatas 3:28',
    checkQuestion: 'Qual foi o grande legado linguístico do período helenístico para o Novo Testamento?',
    checkOptions: [
      'O grego koiné como idioma comum entre vários povos',
      'A substituição integral dos evangelhos por runas',
      'A proibição de cartas entre igrejas',
    ],
    correctIndex: 0,
  },
  {
    id: 'romanos',
    name: 'Romanos',
    period: '63 a.C. (na Judeia) – séc. IV d.C.',
    region: 'Itália e toda a bacia do Mediterrâneo',
    testament: 'NT',
    summary:
      'Império estruturado em direito civil, legiões profissionais, censos fiscais e uma extensa malha de estradas pavimentadas e rotas marítimas.',
    bibleConnection:
      'Contexto político da vida de Jesus (sob Augusto, Tibério e Pôncio Pilatos) e das viagens de Paulo pela cidadania romana até Roma.',
    culturalHighlights:
      'Pax Romana, engenharia de aquedutos e estradas que facilitaram a circulação dos primeiros cristãos e o sistema provincial de governadores.',
    refs: 'Lucas 2:1-5; João 19:12-16; Atos 22:25-29; Romanos 13:1-7',
    checkQuestion: 'De que forma a infraestrutura romana impactou a expansão da igreja primitiva?',
    checkOptions: [
      'Impediu viagens marítimas entre Ásia e Itália',
      'Estradas seguras e rotas marítimas facilitaram viagens missionárias',
      'Fechou todas as sinagogas da diáspora em 30 d.C.',
    ],
    correctIndex: 1,
  },
  {
    id: 'filisteus',
    name: 'Filisteus',
    period: 'c. 1175 – 604 a.C.',
    region: 'Planície costeira sul (Pentápole: Gaza, Asquelom, Asdode, Ecrom, Gate)',
    testament: 'AT',
    summary:
      'Povo ligado às migrações do Egeu ("Povos do Mar") estabelecido na costa de Canaã, organizado em cinco cidades-estado confederadas.',
    bibleConnection:
      'Principais rivais militares de Israel nos períodos de Sansão, Saul e Davi, até perderem autonomia frente aos impérios assírio e babilônico.',
    culturalHighlights:
      'Cerâmica bicromática distinta, metalurgia avançada em ferro e cobre e urbanização costeira ligada ao comércio mediterrâneo.',
    refs: 'Juízes 13–16; 1 Samuel 4–7; 1 Samuel 17; Amós 1:8',
    checkQuestion: 'Como os filisteus se organizavam politicamente na costa de Canaã?',
    checkOptions: [
      'Em cinco cidades-estado confederadas (a Pentápole)',
      'Como nômades sem cidades ao norte da Assíria',
      'Sob o senado republicano romano',
    ],
    correctIndex: 0,
  },
  {
    id: 'samaritanos',
    name: 'Samaritanos',
    period: 'Pós-exílio – séc. I d.C. (até hoje)',
    region: 'Samaria (Monte Gerizim)',
    testament: 'Ambos',
    summary:
      'Comunidade estabelecida na região central de Israel que aceitava exclusivamente o Pentateuco e mantinha culto centrado no monte Gerizim.',
    bibleConnection:
      'Marcados por tensões históricas com judeus da Judeia, foram escolhidos por Jesus em ensinos memoráveis (Bom Samaritano, mulher em Sicar) e receberam o evangelho em Atos 8.',
    culturalHighlights:
      'Preservação do Pentateuco Samaritano em escrita paleo-hebraica e tradição litúrgica contínua no monte Gerizim.',
    refs: '2 Reis 17:24-41; João 4:4-42; Lucas 10:25-37; Atos 8:4-17',
    checkQuestion: 'Qual monte era o centro sagrado de adoração dos samaritanos no diálogo de João 4?',
    checkOptions: ['Monte Gerizim', 'Monte Nebo', 'Monte Ararate'],
    correctIndex: 0,
  },
  {
    id: 'fenicios',
    name: 'Fenícios (Tiro e Sidom)',
    period: 'c. 1200 – 332 a.C.',
    region: 'Costa do Líbano (Tiro, Sidom, Biblos)',
    testament: 'Ambos',
    summary:
      'Navegadores e mercadores semitas famosos pela madeira de cedro do Líbano, tintura púrpura extraída de moluscos e difusão do alfabeto consonantal.',
    bibleConnection:
      'O rei Hirão de Tiro forneceu cedros e artesãos para o Templo de Salomão; mais tarde Jesus visitou a região de Tiro e Sidom e elogiou a fé da mulher siro-fenícia.',
    culturalHighlights:
      'Engenharia naval, colônias comerciais por todo o Mediterrâneo e transmissão do alfabeto que inspirou o alfabeto grego.',
    refs: '1 Reis 5:1-12; Ezequiel 27; Marcos 7:24-30; Atos 21:3-4',
    checkQuestion: 'Qual contribuição fenícia teve impacto duradouro na escrita do mundo mediterrâneo?',
    checkOptions: [
      'A difusão do alfabeto consonantal adaptado pelos gregos',
      'A criação do latim eclesiástico medieval',
      'O isolamento de todas as rotas marítimas',
    ],
    correctIndex: 0,
  },
  {
    id: 'cananeus',
    name: 'Cananeus',
    period: 'Bronze Médio e Tardio – Idade do Ferro I',
    region: 'Levante (Canaã / vale do Jordão e costa)',
    testament: 'AT',
    summary:
      'Conjunto de cidades-estado fortificadas (como Hazor, Megido e Jericó) com intensa atividade agrícola, comércio e religiões ligadas à fertilidade.',
    bibleConnection:
      'Habitantes da terra prometida durante as narrativas dos patriarcas e da conquista em Josué e Juízes, cujas práticas idólatras os profetas condenavam.',
    culturalHighlights:
      'Portões monumentais de três entradas, arquitetura urbana em tells e uso de tabuletas ugaríticas que ajudam linguistas a entender o hebraico bíblico.',
    refs: 'Gênesis 12:6; Números 13:27-29; Josué 3:10; Juízes 1–2',
    checkQuestion: 'Como os cananeus eram politicamente estruturados antes de Israel se estabelecer na terra?',
    checkOptions: [
      'Cidades-estado independentes e fortificadas',
      'Um único império unificado sediado em Roma',
      'Federação marítima na ilha de Creta apenas',
    ],
    correctIndex: 0,
  },
  {
    id: 'moabitas_edomitas',
    name: 'Moabitas e Edomitas',
    period: 'Idade do Ferro (c. 1200 – 580 a.C.)',
    region: 'Transjordânia (leste do Mar Morto e Neguebe)',
    testament: 'AT',
    summary:
      'Reinos vizinhos de Israel a leste e sudeste do rio Jordão, ligados genealogicamente aos relatos de Ló (Moabe) e Esaú (Edom).',
    bibleConnection:
      'Rute, a moabita, tornou-se bisavó de Davi e antepassada de Jesus; profetas como Obadias e Isaías abordam as relações entre Judá, Moabe e Edom.',
    culturalHighlights:
      'A Estela de Mesa (Pedra Moabita, séc. IX a.C.) confirma nomes reais, cidades bíblicas e o nome divino YHWH fora da Bíblia.',
    refs: 'Gênesis 36:1-9; Rute 1–4; 2 Reis 3:4-27; Obadias 1',
    checkQuestion: 'Qual personagem moabita do Antigo Testamento entrou na linhagem de Davi e de Jesus?',
    checkOptions: ['Jezabel', 'Rute', 'Dalila'],
    correctIndex: 1,
  },
];
