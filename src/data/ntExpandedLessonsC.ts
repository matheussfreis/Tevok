import type { NTLesson } from './ntCurriculumData';

/**
 * Pedagogical expansion for major, lengthy New Testament books (Tevok 0.4.2).
 * Adds 28 substantive, non-duplicated lessons covering essential theological arcs
 * previously missing from Mateus, Marcos, Lucas, João, Atos, Romanos, 1–2 Coríntios,
 * Hebreus e Apocalipse.
 */
export const NT_EXPANDED_PART_C: NTLesson[] = [
  // ── MATEUS (+2 → 10 lições) ──
  {
    id: 'nt-mat-9',
    bookId: 'mat',
    bookName: 'Mateus',
    group: 'Evangelhos',
    order: 1,
    title: 'O Sermão Escatológico: vigilância e fidelidade',
    subtitle: 'Viver preparados enquanto aguardamos a volta do Rei',
    keyRef: 'Mateus 24:42–46',
    chapterId: 'mat-24',
    whyItMatters:
      'No Monte das Oliveiras (Mt 24–25), Jesus responde sobre a destruição do templo e Sua vinda gloriosa, redirecionando a curiosidade sobre datas para a fidelidade diária.',
    coreIdea:
      'A verdadeira escatologia não alimenta pânico nem cálculos especulativos, mas fidelidade ativa: servir com amor, administrar bem os talentos e manter a lâmpada acesa (Mt 25:1–46).',
    contextBrief:
      'Quinto e último grande discurso de Mateus, proferido na semana da Paixão em frente ao Templo de Jerusalém, que seria destruído por Roma em 70 d.C.',
    perspectiveNote:
      'Cristãos interpretam Mateus 24 com diferentes ênfases entre o cumprimento histórico em 70 d.C. e os eventos finais antes da Parousia; todos concordam que o dia e a hora pertencem somente ao Pai (Mt 24:36).',
    keyTerm: {
      word: 'Parousia',
      meaning: 'Presença ou vinda gloriosa do Rei Jesus no final dos tempos para julgar e restaurar todas as coisas.',
    },
    application:
      'Em vez de viver ansioso pelo futuro, escolha hoje uma ação concreta de fidelidade e compaixão pelos necessitados.',
    quickQuiz: {
      prompt: 'Qual é o foco prático das parábolas de Mateus 25 (virgens, talentos e ovelhas/bodes)?',
      options: [
        'Calcular a data exata do fim do mundo',
        'Afastar-se da sociedade em isolamento total',
        'Vigilância espiritual, serviço fiel com os dons recebidos e amor prático ao próximo',
        'Substituir a graça por mérito humano',
      ],
      correctIndex: 2,
      explanation:
        'Jesus ensina que esperar Sua volta significa manter a fé viva, multiplicar o que Ele confiou e servir aos pequeninos.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-mat-10',
    bookId: 'mat',
    bookName: 'Mateus',
    group: 'Evangelhos',
    order: 1,
    title: 'A Paixão, o véu rasgado e o túmulo vazio',
    subtitle: 'O Rei crucificado que abre acesso direto ao Pai',
    keyRef: 'Mateus 27:50–51',
    chapterId: 'mat-27',
    whyItMatters:
      'O clímax do Evangelho de Mateus mostra que o trono do Messias começa na cruz, onde o véu do templo se rasga de alto a baixo e a ressurreição inaugura a nova criação.',
    coreIdea:
      'Quando Jesus entrega o espírito, Deus mesmo rasga o véu do Lugar Santíssimo, declarando que o sacrifício perfeito removeu a barreira do pecado (Mt 27:51; 28:6).',
    contextBrief:
      'Mateus sublinha o cumprimento das profecias messiânicas (Sl 22; Is 53) e inclui o testemunho do centurião romano e das mulheres como primeiras testemunhas da ressurreição.',
    keyTerm: {
      word: 'Expiação',
      meaning: 'Obra redentora de Cristo na cruz que remove a culpa do pecado e reconcilia o ser humano com Deus.',
    },
    application:
      'Aproxime-se hoje de Deus em oração com confiança filial, lembrando que o caminho foi aberto pelo sangue de Jesus.',
    quickQuiz: {
      prompt: 'O que simbolizou o rasgar do véu do templo de alto a baixo na morte de Jesus (Mateus 27:51)?',
      options: [
        'Um acidente causado por descuido dos sacerdotes',
        'O acesso direto a Deus aberto pelo sacrifício suficiente de Cristo',
        'O fim da necessidade de orar',
        'A transferência do templo para Roma',
      ],
      correctIndex: 1,
      explanation:
        'Rasgado de alto a baixo (por iniciativa divina), o véu indicou que a mediação definitiva em Cristo franqueou o acesso ao Santo dos Santos.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },

  // ── MARCOS (+1 → 8 lições) ──
  {
    id: 'nt-mrk-9',
    bookId: 'mrk',
    bookName: 'Marcos',
    group: 'Evangelhos',
    order: 2,
    title: 'Da Transfiguração ao Getsêmani: glória e entrega',
    subtitle: 'O Filho amado que abraça o cálice da obediência',
    keyRef: 'Marcos 14:36',
    chapterId: 'mrk-14',
    whyItMatters:
      'Marcos coloca lado a lado a glória divina de Jesus no monte (Mc 9:2–8) e Sua angústia honesta no Getsêmani (Mc 14:32–42), revelando que obediência verdadeira custa entrega real.',
    coreIdea:
      'O mesmo Pai que declara “Este é o Meu Filho amado; a Ele ouvi” escuta no Getsêmani o clamor “Aba, Pai… não seja o que eu quero, mas o que Tu queres”.',
    contextBrief:
      'Marcos preserva a palavra aramaica original “Aba” (Pai querido) dita por Jesus, mostrando intimidade profunda mesmo no sofrimento extremo.',
    keyTerm: {
      word: 'Aba',
      meaning: 'Expressão aramaica de intimidade e confiança filial dirigida a Deus Pai.',
    },
    application:
      'Diante de uma decisão difícil hoje, apresente seus desejos com sinceridade a Deus e conclua confiando na vontade soberana do Pai.',
    quickQuiz: {
      prompt: 'O que a oração de Jesus no Getsêmani (“Aba, Pai… não a minha vontade, mas a Tua”) ensina ao discípulo?',
      options: [
        'Que sentir tristeza diante de provações é falta de fé',
        'Que podemos falar com Deus com honestidade profunda e ainda assim escolher obedecer ao Pai',
        'Que Jesus não sabia o que aconteceria em Jerusalém',
        'Que devemos orar apenas em silêncio absoluto',
      ],
      correctIndex: 1,
      explanation:
        'Jesus une transparência emocional e submissão confiante, modelo supremo de oração nos momentos de angústia.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },

  // ── LUCAS (+3 → 10 lições) ──
  {
    id: 'nt-luk-9',
    bookId: 'luk',
    bookName: 'Lucas',
    group: 'Evangelhos',
    order: 3,
    title: 'O Sermão da Planície e o amor aos inimigos',
    subtitle: 'A ética contracultural do Reino de Deus',
    keyRef: 'Lucas 6:27–31',
    chapterId: 'luk-6',
    whyItMatters:
      'Em Lucas 6, Jesus desce com os discípulos a um lugar plano e ensina uma justiça marcada pela misericórdia: amar inimigos, abençoar e refletir o caráter do Pai.',
    coreIdea:
      'O discípulo não responde ao mal na mesma moeda; sua medida de perdão e generosidade brota da misericórdia recebida de Deus (Lc 6:36).',
    contextBrief:
      'Diferente da cultura greco-romana de reciprocidade (“faço bem apenas a quem pode retribuir”), Jesus chama Seus seguidores a amar sem interesse de troca.',
    keyTerm: {
      word: 'Misericórdia',
      meaning: 'Compaixão ativa que escolhe abençoar e socorrer mesmo quem não merece retribuição.',
    },
    application:
      'Ore hoje pelo bem de alguém com quem você teve atrito recente, pedindo graça para responder com mansidão.',
    quickQuiz: {
      prompt: 'Segundo Lucas 6:32–36, o que diferencia o amor cristão da reciprocidade comum?',
      options: [
        'Amar somente quem pertence à mesma família',
        'Fazer o bem e perdoar mesmo quando não há garantia de retorno, imitando a misericórdia do Pai',
        'Ignorar completamente injustiças cometidas contra os fracos',
        'Evitar qualquer convivência com pessoas diferentes',
      ],
      correctIndex: 1,
      explanation:
        'Jesus mostra que até pecadores amam quem os ama; os filhos do Altíssimo refletem o Pai ao amar e abençoar de modo gratuito.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },
  {
    id: 'nt-luk-10',
    bookId: 'luk',
    bookName: 'Lucas',
    group: 'Evangelhos',
    order: 3,
    title: 'O custo do discipulado e a cruz diária',
    subtitle: 'Seguir Jesus com coração inteiro e lucidez',
    keyRef: 'Lucas 9:23–24',
    chapterId: 'luk-9',
    whyItMatters:
      'Na longa jornada de Lucas rumo a Jerusalém (Lc 9:51–19:27), Jesus convida multidões a calcular o custo do seguimento, rejeitando uma fé superficial ou interesseira.',
    coreIdea:
      'Seguir Jesus significa negar o egocentrismo diariamente, tomar a cruz da obediência e descobrir que quem entrega sua vida a Cristo a encontra de verdade (Lc 9:23–25; 14:27–33).',
    contextBrief:
      'A imagem da cruz era brutalmente concreta no século I sob Roma: quem carregava o madeiro já havia renunciado ao controle sobre o próprio futuro.',
    keyTerm: {
      word: 'Discipulado',
      meaning: 'Caminhada intencional de aprendizado, obediência e semelhança crescente com Jesus.',
    },
    application:
      'Identifique uma área em que você tem resistido à direção de Cristo e entregue essa prioridade em oração hoje.',
    quickQuiz: {
      prompt: 'Por que Jesus conta as parábolas da torre e do rei em guerra em Lucas 14:28–33?',
      options: [
        'Para ensinar arquitetura e estratégia militar',
        'Para desanimar as pessoas de segui-Lo',
        'Para chamar o discípulo a decidir com seriedade e entrega total, não por impulso momentâneo',
        'Para exigir que todos construam templos',
      ],
      correctIndex: 2,
      explanation:
        'Jesus deseja discípulos lúcidos que compreendam o valor supremo do Reino e estejam dispostos a colocar Cristo em primeiro lugar.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },
  {
    id: 'nt-luk-11',
    bookId: 'luk',
    bookName: 'Lucas',
    group: 'Evangelhos',
    order: 3,
    title: 'A cruz de graça e o perdão ao malfeitor',
    subtitle: 'A misericórdia de Jesus até o último suspiro',
    keyRef: 'Lucas 23:42–43',
    chapterId: 'luk-23',
    whyItMatters:
      'Somente Lucas registra as palavras de perdão na cruz (“Pai, perdoa-lhes”) e o diálogo com o ladrão arrependido, demonstrando a pureza da salvação pela graça.',
    coreIdea:
      'O malfeitor crucificado não pôde realizar obras religiosas nem rituais; bastou arrependimento sincero e fé em Jesus para ouvir: “Hoje estarás comigo no Paraíso”.',
    contextBrief:
      'Lucas destaca Jesus como o Salvador compassivo que acolhe marginalizados do começo ao fim do Evangelho — da manjedoura ao Calvário.',
    keyTerm: {
      word: 'Sola Gratia',
      meaning: 'Princípio bíblico de que a salvação é dom inteiramente gratuito de Deus, recebido pela fé, não por méritos.',
    },
    application:
      'Agradeça a Deus hoje porque sua aceitação diante dEle repousa na obra consumada de Jesus, e leve essa esperança a quem se sente distante.',
    quickQuiz: {
      prompt: 'O que a promessa de Jesus ao malfeitor arrependido em Lucas 23:43 confirma sobre a salvação?',
      options: [
        'Que a salvação depende de longos anos de obras meritórias',
        'Que a salvação é concedida pela graça mediante arrependimento sincero e fé em Cristo',
        'Que não existe vida após a morte',
        'Que apenas líderes religiosos entram no Reino',
      ],
      correctIndex: 1,
      explanation:
        'Sem nada a oferecer nas mãos pregadas, o ladrão creu em Jesus e recebeu imediatamente a promessa de estar com Ele no Paraíso.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },

  // ── JOÃO (+4 → 10 lições) ──
  {
    id: 'nt-jhn-9',
    bookId: 'jhn',
    bookName: 'João',
    group: 'Evangelhos',
    order: 4,
    title: 'O Pão da Vida e o sentido dos 7 sinais',
    subtitle: 'Os milagres apontam para quem Jesus é',
    keyRef: 'João 6:35',
    chapterId: 'jhn-6',
    whyItMatters:
      'Em João, os milagres são chamados de “sinais” (sēmeia) porque não são fins em si mesmos: apontam para Jesus como o sustento eterno da alma.',
    coreIdea:
      'Após multiplicar pães, Jesus corrige quem busca apenas benefício material e se revela como o Pão vivo que desceu do céu para saciar a fome espiritual (Jo 6:26–35).',
    contextBrief:
      'A cena ocorre próximo à Páscoa na Galileia, evocando o maná no deserto (Êx 16) e revelando que Cristo é maior que Moisés.',
    keyTerm: {
      word: 'Sēmeion (Sinal)',
      meaning: 'Milagre no Evangelho de João que revela a identidade divina e a missão salvadora de Jesus.',
    },
    application:
      'Examine suas motivações ao orar hoje: você busca apenas as dádivas de Deus ou a comunhão com o próprio Cristo?',
    quickQuiz: {
      prompt: 'Por que o Evangelho de João chama os milagres de Jesus de “sinais” (João 6:26; 20:30–31)?',
      options: [
        'Porque eram pequenos demais para serem notados',
        'Porque apontam para a identidade divina de Jesus para que creiamos e tenhamos vida nEle',
        'Porque serviam apenas para impressionar autoridades romanas',
        'Porque substituíam os ensinamentos das Escrituras',
      ],
      correctIndex: 1,
      explanation:
        'João declara explicitamente em 20:31 que os sinais foram registrados para gerar fé em Jesus como o Cristo, o Filho de Deus.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-jhn-10',
    bookId: 'jhn',
    bookName: 'João',
    group: 'Evangelhos',
    order: 4,
    title: 'Lázaro: “Eu sou a Ressurreição e a Vida”',
    subtitle: 'Compaixão nas lágrimas e poder sobre a morte',
    keyRef: 'João 11:25–26',
    chapterId: 'jhn-11',
    whyItMatters:
      'O sétimo grande sinal de João une a humanidade profunda de Jesus (“Jesus chorou”, Jo 11:35) à Sua autoridade absoluta sobre a morte.',
    coreIdea:
      'Jesus não apenas realiza a ressurreição no último dia — Ele próprio é a Ressurreição e a Vida; crer nEle vence o domínio final da morte.',
    contextBrief:
      'Betânia ficava a cerca de 3 km de Jerusalém; o sinal de Lázaro foi tão público que acelerou a decisão do Sinédrio de prender Jesus (Jo 11:47–53).',
    keyTerm: {
      word: 'Zōē (Vida eterna)',
      meaning: 'Mais que duração infinita: qualidade de vida em comunhão plena com Deus, iniciada já no presente pela fé em Cristo.',
    },
    application:
      'Leve hoje suas dores e lutos a Jesus sabendo que Ele chora conosco e tem poder para transformar morte em esperança.',
    quickQuiz: {
      prompt: 'O que o episódio de Lázaro (João 11:25–35) revela simultaneamente sobre Jesus?',
      options: [
        'Indiferença diante da dor humana',
        'Plena compaixão humana (Ele chorou) e autoridade divina soberana sobre a morte',
        'Que amigos de Jesus nunca enfrentam doença ou luto',
        'Que a fé elimina qualquer tristeza',
      ],
      correctIndex: 1,
      explanation:
        'Jesus se compadece profundamente diante do túmulo e, ao mesmo tempo, chama Lázaro para fora com autoridade divina.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-jhn-11',
    bookId: 'jhn',
    bookName: 'João',
    group: 'Evangelhos',
    order: 4,
    title: 'A Oração Sacerdotal pela santidade e unidade',
    subtitle: 'Jesus intercede pelos discípulos de todas as gerações',
    keyRef: 'João 17:20–21',
    chapterId: 'jhn-17',
    whyItMatters:
      'Na noite anterior à cruz, Jesus ora pelo Pai, pelos apóstolos e por todos os que creriam pela palavra deles — inclusive nós hoje.',
    coreIdea:
      'A vida eterna é conhecer o único Deus verdadeiro e a Jesus Cristo (Jo 17:3); a unidade amorosa e santificada na Palavra é o testemunho visível da Igreja ao mundo.',
    contextBrief:
      'João 17 encerra o Discurso do Cenáculo (Jo 13–17), momentos antes de atravessarem o ribeiro de Cedrom rumo ao jardim.',
    keyTerm: {
      word: 'Santificação',
      meaning: 'Separação para Deus e transformação contínua do caráter pela verdade da Palavra e ação do Espírito.',
    },
    application:
      'Ore hoje pela unidade espiritual de sua igreja local e dos cristãos de sua cidade, rejeitando divisões e maledicência.',
    quickQuiz: {
      prompt: 'Em João 17:17–21, quais são dois pedidos centrais de Jesus para Seus discípulos?',
      options: [
        'Retirá-los imediatamente do mundo e dar-lhes poder político',
        'Santificá-los na verdade da Palavra e guardá-los em unidade para que o mundo creia',
        'Isentá-los de qualquer tribulação ou oposição',
        'Construir um novo templo em Galileia',
      ],
      correctIndex: 1,
      explanation:
        'Jesus pede que sejamos santificados pela verdade da Palavra e unidos no amor divino como testemunho missionário.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-jhn-12',
    bookId: 'jhn',
    bookName: 'João',
    group: 'Evangelhos',
    order: 4,
    title: '“Está consumado” e a restauração de Pedro',
    subtitle: 'Graça que paga toda a dívida e restaura quem falhou',
    keyRef: 'João 19:30',
    chapterId: 'jhn-19',
    whyItMatters:
      'O final de João mostra o grito de vitória na cruz (“Está consumado”) seguido pelo encontro restaurador do Cristo ressurreto com Pedro na praia da Galileia (Jo 21).',
    coreIdea:
      'Tetelestai anuncia que a obra redentora foi paga integralmente; e quem falhou — como Pedro após negar Jesus três vezes — é restaurado pelo amor de Cristo para voltar a servir.',
    contextBrief:
      'Nos papiros comerciais do século I, a palavra grega “tetelestai” era carimbada em recibos para declarar uma dívida completamente quitada.',
    keyTerm: {
      word: 'Tetelestai',
      meaning: '“Está consumado / integralmente pago” — declaração de vitória plena de Jesus na cruz.',
    },
    application:
      'Se alguma falha passada tem paralisado seu serviço a Deus, receba hoje o perdão de Cristo e responda ao chamado: “Apascenta as minhas ovelhas”.',
    quickQuiz: {
      prompt: 'Qual o significado das três perguntas de Jesus a Pedro (“Tu me amas?”) em João 21:15–17?',
      options: [
        'Humilhar Pedro diante dos outros apóstolos',
        'Restaurar graciosamente Pedro após suas três negações e recomissioná-lo ao cuidado pastoral',
        'Testar a memória histórica de Pedro',
        'Remover Pedro da liderança da igreja',
      ],
      correctIndex: 1,
      explanation:
        'Jesus cura a culpa de Pedro com graça pessoal e o restaura para pastorear o rebanho a partir do amor a Cristo.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },

  // ── ATOS (+3 → 10 lições) ──
  {
    id: 'nt-act-9',
    bookId: 'act',
    bookName: 'Atos',
    group: 'Atos',
    order: 5,
    title: 'Cornélio: o Espírito derrubando barreiras',
    subtitle: 'O Evangelho alcança os gentios sem acepção de pessoas',
    keyRef: 'Atos 10:34–35',
    chapterId: 'act-10',
    whyItMatters:
      'A conversão do centurião romano Cornélio marca o ponto de virada em que a Igreja compreende que a salvação e o derramamento do Espírito são para todos os povos.',
    coreIdea:
      'Deus prepara tanto o coração de Cornélio quanto o de Pedro, confirmando com o derramamento do Espírito Santo que não faz acepção de pessoas (At 10:44–48).',
    contextBrief:
      'Em Cesareia Marítima, sede do governo romano na Judeia, judeus piedosos evitavam entrar na casa de gentios; a visão do lençol em Jope quebrou esse preconceito religioso.',
    perspectiveNote:
      'Na tradição batista pentecostal, Atos 10:44–46 destaca a ação soberana e contemporânea do Espírito Santo confirmando a inclusão de todos os povos na família da fé.',
    keyTerm: {
      word: 'Gentios',
      meaning: 'Povos não judeus que, por meio de Cristo, tornam-se coerdeiros das promessas de Deus.',
    },
    application:
      'Peça a Deus discernimento para remover qualquer preconceito cultural ou social que limite seu testemunho cristão.',
    quickQuiz: {
      prompt: 'Como Deus confirmou publicamente a Pedro que os gentios deviam ser recebidos na Igreja (Atos 10:44–47)?',
      options: [
        'Exigindo que Cornélio se mudasse para Jerusalém',
        'Derramando o Espírito Santo sobre a casa de Cornélio enquanto ouviam a Palavra',
        'Enviando uma carta oficial do imperador romano',
        'Ordenando a circuncisão prévia de toda a família',
      ],
      correctIndex: 1,
      explanation:
        'O Espírito Santo caiu sobre todos os que ouviam a mensagem, provando que Deus purificou o coração deles pela fé.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-act-10',
    bookId: 'act',
    bookName: 'Atos',
    group: 'Atos',
    order: 5,
    title: 'O Concílio de Jerusalém: salvos pela graça',
    subtitle: 'A Igreja decide em unidade contra o legalismo',
    keyRef: 'Atos 15:11',
    chapterId: 'act-15',
    whyItMatters:
      'No centro estrutural de Atos (cap. 15), apóstolos e presbíteros enfrentam a primeira grande crise doutrinária e preservam a pureza do Evangelho da graça.',
    coreIdea:
      'Judeus e gentios são salvos da mesma maneira — pela graça do Senhor Jesus, sem impor o jugo da lei cerimonial mosaica sobre os novos convertidos (At 15:8–11).',
    contextBrief:
      'Ouvindo o testemunho missionário de Paulo e Barnabé e examinando as Escrituras (Am 9:11–12), Tiago e os irmãos redigem uma carta conciliadora para preservar a comunhão à mesa.',
    keyTerm: {
      word: 'Concílio de Jerusalém',
      meaning: 'Assembleia apostólica (~49 d.C.) que confirmou a salvação pela graça mediante a fé sem exigir circuncisão dos gentios.',
    },
    application:
      'Ao lidar com divergências na comunidade cristã, una fidelidade às Escrituras, escuta humilde e cuidado pastoral pela comunhão.',
    quickQuiz: {
      prompt: 'Qual foi a decisão doutrinária central do Concílio de Jerusalém em Atos 15?',
      options: [
        'Exigir que todos os gentios guardassem todos os rituais da lei de Moisés',
        'Afirmar que tanto judeus quanto gentios são salvos pela graça de Jesus, sem impor a circuncisão',
        'Separar permanentemente igrejas judaicas e gentílicas',
        'Encerrar as viagens missionárias de Paulo',
      ],
      correctIndex: 1,
      explanation:
        'Pedro e Tiago afirmaram que a salvação é somente pela graça de Cristo, recomendando apenas cuidados práticos para favorecer a comunhão.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-act-11',
    bookId: 'act',
    bookName: 'Atos',
    group: 'Atos',
    order: 5,
    title: 'De Atenas a Roma: o Evangelho sem algemas',
    subtitle: 'Contextualização fiel e coragem até os confins da terra',
    keyRef: 'Atos 28:30–31',
    chapterId: 'act-28',
    whyItMatters:
      'A parte final de Atos (cap. 17–28) mostra Paulo dialogando com filósofos no Areópago, formando discípulos em Éfeso e pregando o Reino em Roma mesmo preso.',
    coreIdea:
      'O Evangelho se adapta à cultura para se fazer entender (como em Atenas), sem jamais negociar a cruz e a ressurreição; mesmo em cadeias, a Palavra avança desimpedida.',
    contextBrief:
      'Atos termina de modo aberto em Roma com o advérbio grego “akōlytōs” (“sem impedimento”), convidando cada nova geração de cristãos a continuar a missão.',
    keyTerm: {
      word: 'Contextualização',
      meaning: 'Comunicar o Evangelho imutável usando linguagem e pontes culturais compreensíveis aos ouvintes.',
    },
    application:
      'Pense em alguém fora da igreja e pergunte-se como explicar a esperança em Cristo com respeito, clareza e sem jargões difíceis.',
    quickQuiz: {
      prompt: 'Como Paulo iniciou sua pregação aos filósofos gregos no Areópago em Atenas (Atos 17:22–31)?',
      options: [
        'Insultando a cultura grega desde a primeira frase',
        'Partindo do altar “ao Deus desconhecido” como ponte para anunciar o Criador e o Cristo ressurreto',
        'Omitindo a ressurreição de Jesus para evitar críticas',
        'Recitando genealogias do Antigo Testamento sem explicação',
      ],
      correctIndex: 1,
      explanation:
        'Paulo usa uma ponte cultural inteligente e então proclama fielmente o Deus Criador, o arrependimento e a ressurreição de Cristo.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },

  // ── ROMANOS (+4 → 10 lições) ──
  {
    id: 'nt-rom-9',
    bookId: 'rom',
    bookName: 'Romanos',
    group: 'Cartas Paulinas',
    order: 6,
    title: 'Diagnóstico humano e a justiça de Deus revelada',
    subtitle: 'Por que todos precisam da graça (Romanos 1–3)',
    keyRef: 'Romanos 3:23–24',
    chapterId: 'rom-3',
    whyItMatters:
      'Antes de apresentar a solução da cruz, Paulo demonstra em Romanos 1–3 que tanto gentios quanto religiosos estão debaixo do pecado e incapazes de se autojustificar.',
    coreIdea:
      '“Todos pecaram e destituídos estão da glória de Deus”, mas somos justificados gratuitamente pela graça, mediante a redenção que há em Cristo Jesus (Rm 3:23–25).',
    contextBrief:
      'Paulo constrói um tribunal retórico em Rm 1:18–3:20 para desmontar tanto a idolatria pagã quanto o orgulho moralista, preparando a grande virada “Mas agora…” (Rm 3:21).',
    keyTerm: {
      word: 'Propiciação',
      meaning: 'Sacrifício de Cristo que satisfaz plenamente a justiça santa de Deus e manifesta Seu amor perdoador.',
    },
    application:
      'Renuncie hoje a qualquer orgulho espiritual de comparação com os outros, reconhecendo que todos vivemos inteiramente pela graça.',
    quickQuiz: {
      prompt: 'Qual é o papel da Lei de Moisés segundo Romanos 3:20?',
      options: [
        'Salvar quem cumpre a maioria dos mandamentos',
        'Tornar evidente o conhecimento do pecado, apontando nossa necessidade da graça em Cristo',
        'Substituir a fé em Jesus',
        'Valer apenas para quem vive em Roma',
      ],
      correctIndex: 1,
      explanation:
        'A Lei funciona como espelho fiel que revela o pecado, conduzindo-nos à justiça de Deus recebida pela fé em Cristo.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-rom-10',
    bookId: 'rom',
    bookName: 'Romanos',
    group: 'Cartas Paulinas',
    order: 6,
    title: 'Abraão e a justificação somente pela fé',
    subtitle: 'A fé sempre foi o caminho de Deus (Romanos 4)',
    keyRef: 'Romanos 4:3–5',
    chapterId: 'rom-4',
    whyItMatters:
      'Paulo prova a partir do Antigo Testamento (Gênesis 15:6 e Salmo 32) que a justificação pela fé não é novidade tardia, mas o plano eterno de Deus desde Abraão.',
    coreIdea:
      'Abraão foi declarado justo por crer na promessa de Deus antes mesmo da circuncisão, tornando-se pai espiritual de todos os que creem — judeus e gentios.',
    contextBrief:
      'Para os leitores judeus em Roma, Abraão era o modelo máximo de fidelidade; mostrar que ele creu antes da Lei unia toda a igreja romana sob a mesma graça.',
    keyTerm: {
      word: 'Justificação',
      meaning: 'Ato gracioso pelo qual Deus declara justo o pecador arrependido com base na justiça perfeita de Cristo.',
    },
    application:
      'Descanse hoje na certeza de que Deus não mede seu amor pela sua perfeição, mas pela fé depositada em Jesus.',
    quickQuiz: {
      prompt: 'Por que Paulo destaca em Romanos 4:9–11 que Abraão foi justificado ANTES da circuncisão?',
      options: [
        'Para provar que a fé independe de ritos cerimoniais e abre a promessa a todos os povos',
        'Para dizer que o Antigo Testamento não tem valor',
        'Porque Abraão nunca recebeu a aliança',
        'Para negar a história de Israel',
      ],
      correctIndex: 0,
      explanation:
        'A circuncisão foi selo da justiça pela fé que Abraão já possuía, provando que a salvação pela fé alcança todos os que creem.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },
  {
    id: 'nt-rom-11',
    bookId: 'rom',
    bookName: 'Romanos',
    group: 'Cartas Paulinas',
    order: 6,
    title: 'Israel, soberania e a misericórdia de Deus',
    subtitle: 'A fidelidade divina na história (Romanos 9–11)',
    keyRef: 'Romanos 11:33–36',
    chapterId: 'rom-11',
    whyItMatters:
      'Romanos 9–11 responde a uma pergunta decisiva: se muitos em Israel rejeitaram o Messias, falhou a Palavra de Deus? Paulo demonstra que a promessa divina permanece fiel.',
    coreIdea:
      'Deus é soberano em Sua misericórdia, enxerta os gentios na oliveira das promessas pela fé e adverte contra toda arrogância, concluindo em doxologia: “dEle, por Ele e para Ele são todas as coisas”.',
    contextBrief:
      'Na igreja de Roma, cristãos gentios corriam o risco de desprezar os irmãos judeus após o edito de Cláudio; Paulo restaura a humildade e o respeito pelas raízes bíblicas.',
    perspectiveNote:
      'Romanos 9–11 gera diálogos respeitosos entre leituras reformadas (ênfase na eleição soberana) e arminianas/wesleyanas (ênfase na eleição corporativa e resposta da fé); ambas se curvam diante da misericórdia de Deus (Rm 11:32–36).',
    keyTerm: {
      word: 'Doxologia',
      meaning: 'Louvor solene que exalta a sabedoria, grandeza e glória de Deus ao contemplar Sua obra.',
    },
    application:
      'Diante dos mistérios que ultrapassam sua compreensão, responda com humildade e adoração, confiando na sabedoria de Deus.',
    quickQuiz: {
      prompt: 'Qual advertência prática Paulo dirige aos cristãos gentios na metáfora da oliveira (Romanos 11:17–21)?',
      options: [
        'Orgulhar-se de terem substituído completamente Israel',
        'Não se ensoberbecer contra os ramos naturais, lembrando que permanecem de pé apenas pela graça e fé',
        'Abandonar a leitura do Antigo Testamento',
        'Evitar evangelizar pessoas de outras culturas',
      ],
      correctIndex: 1,
      explanation:
        'A raiz sustenta os ramos enxertados: a consciência da graça sempre produz humildade, jamais arrogância.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-rom-12',
    bookId: 'rom',
    bookName: 'Romanos',
    group: 'Cartas Paulinas',
    order: 6,
    title: 'Cidadania, consciência e amor em questões secundárias',
    subtitle: 'A maturidade cristã na vida pública e na igreja (Romanos 13–14)',
    keyRef: 'Romanos 14:17–19',
    chapterId: 'rom-14',
    whyItMatters:
      'A doutrina profunda de Romanos desemboca em vida prática: integridade cívica, dívida contínua do amor e respeito entre cristãos que divergem em questões secundárias.',
    coreIdea:
      'O Reino de Deus não é comida nem bebida, mas justiça, paz e alegria no Espírito Santo; portanto, não despreze nem julgue seu irmão em convicções secundárias.',
    contextBrief:
      'Em Roma, cristãos judeus e gentios debatiam sobre carnes e dias especiais; Paulo estabelece o critério do amor que edifica o irmão mais fraco.',
    keyTerm: {
      word: 'Consciência cristã',
      meaning: 'Discernimento interior instruído pela Palavra e pelo Espírito para agir com fé e amor ao próximo.',
    },
    application:
      'Em uma discussão sobre tema secundário hoje, priorize a paz e a edificação do irmão em vez de tentar vencer o debate.',
    quickQuiz: {
      prompt: 'Segundo Romanos 14:1–19, como a igreja deve tratar divergências sobre questões secundárias (como alimentos ou dias)?',
      options: [
        'Expulsando quem pensa diferente em costumes secundários',
        'Acolhendo-se mutuamente sem desprezo nem julgamento, priorizando a paz e a edificação',
        'Obrigando todos a seguir exatamente os mesmos hábitos culturais',
        'Evitando falar sobre fé na comunidade',
      ],
      correctIndex: 1,
      explanation:
        'Nas verdades centrais do Evangelho há unidade; nas questões secundárias, Paulo ordena acolhimento, liberdade responsável e amor.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },

  // ── 1 CORÍNTIOS (+4 → 10 lições) ──
  {
    id: 'nt-1co-9',
    bookId: '1co',
    bookName: '1 Coríntios',
    group: 'Cartas Paulinas',
    order: 7,
    title: 'Unidade na igreja contra o espírito partidário',
    subtitle: 'Servos de Cristo, não ídolos humanos (1 Coríntios 1–3)',
    keyRef: '1 Coríntios 3:5–7',
    chapterId: '1co-3',
    whyItMatters:
      'Corinto se dividia em facções (“eu sou de Paulo”, “eu de Apolo”), confundindo carisma de pregadores com a centralidade de Cristo.',
    coreIdea:
      'Líderes são apenas cooperadores — um planta, outro rega, mas somente Deus dá o crescimento; o único fundamento da Igreja é Jesus Cristo (1Co 3:6–11).',
    contextBrief:
      'Na cultura grega de Corinto, oradores famosos disputavam seguidores por estilo retórico; essa mentalidade mundana havia invadido a igreja.',
    keyTerm: {
      word: 'Edificação (Oikodomē)',
      meaning: 'Construção espiritual da igreja sobre Cristo como alicerce único, gerando maturidade e unidade.',
    },
    application:
      'Honre seus pastores e professores, mas mantenha sua lealdade suprema fixada em Cristo e na Palavra, não em celebridades religiosas.',
    quickQuiz: {
      prompt: 'Como Paulo resolve as divisões partidárias em torno de líderes em 1 Coríntios 3:5–9?',
      options: [
        'Escolhendo qual apóstolo era o mais eloquente',
        'Lembrando que líderes são apenas servos e que somente Deus dá o crescimento sobre o alicerce que é Cristo',
        'Proibindo o ensino público na igreja',
        'Dividindo a igreja de Corinto em grupos separados por preferência',
      ],
      correctIndex: 1,
      explanation:
        'Quando Cristo ocupa o centro, desaparece a rivalidade humana e os ministros servem juntos ao mesmo Senhor.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },
  {
    id: 'nt-1co-10',
    bookId: '1co',
    bookName: '1 Coríntios',
    group: 'Cartas Paulinas',
    order: 7,
    title: 'O corpo como templo do Espírito Santo',
    subtitle: 'Santidade integral em uma cultura permissiva (1 Coríntios 6)',
    keyRef: '1 Coríntios 6:19–20',
    chapterId: '1co-6',
    whyItMatters:
      'Contra o slogan coríntio “tudo me é lícito”, Paulo ensina que a redenção alcança o ser inteiro — espírito, alma e corpo — comprado por alto preço.',
    coreIdea:
      'Nosso corpo não é descartável nem propriedade autônoma: é santuário do Espírito Santo, chamado a glorificar a Deus em pureza e domínio próprio.',
    contextBrief:
      'Corinto era cidade portuária famosa pela imoralidade ligada a cultos pagãos e pelo dualismo grego que desprezava o corpo físico.',
    keyTerm: {
      word: 'Naos (Santuário)',
      meaning: 'Termo grego para o lugar interno onde Deus habita — aplicado por Paulo tanto à igreja reunida quanto ao corpo do cristão.',
    },
    application:
      'Cuide hoje de seus hábitos, pensamentos e escolhas físicas como mordomo do templo em que o Espírito Santo habita.',
    quickQuiz: {
      prompt: 'Qual é o fundamento teológico que Paulo usa em 1 Coríntios 6:19–20 para chamar à pureza?',
      options: [
        'O medo de ser mal visto pelos vizinhos',
        'O fato de o corpo ser templo do Espírito Santo e termos sido comprados pelo alto preço do sacrifício de Cristo',
        'A ideia grega de que o corpo material não importa',
        'Uma regra temporária válida apenas para Corinto',
      ],
      correctIndex: 1,
      explanation:
        'A santidade cristã nasce da nossa identidade redimida: pertencemos a Cristo e abrigamos a presença do Espírito Santo.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },
  {
    id: 'nt-1co-11',
    bookId: '1co',
    bookName: '1 Coríntios',
    group: 'Cartas Paulinas',
    order: 7,
    title: 'Liberdade cristã guiada pelo amor ao irmão',
    subtitle: '“O conhecimento ensoberbece, mas o amor edifica” (1 Coríntios 8–10)',
    keyRef: '1 Coríntios 10:23–24, 31',
    chapterId: '1co-10',
    whyItMatters:
      'Em 1 Coríntios 8–10, Paulo ensina como exercer a liberdade em Cristo sem ferir a consciência de irmãos novos na fé e sem flertar com a idolatria.',
    coreIdea:
      'Nem tudo o que é lícito convém ou edifica; o critério supremo do cristão maduro é fazer todas as coisas para a glória de Deus e o bem espiritual do próximo.',
    contextBrief:
      'A carne vendida nos mercados de Corinto frequentemente provinha de templos pagãos, gerando dilemas reais de consciência para novos convertidos.',
    keyTerm: {
      word: 'Edificação mútua',
      meaning: 'Usar a própria liberdade com responsabilidade para fortalecer — nunca fazer tropeçar — a fé do irmão.',
    },
    application:
      'Antes de defender um direito pessoal hoje, pergunte: isso edifica as pessoas ao meu redor e glorifica a Deus?',
    quickQuiz: {
      prompt: 'Qual princípio sintetiza o ensino de Paulo sobre liberdade cristã em 1 Coríntios 8–10?',
      options: [
        'Usar a liberdade sem se importar com o impacto sobre outros cristãos',
        'O amor que edifica e a glória de Deus orientam o uso responsável da nossa liberdade',
        'Conhecimento teológico substitui o cuidado pastoral',
        'Tudo o que é permitido legalmente sempre convém espiritualmente',
      ],
      correctIndex: 1,
      explanation:
        'A verdadeira maturidade sabe abrir mão de direitos legítimos por amor ao irmão e para que Cristo seja glorificado.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },
  {
    id: 'nt-1co-12',
    bookId: '1co',
    bookName: '1 Coríntios',
    group: 'Cartas Paulinas',
    order: 7,
    title: 'Profecia, línguas e ordem no culto cristão',
    subtitle: 'Fervor espiritual com clareza e decência (1 Coríntios 14)',
    keyRef: '1 Coríntios 14:26, 40',
    chapterId: '1co-14',
    whyItMatters:
      'Após exaltar o amor em 1 Coríntios 13, Paulo orienta a prática saudável dos dons espirituais no culto público, unindo abertura ao Espírito e ordem.',
    coreIdea:
      'No culto congregacional, tudo deve ser feito para edificação, com inteligência, interpretação quando houver línguas, decência e ordem — pois Deus não é Deus de confusão, mas de paz (1Co 14:33, 40).',
    contextBrief:
      'Em Corinto, reuniões desordenadas confundiam visitantes; Paulo não proíbe os dons (“não proibais o falar em línguas”, 14:39), mas os disciplina para edificar toda a igreja.',
    perspectiveNote:
      'Na tradição batista pentecostal, 1 Coríntios 14 é referência central para unir busca sincera pelos dons do Espírito (continuísmo) com reverência, submissão bíblica e ordem no culto.',
    keyTerm: {
      word: 'Edificação congregacional',
      meaning: 'Critério bíblico pelo qual toda manifestação espiritual no culto deve fortalecer, consolar e instruir a igreja.',
    },
    application:
      'Ao participar do culto, busque contribuir com reverência, atenção à Palavra e disposição para edificar os irmãos.',
    quickQuiz: {
      prompt: 'Qual é o critério principal estabelecido por Paulo para o exercício dos dons no culto em 1 Coríntios 14?',
      options: [
        'Proibir todos os dons espirituais na igreja',
        'Competir para mostrar quem tem mais dons',
        'Que tudo aconteça com ordem, clareza e foco na edificação de toda a igreja',
        'Falar sem qualquer interpretação para impressionar visitantes',
      ],
      correctIndex: 2,
      explanation:
        'Paulo equilibra fervor e ordem: incentiva a busca dos dons com amor e exige que tudo edifique a comunidade em paz.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },

  // ── 2 CORÍNTIOS (+1 → 7 lições) ──
  {
    id: 'nt-2co-9',
    bookId: '2co',
    bookName: '2 Coríntios',
    group: 'Cartas Paulinas',
    order: 8,
    title: 'Ministros da Nova Aliança: glória que transforma',
    subtitle: 'Onde está o Espírito do Senhor, aí há liberdade',
    keyRef: '2 Coríntios 3:17–18',
    chapterId: '2co-3',
    whyItMatters:
      'Contrastando as tábuas de pedra do Sinai com a obra do Espírito no coração (Jr 31:33; Ez 36:26), Paulo revela como somos transformados à imagem de Cristo.',
    coreIdea:
      'A letra isolada apenas denuncia, mas o Espírito vivifica; contemplando a glória do Senhor em Cristo, somos transformados de glória em glória pelo Espírito.',
    contextBrief:
      'Críticos exigiam cartas humanas de recomendação; Paulo responde que as vidas transformadas dos próprios coríntios são a carta escrita pelo Espírito do Deus vivo (2Co 3:2–3).',
    keyTerm: {
      word: 'Nova Aliança',
      meaning: 'Pacto inaugurado no sangue de Cristo em que o Espírito escreve a lei de Deus no coração e concede vida e liberdade.',
    },
    application:
      'Dedique alguns minutos hoje a contemplar quem Jesus é nos Evangelhos, pedindo ao Espírito que molde seu caráter à semelhança dEle.',
    quickQuiz: {
      prompt: 'Segundo 2 Coríntios 3:18, como acontece a transformação progressiva do cristão?',
      options: [
        'Por esforço moral isolado sem dependência de Deus',
        'Contemplando a glória do Senhor em Cristo, mediante a ação do Espírito Santo',
        'Apenas por mudanças externas de aparência',
        'Instantaneamente sem necessidade de crescimento espiritual',
      ],
      correctIndex: 1,
      explanation:
        'A santificação é obra do Espírito à medida que fixamos os olhos em Cristo na Palavra e na comunhão.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },

  // ── HEBREUS (+3 → 8 lições) ──
  {
    id: 'nt-heb-9',
    bookId: 'heb',
    bookName: 'Hebreus',
    group: 'Cartas Gerais',
    order: 19,
    title: 'O descanso de Deus e o perigo da dureza de coração',
    subtitle: 'Ouvir a voz de Deus hoje com fé perseverante (Hebreus 3–4)',
    keyRef: 'Hebreus 4:12–13',
    chapterId: 'heb-4',
    whyItMatters:
      'Citando o Salmo 95 e a geração do deserto, Hebreus alerta contra a incredulidade que impede de entrar no descanso espiritual prometido por Deus.',
    coreIdea:
      'A Palavra de Deus é viva e eficaz para sondar o coração; quem crê em Cristo entra no verdadeiro descanso das obras mortas e encontra graça no momento oportuno (Hb 4:9–16).',
    contextBrief:
      'Cristãos de origem judaica sentiam forte tentação de recuar diante da pressão social; o autor mostra que Jesus é maior que Moisés e Josué.',
    keyTerm: {
      word: 'Katapausis (Descanso)',
      meaning: 'Repouso pleno da alma na obra consumada de Cristo, antecipando o descanso eterno na presença de Deus.',
    },
    application:
      'Permita que a leitura bíblica de hoje examine suas intenções sem defesas, respondendo com pronta obediência.',
    quickQuiz: {
      prompt: 'Por que a geração de Israel no deserto não entrou no descanso prometido segundo Hebreus 3:18–19?',
      options: [
        'Por falta de armamento militar',
        'Por causa da incredulidade e desobediência diante da Palavra de Deus',
        'Porque Deus esqueceu Sua promessa',
        'Porque Moisés recusou liderá-los',
      ],
      correctIndex: 1,
      explanation:
        'A mensagem ouvida só aproveita quando unida à fé confiante e perseverante em Deus (Hb 4:2).',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-heb-10',
    bookId: 'heb',
    bookName: 'Hebreus',
    group: 'Cartas Gerais',
    order: 19,
    title: 'Segundo a ordem de Melquisedeque e a Nova Aliança',
    subtitle: 'Um sacerdócio eterno que salva perfeitamente (Hebreus 7–8)',
    keyRef: 'Hebreus 7:24–25',
    chapterId: 'heb-7',
    whyItMatters:
      'Hebreus conecta Gênesis 14 e o Salmo 110:4 para explicar por que Jesus — mesmo sendo da tribo de Judá — possui um sacerdócio superior e eterno.',
    coreIdea:
      'Diferente dos sacerdotes levíticos mortais, Jesus permanece para sempre e “pode salvar perfeitamente os que por Ele se chegam a Deus, vivendo sempre para interceder por eles”.',
    contextBrief:
      'Este bloco central de Hebreus cita integralmente Jeremias 31:31–34 (a maior citação do AT no NT) para comprovar a superioridade da Nova Aliança.',
    keyTerm: {
      word: 'Ordem de Melquisedeque',
      meaning: 'Sacerdócio real, eterno e baseado em vida indestrutível — cumprido plenamente em Jesus Cristo.',
    },
    application:
      'Enfrente a semana com paz sabendo que Jesus não apenas morreu por você, mas vive hoje intercedendo em seu favor.',
    quickQuiz: {
      prompt: 'Por que o sacerdócio de Cristo é superior ao sacerdócio levítico segundo Hebreus 7:23–27?',
      options: [
        'Porque exigia mais sacrifícios de animais por ano',
        'Porque é eterno, sem pecado, baseado em um sacrifício único e acompanhado de intercessão contínua',
        'Porque funcionava apenas dentro do templo de Herodes',
        'Porque dependia de descendência da tribo de Levi',
      ],
      correctIndex: 1,
      explanation:
        'Jesus ofereceu a Si mesmo uma só vez e vive eternamente como Rei-Sacerdote intercedendo pelos Seus.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-heb-11',
    bookId: 'heb',
    bookName: 'Hebreus',
    group: 'Cartas Gerais',
    order: 19,
    title: 'Disciplina paterna e o Reino inabalável',
    subtitle: 'Perseverança, paz e adoração reverente (Hebreus 12–13)',
    keyRef: 'Hebreus 12:28–29',
    chapterId: 'heb-12',
    whyItMatters:
      'Hebreus encerra traduzindo teologia elevada em coragem prática: enxergar a disciplina como cuidado de Pai amoroso e receber com gratidão um Reino que nunca será abalado.',
    coreIdea:
      'Em meio às sacudidas da história, recebemos um Reino inabalável; por isso servimos a Deus com gratidão, reverência, amor fraternal e hospitalidade (Hb 12:28; 13:1–8).',
    contextBrief:
      'O contraste entre o Monte Sinai (temor e distância) e o Monte Sião celestial (alegria e acesso pelo sangue de Jesus) resume toda a carta.',
    keyTerm: {
      word: 'Reino inabalável',
      meaning: 'O senhorio eterno de Deus em Cristo que permanece firme quando todas as estruturas passageiras são removidas.',
    },
    application:
      'Em vez de amargurar-se diante de uma correção ou dificuldade, peça a Deus que produza em você fruto pacífico de justiça.',
    quickQuiz: {
      prompt: 'Como Hebreus 12:5–11 nos ensina a interpretar a disciplina de Deus?',
      options: [
        'Como sinal de rejeição divina',
        'Como cuidado amoroso de um Pai que forma em nós santidade e fruto pacífico de justiça',
        'Como castigo sem propósito pedagógico',
        'Como algo reservado apenas aos apóstolos',
      ],
      correctIndex: 1,
      explanation:
        'O Senhor corrige a quem ama; embora dolorosa no momento, Sua disciplina visa nossa participação em Sua santidade.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 5,
    xpReward: 25,
  },

  // ── APOCALIPSE (+3 → 10 lições) ──
  {
    id: 'nt-rev-9',
    bookId: 'rev',
    bookName: 'Apocalipse',
    group: 'Apocalipse',
    order: 27,
    title: 'Selos, trombetas e as 4 leituras históricas',
    subtitle: 'Lendo a linguagem apocalíptica com sobriedade e esperança',
    keyRef: 'Apocalipse 6:1–2',
    chapterId: 'rev-6',
    whyItMatters:
      'Os ciclos dos sete selos e sete trombetas (Ap 6–11) mostram que a história não está fora de controle: é o próprio Cordeiro quem abre o livro dos propósitos de Deus.',
    coreIdea:
      'Os símbolos apocalípticos (números, cores, trombetas e testemunhas) ecoam o Êxodo e os profetas do AT, chamando o mundo ao arrependimento e garantindo que os servos de Deus são selados e guardados.',
    contextBrief:
      'Escrito durante a perseguição imperial romana no final do século I, Apocalipse usa literatura simbólica familiar a leitores de Daniel, Ezequiel e Zacarias.',
    perspectiveNote:
      'Quatro leituras históricas clássicas convivem entre cristãos fiéis: preterista (foco no século I), historicista (desenrolar da história da Igreja), futurista (eventos finais — muito comum entre batistas pentecostais) e idealista (conflito espiritual em todas as eras). Todas afirmam a soberania de Cristo.',
    keyTerm: {
      word: 'Literatura apocalíptica',
      meaning: 'Gênero bíblico rico em visões simbólicas destinado a consolar e fortalecer o povo de Deus em tempos de crise.',
    },
    application:
      'Ao ler textos proféticos, busque primeiro o que revelam sobre Cristo e sobre fidelidade hoje, evitando sensacionalismo.',
    quickQuiz: {
      prompt: 'Quem tem autoridade para abrir os sete selos do livro em Apocalipse 5–6?',
      options: [
        'O imperador romano',
        'O Cordeiro que foi morto e venceu — Jesus Cristo',
        'Os quatro cavaleiros por conta própria',
        'Nenhum ser no céu ou na terra',
      ],
      correctIndex: 1,
      explanation:
        'Somente o Cordeiro digno abre os selos, assegurando à Igreja perseguida que Cristo governa soberanamente a história.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-rev-10',
    bookId: 'rev',
    bookName: 'Apocalipse',
    group: 'Apocalipse',
    order: 27,
    title: 'O Dragão, a Mulher e a vitória pelo sangue do Cordeiro',
    subtitle: 'O conflito espiritual por trás da história (Apocalipse 12–14)',
    keyRef: 'Apocalipse 12:11',
    chapterId: 'rev-12',
    whyItMatters:
      'Apocalipse 12–14 abre a cortina invisível do grande conflito espiritual, revelando como os cristãos vencem em meio à pressão cultural, política e espiritual.',
    coreIdea:
      'Os santos vencem o acusador “pelo sangue do Cordeiro e pela palavra do seu testemunho”, permanecendo fiéis a Cristo sem negociar sua adoração (Ap 12:11; 14:12).',
    contextBrief:
      'As duas bestas de Apocalipse 13 representam o poder opressor e a propaganda idólatra (como o culto imperial romano) que exigem lealdade devida somente a Deus.',
    keyTerm: {
      word: 'Martyria (Testemunho)',
      meaning: 'Confissão fiel de Cristo em palavras e vida, mesmo diante de oposição ou custo pessoal.',
    },
    application:
      'Rejeite hoje a culpa acusadora apoiando-se no sangue de Jesus e mantendo sua adoração exclusivamente fiel ao Senhor.',
    quickQuiz: {
      prompt: 'De acordo com Apocalipse 12:11, quais armas garantem a vitória dos santos contra o acusador?',
      options: [
        'Força militar e domínio político',
        'O sangue do Cordeiro e a palavra do testemunho fiel',
        'Ocultar a fé para evitar qualquer conflito',
        'Rituais secretos desconhecidos pela igreja',
      ],
      correctIndex: 1,
      explanation:
        'A vitória cristã é espiritual e cruciforme: fundamentada na obra de Cristo na cruz e no testemunho perseverante.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
  {
    id: 'nt-rev-11',
    bookId: 'rev',
    bookName: 'Apocalipse',
    group: 'Apocalipse',
    order: 27,
    title: 'A queda da Babilônia, o Rei dos reis e o juízo justo',
    subtitle: 'Todo império humano passa; o Reino de Cristo permanece (Apocalipse 18–20)',
    keyRef: 'Apocalipse 19:16',
    chapterId: 'rev-19',
    whyItMatters:
      'Antes dos novos céus e nova terra, Apocalipse 18–20 mostra o colapso do sistema corrompido (“Babilônia”), as bodas do Cordeiro, a volta do Rei dos reis e o juízo final.',
    coreIdea:
      'A injustiça e o mal não terão a última palavra: Cristo volta como Fiel e Verdadeiro, derrota definitivamente o mal e julga com retidão, preservando os inscritos no Livro da Vida.',
    contextBrief:
      '“Babilônia” retoma o símbolo profético do AT (Is 13; Jr 51) aplicado a Roma e a todo sistema humano de luxo arrogante, idolatria e exploração.',
    perspectiveNote:
      'Sobre os “mil anos” de Apocalipse 20:1–6, cristãos ortodoxos mantêm visões pré-milenista (predominante em igrejas batistas pentecostais), amilenista e pós-milenista — unidos na certeza da volta pessoal e vitoriosa de Jesus.',
    keyTerm: {
      word: 'Livro da Vida',
      meaning: 'Registro celestial dos redimidos pelo Cordeiro, garantindo segurança eterna diante do juízo final.',
    },
    application:
      'Não coloque sua segurança última em sistemas econômicos ou poderes passageiros; invista sua vida no Reino eterno do Cordeiro.',
    quickQuiz: {
      prompt: 'Que esperança traz a cena das bodas do Cordeiro e da volta do Rei dos reis (Apocalipse 19:6–16)?',
      options: [
        'Que a história termina em caos sem sentido',
        'Que Cristo triunfa sobre toda injustiça e celebra comunhão eterna com Sua Igreja redimida',
        'Que impérios humanos governarão para sempre',
        'Que o mal tem o mesmo poder que Deus',
      ],
      correctIndex: 1,
      explanation:
        'O clímax de Apocalipse 19–20 celebra o triunfo absoluto de Cristo e a justiça final que prepara a Nova Jerusalém.',
    },
    estimatedMicroMin: 2,
    estimatedFullMin: 6,
    xpReward: 25,
  },
];
