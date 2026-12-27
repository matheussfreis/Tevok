export type WorldEpistemicTag =
  | 'Fato documentado'
  | 'Interpretação histórica'
  | 'Hipótese aberta';

export type WorldCulturalDomain =
  | 'Civilizações e Povos'
  | 'Geografia e Clima'
  | 'Costumes Cotidianos'
  | 'Alimentação e Dieta'
  | 'Vestimentas e Tecidos'
  | 'Arquitetura e Habitações'
  | 'Comércio e Economia'
  | 'Guerra e Fortificações'
  | 'Instituições Políticas e Religiosas'
  | 'Arqueologia Bíblica';

export interface WorldExpansionEntry {
  id: string;
  domain: WorldCulturalDomain;
  title: string;
  period: string;
  testament: 'AT' | 'NT' | 'Ambos';
  epistemicTag: WorldEpistemicTag;
  summary: string;
  documentedFact: string;
  historicalInterpretation: string;
  openHypothesis: string;
  bibleRefs: string;
  relatedCharacterIds: string[];
}

export const WORLD_CULTURAL_DOMAINS: WorldCulturalDomain[] = [
  'Civilizações e Povos',
  'Geografia e Clima',
  'Costumes Cotidianos',
  'Alimentação e Dieta',
  'Vestimentas e Tecidos',
  'Arquitetura e Habitações',
  'Comércio e Economia',
  'Guerra e Fortificações',
  'Instituições Políticas e Religiosas',
  'Arqueologia Bíblica',
];

export const WORLD_EXPANSION_V046: WorldExpansionEntry[] = [
  {
    id: 'we-civ-fenicios',
    domain: 'Civilizações e Povos',
    title: 'Fenícios, Navegação e Comércio do Cedro e Púrpura',
    period: 'c. 1200–332 a.C.',
    testament: 'Ambos',
    epistemicTag: 'Fato documentado',
    summary:
      'As cidades-Estado costeiras de Tiro e Sidom dominaram o comércio marítimo no Mediterrâneo, fornecendo madeira de cedro, artesãos e o raro corante púrpura extraído do molusco murex.',
    documentedFact:
      'Inscrições fenícias, naufrágios no Mediterrâneo e depósitos de conchas de murex em Tiro e Sarepta confirmam sua rede comercial e a difusão do alfabeto consonantal.',
    historicalInterpretation:
      'A aliança comercial entre Hirão de Tiro e Salomão (1 Rs 5) reflete a complementaridade econômica entre a produção agrícola de Israel e a engenharia naval fenícia.',
    openHypothesis:
      'A localização exata da “Társis” alcançada por frotas fenícias e salomônicas continua debatida entre Tartessos (sul da Espanha), Sardenha e rotas do Mar Vermelho.',
    bibleRefs: '1 Rs 5:1–12; Ez 27:1–25; Mc 7:24–30; At 21:3',
    relatedCharacterIds: ['ch-salomao', 'ch-elias', 'ch-jesus', 'ch-paulo'],
  },
  {
    id: 'we-civ-arameus',
    domain: 'Civilizações e Povos',
    title: 'Arameus e a Difusão Internacional da Língua Aramaica',
    period: 'c. 1100–300 a.C.',
    testament: 'Ambos',
    epistemicTag: 'Fato documentado',
    summary:
      'Centrados em Damasco e na Síria, os arameus alternaram guerras e tratados com Israel; sua língua tornou-se a língua diplomática dos impérios assírio, babilônico e persa e o idioma cotidiano da Judeia no século I.',
    documentedFact:
      'Estelas como Tel Dan e Zakkur, além dos papiros de Elefantina, documentam o uso administrativo do aramaico imperial em todo o Oriente Próximo.',
    historicalInterpretation:
      'Trechos de Esdras (4:8–6:18) e Daniel (2:4–7:28) foram redigidos em aramaico justamente por dialogarem com decretos e cortes imperiais.',
    openHypothesis:
      'O grau exato de bilinguismo (aramaico, hebraico e grego koiné) entre camponeses da Galileia no século I varia conforme a região e o comércio local.',
    bibleRefs: '2 Rs 5:1–14; 18:26; Ed 4:7; Dn 2:4; Mc 5:41; 15:34',
    relatedCharacterIds: ['ch-eliseu', 'ch-daniel', 'ch-esdras', 'ch-jesus'],
  },
  {
    id: 'we-geo-chuvas',
    domain: 'Geografia e Clima',
    title: 'Chuvas Temporãs, Chuvas Serôdias e Dependência Agrícola',
    period: 'AT e NT',
    testament: 'Ambos',
    epistemicTag: 'Fato documentado',
    summary:
      'Diferente do Egito irrigado pelo Nilo, a agricultura de Israel dependia diretamente das chuvas de outono (temporãs, out–nov) para arar e das chuvas de primavera (serôdias, mar–abr) para amadurecer os grãos.',
    documentedFact:
      'Dados climáticos históricos do Levante e o Calendário de Gezer (séc. X a.C.) registram o ciclo fixo entre estação seca de verão e estação chuvosa de inverno.',
    historicalInterpretation:
      'Deuteronômio 11:10–15 contrasta propositalmente a irrigação manual egípcia com a terra montanhosa de Canaã para ensinar dependência espiritual contínua de Deus.',
    openHypothesis:
      'Oscilações plurianuais de seca no Bronze Tardio e na Idade do Ferro podem ter intensificado crises econômicas e migrações narradas em Gênesis, Rute e 1 Reis 17.',
    bibleRefs: 'Dt 11:10–15; 1 Rs 17:1; Jl 2:23; Tg 5:7',
    relatedCharacterIds: ['ch-moises', 'ch-elias', 'ch-rute', 'ch-tiago'],
  },
  {
    id: 'we-cost-hospitalidade',
    domain: 'Costumes Cotidianos',
    title: 'Hospitalidade Sagrada, Lava-Pés e Aliança de Sal',
    period: 'Patriarcas ao Século I',
    testament: 'Ambos',
    epistemicTag: 'Interpretação histórica',
    summary:
      'Num mundo árido sem pousadas seguras, acolher viajantes com água para os pés, pão fresco, azeite e proteção era um dever moral de honra; compartilhar sal simbolizava pacto duradouro.',
    documentedFact:
      'Textos ugaríticos, cartas de Amarna e fontes rabínicas e greco-romanas atestam protocolos rígidos de acolhimento, lavagem dos pés por servos e banquetes de aliança.',
    historicalInterpretation:
      'Quando Jesus lavou os pés dos discípulos (Jo 13) e apontou que Simão, o fariseu, não lhe ofereceu água (Lc 7:44), os ouvintes perceberam imediatamente o choque cultural de humildade e desatenção.',
    openHypothesis:
      'Alguns detalhes cerimoniais da “aliança de sal” (Nm 18:19; 2 Cr 13:5) permanecem reconstruídos por analogia com costumes beduínos e do Oriente Próximo posterior.',
    bibleRefs: 'Gn 18:1–8; Nm 18:19; Lc 7:44–46; Jo 13:4–15; Hb 13:2',
    relatedCharacterIds: ['ch-abraao', 'ch-sara', 'ch-jesus', 'ch-pedro'],
  },
  {
    id: 'we-alim-dieta',
    domain: 'Alimentação e Dieta',
    title: 'Dieta Bíblica: Trigo, Cevada, Azeite, Vinho, Figos e Peixe',
    period: 'Idade do Ferro ao Século I',
    testament: 'Ambos',
    epistemicTag: 'Fato documentado',
    summary:
      'A alimentação cotidiana centrava-se na tríade mediterrânea (pão de trigo ou cevada, azeite de oliva e derivados da videira), complementada por lentilhas, grão-de-bico, tâmaras, leite coalhado, mel silvestre e peixe seco/salgado na Galileia.',
    documentedFact:
      'Escavações em Magdala, Cafarnaum e aldeias da Judeia revelaram fornos tabun, lagares de azeite, mós de basalto, tanques de salga de peixe e sementes carbonizadas de lentilha e cevada.',
    historicalInterpretation:
      'Os “cinco pães de cevada e dois peixinhos” (Jo 6:9) retratam a refeição típica de famílias simples, pois a cevada era grão mais acessível que o trigo e a carne vermelha reservava-se a festas.',
    openHypothesis:
      'As proporções exatas de consumo de vinho diluído versus mosto fermentado em diferentes camadas sociais continuam sendo discutidas em estudos de paleonutrição.',
    bibleRefs: 'Gn 25:34; Dt 8:8; Rt 2:14; Jo 6:9; 21:9–13',
    relatedCharacterIds: ['ch-jaco', 'ch-rute', 'ch-boaz', 'ch-jesus'],
  },
  {
    id: 'we-vest-tecidos',
    domain: 'Vestimentas e Tecidos',
    title: 'Túnica, Manto Exterior, Tzitzit e Significado das Vestes',
    period: 'AT e Século I',
    testament: 'Ambos',
    epistemicTag: 'Fato documentado',
    summary:
      'A vestimenta básica combinava uma túnica interna (kethonet/chiton) presa por cinto e um manto externo (simlah/himation) usado contra o frio noturno, frequentemente com borlas azuis (tzitzit) lembrando os mandamentos.',
    documentedFact:
      'Relevos assírios de Laquis, fragmentos têxteis da Caverna das Cartas (Deserto da Judeia) e fuso/teares escavados confirmam o uso predominante de lã e linho e o tingimento com índigo e púrpura.',
    historicalInterpretation:
      'A Lei proibia reter o manto do pobre após o pôr do sol (Êx 22:26–27) porque ele servia de cobertor; tocar na orla/franja do manto de Jesus (Mt 9:20) dialogava diretamente com Números 15:38–39.',
    openHypothesis:
      'O tom exato do corante azul-celeste bíblico (tekhelet) permanece debatido entre variações químicas extraídas do caracol Hexaplex trunculus.',
    bibleRefs: 'Êx 22:26–27; Nm 15:38–40; Mt 5:40; 9:20; At 16:14',
    relatedCharacterIds: ['ch-moises', 'ch-jesus', 'ch-paulo'],
  },
  {
    id: 'we-arq-casas',
    domain: 'Arquitetura e Habitações',
    title: 'Casa Israelita de Quatro Cômodos, Terraços e Cisternas',
    period: 'c. 1200 a.C. – 70 d.C.',
    testament: 'Ambos',
    epistemicTag: 'Fato documentado',
    summary:
      'Casas israelitas típicas organizavam um pátio central com pilares para tarefas domésticas e abrigo de animais no térreo, dormitórios no piso superior, telhado plano com parapeito (Dt 22:8) e cisterna escavada na rocha.',
    documentedFact:
      'Centenas de plantas escavadas em Tel Beersheba, Hazor, Jerusalém e Cafarnaum (casas de basalto em insulae) confirmam a arquitetura doméstica de pátio e cobertura de vigas e barro prensado.',
    historicalInterpretation:
      'O telhado plano explica facilmente cenas como Raabe escondendo espias sob linho secando (Js 2), Pedro orando no terraço em Jope (At 10:9) e os amigos abrindo o teto em Cafarnaum (Mc 2:4).',
    openHypothesis:
      'Arqueólogos debatem se a planta de “quatro cômodos” surgiu como marcador étnico exclusivo de Israel ou como adaptação funcional generalizada às terras altas cananeias.',
    bibleRefs: 'Dt 22:8; Js 2:6; 2 Sm 11:2; Mc 2:4; At 10:9',
    relatedCharacterIds: ['ch-raabe', 'ch-davi', 'ch-jesus', 'ch-pedro'],
  },
  {
    id: 'we-econ-moedas',
    domain: 'Comércio e Economia',
    title: 'Pesos, Medidas, Moedas e Negócios às Portas da Cidade',
    period: 'Monarquia ao Império Romano',
    testament: 'Ambos',
    epistemicTag: 'Fato documentado',
    summary:
      'Antes da cunhagem persa/grega, a prata era pesada em balanças com pesos de pedra (siclo, beca, pim); no NT circulavam moedas romanas (denário), gregas (dracma) e judaicas (lépton) trocadas no pátio do Templo.',
    documentedFact:
      'Pesos de calcário inscritos com “pim” e “shekel” encontrados em Judá, além de moedas de Tiro (usadas no imposto do Templo) e denários de Tibério, estão preservados em museus.',
    historicalInterpretation:
      'As advertências proféticas contra “balanças enganosas” (Am 8:5; Pv 11:1) denunciavam mercadores que carregavam dois conjuntos de pesos para lesar compradores pobres.',
    openHypothesis:
      'A equivalência exata do poder de compra entre o talento do AT e o talento do NT varia bastante conforme inflação regional, padrão ponderal (real vs. comum) e época.',
    bibleRefs: '1 Sm 13:21; Pv 11:1; Am 8:5; Mt 17:24–27; 20:2; Mc 12:42',
    relatedCharacterIds: ['ch-amos', 'ch-salomao', 'ch-jesus', 'ch-mateus'],
  },
  {
    id: 'we-guerra-fort',
    domain: 'Guerra e Fortificações',
    title: 'Muralhas, Portas Fortificadas, Carros de Guerra e Cercos',
    period: 'c. 1200–586 a.C. e 66–70 d.C.',
    testament: 'Ambos',
    epistemicTag: 'Fato documentado',
    summary:
      'Cidades estratégicas como Megido, Hazor, Gezer e Laquis possuíam portas de múltiplas câmaras, muralhas de casamata ou sólidas e túneis de água para resistir a cercos prolongados de impérios equipados com aríetes e rampas.',
    documentedFact:
      'Os relevos assírios da conquista de Laquis (701 a.C.) e a rampa de cerco preservada em Tel Lachish documentam visualmente arqueiros, fundibulários, torres de cerco e defesa das muralhas.',
    historicalInterpretation:
      'O contraste entre a armadura pesada de Golias e a funda de Davi (1 Sm 17) reflete tática militar antiga real: fundibulários experientes lançavam pedras de calcário a altíssima velocidade.',
    openHypothesis:
      'A datação exata das portas de seis câmaras em Megido, Hazor e Gezer (século X a.C. sob Salomão versus século IX a.C. sob os omridas) segue em debate arqueológico ativo.',
    bibleRefs: '1 Sm 17:40–50; 1 Rs 9:15; 2 Cr 32:2–5; Lc 19:43',
    relatedCharacterIds: ['ch-davi', 'ch-salomao', 'ch-ezequias', 'ch-neemias'],
  },
  {
    id: 'we-inst-sinagoga',
    domain: 'Instituições Políticas e Religiosas',
    title: 'Sinagoga, Sinédrio e Administração Romana na Judeia',
    period: 'Período Intertestamentário e Século I',
    testament: 'NT',
    epistemicTag: 'Interpretação histórica',
    summary:
      'Enquanto o Templo centralizava os sacrifícios em Jerusalém, as sinagogas locais serviam para leitura da Torá, ensino e vida comunitária; o Sinédrio atuava como conselho religioso sob supervisão do prefeito romano.',
    documentedFact:
      'A inscrição grega de Teódoto (Jerusalém) e sinagogas escavadas do século I em Magdala, Gamla e Massada confirmam a existência institucional da sinagoga antes de 70 d.C.',
    historicalInterpretation:
      'A rede de sinagogas pela diáspora mediterrânea explicou como Paulo encontrava rapidamente judeus e gentios tementes a Deus ao chegar a cada nova cidade (At 13–19).',
    openHypothesis:
      'A origem precisa da sinagoga (exílio babilônico no séc. VI a.C. versus período helenístico no Egito ptolemaico no séc. III a.C.) permanece uma hipótese histórica aberta.',
    bibleRefs: 'Lc 4:16–21; Jo 11:47; At 5:27–34; 13:14–15; 17:1–2',
    relatedCharacterIds: ['ch-jesus', 'ch-pedro', 'ch-paulo', 'ch-estevao'],
  },
  {
    id: 'we-arq-laquis-siloe',
    domain: 'Arqueologia Bíblica',
    title: 'Túnel de Ezequias, Inscrição de Siloé e Óstracos de Laquis',
    period: 'c. 701–588 a.C.',
    testament: 'AT',
    epistemicTag: 'Fato documentado',
    summary:
      'Engenharia hidráulica e correspondência militar em cacos de cerâmica (óstracos) iluminam os últimos séculos do Reino de Judá diante das invasões assíria e babilônica.',
    documentedFact:
      'O Túnel de Siloé (533 m escavados na rocha em Jerusalém), sua inscrição em paleo-hebraico e as Cartas de Laquis (especialmente o Óstraco IV) são artefatos materiais autênticos e estudados internacionalmente.',
    historicalInterpretation:
      'A Carta IV de Laquis menciona a observação dos sinais de fogo de Laquis e o silêncio de Azeca, ecoando dramaticamente o cerco babilônico descrito em Jeremias 34:7.',
    openHypothesis:
      'A identidade exata do “profeta” mencionado na Carta III de Laquis permanece incerta, embora vários pesquisadores apontem afinidade com o cenário de Jeremias ou Urias (Jr 26).',
    bibleRefs: '2 Rs 20:20; 2 Cr 32:30; Jr 34:7',
    relatedCharacterIds: ['ch-ezequias', 'ch-isaias', 'ch-jeremias'],
  },
  {
    id: 'we-arq-barco-galileia',
    domain: 'Arqueologia Bíblica',
    title: 'Barco da Galileia do Século I e a Economia Pesqueira',
    period: 'c. 50 a.C. – 70 d.C.',
    testament: 'NT',
    epistemicTag: 'Fato documentado',
    summary:
      'Em 1986, durante uma seca no Mar da Galileia, descobriu-se um barco pesqueiro de madeira preservado na lama datado do século I, revelando como pescadores como Pedro, André, Tiago e João trabalhavam.',
    documentedFact:
      'Análises de radiocarbono e cerâmica associada datam o barco de Ginosar entre 100 a.C. e 70 d.C.; mede cerca de 8,2 m de comprimento por 2,3 m de largura, comportando até cerca de 15 pessoas.',
    historicalInterpretation:
      'A embarcação comporta remo, vela e um espaço coberto na popa — tornando tangíveis narrativas como Jesus dormindo na popa sobre uma almofada (Mc 4:38) e a pesca cooperativa entre dois barcos (Lc 5:7).',
    openHypothesis:
      'Não há qualquer evidência de que aquele barco específico tenha pertencido aos apóstolos; ele representa o modelo típico e amplamente usado na Galileia da época.',
    bibleRefs: 'Mt 4:18–22; Mc 4:35–41; Lc 5:1–11; Jo 21:3–8',
    relatedCharacterIds: ['ch-jesus', 'ch-pedro', 'ch-andre', 'ch-joao'],
  },
];
