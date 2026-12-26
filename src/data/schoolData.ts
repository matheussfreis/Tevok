import { BibleSchoolUnit } from '../types/teolearn';

export const SCHOOL_UNITS: BibleSchoolUnit[] = [
  {
    id: 'unit-jhn-4',
    chapterId: 'jhn-4',
    bookName: 'João',
    testament: 'NT',
    reference: 'João 4:1–42',
    title: 'Jesus e a mulher samaritana',
    durationMin: 12,
    category: 'Evangelhos',
    difficulty: 'Fácil',
    competencies: ['compreensao', 'interpretacao', 'aplicacao', 'comunicacao'],
    characters: [
      { name: 'Jesus', role: 'O Messias que atravessa fronteiras étnicas e religiosas com graça e verdade.' },
      { name: 'Mulher samaritana', role: 'Moradora de Sicar cuja vida é restaurada e se torna testemunha para sua cidade.' },
      { name: 'Discípulos', role: 'Homens que ainda carregavam preconceitos culturais e precisavam ampliar sua visão missionária.' },
    ],
    mainThemes: [
      'Contexto dos samaritanos',
      'O encontro junto ao poço',
      'A água viva',
      'A adoração em espírito e em verdade',
      'A transformação da mulher',
      'O testemunho na cidade',
      'Lições sobre evangelismo',
      'Aplicações para a Igreja',
    ],
    crossReferences: [
      { ref: '2 Reis 17:24–41', reason: 'Origem histórica da divisão entre judeus e samaritanos após o exílio assírio.' },
      { ref: 'Jeremias 2:13', reason: 'O Senhor apresentado como fonte de águas vivas.' },
      { ref: 'João 7:37–39', reason: 'Explicação joanina de que a água viva aponta também para o Espírito Santo.' },
      { ref: 'Atos 1:8', reason: 'Inclusão de Samaria no avanço missionário da Igreja.' },
    ],
    teachings: [
      'A graça de Jesus precede o mérito humano e supera barreiras sociais, de gênero e de origem.',
      'Adoração verdadeira não depende de um prédio ou montanha específica, mas de sinceridade, verdade e comunhão no Espírito.',
      'Testemunho pessoal simples, ancorado em Cristo, abre portas para que outros encontrem o Salvador diretamente.',
    ],
    practicalApplications: [
      'Identifique pessoas frequentemente ignoradas no seu ambiente cotidiano e ofereça escuta respeitosa.',
      'Cultive adoração genuína durante toda a semana, unindo fidelidade bíblica e sensibilidade ao Espírito Santo.',
      'Compartilhe como o evangelho tem transformado sua vida sem recorrer a discursos agressivos.',
    ],
    comprehensionQuestions: [
      {
        question: 'Por que a mulher ficou surpresa quando Jesus pediu água?',
        guideAnswer: 'Porque havia tensão histórica e religiosa antiga entre judeus e samaritanos, além de convenções sociais que desencorajavam homens rabinos a conversar em público com mulheres desconhecidas.',
      },
      {
        question: 'O que significa adorar "em espírito e em verdade"?',
        guideAnswer: 'Significa adorar com autenticidade interior, capacitados pelo Espírito Santo (não apenas ritos externos), e em alinhamento com a verdade revelada em Jesus Cristo e nas Escrituras.',
      },
    ],
    quizIds: ['q-jhn4-1', 'q-jhn4-2', 'q-diag-6'],
    depths: {
      Essencial: {
        intro: 'Em uma viagem entre a Judeia e a Galileia, Jesus escolhe passar por Samaria. Cansado e com sede, senta-se junto ao poço de Jacó e inicia uma conversa respeitosa com uma mulher que não esperava ser acolhida.',
        historicalContext: 'Judeus e samaritanos evitavam contato havia séculos. Mesmo assim, Jesus atravessou essa barreira para oferecer esperança.',
        literaryContext: 'João destaca diálogos profundos onde Jesus parte de uma necessidade simples (água) para revelar uma necessidade eterna (salvação).',
        verseExplanation: [
          { range: 'vv. 4–9', text: 'Jesus se coloca na condição de quem precisa de ajuda, abrindo diálogo sem superioridade.' },
          { range: 'vv. 10–14', text: 'A água do poço mata a sede temporariamente; a água viva de Cristo sacia a alma para sempre.' },
          { range: 'vv. 23–26', text: 'Jesus revela que Deus busca adoradores sinceros e declara abertamente que Ele é o Messias.' },
          { range: 'vv. 28–42', text: 'A mulher transforma sua descoberta em testemunho e conduz sua cidade ao encontro com Cristo.' },
        ],
        theologicalDeepening: 'A mensagem central é que Jesus veio como o Salvador do mundo inteiro, não apenas de um grupo privilegiado.',
      },
      Contextual: {
        intro: 'O episódio acontece em Sicar, região ligada à memória patriarcal de Jacó e José. A tensão religiosa girava em torno do templo rival no Monte Gerizim, em oposição ao templo de Jerusalém.',
        historicalContext: 'Após a queda do Reino do Norte (722 a.C.), a população local se miscigenou com povos trazidos pela Assíria. Quando os judeus retornaram do exílio babilônico, a rivalidade se aprofundou, agravada pela destruição do templo de Gerizim pelos hasmoneus (~128 a.C.).',
        literaryContext: 'No Evangelho de João, o capítulo 4 forma um contraste intencional com o capítulo 3: Nicodemos era um mestre judeu respeitado que veio à noite; a mulher samaritana era marginalizada e encontrou Jesus ao meio-dia.',
        verseExplanation: [
          { range: 'v. 6 ("hora sexta")', text: 'Por volta do meio-dia, horário incomum para buscar água devido ao calor, possivelmente indicando isolamento social.' },
          { range: 'v. 9', text: 'A frase "não se comunicam" traduz a rejeição de compartilhar utensílios puros e impuros.' },
          { range: 'v. 28 ("deixou o cântaro")', text: 'Detalhe narrativo expressivo: a urgência do testemunho supera o objeto que motivou sua ida ao poço.' },
        ],
        theologicalDeepening: 'A visão Batista Pentecostal destaca que essa passagem antecipa a missão universal da Igreja e o papel do Espírito Santo em formar adoradores verdadeiros.',
      },
      Analítico: {
        intro: 'João 4:1–42 combina ironia literária, duplo sentido vocabular e progressão cristológica cuidadosamente estruturada.',
        historicalContext: 'Os samaritanos aceitavam apenas o Pentateuco e aguardavam o Taheb ("o Restaurador"), figura baseada em Deuteronômio 18:15–18.',
        literaryContext: 'Observe a progressão dos títulos que a mulher atribui a Jesus: "judeu" (v. 9) → "senhor" (v. 11) → "profeta" (v. 19) → "Cristo/Messias" (v. 29). Ao final, os moradores o proclamam "Salvador do mundo" (v. 42).',
        verseExplanation: [
          { range: 'v. 10 ("água viva")', text: 'No grego, hydōr zōn significa literalmente "água corrente" (em oposição à água parada de cisterna). Jesus eleva o sentido para a vida espiritual.' },
          { range: 'v. 26 ("Eu o sou")', text: 'A fórmula egō eimi ecoa a autorrevelação divina em Isaías e Êxodo 3:14.' },
          { range: 'vv. 34–38', text: 'Metáfora agrícola da colheita mostra que a missão requer semeadores e ceifeiros cooperando.' },
        ],
        theologicalDeepening: 'A expressão "em espírito e em verdade" une o eixo pneumatológico (atuação do Espírito no crente) ao eixo cristológico/bíblico (verdade encarnada em Jesus).',
      },
      Acadêmico: {
        intro: 'A perícope de Sicar integra o chamado "Livro dos Sinais" (Jo 1:19–12:50) e evidencia forte diálogo entre tradição joanina, história do Segundo Templo e teologia da missão.',
        historicalContext: 'Arqueologicamente, identifica-se o poço de Jacó próximo a Tell Balata (antiga Siquém) e Askar, ao pé do Monte Gerizim. Registros de Josefo confirmam as hostilidades entre judeus e samaritanos no século I.',
        literaryContext: 'Vários estudiosos observam o motivo literário da "cena-tipo de noivado junto ao poço" (cf. Gn 24; Gn 29; Êx 2), subvertido por João para revelar Cristo como o noivo messiânico da comunidade adoradora.',
        verseExplanation: [
          { range: 'v. 4 (edei)', text: 'O verbo grego dei ("era necessário") indica no Evangelho de João não mera necessidade geográfica, mas propósito salvífico divino.' },
          { range: 'v. 24 (Pneuma ho Theos)', text: 'A natureza espiritual de Deus desvincula a legitimidade cultual da topografia sagrada, preparando a eclesiologia pós-templo.' },
          { range: 'v. 39–42', text: 'Distinção pedagógica entre fé mediada (testemunho verbal) e fé experiencial direta (encontro pessoal com a Palavra).' },
        ],
        theologicalDeepening: 'No debate exegético, discute-se o grau de ênfase de v. 23–24 entre "espírito humano" e "Espírito Santo". Na tradição Batista Pentecostal, entende-se que o espírito humano regenerado adora em dependência direta do Espírito Santo, sob a autoridade da verdade escriturística.',
      },
    },
  },
  {
    id: 'unit-gen-1',
    chapterId: 'gen-1',
    bookName: 'Gênesis',
    testament: 'AT',
    reference: 'Gênesis 1:1–31',
    title: 'A Criação e a dignidade humana',
    durationMin: 11,
    category: 'Pentateuco',
    difficulty: 'Fácil',
    competencies: ['compreensao', 'interpretacao', 'aplicacao'],
    characters: [
      { name: 'Deus Criador', role: 'Autor soberano de toda a existência pela força da Sua Palavra.' },
      { name: 'Humanidade (homem e mulher)', role: 'Criados à imagem e semelhança divina com responsabilidade de mordomia.' },
    ],
    mainThemes: ['Soberania criadora', 'Papel da Palavra', 'Presença do Espírito', 'Imagem de Deus (Imago Dei)', 'Bondade da criação'],
    crossReferences: [
      { ref: 'João 1:1–3', reason: 'Apresenta Cristo como o Verbo presente na criação.' },
      { ref: 'Salmo 8:4–6', reason: 'Reflexão poética sobre a dignidade humana.' },
      { ref: 'Hebreus 11:3', reason: 'A fé compreende a criação pela Palavra de Deus.' },
    ],
    teachings: [
      'A vida humana possui valor intrínseco porque todo ser humano carrega a imagem de Deus.',
      'A matéria não é má por natureza; Deus declara repetidamente que Sua criação é boa.',
      'Desde o início, Pai, Palavra e Espírito atuam em perfeita harmonia.',
    ],
    practicalApplications: [
      'Trate cada pessoa com respeito e dignidade, reconhecendo nela a imagem do Criador.',
      'Pratique cuidado responsável com os recursos, a família e o trabalho que Deus lhe confiou.',
    ],
    comprehensionQuestions: [
      {
        question: 'O que significa ser criado à imagem e semelhança de Deus?',
        guideAnswer: 'Significa refletir o caráter moral, relacional, criativo e representativo de Deus na terra, com dignidade singular e responsabilidade de cuidar da criação.',
      },
    ],
    quizIds: ['q-diag-1', 'q-at-1'],
    depths: {
      Essencial: {
        intro: 'Gênesis 1 abre a Bíblia respondendo às perguntas mais fundamentais: de onde viemos, quem é Deus e qual é o valor do ser humano.',
        historicalContext: 'Escrito para um povo que vivia entre nações politeístas, o texto afirma que existe apenas um Deus soberano.',
        literaryContext: 'A narrativa usa ritmo claro ("E disse Deus... E houve... E viu Deus que era bom"), destacando ordem e propósito.',
        verseExplanation: [
          { range: 'vv. 1–2', text: 'Deus existe antes de todas as coisas e Seu Espírito traz vida sobre o caos.' },
          { range: 'vv. 26–27', text: 'Homem e mulher compartilham igualmente a imagem de Deus.' },
          { range: 'v. 31', text: 'A obra criada reflete a bondade do Criador.' },
        ],
        theologicalDeepening: 'A fé cristã confessa que não somos fruto do acaso, mas obra intencional de um Deus sábio.',
      },
      Contextual: {
        intro: 'Diferente de mitos antigos do Oriente Próximo que atribuíam a criação a guerras violentas entre deuses, Gênesis 1 retrata Deus criando com calma autoridade pela Palavra.',
        historicalContext: 'Israel conhecia relatos babilônicos (como o Enuma Elish) nos quais o sol e a lua eram divindades. Gênesis desmistifica os astros, chamando-os apenas de "luzeiros".',
        literaryContext: 'Os três primeiros dias organizam os ambientes (luz, águas/céu, terra); os três seguintes povoam esses mesmos ambientes (astros, aves/peixes, animais/humanidade).',
        verseExplanation: [
          { range: 'v. 1 (bara)', text: 'O verbo hebraico usado para criação exclusiva de Deus.' },
          { range: 'v. 2 (ruach)', text: 'Pode significar espírito, vento ou sopro de Deus, sempre indicando presença ativa e vivificadora.' },
        ],
        theologicalDeepening: 'A teologia da criação sustenta a mordomia ética, o descanso sabático e o respeito à vida.',
      },
      Analítico: {
        intro: 'O capítulo articula monoteísmo ético, distinção Criador–criatura e a função real/sacerdotal da humanidade.',
        historicalContext: 'No mundo antigo, apenas o rei era considerado "imagem do deus". Gênesis democratiza essa honra para todo homem e mulher.',
        literaryContext: 'A repetição da expressão "segundo a sua espécie" ressalta ordem estrutural e diversidade harmônica.',
        verseExplanation: [
          { range: 'v. 26 ("Façamos")', text: 'A teologia cristã vê coerência com a revelação plena da Trindade no Novo Testamento, embora estudiosos também discutam o plural majestático e o conselho celeste.' },
        ],
        theologicalDeepening: 'Diferentes tradições cristãs discutem a interpretação temporal dos "dias" (literal 24h vs. eras/literária); o consenso ortodoxo central é que Deus é o Criador soberano.',
      },
      Acadêmico: {
        intro: 'Gênesis 1:1–2:3 funciona como prólogo litúrgico e teológico ao Pentateuco, dialogando com a cosmologia do Antigo Oriente Próximo.',
        historicalContext: 'Estudos comparativos apontam polêmica teológica implícita contra panteões mesopotâmicos e egípcios.',
        literaryContext: 'Estrutura heptadica (sete dias) culmina no sétimo dia, não com um templo de pedra, mas com o próprio cosmos consagrado como santuário divino.',
        verseExplanation: [
          { range: 'v. 1 (bereshit)', text: 'Há debate gramatical se v. 1 é oração independente (creatio ex nihilo) ou subordinada temporal. A doutrina bíblica integral confirma a criação a partir do nada (cf. Hb 11:3).' },
        ],
        theologicalDeepening: 'Respeitar o gênero teológico-literário de Gênesis 1 evita leituras reducionistas e mantém a firmeza na autoridade das Escrituras.',
      },
    },
  },
  {
    id: 'unit-psa-23',
    chapterId: 'psa-23',
    bookName: 'Salmos',
    testament: 'AT',
    reference: 'Salmo 23:1–6',
    title: 'Confiança e cuidado do Bom Pastor',
    durationMin: 10,
    category: 'Livros Poéticos',
    difficulty: 'Fácil',
    competencies: ['compreensao', 'retencao', 'aplicacao'],
    characters: [{ name: 'Davi', role: 'Rei e poeta que conhece profundamente a vida de pastor de ovelhas.' }],
    mainThemes: ['Provisão', 'Direção', 'Proteção no vale', 'Hospitalidade divina', 'Esperança eterna'],
    crossReferences: [
      { ref: 'João 10:11', reason: 'Jesus se identifica diretamente como o Bom Pastor.' },
      { ref: 'Ezequiel 34:11–16', reason: 'Promessa do próprio Senhor apascentar Seu povo.' },
    ],
    teachings: [
      'A suficiência do cristão não está na ausência de lutas, mas na presença fiel do Pastor.',
      'No vale escuro, a linguagem muda de "Ele" para "Tu": o sofrimento aproxima o relacionamento com Deus.',
    ],
    practicalApplications: [
      'Transforme uma preocupação atual em oração de entrega confiando no cuidado diário de Deus.',
      'Seja instrumento de acolhimento e cuidado pastoral para alguém em fase difícil.',
    ],
    comprehensionQuestions: [
      {
        question: 'Qual mudança de pronome acontece no versículo 4 e por que ela é significativa?',
        guideAnswer: 'O salmista deixa de falar sobre Deus em terceira pessoa ("Ele") e passa a falar diretamente com Deus ("Tu estás comigo"), indicando intimidade pessoal durante o sofrimento.',
      },
    ],
    quizIds: ['q-at-2'],
    depths: {
      Essencial: {
        intro: 'O Salmo 23 é uma das canções mais conhecidas das Escrituras. Ele descreve a segurança de quem confia sua vida ao cuidado pessoal de Deus.',
        historicalContext: 'No antigo Israel, pastores caminhavam à frente das ovelhas, protegendo-as contra perigos e buscando água fresca.',
        literaryContext: 'O salmo usa duas imagens complementares: o Pastor (vv. 1–4) e o Anfitrião generoso (vv. 5–6).',
        verseExplanation: [
          { range: 'vv. 1–3', text: 'Descanso, direção e restauração interior.' },
          { range: 'v. 4', text: 'Coragem no sofrimento porque Deus nunca abandona.' },
          { range: 'vv. 5–6', text: 'Graça abundante e promessa de habitar com o Senhor.' },
        ],
        theologicalDeepening: 'No Novo Testamento, Jesus cumpre plenamente a imagem do Bom Pastor que dá a vida pelas ovelhas.',
      },
      Contextual: {
        intro: 'Na geografia da Judeia, pastos verdes e águas tranquilas exigiam esforço e liderança diária do pastor.',
        historicalContext: 'A vara servia para defesa contra predadores; o cajado, para guiar e resgatar a ovelha que se desviava.',
        literaryContext: 'Gênero literário: Salmo de confiança, expressando fé madura em meio a ameaças reais.',
        verseExplanation: [
          { range: 'v. 6 ("bondade e misericórdia")', text: 'No hebraico, tov e hesed indicam amor leal e fiel aliança.' },
        ],
        theologicalDeepening: 'A esperança de Davi não nega inimigos ou sombras, mas ancora a alma na fidelidade divina.',
      },
      Analítico: {
        intro: 'A transição de terceira pessoa para segunda pessoa no centro do poema (v. 4) é o eixo emocional do salmo.',
        historicalContext: 'Na hospitalidade do Oriente Próximo, ungir a cabeça do visitante com óleo era gesto de honra e alívio do calor.',
        literaryContext: 'Inclusão poética: o salmo começa com o Nome do Senhor (YHWH) e termina na casa do Senhor.',
        verseExplanation: [
          { range: 'v. 3 ("por amor do seu nome")', text: 'A reputação fiel de Deus garante a direção do crente.' },
        ],
        theologicalDeepening: 'O verbo "me seguirão" (radaph) no hebraico significa literalmente "me perseguirão" — a graça nos alcança ativamente.',
      },
      Acadêmico: {
        intro: 'Com apenas 55 palavras no hebraico massorético, o Salmo 23 demonstra extraordinária economia poética e simetria estrutural.',
        historicalContext: 'A metáfora do rei-pastor era difundida na literatura do Antigo Oriente, mas Israel a aplica supremamente a YHWH.',
        literaryContext: 'O termo tsalmawet ("sombra da morte") pode ser analisado como composto poético ou derivação de raiz para "escuridão densa", comunicando perigo real.',
        verseExplanation: [
          { range: 'v. 6 ("longos dias")', text: 'Na perspectiva veterotestamentária expressa comunhão contínua na terra; à luz do NT, expande-se à esperança escatológica eterna.' },
        ],
        theologicalDeepening: 'A leitura cristocêntrica une Salmo 23, João 10 e Apocalipse 7:17, onde o Cordeiro apascenta e guia para fontes vivas.',
      },
    },
  },
  {
    id: 'unit-act-2',
    chapterId: 'act-2',
    bookName: 'Atos',
    testament: 'NT',
    reference: 'Atos 2:1–21',
    title: 'O Pentecostes e a missão da Igreja',
    durationMin: 13,
    category: 'Atos',
    difficulty: 'Intermediário',
    prerequisites: ['unit-jhn-4'],
    competencies: ['compreensao', 'interpretacao', 'aplicacao', 'comunicacao'],
    characters: [
      { name: 'Apóstolos e discípulos', role: 'Reunidos em oração e unidade aguardando a promessa.' },
      { name: 'Pedro', role: 'Líder que interpreta o acontecimento à luz da profecia de Joel.' },
    ],
    mainThemes: ['Cumprimento da promessa', 'Derramamento do Espírito', 'Capacitação missionária', 'Alcance universal', 'Salvação pela fé'],
    crossReferences: [
      { ref: 'Joel 2:28–32', reason: 'Profecia citada por Pedro para explicar o derramamento do Espírito.' },
      { ref: 'Atos 1:8', reason: 'Propósito do poder espiritual: testemunhar até os confins da terra.' },
    ],
    teachings: [
      'A tradição Batista Pentecostal entende o batismo no Espírito Santo como experiência de revestimento de poder para testemunho e serviço.',
      'Os dons e manifestações espirituais sempre devem apontar para Cristo e edificar a Igreja.',
    ],
    practicalApplications: [
      'Valorize a oração unida e perseverante como ambiente de renovação espiritual na igreja local.',
      'Peça coragem e sabedoria ao Espírito Santo para testemunhar de Jesus no cotidiano.',
    ],
    comprehensionQuestions: [
      {
        question: 'Qual profecia do Antigo Testamento Pedro utilizou para explicar o que acontecia em Pentecostes?',
        guideAnswer: 'A profecia de Joel 2:28–32, que anuncia o derramamento do Espírito sobre toda a carne.',
      },
    ],
    quizIds: ['q-act-1', 'q-diag-7'],
    depths: {
      Essencial: {
        intro: 'Cinquenta dias após a Páscoa, durante a festa de Pentecostes, Deus cumpriu a promessa de enviar o Espírito Santo sobre os discípulos reunidos em Jerusalém.',
        historicalContext: 'Judeus de diversas regiões do império estavam em Jerusalém para celebrar a festa das colheitas.',
        literaryContext: 'Lucas descreve o início da expansão da Igreja que continuará ao longo de todo o livro de Atos.',
        verseExplanation: [
          { range: 'vv. 1–4', text: 'Sinais de vento e fogo lembram a presença gloriosa de Deus, e os discípulos falam em línguas compreensíveis aos peregrinos.' },
          { range: 'vv. 17–21', text: 'Pedro mostra que a promessa é para todos os que invocam o nome do Senhor.' },
        ],
        theologicalDeepening: 'O Espírito Santo capacita a Igreja para anunciar o evangelho com clareza e poder.',
      },
      Contextual: {
        intro: 'Pentecostes (Shavuot) celebrava as primícias da colheita e, na tradição judaica posterior, também a entrega da Lei no Sinai.',
        historicalContext: 'A lista de nações presentes mostra o alcance internacional do evangelho desde o primeiro dia da Igreja.',
        literaryContext: 'Contraste com Babel (Gênesis 11): se lá a arrogância dispersou línguas, no Pentecostes o Espírito une povos em torno de Cristo.',
        verseExplanation: [
          { range: 'v. 4 (glossais)', text: 'As línguas de Atos 2 permitiram que visitantes ouvissem as grandezas de Deus em seus próprios idiomas.' },
        ],
        theologicalDeepening: 'Na perspectiva Batista Pentecostal, o Pentecostes permanece referência viva para a atuação atual do Espírito Santo na comunidade cristã.',
      },
      Analítico: {
        intro: 'Atos 2 une pneumatologia, cristologia e escatologia inaugurada na pregação apostólica.',
        historicalContext: 'O discurso de Pedro segue a lógica exegética judaica de ligar o evento presente às Escrituras.',
        literaryContext: 'Observe a progressão: evento (vv. 1–13) → explicação bíblica (vv. 14–21) → pregação cristocêntrica (vv. 22–36) → resposta de arrependimento e fé (vv. 37–41).',
        verseExplanation: [
          { range: 'v. 17 ("últimos dias")', text: 'Pedro interpreta o tempo da Igreja como o início dos últimos dias anunciados pelos profetas.' },
        ],
        theologicalDeepening: 'A comunidade cristã debate a relação entre regeneração e batismo no Espírito; apresentamos a posição Batista Pentecostal ao lado de outras tradições respeitáveis.',
      },
      Acadêmico: {
        intro: 'A narrativa lucana de Pentecostes emprega símbolos teofânicos do Antigo Testamento (vento/ruach, fogo, som celestial) para marcar a transição para a Nova Aliança.',
        historicalContext: 'A presença de judeus da diáspora e prosélitos documenta a rede mediterrânea que facilitou a rápida difusão cristã.',
        literaryContext: 'Lucas usa o verbo pimplēmi ("ser cheio") para revestimentos proféticos de capacitação discursiva e missionária.',
        verseExplanation: [
          { range: 'v. 4 vs. 1Co 14', text: 'Estudiosos observam que em Atos 2 o foco é xenolalia (idiomas compreensíveis), enquanto em 1 Co 14 Paulo aborda também expressão devocional edificante mediante interpretação.' },
        ],
        theologicalDeepening: 'A hermenêutica equilibrada honra o caráter histórico único do Pentecostes inaugural e a continuidade da obra e dos dons do Espírito na Igreja.',
      },
    },
  },
  {
    id: 'unit-1co-12',
    chapterId: '1co-12',
    bookName: '1 Coríntios',
    testament: 'NT',
    reference: '1 Coríntios 12:4–11',
    title: 'Dons espirituais e unidade do Corpo',
    durationMin: 12,
    category: 'Cartas Paulinas',
    difficulty: 'Intermediário',
    competencies: ['compreensao', 'interpretacao', 'aplicacao'],
    characters: [{ name: 'Paulo', role: 'Apóstolo que corrige divisões em Corinto e orienta o uso responsável dos dons.' }],
    mainThemes: ['Diversidade na unidade', 'Soberania do Espírito', 'Utilidade comum', 'Dons de manifestação', 'Equilíbrio com o amor'],
    crossReferences: [
      { ref: 'Romanos 12:6–8', reason: 'Lista complementar de dons de serviço.' },
      { ref: 'Efésios 4:11–13', reason: 'Dons ministeriais voltados ao aperfeiçoamento dos santos.' },
      { ref: '1 Coríntios 13:1–13', reason: 'O amor como caminho excelente para exercer todo dom.' },
    ],
    teachings: [
      'Dons não são troféus de superioridade espiritual, mas instrumentos concedidos para o bem comum.',
      'A diversidade de dons reflete a sabedoria de Deus e combate a competição dentro da Igreja.',
    ],
    practicalApplications: [
      'Sirva a comunidade com seus talentos e dons sem desprezar funções discretas.',
      'Avalie toda prática espiritual pela edificação coletiva e pela fidelidade às Escrituras.',
    ],
    comprehensionQuestions: [
      {
        question: 'Segundo 1 Coríntios 12:7, qual é a finalidade da manifestação do Espírito?',
        guideAnswer: 'Visar ao proveito comum, isto é, edificar e servir toda a comunidade cristã.',
      },
    ],
    quizIds: ['q-dons-1', 'q-diag-9'],
    depths: {
      Essencial: {
        intro: 'Em Corinto, alguns irmãos disputavam quais dons eram mais importantes. Paulo responde lembrando que todos os dons vêm do mesmo Deus e existem para ajudar uns aos outros.',
        historicalContext: 'A igreja de Corinto era rica em dons espirituais, mas precisava crescer em maturidade e amor.',
        literaryContext: 'Os capítulos 12 a 14 formam um bloco contínuo: dons (12), amor (13) e ordem no culto (14).',
        verseExplanation: [
          { range: 'vv. 4–6', text: 'Pai, Filho e Espírito Santo atuam juntos na distribuição e operação dos dons.' },
          { range: 'v. 7', text: 'Todo dom tem objetivo comunitário, nunca egoísta.' },
          { range: 'v. 11', text: 'O Espírito distribui conforme a Sua soberana vontade.' },
        ],
        theologicalDeepening: 'O crescimento nos dons caminha lado a lado com o desenvolvimento do fruto do Espírito.',
      },
      Contextual: {
        intro: 'A sociedade greco-romana valorizava status e demonstrações retóricas. Paulo subverte esse padrão exaltando o serviço mútuo.',
        historicalContext: 'As listas de dons no Novo Testamento (1 Co 12, Rm 12, Ef 4, 1 Pe 4) não são idênticas, sugerindo que podem não pretender ser exaustivas.',
        literaryContext: 'A analogia do corpo humano (vv. 12–27) combate tanto o complexo de inferioridade quanto o orgulho espiritual.',
        verseExplanation: [
          { range: 'vv. 8–10', text: 'Nove manifestações divididas em conhecimento/revelação, poder e expressão vocal.' },
        ],
        theologicalDeepening: 'A tradição Batista Pentecostal crê na atualidade dos dons sob direção bíblica, com ordem e discernimento comunitário.',
      },
      Analítico: {
        intro: 'Observe a tríade lexical usada por Paulo em vv. 4–6: charismata (dons de graça), diakoniai (serviços) e energēmata (operações).',
        historicalContext: 'O perigo em Corinto incluía confundir êxtase emocional com maturidade cristã.',
        literaryContext: 'A expressão "para o que for útil" (pros to sympheron) é o filtro ético que governa todo o capítulo 14.',
        verseExplanation: [
          { range: 'v. 10 ("discernir os espíritos")', text: 'Capacidade bíblica de avaliar se uma manifestação procede do Espírito de Deus e se alinha às Escrituras.' },
        ],
        theologicalDeepening: 'No diálogo entre igrejas cristãs, continuístas e cessacionistas concordam na autoridade das Escrituras e na centralidade do amor.',
      },
      Acadêmico: {
        intro: 'A teologia paulina dos charismata ancora a manifestação pneumatológica na confissão cristológica ("Jesus é Senhor", v. 3) e na estrutura trinitária (vv. 4–6).',
        historicalContext: 'O pano de fundo helenístico ajuda a entender por que Paulo contrasta os antigos ritos pagãos mudos com a profecia inteligível.',
        literaryContext: 'O termo phanerōsis ("manifestação") no genitivo pode ser subjetivo ou objetivo; ambos convergem para a ação visível do Espírito na assembleia.',
        verseExplanation: [
          { range: 'v. 11 (boulē)', text: 'A soberania distribuitiva do Espírito impede qualquer mercantilização ou manipulação dos dons.' },
        ],
        theologicalDeepening: 'A responsabilidade pastoral inclui educar a congregação para buscar os dons com humildade, critério bíblico e cuidado mútuo.',
      },
    },
  },
];
