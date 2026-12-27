import { SPIRIT_FRUIT, SPIRITUAL_GIFTS, type GiftEntry } from './giftsData';

export type GiftCategoryId =
  | 'ministeriais'
  | 'espirituais'
  | 'servico'
  | 'fruto'
  | 'mordomia';

export interface GiftCategoryMeta {
  id: GiftCategoryId;
  title: string;
  shortTitle: string;
  biblicalAnchor: string;
  isSpiritualGiftCategory: boolean;
  doctrinalDistinction: string;
  description: string;
}

export interface StructuredGiftStudyItem {
  id: string;
  categoryId: GiftCategoryId;
  name: string;
  reference: string;
  isSpiritualGift: boolean;
  // 7 mandatory sections
  definitionAndIntro: string;
  biblicalFoundation: string;
  theologicalExplanation: string;
  biblicalExamples: string;
  practicalApplication: string;
  deepening: string;
  reflectionAndConclusion: string;
}

export const GIFT_CATEGORIES_META: GiftCategoryMeta[] = [
  {
    id: 'ministeriais',
    title: 'Dons Ministeriais',
    shortTitle: 'Ministeriais',
    biblicalAnchor: 'Efésios 4:11–13',
    isSpiritualGiftCategory: true,
    doctrinalDistinction:
      'Pessoas capacitadas e concedidas por Cristo à Igreja para equipar os santos para o serviço — nunca para criar castas espirituais acima da comunidade.',
    description:
      'Vocação ministerial de serviço e treinamento do Corpo de Cristo (apóstolo/missionário pioneiro, profeta, evangelista, pastor e mestre).',
  },
  {
    id: 'espirituais',
    title: 'Dons Espirituais e Manifestações',
    shortTitle: 'Espirituais',
    biblicalAnchor: '1 Coríntios 12:4–11; 14:1–40',
    isSpiritualGiftCategory: true,
    doctrinalDistinction:
      'Manifestações soberanas do Espírito Santo concedidas visando o bem comum da Igreja, sempre submetidas às Escrituras, ao amor (1 Co 13) e à ordem no culto.',
    description:
      'Os nove dons de manifestação em 1 Coríntios 12 — estudados com equilíbrio Batista Pentecostal, discernimento bíblico e reverência.',
  },
  {
    id: 'servico',
    title: 'Dons de Serviço e Contribuição',
    shortTitle: 'Serviço',
    biblicalAnchor: 'Romanos 12:6–8; 1 Coríntios 12:28; 1 Pedro 4:9–11',
    isSpiritualGiftCategory: true,
    doctrinalDistinction:
      'Capacitações igualmente espirituais que sustentam a vida diária da Igreja: serviço prático, ensino, encorajamento, generosidade, liderança, misericórdia, hospitalidade, intercessão, administração e socorros.',
    description:
      'A engrenagem amorosa que mantém a comunidade saudável, acolhedora, transparente e ativa na missão.',
  },
  {
    id: 'fruto',
    title: 'Fruto do Espírito e Virtudes Cristãs',
    shortTitle: 'Fruto do Espírito',
    biblicalAnchor: 'Gálatas 5:22–23',
    isSpiritualGiftCategory: false,
    doctrinalDistinction:
      'ATENÇÃO TEOLÓGICA: O Fruto do Espírito NÃO é um dom funcional distribuído a apenas alguns crentes. É o caráter de Cristo produzido pelo Espírito Santo em TODOS os cristãos.',
    description:
      'As nove expressões do único Fruto do Espírito — sem caráter semelhante ao de Cristo, qualquer dom se torna barulho vazio (1 Co 13:1–3).',
  },
  {
    id: 'mordomia',
    title: 'Prosperidade e Mordomia Bíblica',
    shortTitle: 'Mordomia Bíblica',
    biblicalAnchor: 'Salmo 24:1; Provérbios 30:8–9; 2 Coríntios 8–9; 1 Timóteo 6:6–10',
    isSpiritualGiftCategory: false,
    doctrinalDistinction:
      'DISTINÇÃO ESSENCIAL: Prosperidade e mordomia NÃO são dons espirituais nem moeda de troca com Deus. São princípios bíblicos de administração fiel, generosidade, trabalho honesto e contentamento.',
    description:
      'Estudo bíblico equilibrado sobre recursos, trabalho, generosidade voluntária e rejeição a toda teologia da barganha ou enriquecimento garantido.',
  },
];

const GIFT_EXAMPLES_MAP: Record<string, string> = {
  'g-sabedoria': 'Salomão julgando com discernimento (1 Rs 3:16–28); o Concílio de Jerusalém ao resolver a questão dos gentios (At 15:13–29); Jesus respondendo sobre o tributo a César (Mt 22:15–22).',
  'g-conhecimento': 'Jesus discernindo a história da mulher samaritana com graça restauradora (Jo 4:16–19); Ananias recebendo direção específica para encontrar Saulo em Damasco (At 9:10–17).',
  'g-fe': 'Abraão confiando na promessa de Deus contra toda esperança humana (Rm 4:18–21); o centurião de Cafarnaum admirado por Jesus (Mt 8:5–10); Paulo encorajando a tripulação na tempestade (At 27:22–25).',
  'g-curas': 'Pedro e João na porta Formosa do Templo (At 3:1–10); Paulo orando pelo pai de Públio em Malta (At 28:7–9) — sempre lembrando que o mesmo Paulo deixou Trófimo doente em Mileto (2 Tm 4:20).',
  'g-milagres': 'Moisés no Mar Vermelho (Êx 14); Elias no Monte Carmelo (1 Rs 18); a multiplicação dos pães por Jesus (Jo 6:1–14) e os sinais apostólicos que confirmaram o evangelho (At 19:11–12).',
  'g-profecia': 'Ágabo alertando sobre a grande fome para que a igreja organizasse ajuda solidária (At 11:27–30); Judas e Silas exortando e fortalecendo os irmãos em Antioquia (At 15:32).',
  'g-discernimento': 'Paulo discernindo o espírito por trás da jovem adivinha em Filipos (At 16:16–18); os bereanos examinando diariamente as Escrituras (At 17:11); a igreja de Éfeso provando falsos apóstolos (Ap 2:2).',
  'g-linguas': 'O derramamento do Espírito no Pentecostes proclamando as grandezas de Deus (At 2:4–11); a casa de Cornélio (At 10:44–46); a regulamentação pastoral da igreja de Corinto (1 Co 14:26–28).',
  'g-interpretacao': 'As instruções apostólicas em 1 Coríntios 14:5, 13, 27–28, exigindo que toda fala em línguas no culto público seja acompanhada de interpretação para edificação coletiva.',
  'gm-apostolo': 'Paulo e Barnabé enviados pela igreja de Antioquia para plantar comunidades onde Cristo ainda não fora anunciado (At 13:1–4; Rm 15:20), mantendo prestação de contas à igreja enviadora (At 14:26–27).',
  'gm-profeta': 'Natã confrontando Davi com coragem e verdade (2 Sm 12); os profetas e mestres reunidos em oração em Antioquia (At 13:1); a exortação fiel centrada na Palavra em 1 Co 14:3.',
  'gm-evangelista': 'Filipe anunciando Cristo em Samaria e explicando Isaías 53 ao oficial etíope na estrada de Gaza (At 8:5–40; 21:8); a exortação de Paulo a Timóteo para fazer o trabalho de evangelista (2 Tm 4:5).',
  'gm-pastor': 'O próprio Jesus como o Bom Pastor que dá a vida pelas ovelhas (Jo 10:11); os presbíteros de Éfeso exortados por Paulo em Mileto (At 20:28); a carta de Pedro aos pastores (1 Pe 5:1–4).',
  'gm-mestre': 'Esdras dispondo o coração para buscar, cumprir e ensinar a Lei (Ed 7:10); Priscila e Áquila explicando com mais exatidão o caminho de Deus a Apolo (At 18:24–26); Timóteo instruído a formar mestres fiéis (2 Tm 2:2).',
  'gs-servico': 'Os sete diáconos escolhidos em Atos 6:1–7 para servir às mesas com justiça; Febe elogiada por Paulo como serva fiel da igreja em Cencreia (Rm 16:1–2); Dorcas em Jope (At 9:36).',
  'gs-ensino': 'Jesus ensinando com clareza por parábolas e Escrituras (Lc 24:27); Apolo fortalecendo os crentes na Acaia com as Escrituras (At 18:27–28).',
  'gs-exortacao': 'Barnabé, cujo apelido significa “filho da consolação/encorajamento”, acolhendo Paulo quando todos temiam e restaurando João Marcos (At 4:36; 9:27; 11:23).',
  'gs-contribuicao': 'As igrejas da Macedônia contribuindo com alegria mesmo em provação (2 Co 8:1–5); Lídia sustentando a missão em Filipos (At 16:15); o exemplo de generosidade voluntária em Atos 4:34–37.',
  'gs-lideranca': 'Neemias coordenando a reconstrução dos muros com visão, oração e delegação (Ne 2–4); Tito organizando igrejas locais em Creta com critérios morais claros (Tt 1:5–9).',
  'gs-misericordia': 'O bom samaritano cuidando do homem ferido com recursos próprios (Lc 10:30–37); Dorcas confeccionando túnicas para viúvas necessitadas (At 9:36–39).',
  'gs-hospitalidade': 'Abraão acolhendo visitantes sob os carvalhos de Manre (Gn 18:1–8); Lídia abrindo sua casa à equipe missionária (At 16:15); Gaio hospedando obreiros itinerantes (3 Jo 5–8).',
  'gs-intercessao': 'Epafras lutando em oração pelos irmãos de Colossos, Laodiceia e Hierápolis (Cl 4:12–13); Ana servindo em oração no Templo (Lc 2:37); a igreja orando sem cessar por Pedro preso (At 12:5).',
  'gs-administracao': 'José planejando a reserva de mantimentos no Egito (Gn 41:33–49); o conselho de Jetro a Moisés sobre delegação organizada (Êx 18:17–23); Paulo organizando com transparência a coleta para Jerusalém (2 Co 8:18–21).',
  'gs-socorro': 'Onesíforo buscando e refrigerando Paulo na prisão em Roma sem se envergonhar de suas algemas (2 Tm 1:16–18); Priscila e Áquila cooperando com a missão em Corinto e Éfeso (Rm 16:3–4).',
};

function mapGroupToCategoryId(group: GiftEntry['group']): GiftCategoryId {
  if (group.startsWith('Ministeriais')) return 'ministeriais';
  if (group.startsWith('Manifestação')) return 'espirituais';
  return 'servico';
}

function convertLegacyGiftToStructured(gift: GiftEntry): StructuredGiftStudyItem {
  const categoryId = mapGroupToCategoryId(gift.group);
  return {
    id: gift.id,
    categoryId,
    name: gift.name,
    reference: gift.reference,
    isSpiritualGift: true,
    definitionAndIntro: `${gift.whatIs} Finalidade no Corpo de Cristo: ${gift.purpose}`,
    biblicalFoundation: `Base textual principal: ${gift.reference}. O Novo Testamento apresenta os dons como expressão da graça multiforme de Deus (1 Pe 4:10), distribuídos soberanamente pelo Espírito para edificação mútua e nunca para autopromoção.`,
    theologicalExplanation: `Na referência Batista Pentecostal: ${gift.baptistPentecostal} Em diálogo respeitoso com outras tradições cristãs: ${gift.otherTraditions}`,
    biblicalExamples:
      GIFT_EXAMPLES_MAP[gift.id] ??
      `Consulte ${gift.reference} e observe como o Espírito capacitou servos humildes ao longo de Atos e das Epístolas para edificar a Igreja local.`,
    practicalApplication: `Uso responsável no cotidiano da igreja: ${gift.responsibleUse} Impacto na comunidade: ${gift.churchEdification}`,
    deepening: `Caminho de amadurecimento equilibrado: ${gift.howToGrow} Cuidados e erros a evitar: ${gift.errorsToAvoid}`,
    reflectionAndConclusion: `Este estudo não é um diagnóstico automático de dom. Pergunte-se em oração e diálogo com sua liderança local: como posso servir com mais humildade, fidelidade bíblica e amor (1 Co 13) para que Cristo seja glorificado?`,
  };
}

const FRUIT_DETAILED_STUDIES: StructuredGiftStudyItem[] = [
  {
    id: 'fr-amor',
    categoryId: 'fruto',
    name: 'Amor (Ágape)',
    reference: 'Gl 5:22; 1 Co 13:4–8; Jo 13:34–35',
    isSpiritualGift: false,
    definitionAndIntro:
      'Compromisso sacrificial, deliberado e fiel com o bem de Deus e do próximo. Não é um dom funcional restrito a alguns, mas a virtude-mãe do Fruto do Espírito esperada de todo discípulo.',
    biblicalFoundation:
      'Gálatas 5:22 abre a lista do Fruto pelo amor (ágape). Em 1 Coríntios 13:1–3, Paulo afirma que dons extraordinários sem amor reduzem-se a ruído sem valor espiritual.',
    theologicalExplanation:
      'O amor cristão não nasce de mera simpatia natural, mas é derramado em nossos corações pelo Espírito Santo (Rm 5:5). Na visão Batista Pentecostal, o poder do Espírito sempre se autentica no amor santo.',
    biblicalExamples:
      'O Pai entregando o Filho (Jo 3:16); Jesus lavando os pés dos discípulos, incluindo Judas (Jo 13); a igreja primitiva cuidando dos necessitados sem acepção de pessoas (At 2:44–47).',
    practicalApplication:
      'Escolha hoje amar em atitudes concretas: perdoar ressentimentos, ouvir com paciência quem pensa diferente e socorrer quem não pode retribuir.',
    deepening:
      'Enquanto emoções oscilam, ágape é escolha sustentada pela graça. Ele combina verdade firme com compaixão restauradora, jamais conivência com o pecado.',
    reflectionAndConclusion:
      'Sem amor, o serviço vira obrigação fria e os dons viram palco. Peça ao Espírito que forme em você o amor paciente e humilde de Jesus.',
  },
  {
    id: 'fr-alegria',
    categoryId: 'fruto',
    name: 'Alegria (Chara)',
    reference: 'Gl 5:22; Fp 4:4; Ne 8:10',
    isSpiritualGift: false,
    definitionAndIntro:
      'Contentamento profundo e sereno enraizado na presença e nas promessas de Deus, capaz de coexistir com lágrimas e provas sem depender de euforia superficial.',
    biblicalFoundation:
      'Gálatas 5:22; Filipenses 4:4 (“Alegrai-vos sempre no Senhor”); Romanos 14:17 afirma que o Reino de Deus é justiça, paz e alegria no Espírito Santo.',
    theologicalExplanation:
      'A alegria bíblica não nega a dor humana nem exige otimismo artificial. Ela brota da certeza da salvação em Cristo e da esperança viva da ressurreição.',
    biblicalExamples:
      'Paulo e Silas cantando hinos na prisão em Filipos após serem açoitados (At 16:25); Maria exaltando a Deus no Magnificat (Lc 1:46–47); os judeus renovados ao ouvirem a Lei em Neemias 8:10.',
    practicalApplication:
      'Cultive gratidão diária explícita, celebre as vitórias dos irmãos sem inveja e leve ânimo sereno aos ambientes cansados.',
    deepening:
      'Diferencie alegria espiritual de entretenimento passageiro: a primeira sustenta a alma no vale escuro, enquanto a segunda desaparece quando cessa o estímulo.',
    reflectionAndConclusion:
      'A alegria do Senhor é força para caminhar com constância. Onde hoje você precisa trocar a murmuração pela gratidão confiante?',
  },
  {
    id: 'fr-paz',
    categoryId: 'fruto',
    name: 'Paz (Eirene / Shalom)',
    reference: 'Gl 5:22; Fp 4:6–7; Mt 5:9',
    isSpiritualGift: false,
    definitionAndIntro:
      'Integridade interior e harmonia relacional nascidas da reconciliação com Deus por meio de Cristo, traduzidas em serenidade diante da ansiedade e postura pacificadora.',
    biblicalFoundation:
      'Romanos 5:1 estabelece a paz objetiva com Deus pela fé; Filipenses 4:7 promete a paz subjetiva que guarda mente e coração em Cristo Jesus.',
    theologicalExplanation:
      'No sentido bíblico (shalom), paz não é mera ausência de conflito ou passividade diante do mal, mas restauração plena da ordem segundo a justiça e a misericórdia de Deus.',
    biblicalExamples:
      'Jesus dormindo sereno durante a tempestade na Galileia (Mc 4:38–39); Estêvão morrendo em paz e perdoando seus agressores (At 7:59–60); Paulo reconciliando Filemom e Onésimo (Fm 10–17).',
    practicalApplication:
      'Transforme preocupações recorrentes em oração específica e recuse alimentar fofocas ou polarizações na família e na igreja.',
    deepening:
      'Ser pacificador (Mt 5:9) exige coragem para dialogar com mansidão em vez de fugir de conflitos reais ou explodir com agressividade.',
    reflectionAndConclusion:
      'A presença do Espírito produz clareza serena, nunca pânico espiritual. Deixe a paz de Cristo ser o árbitro das suas decisões (Cl 3:15).',
  },
  {
    id: 'fr-longanimidade',
    categoryId: 'fruto',
    name: 'Longanimidade (Paciência)',
    reference: 'Gl 5:22; 1 Co 13:4; Tg 5:7–8',
    isSpiritualGift: false,
    definitionAndIntro:
      'Capacidade de suportar provocações, demoras e processos lentos com firmeza graciosa, sem ceder à explosão de ira nem desistir das pessoas.',
    biblicalFoundation:
      'No grego (makrothymia), significa literalmente “ânimo longo” — tardio em irar-se, ecoando o próprio caráter de Deus revelado em Êxodo 34:6.',
    theologicalExplanation:
      'Deus é paciente conosco para nos conduzir ao arrependimento (2 Pe 3:9). O Espírito reproduz essa mesma constância no crente para que ele trate irmãos em amadurecimento com graça.',
    biblicalExamples:
      'José esperando anos de injustiça no Egito sem amargura (Gn 39–41); Jesus ensinando repetidamente discípulos lentos para compreender (Mc 8–9); Jó perseverando no sofrimento (Tg 5:11).',
    practicalApplication:
      'Respire antes de responder sob estresse, respeite o ritmo de amadurecimento dos novos convertidos e persevere em oração por promessas que levam tempo.',
    deepening:
      'Paciência bíblica não é conivência com abusos; é controle firme da reação emocional enquanto se age com justiça e sabedoria.',
    reflectionAndConclusion:
      'A pressa da carne destrói o que o tempo da graça constrói. Em qual relacionamento Deus está convidando você a exercer ânimo longo hoje?',
  },
  {
    id: 'fr-benignidade',
    categoryId: 'fruto',
    name: 'Benignidade (Gentileza)',
    reference: 'Gl 5:22; Ef 4:32; Cl 3:12',
    isSpiritualGift: false,
    definitionAndIntro:
      'Disposição amável, respeitosa e acolhedora no tom de voz, no trato cotidiano e na empatia para com a fragilidade alheia.',
    biblicalFoundation:
      'Efésios 4:32 associa diretamente benignidade (chrestotes) à compaixão e ao perdão mútuo, tendo como padrão o modo como Deus nos tratou em Cristo.',
    theologicalExplanation:
      'A verdade cristã nunca precisa de grosseria para ser firme. O Espírito suaviza asperezas do temperamento sem enfraquecer convicções bíblicas.',
    biblicalExamples:
      'Davi tratando Mefibosete com honra e mesa permanente (2 Sm 9); Boaz protegendo e encorajando Rute nos campos de Belém (Rt 2); Jesus acolhendo crianças e enfermos (Mc 10:13–16).',
    practicalApplication:
      'Examine o tom das suas mensagens e conversas domésticas: substitua ironias e respostas secas por palavras respeitosas e construtivas.',
    deepening:
      'Benignidade é a qualidade do jugo de Cristo (“meu jugo é suave/benigno”, Mt 11:30). Quem convive conosco deve sentir o cuidado de Jesus.',
    reflectionAndConclusion:
      'A gentileza abre portas que a aspereza tranca. Peça ao Espírito que molde sua fala com graça temperada com sal (Cl 4:6).',
  },
  {
    id: 'fr-bondade',
    categoryId: 'fruto',
    name: 'Bondade (Agathosyne)',
    reference: 'Gl 5:22; Ef 5:9; Gl 6:10',
    isSpiritualGift: false,
    definitionAndIntro:
      'Integridade moral ativa que transforma compaixão em ações concretas de justiça, proteção e benefício real ao próximo.',
    biblicalFoundation:
      'Gálatas 6:10 ordena: “façamos o bem a todos, mas principalmente aos da família da fé”. Efésios 5:9 liga a bondade ao fruto da luz.',
    theologicalExplanation:
      'Se a benignidade é a suavidade na disposição, a bondade é a generosidade corajosa em ação — capaz inclusive de corrigir erros com amor quando isso protege pessoas.',
    biblicalExamples:
      'Barnabé descrito como “homem bom, cheio do Espírito Santo e de fé” (At 11:24); Dorcas multiplicando boas obras e esmolas em Jope (At 9:36).',
    practicalApplication:
      'Identifique uma necessidade prática concreta em sua rua ou comunidade e aja silenciosamente sem buscar reconhecimento público.',
    deepening:
      'Boas obras não compram a salvação (Ef 2:8–9), mas são o propósito natural da nova criatura recriada em Cristo Jesus (Ef 2:10).',
    reflectionAndConclusion:
      'A fé viva se torna visível nas mãos estendidas. Que ato concreto de bondade pode honrar a Deus nesta semana?',
  },
  {
    id: 'fr-fidelidade',
    categoryId: 'fruto',
    name: 'Fidelidade (Pistis)',
    reference: 'Gl 5:22; Lc 16:10; 1 Co 4:2',
    isSpiritualGift: false,
    definitionAndIntro:
      'Constância digna de confiança na palavra empenhada, nos compromissos familiares, no serviço discreto e na lealdade a Cristo em tempos favoráveis ou adversos.',
    biblicalFoundation:
      'Em Gálatas 5:22, pistis enfatiza a confiabilidade e lealdade do discípulo — ecoando o próprio Deus que permanece fiel (2 Tm 2:13).',
    theologicalExplanation:
      'Mais do que talento chamativo ou entusiasmo momentâneo, a Escritura valoriza a constância humilde: “o que se requer dos despenseiros é que cada um seja encontrado fiel” (1 Co 4:2).',
    biblicalExamples:
      'Daniel mantendo sua vida de oração e integridade na Babilônia (Dn 6:4–10); Rute permanecendo leal a Noemi (Rt 1:16–17); Timóteo e Tíquico elogiados por Paulo como cooperadores fiéis.',
    practicalApplication:
      'Cumpra os pequenos compromissos assumidos no trabalho, em casa e na igreja; seja transparente quando não puder assumir novas tarefas.',
    deepening:
      'A fidelidade no pouco treina o caráter para responsabilidades maiores sem corromper o coração pelo orgulho.',
    reflectionAndConclusion:
      'Talentos impressionam por instantes; fidelidade constrói legado eterno. Revise hoje um compromisso que merece sua atenção dedicada.',
  },
  {
    id: 'fr-mansidao',
    categoryId: 'fruto',
    name: 'Mansidão (Prautes)',
    reference: 'Gl 5:23; Mt 5:5; 11:29; Gl 6:1',
    isSpiritualGift: false,
    definitionAndIntro:
      'Força sob controle da humildade e do temor de Deus — jamais fraqueza ou covardia, mas domínio de si que recusa arrogância e espírito vingativo.',
    biblicalFoundation:
      'Jesus descreve a si mesmo como “manso e humilde de coração” (Mt 11:29), e Paulo ordena restaurar o irmão que tropeçou “com espírito de mansidão” (Gl 6:1).',
    theologicalExplanation:
      'No grego clássico, a palavra descrevia um cavalo vigoroso perfeitamente treinado: plena força canalizada para o bem sob direção segura.',
    biblicalExamples:
      'Moisés intercedendo pelo povo que o criticava (Nm 12:3); Davi poupando Saul na caverna de En-Gedi (1 Sm 24); Jesus diante de Pilatos sem revidar insultos (1 Pe 2:23).',
    practicalApplication:
      'Receba correções sem postura defensiva e corrija erros alheios com firmeza respeitosa, visando sempre a restauração.',
    deepening:
      'Em debates teológicos e familiares, a mansidão (1 Pe 3:15) protege o testemunho do evangelho contra a vaidade de “vencer discussões”.',
    reflectionAndConclusion:
      'A verdadeira autoridade espiritual nunca precisa gritar. Peça ao Espírito força serena para responder com humildade hoje.',
  },
  {
    id: 'fr-dominio-proprio',
    categoryId: 'fruto',
    name: 'Domínio Próprio (Enkrateia)',
    reference: 'Gl 5:23; Pv 25:28; 1 Co 9:25–27; 2 Tm 1:7',
    isSpiritualGift: false,
    definitionAndIntro:
      'Governo sábio e assistido pelo Espírito sobre impulsos, língua, apetites, tempo, finanças e reações emocionais.',
    biblicalFoundation:
      'Gálatas 5:23 fecha o Fruto com o domínio próprio; 2 Timóteo 1:7 lembra que Deus nos deu Espírito de poder, amor e moderação/domínio próprio.',
    theologicalExplanation:
      'Na tradição Batista Pentecostal, ser cheio do Espírito nunca significa perder lucidez ética ou autocontrole; pelo contrário, o Espírito capacita o crente a governar seus impulsos segundo a Palavra.',
    biblicalExamples:
      'José recusando a sedução na casa de Potifar (Gn 39:7–12); Daniel estabelecendo limites claros na corte real (Dn 1:8); Paulo comparando a vida cristã à disciplina de um atleta (1 Co 9:25–27).',
    practicalApplication:
      'Estabeleça limites saudáveis para redes sociais, gastos impulsivos e palavras ditas no calor da emoção.',
    deepening:
      'Domínio próprio não é mera força de vontade isolada, mas parceria diária entre vigilância prática e dependência do Espírito Santo.',
    reflectionAndConclusion:
      '“Como cidade derribada que não tem muros é o homem que não pode conter o seu espírito” (Pv 25:28). Qual pequena muralha de disciplina você pode reconstruir hoje?',
  },
];

const STEWARDSHIP_DETAILED_STUDIES: StructuredGiftStudyItem[] = [
  {
    id: 'mord-fiel',
    categoryId: 'mordomia',
    name: 'Mordomia Fiel dos Recursos',
    reference: 'Sl 24:1; Lc 16:10–13; 1 Cr 29:14',
    isSpiritualGift: false,
    definitionAndIntro:
      'Princípio bíblico segundo o qual Deus é o verdadeiro proprietário de tudo e nós somos administradores (mordomos) responsáveis pelo tempo, dons, bens e recursos que Ele nos confia. NÃO é um dom espiritual, mas responsabilidade de todo cristão.',
    biblicalFoundation:
      'Salmo 24:1 declara que “do Senhor é a terra e a sua plenitude”. Em 1 Crônicas 29:14, Davi ora: “tudo vem de Ti, e das Tuas mãos to damos”.',
    theologicalExplanation:
      'A mordomia bíblica equilibra dois extremos: rejeita tanto o desprezo irresponsável pelos bens materiais quanto a idolatria do dinheiro (Mamom, Mt 6:24). Administrar bem é ato de culto e honestidade.',
    biblicalExamples:
      'José administrando com integridade a casa de Potifar e os celeiros do Egito (Gn 39–41); a parábola dos talentos sobre fidelidade proporcional (Mt 25:14–30); a prestação de contas transparente de Paulo nas coletas (2 Co 8:20–21).',
    practicalApplication:
      'Mantenha orçamento honesto, evite dívidas impulsivas, pague compromissos em dia e destine parte planejada de sua renda para a obra de Deus e cuidado dos necessitados.',
    deepening:
      'Diferente de discursos utilitaristas que prometem retorno financeiro automático, a mordomia cristã mede sucesso pela fidelidade ética, paz familiar e impacto generoso no Reino.',
    reflectionAndConclusion:
      'Não somos donos absolutos, mas administradores gratos. Como o uso atual do seu tempo e dos seus recursos reflete sua confiança em Deus?',
  },
  {
    id: 'mord-generosidade',
    categoryId: 'mordomia',
    name: 'Generosidade Voluntária e Alegre',
    reference: '2 Co 9:6–11; Pv 11:24–25; At 20:35',
    isSpiritualGift: false,
    definitionAndIntro:
      'Prática bíblica de repartir com alegria, liberdade e sem coerção para sustentar a missão e aliviar necessidades reais — distinta do dom específico de contribuição (Rm 12:8) e completamente oposta à barganha financeira.',
    biblicalFoundation:
      '2 Coríntios 9:7 estabelece a regra de ouro do Novo Testamento: “Cada um contribua segundo propôs no seu coração, não com tristeza ou por necessidade; porque Deus ama ao que dá com alegria.”',
    theologicalExplanation:
      'Embora exista o dom de contribuição em Romanos 12:8 como sensibilidade especial em alguns crentes, a generosidade é princípio ético para toda a Igreja. Ela nasce da gratidão pela graça de Cristo (2 Co 8:9), nunca de medo ou promessa de lucro.',
    biblicalExamples:
      'A viúva pobre elogiada por Jesus por sua entrega sincera (Mc 12:41–44); as igrejas da Macedônia socorrendo os santos da Judeia (2 Co 8:1–5); Barnabé apoiando os necessitados em Jerusalém (At 4:36–37).',
    practicalApplication:
      'Contribua de maneira planejada, voluntária e transparente em sua igreja local e em projetos sérios de cuidado aos vulneráveis, sem esperar aplauso.',
    deepening:
      'A Bíblia condena severamente líderes que exploram a fé alheia com ganância (1 Tm 6:5; 2 Pe 2:3). A generosidade saudável floresce em igrejas com prestação de contas clara.',
    reflectionAndConclusion:
      'O evangelho liberta o coração da avareza. Dar com alegria lembra à nossa alma que nossa segurança está em Deus, não na conta bancária.',
  },
  {
    id: 'mord-trabalho',
    categoryId: 'mordomia',
    name: 'Trabalho Honesto, Diligência e Justiça',
    reference: 'Cl 3:23–24; Pv 6:6–11; 2 Ts 3:10–12; Ef 4:28',
    isSpiritualGift: false,
    definitionAndIntro:
      'Vocação bíblica de servir a Deus e ao próximo por meio do trabalho íntegro, competente e equilibrado — entendendo que provisão honesta combina oração confiante com responsabilidade cotidiana.',
    biblicalFoundation:
      'Antes mesmo da Queda, Deus confiou ao ser humano o cultivo e o cuidado do jardim (Gn 2:15). Paulo ensina a trabalhar com as próprias mãos para ter com que repartir com o necessitado (Ef 4:28).',
    theologicalExplanation:
      'A prosperidade integral na Escritura (shalom) envolve paz com Deus, caráter íntegro, relações saudáveis e fruto do trabalho justo — jamais enriquecimento por atalhos, exploração ou obsessão que destrói a família.',
    biblicalExamples:
      'Paulo fabricando tendas com Priscila e Áquila em Corinto (At 18:1–3); a mulher sábia de Provérbios 31 unindo diligência, planejamento e compaixão pelos pobres; Bezalel exercendo seu ofício artístico para o Tabernáculo (Êx 31:1–5).',
    practicalApplication:
      'Realize suas tarefas profissionais e acadêmicas com honestidade, pontualidade e excelência como serviço ao Senhor, preservando o descanso semanal e o tempo com a família.',
    deepening:
      'Tanto a preguiça quanto o excesso obsessivo de trabalho (Sl 127:2) ferem a sabedoria bíblica. O descanso no Senhor protege a alma contra a idolatria da produtividade.',
    reflectionAndConclusion:
      'Seu trabalho diário é campo legítimo de testemunho cristão. Que atitude prática de integridade pode honrar a Cristo hoje no seu ofício?',
  },
  {
    id: 'mord-contentamento',
    categoryId: 'mordomia',
    name: 'Contentamento e Discernimento frente à Teologia da Barganha',
    reference: '1 Tm 6:6–10; Fp 4:11–13; Pv 30:8–9; Hb 13:5',
    isSpiritualGift: false,
    definitionAndIntro:
      'Postura cristã madura que celebra as bênçãos de Deus sem transformar a fé em fórmula mágica de enriquecimento e sem julgar quem passa por dificuldades financeiras ou provações.',
    biblicalFoundation:
      '1 Timóteo 6:6–8 declara: “Grande fonte de lucro é a piedade com o contentamento.” Provérbios 30:8–9 pede sabiamente o pão necessário, evitando tanto a miséria desesperadora quanto a soberba da abundância.',
    theologicalExplanation:
      'A Escritura rejeita claramente a ideia de que riqueza material é prova automática de espiritualidade ou que pobreza indica falta de fé. Jó, Lázaro (Lc 16), Paulo e o próprio Jesus desmentem essa distorção.',
    biblicalExamples:
      'Paulo aprendendo a viver contente tanto na fartura quanto na escassez (Fp 4:11–13); Agur orando por equilíbrio em Provérbios 30; Jesus alertando contra a ganância na parábola do rico insensato (Lc 12:15–21).',
    practicalApplication:
      'Rejeite qualquer ensino que venda bênçãos por campanhas financeiras; pratique gratidão pelo suficiente e confie na provisão fiel do Pai (Mt 6:31–33).',
    deepening:
      'Prosperidade bíblica genuína significa florescer no propósito de Deus — em santidade, paz, sabedoria, relacionamentos saudáveis e generosidade — independentemente da faixa de renda.',
    reflectionAndConclusion:
      'Cristo é o nosso maior tesouro, não um meio para acumular bens passageiros. Agradeça hoje pela suficiência da graça de Deus em sua vida.',
  },
];

export const STRUCTURED_GIFTS_LIBRARY: StructuredGiftStudyItem[] = [
  ...SPIRITUAL_GIFTS.map(convertLegacyGiftToStructured),
  ...FRUIT_DETAILED_STUDIES,
  ...STEWARDSHIP_DETAILED_STUDIES,
];

export function getStructuredGiftsByCategory(
  categoryId: GiftCategoryId
): StructuredGiftStudyItem[] {
  return STRUCTURED_GIFTS_LIBRARY.filter((item) => item.categoryId === categoryId);
}

export function getGiftCategoryMeta(categoryId: GiftCategoryId): GiftCategoryMeta {
  return (
    GIFT_CATEGORIES_META.find((c) => c.id === categoryId) ?? GIFT_CATEGORIES_META[0]
  );
}

// Keep SPIRIT_FRUIT count verification accessible
export const SPIRIT_FRUIT_COUNT = SPIRIT_FRUIT.length;
