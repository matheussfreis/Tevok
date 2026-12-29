/**
 * Tevok Spiritual Gifts — Progressive Biblical Journey (v0.5.3)
 *
 * Strictly educational and biblically grounded (no automated gift diagnosis):
 * 1. Propósito bíblico dos dons espirituais (serviço e edificação, nunca status)
 * 2. As 4 passagens bíblicas centrais (1 Co 12–14, Rm 12:3–8, Ef 4:1–16, 1 Pe 4:7–11)
 * 3. Distinção clara em 5 colunas: Dons Espirituais vs Fruto do Espírito vs Virtudes Cristãs vs Habilidades Naturais vs Interesses Pessoais
 * 4. Edificação da igreja, supremacia do amor e ordem no culto (1 Co 13–14)
 * 5. Discernimento, responsabilidade e prestação de contas na comunidade
 * 6. Perspectivas teológicas com equilíbrio e identidade Batista Pentecostal
 */

export interface FiveWayDistinctionItem {
  id: 'dons' | 'fruto' | 'virtudes' | 'habilidades' | 'interesses';
  title: string;
  biblicalAnchor: string;
  whatItIs: string;
  whoHasIt: string;
  commonConfusion: string;
}

export const FIVE_WAY_GIFTS_DISTINCTION: FiveWayDistinctionItem[] = [
  {
    id: 'dons',
    title: 'Dons Espirituais',
    biblicalAnchor: '1 Coríntios 12:4–11; 1 Pedro 4:10',
    whatItIs:
      'Capacitações graciosas concedidas soberanamente pelo Espírito Santo aos crentes para servir, fortalecer e edificar o Corpo de Cristo.',
    whoHasIt: 'Distribuídos de forma diversa pelo Espírito — ninguém possui todos os dons sozinho (1 Co 12:29–30).',
    commonConfusion: 'Confundir manifestação de um dom com nível de santidade ou superioridade espiritual.',
  },
  {
    id: 'fruto',
    title: 'Fruto do Espírito',
    biblicalAnchor: 'Gálatas 5:22–23',
    whatItIs:
      'O caráter transformado de Cristo formado progressivamente em todo discípulo: amor, alegria, paz, longanimidade, benignidade, bondade, fidelidade, mansidão e domínio próprio.',
    whoHasIt: 'Esperado de todos os cristãos sem exceção — é singular (“o fruto”), cultivado na comunhão diária com Deus.',
    commonConfusion: 'Tratar amor, mansidão ou paciência como “dons opcionais” que só alguns precisam desenvolver.',
  },
  {
    id: 'virtudes',
    title: 'Virtudes e Deveres Cristãos',
    biblicalAnchor: '2 Pedro 1:5–8; Miqueias 6:8',
    whatItIs:
      'Comportamentos éticos e mandamentos dirigidos a toda a igreja: honestidade, hospitalidade, generosidade, oração, evangelização e cuidado com o próximo.',
    whoHasIt: 'Responsabilidade comum de todo seguidor de Jesus, independentemente do dom específico recebido.',
    commonConfusion: 'Usar a falta de um dom específico como desculpa para não evangelizar, ofertar ou servir.',
  },
  {
    id: 'habilidades',
    title: 'Habilidades Naturais e Talentos',
    biblicalAnchor: 'Êxodo 31:1–6; Mateus 25:14–30',
    whatItIs:
      'Aptidões humanas desenvolvidas por temperamento, estudo, treino e experiência (música, tecnologia, organização, idiomas, artesanato, ensino técnico).',
    whoHasIt: 'Presentes em pessoas crentes e não crentes como expressão da graça comum de Deus, podendo ser consagradas ao serviço cristão.',
    commonConfusion: 'Presumir que todo talento artístico ou profissional é automaticamente um dom carismático — ou desprezar talentos naturais no serviço.',
  },
  {
    id: 'interesses',
    title: 'Interesses e Afinidades Pessoais',
    biblicalAnchor: '1 Timóteo 3:1; Romanos 12:1–2',
    whatItIs:
      'Inclinacões do coração, simpatias por áreas específicas (crianças, jovens, música, assistência social, mídia) e desejos legítimos de contribuir.',
    whoHasIt: 'Variam conforme história de vida e estação pessoal; são bons pontos de partida para servir, mas precisam ser testados na prática e na comunidade.',
    commonConfusion: 'Achar que um questionário de afinidade ou preferência pessoal funciona como “diagnóstico espiritual definitivo”.',
  },
];

export interface GiftsJourneyStage {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  durationMin: number;
  passages: string[];
  explanation: string;
  biblicalExamples: string[];
  keyTakeaways: string[];
  reflectivePrompt: string;
  includesDistinctionTable?: boolean;
  verification: {
    prompt: string;
    options: [string, string, string];
    correctIndex: 0 | 1 | 2;
    feedback: string;
  };
}

export const GIFTS_JOURNEY_STAGES: GiftsJourneyStage[] = [
  {
    id: 'gifts-01-proposito',
    stageNumber: 1,
    title: 'Propósito bíblico dos dons espirituais',
    subtitle: 'Graça recebida para servir — nunca medalha pessoal',
    durationMin: 6,
    passages: ['1 Coríntios 12:7', '1 Pedro 4:10–11', 'Efésios 4:12'],
    explanation:
      'A palavra grega charismata vem de charis (“graça”). Dons espirituais não são prêmios conquistados por mérito nem símbolos de status espiritual; são manifestações da graça de Deus concedidas “visando a um fim proveitoso” (1 Co 12:7) — o bem comum e a edificação da igreja. O mesmo Espírito distribui dons diferentes para que os membros precisem uns dos outros, derrotando tanto o orgulho (“não preciso de você”) quanto o complexo de inferioridade (“não faço parte do corpo”).',
    biblicalExamples: [
      'A igreja de Corinto era rica em dons (1 Co 1:7), mas espiritualmente imatura por transformar dons em disputa de prestígio.',
      'Bezalel e Aoliabe (Êx 31:1–6) foram cheios do Espírito para servir toda a congregação na construção do tabernáculo, não para autoglorificação.',
    ],
    keyTakeaways: [
      'Dom espiritual é graça soberana do Espírito Santo, não mérito humano.',
      'A finalidade principal de todo dom é edificar a igreja e glorificar a Deus por meio de Jesus Cristo.',
      'A diversidade de dons existe para gerar interdependência amorosa, nunca competição.',
    ],
    reflectivePrompt:
      'Em qual área prática da sua comunidade local você pode servir esta semana buscando genuinamente o bem de outra pessoa, sem esperar reconhecimento?',
    verification: {
      prompt: 'Segundo 1 Coríntios 12:7 e 1 Pedro 4:10, qual é o propósito central dos dons espirituais?',
      options: [
        'Servir uns aos outros como bons despenseiros da graça, visando o bem comum e a edificação da igreja.',
        'Comprovar publicamente quais cristãos atingiram um nível superior de santidade.',
        'Substituir a necessidade de comunhão e dependência entre os membros do corpo.',
      ],
      correctIndex: 0,
      feedback:
        'Exato! Na Escritura, os dons são sempre orientados para o serviço mútuo, a edificação da igreja e a glória de Deus.',
    },
  },
  {
    id: 'gifts-02-quatro-passagens',
    stageNumber: 2,
    title: 'As quatro passagens-chave do Novo Testamento',
    subtitle: 'Lendo 1 Co 12–14, Rm 12, Ef 4 e 1 Pe 4 em conjunto',
    durationMin: 7,
    passages: ['1 Coríntios 12:4–31', 'Romanos 12:3–8', 'Efésios 4:7–16', '1 Pedro 4:7–11'],
    explanation:
      'Nenhuma lista isolada do Novo Testamento pretende ser um catálogo rígido ou exaustivo. Cada carta aborda os dons a partir de uma necessidade pastoral concreta: Romanos 12 destaca o serviço humilde e prático no corpo (profecia, ministério, ensino, exortação, contribuição, liderança, misericórdia); 1 Coríntios 12–14 enfatiza a unidade na diversidade e a ordem nas manifestações do Espírito; Efésios 4 apresenta os dons ministeriais que Cristo deu à igreja para equipar os santos (apóstolos, profetas, evangelistas, pastores e mestres); e 1 Pedro 4 resume tudo em dois grandes eixos: falar a Palavra de Deus e servir com a força que Deus supre.',
    biblicalExamples: [
      'Romanos 12:3 abre a lista pedindo sobriedade no pensar acerca de si mesmo — humildade precede o exercício de qualquer dom.',
      '1 Pedro 4:11 simplifica os dons em palavra e serviço, mostrando que o alvo final é que “em tudo Deus seja glorificado por meio de Jesus Cristo”.',
    ],
    keyTakeaways: [
      'As listas bíblicas são complementares e ilustrativas, não compartimentos fechados.',
      'Efésios 4 mostra que a liderança ministerial existe para equipar todos os santos para o serviço.',
      'Romanos 12 e 1 Pedro 4 lembram que servir com misericórdia e contribuir com generosidade são tão espirituais quanto falar em público.',
    ],
    reflectivePrompt:
      'Ao ler as quatro passagens juntas, qual eixo do serviço cristão — palavra ou serviço prático — mais tem chamado sua atenção em oração?',
    verification: {
      prompt: 'Como 1 Pedro 4:10–11 organiza de forma sintética o exercício dos dons na igreja?',
      options: [
        'Em dois grandes eixos complementares: falar de acordo com a Palavra de Deus e servir com a força que Deus supre.',
        'Em uma hierarquia rígida onde apenas dons de palco têm valor espiritual.',
        'Em um teste de personalidade individual desconectado da comunidade local.',
      ],
      correctIndex: 0,
      feedback:
        'Correto! Pedro resume os dons em palavra e serviço, ambos exercidos em dependência de Deus para Sua glória.',
    },
  },
  {
    id: 'gifts-03-cinco-distincoes',
    stageNumber: 3,
    title: 'Dons, Fruto, Virtudes, Habilidades e Interesses',
    subtitle: 'Clareza conceitual para evitar confusões comuns',
    durationMin: 8,
    passages: ['Gálatas 5:22–23', '1 Coríntios 12:4–11', '2 Pedro 1:5–8', 'Êxodo 31:1–6'],
    explanation:
      'Grande parte das confusões práticas nas igrejas nasce quando cinco realidades distintas são misturadas. Dons espirituais são capacitações específicas do Espírito para edificação; o Fruto do Espírito é o caráter cristão esperado de todos; virtudes cristãs são mandamentos comuns; habilidades naturais são talentos humanos que podem ser consagrados a Deus; e interesses pessoais são inclinações legítimas que ajudam a iniciar o serviço, mas não substituem o discernimento bíblico e comunitário.',
    biblicalExamples: [
      'Em Gálatas 5:22, Paulo usa o singular “fruto” (caráter integral), enquanto em 1 Coríntios 12 usa o plural “dons” (capacitações diversas).',
      'Um cristão pode ter habilidade natural de liderança ou música, mas ainda precisar crescer em mansidão (fruto) e aprender a servir com humildade.',
    ],
    keyTakeaways: [
      'Caráter (Fruto do Espírito) nunca pode ser substituído por carisma (Dons Espirituais).',
      'Talentos naturais consagrados a Deus são valiosos, mas diferem das manifestações carismáticas.',
      'Questionários de afinidade revelam interesses, jamais emitem diagnóstico espiritual definitivo.',
    ],
    reflectivePrompt:
      'Qual dessas cinco dimensões você mais precisa cultivar hoje para servir a Deus com equilíbrio e maturidade?',
    includesDistinctionTable: true,
    verification: {
      prompt: 'Qual afirmação distingue corretamente Dons Espirituais, Fruto do Espírito e Habilidades Naturais?',
      options: [
        'Dons são capacitações diversas do Espírito para edificar; o Fruto é o caráter esperado de todo cristão; habilidades naturais são talentos humanos que podem ser consagrados ao serviço.',
        'Fruto do Espírito e Dons Espirituais são exatamente a mesma coisa, distribuídos apenas a alguns crentes.',
        'Interesses pessoais em um formulário confirmam automaticamente quais dons espirituais uma pessoa recebeu.',
      ],
      correctIndex: 0,
      feedback:
        'Excelente! Essa distinção protege a igreja contra imaturidade de caráter e contra falsos diagnósticos automáticos.',
    },
  },
  {
    id: 'gifts-04-edificacao-amor-ordem',
    stageNumber: 4,
    title: 'Edificação, supremacia do amor e ordem no culto',
    subtitle: 'Por que 1 Coríntios 13 está no coração de 1 Coríntios 12–14',
    durationMin: 6,
    passages: ['1 Coríntios 13:1–13', '1 Coríntios 14:1–5', '1 Coríntios 14:26–40'],
    explanation:
      'O célebre capítulo sobre o amor (1 Coríntios 13) não é um texto solto para casamentos — ele foi escrito exatamente no centro da discussão sobre dons espirituais. Paulo declara que falar línguas, profetizar, ter ciência ou fé extraordinária sem amor equivale a “nada”. No capítulo 14, o apóstolo aplica o amor ao culto público: tudo deve ser feito para edificação inteligível, com decência, ordem e autocontrole (“os espíritos dos profetas estão sujeitos aos próprios profetas”).',
    biblicalExamples: [
      'Em 1 Co 14:19, Paulo prefere falar cinco palavras compreensíveis para instruir os outros a dez mil palavras sem interpretação no culto público.',
      'Em 1 Co 14:33, Paulo fundamenta a ordem do culto no próprio caráter de Deus: “porque Deus não é de confusão, e sim de paz”.',
    ],
    keyTakeaways: [
      'O amor é o critério superior que valida e governa o uso de qualquer dom.',
      'O Espírito Santo não produz desordem nem anula o domínio próprio do crente.',
      'No culto coletivo, a clareza que edifica a igreja inteira tem prioridade sobre a experiência meramente individual.',
    ],
    reflectivePrompt:
      'Como o princípio de “fazer tudo para edificação e em amor” (1 Co 14:26) orienta a maneira como você participa da sua comunidade?',
    verification: {
      prompt: 'Por que o capítulo 13 de 1 Coríntios foi posicionado entre os capítulos 12 e 14?',
      options: [
        'Para demonstrar que o amor é o caminho excelente que dá sentido, direção e validade a todos os dons espirituais.',
        'Para proibir o uso de qualquer dom espiritual na igreja local.',
        'Para ensinar que emoção intensa no culto dispensa clareza e ordem.',
      ],
      correctIndex: 0,
      feedback:
        'Exato! Sem amor, dons viram ruído e vaidade; guiados pelo amor, edificam a igreja em paz e ordem.',
    },
  },
  {
    id: 'gifts-05-discernimento-responsabilidade',
    stageNumber: 5,
    title: 'Discernimento, responsabilidade e vida comunitária',
    subtitle: 'Como amadurecer no serviço sem autodiagnóstico apressado',
    durationMin: 6,
    passages: ['1 Tessalonicenses 5:19–22', '1 João 4:1–3', 'Atos 6:1–7', 'Atos 13:1–3'],
    explanation:
      'A Bíblia nunca apresenta um teste automático para descobrir dons em cinco minutos. No Novo Testamento, o reconhecimento de dons acontece no ambiente vivo da igreja local: oração perseverante, fidelidade nas Escrituras, serviço concreto nas necessidades reais, confirmação de irmãos maduros e submissão a liderança responsável. Ao mesmo tempo, o apóstolo orienta o equilíbrio perfeito: “não apagueis o Espírito; não desprezeis as profecias; julgai todas as coisas, retende o que é bom” (1 Ts 5:19–21).',
    biblicalExamples: [
      'Em Atos 6, os sete diáconos foram escolhidos por boa reputação, cheios do Espírito e de sabedoria — o caráter e o reconhecimento comunitário caminharam juntos.',
      'Em Atos 13:1–3, Barnabé e Saulo já serviam fielmente em Antioquia quando a comunidade, em oração e jejum, reconheceu o chamado missionário.',
    ],
    keyTakeaways: [
      'Dons são percebidos servindo na prática, não apenas refletindo isoladamente.',
      'Toda palavra ou manifestação na igreja deve ser examinada com mansidão à luz da Bíblia.',
      'Prestação de contas e conselho de líderes maduros protegem tanto quem serve quanto a igreja.',
    ],
    reflectivePrompt:
      'Com qual líder ou irmão maduro da sua igreja você pode conversar sobre formas práticas de servir e receber feedback honesto?',
    verification: {
      prompt: 'Como o equilíbrio bíblico de 1 Tessalonicenses 5:19–21 orienta a igreja quanto à ação do Espírito?',
      options: [
        'Não apagar o Espírito nem desprezar sua ação, mas examinar todas as coisas pelas Escrituras e reter somente o que é bom.',
        'Aceitar sem exame qualquer afirmação feita em nome de Deus para evitar críticas.',
        'Rejeitar toda expressão espiritual por receio de erros humanos.',
      ],
      correctIndex: 0,
      feedback:
        'Perfeito! O caminho bíblico une abertura reverente à ação do Espírito com discernimento firme nas Escrituras.',
    },
  },
  {
    id: 'gifts-06-perspectivas-identidade',
    stageNumber: 6,
    title: 'Perspectivas teológicas com equilíbrio e respeito',
    subtitle: 'Continuidade dos dons, sobriedade bíblica e identidade Batista Pentecostal',
    durationMin: 7,
    passages: ['Atos 2:16–21', '1 Coríntios 1:7', 'Efésios 4:3–6', '2 Timóteo 3:16–17'],
    explanation:
      'Ao longo da história cristã, irmãos sinceros desenvolveram compreensões diferentes sobre a continuidade dos dons carismáticos: a perspectiva continuísta/pentecostal entende que todos os dons descritos no Novo Testamento permanecem disponíveis pelo Espírito até a volta de Cristo, sempre subordinados à autoridade final das Escrituras; já a perspectiva cessacionista entende que certos dons de sinais tiveram papel específico na fundação apostólica da igreja. A identidade Batista Pentecostal adotada como referência no Tevok abraça com alegria a contemporaneidade dos dons do Espírito, unindo fervor espiritual, autonomia e saúde da igreja local, primazia absoluta da Bíblia (Sola Scriptura) e repúdio a excessos, manipulações ou misticismo sem base bíblica.',
    biblicalExamples: [
      'A igreja de Bereia (At 17:11) recebeu a Palavra com prontidão de coração e examinava diariamente as Escrituras — unindo fervor e rigor bíblico.',
      'Efésios 4:3 chama todos os cristãos a “esforçar-se diligentemente por preservar a unidade do Espírito no vínculo da paz”.',
    ],
    keyTakeaways: [
      'A Bíblia Sagrada permanece a regra final e suficiente de fé e prática acima de qualquer experiência subjetiva.',
      'É possível manter convicção teológica clara (Batista Pentecostal) com respeito fraterno a cristãos de outras tradições ortodoxas.',
      'Fervor espiritual autêntico sempre caminha junto com clareza doutrinária, humildade e amor ao próximo.',
    ],
    reflectivePrompt:
      'Como você pode cultivar simultaneamente sensibilidade à obra do Espírito Santo e compromisso sólido com o estudo diário das Escrituras?',
    verification: {
      prompt: 'Como o Tevok apresenta as perspectivas teológicas sobre os dons espirituais?',
      options: [
        'Com transparência na identidade Batista Pentecostal, unindo abertura à continuidade dos dons, primazia absoluta das Escrituras e respeito a outras visões ortodoxas.',
        'Afirmando que experiências subjetivas têm mais autoridade que o texto bíblico.',
        'Ocultando que existem diferentes compreensões entre cristãos históricos.',
      ],
      correctIndex: 0,
      feedback:
        'Correto! Convicção bíblica clara, sobriedade pastoral e espírito fraterno fortalecem o aprendizado teológico.',
    },
  },
];

export function countCompletedGiftsStages(rewardedActionIds: string[] | undefined): number {
  const set = new Set(rewardedActionIds ?? []);
  return GIFTS_JOURNEY_STAGES.filter((s) => set.has(`study:gifts_stage:${s.id}`)).length;
}
