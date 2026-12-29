import type { QuizQuestion } from '../types/teolearn';
import { GIFT_FULL_STUDIES, GIFT_STUDY_BY_ID } from './giftsFullCatalog';
import {
  TOTAL_GIFT_STEPS,
  toCanonicalGiftQuizQuestion,
  type GiftConceptDistinction,
  type GiftFullStudy,
  type GiftItemProgress,
  type GiftStudyStatus,
  type GiftThemeId,
  type GiftThemeJourney,
  type GiftsProgressState,
} from './giftsThemesTypes';

export * from './giftsThemesTypes';
export { GIFT_FULL_STUDIES, GIFT_STUDY_BY_ID };

export const GIFT_CONCEPT_DISTINCTIONS: GiftConceptDistinction[] = [
  {
    id: 'dons-espirituais',
    title: 'Dons Espirituais',
    biblicalReference: '1 Co 12:4–11; Rm 12:6–8; 1 Pe 4:10',
    essence:
      'Capacitações concedidas soberanamente pelo Espírito Santo aos crentes para a edificação do Corpo de Cristo e o serviço ao próximo.',
    whoReceives:
      'Cada cristão recebe ao menos um dom conforme a vontade soberana do Espírito (1 Co 12:7, 11) — ninguém possui todos os dons.',
    purpose: 'O bem comum da igreja e a glória de Deus.',
    commonConfusion:
      'Não são conquistados por mérito humano, nem servem como medida de superioridade espiritual.',
  },
  {
    id: 'dons-ministeriais',
    title: 'Dons Ministeriais',
    biblicalReference: 'Efésios 4:11–16',
    essence:
      'Pessoas capacitadas e concedidas por Cristo à igreja (apóstolos, profetas, evangelistas, pastores e mestres) para equipar todo o povo de Deus.',
    whoReceives:
      'Crentes chamados por Cristo e reconhecidos pela igreja local com caráter aprovado e prestação de contas.',
    purpose: 'Aperfeiçoar os santos para o desempenho do serviço e a maturidade da igreja.',
    commonConfusion:
      'Não são títulos de domínio hierárquico nem substituem a atuação dos demais membros do Corpo.',
  },
  {
    id: 'habilidades-naturais',
    title: 'Habilidades Naturais',
    biblicalReference: 'Êxodo 31:3–6; Mateus 25:14–30',
    essence:
      'Aptidões humanas inatas ou desenvolvidas pelo estudo e prática (música, gestão, idiomas, comunicação, artesanato, tecnologia).',
    whoReceives:
      'Todas as pessoas recebem talentos naturais pela graça comum do Criador; o cristão os consagra para honrar a Deus.',
    purpose: 'Servir com excelência na vocação diária e apoiar o bem da família, da sociedade e da igreja.',
    commonConfusion:
      'Podem ser usadas por Deus no ministério, mas não são sinônimo automático de um dom espiritual específico.',
  },
  {
    id: 'fruto-espirito',
    title: 'Fruto do Espírito',
    biblicalReference: 'Gálatas 5:22–23',
    essence:
      'O caráter de Cristo formado progressivamente pelo Espírito no crente: amor, alegria, paz, paciência, benignidade, bondade, fidelidade, mansidão e domínio próprio.',
    whoReceives:
      'É esperado de TODOS os cristãos em todas as nove expressões — não é “um para cada um”, mas um só fruto integral.',
    purpose: 'Refletir a semelhança de Jesus e governar o modo como qualquer dom é exercido (1 Co 13).',
    commonConfusion:
      'Nunca deve ser misturado às listas de dons funcionais; dons sem fruto do Espírito não edificam.',
  },
  {
    id: 'virtudes-cristas',
    title: 'Virtudes Cristãs',
    biblicalReference: '2 Pedro 1:5–8; Colossenses 3:12–14',
    essence:
      'Disposições éticas e hábitos de obediência cultivados com diligência na vida cristã (integridade, humildade, perdão, perseverança, compaixão).',
    whoReceives:
      'Todos os discípulos são chamados a exercitar e crescer nessas virtudes ao longo de toda a caminhada.',
    purpose: 'Sustentar testemunho coerente, santidade relacional e maturidade diária.',
    commonConfusion:
      'Enquanto dons variam entre os membros do Corpo, as virtudes cristãs e o amor são responsabilidade comum de todos.',
  },
];

export const GIFT_THEMES: GiftThemeJourney[] = [
  {
    id: 'tema-manifestacao',
    order: 1,
    title: 'Dons de Manifestação do Espírito',
    shortTitle: 'Manifestação (1 Co 12)',
    biblicalAnchor: '1 Coríntios 12:4–11',
    subtitle: 'Os nove dons de manifestação concedidos pelo Espírito visando o bem comum e a ordem no culto.',
    introduction:
      'Em 1 Coríntios 12–14, Paulo responde a uma igreja entusiasmada com experiências espirituais, mas marcada por comparações e desordem. Ele recoloca cada manifestação sob três âncoras inseparáveis: a soberania do Espírito (cap. 12), a supremacia do amor (cap. 13) e a ordem edificante no culto (cap. 14).',
    biblicalFoundation: {
      keyPassages: ['1 Coríntios 12:1–11', '1 Coríntios 12:27–31', '1 Coríntios 13:1–13', '1 Coríntios 14:26–40'],
      contextOverview:
        'A igreja de Corinto vivia em uma cidade plural e competitiva e havia importado para o culto a busca por prestígio pessoal. Paulo ensina que há diversidade de dons, mas um só Espírito; nenhum membro pode desprezar outro nem exigir que todos tenham a mesma manifestação.',
      theologicalFocus:
        'Toda manifestação autêntica do Espírito glorifica Jesus Cristo como Senhor (1 Co 12:3), visa o bem comum (12:7) e submete-se às Escrituras, ao amor e à ordem congregacional.',
    },
    giftIds: [
      'g-sabedoria',
      'g-conhecimento',
      'g-fe',
      'g-curas',
      'g-milagres',
      'g-profecia',
      'g-discernimento',
      'g-linguas',
      'g-interpretacao',
    ],
    comparisons: [
      {
        pairTitle: 'Palavra de sabedoria × Palavra de conhecimento',
        similarity: 'Ambas envolvem clareza comunicada pelo Espírito para orientar a comunidade.',
        keyDifference:
          'O conhecimento traz luz sobre uma verdade ou realidade concreta; a sabedoria mostra como aplicar essa verdade com retidão e prudência em um dilema.',
        biblicalAnchor: '1 Coríntios 12:8',
      },
      {
        pairTitle: 'Dons de curar × Operação de milagres',
        similarity: 'Ambos expressam a intervenção soberana e compassiva de Deus além dos limites humanos.',
        keyDifference:
          'Os dons de curar voltam-se especificamente à restauração de enfermos; a operação de milagres abrange intervenções extraordinárias mais amplas que confirmam o evangelho.',
        biblicalAnchor: '1 Coríntios 12:9–10',
      },
      {
        pairTitle: 'Profecia × Discernimento de espíritos',
        similarity: 'Atuam juntos na proteção e direção espiritual da congregação.',
        keyDifference:
          'A profecia comunica edificação, exortação e consolação; o discernimento examina a origem e a fidelidade bíblica de ensinos e manifestações.',
        biblicalAnchor: '1 Coríntios 12:10; 14:29',
      },
      {
        pairTitle: 'Variedade de línguas × Interpretação de línguas',
        similarity: 'São complementares no contexto do culto público.',
        keyDifference:
          'As línguas expressam louvor ou mensagem em idioma não aprendido; a interpretação traduz esse conteúdo em linguagem inteligível para edificação coletiva.',
        biblicalAnchor: '1 Coríntios 14:5, 27–28',
      },
    ],
    discernmentExercise: {
      title: 'Exercício de discernimento — Ordem e edificação no culto',
      scenario:
        'Durante uma reunião congregacional com vários visitantes, três pessoas querem falar simultaneamente em línguas sem ninguém para interpretar, enquanto outra anuncia uma “revelação inquestionável” que contradiz um ensino claro das Escrituras.',
      guidingQuestion:
        'À luz de 1 Coríntios 12–14, qual postura reflete fidelidade bíblica e cuidado pastoral?',
      options: [
        {
          label: 'Permitir tudo sem orientação para não “apagar o Espírito”.',
          isBiblical: false,
          feedback:
            'Paulo afirma que “Deus não é de confusão, e sim de paz” (1 Co 14:33) e estabelece ordem explícita para o culto público.',
        },
        {
          label: 'Aplicar 1 Co 14:27–29 com mansidão: manter ordem, exigir interpretação no culto público e examinar toda palavra pelas Escrituras.',
          isBiblical: true,
          feedback:
            'Exato! O Espírito que concede os dons é o mesmo que inspirou as regras de ordem, amor, interpretação e exame bíblico em 1 Coríntios 14.',
        },
        {
          label: 'Constranger publicamente os envolvidos com ironia.',
          isBiblical: false,
          feedback:
            'A correção bíblica protege a ordem do culto sem perder o amor, a dignidade e a mansidão (1 Co 13:4–5; Gl 6:1).',
        },
      ],
      biblicalReference: '1 Coríntios 14:26–33, 40',
    },
    themeQuiz: [
      {
        id: 'gtq-man-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Quem decide qual dom espiritual cada cristão recebe segundo 1 Coríntios 12:11?',
        options: [
          'A preferência pessoal de cada crente.',
          'O único e mesmo Espírito, distribuindo particularmente a cada um como lhe apraz.',
          'A quantidade de cursos ou títulos acumulados.',
          'Uma votação anual da congregação.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 12:11',
        explanation:
          'Paulo afirma a soberania do Espírito Santo na distribuição dos dons — ninguém fabrica nem exige um dom específico.',
        contextualization: 'Reconhecer a soberania do Espírito elimina inveja e orgulho na igreja.',
        competency: 'interpretacao',
      },
      {
        id: 'gtq-man-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Por que Paulo insere o capítulo do amor (1 Coríntios 13) exatamente entre 1 Coríntios 12 e 14?',
        options: [
          'Para mudar de assunto e encerrar o tema dos dons.',
          'Para mostrar que o amor é o fundamento indispensável que governa e valida o uso de qualquer dom espiritual.',
          'Para ensinar que apenas quem tem dons extraordinários precisa amar.',
          'Porque 1 Coríntios 13 não tem relação com a igreja de Corinto.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 12:31–13:8',
        explanation:
          '1 Coríntios 13 é o coração da instrução sobre dons: sem amor, até os dons mais impressionantes perdem valor espiritual.',
        contextualization: 'Maturidade mede-se pelo amor e pelo Fruto do Espírito.',
        competency: 'aplicacao',
      },
      {
        id: 'gtq-man-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual princípio geral resume toda a orientação de Paulo em 1 Coríntios 14:26 e 14:40?',
        options: [
          'Cada um faça como sentir no momento, independentemente da assembleia.',
          'Tudo seja feito para edificação, com decência e ordem.',
          'Os dons existem para impressionar visitantes com mistério incompreensível.',
          'Apenas dons visíveis têm importância no culto.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 14:26, 40',
        explanation:
          'Edificação mútua, decência e ordem são marcas permanentes do culto conduzido pelo Espírito.',
        contextualization: 'Liberdade espiritual bíblica harmoniza-se com ordem e clareza.',
        competency: 'compreensao',
      },
    ],
    conclusionSummary:
      'Os dons de manifestação em 1 Coríntios 12 revelam a ação viva e soberana do Espírito Santo na igreja. Quando exercidos sob a autoridade das Escrituras, no caminho excelente do amor (cap. 13) e na ordem edificante (cap. 14), fortalecem todo o Corpo de Cristo.',
    conclusionTakeaways: [
      'O Espírito distribui dons diversos como lhe apraz; nem todos recebem a mesma manifestação (1 Co 12:11, 29–30).',
      'O amor e o Fruto do Espírito são sempre superiores e indispensáveis ao uso dos dons (1 Co 13).',
      'No culto público, tudo deve visar clareza, edificação coletiva, exame bíblico e ordem (1 Co 14:26–40).',
    ],
  },

  {
    id: 'tema-servico',
    order: 2,
    title: 'Dons de Serviço, Liderança e Edificação',
    shortTitle: 'Serviço e Edificação (Rm 12)',
    biblicalAnchor: 'Romanos 12:3–8',
    subtitle: 'Dons práticos concedidos pela graça para sustentar, ensinar, encorajar, conduzir e acolher o Corpo.',
    introduction:
      'Em Romanos 12, logo após expor a grandeza da graça de Deus nos capítulos 1 a 11, Paulo mostra como essa graça molda a vida comunitária. Ele lista dons essenciais ao cotidiano da igreja — serviço, ensino, exortação, contribuição, liderança e misericórdia — enraizados na humildade e no amor sincero.',
    biblicalFoundation: {
      keyPassages: ['Romanos 12:1–8', 'Romanos 12:9–16', '1 Pedro 4:10–11'],
      contextOverview:
        'Antes de citar qualquer dom, Paulo exorta em Romanos 12:3 que ninguém pense de si mesmo além do que convém. Em Cristo, muitos membros formam um só corpo e pertencem uns aos outros.',
      theologicalFocus:
        'Dons práticos não são “menos espirituais” do que dons extraordinários: Paulo chama todos eles de “charismata” (dons da graça) e destaca a atitude de coração com que cada um deve ser vivido.',
    },
    giftIds: [
      'gs-servico',
      'gs-ensino',
      'gs-exortacao',
      'gs-contribuicao',
      'gs-lideranca',
      'gs-misericordia',
    ],
    crossThemeNote:
      'Nota bíblica: Paulo também abre a lista de Romanos 12:6 citando a Profecia (“segundo a proporção da fé”), estudada em profundidade na jornada de 1 Coríntios 12 para evitar repetição desnecessária.',
    comparisons: [
      {
        pairTitle: 'Ensino × Exortação',
        similarity: 'Ambos usam a Palavra para fortalecer a vida dos discípulos.',
        keyDifference:
          'O ensino foca em esclarecer o sentido fiel do texto bíblico para a mente compreender; a exortação foca em encorajar, consolar e mover o coração à perseverança prática.',
        biblicalAnchor: 'Romanos 12:7–8',
      },
      {
        pairTitle: 'Serviço × Misericórdia',
        similarity: 'Ambos atendem necessidades concretas com amor prático.',
        keyDifference:
          'O serviço atende demandas operacionais e comunitárias amplas; a misericórdia inclina-se com compaixão especial aos que atravessam dor, doença, luto ou vulnerabilidade.',
        biblicalAnchor: 'Romanos 12:7–8',
      },
      {
        pairTitle: 'Contribuição × Liderança',
        similarity: 'Ambos exigem integridade, planejamento e coração desapegado do controle.',
        keyDifference:
          'A contribuição reparte recursos materiais com simplicidade; a liderança coordena pessoas e projetos com diligência e prestação de contas.',
        biblicalAnchor: 'Romanos 12:8',
      },
    ],
    discernmentExercise: {
      title: 'Exercício de discernimento — Motivação nos dons práticos',
      scenario:
        'Um membro dedicado organiza quase todas as atividades práticas da igreja, mas começa a sentir ressentimento porque seu trabalho nos bastidores raramente é elogiado no microfone.',
      guidingQuestion:
        'Qual direção bíblica de Romanos 12 ajuda a restaurar a saúde espiritual desse servo?',
      options: [
        {
          label: 'Deixar de servir completamente para dar uma lição à igreja.',
          isBiblical: false,
          feedback:
            'Afastar-se por mágoa não cura o coração nem reflete a comunhão do Corpo.',
        },
        {
          label: 'Conversar com sinceridade com a liderança, repartir tarefas com outros irmãos e renovar o serviço na graça de Deus (Rm 12:3–8; 1 Pe 4:11).',
          isBiblical: true,
          feedback:
            'Excelente! Dividir responsabilidades evita sobrecarga, fortalece o Corpo e devolve a alegria de servir na força que Deus supre.',
        },
        {
          label: 'Assumir ainda mais funções para finalmente ser notado.',
          isBiblical: false,
          feedback:
            'Aumentar a sobrecarga em busca de aplauso intensifica o cansaço e o ressentimento.',
        },
      ],
      biblicalReference: 'Romanos 12:3–8; 1 Pedro 4:11',
    },
    themeQuiz: [
      {
        id: 'gtq-ser-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual advertência de caráter abre a passagem sobre dons em Romanos 12:3?',
        options: [
          'Que cada cristão deve competir para descobrir qual dom é o mais importante.',
          'Que ninguém pense de si mesmo além do que convém, antes pense com moderação segundo a graça recebida.',
          'Que dons práticos valem menos que dons de manifestação.',
          'Que cada membro deve trabalhar de forma independente do Corpo.',
        ],
        correctIndex: 1,
        reference: 'Romanos 12:3',
        explanation:
          'A sobriedade humilde é a porta de entrada para compreender e exercer os dons de Romanos 12.',
        contextualization: 'Humildade impede tanto a arrogância quanto o sentimento de inutilidade.',
        competency: 'interpretacao',
      },
      {
        id: 'gtq-ser-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Qual par de atitudes Paulo associa corretamente em Romanos 12:8?',
        options: [
          'Contribuir com exigência de prestígio; liderar com autoritarismo.',
          'Contribuir com simplicidade/liberalidade; liderar com diligência; exercer misericórdia com alegria.',
          'Liderar com pressa; exercer misericórdia com tristeza.',
          'Ensinar sem preparo; exortar sem ouvir.',
        ],
        correctIndex: 1,
        reference: 'Romanos 12:8',
        explanation:
          'Paulo não apenas nomeia os dons, mas especifica o espírito saudável de cada prática: simplicidade, diligência e alegria.',
        contextualization: 'Na ética do evangelho, o “como” importa tanto quanto o “o quê”.',
        competency: 'aplicacao',
      },
      {
        id: 'gtq-ser-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Por que Romanos 12:6 chama os dons práticos (serviço, ensino, misericórdia) de “dons diferentes segundo a graça”?',
        options: [
          'Para mostrar que todos são expressões reais da graça de Deus igualmente necessários ao Corpo.',
          'Para dizer que são meras tarefas administrativas sem valor espiritual.',
          'Para restringir esses dons apenas a líderes ordenados.',
          'Para sugerir que todos devem exercer exatamente a mesma função.',
        ],
        correctIndex: 0,
        reference: 'Romanos 12:4–6',
        explanation:
          'Todos os dons de Romanos 12 são “charismata” — dádivas da graça de Deus indispensáveis à vida da igreja.',
        contextualization: 'Não existe divisão entre dons “espirituais” e dons “comuns” no Corpo.',
        competency: 'compreensao',
      },
    ],
    conclusionSummary:
      'Romanos 12 mostra que o cotidiano da igreja é sustentado por dons da graça vividos com humildade, simplicidade, diligência e alegria. Cada membro pertence aos demais e contribui de modo único para a saúde do Corpo.',
    conclusionTakeaways: [
      'A humildade sóbria (Rm 12:3) precede e sustenta todo serviço no Corpo de Cristo.',
      'Serviço, ensino, exortação, generosidade, liderança e misericórdia são todos dons da graça (“charismata”).',
      'O modo de servir — com simplicidade, diligência e alegria — reflete o amor sem fingimento (Rm 12:8–9).',
    ],
  },

  {
    id: 'tema-ministeriais',
    order: 3,
    title: 'Dons Ministeriais e Capacitação da Igreja',
    shortTitle: 'Ministeriais (Ef 4)',
    biblicalAnchor: 'Efésios 4:11–16',
    subtitle: 'Os cinco ministérios concedidos por Cristo para equipar todos os santos rumo à maturidade.',
    introduction:
      'Em Efésios 4:11–16, Paulo apresenta Cristo glorificado concedendo dons à igreja na forma de pessoas vocacionadas para equipar: apóstolos, profetas, evangelistas, pastores e mestres. Eles não existem para fazer todo o ministério sozinhos, mas para capacitar o Corpo inteiro a crescer em unidade e verdade.',
    biblicalFoundation: {
      keyPassages: ['Efésios 4:7–16', 'Efésios 2:19–22', '1 Pedro 5:1–4'],
      contextOverview:
        'Após celebrar a unidade da igreja (um só Corpo, um só Espírito, um só Senhor, Ef 4:4–6), Paulo explica como Cristo supre ministérios complementares para conduzir a congregação à maturidade doutrinária e prática.',
      theologicalFocus:
        'Os dons ministeriais são vocações de serviço e equipamento (Ef 4:12), jamais castas privilegiadas ou títulos acima da Escritura e da prestação de contas comunitária.',
    },
    giftIds: ['gm-apostolo', 'gm-profeta', 'gm-evangelista', 'gm-pastor', 'gm-mestre'],
    comparisons: [
      {
        pairTitle: 'Pastor × Mestre',
        similarity: 'Aparecem intimamente ligados em Efésios 4:11 e ambos alimentam a igreja pela Palavra.',
        keyDifference:
          'O pastor concentra-se no cuidado relacional, proteção e acompanhamento contínuo das pessoas; o mestre aprofunda a exposição sistemática e a clareza doutrinária das Escrituras.',
        biblicalAnchor: 'Efésios 4:11; 1 Timóteo 3:2',
      },
      {
        pairTitle: 'Apóstolo (pioneiro) × Evangelista',
        similarity: 'Ambos voltam o olhar da igreja para fora, alcançando quem ainda não conhece Cristo.',
        keyDifference:
          'O evangelista foca em comunicar o evangelho com clareza às pessoas e treinar a igreja a testemunhar; o papel apostólico pioneiro envolve plantar e estruturar novas comunidades locais (sem reivindicar a autoridade canônica dos Doze).',
        biblicalAnchor: 'Efésios 2:20; 4:11; Atos 8:26–40',
      },
      {
        pairTitle: 'Profeta (ministério) × Mestre',
        similarity: 'Ambos comunicam a verdade de Deus para a fidelidade da igreja (At 13:1).',
        keyDifference:
          'O ministério profético desperta consciência ética, consolo e chamada urgente à fidelidade; o mestre constrói compreensão bíblica sistemática e estabilidade contra erros doutrinários.',
        biblicalAnchor: 'Atos 13:1; Efésios 4:11–14',
      },
    ],
    discernmentExercise: {
      title: 'Exercício de discernimento — Liderança que equipa ou centraliza?',
      scenario:
        'Uma igreja cresce rapidamente, mas apenas um líder concentra todas as decisões, rejeita conselhos e ensina que os membros devem apenas assistir enquanto os “ungidos” realizam o ministério.',
      guidingQuestion:
        'Como Efésios 4:11–16 avalia esse modelo ministerial?',
      options: [
        {
          label: 'É o modelo ideal, pois evita que membros comuns cometam erros.',
          isBiblical: false,
          feedback:
            'Centralizar tudo impede o amadurecimento do Corpo e contradiz Efésios 4:12 e 4:16.',
        },
        {
          label: 'Contradiz Efésios 4:11–16, pois Cristo deu dons ministeriais para equipar todos os santos para o serviço, em mútua cooperação sob Cristo.',
          isBiblical: true,
          feedback:
            'Correto! A saúde da igreja segundo Efésios 4:16 depende da justa cooperação de cada junta e membro, equipados por líderes servidores.',
        },
        {
          label: 'Mostra que não deveria existir nenhum pastor ou mestre na igreja.',
          isBiblical: false,
          feedback:
            'O remédio para o autoritarismo não é eliminar os dons ministeriais, mas vivê-los segundo o padrão bíblico de humildade e equipamento.',
        },
      ],
      biblicalReference: 'Efésios 4:11–16',
    },
    themeQuiz: [
      {
        id: 'gtq-min-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Em Efésios 4:11–12, quem é chamado a realizar “o desempenho do serviço” após ser equipado pelos dons ministeriais?',
        options: [
          'Apenas os cinco oficiais listados.',
          'Todos os santos — ou seja, todo o povo de Deus no Corpo de Cristo.',
          'Somente quem possui formação acadêmica formal.',
          'Apenas os membros mais antigos.',
        ],
        correctIndex: 1,
        reference: 'Efésios 4:12',
        explanation:
          'Os ministérios de Efésios 4:11 existem para capacitar os santos (toda a igreja) a servirem na edificação do Corpo.',
        contextualization: 'Não há “plateia passiva” na visão bíblica de igreja.',
        competency: 'interpretacao',
      },
      {
        id: 'gtq-min-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Qual é o sinal de maturidade coletiva descrito em Efésios 4:13–15?',
        options: [
          'Unidade na fé e no pleno conhecimento de Cristo, estabilidade doutrinária e prática da verdade em amor.',
          'Competição entre ministérios para definir o título mais elevado.',
          'Dependência permanente de um único líder humano.',
          'Isolamento completo da sociedade.',
        ],
        correctIndex: 0,
        reference: 'Efésios 4:13–15',
        explanation:
          'Paulo descreve maturidade como crescimento conjunto em Cristo, firmeza na verdade e amor concreto.',
        contextualization: 'Cristo — nunca um líder humano — é a cabeça do Corpo.',
        competency: 'aplicacao',
      },
      {
        id: 'gtq-min-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Por que Efésios 2:20 é decisivo ao interpretar o papel de apóstolos e profetas hoje?',
        options: [
          'Porque mostra que o fundamento canônico das Escrituras já foi lançado uma vez por todas em Cristo; nenhum ministério atual está acima da Bíblia.',
          'Porque afirma que ninguém mais deve pregar o evangelho.',
          'Porque concede infalibilidade a qualquer líder moderno que adote esses títulos.',
          'Porque substitui o Novo Testamento por experiências subjetivas.',
        ],
        correctIndex: 0,
        reference: 'Efésios 2:20; Judas 3',
        explanation:
          'O fundamento apostólico-profético da revelação bíblica é único; toda liderança atual edifica sobre ele com submissão à Escritura.',
        contextualization: 'Clareza bíblica protege a igreja de autoritarismo religioso.',
        competency: 'compreensao',
      },
    ],
    conclusionSummary:
      'Efésios 4:11–16 mostra que Cristo equipa Sua igreja por meio de ministérios complementares — não para dominar o rebanho, mas para capacitar cada crente a servir com maturidade, firmeza na verdade e amor.',
    conclusionTakeaways: [
      'Dons ministeriais são vocações de serviço que equipam toda a igreja (Ef 4:12).',
      'Cristo é o único Cabeça do Corpo; todo ministro presta contas às Escrituras e à comunidade.',
      'A maturidade une firmeza doutrinária (“não levados por ventos de doutrina”) e “a verdade em amor” (Ef 4:14–15).',
    ],
  },

  {
    id: 'tema-outros',
    order: 4,
    title: 'Outros Dons e Manifestações nas Escrituras',
    shortTitle: 'Outros Dons (NT)',
    biblicalAnchor: '1 Co 12:28; 1 Pe 4:9–11; 1 Tm 2:1',
    subtitle: 'Administração, socorros, hospitalidade e intercessão — o panorama amplo da multiforme graça de Deus.',
    introduction:
      'Nenhuma lista do Novo Testamento pretende esgotar todas as formas pelas quais o Espírito Santo capacita a igreja. Ao lado de 1 Coríntios 12:8–10, Romanos 12 e Efésios 4, as Escrituras destacam dons vitais como administração e socorros (1 Co 12:28), hospitalidade (1 Pe 4:9–10) e intercessão fiel (1 Tm 2:1; Cl 4:12), além da síntese de 1 Pedro 4:10–11 (“dons da palavra e dons do serviço”) e do chamado pessoal de celibato ou casamento em 1 Coríntios 7:7.',
    biblicalFoundation: {
      keyPassages: ['1 Coríntios 12:28', '1 Pedro 4:9–11', '1 Coríntios 7:7', 'Colossenses 4:12'],
      contextOverview:
        'A variedade entre as listas bíblicas (nenhuma é idêntica à outra!) confirma que os autores inspirados apresentaram exemplos vivos da “multiforme graça de Deus” (1 Pe 4:10), e não um catálogo burocrático fechado.',
      theologicalFocus:
        'Qualquer capacitação exercida no Corpo — seja falar a Palavra, administrar, socorrer, hospedar ou interceder — tem um só alvo em 1 Pedro 4:11: que em todas as coisas Deus seja glorificado por meio de Jesus Cristo.',
    },
    giftIds: ['gs-administracao', 'gs-socorro', 'gs-hospitalidade', 'gs-intercessao'],
    crossThemeNote:
      'Panorama complementar do NT: Paulo também usa o termo “charisma” (dom da graça) em 1 Coríntios 7:7 ao falar do celibato e do casamento vividos para o Senhor, e Pedro resume todos os dons em dois grandes eixos em 1 Pedro 4:10–11: falar as palavras de Deus e servir na força que Deus supre.',
    comparisons: [
      {
        pairTitle: 'Administração (1 Co 12:28) × Liderança (Rm 12:8)',
        similarity: 'Ambas promovem ordem, visão clara e sustentabilidade na obra de Deus.',
        keyDifference:
          'A liderança foca especialmente em inspirar, cuidar e direcionar pessoas; a administração foca em organizar processos, estruturas, cronogramas e recursos com transparência.',
        biblicalAnchor: '1 Coríntios 12:28; Romanos 12:8',
      },
      {
        pairTitle: 'Socorros (1 Co 12:28) × Hospitalidade (1 Pe 4:9)',
        similarity: 'Ambas tornam o amor cristão palpável no cuidado cotidiano.',
        keyDifference:
          'Os socorros aliviam cargas práticas e urgências de irmãos e ministérios; a hospitalidade abre o lar, a mesa e o convívio para gerar pertencimento genuíno.',
        biblicalAnchor: '1 Coríntios 12:28; 1 Pedro 4:9',
      },
    ],
    discernmentExercise: {
      title: 'Exercício de discernimento — Listas abertas e fidelidade discreta',
      scenario:
        'Uma jovem cristã sente-se desanimada por achar que “não tem nenhum dom espiritual”, pois não se identifica com pregação pública, embora organize com zelo as ações solidárias, receba visitantes com calor humano e ore fielmente pelos irmãos.',
      guidingQuestion:
        'Como 1 Coríntios 12:28 e 1 Pedro 4:9–11 iluminam essa situação?',
      options: [
        {
          label: 'Confirmar que só existem dons espirituais no púlpito.',
          isBiblical: false,
          feedback:
            'As Escrituras desmentem essa ideia em 1 Coríntios 12:14–28 e 1 Pedro 4:10–11.',
        },
        {
          label: 'Mostrar pelas Escrituras que socorros, administração, hospitalidade e intercessão são expressões preciosas da multiforme graça de Deus no Corpo.',
          isBiblical: true,
          feedback:
            'Exato! O Espírito capacita a igreja de maneiras ricas e diversas — muitos membros essenciais atuam longe dos microfones e são indispensáveis ao Corpo (1 Co 12:22).',
        },
        {
          label: 'Aplicar um teste automático para definir um rótulo definitivo para ela.',
          isBiblical: false,
          feedback:
            'Testes automáticos reduzem a ação soberana do Espírito a perfis psicológicos; o discernimento acontece na Palavra, no serviço prático e na comunhão com a igreja.',
        },
      ],
      biblicalReference: '1 Coríntios 12:22–28; 1 Pedro 4:9–11',
    },
    themeQuiz: [
      {
        id: 'gtq-out-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Por que as listas de dons em 1 Coríntios 12, Romanos 12, Efésios 4 e 1 Pedro 4 não são idênticas entre si?',
        options: [
          'Porque os apóstolos se contradisseram.',
          'Porque são listas exemplificativas da multiforme graça de Deus adaptadas às necessidades de cada igreja, e não um catálogo fechado.',
          'Porque apenas uma dessas listas vale para a igreja.',
          'Porque os dons mudam de nome sem significado.',
        ],
        correctIndex: 1,
        reference: '1 Pedro 4:10; 1 Coríntios 12:4–6',
        explanation:
          'Cada passagem destaca exemplos reais da graça multiforme de Deus conforme o contexto pastoral da carta.',
        contextualization: 'Isso liberta a igreja de visões estreitas que desprezam serviços discretos.',
        competency: 'interpretacao',
      },
      {
        id: 'gtq-out-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Em quais dois grandes eixos 1 Pedro 4:11 sintetiza o exercício de todos os dons espirituais?',
        options: [
          'Liderar e ser liderado.',
          'Falar (segundo as palavras de Deus) e servir (na força que Deus supre), para que Deus seja glorificado.',
          'Estudar sozinho e debater em público.',
          'Administrar finanças e viajar em missões.',
        ],
        correctIndex: 1,
        reference: '1 Pedro 4:10–11',
        explanation:
          'Pedro resume magistralmente todos os dons em ministérios da Palavra e ministérios de Serviço — ambos exercidos para a glória de Deus.',
        contextualization: 'Palavra e Serviço caminham lado a lado na missão da igreja.',
        competency: 'aplicacao',
      },
      {
        id: 'gtq-out-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'O que Paulo afirma em 1 Coríntios 12:22 sobre os membros do Corpo que parecem menos visíveis?',
        options: [
          'Que são dispensáveis para a saúde da congregação.',
          'Que são muito mais necessários — Deus estruturou o Corpo valorizando cada membro.',
          'Que devem aguardar um cargo público para ter valor.',
          'Que só servem em emergências.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 12:22–25',
        explanation:
          'Paulo corrige o elitismo espiritual: membros discretos (socorros, intercessão, hospitalidade, administração) são vitais para a saúde do Corpo.',
        contextualization: 'Honrar quem serve nos bastidores fortalece a unidade cristã.',
        competency: 'compreensao',
      },
    ],
    conclusionSummary:
      'A variedade das listas bíblicas celebra a “multiforme graça de Deus” (1 Pe 4:10). Administração, socorros, hospitalidade e intercessão mostram que o Espírito age com poder tanto na proclamação quanto no cuidado fiel e discreto do dia a dia.',
    conclusionTakeaways: [
      'As listas de dons do Novo Testamento são representativas, não exaustivas.',
      'Serviços discretos como socorros, administração, hospitalidade e intercessão são indispensáveis ao Corpo (1 Co 12:22, 28).',
      'Todo dom — da Palavra ou do Serviço — existe para servir uns aos outros e glorificar a Deus em Cristo (1 Pe 4:10–11).',
    ],
  },
];

export const GIFT_THEME_BY_ID: ReadonlyMap<GiftThemeId, GiftThemeJourney> = new Map(
  GIFT_THEMES.map((t) => [t.id, t]),
);

/**
 * Canonical QuizQuestion catalog for every gift & theme quiz so Adaptive Review
 * and quiz attempts can reference and review any "Não sei" or wrong answer seamlessly.
 */
export const ALL_GIFT_QUIZ_QUESTIONS: QuizQuestion[] = [
  ...GIFT_FULL_STUDIES.flatMap((gift) =>
    gift.step6Quiz.map((q) => toCanonicalGiftQuizQuestion(gift.name, q)),
  ),
  ...GIFT_THEMES.flatMap((theme) =>
    theme.themeQuiz.map((q) => toCanonicalGiftQuizQuestion(theme.shortTitle, q)),
  ),
];

export const GIFT_QUIZ_QUESTION_BY_ID: ReadonlyMap<string, QuizQuestion> = new Map(
  ALL_GIFT_QUIZ_QUESTIONS.map((q) => [q.id, q]),
);

export function getThemeGifts(themeId: GiftThemeId): GiftFullStudy[] {
  const theme = GIFT_THEME_BY_ID.get(themeId);
  if (!theme) return [];
  return theme.giftIds
    .map((id) => GIFT_STUDY_BY_ID.get(id))
    .filter((g): g is GiftFullStudy => Boolean(g));
}

export function getAdjacentGiftsInTheme(giftId: string): {
  theme: GiftThemeJourney | null;
  index: number;
  total: number;
  prevGift: GiftFullStudy | null;
  nextGift: GiftFullStudy | null;
} {
  const gift = GIFT_STUDY_BY_ID.get(giftId);
  if (!gift) {
    return { theme: null, index: -1, total: 0, prevGift: null, nextGift: null };
  }
  const theme = GIFT_THEME_BY_ID.get(gift.themeId) ?? null;
  if (!theme) {
    return { theme: null, index: -1, total: 0, prevGift: null, nextGift: null };
  }
  const index = theme.giftIds.indexOf(giftId);
  const prevId = index > 0 ? theme.giftIds[index - 1] : null;
  const nextId = index >= 0 && index < theme.giftIds.length - 1 ? theme.giftIds[index + 1] : null;
  return {
    theme,
    index,
    total: theme.giftIds.length,
    prevGift: prevId ? GIFT_STUDY_BY_ID.get(prevId) ?? null : null,
    nextGift: nextId ? GIFT_STUDY_BY_ID.get(nextId) ?? null : null,
  };
}

// ============================================================================
// PURE PERSISTENCE, NORMALIZATION, MIGRATION & MERGE HELPERS
// ============================================================================

export function createEmptyGiftsProgress(): GiftsProgressState {
  return {
    byGiftId: {},
    completedThemeIds: [],
    completedThemeQuizIds: [],
  };
}

const VALID_THEME_IDS = new Set<string>(GIFT_THEMES.map((t) => t.id));
const VALID_GIFT_IDS = new Set<string>(GIFT_FULL_STUDIES.map((g) => g.id));

function clampStep(step: unknown): number {
  if (typeof step !== 'number' || !Number.isFinite(step)) return 0;
  return Math.max(0, Math.min(TOTAL_GIFT_STEPS - 1, Math.floor(step)));
}

export function normalizeGiftsProgress(
  raw?: Partial<GiftsProgressState> | null,
  rewardedActionIds?: readonly string[],
): GiftsProgressState {
  const byGiftId: Record<string, GiftItemProgress> = {};
  const rawMap =
    raw?.byGiftId && typeof raw.byGiftId === 'object' && !Array.isArray(raw.byGiftId)
      ? raw.byGiftId
      : {};

  for (const [giftId, entry] of Object.entries(rawMap)) {
    if (!VALID_GIFT_IDS.has(giftId) || !entry || typeof entry !== 'object') continue;
    const status: GiftStudyStatus =
      entry.status === 'completed' || entry.status === 'in_progress' || entry.status === 'not_started'
        ? entry.status
        : 'not_started';
    const currentStep = clampStep(entry.currentStep);
    const visitedSet = new Set<number>([currentStep]);
    if (Array.isArray(entry.visitedSteps)) {
      for (const s of entry.visitedSteps) {
        if (typeof s === 'number' && Number.isFinite(s) && s >= 0 && s < TOTAL_GIFT_STEPS) {
          visitedSet.add(Math.floor(s));
        }
      }
    }
    const quizAnswers: Record<string, number | 'idk'> = {};
    if (entry.quizAnswers && typeof entry.quizAnswers === 'object' && !Array.isArray(entry.quizAnswers)) {
      for (const [qId, ans] of Object.entries(entry.quizAnswers)) {
        if (typeof qId !== 'string' || qId.length > 64) continue;
        if (ans === 'idk') {
          quizAnswers[qId] = 'idk';
        } else if (typeof ans === 'number' && Number.isInteger(ans) && ans >= 0 && ans <= 3) {
          quizAnswers[qId] = ans;
        }
      }
    }
    byGiftId[giftId] = {
      status,
      currentStep,
      visitedSteps: Array.from(visitedSet).sort((a, b) => a - b),
      quizAnswers,
      quizCompleted: Boolean(entry.quizCompleted),
      startedAtIso: typeof entry.startedAtIso === 'string' ? entry.startedAtIso.slice(0, 40) : undefined,
      completedAtIso: typeof entry.completedAtIso === 'string' ? entry.completedAtIso.slice(0, 40) : undefined,
      updatedAtIso:
        typeof entry.updatedAtIso === 'string' && entry.updatedAtIso.trim()
          ? entry.updatedAtIso.slice(0, 40)
          : new Date().toISOString(),
    };
  }

  // Reconcile any gift/theme completions already registered in rewardedActionIds
  const completedThemeSet = new Set<GiftThemeId>(
    (Array.isArray(raw?.completedThemeIds) ? raw!.completedThemeIds : []).filter((id): id is GiftThemeId =>
      VALID_THEME_IDS.has(id),
    ),
  );
  const completedThemeQuizSet = new Set<GiftThemeId>(
    (Array.isArray(raw?.completedThemeQuizIds) ? raw!.completedThemeQuizIds : []).filter(
      (id): id is GiftThemeId => VALID_THEME_IDS.has(id),
    ),
  );

  for (const actionKey of rewardedActionIds ?? []) {
    if (actionKey.startsWith('study:gift_study:')) {
      const gId = actionKey.slice('study:gift_study:'.length);
      if (VALID_GIFT_IDS.has(gId) && byGiftId[gId]?.status !== 'completed') {
        const existing = byGiftId[gId];
        byGiftId[gId] = {
          status: 'completed',
          currentStep: TOTAL_GIFT_STEPS - 1,
          visitedSteps: [0, 1, 2, 3, 4, 5, 6],
          quizAnswers: existing?.quizAnswers ?? {},
          quizCompleted: existing?.quizCompleted ?? true,
          startedAtIso: existing?.startedAtIso,
          completedAtIso: existing?.completedAtIso ?? existing?.updatedAtIso ?? new Date().toISOString(),
          updatedAtIso: existing?.updatedAtIso ?? new Date().toISOString(),
        };
      }
    } else if (actionKey.startsWith('study:gift_theme:')) {
      const tId = actionKey.slice('study:gift_theme:'.length) as GiftThemeId;
      if (VALID_THEME_IDS.has(tId)) {
        completedThemeSet.add(tId);
      }
    }
  }

  const lastVisitedThemeId =
    raw?.lastVisitedThemeId && VALID_THEME_IDS.has(raw.lastVisitedThemeId)
      ? raw.lastVisitedThemeId
      : undefined;
  const lastVisitedGiftId =
    raw?.lastVisitedGiftId && VALID_GIFT_IDS.has(raw.lastVisitedGiftId)
      ? raw.lastVisitedGiftId
      : undefined;

  return {
    byGiftId,
    completedThemeIds: Array.from(completedThemeSet),
    completedThemeQuizIds: Array.from(completedThemeQuizSet),
    lastVisitedThemeId,
    lastVisitedGiftId,
  };
}

export function getGiftStudyStatus(
  progress: GiftsProgressState | undefined,
  giftId: string,
): GiftStudyStatus {
  return progress?.byGiftId?.[giftId]?.status ?? 'not_started';
}

export function getGiftItemProgress(
  progress: GiftsProgressState | undefined,
  giftId: string,
): GiftItemProgress | null {
  return progress?.byGiftId?.[giftId] ?? null;
}

export function visitGiftStep(
  progress: GiftsProgressState | undefined,
  giftId: string,
  stepIndex: number,
  nowIso: string = new Date().toISOString(),
): { next: GiftsProgressState; isFirstStart: boolean } {
  const base = normalizeGiftsProgress(progress);
  const gift = GIFT_STUDY_BY_ID.get(giftId);
  if (!gift) return { next: base, isFirstStart: false };

  const clamped = clampStep(stepIndex);
  const existing = base.byGiftId[giftId];
  const isFirstStart = !existing || existing.status === 'not_started';
  const visitedSet = new Set<number>(existing?.visitedSteps ?? []);
  visitedSet.add(clamped);

  const nextEntry: GiftItemProgress = {
    status: existing?.status === 'completed' ? 'completed' : 'in_progress',
    currentStep: clamped,
    visitedSteps: Array.from(visitedSet).sort((a, b) => a - b),
    quizAnswers: existing?.quizAnswers ?? {},
    quizCompleted: existing?.quizCompleted ?? false,
    startedAtIso: existing?.startedAtIso ?? nowIso,
    completedAtIso: existing?.completedAtIso,
    updatedAtIso: nowIso,
  };

  return {
    isFirstStart,
    next: {
      ...base,
      byGiftId: {
        ...base.byGiftId,
        [giftId]: nextEntry,
      },
      lastVisitedThemeId: gift.themeId,
      lastVisitedGiftId: giftId,
    },
  };
}

export function saveGiftQuizAnswer(
  progress: GiftsProgressState | undefined,
  giftId: string,
  questionId: string,
  answer: number | 'idk',
  nowIso: string = new Date().toISOString(),
): { next: GiftsProgressState; quizJustCompleted: boolean; correctCount: number; idkCount: number } {
  const base = normalizeGiftsProgress(progress);
  const gift = GIFT_STUDY_BY_ID.get(giftId);
  if (!gift) return { next: base, quizJustCompleted: false, correctCount: 0, idkCount: 0 };

  const existing = base.byGiftId[giftId];
  const nextAnswers: Record<string, number | 'idk'> = {
    ...(existing?.quizAnswers ?? {}),
    [questionId]: answer,
  };

  const allAnswered = gift.step6Quiz.every((q) => nextAnswers[q.id] !== undefined);
  const quizJustCompleted = allAnswered && !existing?.quizCompleted;

  let correctCount = 0;
  let idkCount = 0;
  for (const q of gift.step6Quiz) {
    const a = nextAnswers[q.id];
    if (a === 'idk') idkCount += 1;
    else if (a === q.correctIndex) correctCount += 1;
  }

  const visitedSet = new Set<number>(existing?.visitedSteps ?? [0]);
  visitedSet.add(5); // Step 6 (index 5)

  const nextEntry: GiftItemProgress = {
    status: existing?.status === 'completed' ? 'completed' : 'in_progress',
    currentStep: existing?.currentStep ?? 5,
    visitedSteps: Array.from(visitedSet).sort((a, b) => a - b),
    quizAnswers: nextAnswers,
    quizCompleted: Boolean(existing?.quizCompleted || allAnswered),
    startedAtIso: existing?.startedAtIso ?? nowIso,
    completedAtIso: existing?.completedAtIso,
    updatedAtIso: nowIso,
  };

  return {
    quizJustCompleted,
    correctCount,
    idkCount,
    next: {
      ...base,
      byGiftId: {
        ...base.byGiftId,
        [giftId]: nextEntry,
      },
      lastVisitedThemeId: gift.themeId,
      lastVisitedGiftId: giftId,
    },
  };
}

export function completeGiftStudyProgress(
  progress: GiftsProgressState | undefined,
  giftId: string,
  nowIso: string = new Date().toISOString(),
): { next: GiftsProgressState; wasAlreadyCompleted: boolean; themeJustCompleted: boolean } {
  const base = normalizeGiftsProgress(progress);
  const gift = GIFT_STUDY_BY_ID.get(giftId);
  if (!gift) {
    return { next: base, wasAlreadyCompleted: false, themeJustCompleted: false };
  }

  const existing = base.byGiftId[giftId];
  const wasAlreadyCompleted = existing?.status === 'completed';

  const visitedSet = new Set<number>(existing?.visitedSteps ?? [0]);
  visitedSet.add(6);

  const nextByGiftId: Record<string, GiftItemProgress> = {
    ...base.byGiftId,
    [giftId]: {
      status: 'completed',
      currentStep: TOTAL_GIFT_STEPS - 1,
      visitedSteps: Array.from(visitedSet).sort((a, b) => a - b),
      quizAnswers: existing?.quizAnswers ?? {},
      quizCompleted: existing?.quizCompleted ?? false,
      startedAtIso: existing?.startedAtIso ?? nowIso,
      completedAtIso: existing?.completedAtIso ?? nowIso,
      updatedAtIso: nowIso,
    },
  };

  const theme = GIFT_THEME_BY_ID.get(gift.themeId);
  const allGiftsInThemeDone = theme
    ? theme.giftIds.every((id) => nextByGiftId[id]?.status === 'completed')
    : false;
  const alreadyCompletedTheme = base.completedThemeIds.includes(gift.themeId);
  const themeJustCompleted = Boolean(allGiftsInThemeDone && !alreadyCompletedTheme);

  const nextCompletedThemeIds = themeJustCompleted
    ? [...base.completedThemeIds, gift.themeId]
    : base.completedThemeIds;

  return {
    wasAlreadyCompleted,
    themeJustCompleted,
    next: {
      ...base,
      byGiftId: nextByGiftId,
      completedThemeIds: nextCompletedThemeIds,
      lastVisitedThemeId: gift.themeId,
      lastVisitedGiftId: giftId,
    },
  };
}

export function markThemeQuizCompleted(
  progress: GiftsProgressState | undefined,
  themeId: GiftThemeId,
): { next: GiftsProgressState; wasAlreadyCompleted: boolean } {
  const base = normalizeGiftsProgress(progress);
  const wasAlreadyCompleted = base.completedThemeQuizIds.includes(themeId);
  if (wasAlreadyCompleted) {
    return { next: base, wasAlreadyCompleted: true };
  }
  return {
    wasAlreadyCompleted: false,
    next: {
      ...base,
      completedThemeQuizIds: [...base.completedThemeQuizIds, themeId],
      lastVisitedThemeId: themeId,
    },
  };
}

export function markThemeJourneyCompleted(
  progress: GiftsProgressState | undefined,
  themeId: GiftThemeId,
): { next: GiftsProgressState; wasAlreadyCompleted: boolean } {
  const base = normalizeGiftsProgress(progress);
  const wasAlreadyCompleted = base.completedThemeIds.includes(themeId);
  if (wasAlreadyCompleted) {
    return { next: base, wasAlreadyCompleted: true };
  }
  return {
    wasAlreadyCompleted: false,
    next: {
      ...base,
      completedThemeIds: [...base.completedThemeIds, themeId],
      lastVisitedThemeId: themeId,
    },
  };
}

export interface ThemeJourneySummary {
  themeId: GiftThemeId;
  totalGifts: number;
  completedGifts: number;
  inProgressGifts: number;
  notStartedGifts: number;
  percent: number;
  themeQuizCompleted: boolean;
  themeCompleted: boolean;
  continueGiftId: string | null;
}

export function getThemeJourneySummary(
  progress: GiftsProgressState | undefined,
  themeId: GiftThemeId,
): ThemeJourneySummary {
  const theme = GIFT_THEME_BY_ID.get(themeId);
  if (!theme) {
    return {
      themeId,
      totalGifts: 0,
      completedGifts: 0,
      inProgressGifts: 0,
      notStartedGifts: 0,
      percent: 0,
      themeQuizCompleted: false,
      themeCompleted: false,
      continueGiftId: null,
    };
  }

  let completedGifts = 0;
  let inProgressGifts = 0;
  let notStartedGifts = 0;
  let firstInProgress: string | null = null;
  let firstNotStarted: string | null = null;

  for (const gId of theme.giftIds) {
    const st = getGiftStudyStatus(progress, gId);
    if (st === 'completed') {
      completedGifts += 1;
    } else if (st === 'in_progress') {
      inProgressGifts += 1;
      if (!firstInProgress) firstInProgress = gId;
    } else {
      notStartedGifts += 1;
      if (!firstNotStarted) firstNotStarted = gId;
    }
  }

  const totalGifts = theme.giftIds.length;
  const percent = totalGifts > 0 ? Math.round((completedGifts / totalGifts) * 100) : 0;
  const themeQuizCompleted = Boolean(progress?.completedThemeQuizIds?.includes(themeId));
  const themeCompleted =
    Boolean(progress?.completedThemeIds?.includes(themeId)) ||
    (totalGifts > 0 && completedGifts === totalGifts);

  return {
    themeId,
    totalGifts,
    completedGifts,
    inProgressGifts,
    notStartedGifts,
    percent,
    themeQuizCompleted,
    themeCompleted,
    continueGiftId: firstInProgress ?? firstNotStarted ?? theme.giftIds[0] ?? null,
  };
}

export interface OverallGiftsSummary {
  totalGifts: number;
  completedGifts: number;
  inProgressGifts: number;
  startedGifts: number;
  completedQuizzes: number;
  totalThemes: number;
  completedThemes: number;
  percent: number;
  resumeGiftId: string | null;
  resumeThemeId: GiftThemeId | null;
}

export function getOverallGiftsSummary(
  progress: GiftsProgressState | undefined,
): OverallGiftsSummary {
  const norm = normalizeGiftsProgress(progress);
  let completedGifts = 0;
  let inProgressGifts = 0;
  let completedQuizzes = 0;
  let latestInProgress: { giftId: string; updatedAt: string } | null = null;

  for (const g of GIFT_FULL_STUDIES) {
    const entry = norm.byGiftId[g.id];
    if (!entry) continue;
    if (entry.status === 'completed') completedGifts += 1;
    else if (entry.status === 'in_progress') {
      inProgressGifts += 1;
      if (!latestInProgress || entry.updatedAtIso >= latestInProgress.updatedAt) {
        latestInProgress = { giftId: g.id, updatedAt: entry.updatedAtIso };
      }
    }
    if (entry.quizCompleted) completedQuizzes += 1;
  }

  const completedThemes = GIFT_THEMES.filter(
    (t) => getThemeJourneySummary(norm, t.id).themeCompleted,
  ).length;

  const totalGifts = GIFT_FULL_STUDIES.length;
  const percent = totalGifts > 0 ? Math.round((completedGifts / totalGifts) * 100) : 0;

  let resumeGiftId: string | null = latestInProgress?.giftId ?? null;
  if (!resumeGiftId && norm.lastVisitedGiftId) {
    const st = getGiftStudyStatus(norm, norm.lastVisitedGiftId);
    if (st === 'in_progress') resumeGiftId = norm.lastVisitedGiftId;
  }
  const resumeGift = resumeGiftId ? GIFT_STUDY_BY_ID.get(resumeGiftId) : null;
  const resumeThemeId: GiftThemeId | null =
    resumeGift?.themeId ?? norm.lastVisitedThemeId ?? null;

  return {
    totalGifts,
    completedGifts,
    inProgressGifts,
    startedGifts: completedGifts + inProgressGifts,
    completedQuizzes,
    totalThemes: GIFT_THEMES.length,
    completedThemes,
    percent,
    resumeGiftId,
    resumeThemeId,
  };
}

/**
 * Deterministic merge for 3-way conflict resolution (conflictResolver.ts).
 * Always preserves the highest completion status, union of visited steps,
 * union of quiz answers, and union of completed themes.
 */
export function mergeGiftsProgressStates(
  remoteInput: GiftsProgressState | undefined,
  localInput: GiftsProgressState | undefined,
): GiftsProgressState {
  const remote = normalizeGiftsProgress(remoteInput);
  const local = normalizeGiftsProgress(localInput);

  const keys = new Set<string>([
    ...Object.keys(remote.byGiftId),
    ...Object.keys(local.byGiftId),
  ]);

  const byGiftId: Record<string, GiftItemProgress> = {};
  for (const gId of keys) {
    const r = remote.byGiftId[gId];
    const l = local.byGiftId[gId];
    if (r && !l) {
      byGiftId[gId] = r;
      continue;
    }
    if (l && !r) {
      byGiftId[gId] = l;
      continue;
    }
    if (r && l) {
      const isCompleted = r.status === 'completed' || l.status === 'completed';
      const winner = l.updatedAtIso >= r.updatedAtIso ? l : r;
      const visitedSteps = Array.from(new Set([...r.visitedSteps, ...l.visitedSteps])).sort(
        (a, b) => a - b,
      );
      const quizAnswers: Record<string, number | 'idk'> = {
        ...r.quizAnswers,
        ...l.quizAnswers,
      };
      const earliestStart =
        l.startedAtIso && r.startedAtIso
          ? l.startedAtIso <= r.startedAtIso
            ? l.startedAtIso
            : r.startedAtIso
          : l.startedAtIso ?? r.startedAtIso;

      byGiftId[gId] = {
        status: isCompleted ? 'completed' : 'in_progress',
        currentStep: isCompleted ? TOTAL_GIFT_STEPS - 1 : winner.currentStep,
        visitedSteps,
        quizAnswers,
        quizCompleted: Boolean(r.quizCompleted || l.quizCompleted),
        startedAtIso: earliestStart,
        completedAtIso: isCompleted
          ? (l.completedAtIso ?? r.completedAtIso ?? winner.updatedAtIso)
          : undefined,
        updatedAtIso: winner.updatedAtIso,
      };
    }
  }

  return {
    byGiftId,
    completedThemeIds: Array.from(
      new Set<GiftThemeId>([...remote.completedThemeIds, ...local.completedThemeIds]),
    ),
    completedThemeQuizIds: Array.from(
      new Set<GiftThemeId>([...remote.completedThemeQuizIds, ...local.completedThemeQuizIds]),
    ),
    lastVisitedThemeId: local.lastVisitedThemeId ?? remote.lastVisitedThemeId,
    lastVisitedGiftId: local.lastVisitedGiftId ?? remote.lastVisitedGiftId,
  };
}
