export { LAB_STUDIES, LAB_CATEGORIES, filterLabStudies } from './bibleLabData';
export type { LabStudy, LabCategoryId } from './bibleLabData';


export interface AtlasLocation {
  id: string;
  name: string;
  region: string;
  x: number; // SVG 0..1000
  y: number; // SVG 0..560
  description: string;
  events: string[];
  refs: string;
}

export const ATLAS_LOCATIONS: AtlasLocation[] = [
  { id: 'roma', name: 'Roma', region: 'Império Romano', x: 105, y: 120, description: 'Capital do império no século I, destino final de Paulo em Atos e sede da igreja que recebeu a Carta aos Romanos.', events: ['Carta aos Romanos', 'Prisão domiciliar de Paulo'], refs: 'At 28:16; Rm 1:7' },
  { id: 'corinto', name: 'Corinto', region: 'Acaia (Grécia)', x: 255, y: 210, description: 'Próspero porto comercial no istmo grego. Igreja diversa onde Paulo ensinou sobre dons, amor e ressurreição.', events: ['2ª viagem missionária', 'Cartas aos Coríntios'], refs: 'At 18:1–18; 1Co 12' },
  { id: 'efeso', name: 'Éfeso', region: 'Ásia Menor', x: 385, y: 205, description: 'Grande centro cultural e comercial da Ásia Menor, onde Paulo permaneceu cerca de três anos ensinando e discipulando.', events: ['Ministério de Paulo e Apolo', 'Carta aos Efésios'], refs: 'At 19; Ef 1–6' },
  { id: 'antioquia', name: 'Antioquia', region: 'Síria', x: 560, y: 210, description: 'Importante base missionária onde os discípulos foram pela primeira vez chamados cristãos.', events: ['Base das viagens de Paulo', 'Igreja multicultural'], refs: 'At 11:26; 13:1–3' },
  { id: 'egito', name: 'Egito', region: 'Norte da África', x: 405, y: 430, description: 'Civilização do Rio Nilo ligada às histórias de Abraão, José, Moisés, ao Êxodo e ao refúgio da família de Jesus.', events: ['Permanência de Israel', 'Êxodo', 'Refúgio de Jesus'], refs: 'Gn 41; Êx 12; Mt 2:14' },
  { id: 'cafarnaum', name: 'Cafarnaum', region: 'Galileia', x: 528, y: 315, description: 'Base principal do ministério de Jesus às margens do Mar da Galileia.', events: ['Ensinos e milagres de Jesus', 'Chamado de pescadores'], refs: 'Mt 4:13; Mc 2:1' },
  { id: 'galileia', name: 'Mar da Galileia', region: 'Galileia', x: 542, y: 325, description: 'Grande lago de água doce (cerca de 21 km de extensão) atravessado pelo Rio Jordão.', events: ['Acalma a tempestade', 'Sermão na região'], refs: 'Mc 4:35–41' },
  { id: 'nazare', name: 'Nazaré', region: 'Galileia', x: 505, y: 332, description: 'Pequena vila galileia onde Jesus cresceu e anunciou o início do seu ministério público.', events: ['Infância de Jesus', 'Leitura de Isaías 61'], refs: 'Lc 2:51; Lc 4:16' },
  { id: 'samaria', name: 'Samaria / Sicar', region: 'Samaria', x: 508, y: 358, description: 'Região central entre Galileia e Judeia, cenário de João 4 e da expansão missionária descrita em Atos 8.', events: ['Mulher samaritana', 'Evangelização por Filipe'], refs: 'Jo 4:4–7; At 8:5' },
  { id: 'jordao', name: 'Rio Jordão', region: 'Vale do Jordão', x: 540, y: 368, description: 'Principal rio da terra bíblica, ligando o Mar da Galileia ao Mar Morto.', events: ['Travessia de Josué', 'Batismo de Jesus'], refs: 'Js 3:14; Mt 3:13' },
  { id: 'jerico', name: 'Jericó', region: 'Vale do Jordão', x: 530, y: 382, description: 'Uma das cidades mais antigas do mundo, próxima ao Mar Morto.', events: ['Conquista de Canaã', 'Encontro com Zaqueu'], refs: 'Js 6; Lc 19:1–10' },
  { id: 'jerusalem', name: 'Jerusalém', region: 'Judeia', x: 504, y: 388, description: 'Centro espiritual, histórico e teológico de Israel; local do Templo, da cruz, da ressurreição e do Pentecostes.', events: ['Davi e Salomão', 'Morte e ressurreição', 'Atos 2'], refs: '2Sm 5; Lc 24; At 2' },
  { id: 'belem', name: 'Belém', region: 'Judeia', x: 502, y: 400, description: 'Pequena cidade ao sul de Jerusalém, terra de Davi e local do nascimento de Jesus.', events: ['Nascimento de Jesus', 'História de Rute'], refs: 'Rt 1; Mq 5:2; Lc 2:4' },
  { id: 'mar_morto', name: 'Mar Morto', region: 'Judeia / Transjordânia', x: 538, y: 408, description: 'Lago hipersalino no ponto mais baixo da superfície terrestre; nas cavernas próximas foram achados os Manuscritos de Qumran.', events: ['Manuscritos do Mar Morto'], refs: 'Gn 14:3' },
  { id: 'assiria', name: 'Assíria (Nínive)', region: 'Mesopotâmia Norte', x: 715, y: 195, description: 'Potência militar que derrotou o Reino do Norte (Israel) em 722 a.C. e destino da pregação de Jonas.', events: ['Pregação de Jonas', 'Queda de Samaria'], refs: 'Jn 3; 2Rs 17' },
  { id: 'babilonia', name: 'Babilônia', region: 'Mesopotâmia Sul', x: 785, y: 295, description: 'Império às margens do Eufrates que conquistou Jerusalém em 586 a.C. e acolheu judeus exilados como Daniel e Ezequiel.', events: ['Exílio babilônico', 'Visões de Daniel'], refs: '2Rs 25; Dn 1' },
  { id: 'persia', name: 'Pérsia (Susa)', region: 'Oriente', x: 895, y: 290, description: 'Império que venceu a Babilônia (539 a.C.) e permitiu o retorno de Judá e a reconstrução do templo; cenário de Ester.', events: ['Édito de Ciro', 'História de Ester'], refs: 'Ed 1; Et 1' },
];

export interface AtlasRoute {
  id: string;
  name: string;
  period: string;
  distanceApprox: string;
  summary: string;
  stops: string[]; // location ids
  color: string;
}

export const ATLAS_ROUTES: AtlasRoute[] = [
  { id: 'rt-abraao', name: 'Viagens de Abraão', period: 'c. 2000 a.C. (aprox.)', distanceApprox: '~1.600 km', summary: 'Da Mesopotâmia até a terra prometida de Canaã, com breve passagem pelo Egito.', stops: ['babilonia', 'assiria', 'antioquia', 'samaria', 'egito'], color: '#B08427' },
  { id: 'rt-exodo', name: 'Êxodo', period: 'Data debatida (séc. XV ou XIII a.C.)', distanceApprox: '~500 km', summary: 'Libertação do Egito em direção ao Sinai e à fronteira de Canaã.', stops: ['egito', 'belem', 'mar_morto', 'jordao'], color: '#0E7490' },
  { id: 'rt-deserto', name: 'Jornada pelo deserto', period: '40 anos (registro bíblico)', distanceApprox: 'Variável', summary: 'Período de formação da aliança, leis e organização do povo antes de entrar em Canaã.', stops: ['egito', 'mar_morto', 'jerico'], color: '#9A3412' },
  { id: 'rt-conquista', name: 'Conquista de Canaã', period: 'Período de Josué', distanceApprox: '~280 km', summary: 'Travessia do Jordão, entrada em Jericó e estabelecimento das tribos.', stops: ['jordao', 'jerico', 'jerusalem', 'samaria', 'galileia'], color: '#4338CA' },
  { id: 'rt-reinos', name: 'Reinos de Israel e Judá', period: 'c. 930–586 a.C.', distanceApprox: 'Regional', summary: 'Reino do Norte centrado em Samaria e Reino do Sul centrado em Jerusalém.', stops: ['samaria', 'jerusalem', 'belem', 'assiria'], color: '#0F766E' },
  { id: 'rt-exilio', name: 'Exílio e retorno', period: '605–445 a.C.', distanceApprox: '~1.400 km', summary: 'Deportação para a Babilônia e retorno sob permissão da Pérsia para reconstruir Jerusalém.', stops: ['jerusalem', 'babilonia', 'persia', 'jerusalem'], color: '#7C2D12' },
  { id: 'rt-jesus', name: 'Viagens de Jesus', period: 'c. 4 a.C.–30/33 d.C.', distanceApprox: '~600 km', summary: 'Ministério entre a Galileia, Samaria e Judeia, culminando na cruz e ressurreição em Jerusalém.', stops: ['belem', 'egito', 'nazare', 'cafarnaum', 'samaria', 'jerico', 'jerusalem'], color: '#B45309' },
  { id: 'rt-paulo', name: 'Viagens missionárias de Paulo', period: 'c. 46–62 d.C.', distanceApprox: '~4.500+ km', summary: 'Expansão do evangelho da Antioquia pela Ásia Menor, Grécia e até Roma.', stops: ['jerusalem', 'antioquia', 'efeso', 'corinto', 'roma'], color: '#1E40AF' },
];

export type EpistemicLabel =
  | 'Registro bíblico'
  | 'Evidência histórica'
  | 'Evidência arqueológica'
  | 'Reconstrução provável'
  | 'Hipótese discutida';

export const WORLD_ARTICLES: Array<{
  id: string;
  section: 'História' | 'Arqueologia' | 'Cultura' | 'Política e sociedade';
  title: string;
  classification: EpistemicLabel;
  summary: string;
  details: string;
}> = [
  { id: 'wa-1', section: 'História', title: 'Impérios que moldaram o mundo bíblico', classification: 'Evidência histórica', summary: 'Egito, Assíria, Babilônia, Pérsia, Grécia e Roma influenciaram diretamente a língua, política e rotina de Israel.', details: 'Cada império trouxe desafios e contextos específicos: do exílio babilônico (que deu origem às sinagogas) ao idioma grego koiné e às estradas romanas que facilitaram a missão da Igreja.' },
  { id: 'wa-2', section: 'Arqueologia', title: 'Manuscritos do Mar Morto (Qumran)', classification: 'Evidência arqueológica', summary: 'Encontrados a partir de 1947, preservaram cópias antigas de livros do AT (como o grande rolo de Isaías).', details: 'Demonstraram notável cuidado dos copistas na transmissão do texto bíblico ao longo de séculos, embora pequenas variantes de grafia sejam normalmente registradas em notas de rodapé acadêmicas.' },
  { id: 'wa-3', section: 'Arqueologia', title: 'Estela de Tel Dan', classification: 'Evidência arqueológica', summary: 'Inscrição aramaica do séc. IX a.C. que menciona a “Casa de Davi”.', details: 'Constitui importante confirmação extrabíblica de que Davi foi reconhecido como fundador dinástico de Judá.' },
  { id: 'wa-4', section: 'Cultura', title: 'Sinagogas e rotina comunitária no séc. I', classification: 'Reconstrução provável', summary: 'Espaços locais de leitura da Torá, oração e ensino comunitário onde Jesus e Paulo frequentemente ensinavam.', details: 'A vida cotidiana girava em torno da família estendida, da agricultura, dos mercados e da hospitalidade como dever sagrado.' },
  { id: 'wa-5', section: 'Política e sociedade', title: 'Autoridades romanas e o Sinédrio', classification: 'Registro bíblico', summary: 'Na Judeia do primeiro século, Roma controlava tributos e execuções capitais, enquanto lideranças judaicas regiam temas religiosos locais.', details: 'Compreender essa tensão explica perguntas como a do imposto a César (Mt 22:17) e o julgamento de Jesus.' },
  { id: 'wa-6', section: 'História', title: 'Data exata do Êxodo', classification: 'Hipótese discutida', summary: 'Estudiosos cristãos e historiadores debatem entre uma data mais antiga (~1446 a.C.) e uma mais tardia (~1260 a.C.).', details: 'O Tevok distingue fatos bíblicos confirmados de debates cronológicos ainda em aberto, sem apresentar hipóteses como certezas absolutas.' },
  { id: 'wa-7', section: 'Arqueologia', title: 'Cilindro de Ciro', classification: 'Evidência arqueológica', summary: 'Artefato persa do séc. VI a.C. que confirma a política de Ciro de permitir o retorno de povos exilados e a restauração de templos.', details: 'Ilustra perfeitamente o cenário histórico descrito em Esdras 1:1–4 quando Judá retorna da Babilônia.' },
  { id: 'wa-8', section: 'Arqueologia', title: 'Pedra de Pôncio Pilatos', classification: 'Evidência arqueológica', summary: 'Inscrição em pedra encontrada em Cesareia Marítima em 1961 identificando Pilatos como prefeito da Judeia.', details: 'Confirma diretamente a atuação histórica do governador romano mencionado nos quatro Evangelhos.' },
  { id: 'wa-9', section: 'Arqueologia', title: 'Inscrição de Siloé', classification: 'Evidência arqueológica', summary: 'Texto hebraico antigo gravado no túnel construído em Jerusalém para abastecer a cidade em tempos de cerco.', details: 'Conecta-se à obra hidráulica atribuída ao rei Ezequias em 2 Reis 20:20 e 2 Crônicas 32:30.' },
  { id: 'wa-10', section: 'Cultura', title: 'Festas bíblicas de Israel', classification: 'Registro bíblico', summary: 'Páscoa, Pentecostes e Tabernáculos estruturavam o calendário espiritual e lembravam as grandes obras de Deus.', details: 'No Novo Testamento, Cristo dá sentido pleno à Páscoa (cordeiro redentor) e o Espírito é derramado exatamente no Pentecostes.' },
  { id: 'wa-11', section: 'Cultura', title: 'Casamento e hospitalidade no Oriente Antigo', classification: 'Reconstrução provável', summary: 'Noivado (desposório) possuía força legal séria, e negar água ou abrigo a um viajante era desonra grave.', details: 'Ajuda a compreender José e Maria em Mateus 1 e o valor do pedido de água de Jesus em João 4.' },
  { id: 'wa-12', section: 'Política e sociedade', title: 'Fariseus, saduceus, essênios e zelotes', classification: 'Evidência histórica', summary: 'Grupos judaicos do séc. I possuíam leituras bem distintas sobre a Lei, o templo e a dominação romana.', details: 'Conhecer essas diferenças esclarece os debates de Jesus nos Evangelhos sobre ressurreição, tradição oral e impostos.' },
  { id: 'wa-13', section: 'Política e sociedade', title: 'Estradas romanas e a Pax Romana', classification: 'Evidência histórica', summary: 'A rede de estradas e a relativa estabilidade de viagens facilitaram o avanço rápido das cartas e missões cristãs.', details: 'Isso ajuda a entender o contexto de Gálatas 4:4 (“vinda a plenitude dos tempos”).' },
  { id: 'wa-14', section: 'História', title: 'A Septuaginta (LXX)', classification: 'Evidência histórica', summary: 'Tradução grega do Antigo Testamento feita entre os séculos III e II a.C. em Alexandria.', details: 'Foi amplamente usada pelos primeiros cristãos fora da Palestina e explica várias citações do AT no Novo Testamento.' },
  { id: 'wa-15', section: 'Arqueologia', title: 'Piscina de Siloé e Tanque de Betesda', classification: 'Evidência arqueológica', summary: 'Escavações em Jerusalém confirmaram ambos os tanques descritos com precisão no Evangelho de João.', details: 'O Tanque de Betesda com cinco alpendres (Jo 5:2) e a Piscina de Siloé do século I (Jo 9:7) mostram conhecimento topográfico direto da cidade antes de 70 d.C.' },
  { id: 'wa-16', section: 'Cultura', title: 'Rabi, discípulo e o ensino oral na Galileia', classification: 'Reconstrução provável', summary: 'Discípulos caminhavam literalmente com o mestre, memorizavam suas parábolas e imitavam sua prática de vida.', details: 'Quando Jesus chama pescadores dizendo “Segue-me” em Mateus 4:19, Ele rompe o modelo elitista comum e acolhe pessoas simples.' },
  { id: 'wa-17', section: 'Política e sociedade', title: 'Cidadania romana e o direito de apelar a César', classification: 'Evidência histórica', summary: 'Poucos habitantes das províncias possuíam cidadania romana, que garantia proteção contra açoites arbitrários e direito a julgamento imperial.', details: 'Isso explica a reação dos magistrados em Filipos (Atos 16:37–39) e a viagem final de Paulo até Roma (Atos 25:11).' },
  { id: 'wa-18', section: 'História', title: 'O Templo de Zorobabel e a ampliação de Herodes', classification: 'Evidência histórica', summary: 'Reconstruído após o exílio e monumentalmente ampliado por Herodes, o Grande, era o centro da adoração judaica no tempo de Jesus.', details: 'Suas enormes pedras impressionavam os discípulos (Marcos 13:1–2) antes da destruição ocorrida no ano 70 d.C.' },
];

export const TIMELINE_EVENTS = [
  { id: 'tl-1', period: 'c. 2000 a.C. (aprox.)', title: 'Patriarcas (Abraão, Isaque e Jacó)', uncertainty: 'Datas aproximadas', ref: 'Gênesis 12–50' },
  { id: 'tl-2', period: 'séc. XV ou XIII a.C.', title: 'Êxodo e Aliança no Sinai', uncertainty: 'Cronologia debatida', ref: 'Êxodo 1–24' },
  { id: 'tl-3', period: 'c. 1010–970 a.C.', title: 'Reinado de Davi e centralidade em Jerusalém', uncertainty: 'Alta convergência histórica', ref: '2 Samuel 5' },
  { id: 'tl-4', period: '722 a.C.', title: 'Queda de Samaria (Império Assírio)', uncertainty: 'Data bem estabelecida', ref: '2 Reis 17' },
  { id: 'tl-5', period: '586 a.C.', title: 'Destruição do Templo e Exílio na Babilônia', uncertainty: 'Data bem estabelecida', ref: '2 Reis 25' },
  { id: 'tl-6', period: '539 a.C.', title: 'Édito de Ciro e início do retorno', uncertainty: 'Data bem estabelecida', ref: 'Esdras 1' },
  { id: 'tl-7', period: 'c. 4 a.C.–30/33 d.C.', title: 'Vida, cruz e ressurreição de Jesus Cristo', uncertainty: 'Pequena margem no ano exato', ref: 'Mateus 1–28' },
  { id: 'tl-8', period: 'c. 30/33 d.C.', title: 'Pentecostes e nascimento da Igreja', uncertainty: 'Vinculado ao ano da Páscoa', ref: 'Atos 2' },
  { id: 'tl-9', period: 'c. 46–62 d.C.', title: 'Viagens missionárias e cartas paulinas', uncertainty: 'Margem de 1–2 anos', ref: 'Atos 13–28' },
  { id: 'tl-10', period: 'c. 1050 a.C.', title: 'Início da monarquia (Saul)', uncertainty: 'Datas aproximadas', ref: '1 Samuel 9–10' },
  { id: 'tl-11', period: 'c. 970–930 a.C.', title: 'Reinado de Salomão e primeiro Templo', uncertainty: 'Alta convergência histórica', ref: '1 Reis 6–8' },
  { id: 'tl-12', period: 'c. 930 a.C.', title: 'Divisão dos reinos (Israel e Judá)', uncertainty: 'Alta convergência histórica', ref: '1 Reis 12' },
  { id: 'tl-13', period: 'c. 445 a.C.', title: 'Reconstrução dos muros por Neemias', uncertainty: 'Data bem estabelecida', ref: 'Neemias 1–6' },
  { id: 'tl-14', period: 'c. 400–4 a.C.', title: 'Período intertestamentário', uncertainty: 'Fontes históricas externas', ref: 'Malaquias 4; Mateus 1' },
  { id: 'tl-15', period: '70 d.C.', title: 'Destruição do Segundo Templo em Jerusalém', uncertainty: 'Data bem estabelecida', ref: 'Lucas 21:5–6' },
  { id: 'tl-16', period: 'c. 90–96 d.C.', title: 'Escritos finais de João e Apocalipse', uncertainty: 'Margem histórica pequena', ref: 'Apocalipse 1–22' },
  { id: 'tl-17', period: 'c. 1400–1200 a.C.', title: 'Entrada em Canaã e período dos Juízes', uncertainty: 'Cronologia aproximada', ref: 'Josué 1–24; Juízes 2' },
  { id: 'tl-18', period: 'c. 870–750 a.C.', title: 'Ministério profético de Elias, Eliseu, Amós e Oséias', uncertainty: 'Alta convergência histórica', ref: '1 Reis 17; Amós 1' },
  { id: 'tl-19', period: 'c. 49 d.C.', title: 'Concílio de Jerusalém sobre os gentios', uncertainty: 'Margem de 1 ano', ref: 'Atos 15:1–29' },
  { id: 'tl-20', period: 'c. 64–67 d.C.', title: 'Martírio de Pedro e Paulo em Roma', uncertainty: 'Tradição histórica primitiva', ref: '2 Timóteo 4:6–8; 2 Pedro 1:14' },
];

export interface BiblePerson {
  id: string;
  name: string;
  testament: 'AT' | 'NT';
  period: string;
  family: string;
  role: string;
  summary?: string;
  refs: string;
}

export const BIBLE_PEOPLE: BiblePerson[] = [
  { id: 'p-1', name: 'Abraão', testament: 'AT', period: 'Patriarcas', family: 'Esposa: Sara; Filho: Isaque', role: 'Patriarca chamado pela fé para ser bênção a todas as famílias da terra.', summary: 'Deixou Ur e Harã confiando na promessa divina de descendência, terra e bênção universal cumprida em Cristo.', refs: 'Gênesis 12–25; Hebreus 11:8' },
  { id: 'p-2', name: 'Moisés', testament: 'AT', period: 'Êxodo e Sinai', family: 'Irmãos: Arão e Miriã; Esposa: Zípora', role: 'Libertador, profeta e legislador que conduziu Israel na saída do Egito.', summary: 'Recebeu a revelação do nome de Deus na sarça ardente e mediou a Aliança no Sinai com mansidão.', refs: 'Êxodo 2–15; Deuteronômio 34' },
  { id: 'p-3', name: 'Davi', testament: 'AT', period: 'Monarquia Unida', family: 'Pai: Jessé; Filho: Salomão', role: 'Pastor, rei e salmista que compôs orações profundas de fé e arrependimento.', summary: 'Homem segundo o coração de Deus cuja linhagem recebeu a promessa do Messias eterno.', refs: '1 Samuel 16–31; Salmos 23; Atos 13:22' },
  { id: 'p-4', name: 'Mulher samaritana', testament: 'NT', period: 'Ministério de Jesus', family: 'Moradora de Sicar (nome não registrado)', role: 'Protagonista de João 4; tornou-se testemunha de Cristo em sua cidade.', summary: 'Recebeu a revelação de Jesus sobre a água viva e a adoração em espírito e em verdade.', refs: 'João 4:1–42' },
  { id: 'p-5', name: 'Pedro (Simão)', testament: 'NT', period: 'Igreja Primitiva', family: 'Irmão: André', role: 'Pescador da Galileia, pregador de Pentecostes e autor de duas cartas gerais.', summary: 'Restaurado por Jesus após negá-Lo, liderou a abertura do evangelho tanto a judeus quanto a gentios.', refs: 'Mateus 4:18; Atos 2; 1 Pedro 1' },
  { id: 'p-6', name: 'Paulo (Saulo de Tarso)', testament: 'NT', period: 'Missões Apostólicas', family: 'Cidadão romano e fariseu educado aos pés de Gamaliel', role: 'Apóstolo aos gentios, missionário e autor de cartas fundamentais do NT.', summary: 'Convertido no caminho de Damasco, plantou igrejas por todo o Mediterrâneo exaltando a graça de Cristo.', refs: 'Atos 9–28; Romanos 1; Filipenses 3' },
  { id: 'p-7', name: 'Priscila e Áquila', testament: 'NT', period: 'Missões Apostólicas', family: 'Casal cooperador de Paulo', role: 'Fazedores de tendas que hospedavam igreja em casa e instruíram Apolo com mansidão.', summary: 'Arriscaram a própria vida pelo evangelho e mostraram a força do discipulado no lar.', refs: 'Atos 18:2, 26; Romanos 16:3' },
  { id: 'p-8', name: 'Timóteo', testament: 'NT', period: 'Igreja Pós-Pentecostes', family: 'Mãe: Eunice; Avó: Loide', role: 'Jovem pastor e discípulo de Paulo, orientado a ensinar com fidelidade e exemplo.', summary: 'Instruído nas Escrituras desde a infância, cuidou da igreja em Éfeso em tempos de falsa doutrina.', refs: 'Atos 16:1; 1 Timóteo 4:12; 2 Timóteo 3:14–15' },
  { id: 'p-9', name: 'Noé', testament: 'AT', period: 'Origens', family: 'Filhos: Sem, Cam e Jafé', role: 'Homem justo que caminhou com Deus e construiu a arca pela fé diante do dilúvio.', summary: 'Sinal da paciência e da preservação divina, recebendo a aliança simbolizada pelo arco-íris.', refs: 'Gênesis 6–9; Hebreus 11:7' },
  { id: 'p-10', name: 'Sara', testament: 'AT', period: 'Patriarcas', family: 'Esposo: Abraão; Filho: Isaque', role: 'Mãe da promessa que creu na fidelidade de Deus mesmo na velhice.', summary: 'Apesar do riso inicial de incredulidade, tornou-se exemplo de confiança no Deus que cumpre impossíveis.', refs: 'Gênesis 17–21; Hebreus 11:11' },
  { id: 'p-11', name: 'Isaque', testament: 'AT', period: 'Patriarcas', family: 'Pais: Abraão e Sara; Esposa: Rebeca', role: 'Filho da promessa e pacificador que reabriu poços sem buscar contendas.', summary: 'Submisso no Monte Moriá, prefigurou a entrega sacrificial e perpetuou a aliança abraâmica.', refs: 'Gênesis 22–26; Romanos 9:7' },
  { id: 'p-12', name: 'Jacó (Israel)', testament: 'AT', period: 'Patriarcas', family: 'Pais: Isaque e Rebeca; 12 filhos', role: 'Patriarca transformado após lutar com Deus e pai das doze tribos de Israel.', summary: 'De suplantador astuto a homem quebrantado que aprendeu a depender exclusivamente da bênção divina.', refs: 'Gênesis 27–35; Gênesis 49' },
  { id: 'p-13', name: 'José do Egito', testament: 'AT', period: 'Patriarcas', family: 'Pai: Jacó; Mãe: Raquel; Filhos: Efraim e Manassés', role: 'Jovem fiel que superou traição, escravidão e prisão para salvar nações da fome.', summary: 'Perdoou seus irmãos reconhecendo que Deus transformou o mal planejado em livramento.', refs: 'Gênesis 37–50' },
  { id: 'p-14', name: 'Josué', testament: 'AT', period: 'Conquista de Canaã', family: 'Pai: Num (tribo de Efraim)', role: 'Auxiliar fiel de Moisés e comandante que conduziu Israel na travessia do Jordão.', summary: 'Encorajado a meditar dia e noite na Palavra, reafirmou: “Eu e a minha casa serviremos ao Senhor.”', refs: 'Josué 1–24' },
  { id: 'p-15', name: 'Raabe', testament: 'AT', period: 'Conquista de Canaã', family: 'Moradora de Jericó; ancestral de Davi e Jesus', role: 'Mulher gentia que reconheceu o Deus vivo, abrigou os espias e entrou na genealogia do Messias.', summary: 'Sua fé ativa salvou sua família e mostra que a graça acolhe quem crê em qualquer origem.', refs: 'Josué 2; Mateus 1:5; Tiago 2:25' },
  { id: 'p-16', name: 'Débora', testament: 'AT', period: 'Juízes', family: 'Esposa de Lapidote', role: 'Profetisa e juíza que encorajou Baraque e celebrou a libertação de Israel.', summary: 'Liderou com sabedoria espiritual e discernimento público em tempos de opressão.', refs: 'Juízes 4–5' },
  { id: 'p-17', name: 'Gideão', testament: 'AT', period: 'Juízes', family: 'Pai: Joás (tribo de Manassés)', role: 'Juiz chamado no lagar para liderar trezentos homens contra os midianitas.', summary: 'Sua vitória com cântaros e tochas ensinou que a glória do livramento pertence somente ao Senhor.', refs: 'Juízes 6–8; Hebreus 11:32' },
  { id: 'p-18', name: 'Rute', testament: 'AT', period: 'Juízes', family: 'Sogra: Noemi; Esposo: Boaz; Bisneto: Davi', role: 'Moabita leal cuja fé humilde a colocou na linhagem direta de Jesus Cristo.', summary: 'Sua declaração a Noemi (“o teu Deus será o meu Deus”) retrata fidelidade pactual e acolhimento redentor.', refs: 'Rute 1–4; Mateus 1:5' },
  { id: 'p-19', name: 'Ana', testament: 'AT', period: 'Transição para Monarquia', family: 'Esposo: Elcana; Filho: Samuel', role: 'Mulher de oração perseverante que consagrou seu filho ao serviço do Senhor.', summary: 'Seu cântico de exaltação em 1 Samuel 2 antecipa temas centrais do Magnificat de Maria.', refs: '1 Samuel 1–2' },
  { id: 'p-20', name: 'Samuel', testament: 'AT', period: 'Transição para Monarquia', family: 'Pais: Elcana e Ana', role: 'Último juiz e grande profeta que ungiu Saul e Davi.', summary: 'Desde menino ouviu a voz de Deus no santuário e ensinou que obedecer é melhor do que sacrificar.', refs: '1 Samuel 3–16' },
  { id: 'p-21', name: 'Jônatas', testament: 'AT', period: 'Monarquia Unida', family: 'Pai: Rei Saul; Amigo: Davi', role: 'Príncipe corajoso e leal que protegeu Davi colocando o propósito de Deus acima do próprio trono.', summary: 'Modelo bíblico de amizade abnegada, coragem na fé e humildade diante da vontade divina.', refs: '1 Samuel 14; 1 Samuel 18–20' },
  { id: 'p-22', name: 'Salomão', testament: 'AT', period: 'Monarquia Unida', family: 'Pais: Davi e Bate-Seba', role: 'Rei que pediu sabedoria para governar e edificou o primeiro Templo em Jerusalém.', summary: 'Ligado à literatura sapiencial (Provérbios, Eclesiastes), mas alertado pelas consequências do coração dividido.', refs: '1 Reis 3–11; Provérbios 1' },
  { id: 'p-23', name: 'Elias', testament: 'AT', period: 'Reino Dividido', family: 'Tesbita de Gileade', role: 'Profeta intrépido que confrontou a idolatria de Baal no Monte Carmelo.', summary: 'Também experimentou desânimo no deserto, onde Deus o renovou com cuidado e voz mansa e delicada.', refs: '1 Reis 17–19; Tiago 5:17' },
  { id: 'p-24', name: 'Eliseu', testament: 'AT', period: 'Reino Dividido', family: 'Pai: Safate; discípulo de Elias', role: 'Profeta sucessor de Elias cujo ministério manifestou cura, provisão e compaixão.', summary: 'Atendeu viúvas, curou Naamã e mostrou que a bênção de Deus alcança até estrangeiros.', refs: '2 Reis 2–13; Lucas 4:27' },
  { id: 'p-25', name: 'Ezequias', testament: 'AT', period: 'Reino de Judá', family: 'Pai: Acaz; Filho: Manassés', role: 'Rei reformador que restaurou o culto e confiou em Deus diante do cerco assírio.', summary: 'Construiu o túnel de Siloé e recorreu à oração em vez do pânico quando Senaqueribe ameaçou Jerusalém.', refs: '2 Reis 18–20; Isaías 37' },
  { id: 'p-26', name: 'Josias', testament: 'AT', period: 'Reino de Judá', family: 'Pai: Amom; Avô: Manassés', role: 'Jovem rei que redescobriu o Livro da Lei no Templo e promoveu profundo avivamento.', summary: 'Voltou-se para o Senhor de todo o coração e restaurou a Páscoa em fidelidade às Escrituras.', refs: '2 Reis 22–23' },
  { id: 'p-27', name: 'Isaías', testament: 'AT', period: 'Profetas Pré-Exílicos', family: 'Pai: Amoz', role: 'Profeta que contemplou a santidade de Deus e anunciou o Servo Sofredor.', summary: 'Suas profecias sobre o Emanuel e sobre o sacrifício vicário do Messias ecoam em todo o Novo Testamento.', refs: 'Isaías 6; Isaías 53; João 12:41' },
  { id: 'p-28', name: 'Jeremias', testament: 'AT', period: 'Queda de Jerusalém', family: 'Pai: Hilquias (família sacerdotal)', role: 'Profeta chamado desde a juventude para anunciar arrependimento e a Nova Aliança.', summary: 'Mesmo em lágrimas e rejeição, proclamou a promessa da lei gravada no coração humano.', refs: 'Jeremias 1; Jeremias 31:31–34' },
  { id: 'p-29', name: 'Ezequiel', testament: 'AT', period: 'Exílio Babilônico', family: 'Pai: Buzi (sacerdote exilado)', role: 'Profeta entre os exilados na Babilônia que anunciou um coração novo e o vale de ossos secos.', summary: 'Apontou para a restauração espiritual operada pelo Espírito de Deus em meio ao cativeiro.', refs: 'Ezequiel 36–37' },
  { id: 'p-30', name: 'Daniel', testament: 'AT', period: 'Exílio e Pérsia', family: 'Jovem nobre de Judá levado à Babilônia', role: 'Estadista íntegro e profeta fiel na oração diante de reinos pagãos.', summary: 'Permaneceu incorruptível na corte babilônica e persa, testificando da soberania eterna de Deus.', refs: 'Daniel 1–6; Daniel 9' },
  { id: 'p-31', name: 'Ester', testament: 'AT', period: 'Império Persa', family: 'Tutor e primo: Mardoqueu', role: 'Rainha judia em Susã que arriscou a vida para livrar seu povo da destruição.', summary: 'Agindo com oração, jejum e sabedoria para “tal tempo como este”, tornou-se instrumento de livramento.', refs: 'Ester 2–9' },
  { id: 'p-32', name: 'Esdras', testament: 'AT', period: 'Retorno do Exílio', family: 'Linhagem sacerdotal de Arão', role: 'Escriba dedicado a estudar, praticar e ensinar a Palavra ao povo restaurado.', summary: 'Liderou uma reforma centrada na leitura pública explicada das Escrituras em Jerusalém.', refs: 'Esdras 7–10; Neemias 8' },
  { id: 'p-33', name: 'Neemias', testament: 'AT', period: 'Retorno do Exílio', family: 'Pai: Hacalias; copeiro real', role: 'Governador e construtor que liderou a reconstrução dos muros de Jerusalém em 52 dias.', summary: 'Uniu oração constante, planejamento prático e coragem diante de oposição externa e injustiça interna.', refs: 'Neemias 1–6' },
  { id: 'p-34', name: 'Jó', testament: 'AT', period: 'Literatura Sapiencial', family: 'Morador da terra de Uz', role: 'Homem íntegro provado por perdas extremas que manteve comunhão sincera com Deus.', summary: 'Sua jornada desmonta respostas fáceis sobre a dor e culmina em contemplação reverente do Criador.', refs: 'Jó 1–2; Jó 42; Tiago 5:11' },
  { id: 'p-35', name: 'João Batista', testament: 'NT', period: 'Transição para o Evangelho', family: 'Pais: Zacarias e Isabel', role: 'Precursor que preparou o caminho para Jesus e O apontou como o Cordeiro de Deus.', summary: 'Resumiu sua vocação humilde dizendo: “Importa que ele cresça e que eu diminua.”', refs: 'Lucas 1; Mateus 3; João 1:29' },
  { id: 'p-36', name: 'Maria (mãe de Jesus)', testament: 'NT', period: 'Encarnação e Igreja', family: 'Esposo: José de Nazaré', role: 'Serva humilde de Nazaré escolhida para gerar o Filho de Deus pelo Espírito Santo.', summary: 'Acolheu o chamado com fé (“faça-se em mim segundo a tua palavra”) e perseverou em oração em Atos.', refs: 'Lucas 1–2; João 19:25; Atos 1:14' },
  { id: 'p-37', name: 'José de Nazaré', testament: 'NT', period: 'Infância de Jesus', family: 'Esposa: Maria; linhagem de Davi', role: 'Carpinteiro justo que protegeu Maria e Jesus na fuga ao Egito e em Nazaré.', summary: 'Ensinou a Jesus o ofício manual e obedeceu prontamente à direção divina em silêncio fiel.', refs: 'Mateus 1–2; Lucas 2' },
  { id: 'p-38', name: 'João (o apóstolo)', testament: 'NT', period: 'Evangelhos e Ásia', family: 'Pai: Zebedeu; Irmão: Tiago', role: 'O “discípulo a quem Jesus mais amava”, autor do quarto Evangelho, três epístolas e Apocalipse.', summary: 'Uniu profundidade cristológica (“o Verbo se fez carne”) ao chamado incessante ao amor fraternal.', refs: 'João 1; João 21; 1 João 4; Apocalipse 1' },
  { id: 'p-39', name: 'Mateus (Levi)', testament: 'NT', period: 'Ministério de Jesus', family: 'Pai: Alfeu', role: 'Cobrador de impostos chamado à mesa da graça e autor do primeiro Evangelho.', summary: 'Conectou profundamente o Antigo Testamento à pessoa de Jesus como o Messias prometido.', refs: 'Mateus 9:9–13; Lucas 5:27' },
  { id: 'p-40', name: 'Tomé', testament: 'NT', period: 'Evangelhos', family: 'Apóstolo chamado Dídimo', role: 'Discípulo sincero que expressou dúvidas e proferiu uma das mais altas confissões do NT.', summary: 'Ao ver o Senhor ressuscitado, declarou: “Senhor meu e Deus meu!”', refs: 'João 11:16; João 20:24–29' },
  { id: 'p-41', name: 'Maria Madalena', testament: 'NT', period: 'Evangelhos', family: 'Natural de Magdala (Galileia)', role: 'Discípula fiel presente na cruz e primeira testemunha do Jesus ressuscitado.', summary: 'Liberta de grave opressão por Jesus, tornou-se mensageira da ressurreição aos apóstolos.', refs: 'Lucas 8:2; João 20:1–18' },
  { id: 'p-42', name: 'Marta e Maria de Betânia', testament: 'NT', period: 'Evangelhos', family: 'Irmão: Lázaro', role: 'Irmãs que acolhiam Jesus em seu lar e representavam serviço e contemplação.', summary: 'Em João 11, experimentaram a compaixão de Jesus e O confessaram como a ressurreição e a vida.', refs: 'Lucas 10:38–42; João 11' },
  { id: 'p-43', name: 'Nicodemos', testament: 'NT', period: 'Evangelhos', family: 'Fariseu e membro do Sinédrio', role: 'Mestre em Israel que buscou Jesus à noite para ouvir sobre o novo nascimento.', summary: 'De passos tímidos à noite a defensor de Jesus e responsável por honrar Seu sepultamento.', refs: 'João 3:1–21; João 7:50; João 19:39' },
  { id: 'p-44', name: 'Zaqueu', testament: 'NT', period: 'Evangelhos', family: 'Chefe dos publicanos em Jericó', role: 'Homem transformado por um encontro inesperado com Jesus em sua própria casa.', summary: 'Sua conversão gerou restituição generosa imediata, provando mudança real de coração.', refs: 'Lucas 19:1–10' },
  { id: 'p-45', name: 'Estêvão', testament: 'NT', period: 'Igreja Primitiva', family: 'Um dos sete diáconos em Jerusalém', role: 'Homem cheio de fé e do Espírito Santo, primeiro mártir cristão em Atos.', summary: 'Pregou uma síntese panorâmica do AT e perdoou seus algozes à semelhança de Jesus.', refs: 'Atos 6–7' },
  { id: 'p-46', name: 'Filipe (o evangelista)', testament: 'NT', period: 'Expansão da Igreja', family: 'Pai de quatro filhas profetisas', role: 'Diácono e evangelista que anunciou Cristo em Samaria e ao eunuco etíope.', summary: 'Mostrou sensibilidade ao Espírito para ir de multidões a um único viajante sedento pela Palavra.', refs: 'Atos 8:5–40; Atos 21:8–9' },
  { id: 'p-47', name: 'Barnabé', testament: 'NT', period: 'Expansão da Igreja', family: 'Levita de Chipre (José); primo de Marcos', role: 'Conhecido como “filho da consolação”, acolheu Saulo recém-convertido e encorajou João Marcos.', summary: 'Exemplo de generosidade financeira e olhar restaurador na formação de novos líderes.', refs: 'Atos 4:36; Atos 9:27; Atos 11:22–26' },
  { id: 'p-48', name: 'Lídia', testament: 'NT', period: 'Missão na Europa', family: 'Natural de Tiatira, comerciante de púrpura em Filipos', role: 'Primeira convertida registrada na Europa, cujo coração o Senhor abriu para atender ao evangelho.', summary: 'Abriu seu lar com hospitalidade generosa tornando-se base da querida igreja em Filipos.', refs: 'Atos 16:14–15, 40; Filipenses 1:5' },
];

export const ORIGINAL_WORDS = [
  {
    id: 'w-logos',
    language: 'Grego koiné' as const,
    original: 'λόγος',
    transliteration: 'logos',
    pronunciation: 'LÓ-gos',
    meaning: 'Palavra, mensagem, razão, discurso articulado.',
    occurrences: '~330 vezes no NT',
    comparison: 'Traduzido como “Verbo” (ARC) ou “Palavra” (linguagem clara) em João 1:1.',
    grammar: 'Substantivo masculino nominativo singular em João 1:1.',
    example: 'João 1:1, 14 — Designa a autoexpressão eterna de Deus encarnada em Jesus.',
  },
  {
    id: 'w-agape',
    language: 'Grego koiné' as const,
    original: 'ἀγάπη',
    transliteration: 'agapē',
    pronunciation: 'a-GÁ-pê',
    meaning: 'Amor sacrificial, compromisso deliberado com o bem do outro.',
    occurrences: '~116 vezes no NT',
    comparison: 'Traduzido historicamente como “caridade” (antigo) ou “amor” (moderno).',
    grammar: 'Substantivo feminino; no NT ganha densidade ética à luz da cruz.',
    example: '1 Coríntios 13:4–13 — Base indispensável de todo dom espiritual.',
  },
  {
    id: 'w-charisma',
    language: 'Grego koiné' as const,
    original: 'χάρισμα',
    transliteration: 'charisma',
    pronunciation: 'KHÁ-ris-ma',
    meaning: 'Dom gratuito, dádiva procedente da graça divina.',
    occurrences: '17 vezes no NT',
    comparison: 'Conectado à raiz charis (graça), enfatizando que nenhum dom é mérito humano.',
    grammar: 'Substantivo neutro; no plural charismata em 1 Co 12:4.',
    example: '1 Coríntios 12:4 — Dons diversos dados pelo mesmo Espírito.',
  },
  {
    id: 'w-pneuma',
    language: 'Grego koiné' as const,
    original: 'πνεῦμα',
    transliteration: 'pneuma',
    pronunciation: 'PNÊV-ma',
    meaning: 'Espírito, sopro, vento (o sentido é determinado pelo contexto imediato).',
    occurrences: '~379 vezes no NT',
    comparison: 'Pode referir-se ao Espírito Santo, ao espírito humano ou a atitudes/espíritos.',
    grammar: 'Substantivo neutro.',
    example: 'João 4:24 — “Deus é Espírito” (Pneuma ho Theos).',
  },
  {
    id: 'w-hesed',
    language: 'Hebraico bíblico' as const,
    original: 'חֶסֶד',
    transliteration: 'ḥesed',
    pronunciation: 'RRÊ-sed',
    meaning: 'Amor leal, fidelidade pactual, bondade perseverante.',
    occurrences: '~245 vezes no AT',
    comparison: 'Traduzido como “misericórdia”, “benignidade” ou “amor leal”.',
    grammar: 'Substantivo masculino comum nos Salmos.',
    example: 'Salmo 23:6 — Acompanhará o salmista todos os dias.',
  },
  {
    id: 'w-ruach',
    language: 'Hebraico bíblico' as const,
    original: 'רוּחַ',
    transliteration: 'rûaḥ',
    pronunciation: 'RÚ-arr',
    meaning: 'Espírito, vento, fôlego de vida.',
    occurrences: '~378 vezes no AT',
    comparison: 'Em Gn 1:2, comumente traduzido como “Espírito de Deus”.',
    grammar: 'Substantivo geralmente feminino.',
    example: 'Gênesis 1:2; Joel 2:28 — Presença ativa e vivificadora de Deus.',
  },
  {
    id: 'w-abba',
    language: 'Aramaico' as const,
    original: 'אַבָּא',
    transliteration: 'abbā',
    pronunciation: 'a-BÁ',
    meaning: 'Pai (expressão de proximidade filial respeitosa, não apenas infantil).',
    occurrences: '3 vezes no NT (em transliteração grega)',
    comparison: 'Mantido sem tradução antes de “Pai” em Marcos 14:36, Romanos 8:15 e Gálatas 4:6.',
    grammar: 'Forma enfática aramaica.',
    example: 'Romanos 8:15 — O Espírito de adoção nos leva a clamar “Aba, Pai!”.',
  },
];

export const THEOLOGICAL_PERSPECTIVES = [
  {
    id: 'th-salvacao',
    topic: 'Salvação, Graça e Fé',
    definition: 'A obra redentora pela qual Deus perdoa pecados, justifica e regenera o ser humano que crê em Jesus Cristo.',
    refs: 'Efésios 2:8–9; Romanos 3:23–26; João 3:16',
    context: 'Tema central desde a Reforma e nos fundamentos batistas e pentecostais.',
    baptistPentecostal: 'A salvação é exclusivamente pela graça mediante a fé em Cristo, manifestando-se em novo nascimento, arrependimento e perseverança santificada com liberdade responsável diante de Deus.',
    otherViews: 'Tradições reformadas enfatizam fortemente a eleição soberana e segurança eterna; tradições arminianas e wesleyanas sublinham a graça preveniente e a responsabilidade humana contínua.',
    arguments: 'Defensores da segurança apontam João 10:28–29 e Romanos 8:38–39; defensores de possibilidade de apostasia apontam Hebreus 6:4–6 e 10:26.',
    consensus: 'Todos os ramos cristãos evangélicos concordam que ninguém se salva por mérito próprio e que Cristo é o único mediador.',
  },
  {
    id: 'th-espirito',
    topic: 'Espírito Santo e Batismo no Espírito',
    definition: 'A atuação pessoal da terceira pessoa da Trindade na regeneração, santificação e capacitação ministerial.',
    refs: 'Atos 1:8; 2:1–4; 1 Coríntios 12:13; Efésios 5:18',
    context: 'Um dos pontos mais distintivos da identidade pentecostal contemporânea.',
    baptistPentecostal: 'Distingue a habitação salvífica do Espírito (no novo nascimento) do batismo/revestimento de poder para testemunho e atuação espiritual, entendendo-o como atual e disponível para a Igreja hoje.',
    otherViews: 'Tradições reformadas e batistas tradicionais tendem a identificar o batismo no Espírito com a própria conversão (1 Co 12:13), destacando enchimentos sucessivos ao longo da vida.',
    arguments: 'Pentecostais citam a sequência de Atos 2, 8 e 19; não-pentecostais destacam 1 Co 12:13 e o caráter histórico singular do Pentecostes.',
    consensus: 'Concordância plena sobre a divindade do Espírito Santo, Sua atuação essencial na conversão e a obrigação bíblica de cultivar o fruto do Espírito.',
  },
  {
    id: 'th-dons',
    topic: 'Dons Espirituais na Atualidade',
    definition: 'Capacitações concedidas gratuitamente pelo Espírito Santo para serviço e edificação da comunidade cristã.',
    refs: '1 Coríntios 12–14; Romanos 12:6–8; Efésios 4:11–13',
    context: 'Debate entre continuísmo (atualidade de todos os dons) e cessacionismo.',
    baptistPentecostal: 'Posição continuísta bíblica e responsável: crê na continuidade de todos os dons, incluindo profecia, curas e línguas, sempre avaliados pelas Escrituras, com ordem e amor.',
    otherViews: 'Posição cessacionista defende que dons de sinal/revelação cessaram com o encerramento do cânon apostólico, mantendo-se os dons de ensino, serviço e misericórdia.',
    arguments: 'Continuístas apontam ausência de texto declarando o fim dos dons antes da volta de Cristo (1 Co 1:7); cessacionistas apontam o papel fundacional dos apóstolos (Ef 2:20).',
    consensus: 'Ambos afirmam o cânon bíblico encerrado (nenhuma profecia moderna tem autoridade igual à Escritura) e a primazia do amor.',
  },
  {
    id: 'th-batismo-ceia',
    topic: 'Batismo e Ceia do Senhor',
    definition: 'As duas ordenanças instituídas por Jesus Cristo para a vivência pública e comunitária da Igreja.',
    refs: 'Mateus 28:19; Romanos 6:3–4; 1 Coríntios 11:23–26',
    context: 'Tradição batista histórica enfatiza ordenanças memoriais e simbólicas cheias de significado espiritual.',
    baptistPentecostal: 'Batismo de crentes professos por imersão (símbolo de morte e ressurreição com Cristo). Ceia como memorial solene de comunhão e anúncio da volta do Senhor.',
    otherViews: 'Igrejas presbiterianas/luteranas/anglicanas praticam batismo infantil (pedobatismo) como sinal de aliança; visões sobre a presença de Cristo na Ceia variam entre memorial, presença espiritual e sacramental.',
    arguments: 'Credobatistas citam a sequência “crer e ser batizado” no NT; pedobatistas estabelecem paralelo com a circuncisão da Antiga Aliança.',
    consensus: 'Reconhecimento comum de que batismo e Ceia expressam pertencimento a Cristo e ao Seu Corpo.',
  },
  {
    id: 'th-escatologia',
    topic: 'Escatologia, Milênio e Arrebatamento',
    definition: 'O estudo das promessas bíblicas sobre a volta visível de Jesus Cristo, ressurreição, juízo e novos céus e nova terra.',
    refs: '1 Tessalonicenses 4:13–18; Apocalipse 20–21; Mateus 24',
    context: 'Tema que exige grande humildade, evitando marcar datas ou transformar hipóteses em dogmas de divisão.',
    baptistPentecostal: 'Afirma com firmeza a volta pessoal e visível de Cristo e a ressurreição. Muitas igrejas batistas pentecostais adotam leitura pré-milenista (com diferentes visões sobre o momento da tribulação).',
    otherViews: 'Existem também o amilenismo (o milênio como símbolo do reinado atual de Cristo entre a primeira e segunda vinda) e o pós-milenismo.',
    arguments: 'Os debates giram principalmente em torno do grau de literalidade ou simbolismo de Apocalipse 20 e da distinção entre Igreja e Israel.',
    consensus: 'Todos os cristãos históricos confessam que Cristo voltará em glória, julgará com justiça e estabelecerá Seu reino eterno.',
  },
  {
    id: 'th-igreja',
    topic: 'Governo da Igreja e Ministério Pastoral',
    definition: 'A forma como a comunidade local se organiza para liderar, ensinar, disciplinar e servir com prestação de contas.',
    refs: '1 Timóteo 3:1–13; Tito 1:5–9; Atos 6:1–7',
    context: 'A tradição batista valoriza a autonomia da igreja local e o sacerdócio universal dos crentes.',
    baptistPentecostal: 'Liderança pastoral qualificada eticamente, acompanhada por diáconos e deliberações congregacionais responsáveis, sob o senhorio único de Cristo.',
    otherViews: 'Há modelos presbiterianos (conselho de presbíteros/sínodos) e episcopais (hierarquia de bispos).',
    arguments: 'Congregacionais sublinham a responsabilidade coletiva em Mateus 18:17 e Atos 6; modelos presbiterianos e episcopais destacam cooperação supralocal.',
    consensus: 'Liderança cristã é serviço humilde (1 Pedro 5:1–4), nunca autoritarismo ou abuso de poder.',
  },
  {
    id: 'th-nova-alianca',
    topic: 'Nova Aliança vs. Lei do Antigo Testamento',
    definition: 'A transição histórica e redentora pela qual Jesus cumpre as sombras cerimoniais do AT e estabelece a aliança da graça.',
    refs: 'Mateus 5:17–20; Jeremias 31:31–34; Hebreus 8:6–13',
    context: 'Essencial para ler o Antigo Testamento com equilíbrio sem misturar rituais antigos com o evangelho.',
    baptistPentecostal: 'A Lei do AT é santa e pedagógica, mas o cristão vive sob a Nova Aliança em Cristo: leis cerimoniais (sacrifícios, templo físico) cumpriram-se na cruz, enquanto princípios morais (amor a Deus e ao próximo) são aprofundados pelo Espírito.',
    otherViews: 'Tradições reformadas distinguem três usos e três partes da Lei (moral, civil, cerimonial); grupos dispensacionalistas diferenciam mais rigidamente Israel e a Igreja.',
    arguments: 'Gálatas 3:24–25 e Hebreus 9–10 demonstram o encerramento do sistema sacrificial; Mateus 5:17 confirma que Jesus não desprezou a Escritura, mas a cumpriu plenamente.',
    consensus: 'Todo cristão bíblico afirma que ninguém se justifica por rituais ou obras da Lei, e que o AT continua inspirado e proveitoso (2 Timóteo 3:16).',
  },
  {
    id: 'th-perseveranca',
    topic: 'Perseverança e Segurança da Salvação',
    definition: 'Reflexão sobre a fidelidade de Deus em guardar os salvos e a exortação bíblica a permanecer firme na fé até o fim.',
    refs: 'João 10:27–29; Romanos 8:38–39; Hebreus 6:4–6; 10:23–26',
    context: 'Debate respeitoso presente há séculos entre evangélicos sinceros.',
    baptistPentecostal: 'Acentua a proteção fiel de Cristo sobre os que Nele confiam, unida ao chamado constante à vigilância, arrependimento diário, oração e perseverança ativa.',
    otherViews: 'O calvinismo afirma a segurança eterna incondicional de todos os eleitos (perseverança dos santos); o arminianismo clássico defende a segurança condicional à permanência em fé.',
    arguments: 'Um grupo aponta promessas de que nada arrebata as ovelhas da mão de Cristo (Jo 10:28); outro aponta advertências sérias para não abandonar a fé (Hb 3:12–14).',
    consensus: 'Ambos rejeitam o comodismo espiritual: a fé genuína persevera em amor e busca santificação.',
  },
  {
    id: 'th-missoes',
    topic: 'Missões, Evangelização e Ação Social',
    definition: 'A vocação da Igreja de anunciar o evangelho a todas as nações e manifestar o amor prático de Cristo ao próximo.',
    refs: 'Mateus 28:18–20; Atos 1:8; Tiago 2:14–17',
    context: 'Desde o Pentecostes, o cristianismo rompe fronteiras culturais, étnicas e geográficas.',
    baptistPentecostal: 'Integra proclamação clara de Jesus como único Salvador, dependência do poder do Espírito Santo, plantação de igrejas e cuidado compassivo com os necessitados.',
    otherViews: 'Algumas ênfases priorizam exclusivamente o anúncio verbal; outras acabam reduzindo a missão a projetos sociais sem pregação do evangelho.',
    arguments: 'Em Atos 1:8 o testemunho é o alvo central do poder do Espírito; em Lucas 4 e Tiago 1:27 o amor se expressa também no acolhimento concreto.',
    consensus: 'Missão integral une Palavra anunciada e compaixão visível — sem nunca substituir a conversão pela caridade ou vice-versa.',
  },
  {
    id: 'th-oracao-jejum',
    topic: 'Oração, Jejum e Vida no Espírito',
    definition: 'Disciplinas espirituais que aprofundam nossa comunhão com Deus, dependência do Espírito e alinhamento com a vontade do Pai.',
    refs: 'Mateus 6:5–18; 1 Tessalonicenses 5:17; Romanos 8:26–27',
    context: 'Presentes na vida de Jesus, dos apóstolos e da igreja em Antioquia (Atos 13:2–3).',
    baptistPentecostal: 'Pratica oração fervorosa pessoal e coletiva, vigílias e jejuns bíblicos como busca humilde de direção e intimidade — nunca como moeda de troca para obrigar Deus.',
    otherViews: 'Tradições litúrgicas usam roteiros fixos e calendários sazonais de jejum; igrejas livres privilegiam oração espontânea comunitária.',
    arguments: 'Jesus orientou a orar e jejuar sem ostentação (Mateus 6:6, 16) e prometeu que o próprio Espírito nos ajuda em nossas fraquezas.',
    consensus: 'A oração transforma sobretudo quem ora e manifesta dependência amorosa do Pai em todas as circunstâncias.',
  },
  {
    id: 'th-cristologia',
    topic: 'Cristologia: Divindade e Humanidade de Jesus',
    definition: 'A doutrina bíblica que confessa Jesus Cristo como plenamente Deus e plenamente homem em uma só Pessoa.',
    refs: 'João 1:1–14; Filipenses 2:5–11; Colossenses 2:9; Hebreus 4:15',
    context: 'Definida nos primeiros concílios ecumênicos diante de desvios antigos sobre a natureza de Cristo.',
    baptistPentecostal: 'Adora Jesus como Filho eterno encarnado, concebido pelo Espírito Santo, sem pecado, real em Suas emoções e dores humanas, único Salvador e Senhor que ressuscitará a todos.',
    otherViews: 'Correntes liberais ou não trinitarianas reduzem Jesus a mestre moral ou criatura elevada, rejeitando Sua divindade eterna.',
    arguments: 'João 1:1, 14, Tito 2:13 e Hebreus 1:8 atribuem divindade plena a Cristo, enquanto Lucas 2:52 e João 4:6 confirmam Sua humanidade genuína.',
    consensus: 'Todo cristianismo histórico ortodoxo afirma a união hipostática: 100% Deus e 100% homem para redimir a humanidade.',
  },
  {
    id: 'th-igreja-comunhao',
    topic: 'Igreja Local, Comunhão e Disciplina',
    definition: 'O propósito bíblico da comunidade visível de discípulos reunida para adoração, ensino, acolhimento e cuidado mútuo.',
    refs: 'Atos 2:42–47; Mateus 18:15–20; Hebreus 10:24–25',
    context: 'No NT não existe cristianismo isolado: cada carta é dirigida a igrejas concretas ou a líderes cuidando delas.',
    baptistPentecostal: 'Valoriza a igreja local como família da fé onde há koinonia genuína, prestação de contas e disciplina restauradora feita com mansidão e amor (Gálatas 6:1).',
    otherViews: 'Movimentos individualistas propõem espiritualidade sem congregação local; modelos rígidos podem transformar disciplina em punição sem misericórdia.',
    arguments: 'Os mais de 50 mandamentos “uns aos outros” do NT só se cumprem em comunidade real.',
    consensus: 'A disciplina bíblica nunca busca humilhar, mas proteger a comunidade e restaurar o irmão em arrependimento.',
  },
  {
    id: 'th-etica-familia',
    topic: 'Ética Cristã, Família e Trabalho',
    definition: 'A aplicação prática do senhorio de Cristo nas relações familiares, finanças, sexualidade e vocação profissional.',
    refs: 'Efésios 5:21–6:9; Colossenses 3:17–24; 1 Coríntios 10:31',
    context: 'As cartas paulinas transformam os códigos domésticos greco-romanos ao colocar todos sob a autoridade amorosa de Cristo.',
    baptistPentecostal: 'Ensina respeito mútuo no casamento, cuidado zeloso com os filhos, honestidade no trabalho e generosidade financeira como testemunho vivo do evangelho.',
    otherViews: 'Extremos culturais oscilam entre machismo patriarcal autoritário e relativismo que dissolve compromissos familiares.',
    arguments: 'Efésios 5:21 inicia a seção com submissão mútua no temor de Cristo, e 5:25 ordena ao marido amor sacrificial semelhante ao de Jesus pela Igreja.',
    consensus: 'Toda vocação honesta pode glorificar a Deus quando exercida com integridade, serviço e compaixão.',
  },
  {
    id: 'th-sofrimento',
    topic: 'Soberania de Deus e Sofrimento',
    definition: 'Como a fé bíblica encara a dor, a injustiça e as provações à luz da cruz e da esperança da ressurreição.',
    refs: 'Romanos 8:18–39; 2 Coríntios 1:3–7; Tiago 1:2–4; 1 Pedro 4:12–19',
    context: 'O NT foi escrito em meio a perseguições reais e nunca promete ausência absoluta de aflições nesta vida.',
    baptistPentecostal: 'Crê em um Deus que cura e socorre hoje, mas rejeita a ideia de que toda dor é falta de fé — acolhe o que sofre com oração, consolo e firme esperança na glória futura.',
    otherViews: 'Teologias da prosperidade extremadas negam o valor pedagógico das provações; posturas fatalistas desistem de orar por libertação e milagres.',
    arguments: 'Paulo orou pela remoção do espinho na carne e ouviu “A minha graça te basta” (2 Co 12:7–9).',
    consensus: 'Deus nunca abandona Seus filhos na dor; a cruz prova que Ele próprio entrou no sofrimento para redimir o mundo.',
  },
  {
    id: 'th-escrituras',
    topic: 'Inspiração e Autoridade das Escrituras',
    definition: 'A convicção cristã de que Deus soprou Sua Palavra por meio de autores humanos preservando suas personalidades e contextos.',
    refs: '2 Timóteo 3:16–17; 2 Pedro 1:20–21; Salmo 119:105',
    context: 'Fundamento comum para avaliar pregações, tradições e experiências espirituais.',
    baptistPentecostal: 'Afirma a Bíblia como única regra suficiente de fé e prática: inspirada, confiável e viva quando iluminada pelo Espírito Santo.',
    otherViews: 'Tradições históricas variam entre inerrância estrita, infalibilidade em fé e prática, e abordagens que colocam a tradição eclesiástica ao lado da Escritura.',
    arguments: 'Os próprios autores do NT tratam o AT como voz de Deus (Mt 19:4–5; At 1:16) e apontam sua utilidade integral para ensinar e corrigir.',
    consensus: 'Toda teologia evangélica saudável se submete ao texto bíblico lido em seu contexto literário e histórico.',
  },
  {
    id: 'th-trindade',
    topic: 'A Trindade: Um só Deus em Três Pessoas',
    definition: 'A revelação bíblica de que há um único Deus verdadeiro que existe eternamente como Pai, Filho e Espírito Santo.',
    refs: 'Mateus 28:19; 2 Coríntios 13:14; João 14:16–17',
    context: 'Doutrina central do cristianismo histórico sintetizada nos primeiros concílios.',
    baptistPentecostal: 'Afirma plena igualdade de natureza divina entre Pai, Filho e Espírito, com papéis distintos e harmoniosos na criação e redenção.',
    otherViews: 'Erros antigos e modernos incluem o modalismo (um ser trocando de máscaras) e a subordinação que nega a divindade eterna do Filho.',
    arguments: 'No batismo de Jesus (Mt 3:16–17) as três Pessoas agem simultaneamente e em comunhão pessoal.',
    consensus: 'Mistério reverente que supera a compreensão exaustiva humana, mas ilumina o amor eterno de Deus.',
  },
  {
    id: 'th-santificacao',
    topic: 'Santificação e Vida Vitoriosa',
    definition: 'O processo contínuo pelo qual o Espírito Santo molda o crente à semelhança de Jesus Cristo.',
    refs: '1 Tessalonicenses 4:3; Gálatas 5:16–25; Romanos 12:1–2',
    context: 'Equilibra graça gratuita com compromisso ético concreto no cotidiano.',
    baptistPentecostal: 'Rejeita tanto a vida acomodada no pecado quanto o legalismo rígido: a santidade nasce do amor a Cristo e do fruto do Espírito.',
    otherViews: 'Tradições wesleyanas destacam uma experiência de inteira santificação; tradições reformadas acentuam a progressão gradual por toda a vida.',
    arguments: 'A Bíblia fala da santificação em três tempos: posicional (já separados em Cristo), progressiva (crescimento diário) e final (glorificação).',
    consensus: 'Sem santificação prática — amor, pureza e verdade — a profissão de fé perde coerência.',
  },
  {
    id: 'th-adoracao',
    topic: 'Adoração e Música na Igreja',
    definition: 'A resposta integral da vida e da comunidade reunida à majestade e graça de Deus.',
    refs: 'João 4:23–24; Colossenses 3:16; Salmos 100',
    context: 'Cultos variam em estilo cultural, mas preservam o centro bíblico.',
    baptistPentecostal: 'Valoriza louvor fervoroso, reverente e participativo que glorifique a Deus sem transformar o culto em espetáculo.',
    otherViews: 'Igrejas litúrgicas privilegiam hinários clássicos e silêncio estruturado; igrejas contemporâneas focam em arranjos atuais e espontaneidade.',
    arguments: 'Jesus ensina que a adoração verdadeira é “em espírito e em verdade”, superando brigas de local ou estilo.',
    consensus: 'O culto agradável a Deus une letras biblicamente verdadeiras, coração sincero e vida coerente fora do templo.',
  },
  {
    id: 'th-anjos-batalha',
    topic: 'Batalha Espiritual com Equilíbrio Bíblico',
    definition: 'A compreensão sóbria da realidade espiritual sem superstição, medo ou fascínio excessivo pelo mal.',
    refs: 'Efésios 6:10–18; Tiago 4:7; Colossenses 2:15',
    context: 'Importante para proteger o povo de Deus de exageros sensacionalistas.',
    baptistPentecostal: 'Afirma a vitória definitiva de Cristo na cruz e o uso responsável da armadura de Deus: verdade, justiça, fé, Palavra e oração.',
    otherViews: 'Alguns minimizam toda ação espiritual maligna; outros atribuem cada falha humana ou doença a demônios.',
    arguments: 'Tiago 1:14 lembra que muitas tentações nascem do próprio coração humano, exigindo arrependimento e disciplina.',
    consensus: 'A atenção do cristão deve repousar na grandeza e vitória de Cristo, nunca no medo do inimigo.',
  },
  {
    id: 'th-ciencia-fe',
    topic: 'Fé Bíblica, Razão e Ciência',
    definition: 'O diálogo respeitoso entre o estudo honesto das Escrituras e a investigação do mundo criado por Deus.',
    refs: 'Salmos 19:1; Provérbios 25:2; Romanos 1:20',
    context: 'Tema frequente entre jovens, estudantes e pessoas que nunca leram a Bíblia.',
    baptistPentecostal: 'Entende que toda verdade procede de Deus: a Bíblia revela quem criou e por quê, enquanto a ciência estuda como o mundo funciona.',
    otherViews: 'Existem diferentes leituras evangélicas sobre o tempo da criação em Gênesis 1–2 (terra jovem, dias longos ou estrutura literária).',
    arguments: 'O texto de Gênesis destaca Deus como Criador soberano e o ser humano como portador de Sua imagem com dignidade única.',
    consensus: 'Fé genuína não teme perguntas honestas nem o estudo rigoroso da natureza e da história.',
  },
];
