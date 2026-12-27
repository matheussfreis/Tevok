import type { FormationTopic } from './christianFormationTypes';

interface CompactFormationSeed {
  id: string;
  categoryId: FormationTopic['categoryId'];
  title: string;
  shortSummary: string;
  estimatedMin: number;
  definition: string;
  whyItMatters: string;
  dailyApplication: string;
  anchorTextNote: string;
  refs: ReadonlyArray<readonly string[]>;
  guardrail: string;
  scenarios: ReadonlyArray<readonly string[]>;
  warningSigns: readonly string[];
  challengeTitle: string;
  challengeInstruction: string;
  challengeDuration: string;
  observableStep: string;
  questions: readonly string[];
  consolidationPrompt: string;
  prayerFocus: string;
}

export function buildFormationTopic(seed: CompactFormationSeed): FormationTopic {
  return {
    id: seed.id,
    categoryId: seed.categoryId,
    title: seed.title,
    shortSummary: seed.shortSummary,
    estimatedMin: seed.estimatedMin,
    xpReward: 15,
    understand: {
      definition: seed.definition,
      whyItMatters: seed.whyItMatters,
      dailyApplication: seed.dailyApplication,
    },
    biblicalFoundation: {
      anchorTextNote: seed.anchorTextNote,
      references: seed.refs.map(([reference, biblicalContext, pedagogicalConnection]) => ({
        reference,
        biblicalContext,
        pedagogicalConnection,
      })),
      theologicalGuardrail: seed.guardrail,
    },
    recognizeInPractice: {
      intro: `Observe como "${seed.title}" se manifesta em decisões comuns do cotidiano cristão.`,
      scenarios: seed.scenarios.map(([situation, biblicalResponse]) => ({
        situation,
        biblicalResponse,
      })),
      warningSigns: [...seed.warningSigns],
    },
    practicalExercise: {
      challengeId: `fc-chal-${seed.id.replace(/^fc-/, '')}`,
      title: seed.challengeTitle,
      instruction: seed.challengeInstruction,
      durationHint: seed.challengeDuration,
      observableStep: seed.observableStep,
    },
    finalReflection: {
      questions: [...seed.questions],
      consolidationPrompt: seed.consolidationPrompt,
      prayerFocus: seed.prayerFocus,
    },
  };
}

const SEEDS_PART_A: CompactFormationSeed[] = [
  // ======================== 1. CARÁTER CRISTÃO (12) ========================
  {
    id: 'fc-amor',
    categoryId: 'carater_cristao',
    title: 'Amor',
    shortSummary: 'Entrega ativa e fiel pelo bem do próximo à semelhança de Cristo.',
    estimatedMin: 6,
    definition:
      'Na Escritura, o amor cristão (ágape) não se reduz a emoção passageira; é uma escolha deliberada de buscar o bem verdadeiro de Deus e do próximo, mesmo quando exige sacrifício pessoal.',
    whyItMatters:
      'Jesus afirmou que o amor é o sinal distintivo dos seus discípulos. Sem amor, dons, conhecimento e zelo religioso perdem sua finalidade espiritual.',
    dailyApplication:
      'Praticar o amor significa servir quem não pode retribuir, falar a verdade com graça e sustentar lealdade nos momentos difíceis.',
    anchorTextNote:
      'Texto bíblico base: Paulo corrige os coríntios mostrando que os dons espirituais devem operar sob a primazia do amor (1 Coríntios 13), enraizado no sacrifício de Cristo.',
    refs: [
      [
        '1 Coríntios 13:4-7',
        'No contexto dos dons em Corinto (cap. 12–14), Paulo descreve o amor por meio de verbos concretos de ação: ser paciente, benigno, não se irritar e alegrar-se com a verdade.',
        'Ensina que o amor bíblico é avaliado por comportamentos visíveis e consistentes, não apenas por intenções.',
      ],
      [
        'João 13:34-35',
        'Na última ceia, logo após lavar os pés dos discípulos, Jesus estabelece o novo mandamento tendo a si mesmo como medida ("como eu vos amei").',
        'Fundamenta o amor cristão no serviço humilde e no testemunho comunitário diante do mundo.',
      ],
    ],
    guardrail:
      'O amor bíblico nunca aprova o pecado nem anula a verdade; ele une firmeza moral e compaixão prática.',
    scenarios: [
      [
        'Um colega de trabalho comete um erro repetido que atrasa toda a equipe e gera críticas nos bastidores.',
        'Evitar fofoca, oferecer ajuda objetiva para corrigir o processo e tratar a pessoa com dignidade.',
      ],
      [
        'Um familiar difícil solicita apoio em um dia cansativo.',
        'Atender com serenidade, estabelecendo limites saudáveis sem responder com ironia ou frieza.',
      ],
    ],
    warningSigns: [
      'Ajudar apenas esperando reconhecimento público ou retorno imediato.',
      'Confundir amor com omissão diante de atitudes que machucam outras pessoas.',
    ],
    challengeTitle: 'Um gesto concreto sem plateia',
    challengeInstruction:
      'Escolha hoje uma pessoa da sua casa, igreja ou trabalho e realize um ato prático de serviço sem anunciar nem esperar agradecimento.',
    challengeDuration: 'Hoje · 10 min',
    observableStep: 'Ação silenciosa concluída em favor de alguém específico.',
    questions: [
      'Em qual relacionamento recente minha impaciência substituiu o amor prático?',
      'Qual atitude concreta de 1 Coríntios 13:4-7 mais precisa crescer em minha rotina esta semana?',
      'Como posso unir verdade e gentileza na próxima conversa difícil?',
    ],
    consolidationPrompt: 'Escreva uma frase resumindo como você quer expressar amor ativo hoje.',
    prayerFocus: 'Peça ao Espírito Santo um coração disponível para amar com ações reais, à semelhança de Cristo.',
  },
  {
    id: 'fc-alegria',
    categoryId: 'carater_cristao',
    title: 'Alegria',
    shortSummary: 'Contentamento firme firmado na fidelidade de Deus, acima das circunstâncias.',
    estimatedMin: 5,
    definition:
      'Alegria cristã é a firme convicção interior da presença, graça e soberania de Deus, distinta da euforia momentânea que depende de tudo sair conforme nossos planos.',
    whyItMatters:
      'Ela sustenta a perseverança nas provas e preserva o coração contra a murmuração crônica e o cinismo.',
    dailyApplication:
      'Cultivar gratidão consciente, celebrar as bênçãos na vida dos outros e lembrar das fidelidades passadas de Deus em dias difíceis.',
    anchorTextNote:
      'Texto bíblico base: Escrevendo de uma prisão romana, Paulo exorta a igreja em Filipos a alegrar-se "no Senhor", indicando a fonte espiritual dessa alegria.',
    refs: [
      [
        'Filipenses 4:4-7',
        'Paulo escreve sob custódia imperial e liga a alegria à moderação, à oração com ações de graças e à paz de Deus que guarda a mente.',
        'Demonstra que a alegria cristã coexiste com limitações reais quando ancorada em comunhão com Deus.',
      ],
      [
        'Neemias 8:10',
        'Ao ouvirem a leitura da Lei após o exílio, o povo chora de arrependimento e é instruído a celebrar com generosidade porque "a alegria do Senhor é a vossa força".',
        'Mostra que a alegria produz vigor espiritual e partilha concreta com os necessitados.',
      ],
    ],
    guardrail:
      'A alegria bíblica não nega o luto legítimo nem obriga a fingir felicidade superficial; ela coexiste com lamentação sincera diante de Deus.',
    scenarios: [
      [
        'Um plano importante é adiado e o desânimo ameaça contaminar o ambiente familiar.',
        'Reconhecer a frustração com honestidade, agradecer pelo que permanece firme e manter o trato amável.',
      ],
      [
        'Um amigo alcança uma conquista que você também desejava.',
        'Celebrar sinceramente a bênção recebida por ele, rejeitando comparação e inveja.',
      ],
    ],
    warningSigns: [
      'Reclamar automaticamente no início do dia antes mesmo de orar.',
      'Medir o bem-estar espiritual apenas pelo humor momentâneo.',
    ],
    challengeTitle: 'Inventário de três gratidões reais',
    challengeInstruction:
      'Antes de encerrar o dia, anote três evidências concretas da bondade de Deus hoje e agradeça explicitamente a uma pessoa que abençoou sua semana.',
    challengeDuration: 'Hoje · 5 min',
    observableStep: 'Três gratidões registradas e um agradecimento enviado.',
    questions: [
      'O que tem roubado minha alegria com mais frequência nos últimos dias?',
      'Como a prática da gratidão muda minha postura diante das dificuldades?',
      'Consigo celebrar genuinamente o progresso de outras pessoas?',
    ],
    consolidationPrompt: 'Registre um motivo sólido para alegrar-se no Senhor hoje.',
    prayerFocus: 'Agradeça a Deus por sua salvação e peça força para vencer o desânimo com gratidão sincera.',
  },
  {
    id: 'fc-paz',
    categoryId: 'carater_cristao',
    title: 'Paz',
    shortSummary: 'Serenidade interior e reconciliação ativa produzidas pela graça de Deus.',
    estimatedMin: 6,
    definition:
      'Na Bíblia, paz (shalom / eirene) engloba reconciliação com Deus, descanso confiante diante da ansiedade e busca ativa por harmonia justa com o próximo.',
    whyItMatters:
      'A ansiedade constante enfraquece o discernimento e alimenta conflitos desnecessários. A paz de Cristo governa decisões sábias.',
    dailyApplication:
      'Entregar preocupações em oração antes de reagir por impulso e agir como pacificador em ambientes tensos.',
    anchorTextNote:
      'Texto bíblico base: Jesus promete aos discípulos perturbados uma paz diferente da oferecida pelo mundo, fundada em sua presença e obra redentora.',
    refs: [
      [
        'João 14:27',
        'No cenáculo, diante da iminente crucificação, Jesus lega sua própria paz aos discípulos para que o coração não seja dominado pelo medo.',
        'Evidencia que a paz cristã nasce da confiança na presença de Cristo, não da ausência de lutas.',
      ],
      [
        'Romanos 12:18',
        'Em meio às exortações sobre vida em comunidade, Paulo orienta: "se for possível, quanto depender de vós, tende paz com todos os homens".',
        'Reconhece limites realistas: fazemos a nossa parte na pacificação sem negociar princípios bíblicos.',
      ],
    ],
    guardrail:
      'Paz bíblica não é passividade diante da injustiça nem silêncio conivente; é serenidade firme acompanhada de retidão.',
    scenarios: [
      [
        'Uma mensagem agressiva chega no celular em um grupo de família ou trabalho.',
        'Pausar, orar antes de responder e escolher uma resposta clara e respeitosa em vez de escalar a discussão.',
      ],
      [
        'Incertezas financeiras tiram o sono durante a semana.',
        'Transformar a preocupação em oração específica e montar um plano prático e realista de ação.',
      ],
    ],
    warningSigns: [
      'Responder imediatamente no calor da irritação.',
      'Alimentar cenários catastróficos mentais sem levá-los em oração.',
    ],
    challengeTitle: 'Pausa de paz antes da resposta',
    challengeInstruction:
      'Na próxima situação de pressa ou atrito hoje, faça uma pausa de 30 segundos em oração silenciosa antes de falar ou digitar.',
    challengeDuration: 'Durante o dia',
    observableStep: 'Ao menos uma reação impulsiva substituída por resposta serena.',
    questions: [
      'Quais situações mais facilmente rompem minha paz interior?',
      'Tenho levado minhas inquietações a Deus em oração ou apenas ruminado os problemas?',
      'Existe algum conflito em que depende de mim dar um passo pacificador?',
    ],
    consolidationPrompt: 'Anote uma preocupação que você decide entregar a Deus hoje.',
    prayerFocus: 'Peça que a paz de Cristo guarde seu coração e mente nas decisões desta semana.',
  },
  {
    id: 'fc-paciencia',
    categoryId: 'carater_cristao',
    title: 'Paciência',
    shortSummary: 'Firmeza serena para suportar atrasos, processos e falhas sem perder a mansidão.',
    estimatedMin: 6,
    definition:
      'Paciência (longanimidade) é a capacidade dada pelo Espírito de esperar o tempo de Deus e suportar provocações ou lentidão alheia sem explodir em ira ou desistir.',
    whyItMatters:
      'O crescimento espiritual, os relacionamentos saudáveis e os projetos duradouros exigem tempo. A pressa impaciente destrói pontes.',
    dailyApplication:
      'Ouvir até o fim, respeitar o ritmo de aprendizagem dos outros e manter fidelidade quando os resultados demoram.',
    anchorTextNote:
      'Texto bíblico base: Tiago usa a imagem do lavrador que aguarda as chuvas para ilustrar a perseverança confiante até a vinda do Senhor.',
    refs: [
      [
        'Tiago 5:7-8',
        'Tiago dirige-se a crentes pressionados por injustiças econômicas, chamando-os à espera ativa e firme do agricultor que prepara a terra e confia no tempo da colheita.',
        'Mostra que paciência não é inércia, mas trabalho constante com confiança no tempo de Deus.',
      ],
      [
        'Provérbios 14:29',
        'A sabedoria de Provérbios contrasta o "longânimo", que revela grande entendimento, com o impaciente, que exalta a insensatez.',
        'Conecta diretamente o controle da pressa emocional à sabedoria prática.',
      ],
    ],
    guardrail:
      'Ser paciente não significa tolerar abuso contínuo sem buscar orientação ou proteção; envolve sabedoria e limites claros.',
    scenarios: [
      [
        'Um trânsito parado ou atendimento lento atrasa sua agenda.',
        'Aproveitar o intervalo para orar ou ouvir as Escrituras, evitando tratar mal quem está atendendo.',
      ],
      [
        'Alguém novo na fé ou na equipe demora a compreender uma orientação.',
        'Explicar novamente com calma e clareza, lembrando que você também precisou de tempo para aprender.',
      ],
    ],
    warningSigns: [
      'Interromper pessoas no meio da frase por impaciência.',
      'Abandonar hábitos bons quando não produzem resultados imediatos.',
    ],
    challengeTitle: 'Treino de escuta sem interrupções',
    challengeInstruction:
      'Em uma conversa hoje, permita que a outra pessoa conclua completamente seu raciocínio antes de responder, sem olhar para o celular.',
    challengeDuration: 'Hoje · 1 conversa',
    observableStep: 'Conversa concluída sem interrupções ou pressa visível.',
    questions: [
      'Com quais pessoas ou situações minha paciência costuma acabar mais rápido?',
      'O que a forma como Deus tem paciência comigo ensina sobre como devo tratar os outros?',
      'Qual processo de longo prazo na minha vida exige perseverança hoje?',
    ],
    consolidationPrompt: 'Defina uma área onde você escolherá esperar e perseverar sem murmurar.',
    prayerFocus: 'Peça ao Espírito Santo longanimidade para lidar com processos demorados e pessoas diferentes.',
  },
  {
    id: 'fc-bondade',
    categoryId: 'carater_cristao',
    title: 'Bondade',
    shortSummary: 'Disposição generosa de praticar o bem com retidão e compaixão prática.',
    estimatedMin: 5,
    definition:
      'Bondade bíblica combina retidão moral com benevolência ativa: não apenas evitar o mal, mas procurar intencionalmente oportunidades de aliviar cargas e abençoar.',
    whyItMatters:
      'Ela torna o evangelho visível e credível no cotidiano, vencendo a dureza de um mundo indiferente.',
    dailyApplication:
      'Perceber necessidades ao redor, tratar pessoas invisíveis com respeito e agir com gentileza consistente.',
    anchorTextNote:
      'Texto bíblico base: Paulo lembra os gálatas de que a vida no Espírito se expressa em fazer o bem de maneira perseverante a todos.',
    refs: [
      [
        'Gálatas 6:9-10',
        'No fechamento da carta sobre viver pelo Espírito, Paulo exorta a não desanimar na prática do bem, começando pela comunidade da fé e estendendo-se a todos.',
        'Une constância prática e responsabilidade comunitária no exercício da bondade.',
      ],
      [
        'Romanos 12:21',
        'Paulo conclui orientações sobre convivência difícil com o princípio: "Não te deixes vencer do mal, mas vence o mal com o bem".',
        'Estabelece a bondade como resposta ativa e corajosa diante da hostilidade.',
      ],
    ],
    guardrail:
      'A bondade bíblica é acompanhada de discernimento para ajudar de forma que dignifique e fortaleça o próximo.',
    scenarios: [
      [
        'Um vizinho idoso ou colega sobrecarregado demonstra cansaço visível.',
        'Oferecer ajuda prática simples e genuína sem constranger a pessoa.',
      ],
      [
        'Alguém responde de maneira ríspida no ambiente de trabalho.',
        'Manter cortesia firme e não devolver sarcasmo com sarcasmo.',
      ],
    ],
    warningSigns: [
      'Praticar bondade apenas quando há afinidade pessoal.',
      'Cansar-se de fazer o bem por falta de aplauso humano.',
    ],
    challengeTitle: 'Olhar atento ao invisível',
    challengeInstruction:
      'Cumprimente pelo nome e demonstre apreço genuíno a alguém cujo trabalho normalmente passa despercebido no seu dia.',
    challengeDuration: 'Hoje',
    observableStep: 'Gesto intencional de bondade praticado com dignidade.',
    questions: [
      'Tenho percebido as necessidades simples das pessoas mais próximas a mim?',
      'Como reajo quando minha bondade não é retribuída?',
      'Qual oportunidade concreta de fazer o bem está diante de mim esta semana?',
    ],
    consolidationPrompt: 'Escreva um gesto simples de bondade que você praticará nos próximos dois dias.',
    prayerFocus: 'Peça olhos sensíveis para enxergar quem precisa de cuidado e coragem para praticar o bem.',
  },
  {
    id: 'fc-fidelidade',
    categoryId: 'carater_cristao',
    title: 'Fidelidade',
    shortSummary: 'Lealdade confiável a Deus, à palavra empenhada e às responsabilidades.',
    estimatedMin: 6,
    definition:
      'Fidelidade (pistis) significa ser digno de confiança: cumprir compromissos, permanecer leal quando ninguém observa e honrar Deus nas pequenas coisas.',
    whyItMatters:
      'A confiança espiritual e humana é construída por fidelidade repetida nas tarefas ordinárias, não por grandes promessas ocasionais.',
    dailyApplication:
      'Cumprir prazos, honrar compromissos assumidos, manter coerência entre discurso e conduta.',
    anchorTextNote:
      'Texto bíblico base: Jesus ensina na parábola do administrador que o caráter nas pequenas responsabilidades revela como agiremos nas maiores.',
    refs: [
      [
        'Lucas 16:10',
        'Ao instruir discípulos sobre mordomia dos recursos terrenos, Jesus afirma que quem é fiel no mínimo também é fiel no muito.',
        'Mostra que a integridade nas tarefas pequenas é o verdadeiro campo de treinamento do caráter.',
      ],
      [
        'Provérbios 20:6',
        'O provérbio observa que muitos proclamam sua própria bondade, mas encontrar alguém verdadeiramente fiel é raro e precioso.',
        'Valoriza a confiabilidade comprovada pelo tempo acima da autopromoção.',
      ],
    ],
    guardrail:
      'Ser fiel não impede de renegociar com honestidade um compromisso quando surge um imprevisto legítimo; o erro é negligenciar ou esconder.',
    scenarios: [
      [
        'Você assumiu uma tarefa simples na igreja ou em casa, mas surgiu um convite mais atraente.',
        'Honrar o compromisso primeiro ou comunicar com antecedência e responsabilidade se houver motivo justo.',
      ],
      [
        'Ninguém está conferindo a qualidade do trabalho entregue.',
        'Entregar com o mesmo zelo como se estivesse servindo diretamente ao Senhor.',
      ],
    ],
    warningSigns: [
      'Prometer rapidamente para agradar e esquecer de cumprir.',
      'Dedicar zelo apenas a tarefas de alta visibilidade.',
    ],
    challengeTitle: 'Auditoria de compromissos pendentes',
    challengeInstruction:
      'Liste 2 compromissos pequenos que você prometeu recentemente e conclua pelo menos um deles hoje com pontualidade.',
    challengeDuration: 'Hoje · 15 min',
    observableStep: 'Compromisso pendente concluído e comunicado.',
    questions: [
      'As pessoas ao meu redor podem confiar plenamente no meu "sim"?',
      'Existe alguma responsabilidade pequena que tenho tratado com descuido?',
      'Como posso honrar melhor meus compromissos com Deus e com minha família?',
    ],
    consolidationPrompt: 'Registre uma promessa ou compromisso que você vai cumprir integralmente esta semana.',
    prayerFocus: 'Peça a Deus firmeza para ser fiel no pouco e honrar sua palavra em todas as áreas.',
  },
  {
    id: 'fc-mansidao',
    categoryId: 'carater_cristao',
    title: 'Mansidão',
    shortSummary: 'Força sob o controle do Espírito, unindo coragem e suavidade no trato.',
    estimatedMin: 5,
    definition:
      'Mansidão bíblica não é fraqueza nem covardia; é força domada e submetida a Deus, que prefere restaurar com brandura em vez de esmagar para provar razão.',
    whyItMatters:
      'Jesus descreveu a si mesmo como "manso e humilde de coração". A mansidão desarma hostilidades e abre espaço para diálogo e restauração.',
    dailyApplication:
      'Corrigir sem humilhar, aceitar críticas sem defensividade agressiva e responder provocações com serenidade.',
    anchorTextNote:
      'Texto bíblico base: Nas bem-aventuranças e no conselho de Paulo sobre restauração comunitária, a mansidão aparece como força espiritual guiada pelo Espírito.',
    refs: [
      [
        'Mateus 11:29',
        'Jesus convida os cansados a aprenderem dele, apresentando-se como manso e humilde de coração — justamente quem possui toda autoridade no céu e na terra.',
        'Refuta definitivamente a ideia de que mansidão seja fraqueza.',
      ],
      [
        'Gálatas 6:1',
        'Paulo orienta que, se alguém cair em falta, os espirituais devem restaurá-lo "com espírito de mansidão", olhando também para si mesmos.',
        'Aplica a mansidão diretamente à correção fraterna e à consciência de nossa própria vulnerabilidade.',
      ],
    ],
    guardrail:
      'Mansidão não significa omitir-se diante do erro ou renunciar a convicções bíblicas; é firmeza no conteúdo e graça na forma.',
    scenarios: [
      [
        'Você percebe que alguém cometeu um erro público em uma reunião.',
        'Conversar em particular com respeito, buscando ajudar a pessoa a melhorar em vez de expô-la.',
      ],
      [
        'Alguém questiona sua opinião em tom elevado.',
        'Manter o tom de voz calmo e responder com clareza objetiva, sem disputa de ego.',
      ],
    ],
    warningSigns: [
      'Usar ironia cortante para encerrar discussões.',
      'Achar que elevar a voz garante autoridade.',
    ],
    challengeTitle: 'Resposta branda sob pressão',
    challengeInstruction:
      'Em um diálogo tenso ou divergência nesta semana, reduza deliberadamente o tom de voz e faça uma pergunta sincera para entender o outro lado.',
    challengeDuration: 'Esta semana',
    observableStep: 'Divergência conduzida com calma e respeito mútuo.',
    questions: [
      'Em quais momentos confundo firmeza com rispidez?',
      'Como costumo reagir quando alguém aponta uma falha minha?',
      'Onde a mansidão de Cristo pode trazer restauração em meu convívio hoje?',
    ],
    consolidationPrompt: 'Escreva como você pode unir clareza e brandura em sua comunicação.',
    prayerFocus: 'Peça ao Senhor um espírito manso que conduza sua força sob o governo do Espírito Santo.',
  },
  {
    id: 'fc-dominio-proprio',
    categoryId: 'carater_cristao',
    title: 'Domínio próprio',
    shortSummary: 'Governo sobre impulsos, palavras, telas e hábitos sob a direção do Espírito.',
    estimatedMin: 6,
    definition:
      'Domínio próprio (enkrateia) é a virtude espiritual de governar desejos, emoções, fala e consumo de tempo para que não dominem o discípulo.',
    whyItMatters:
      'Sem domínio próprio, boas intenções cedem facilmente a distrações, irritações e tentações recorrentes.',
    dailyApplication:
      'Estabelecer limites saudáveis com celular, alimentação, compras, descanso e uso das palavras.',
    anchorTextNote:
      'Texto bíblico base: Paulo compara o discípulo ao atleta que se submete a disciplina voluntária para correr com propósito (1 Coríntios 9).',
    refs: [
      [
        '1 Coríntios 9:25-27',
        'Usando a metáfora dos jogos antigos em Corinto, Paulo explica que todo atleta exerce domínio próprio em tudo para alcançar uma coroa passageira — quanto mais o cristão pela coroa incorruptível.',
        'Conecta domínio próprio à clareza de propósito espiritual e treinamento cotidiano.',
      ],
      [
        'Provérbios 25:28',
        'O sábio compara quem não tem domínio próprio a uma cidade derrubada sem muros — vulnerável a qualquer invasão.',
        'Ilustra o custo real da impulsividade sobre a proteção da vida espiritual e emocional.',
      ],
    ],
    guardrail:
      'Domínio próprio cristão não é moralismo baseado apenas em força de vontade; depende da graça do Espírito aliada a decisões práticas sábias.',
    scenarios: [
      [
        'À noite, o impulso de rolar redes sociais por horas rouba o descanso e o devocional da manhã.',
        'Definir um horário fixo para desconectar o celular fora do quarto.',
      ],
      [
        'Surge vontade de comprar algo por impulso emocional para aliviar o estresse.',
        'Aplicar uma regra de espera de 48 horas e avaliar se a compra é realmente necessária.',
      ],
    ],
    warningSigns: [
      'Justificar impulsos constantes dizendo "é meu jeito".',
      'Perder o controle da fala quando cansado ou contrariado.',
    ],
    challengeTitle: 'Jejum prático de um impulso por 24h',
    challengeInstruction:
      'Escolha um gatilho de distração ou impulso (ex.: redes sociais sem propósito ou reclamações) e estabeleça um limite concreto pelas próximas 24 horas.',
    challengeDuration: '24 horas',
    observableStep: 'Limite definido cumprido e avaliado ao final das 24h.',
    questions: [
      'Qual hábito tem exercido mais controle sobre minha rotina ultimamente?',
      'Que gatilho ambiental (horário, cansaço, tela) mais enfraquece meu domínio próprio?',
      'Qual limite prático simples posso colocar hoje para proteger minha mente?',
    ],
    consolidationPrompt: 'Defina um limite concreto e realista que você colocará em prática hoje.',
    prayerFocus: 'Peça ao Espírito Santo fortalecimento interior para governar impulsos com sobriedade.',
  },
  {
    id: 'fc-humildade',
    categoryId: 'carater_cristao',
    title: 'Humildade',
    shortSummary: 'Avaliação verdadeira de si diante de Deus, servindo sem buscar superioridade.',
    estimatedMin: 6,
    definition:
      'Humildade cristã não é autodepreciação falsa, mas lucidez diante da grandeza de Deus: reconhecer que tudo o que temos vem de sua graça e valorizar os outros com sinceridade.',
    whyItMatters:
      'O orgulho fecha os ouvidos à correção e divide comunidades; a humildade abre o coração à graça de Deus e ao aprendizado contínuo.',
    dailyApplication:
      'Admitir erros rapidamente, pedir perdão sem desculpas, reconhecer os méritos alheios e permanecer ensinável.',
    anchorTextNote:
      'Texto bíblico base: Em Filipenses 2, Paulo apresenta o esvaziamento voluntário de Cristo como o padrão supremo de humildade para a vida comunitária.',
    refs: [
      [
        'Filipenses 2:3-8',
        'Para curar rivalidades na igreja de Filipos, Paulo chama os crentes a nada fazerem por vanglória e aponta para Cristo, que assumiu forma de servo até a cruz.',
        'Mostra que humildade verdadeira se expressa em serviço voluntário e renúncia ao egoísmo.',
      ],
      [
        'Tiago 4:6',
        'Citando Provérbios 3:34, Tiago lembra que "Deus resiste aos soberbos, mas dá graça aos humildes".',
        'Revela a humildade como postura indispensável para receber direção e graça divina.',
      ],
    ],
    guardrail:
      'Humildade não nega os dons que Deus concedeu; ela os utiliza para edificar outros em vez de alimentar vaidade.',
    scenarios: [
      [
        'Você percebe que errou em uma orientação dada à família ou equipe.',
        'Reconhecer o equívoco diretamente, agradecer a correção e ajustar o rumo sem transferir culpa.',
      ],
      [
        'Um projeto em grupo dá certo e apenas você recebe elogios.',
        'Compartilhar publicamente o crédito com quem contribuiu nos bastidores.',
      ],
    ],
    warningSigns: [
      'Sentir incômodo constante quando outra pessoa recebe destaque.',
      'Dificuldade crônica em dizer "eu errei" ou "não sei".',
    ],
    challengeTitle: 'Reconhecer mérito e aprender com alguém',
    challengeInstruction:
      'Hoje, elogie sinceramente uma qualidade ou contribuição de outra pessoa e peça um conselho honesto sobre algo que você pode melhorar.',
    challengeDuration: 'Hoje',
    observableStep: 'Reconhecimento expresso e disposição genuína para ouvir.',
    questions: [
      'Onde o orgulho tem dificultado minha capacidade de ouvir correções?',
      'Costumo buscar aprovação das pessoas mais do que fidelidade diante de Deus?',
      'Qual atitude de servo posso assumir discretamente esta semana?',
    ],
    consolidationPrompt: 'Anote uma área em que você precisa se manter ensinável hoje.',
    prayerFocus: 'Peça a Deus que forme em você o mesmo sentimento que houve em Cristo Jesus.',
  },
  {
    id: 'fc-honestidade',
    categoryId: 'carater_cristao',
    title: 'Honestidade',
    shortSummary: 'Compromisso firme com a verdade nas palavras, contas e intenções.',
    estimatedMin: 5,
    definition:
      'Honestidade é falar e agir em conformidade com a verdade, rejeitando meias-verdades, exageros convenientes, omissões enganosas e pequenas fraudes cotidianas.',
    whyItMatters:
      'Deus é verdadeiro em toda a sua natureza; a mentira corrói a confiança nos relacionamentos e enfraquece o testemunho do evangelho.',
    dailyApplication:
      'Devolver troco errado, cumprir horários reais, evitar exageros ao contar histórias e ser transparente quando falhar.',
    anchorTextNote:
      'Texto bíblico base: Paulo fundamenta o dever de falar a verdade no fato de sermos membros uns dos outros no corpo de Cristo.',
    refs: [
      [
        'Efésios 4:25',
        'Ao descrever o "novo homem" criado segundo Deus, Paulo ordena abandonar a mentira e falar a verdade com o próximo porque pertencemos ao mesmo corpo.',
        'Mostra que a honestidade sustenta a unidade real da comunidade cristã.',
      ],
      [
        'Provérbios 12:22',
        'Os lábios mentirosos são abomináveis ao Senhor, mas os que procedem com verdade são o seu prazer.',
        'Lembra que a honestidade honra a Deus mesmo quando custa vantagem imediata.',
      ],
    ],
    guardrail:
      'Ser honesto não autoriza brutalidade verbal; a Escritura une verdade e amor (Efésios 4:15).',
    scenarios: [
      [
        'Você atrasou uma entrega e sente tentação de inventar um problema técnico.',
        'Assumir o atraso com franqueza, pedir desculpas e informar um novo prazo realista.',
      ],
      [
        'Percebe um erro a seu favor em uma conta ou orçamento.',
        'Sinalizar imediatamente o erro e acertar o valor justo.',
      ],
    ],
    warningSigns: [
      'Recorrer a "mentirinhas sociais" para evitar desconforto momentâneo.',
      'Aumentar feitos pessoais para impressionar ouvintes.',
    ],
    challengeTitle: 'Dia de transparência total na fala',
    challengeInstruction:
      'Observe hoje suas conversas e elimine qualquer exagero, desculpa inventada ou meia-verdade, corrigindo na hora se escapar.',
    challengeDuration: 'Hoje',
    observableStep: 'Comunicação transparente mantida durante o dia.',
    questions: [
      'Em quais situações sinto mais tentação de suavizar ou distorcer a verdade?',
      'Como posso ser totalmente verdadeiro sem perder a compaixão?',
      'Existe alguma omissão recente que precisa ser esclarecida com honestidade?',
    ],
    consolidationPrompt: 'Registre seu compromisso com a verdade em uma situação específica.',
    prayerFocus: 'Peça a Deus coragem para escolher a verdade mesmo quando ela parecer custosa.',
  },
  {
    id: 'fc-integridade',
    categoryId: 'carater_cristao',
    title: 'Integridade',
    shortSummary: 'Coerência indivisível entre quem você é em público e no secreto.',
    estimatedMin: 6,
    definition:
      'Integridade vem da ideia de algo inteiro, sem rachaduras: ser a mesma pessoa no culto, em casa, no trabalho e na vida privada diante de Deus.',
    whyItMatters:
      'Uma vida dividida gera culpa silenciosa e fragiliza o testemunho; a integridade traz paz de consciência e segurança espiritual.',
    dailyApplication:
      'Alinhar hábitos privados com convicções públicas e tomar decisões éticas mesmo sem fiscalização.',
    anchorTextNote:
      'Texto bíblico base: O Salmo 15 pergunta quem habita na presença do Senhor e responde destacando integridade de conduta, verdade no coração e fidelidade mesmo com prejuízo.',
    refs: [
      [
        'Provérbios 10:9',
        'A literatura sapiencial afirma: "Quem anda em integridade anda seguro, mas o que perverte os seus caminhos será conhecido".',
        'Aponta a paz e a estabilidade interior como frutos naturais de uma vida sem duplicidade.',
      ],
      [
        'Salmos 15:1-4',
        'O salmista descreve o adorador íntegro como alguém que fala a verdade no coração e cumpre o que jurou mesmo sofrendo perda.',
        'Liga diretamente adoração genuína a coerência ética na vida prática.',
      ],
    ],
    guardrail:
      'Integridade não significa perfeição sem pecados, mas transparência, arrependimento sincero e recusa a viver vida dupla.',
    scenarios: [
      [
        'No ambiente online, ninguém conhece seu rosto ou igreja.',
        'Manter o mesmo padrão de respeito, pureza e verdade que teria presencialmente.',
      ],
      [
        'Uma oportunidade oferece ganho rápido por meio de atalho duvidoso.',
        'Recusar com serenidade, preferindo consciência limpa a lucro comprometido.',
      ],
    ],
    warningSigns: [
      'Mudar completamente de linguagem e valores conforme o grupo presente.',
      'Esconder hábitos recorrentes por vergonha de que venham à luz.',
    ],
    challengeTitle: 'Alinhamento entre o privado e o público',
    challengeInstruction:
      'Identifique uma pequena incoerência entre o que você afirma crer e o que pratica no secreto, e tome uma atitude prática para corrigi-la hoje.',
    challengeDuration: 'Hoje · 15 min',
    observableStep: 'Um passo concreto de alinhamento registrado e iniciado.',
    questions: [
      'Em qual área minha vida privada está mais distante do que expresso em público?',
      'Se minhas escolhas desta semana fossem totalmente visíveis, de qual me envergonharia?',
      'Quem é uma pessoa madura com quem posso caminhar em prestação de contas saudável?',
    ],
    consolidationPrompt: 'Escreva um princípio de integridade inegociável para a sua semana.',
    prayerFocus: 'Peça ao Senhor um coração íntegro e indivisível que tema o seu nome em todo lugar.',
  },
  {
    id: 'fc-perseveranca',
    categoryId: 'carater_cristao',
    title: 'Perseverança',
    shortSummary: 'Constância firme na fé e no bem mesmo diante de obstáculos e cansaço.',
    estimatedMin: 6,
    definition:
      'Perseverança (hypomone) é permanecer firme sob pressão sem abandonar a fé, os valores bíblicos ou a missão confiada por Deus.',
    whyItMatters:
      'A vida cristã é uma corrida de resistência, não de velocidade; as provas produzem maturidade quando atravessadas com fé.',
    dailyApplication:
      'Retomar bons hábitos após falhas, continuar orando sem respostas imediatas e permanecer fiel em fases áridas.',
    anchorTextNote:
      'Texto bíblico base: Hebreus 12 exorta os crentes cansados a correrem a carreira proposta olhando firmemente para Jesus, autor e consumador da fé.',
    refs: [
      [
        'Hebreus 12:1-3',
        'Após listar testemunhas de fé no capítulo 11, o autor chama a desembaraçar-se de todo peso e correr com perseverança contemplando Cristo.',
        'Mostra que perseverar exige foco em Cristo e renúncia às distrações que drenam forças.',
      ],
      [
        'Tiago 1:2-4',
        'Tiago ensina que a provação da fé produz perseverança, e que esta deve ter ação completa para gerar maturidade.',
        'Reinterpreta dificuldades como instrumento de amadurecimento do caráter.',
      ],
    ],
    guardrail:
      'Perseverar não significa insistir teimosamente em escolhas erradas ou ignorar descanso necessário; significa fidelidade contínua ao propósito de Deus.',
    scenarios: [
      [
        'Você falhou por três dias no plano de leitura bíblica e sente vontade de desistir.',
        'Rejeitar a culpa paralisante e retomar hoje mesmo com simplicidade e constância.',
      ],
      [
        'Um serviço cristão parece não trazer resultados visíveis no curto prazo.',
        'Continuar servindo com fidelidade, confiando que Deus dá o crescimento no tempo certo.',
      ],
    ],
    warningSigns: [
      'Pensamento "tudo ou nada": errar um dia e abandonar o mês inteiro.',
      'Comparar seu ritmo atual com fases ideais ou com a vida de terceiros.',
    ],
    challengeTitle: 'Retomar uma área estagnada',
    challengeInstruction:
      'Escolha um hábito bom que você interrompeu recentemente e dê hoje um passo pequeno e realizável para retomá-lo.',
    challengeDuration: 'Hoje · 10 min',
    observableStep: 'Retomada iniciada sem perfeccionismo paralisante.',
    questions: [
      'Onde o cansaço tem me tentado a desistir de algo importante?',
      'Qual peso ou distração precisa ser deixado para correr com mais leveza?',
      'Como lembrar das fidelidades passadas de Deus fortalece minha perseverança hoje?',
    ],
    consolidationPrompt: 'Anote o próximo passo pequeno que você dará para continuar firme.',
    prayerFocus: 'Peça a Deus renovo espiritual para correr com perseverança olhando para Jesus.',
  },

  // ======================== 2. DESENVOLVIMENTO PESSOAL (8) ========================
  {
    id: 'fc-disciplina',
    categoryId: 'desenvolvimento_pessoal',
    title: 'Disciplina',
    shortSummary: 'Treinamento intencional de hábitos saudáveis a serviço do propósito de Deus.',
    estimatedMin: 6,
    definition:
      'Disciplina cristã é alinhar escolhas diárias aos valores que você professa, preferindo o que constrói maturidade no longo prazo ao conforto imediato.',
    whyItMatters:
      'Sem disciplina, até o desejo sincero de orar, estudar as Escrituras e servir fica refém do humor do dia.',
    dailyApplication:
      'Definir horários regulares para devoção, trabalho, descanso e estudo com metas realistas e mensuráveis.',
    anchorTextNote:
      'Texto bíblico base: Paulo instrui Timóteo a exercitar-se na piedade, comparando o treinamento físico ao cultivo intencional da vida espiritual.',
    refs: [
      [
        '1 Timóteo 4:7-8',
        'Escrevendo a um jovem líder em Éfeso, Paulo usa o verbo grego ligado ao treinamento atlético ("exercita-te na piedade"), destacando seu proveito para a vida presente e futura.',
        'Estabelece que piedade e bons hábitos requerem prática deliberada, não acaso.',
      ],
      [
        'Provérbios 12:1',
        'O provérbio associa o amor à disciplina ao amor pelo conhecimento e crescimento.',
        'Mostra a disciplina como aliada da liberdade madura, e não como prisão.',
      ],
    ],
    guardrail:
      'Disciplina espiritual nunca substitui a graça nem compra o favor de Deus; ela é resposta grata para crescer no que Deus já concedeu.',
    scenarios: [
      [
        'Você pretende ler a Bíblia diariamente, mas sempre deixa para "quando sobrar tempo".',
        'Reservar um bloco fixo de 10 minutos no início do dia antes de abrir redes sociais.',
      ],
      [
        'Tarefas importantes acumulam porque são adiadas por pequenas distrações.',
        'Começar o expediente pela tarefa prioritária durante 25 minutos sem interrupções.',
      ],
    ],
    warningSigns: [
      'Criar metas gigantescas e irreais que duram apenas dois dias.',
      'Esperar sentir inspiração emocional para cumprir deveres básicos.',
    ],
    challengeTitle: 'Bloco fixo de 15 minutos',
    challengeInstruction:
      'Defina um horário exato de amanhã para 15 minutos de estudo bíblico ou prioridade pessoal e prepare o ambiente hoje à noite.',
    challengeDuration: 'Hoje + Amanhã',
    observableStep: 'Horário marcado e ambiente preparado previamente.',
    questions: [
      'Qual área da minha rotina mais sofre por falta de um horário definido?',
      'Minhas metas atuais são sustentáveis para uma semana comum?',
      'O que preciso simplificar para ser mais disciplinado com constância?',
    ],
    consolidationPrompt: 'Escreva uma rotina simples que você consegue sustentar nos próximos 7 dias.',
    prayerFocus: 'Peça a Deus sabedoria e firmeza para cultivar hábitos que honrem seu tempo e chamado.',
  },
  {
    id: 'fc-responsabilidade',
    categoryId: 'desenvolvimento_pessoal',
    title: 'Responsabilidade',
    shortSummary: 'Assumir com maturidade o cuidado pelas próprias escolhas, deveres e consequências.',
    estimatedMin: 6,
    definition:
      'Responsabilidade é responder diante de Deus e do próximo pelas tarefas confiadas a nós, sem transferir culpa nem esperar que outros façam nossa parte.',
    whyItMatters:
      'A maturidade cristã cresce quando abandonamos desculpas e exercemos mordomia fiel sobre trabalho, família, finanças e ministério.',
    dailyApplication:
      'Assumir erros prontamente, cumprir obrigações sem precisar de cobrança constante e cuidar bem do que foi confiado.',
    anchorTextNote:
      'Texto bíblico base: Paulo equilibra o apoio mútuo comunitário com a responsabilidade individual intransferível diante de Deus (Gálatas 6).',
    refs: [
      [
        'Gálatas 6:4-5',
        'Logo após ensinar a levar as cargas uns dos outros (v.2), Paulo lembra que cada pessoa deve provar sua própria obra e levar o próprio fardo de responsabilidade pessoal.',
        'Ensina o equilíbrio bíblico: apoiamos o próximo em crises, mas assumimos nossos deveres pessoais.',
      ],
      [
        'Colossenses 3:23-24',
        'Paulo orienta que todo trabalho cotidiano seja feito de coração, como para o Senhor e não apenas para olhos humanos.',
        'Eleva a responsabilidade ordinária à categoria de serviço a Cristo.',
      ],
    ],
    guardrail:
      'Responsabilidade saudável não significa carregar culpas que não são suas nem tentar controlar o que pertence exclusivamente a Deus.',
    scenarios: [
      [
        'Uma conta ou tarefa doméstica é esquecida e gera estresse na casa.',
        'Assumir o esquecimento sem culpar terceiros, resolver imediatamente e criar um lembrete confiável.',
      ],
      [
        'Um erro acontece no trabalho sob sua supervisão.',
        'Apresentar os fatos com transparência junto com uma proposta concreta de correção.',
      ],
    ],
    warningSigns: [
      'Procurar rapidamente um culpado externo sempre que algo falha.',
      'Deixar deveres básicos acumularem até virarem urgências para outros.',
    ],
    challengeTitle: 'Assumir uma pendência sem desculpas',
    challengeInstruction:
      'Escolha uma responsabilidade adiada desta semana e resolva-a completamente hoje, sem reclamar nem terceirizar.',
    challengeDuration: 'Hoje',
    observableStep: 'Pendência concluída de forma autônoma.',
    questions: [
      'Em qual situação recente busquei justificativas em vez de assumir minha parte?',
      'Qual dever cotidiano posso cumprir com mais excelência como serviço ao Senhor?',
      'Estou distinguindo bem o que é minha responsabilidade do que não está sob meu controle?',
    ],
    consolidationPrompt: 'Anote uma responsabilidade que você assumirá com excelência hoje.',
    prayerFocus: 'Peça a Deus maturidade para ser um mordomo fiel em todas as tarefas confiadas a você.',
  },
  {
    id: 'fc-organizacao',
    categoryId: 'desenvolvimento_pessoal',
    title: 'Organização',
    shortSummary: 'Colocar ordem na rotina, prioridades e recursos para servir com clareza.',
    estimatedMin: 5,
    definition:
      'Organização é estruturar tempo, espaço, compromissos e finanças com simplicidade, refletindo a ordem de Deus e reduzindo ruído desnecessário.',
    whyItMatters:
      'A desorganização gera atrasos, esquecimentos e estresse evitável que drenam energia para amar e servir.',
    dailyApplication:
      'Planejar a semana em 10 minutos, anotar compromissos em um só lugar e manter ambientes essenciais em ordem.',
    anchorTextNote:
      'Texto bíblico base: Paulo encerra suas instruções sobre a ordem na comunidade afirmando que Deus não é Deus de confusão, mas de paz e ordem.',
    refs: [
      [
        '1 Coríntios 14:33',
        'Diante do caos nas reuniões em Corinto, Paulo ancora a necessidade de ordem no próprio caráter de Deus ("não é Deus de confusão, mas de paz").',
        'Demonstra que organização serve à paz e à edificação mútua, não ao perfeccionismo rígido.',
      ],
      [
        'Provérbios 21:5',
        'O provérbio contrasta os planos do diligente, que conduzem à abundância, com a pressa precipitada que gera escassez.',
        'Valoriza planejamento calmo e antecipação sábia.',
      ],
    ],
    guardrail:
      'Organização é um meio para servir melhor, nunca uma obsessão que impede flexibilidade diante de pessoas necessitadas.',
    scenarios: [
      [
        'A semana começa sem lista de prioridades e termina com sensação de cansaço improdutivo.',
        'Escolher 3 prioridades reais por dia no domingo à noite ou segunda cedo.',
      ],
      [
        'Compromissos de igreja, trabalho e família conflitam por falta de agenda.',
        'Centralizar datas em uma agenda única e revisá-la diariamente.',
      ],
    ],
    warningSigns: [
      'Confiar apenas na memória para compromissos importantes.',
      'Viver apagando incêndios urgentes por falta de revisão semanal.',
    ],
    challengeTitle: 'Planejamento simples de 3 prioridades',
    challengeInstruction:
      'Liste agora as 3 tarefas mais importantes de amanhã em ordem de prioridade e organize o espaço onde você estudará ou trabalhará.',
    challengeDuration: 'Hoje · 10 min',
    observableStep: '3 prioridades anotadas e espaço essencial arrumado.',
    questions: [
      'Onde a falta de organização tem gerado estresse evitável em minha vida?',
      'Qual sistema simples (papel ou agenda digital) realmente funciona para mim?',
      'Minha organização deixa margem para descanso e cuidado com pessoas?',
    ],
    consolidationPrompt: 'Defina uma rotina semanal curta (10 min) para organizar sua agenda.',
    prayerFocus: 'Peça a Deus clareza e ordem para administrar bem o que Ele colocou em suas mãos.',
  },
  {
    id: 'fc-constancia',
    categoryId: 'desenvolvimento_pessoal',
    title: 'Constância',
    shortSummary: 'Fidelidade contínua em pequenos passos diários que geram frutos duradouros.',
    estimatedMin: 5,
    definition:
      'Constância é a prática regular e estável de boas escolhas ao longo do tempo, superando a oscilação entre picos de empolgação e períodos de abandono.',
    whyItMatters:
      'Pequenas ações fiéis repetidas por meses transformam profundamente o caráter, o conhecimento bíblico e a saúde espiritual.',
    dailyApplication:
      'Preferir 15 minutos diários sustentáveis a maratonas esporádicas impossíveis de manter.',
    anchorTextNote:
      'Texto bíblico base: Paulo encerra o grande capítulo da ressurreição chamando os crentes à firmeza e constância na obra do Senhor.',
    refs: [
      [
        '1 Coríntios 15:58',
        'À luz da esperança da ressurreição, Paulo conclui: "sede firmes, inabaláveis e sempre abundantes na obra do Senhor", garantindo que o trabalho não é vão.',
        'Funda a constância na certeza eterna de que Deus valoriza cada passo fiel.',
      ],
      [
        'Daniel 6:10',
        'Mesmo sob decreto real contrário, Daniel mantém sua prática diária de orar três vezes ao dia "como costumava fazer".',
        'Exemplifica como hábitos constantes sustentam o discípulo em momentos de crise.',
      ],
    ],
    guardrail:
      'Constância admite ajustes de ritmo em semanas atípicas; o essencial é não quebrar o compromisso de continuar caminhando.',
    scenarios: [
      [
        'Uma semana muito corrida impede seu tempo habitual de 30 minutos de estudo.',
        'Reduzir temporariamente para 5 minutos de leitura e oração em vez de zerar a semana.',
      ],
      [
        'O entusiasmo inicial por uma meta diminui após quinze dias.',
        'Seguir o compromisso assumido com simplicidade, lembrando o propósito maior.',
      ],
    ],
    warningSigns: [
      'Começar vários projetos simultâneos e não sustentar nenhum por 30 dias.',
      'Desistir totalmente após um dia falho.',
    ],
    challengeTitle: 'Versão mínima para dias difíceis',
    challengeInstruction:
      'Defina qual é a sua "versão mínima" (5 minutos) de oração e leitura bíblica para dias extremamente corridos e aplique-a quando necessário.',
    challengeDuration: 'Hoje · 5 min',
    observableStep: 'Plano mínimo definido e registrado.',
    questions: [
      'Qual bom hábito já me trouxe muito fruto quando mantive constância?',
      'O que normalmente interrompe minha regularidade?',
      'Como posso diminuir a barreira de entrada para permanecer constante esta semana?',
    ],
    consolidationPrompt: 'Escreva sua versão mínima realista para manter constância espiritual.',
    prayerFocus: 'Peça a Deus estabilidade de coração para permanecer firme no que realmente edifica.',
  },
  {
    id: 'fc-autocontrole',
    categoryId: 'desenvolvimento_pessoal',
    title: 'Autocontrole',
    shortSummary: 'Equilíbrio emocional e lucidez diante de provocações, pressa e emoções intensas.',
    estimatedMin: 6,
    definition:
      'Autocontrole é a capacidade de sentir emoções reais — raiva, medo, tristeza ou euforia — sem permitir que elas ditem palavras destrutivas ou decisões precipitadas.',
    whyItMatters:
      'Uma palavra impulsiva pode ferir em segundos o que levou anos para construir. A sobriedade protege relacionamentos e testemunho.',
    dailyApplication:
      'Reconhecer sinais físicos de irritação, respirar, orar e adiar decisões importantes quando emocionalmente esgotado.',
    anchorTextNote:
      'Texto bíblico base: Tiago conecta prontidão para ouvir à lentidão para falar e para se irar, mostrando que a ira humana descontrolada não produz a justiça de Deus.',
    refs: [
      [
        'Tiago 1:19-20',
        'No contexto de provações práticas, Tiago recomenda: "todo homem seja pronto para ouvir, tardio para falar, tardio para se irar".',
        'Fornece uma sequência prática imediata de autocontrole para conversas difíceis.',
      ],
      [
        'Provérbios 16:32',
        'O sábio declara que quem domina o próprio espírito vale mais do que quem conquista uma cidade.',
        'Destaca o autogoverno emocional como sinal verdadeiro de força interior.',
      ],
    ],
    guardrail:
      'Autocontrole não é reprimir emoções fingindo insensibilidade; é processá-las honestamente diante de Deus e expressá-las de modo saudável.',
    scenarios: [
      [
        'Você recebe uma crítica injusta diante de outras pessoas.',
        'Evitar contra-ataque imediato, esclarecer os fatos com calma ou pedir para conversar em particular.',
      ],
      [
        'O cansaço extremo no fim do dia faz você responder de modo ríspido em casa.',
        'Reconhecer o limite físico, pedir desculpas prontamente e descansar antes de discutir assuntos delicados.',
      ],
    ],
    warningSigns: [
      'Arrepender-se frequentemente de mensagens enviadas no calor do momento.',
      'Tomar decisões financeiras ou relacionais sob forte estresse.',
    ],
    challengeTitle: 'Regra de Tiago 1:19 em ação',
    challengeInstruction:
      'Ao sentir irritação hoje, nomeie internamente a emoção, ore por 10 segundos e espere o pulso acalmar antes de responder.',
    challengeDuration: 'Hoje',
    observableStep: 'Situação de irritação conduzida sem explosão verbal.',
    questions: [
      'Quais gatilhos emocionais mais rapidamente me tiram do eixo?',
      'Como o cansaço físico ou falta de oração afeta meu autocontrole?',
      'Qual estratégia prática funciona melhor para eu desacelerar antes de reagir?',
    ],
    consolidationPrompt: 'Registre o sinal de alerta que o lembrará de pausar antes de responder.',
    prayerFocus: 'Peça a Deus guarda sobre seus lábios e serenidade quando suas emoções forem testadas.',
  },
  {
    id: 'fc-maturidade',
    categoryId: 'desenvolvimento_pessoal',
    title: 'Maturidade',
    shortSummary: 'Crescimento contínuo em discernimento, estabilidade e responsabilidade cristã.',
    estimatedMin: 6,
    definition:
      'Maturidade é deixar reações infantis — egoísmo, vitimismo e instabilidade — para desenvolver discernimento bíblico, empatia e firmeza na verdade.',
    whyItMatters:
      'O plano de Deus para cada discípulo não é permanecer estagnado, mas crescer até a estatura da plenitude de Cristo.',
    dailyApplication:
      'Avaliar escolhas pelas consequências de longo prazo, receber feedback com gratidão e assumir postura construtiva em crises.',
    anchorTextNote:
      'Texto bíblico base: Em Efésios 4 e Hebreus 5, a maturidade está ligada à prática habitual da Palavra para discernir o bem e o mal.',
    refs: [
      [
        'Efésios 4:14-15',
        'Paulo contrasta a instabilidade espiritual ("meninos levados ao redor por todo vento") com o crescimento em Cristo ao falar a verdade em amor.',
        'Une solidez doutrinária, equilíbrio emocional e amor prático como marcas da maturidade.',
      ],
      [
        'Hebreus 5:14',
        'O autor descreve os maduros como aqueles que, "pela prática", têm as faculdades exercitadas para discernir tanto o bem quanto o mal.',
        'Mostra que maturidade vem da obediência praticada no cotidiano, não apenas da idade ou do tempo de igreja.',
      ],
    ],
    guardrail:
      'Maturidade é um caminho progressivo por toda a vida; ninguém atinge um ponto onde não precisa mais aprender ou se arrepender.',
    scenarios: [
      [
        'Uma mudança na igreja ou no trabalho contraria sua preferência pessoal.',
        'Avaliar se há violação bíblica real; não havendo, cooperar com espírito construtivo em vez de murmurar.',
      ],
      [
        'Você ouve um boato ou opinião polarizada na internet.',
        'Checar os fatos e examinar à luz das Escrituras antes de compartilhar ou reagir.',
      ],
    ],
    warningSigns: [
      'Ofender-se facilmente com qualquer discordância respeitosa.',
      'Buscar sempre soluções fáceis que evitem esforço ou correção.',
    ],
    challengeTitle: 'Pergunta de maturidade antes de decidir',
    challengeInstruction:
      'Antes de uma decisão desta semana, pergunte: "Essa escolha honra a Cristo e constrói algo bom daqui a um ano?"',
    challengeDuration: 'Esta semana',
    observableStep: 'Decisão tomada considerando impacto espiritual e de longo prazo.',
    questions: [
      'Em qual área Deus tem me chamado a deixar atitudes imaturas?',
      'Como tenho exercitado o discernimento bíblico em minhas escolhas diárias?',
      'Com quais pessoas maduras posso aprender neste momento da minha vida?',
    ],
    consolidationPrompt: 'Escreva um comportamento maduro que você quer praticar com mais frequência.',
    prayerFocus: 'Peça a Deus crescimento contínuo em discernimento, humildade e semelhança com Cristo.',
  },
  {
    id: 'fc-administracao-tempo',
    categoryId: 'desenvolvimento_pessoal',
    title: 'Administração do tempo',
    shortSummary: 'Mordomia sábia dos dias, priorizando o eterno e o essencial.',
    estimatedMin: 6,
    definition:
      'Administrar o tempo à luz da Bíblia é reconhecer que nossos dias são dádiva finita de Deus, exigindo discernimento para dizer "sim" ao essencial e "não" ao que apenas consome vida.',
    whyItMatters:
      'Onde investimos nossas horas revela, na prática, o que realmente priorizamos.',
    dailyApplication:
      'Auditar horas gastas em distrações, proteger tempo com Deus e família, e respeitar o descanso semanal.',
    anchorTextNote:
      'Texto bíblico base: Tanto o Salmo 90 quanto Efésios 5 ligam a consciência da brevidade da vida à busca de um coração sábio.',
    refs: [
      [
        'Efésios 5:15-17',
        'Paulo exorta os efésios a andarem como sábios, "remindo o tempo" (aproveitando bem cada oportunidade) e buscando compreender a vontade do Senhor.',
        'Transforma o uso do tempo em ato consciente de obediência e discernimento.',
      ],
      [
        'Salmos 90:12',
        'Moisés ora: "Ensina-nos a contar os nossos dias, para que alcancemos coração sábio".',
        'Ensina que reconhecer nossos limites temporais produz escolhas mais intencionais e gratas.',
      ],
    ],
    guardrail:
      'Boa administração do tempo inclui descanso legítimo e comunhão; ativismo incessante não é sinal de espiritualidade.',
    scenarios: [
      [
        'Você percebe que gastou duas horas em vídeos curtos enquanto dizia estar sem tempo para ler a Bíblia ou ligar para os pais.',
        'Configurar limite de tempo de tela e redirecionar 20 minutos diários para o que realmente importa.',
      ],
      [
        'Aceita tantos compromissos extras que negligencia descanso e família.',
        'Aprender a dizer "não posso assumir agora" com educação e honestidade.',
      ],
    ],
    warningSigns: [
      'Sensação constante de pressa acompanhada de excesso de tempo em telas.',
      'Negligenciar sono e descanso repetidamente como se não precisasse de limites.',
    ],
    challengeTitle: 'Resgate de 30 minutos hoje',
    challengeInstruction:
      'Identifique 30 minutos de distração automática no seu dia e converta esse tempo em leitura bíblica, oração ou conversa presente com alguém amado.',
    challengeDuration: 'Hoje · 30 min',
    observableStep: '30 minutos redirecionados para uma prioridade real.',
    questions: [
      'O que tem consumido minhas horas sem produzir fruto espiritual, relacional ou vocacional?',
      'Qual "não" saudável preciso dizer esta semana para proteger o essencial?',
      'Tenho honrado o ritmo de trabalho e descanso estabelecido por Deus?',
    ],
    consolidationPrompt: 'Registre uma mudança concreta na forma como você usará suas próximas 24 horas.',
    prayerFocus: 'Peça ao Senhor sabedoria para contar os seus dias e investir sua vida no que permanece.',
  },
  {
    id: 'fc-tomada-decisoes',
    categoryId: 'desenvolvimento_pessoal',
    title: 'Tomada de decisões',
    shortSummary: 'Discernir escolhas sábias unindo Escritura, oração, conselho e prudência.',
    estimatedMin: 6,
    definition:
      'Tomar decisões biblicamente é avaliar caminhos à luz dos princípios das Escrituras, em dependência de oração, ouvindo conselheiros sábios e assumindo responsabilidade pelos passos dados.',
    whyItMatters:
      'Decisões impulsivas ou baseadas apenas em emoção frequentemente geram consequências longas; a sabedoria bíblica oferece critérios claros.',
    dailyApplication:
      'Checar se a opção respeita a Bíblia, orar por sabedoria, buscar 1–2 conselheiros maduros e agir com fé responsável.',
    anchorTextNote:
      'Texto bíblico base: Provérbios e Tiago prometem sabedoria generosa da parte de Deus a quem a pede com sinceridade e busca conselho prudente.',
    refs: [
      [
        'Tiago 1:5',
        'Em meio às provações que exigem discernimento, Tiago garante que quem tem falta de sabedoria deve pedi-la a Deus, que a concede liberalmente.',
        'Coloca a oração humilde como primeiro passo em toda decisão importante.',
      ],
      [
        'Provérbios 15:22',
        'O texto sapiencial ensina que "onde não há conselho fracassam os projetos, mas com os muitos conselheiros há bom êxito".',
        'Protege contra pontos cegos individuais por meio da sabedoria comunitária.',
      ],
    ],
    guardrail:
      'Deus não nos chama à paralisia esperando sinais extraordinários para escolhas cotidianas; Ele nos guia pela Palavra, pelo Espírito e pela sabedoria responsável.',
    scenarios: [
      [
        'Surge uma proposta profissional atraente que exige sacrificar completamente o convívio familiar e a comunhão.',
        'Avaliar valores eternos, conversar com a família e buscar conselho pastoral/maduro antes de responder.',
      ],
      [
        'Pressão para fechar um negócio ou acordo "só hoje".',
        'Não decidir sob pressão artificial; pedir tempo para orar e analisar números e termos.',
      ],
    ],
    warningSigns: [
      'Pedir conselho apenas a pessoas que sempre concordam com você.',
      'Decidir por impulso emocional e depois chamar de "vontade de Deus".',
    ],
    challengeTitle: 'Checklist bíblico em uma decisão real',
    challengeInstruction:
      'Escolha uma decisão pendente e passe-a por 4 perguntas: (1) Alinha-se à Escritura? (2) Orei com coração disposto? (3) Ouvi um conselheiro sábio? (4) É sustentável?',
    challengeDuration: 'Hoje · 15 min',
    observableStep: 'Critérios avaliados por escrito antes de decidir.',
    questions: [
      'Costumo buscar a Deus antes de decidir ou apenas depois que algo dá errado?',
      'Tenho conselheiros sábios e honestos a quem recorro em decisões relevantes?',
      'Qual decisão atual precisa de mais calma, oração e clareza?',
    ],
    consolidationPrompt: 'Anote o próximo passo prudente em uma decisão importante que você enfrenta.',
    prayerFocus: 'Peça a Deus sabedoria do alto — pura, pacífica e cheia de bons frutos — para suas escolhas.',
  },

  // ======================== 3. LIDERANÇA CRISTÃ (8) ========================
  {
    id: 'fc-lideranca-servidora',
    categoryId: 'lideranca_crista',
    title: 'Liderança servidora',
    shortSummary: 'Exercer autoridade para servir, capacitar e cuidar, segundo o modelo de Jesus.',
    estimatedMin: 6,
    definition:
      'Liderança servidora é o exercício de influência e responsabilidade voltado ao bem e ao crescimento das pessoas conduzidas, rejeitando autoritarismo e busca por status.',
    whyItMatters:
      'Jesus inverteu o modelo de poder humano: no Reino de Deus, liderar significa abaixar-se para servir com amor e firmeza.',
    dailyApplication:
      'Remover obstáculos da equipe, reconhecer esforços, ouvir quem está na base e liderar pelo exemplo antes de cobrar.',
    anchorTextNote:
      'Texto bíblico base: Quando os discípulos disputavam posições de destaque, Jesus apresentou a si mesmo como o Filho do Homem que veio para servir.',
    refs: [
      [
        'Marcos 10:42-45',
        'Jesus contrasta os governantes que dominam sobre os povos com a liderança cristã, ancorada em seu próprio exemplo de serviço e entrega.',
        'Define o critério inegociável de toda liderança bíblica: serviço e sacrifício pelo bem do outro.',
      ],
      [
        '1 Pedro 5:2-3',
        'Pedro orienta presbíteros a pastorearem voluntariamente, não como dominadores do rebanho, mas tornando-se modelos para ele.',
        'Destaca a força do exemplo pessoal acima da coerção.',
      ],
    ],
    guardrail:
      'Liderança servidora não é frouxidão nem ausência de direção; ela combina cuidado humilde com clareza de propósito e responsabilidade.',
    scenarios: [
      [
        'Uma tarefa pouco glamorosa precisa ser feita antes de uma reunião ou culto.',
        'Participar junto com a equipe em vez de apenas ordenar à distância.',
      ],
      [
        'Um membro da equipe enfrenta dificuldade técnica ou pessoal.',
        'Perguntar primeiro "como posso ajudar você a vencer esse obstáculo?" antes de apenas cobrar metas.',
      ],
    ],
    warningSigns: [
      'Usar o cargo ou título para encerrar conversas legítimas.',
      'Reivindicar méritos nos acertos e culpar a equipe nos erros.',
    ],
    challengeTitle: 'Pergunta servidora do líder',
    challengeInstruction:
      'Em sua família, ministério ou trabalho, pergunte hoje a alguém sob sua influência: "Qual obstáculo posso ajudar a remover para você esta semana?"',
    challengeDuration: 'Hoje',
    observableStep: 'Apoio prático oferecido e executado.',
    questions: [
      'As pessoas que caminharam comigo cresceram mais autônomas ou mais dependentes do meu controle?',
      'Tenho dado exemplo naquilo que peço aos outros?',
      'Onde posso servir discretamente em meu espaço de liderança hoje?',
    ],
    consolidationPrompt: 'Escreva uma atitude de liderança servidora que você aplicará nesta semana.',
    prayerFocus: 'Peça a Cristo um coração de servo fiel, livre de vaidade e cheio de cuidado pelas pessoas.',
  },
  {
    id: 'fc-comunicacao',
    categoryId: 'lideranca_crista',
    title: 'Comunicação',
    shortSummary: 'Falar com clareza, verdade e graça para edificar e alinhar pessoas.',
    estimatedMin: 5,
    definition:
      'Comunicação cristã eficaz une clareza de mensagem, honestidade de intenção e tempero de graça, visando compreensão mútua e edificação.',
    whyItMatters:
      'Grande parte dos conflitos em equipes, igrejas e famílias nasce de expectativas mal comunicadas ou de palavras ditas sem cuidado.',
    dailyApplication:
      'Confirmar se a outra pessoa compreendeu, evitar indiretas e escolher palavras que construam soluções.',
    anchorTextNote:
      'Texto bíblico base: Paulo recomenda que a palavra do cristão seja sempre agradável e temperada com sal, sabendo responder adequadamente a cada pessoa.',
    refs: [
      [
        'Colossenses 4:6',
        'Orientando sobre o testemunho diário, Paulo pede fala cheia de graça e temperada com sal — isto é, saudável, clara e sábia para cada interlocutor.',
        'Ensina que o "como" falamos importa tanto quanto o "o quê" falamos.',
      ],
      [
        'Efésios 4:29',
        'Proíbe palavras torpes ou destrutivas e ordena palavras boas para edificação, conforme a necessidade, transmitindo graça aos ouvintes.',
        'Fornece um filtro prático: é verdadeiro, necessário e edificante?',
      ],
    ],
    guardrail:
      'Comunicação graciosa não oculta informações difíceis; ela diz o que precisa ser dito com respeito e no momento oportuno.',
    scenarios: [
      [
        'Uma tarefa foi delegada de forma vaga e saiu diferente do esperado.',
        'Assumir a responsabilidade de alinhar expectativas por escrito com clareza, sem repreensão injusta.',
      ],
      [
        'Surge insatisfação com um colega.',
        'Conversar diretamente com a pessoa de modo respeitoso em vez de usar indiretas em grupo.',
      ],
    ],
    warningSigns: [
      'Presumir que "todo mundo já devia saber" sem ter comunicado claramente.',
      'Usar sarcasmo para disfarçar cobranças.',
    ],
    challengeTitle: 'Alinhamento claro sem indiretas',
    challengeInstruction:
      'Revise uma comunicação importante de hoje garantindo três elementos: objetivo claro, respeito no tom e espaço para perguntas.',
    challengeDuration: 'Hoje · 10 min',
    observableStep: 'Mensagem enviada ou conversa feita com clareza verificada.',
    questions: [
      'Minhas palavras recentes trouxeram clareza ou confusão para quem me ouviu?',
      'Costumo falar diretamente com quem preciso ou desabafar com terceiros?',
      'Como posso temperar melhor minha firmeza com graça?',
    ],
    consolidationPrompt: 'Anote uma conversa que precisa de mais clareza e gentileza esta semana.',
    prayerFocus: 'Peça a Deus sabedoria para que sua boca seja fonte de verdade, clareza e edificação.',
  },
  {
    id: 'fc-influencia-positiva',
    categoryId: 'lideranca_crista',
    title: 'Influência positiva',
    shortSummary: 'Ser sal e luz por meio de caráter consistente, encorajamento e exemplo.',
    estimatedMin: 5,
    definition:
      'Influência positiva é o impacto transformador que uma vida coerente com Cristo exerce sobre o ambiente, elevando o padrão ético e relacional ao redor.',
    whyItMatters:
      'Mesmo sem cargo formal, todo cristão influencia pessoas ao redor — pelo tom das conversas, pela integridade e pela esperança que transmite.',
    dailyApplication:
      'Recusar rodinhas de murmuração, encorajar quem está desanimado e manter postura íntegra em ambientes céticos.',
    anchorTextNote:
      'Texto bíblico base: No Sermão do Monte, Jesus declara que seus discípulos são sal da terra e luz do mundo para que boas obras glorifiquem ao Pai.',
    refs: [
      [
        'Mateus 5:13-16',
        'Jesus usa duas imagens cotidianas — sal que preserva e dá sabor, luz que dissipa trevas — apontando que o objetivo final não é aplauso próprio, mas glória a Deus.',
        'Mostra que influência bíblica nasce de presença fiel e caráter visível.',
      ],
      [
        '1 Timóteo 4:12',
        'Paulo instrui Timóteo a tornar-se exemplo para os fiéis na palavra, na conduta, no amor, na fé e na pureza.',
        'Ensina que autoridade moral se conquista pela consistência diária, independente da idade.',
      ],
    ],
    guardrail:
      'Influência cristã não é manipulação nem busca por popularidade; às vezes ser luz exige manter postura fiel mesmo sendo minoria.',
    scenarios: [
      [
        'Um grupo de colegas começa a ridicularizar alguém ausente.',
        'Mudar o rumo da conversa destacando uma qualidade real da pessoa ou encerrando a crítica com serenidade.',
      ],
      [
        'O clima do ambiente está pesado por notícias negativas.',
        'Trazer serenidade, foco em soluções e uma palavra sincera de encorajamento.',
      ],
    ],
    warningSigns: [
      'Moldar-se ao ambiente para evitar qualquer desconforto.',
      'Achar que influenciar exige impor opiniões de modo agressivo.',
    ],
    challengeTitle: 'Mudar o clima de um ambiente',
    challengeInstruction:
      'Escolha hoje um ambiente (casa, trabalho ou igreja) e introduza intencionalmente encorajamento genuíno em vez de reclamação.',
    challengeDuration: 'Hoje',
    observableStep: 'Intervenção positiva e respeitosa realizada.',
    questions: [
      'Os ambientes onde circulo ficam melhores ou mais tensos com minha presença?',
      'Em qual área de 1 Timóteo 4:12 meu exemplo precisa ser fortalecido?',
      'Quem hoje pode ser encorajado por uma palavra minha?',
    ],
    consolidationPrompt: 'Registre uma forma concreta de ser sal e luz no seu ambiente principal.',
    prayerFocus: 'Peça a Deus graça para refletir o caráter de Cristo com naturalidade onde Ele o plantou.',
  },
  {
    id: 'fc-visao-proposito',
    categoryId: 'lideranca_crista',
    title: 'Visão e propósito',
    shortSummary: 'Caminhar com direção clara orientada pela vontade de Deus e serviço ao próximo.',
    estimatedMin: 6,
    definition:
      'Visão e propósito na liderança cristã significam discernir o "porquê" bíblico daquilo que fazemos, alinhando projetos e esforços ao Reino de Deus e não a ambições egoístas.',
    whyItMatters:
      'Sem propósito claro, a equipe se desgasta em atividades repetitivas e perde motivação nos momentos de dificuldade.',
    dailyApplication:
      'Lembrar regularmente a missão de cada projeto, priorizar ações alinhadas ao propósito e dizer não a desvios sedutores.',
    anchorTextNote:
      'Texto bíblico base: Neemias ora, diagnostica a realidade de Jerusalém e compartilha uma visão clara que mobiliza o povo à reconstrução.',
    refs: [
      [
        'Neemias 2:17-18',
        'Após orar e inspecionar os muros em silêncio, Neemias apresenta o problema real, o objetivo comum e o testemunho da boa mão de Deus, unindo o povo na obra.',
        'Ilustra como visão bíblica combina oração, leitura realista do cenário e mobilização colaborativa.',
      ],
      [
        'Provérbios 29:18',
        'No contexto hebraico, onde não há revelação/direção divina o povo se descontrola, mas feliz é o que guarda a lei.',
        'Conecta direção verdadeira à fidelidade à Palavra de Deus, não a meros slogans motivacionais.',
      ],
    ],
    guardrail:
      'Visão pessoal nunca pode se colocar acima das Escrituras nem sacrificar pessoas como meros instrumentos de um projeto.',
    scenarios: [
      [
        'Um ministério ou equipe está realizando muitas atividades, mas ninguém lembra o objetivo principal.',
        'Reunir o grupo, retomar a missão central em uma frase e eliminar o que não contribui para ela.',
      ],
      [
        'Dúvida sobre qual projeto priorizar neste semestre.',
        'Avaliar qual iniciativa gera maior serviço duradouro ao próximo e alinhamento com seus dons.',
      ],
    ],
    warningSigns: [
      'Confundir agenda lotada com avanço em propósito.',
      'Impor metas sem explicar o sentido por trás delas.',
    ],
    challengeTitle: 'Frase de propósito da estação atual',
    challengeInstruction:
      'Escreva em até duas frases qual é o propósito central que Deus confiou a você nesta fase da vida (família, trabalho e serviço) e verifique se sua agenda reflete isso.',
    challengeDuration: 'Hoje · 15 min',
    observableStep: 'Propósito escrito e comparado com a rotina atual.',
    questions: [
      'O que estou construindo hoje tem valor duradouro ou apenas urgência passageira?',
      'As pessoas que caminham comigo compreendem claramente o propósito do que fazemos?',
      'Qual distração tem desviado meu foco daquilo que Deus me confiou?',
    ],
    consolidationPrompt: 'Resuma em uma frase o propósito que guiará suas prioridades este mês.',
    prayerFocus: 'Peça a Deus direção clara para alinhar seus planos à vontade soberana dele.',
  },
  {
    id: 'fc-trabalho-equipe',
    categoryId: 'lideranca_crista',
    title: 'Trabalho em equipe',
    shortSummary: 'Cooperação humilde valorizando dons complementares como um só corpo.',
    estimatedMin: 5,
    definition:
      'Trabalho em equipe à luz da Bíblia é reconhecer que ninguém possui todos os dons; precisamos uns dos outros em mutualidade, respeito e unidade de propósito.',
    whyItMatters:
      'O individualismo sobrecarrega alguns e desperdiça o potencial de muitos. A cooperação multiplica o alcance e reflete a unidade do corpo de Cristo.',
    dailyApplication:
      'Ouvir contribuições diferentes, celebrar conquistas coletivas e cobrir lacunas sem competição interna.',
    anchorTextNote:
      'Texto bíblico base: Paulo usa a anatomia do corpo humano em 1 Coríntios 12 para mostrar que diversidade de funções fortalece — e não divide — a comunidade.',
    refs: [
      [
        '1 Coríntios 12:14-21',
        'Paulo corrige tanto o complexo de inferioridade ("não sou mão") quanto a arrogância ("não preciso de ti"), afirmando que Deus dispôs cada membro no corpo como quis.',
        'Fundamenta a interdependência saudável e o respeito a funções menos visíveis.',
      ],
      [
        'Eclesiastes 4:9-10',
        'O Pregador destaca o valor prático da parceria: melhor são dois do que um, porque um levanta o outro quando cai.',
        'Mostra o amparo mútuo como benefício concreto da caminhada em equipe.',
      ],
    ],
    guardrail:
      'Unidade de equipe não significa uniformidade de opinião; divergências respeitosas enriquecem a decisão quando há respeito mútuo.',
    scenarios: [
      [
        'Um colega tem um estilo muito diferente do seu (mais detalhista ou mais rápido).',
        'Enxergar a diferença como complemento necessário em vez de defeito pessoal.',
      ],
      [
        'Você prefere fazer tudo sozinho para "ir mais rápido".',
        'Convidar alguém para construir junto, investindo tempo no desenvolvimento coletivo.',
      ],
    ],
    warningSigns: [
      'Centralizar informações importantes sem compartilhar com o grupo.',
      'Desvalorizar contribuições de quem atua nos bastidores.',
    ],
    challengeTitle: 'Valorizar um dom complementar',
    challengeInstruction:
      'Procure hoje alguém que tenha uma habilidade diferente da sua e agradeça especificamente por como o trabalho dessa pessoa ajuda o todo.',
    challengeDuration: 'Hoje',
    observableStep: 'Reconhecimento específico expresso a um parceiro de equipe.',
    questions: [
      'Tenho facilidade para construir em equipe ou tendo a centralizar tudo?',
      'Como reajo quando uma boa ideia vem de outra pessoa?',
      'Quem no meu grupo precisa de apoio ou reconhecimento hoje?',
    ],
    consolidationPrompt: 'Registre uma atitude prática para fortalecer a cooperação em sua equipe.',
    prayerFocus: 'Agradeça a Deus pelas pessoas com dons diferentes dos seus e peça espírito de unidade.',
  },
  {
    id: 'fc-delegacao',
    categoryId: 'lideranca_crista',
    title: 'Delegação',
    shortSummary: 'Compartilhar responsabilidades com clareza e confiança para formar outras pessoas.',
    estimatedMin: 6,
    definition:
      'Delegação sábia não é abandonar tarefas nem sobrecarregar terceiros; é confiar responsabilidades acompanhadas de orientação, autonomia proporcional e apoio.',
    whyItMatters:
      'Centralizar tudo leva ao esgotamento do líder e impede que novos líderes e servos sejam desenvolvidos.',
    dailyApplication:
      'Definir claramente o resultado esperado, explicar o porquê, dar espaço para execução e acompanhar com encorajamento.',
    anchorTextNote:
      'Texto bíblico base: Jetro aconselha Moisés a não carregar sozinho todo o peso de julgar o povo, estabelecendo líderes capazes e íntegros em diferentes níveis.',
    refs: [
      [
        'Êxodo 18:17-22',
        'Ao ver Moisés exaurindo a si mesmo e ao povo, Jetro alerta: "Não é bom o que fazes", orientando-o a escolher pessoas tementes a Deus e dividir a carga.',
        'Mostra que delegar é ato de sabedoria espiritual que protege a saúde do líder e do povo.',
      ],
      [
        '2 Timóteo 2:2',
        'Paulo instrui Timóteo a transmitir o que aprendeu a pessoas fiéis, idôneas para ensinarem também a outros.',
        'Apresenta a multiplicação de responsabilidade como parte essencial do discipulado.',
      ],
    ],
    guardrail:
      'Delegar exige acompanhamento saudável; entregar uma tarefa sem instrução nem suporte gera frustração, não desenvolvimento.',
    scenarios: [
      [
        'Você acumula cinco funções em um projeto ou ministério e sente cansaço constante.',
        'Escolher uma tarefa bem definida, treinar alguém disposto e acompanhar os primeiros passos.',
      ],
      [
        'Alguém executa a tarefa delegada de um jeito diferente do seu, mas alcança o objetivo.',
        'Celebrar o resultado em vez de refazer do seu modo por perfeccionismo.',
      ],
    ],
    warningSigns: [
      'Pensar "se quiser bem feito, faça você mesmo".',
      'Delegar a tarefa mas continuar microgerenciando cada detalhe.',
    ],
    challengeTitle: 'Compartilhar uma responsabilidade com preparo',
    challengeInstruction:
      'Identifique uma tarefa que você pode ensinar a outra pessoa nesta semana, explicando claramente objetivo, prazo e apoio disponível.',
    challengeDuration: 'Esta semana',
    observableStep: 'Uma responsabilidade compartilhada com clareza e acompanhamento.',
    questions: [
      'O que me impede de delegar mais: medo de erro, perfeccionismo ou falta de preparo?',
      'Quem ao meu redor está pronto para crescer se receber uma oportunidade acompanhada?',
      'Qual tarefa hoje está me sobrecarregando desnecessariamente?',
    ],
    consolidationPrompt: 'Anote uma tarefa que você vai ensinar e confiar a outra pessoa.',
    prayerFocus: 'Peça a Deus humildade para dividir cargas e sabedoria para formar novos cooperadores.',
  },
  {
    id: 'fc-resolucao-conflitos',
    categoryId: 'lideranca_crista',
    title: 'Resolução de conflitos',
    shortSummary: 'Conduzir divergências com justiça, diálogo direto e foco em reconciliação.',
    estimatedMin: 6,
    definition:
      'Resolver conflitos biblicamente significa encarar desacordos com serenidade e coragem — sem fugir por omissão nem atacar pessoas — buscando verdade, justiça e restauração.',
    whyItMatters:
      'Conflitos mal tratados viram ressentimentos crônicos e divisões; bem conduzidos, aprofundam confiança e maturidade.',
    dailyApplication:
      'Conversar primeiro em particular, ouvir os dois lados sem pré-julgamento e focar no problema em vez de atacar o caráter.',
    anchorTextNote:
      'Texto bíblico base: Jesus estabelece em Mateus 18 um caminho progressivo e respeitoso para tratar ofensas: diálogo direto primeiro, buscando ganhar o irmão.',
    refs: [
      [
        'Mateus 18:15-16',
        'Jesus ensina a procurar primeiro a pessoa a sós antes de envolver terceiros, deixando claro que o propósito final é reconciliar ("ganhaste o teu irmão").',
        'Combate diretamente a fofoca e a exposição pública desnecessária.',
      ],
      [
        'Provérbios 18:17',
        'O primeiro a expor sua causa parece justo até que o outro venha e o examine.',
        'Lembra líderes e mediadores de nunca fecharem julgamento ouvindo apenas um lado.',
      ],
    ],
    guardrail:
      'Em situações graves que envolvam abuso ou risco à segurança, o diálogo isolado não se aplica; é dever buscar proteção, autoridades competentes e liderança responsável.',
    scenarios: [
      [
        'Dois membros de um grupo se desentendem e um deles vem desabafar com você sobre o outro.',
        'Ouvir com equilíbrio, evitar alimentar partidarismo e encorajar o diálogo direto e respeitoso.',
      ],
      [
        'Você percebe tensão não dita entre você e um colega.',
        'Convidar para uma conversa calma em particular começando por ouvir a perspectiva do outro.',
      ],
    ],
    warningSigns: [
      'Fingir que o conflito não existe enquanto o ressentimento cresce.',
      'Tomar partido imediatamente após ouvir apenas uma versão.',
    ],
    challengeTitle: 'Passo pacificador em um atrito',
    challengeInstruction:
      'Se houver um mal-entendido pendente, dê um passo respeitoso para esclarecer diretamente com a pessoa, focando em ouvir e restaurar.',
    challengeDuration: 'Esta semana',
    observableStep: 'Diálogo direto e construtivo iniciado ou preparado.',
    questions: [
      'Diante de conflitos, minha tendência é atacar ou fugir do diálogo?',
      'Costumo ouvir os dois lados antes de formar opinião?',
      'Como posso buscar reconciliação preservando verdade e respeito?',
    ],
    consolidationPrompt: 'Escreva o princípio bíblico que você aplicará no próximo desacordo.',
    prayerFocus: 'Peça a Deus coragem, mansidão e imparcialidade para agir como pacificador.',
  },
  {
    id: 'fc-responsabilidade-lideranca',
    categoryId: 'lideranca_crista',
    title: 'Responsabilidade na liderança',
    shortSummary: 'Prestar contas a Deus e às pessoas pela coerência, cuidado e proteção confiados.',
    estimatedMin: 6,
    definition:
      'Responsabilidade na liderança é compreender que toda influência envolve prestação de contas mais rigorosa diante de Deus, exigindo transparência, proteção aos vulneráveis e cuidado com o próprio caráter.',
    whyItMatters:
      'Falhas de caráter na liderança ferem muitas pessoas; fidelidade responsável edifica e traz segurança à comunidade.',
    dailyApplication:
      'Manter prestação de contas transparente, cuidar da própria saúde espiritual e proteger a integridade dos espaços onde lidera.',
    anchorTextNote:
      'Texto bíblico base: Tiago e Hebreus lembram que mestres e líderes prestam contas a Deus pelo cuidado das almas que lhes foram confiadas.',
    refs: [
      [
        'Tiago 3:1',
        'Tiago adverte que nem muitos se façam mestres, sabendo que receberão juízo mais severo — chamando líderes à sobriedade no ensino e no exemplo.',
        'Reforça que influência espiritual exige reverência, estudo sério e coerência pessoal.',
      ],
      [
        'Hebreus 13:17',
        'O autor descreve líderes fiéis como aqueles que velam pelas almas "como quem há de prestar contas", trabalhando para o bem do povo.',
        'Define a liderança como mordomia responsável diante de Deus, nunca como privilégio sem limites.',
      ],
    ],
    guardrail:
      'Liderança saudável nunca se isola de correção; todo líder precisa também ser discipulado e prestar contas a outros irmãos maduros.',
    scenarios: [
      [
        'Uma decisão da liderança causa impacto negativo inesperado no grupo.',
        'Comunicar transparentemente o ajuste necessário sem esconder erros para preservar imagem.',
      ],
      [
        'Sinais de exaustão espiritual aparecem em meio a muitas demandas.',
        'Pedir ajuda e ajustar a carga antes que o cansaço comprometa caráter ou família.',
      ],
    ],
    warningSigns: [
      'Cercar-se apenas de pessoas que nunca o questionam.',
      'Negligenciar a vida devocional pessoal enquanto serve publicamente.',
    ],
    challengeTitle: 'Prestação de contas voluntária',
    challengeInstruction:
      'Converse com um mentor, pastor ou irmão maduro de confiança sobre uma área de liderança ou responsabilidade onde você deseja permanecer firme e transparente.',
    challengeDuration: 'Esta semana',
    observableStep: 'Conversa de prestação de contas agendada ou realizada.',
    questions: [
      'A quem eu presto contas hoje sobre meu caráter, decisões e ritmo de serviço?',
      'Tenho cuidado primeiro da minha comunhão com Deus antes de liderar outros?',
      'Como posso tornar minhas decisões mais transparentes e responsáveis?',
    ],
    consolidationPrompt: 'Anote um compromisso concreto de transparência em sua área de influência.',
    prayerFocus: 'Peça ao Senhor temor santo e fidelidade para prestar contas com alegria diante dele.',
  },
];

export const FORMATION_TOPICS_PART_A: FormationTopic[] = SEEDS_PART_A.map(buildFormationTopic);
