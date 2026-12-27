import { EXTRA_GLOSSARY_TERMS, GLOSSARY_META_PATCH } from './glossaryExtra';

export interface GlossaryEntry {
  id?: string;
  term: string;
  aliases?: string[];
  origin?: string;
  category?: string;
  shortDef: string;
  detail?: string;
  contextOfUse?: string;
  theologicalImportance?: string;
  biblicalExample?: string;
  relatedTerms?: string[];
  relatedCharacterIds?: string[];
  interpretiveDifferences?: string;
  tags?: string[];
  difficulty?: 'Iniciante' | 'Intermediário' | 'Avançado';
  estimatedMin?: number;
  updatedAt?: string;
}

export function slugifyTermId(name: string): string {
  return (
    'term-' +
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  );
}

/**
 * Plain-Portuguese glossary of biblical, historical, and theological terms.
 * Rendered as toggleable popovers inside lessons, perspectives, and explanations.
 */
const BASE_GLOSSARY_TERMS: GlossaryEntry[] = [
  {
    term: 'Aliança',
    aliases: ['Nova Aliança', 'Antiga Aliança'],
    origin: 'Hebraico: berit · Grego: diathēkē',
    shortDef: 'Pacto ou acordo solene iniciado por Deus com Seu povo, com promessas e fidelidade. A Nova Aliança é selada pelo sangue de Jesus.',
    biblicalExample: 'Lucas 22:20; Hebreus 8:6',
  },
  {
    term: 'Apóstolo',
    aliases: ['apóstolos', 'apostólico', 'apostólica'],
    origin: 'Grego: apostolos ("enviado")',
    shortDef: 'Alguém enviado oficialmente com autoridade e missão. No NT, refere-se aos enviados diretos de Cristo para fundar a Igreja e testemunhar a ressurreição.',
    biblicalExample: 'Atos 1:21–22; Efésios 2:20',
  },
  {
    term: 'Arrependimento',
    aliases: ['arrepender'],
    origin: 'Grego: metanoia ("mudança de mente")',
    shortDef: 'Não é apenas sentir culpa, mas mudar de direção: reconhecer o pecado, voltar-se para Deus e buscar nova vida.',
    biblicalExample: 'Marcos 1:15; Atos 2:38',
  },
  {
    term: 'Arrebatamento',
    origin: 'Grego: harpazō ("tomar com rapidez")',
    shortDef: 'Termo usado para o encontro dos salvos com Cristo em Sua vinda, quando os mortos em Cristo ressuscitarão e os vivos serão transformados.',
    biblicalExample: '1 Tessalonicenses 4:16–17',
  },
  {
    term: 'Ascensão',
    shortDef: 'A ida visível de Jesus de volta ao céu quarenta dias após a ressurreição, para interceder por nós e enviar o Espírito Santo.',
    biblicalExample: 'Atos 1:9–11',
  },
  {
    term: 'Batismo',
    aliases: ['batizar', 'batizados'],
    origin: 'Grego: baptizō ("imergir, mergulhar")',
    shortDef: 'Ordenança cristã na qual quem crê em Jesus testemunha publicamente sua morte para o pecado e nova vida em Cristo.',
    biblicalExample: 'Mateus 28:19; Romanos 6:3–4',
  },
  {
    term: 'Cânon',
    aliases: ['canônico'],
    origin: 'Grego: kanōn ("régua, padrão")',
    shortDef: 'O conjunto reconhecido dos 66 livros inspirados por Deus que formam a Bíblia Sagrada (39 no AT e 27 no NT).',
    biblicalExample: '2 Timóteo 3:16',
  },
  {
    term: 'Ceia',
    aliases: ['Ceia do Senhor'],
    shortDef: 'Ordenança instituída por Jesus na última Páscoa com pão e cálice, celebrando em comunhão o Seu sacrifício até que Ele volte.',
    biblicalExample: '1 Coríntios 11:23–26',
  },
  {
    term: 'Cessacionismo',
    aliases: ['cessacionista', 'cessacionistas'],
    shortDef: 'Visão cristã que entende que dons miraculosos de sinal/revelação cessaram após a era dos apóstolos.',
  },
  {
    term: 'Continuísmo',
    aliases: ['continuísta', 'continuístas'],
    shortDef: 'Visão (adotada por igrejas batistas pentecostais) de que todos os dons do Espírito Santo continuam disponíveis hoje, sempre sob a autoridade da Bíblia.',
    biblicalExample: '1 Coríntios 1:7; 14:1',
  },
  {
    term: 'Cristologia',
    aliases: ['cristológico', 'cristológica'],
    shortDef: 'Estudo bíblico sobre a pessoa e a obra de Jesus Cristo — plenamente Deus e plenamente homem.',
    biblicalExample: 'João 1:1–14; Colossenses 1:15–20',
  },
  {
    term: 'Diáspora',
    shortDef: 'Comunidades judaicas espalhadas fora da terra de Israel (por exemplo, no Egito, Grécia e Roma) no século I.',
    biblicalExample: 'Atos 2:5–11; Tiago 1:1',
  },
  {
    term: 'Eclesiologia',
    aliases: ['eclesiológico'],
    shortDef: 'Estudo bíblico sobre a natureza, liderança, unidade e missão da Igreja como Corpo de Cristo.',
    biblicalExample: 'Efésios 4:1–16',
  },
  {
    term: 'Encarnação',
    aliases: ['encarnado'],
    shortDef: 'A verdade cristã de que o Filho eterno de Deus assumiu natureza humana real em Jesus de Nazaré.',
    biblicalExample: 'João 1:14; Filipenses 2:6–8',
  },
  {
    term: 'Epístola',
    aliases: ['epístolas'],
    origin: 'Grego: epistolē ("carta enviada")',
    shortDef: 'Carta apostólica escrita para instruir, corrigir, consolar ou organizar igrejas e líderes cristãos no século I.',
  },
  {
    term: 'Escatologia',
    aliases: ['escatológico'],
    origin: 'Grego: eschatos ("último")',
    shortDef: 'Estudo das promessas bíblicas sobre o fim dos tempos: volta de Jesus, ressurreição, juízo e novos céus e nova terra.',
    biblicalExample: 'Apocalipse 21:1–5',
  },
  {
    term: 'Evangelho',
    aliases: ['Evangelhos'],
    origin: 'Grego: euangelion ("boa notícia")',
    shortDef: 'A boa nova de que Deus salva pecadores por meio da vida, morte e ressurreição de Jesus. Também designa os livros de Mateus, Marcos, Lucas e João.',
    biblicalExample: 'Romanos 1:16; 1 Coríntios 15:1–4',
  },
  {
    term: 'Exegese',
    aliases: ['exegético', 'exegética'],
    origin: 'Grego: exēgeomai ("conduzir para fora")',
    shortDef: 'Método cuidadoso de extrair do texto bíblico exatamente o que o autor quis dizer, respeitando contexto, idioma e história.',
  },
  {
    term: 'Exortação',
    aliases: ['exortar'],
    shortDef: 'Encorajamento firme e amoroso para praticar a verdade bíblica e permanecer fiel em Cristo.',
    biblicalExample: 'Romanos 12:8; Hebreus 10:24–25',
  },
  {
    term: 'Expiação',
    shortDef: 'Obra pela qual Jesus remove a culpa do pecado e reconcilia o pecador com Deus por meio do Seu sacrifício na cruz.',
    biblicalExample: 'Romanos 3:25; 1 João 2:2',
  },
  {
    term: 'Fariseu',
    aliases: ['fariseus'],
    shortDef: 'Grupo religioso judaico muito zeloso pela Lei e pelas tradições orais. Muitos se opuseram a Jesus, embora alguns (como Nicodemos) o buscaram.',
    biblicalExample: 'João 3:1–2; Mateus 23:23',
  },
  {
    term: 'Gentio',
    aliases: ['gentios'],
    shortDef: 'No Novo Testamento, qualquer pessoa que não era de origem judaica. Em Cristo, judeus e gentios formam um só povo.',
    biblicalExample: 'Efésios 2:11–14; Atos 10:34–35',
  },
  {
    term: 'Glossolalia',
    shortDef: 'Termo técnico para o dom de falar em línguas pelo Espírito Santo, exercido com ordem e edificação na igreja.',
    biblicalExample: 'Atos 2:4; 1 Coríntios 14:27–28',
  },
  {
    term: 'Graça',
    origin: 'Grego: charis ("favor imerecido")',
    shortDef: 'O amor e o favor de Deus dados gratuitamente a quem não merece, trazendo salvação, perdão e força para viver bem.',
    biblicalExample: 'Efésios 2:8–9; Tito 2:11–12',
  },
  {
    term: 'Hermenêutica',
    shortDef: 'A arte e ciência de interpretar textos bíblicos corretamente — evitando tirar versículos do contexto.',
  },
  {
    term: 'Justificação',
    aliases: ['justificado', 'justificados'],
    shortDef: 'Ato gracioso pelo qual Deus declara justo o pecador que confia em Jesus, perdoando sua culpa por causa da cruz.',
    biblicalExample: 'Romanos 5:1',
  },
  {
    term: 'Koinonia',
    origin: 'Grego: koinōnia ("comunhão, participação")',
    shortDef: 'Comunhão profunda e prática entre cristãos que compartilham vida, oração, mesa e missão em Cristo.',
    biblicalExample: 'Atos 2:42; 1 João 1:7',
  },
  {
    term: 'Logos',
    origin: 'Grego: logos ("Palavra, Verbo, Razão")',
    shortDef: 'Título usado por João para Jesus como a própria Palavra eterna de Deus que se fez ser humano.',
    biblicalExample: 'João 1:1, 14',
  },
  {
    term: 'Messias',
    aliases: ['messiânico', 'messiânica'],
    origin: 'Hebraico: mashiach · Grego: christos ("Ungido")',
    shortDef: 'O Rei e Salvador prometido no Antigo Testamento. Jesus Cristo é o Messias esperado.',
    biblicalExample: 'João 4:25–26',
  },
  {
    term: 'Milênio',
    aliases: ['pré-milenista', 'amilenismo', 'pós-milenismo'],
    shortDef: 'Período de “mil anos” citado em Apocalipse 20. Cristãos interpretam de formas diferentes se é literal ou simbólico.',
    biblicalExample: 'Apocalipse 20:1–6',
  },
  {
    term: 'Misericórdia',
    shortDef: 'Compaixão ativa de Deus que retém o juízo merecido e acolhe quem sofre e se arrepende.',
    biblicalExample: 'Efésios 2:4; Tiago 2:13',
  },
  {
    term: 'Ordenança',
    aliases: ['ordenanças'],
    shortDef: 'Prática simbólica instituída diretamente por Jesus para Sua Igreja: Batismo nas águas e Ceia do Senhor.',
  },
  {
    term: 'Parábola',
    aliases: ['parábolas'],
    origin: 'Grego: parabolē ("colocar ao lado")',
    shortDef: 'História cotidiana contada por Jesus para ilustrar uma verdade central sobre o Reino de Deus e provocar resposta do coração.',
    biblicalExample: 'Marcos 4:1–20; Lucas 15',
  },
  {
    term: 'Pentecostes',
    shortDef: 'Festa judaica cinquenta dias após a Páscoa, quando o Espírito Santo desceu sobre a Igreja reunida em Jerusalém.',
    biblicalExample: 'Atos 2:1–4',
  },
  {
    term: 'Pneumatologia',
    aliases: ['pneumatológico'],
    origin: 'Grego: pneuma ("Espírito")',
    shortDef: 'Estudo bíblico sobre a pessoa, a obra, o fruto e os dons do Espírito Santo.',
  },
  {
    term: 'Propiciação',
    shortDef: 'Sacrifício de Cristo que satisfaz a justiça santa de Deus e abre caminho para o perdão pleno.',
    biblicalExample: 'Romanos 3:25; 1 João 4:10',
  },
  {
    term: 'Redenção',
    aliases: ['redentor'],
    shortDef: 'Ato de pagar um preço para libertar alguém da escravidão. Jesus nos redimiu do pecado com Sua própria vida.',
    biblicalExample: 'Efésios 1:7; Gálatas 3:13',
  },
  {
    term: 'Regeneração',
    aliases: ['novo nascimento'],
    shortDef: 'Transformação interior realizada pelo Espírito Santo que gera nova vida espiritual em quem crê em Jesus.',
    biblicalExample: 'João 3:3–5; Tito 3:5',
  },
  {
    term: 'Ressurreição',
    shortDef: 'A vitória real e corporal de Jesus sobre a morte no terceiro dia — garantia da nossa vida eterna.',
    biblicalExample: '1 Coríntios 15:3–8, 20',
  },
  {
    term: 'Saduceu',
    aliases: ['saduceus'],
    shortDef: 'Grupo sacerdotal e político rico no século I que aceitava apenas os 5 primeiros livros da Bíblia e negava a ressurreição.',
    biblicalExample: 'Atos 23:8',
  },
  {
    term: 'Samaritano',
    aliases: ['samaritanos', 'samaritana'],
    shortDef: 'Moradores de Samaria, povo de origem mista que rivalizava com os judeus há séculos. Jesus quebrou essa barreira com amor.',
    biblicalExample: 'João 4:9; Lucas 10:33',
  },
  {
    term: 'Santificação',
    aliases: ['santificado'],
    shortDef: 'Crescimento contínuo de quem foi salvo para parecer-se cada vez mais com Jesus no caráter e nas atitudes.',
    biblicalExample: '1 Tessalonicenses 4:3; Gálatas 5:22–23',
  },
  {
    term: 'Sinagoga',
    aliases: ['sinagogas'],
    shortDef: 'Local de reunião comunitária judaica para leitura das Escrituras, oração e ensino aos sábados.',
    biblicalExample: 'Lucas 4:16; Atos 17:1–2',
  },
  {
    term: 'Sinóticos',
    aliases: ['sinótico', 'Evangelhos Sinóticos'],
    origin: 'Grego: synoptikos ("ver juntos")',
    shortDef: 'Mateus, Marcos e Lucas são chamados sinóticos porque compartilham muitas histórias e estrutura parecida sobre a vida de Jesus.',
  },
  {
    term: 'Soberania',
    aliases: ['soberano'],
    shortDef: 'Verdade bíblica de que Deus governa todas as coisas com sabedoria, justiça e poder — nada foge ao Seu controle.',
    biblicalExample: 'Romanos 8:28; Efésios 1:11',
  },
  {
    term: 'Trindade',
    shortDef: 'Ensino bíblico de que existe um único Deus verdadeiro que subsiste eternamente em três Pessoas: Pai, Filho e Espírito Santo.',
    biblicalExample: 'Mateus 28:19; 2 Coríntios 13:14',
  },
  {
    term: 'Predestinação',
    aliases: ['predestinado', 'predestinados'],
    origin: 'Grego: proorizō ("decidir de antemão")',
    shortDef: 'Propósito eterno de Deus em Cristo de conformar os que creem à imagem do Filho e garantir sua adoção como filhos.',
    detail: 'No NT aparece ligada ao amor e à esperança (Efésios 1:5; Romanos 8:29). Diferentes tradições cristãs discutem como ela se harmoniza com a resposta livre humana.',
    biblicalExample: 'Romanos 8:29–30; Efésios 1:4–5',
  },
  {
    term: 'Eleição',
    aliases: ['eleitos', 'eleito'],
    origin: 'Grego: eklogē ("escolha")',
    shortDef: 'A escolha graciosa de Deus em Cristo para formar um povo santo destinado ao louvor de Sua glória.',
    detail: 'Na Bíblia, ser eleito nunca é motivo de orgulho, mas chamado à humildade, missão e santificação.',
    biblicalExample: 'Efésios 1:4; 1 Pedro 2:9',
  },
  {
    term: 'Parúsia',
    aliases: ['Parousia', 'Segunda Vinda'],
    origin: 'Grego: parousia ("presença, chegada")',
    shortDef: 'Termo do NT usado para a volta visível, pessoal e gloriosa de Jesus Cristo no fim dos tempos.',
    detail: 'Descreve a chegada real do Rei. Deve gerar vigilância, santidade e esperança consoladora — nunca medo ou especulação de datas.',
    biblicalExample: '1 Tessalonicenses 4:15; Mateus 24:27',
  },
  {
    term: 'Agape',
    aliases: ['Ágape'],
    origin: 'Grego: agapē',
    shortDef: 'Amor sacrificial, decidido e generoso que busca o bem verdadeiro do outro, refletindo o amor de Deus na cruz.',
    detail: 'Não é apenas emoção passageira: é escolha moral e espiritual sustentada pelo Espírito Santo (Gálatas 5:22; 1 Coríntios 13).',
    biblicalExample: '1 Coríntios 13:4–8; João 3:16',
  },
  {
    term: 'Homilética',
    origin: 'Grego: homilia ("discurso, conversa")',
    shortDef: 'A arte e disciplina de preparar e comunicar sermões bíblicos com clareza, fidelidade textual e aplicação prática.',
    biblicalExample: '2 Timóteo 4:2',
  },
  {
    term: 'Doxologia',
    aliases: ['doxologias'],
    origin: 'Grego: doxa ("glória") + logos ("palavra")',
    shortDef: 'Expressão breve de louvor exaltando a grandeza, graça e soberania de Deus, comum ao final de cartas bíblicas.',
    biblicalExample: 'Judas 1:24–25; Romanos 11:36',
  },
  {
    term: 'Bem-aventuranças',
    aliases: ['bem-aventurado', 'bem-aventurados'],
    origin: 'Grego: makarios ("pleno, abençoado")',
    shortDef: 'Declarações de Jesus no início do Sermão do Monte descrevendo quem é verdadeiramente feliz aos olhos de Deus.',
    detail: 'Invertem os valores mundanos: humildade, mansidão, fome de justiça e misericórdia são traços do Reino de Deus.',
    biblicalExample: 'Mateus 5:3–12',
  },
  {
    term: 'Legalismo',
    aliases: ['legalista', 'legalistas'],
    shortDef: 'Tentativa equivocada de conquistar a salvação ou aprovação de Deus apenas por regras externas, substituindo a graça.',
    detail: 'Paulo combate fortemente o legalismo em Gálatas, lembrando que a obediência cristã é fruto da graça, nunca moeda de troca.',
    biblicalExample: 'Gálatas 2:16; 3:1–3',
  },
  {
    term: 'Sinédrio',
    origin: 'Grego: synedrion ("assembleia")',
    shortDef: 'Conselho supremo religioso e civil judaico em Jerusalém no século I, formado por sumos sacerdotes, anciãos e escribas.',
    biblicalExample: 'Atos 4:15; Mateus 26:59',
  },
  {
    term: 'Publicano',
    aliases: ['publicanos'],
    origin: 'Latim: publicanus',
    shortDef: 'Coletor de impostos a serviço de Roma, geralmente desprezado pelos judeus. Jesus acolheu e transformou publicanos como Mateus e Zaqueu.',
    biblicalExample: 'Lucas 19:1–10; Mateus 9:9–13',
  },
  {
    term: 'Centurião',
    aliases: ['centuriões'],
    shortDef: 'Oficial do exército romano responsável por cerca de cem soldados. Cornélio (Atos 10) e o centurião de Cafarnaum marcaram os Evangelhos pela fé.',
    biblicalExample: 'Mateus 8:5–13; Atos 10:1',
  },
  {
    term: 'Prosélito',
    aliases: ['prosélitos'],
    shortDef: 'Estrangeiro (gentio) que se convertia plenamente à fé judaica, aceitando a Lei, a circuncisão e o culto de Israel.',
    biblicalExample: 'Atos 2:11; 6:5',
  },
  {
    term: 'Presbítero',
    aliases: ['presbíteros'],
    origin: 'Grego: presbyteros ("ancião, líder maduro")',
    shortDef: 'Líder espiritual maduro encarregado de ensinar, apascentar e zelar pela saúde doutrinária e prática da igreja local.',
    biblicalExample: '1 Timóteo 3:1–7; 1 Pedro 5:1–4',
  },
  {
    term: 'Diácono',
    aliases: ['diáconos', 'diaconisa'],
    origin: 'Grego: diakonos ("servo")',
    shortDef: 'Servo aprovado pela igreja para cuidar de necessidades práticas, misericórdia e organização, liberando a liderança para oração e Palavra.',
    biblicalExample: 'Atos 6:1–6; 1 Timóteo 3:8–13',
  },
  {
    term: 'Bispo',
    aliases: ['epíscopo', 'bispos'],
    origin: 'Grego: episkopos ("supervisor, pastor")',
    shortDef: 'No Novo Testamento, termo frequentemente usado junto com presbítero e pastor para descrever o cuidado vigilante do rebanho.',
    biblicalExample: 'Filipenses 1:1; Tito 1:5–7',
  },
  {
    term: 'Tipologia',
    aliases: ['tipo', 'prefigura'],
    origin: 'Grego: typos ("molde, marca")',
    shortDef: 'Pessoas, festas ou símbolos do Antigo Testamento que apontavam profeticamente para realidades maiores cumpridas em Jesus Cristo.',
    detail: 'Exemplo: o cordeiro da Páscoa aponta para Cristo, o Cordeiro de Deus (1 Coríntios 5:7).',
    biblicalExample: 'Romanos 5:14; Hebreus 10:1',
  },
  {
    term: 'Metáfora',
    aliases: ['metáforas', 'figurado'],
    shortDef: 'Linguagem poética ou simbólica usada para explicar uma verdade espiritual por comparação (ex.: “Eu sou a videira”).',
    biblicalExample: 'João 15:1–5; Salmo 23:1',
  },
  {
    term: 'Alegoria',
    aliases: ['alegórico'],
    shortDef: 'Recurso literário em que elementos de uma narrativa representam verdades paralelas. Só deve ser lida assim quando o próprio texto indica.',
    biblicalExample: 'Gálatas 4:24',
  },
  {
    term: 'Pentateuco',
    aliases: ['Torá', 'Torah', 'Lei de Moisés'],
    origin: 'Grego: pente ("cinco") + teuchos ("rolo, volume")',
    shortDef: 'Os cinco primeiros livros da Bíblia: Gênesis, Êxodo, Levítico, Números e Deuteronômio — base histórica e das alianças de Israel.',
    detail: 'Em hebraico é chamado de Torá (“ensino” ou “instrução”). Jesus resumiu o ensino da Lei e dos Profetas no amor a Deus e ao próximo.',
    biblicalExample: 'Lucas 24:44; Mateus 22:37–40',
  },
  {
    term: 'Tabernáculo',
    origin: 'Hebraico: mishkan ("habitação")',
    shortDef: 'Tenda sagrada portátil onde a presença de Deus habitava no meio de Israel durante o deserto, antes da construção do Templo.',
    detail: 'No NT, João 1:14 usa literalmente a expressão “tabernaculou entre nós” para mostrar que Jesus é a presença plena de Deus com os humanos.',
    biblicalExample: 'Êxodo 25:8; Hebreus 9:1–12',
  },
  {
    term: 'Shemá',
    origin: 'Hebraico: shema ("ouve!")',
    shortDef: 'Declaração central da fé judaica em Deuteronômio 6:4–5: “Ouve, Israel, o Senhor nosso Deus é o único Senhor”.',
    detail: 'Jesus citou o Shemá como o maior de todos os mandamentos: amar a Deus de todo o coração, alma e entendimento.',
    biblicalExample: 'Deuteronômio 6:4–5; Marcos 12:29–30',
  },
  {
    term: 'Septuaginta',
    aliases: ['LXX'],
    origin: 'Latim: septuaginta ("setenta")',
    shortDef: 'Tradução grega antiga do Antigo Testamento feita antes de Cristo. Muito citada pelos autores do Novo Testamento.',
    detail: 'Ajudou judeus da Diáspora e os primeiros cristãos a lerem as Escrituras no idioma internacional da época.',
    biblicalExample: 'Atos 8:27–35',
  },
  {
    term: 'Teofania',
    origin: 'Grego: theos ("Deus") + phainō ("aparecer")',
    shortDef: 'Manifestação visível ou audível de Deus na história humana, como a sarça ardente diante de Moisés.',
    biblicalExample: 'Êxodo 3:2–6; Atos 7:30',
  },
  {
    term: 'Kenosis',
    origin: 'Grego: kenoō ("esvaziar-se")',
    shortDef: 'Termo usado em Filipenses 2:7 para descrever o ato voluntário de Jesus abrir mão de privilégios celestiais ao assumir forma de servo.',
    detail: 'Não significa que Ele deixou de ser Deus, mas que assumiu nossa humanidade em total humildade para nos salvar.',
    biblicalExample: 'Filipenses 2:6–8',
  },
  {
    term: 'Maná',
    origin: 'Hebraico: man hu ("que é isto?")',
    shortDef: 'Alimento diário enviado por Deus ao povo de Israel no deserto. Jesus o usou para se apresentar como o verdadeiro Pão da Vida.',
    biblicalExample: 'Êxodo 16:15; João 6:31–35',
  },
  {
    term: 'Shalom',
    origin: 'Hebraico: shalom',
    shortDef: 'Muito mais que ausência de guerra: significa paz completa, bem-estar, harmonia com Deus, consigo mesmo e com o próximo.',
    biblicalExample: 'Números 6:26; João 14:27',
  },
  {
    term: 'Maranata',
    origin: 'Aramaico: maran atha ("Vem, Senhor!")',
    shortDef: 'Oração curta dos primeiros cristãos expressando saudade e esperança ativa pela volta de Jesus Cristo.',
    biblicalExample: '1 Coríntios 16:22; Apocalipse 22:20',
  },
  {
    term: 'Aleluia',
    origin: 'Hebraico: hallelujah ("louvem ao Senhor")',
    shortDef: 'Expressão de louvor jubiloso encontrada nos Salmos e no grande cântico de vitória em Apocalipse 19.',
    biblicalExample: 'Salmos 150:1; Apocalipse 19:1',
  },
  {
    term: 'Amém',
    origin: 'Hebraico: amen ("assim seja / é firme e verdadeiro")',
    shortDef: 'Palavra de confirmação fiel que significa confiar plenamente na verdade da Palavra ou da oração.',
    biblicalExample: '2 Coríntios 1:20',
  },
  {
    term: 'Heresia',
    aliases: ['heresias', 'herético'],
    origin: 'Grego: hairesis ("escolha, facção")',
    shortDef: 'Ensino que distorce ou nega verdades essenciais do evangelho — como a divindade de Cristo ou a salvação pela graça.',
    detail: 'Nem toda diferença secundária entre igrejas é heresia; o termo aplica-se a desvios graves dos fundamentos bíblicos.',
    biblicalExample: '2 Pedro 2:1; Gálatas 1:6–9',
  },
  {
    term: 'Ortodoxia',
    origin: 'Grego: orthos ("reto") + doxa ("crença/louvor")',
    shortDef: 'Fidelidade histórica às verdades centrais das Escrituras confessadas pela fé cristã.',
    biblicalExample: 'Judas 1:3; Tito 2:1',
  },
  {
    term: 'Apócrifos',
    aliases: ['deuterocanônicos'],
    origin: 'Grego: apokryphos ("oculto")',
    shortDef: 'Livros antigos escritos entre o AT e o NT que não integram o cânon protestante de 66 livros, embora tenham valor histórico.',
    biblicalExample: 'Lucas 24:44',
  },
  {
    term: 'Escriba',
    aliases: ['escribas'],
    shortDef: 'Especialistas e copiadores da Lei no século I. Muitos ensinaram com rigor legalista, embora alguns ouvissem Jesus com sinceridade.',
    biblicalExample: 'Marcos 12:28–34',
  },
  {
    term: 'Wesleyano',
    aliases: ['wesleyana', 'wesleyanas', 'wesleyanos', 'wesleyanismo'],
    origin: 'Homenagem a John Wesley (1703–1791)',
    shortDef: 'Tradição cristã ligada ao pastor e evangelista John Wesley, que enfatiza a graça acessível a todos, o novo nascimento e a busca sincera pela santidade no amor.',
    detail: 'Deu origem ao metodismo e influenciou profundamente o movimento pentecostal e muitas igrejas evangélicas. Valoriza tanto a experiência pessoal com Deus quanto o cuidado prático com os pobres.',
    biblicalExample: 'Tito 2:11–14; 1 João 4:18–19',
  },
  {
    term: 'Arminianismo',
    aliases: ['arminiano', 'arminiana', 'arminianos', 'arminianas'],
    origin: 'Ligado a Jacó Armínio (1560–1609)',
    shortDef: 'Linha teológica que afirma que Deus oferece graça e salvação a todas as pessoas, respeitando a liberdade humana de crer ou rejeitar o evangelho.',
    detail: 'Defende que ninguém se salva por esforço próprio — a iniciativa é sempre de Deus pela graça — mas que a fé e a perseverança envolvem resposta pessoal real.',
    biblicalExample: '1 Timóteo 2:3–4; João 3:16',
  },
  {
    term: 'Calvinismo',
    aliases: ['calvinista', 'calvinistas'],
    origin: 'Ligado a João Calvino (1509–1564)',
    shortDef: 'Linha teológica que destaca a soberania absoluta de Deus na criação, na história e na salvação pela graça.',
    detail: 'Enfatiza que Deus escolhe e preserva Seus filhos com segurança eterna, convidando o cristão a confiar plenamente na graça e viver para a glória de Deus.',
    biblicalExample: 'Efésios 1:4–6; Romanos 8:29–30',
  },
  {
    term: 'Reformado',
    aliases: ['reformada', 'reformadas', 'reformados'],
    origin: 'Reforma Protestante do século XVI',
    shortDef: 'Tradições cristãs que nasceram ou seguem a herança da Reforma (como presbiterianos e batistas reformados), valorizando a autoridade exclusiva da Bíblia e a soberania divina.',
    biblicalExample: 'Efésios 2:8–9; Romanos 11:36',
  },
  {
    term: 'Graça preveniente',
    shortDef: 'A graça de Deus que chega antes de nós: é o próprio Espírito Santo despertando nosso coração para perceber o pecado e responder a Jesus.',
    detail: 'Muito usada por tradições arminianas e wesleyanas para explicar que a fé não nasce de mérito humano, mas da ajuda amorosa de Deus.',
    biblicalExample: 'João 6:44; Tito 2:11',
  },
  {
    term: 'Pedobatismo',
    aliases: ['pedobatista', 'pedobatistas', 'batismo infantil'],
    origin: 'Grego: pais ("criança") + baptizō',
    shortDef: 'Prática de algumas igrejas históricas (como presbiterianas, luteranas e anglicanas) de batizar crianças como sinal da aliança familiar com Deus.',
    biblicalExample: 'Atos 16:31–33',
  },
  {
    term: 'Credobatismo',
    aliases: ['credobatista', 'credobatistas'],
    origin: 'Latim: credo ("creio") + batismo',
    shortDef: 'Prática batista e pentecostal de batizar apenas pessoas que já professaram conscientemente sua fé em Jesus Cristo.',
    biblicalExample: 'Marcos 16:16; Atos 2:38',
  },
  {
    term: 'Pré-milenismo',
    aliases: ['pré-milenista', 'pré-milenistas'],
    shortDef: 'Interpretação de Apocalipse 20 segundo a qual Jesus voltará visivelmente antes de estabelecer um reinado literal de mil anos de paz na terra.',
    biblicalExample: 'Apocalipse 20:1–6',
  },
  {
    term: 'Amilenismo',
    aliases: ['amilenista', 'amilenistas'],
    shortDef: 'Interpretação que entende os “mil anos” de Apocalipse 20 como imagem simbólica do reinado atual de Cristo entre Sua primeira e segunda vinda.',
    biblicalExample: 'Apocalipse 20:4; Mateus 28:18',
  },
  {
    term: 'Pós-milenismo',
    aliases: ['pós-milenista', 'pós-milenistas'],
    shortDef: 'Interpretação otimista da história que espera um grande avanço do evangelho no mundo antes do retorno visível de Jesus.',
    biblicalExample: 'Mateus 13:31–33; Salmo 72',
  },
  {
    term: 'Presbiteriano',
    aliases: ['presbiteriana', 'presbiterianos', 'presbiterianas'],
    origin: 'Grego: presbyteros ("ancião/líder")',
    shortDef: 'Modelo de igreja de tradição reformada governado coletivamente por um conselho de presbíteros (anciãos) e sínodos regionais.',
    biblicalExample: 'Atos 14:23; Tito 1:5',
  },
  {
    term: 'Episcopal',
    aliases: ['episcopais'],
    origin: 'Grego: episkopos ("supervisor/bispo")',
    shortDef: 'Modelo de governo eclesiástico organizado sob a supervisão pastoral de bispos regionais (presente em igrejas anglicanas e metodistas históricas).',
    biblicalExample: '1 Timóteo 3:1–2; Tito 1:7',
  },
  {
    term: 'Congregacional',
    aliases: ['congregacionais'],
    shortDef: 'Modelo de igreja (comum entre batistas) no qual a igreja local tem autonomia sob o senhorio de Cristo, com decisões em assembleia comunitária.',
    biblicalExample: 'Mateus 18:17; Atos 6:2–5',
  },
  {
    term: 'Sínodo',
    aliases: ['sínodos'],
    origin: 'Grego: synodos ("caminho junto / assembleia")',
    shortDef: 'Reunião ou conselho regional de líderes e igrejas para decidir assuntos doutrinários, práticos e cooperativos.',
    biblicalExample: 'Atos 15:6',
  },
  {
    term: 'Dispensacionalismo',
    aliases: ['dispensacionalista', 'dispensacionalistas', 'dispensação'],
    shortDef: 'Forma de ler a Bíblia que divide a história em períodos (dispensações) e distingue com nitidez o plano de Deus para Israel e para a Igreja.',
    biblicalExample: 'Efésios 1:10; Efésios 3:2',
  },
  {
    term: 'União hipostática',
    aliases: ['hipostática'],
    origin: 'Grego: hypostasis ("natureza real / pessoa")',
    shortDef: 'Expressão clássica para confessar que Jesus é plenamente Deus e plenamente homem em uma única Pessoa, sem mistura nem divisão.',
    biblicalExample: 'João 1:14; Colossenses 2:9',
  },
  {
    term: 'Trinitariano',
    aliases: ['trinitariana', 'trinitarianas', 'trinitarianos'],
    shortDef: 'Pessoa, igreja ou confissão alinhada à fé bíblica de que existe um único Deus verdadeiro que subsiste eternamente em três Pessoas: Pai, Filho e Espírito Santo.',
    biblicalExample: 'Mateus 28:19; 2 Coríntios 13:13',
  },
  {
    term: 'Concílio ecumênico',
    aliases: ['ecumênico', 'ecumênicos', 'concílio', 'concílios'],
    shortDef: 'Grandes reuniões históricas dos primeiros séculos da Igreja para defender a fé bíblica diante de erros sobre Cristo e a Trindade.',
    biblicalExample: 'Atos 15:28',
  },
  {
    term: 'Litúrgico',
    aliases: ['litúrgica', 'litúrgicas', 'liturgia'],
    origin: 'Grego: leitourgia ("serviço público")',
    shortDef: 'Igrejas que seguem roteiros organizados de orações, leituras bíblicas e calendário cristão anual (ex.: Páscoa, Advento, Pentecostes).',
    biblicalExample: '1 Coríntios 14:40',
  },
  {
    term: 'Apostasia',
    shortDef: 'Ato consciente e persistente de abandonar a fé em Jesus Cristo depois de tê-la conhecido e professado.',
    biblicalExample: 'Hebreus 3:12; 1 Timóteo 4:1',
  },
  {
    term: 'Sacramental',
    aliases: ['sacramento', 'sacramentos'],
    shortDef: 'Termo usado por várias igrejas para ritos sagrados (como Batismo e Ceia) entendidos como sinais visíveis da graça invisível de Deus.',
    biblicalExample: '1 Coríntios 11:23–26',
  },
  {
    term: 'Segurança eterna',
    shortDef: 'Crença bíblica defendida por diversas tradições de que ninguém pode arrancar das mãos de Cristo aquele que verdadeiramente creu Nele.',
    biblicalExample: 'João 10:28–29; Romanos 8:38–39',
  },
  {
    term: 'Soteriologia',
    origin: 'Grego: sōtēria ("salvação")',
    shortDef: 'Ramo da teologia que estuda como Deus salva o ser humano por meio de Jesus Cristo: graça, fé, regeneração e santificação.',
    biblicalExample: 'Efésios 2:4–9',
  },
];

export const GLOSSARY_TERMS: GlossaryEntry[] = [
  ...BASE_GLOSSARY_TERMS.map((entry) => {
    const patch = GLOSSARY_META_PATCH[entry.term];
    return {
      ...entry,
      ...(patch ?? {}),
      id: entry.id ?? slugifyTermId(entry.term),
    };
  }),
  ...EXTRA_GLOSSARY_TERMS.map((entry) => ({
    ...entry,
    id: entry.id ?? slugifyTermId(entry.term),
  })),
];

export function findGlossaryEntry(word: string): GlossaryEntry | undefined {
  const norm = word.toLowerCase().trim();
  return GLOSSARY_TERMS.find(
    (entry) =>
      entry.id?.toLowerCase() === norm ||
      entry.term.toLowerCase() === norm ||
      entry.aliases?.some((a) => a.toLowerCase() === norm)
  );
}
