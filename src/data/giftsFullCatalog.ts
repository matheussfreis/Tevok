import type { GiftFullStudy } from './giftsThemesTypes';

/**
 * Complete 24-gift biblical study catalog organized into 4 thematic journeys.
 * Every gift has 7 progressive, concise, biblically grounded steps and 3 contextual
 * quiz questions (interpretation, application, discernment) supporting "Não sei".
 *
 * Strict theological guardrails:
 * - Zero automated gift diagnosis.
 * - Spiritual gifts are sovereignly distributed by the Spirit (1 Co 12:11), never
 *   simply acquired by training nor expected identically from every believer.
 * - Never conflates Spiritual Gifts, Ministerial Gifts, Natural Abilities, Fruit
 *   of the Spirit, or Christian Virtues.
 */

const GUARDRAIL_MANIFESTATION =
  'Os dons de manifestação são distribuídos soberanamente pelo Espírito Santo como lhe apraz (1 Co 12:11). Nenhum cristão conquista um dom espiritual apenas por técnicas humanas, nem todos os cristãos manifestam os mesmos dons; o que todos são chamados a cultivar é o Fruto do Espírito e o amor (1 Co 13).';

const GUARDRAIL_SERVICE =
  'Ainda que o preparo bíblico e a organização amadureçam o serviço, o dom espiritual continua sendo graça concedida pelo Espírito (Rm 12:6). Servir a Deus com fidelidade é vocação de todos os crentes, mas a medida e o dom específico variam segundo a sabedoria soberana de Deus.';

const GUARDRAIL_MINISTERIAL =
  'Os dons ministeriais de Efésios 4:11 são concedidos por Cristo para equipar a igreja — não são títulos de superioridade nem resultados de mera promoção humana. A formação bíblica prepara o caráter e a clareza, mas o chamado e a capacitação pertencem ao Senhor da igreja.';

export const GIFT_FULL_STUDIES: GiftFullStudy[] = [
  // =========================================================================
  // TEMA 1: DONS DE MANIFESTAÇÃO DO ESPÍRITO — 1 CORÍNTIOS 12:4–11 (9 dons)
  // =========================================================================
  {
    id: 'g-sabedoria',
    themeId: 'tema-manifestacao',
    name: 'Palavra de sabedoria',
    shortReference: '1 Co 12:8',
    subtitle: 'Aplicação lúcida da verdade divina em dilemas concretos da comunidade.',
    step1Knowing: {
      whatIs:
        'A palavra de sabedoria é uma capacitação concedida pelo Espírito Santo para discernir e comunicar como aplicar a verdade de Deus em uma situação específica, delicada ou complexa.',
      purpose:
        'Conduzir pessoas e igrejas a decisões coerentes com o evangelho, promovendo paz, justiça e fidelidade quando os caminhos parecem confusos.',
      churchImportance:
        'Protege a comunidade de reações impulsivas, divisões desnecessárias e escolhas imprudentes, ajudando o Corpo a caminhar com serenidade e propósito.',
      distinctionsVsSimilar:
        'Difere da sabedoria humana geral ou escolaridade (habilidade natural) e também da palavra de conhecimento: enquanto o conhecimento esclarece fatos ou verdades, a sabedoria mostra como aplicá-los com retidão no momento certo.',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:8', 'Atos 15:13–21', 'Atos 6:1–7', 'Tiago 3:17'],
      passageContext:
        'Em 1 Coríntios 12, Paulo escreve a uma igreja dividida que supervalorizava manifestações chamativas. Ele abre a lista em 12:8 justamente pela palavra de sabedoria, destacando que toda manifestação visa o bem comum (12:7).',
      occurrencesExplanation:
        'A expressão grega “logos sophias” (palavra de sabedoria) aparece explicitamente em 1 Co 12:8 e ecoa a promessa de Jesus em Lucas 21:15 de conceder boca e sabedoria diante de crises.',
      biblicalExamples: [
        {
          reference: 'Atos 6:1–7',
          summary:
            'Os apóstolos propõem a escolha de sete homens cheios do Espírito para cuidar das viúvas, preservando tanto a assistência quanto o ministério da Palavra.',
        },
        {
          reference: 'Atos 15:13–21',
          summary:
            'No Concílio de Jerusalém, Tiago articula as Escrituras e a graça de Deus para propor uma resolução pacificadora entre cristãos judeus e gentios.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece em conselhos prudentes, mediação de conflitos e respostas fiéis sob pressão, sempre ancoradas no caráter de Deus e nas Escrituras.',
      edificationPurpose:
        'Traz clareza serena, desfaz tensões e orienta passos práticos que honram a Cristo e cuidam das pessoas envolvidas.',
      responsibleExercise:
        'Compartilhar o conselho com mansidão e humildade, aberto ao exame bíblico e à confirmação de outros irmãos maduros — nunca impondo obediência cega.',
      cautionsAndLimits:
        'Nunca usar o nome de Deus para validar opiniões pessoais, manipular escolhas alheias ou silenciar perguntas legítimas.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 1 Coríntios 12–14 junto com Tiago 3:13–18 e Provérbios. Observe se a orientação recebida é pura, pacífica, imparcial e coerente com a Escritura.',
      principlesOfLoveAndOrder:
        'A verdadeira sabedoria vinda do alto nunca alimenta vaidade, competição ou desprezo pelos mais simples (1 Co 13:4–5; Tg 3:17).',
      reflectiveQuestions: [
        'O conselho que ofereço ou ouço está plenamente alinhado aos princípios claros das Escrituras?',
        'Essa direção gera paz e responsabilidade ou cria dependência emocional de uma pessoa?',
        'Tenho humildade para aceitar correção quando irmãos maduros enxergam outro ângulo bíblico?',
      ],
      matureCounselGuidance:
        'Decisões importantes jamais devem depender de uma única impressão isolada; compartilhe dúvidas com pastores, presbíteros ou irmãos maduros na fé (Pv 15:22).',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Medite continuamente nos Evangelhos, em Provérbios e nas cartas paulinas para formar uma mente moldada pela cosmovisão bíblica.',
      preparationPractices: [
        'Ouvir atentamente todos os lados antes de emitir qualquer parecer (Pv 18:13).',
        'Comparar dilemas contemporâneos com princípios sólidos de toda a Escritura.',
        'Orar pedindo sabedoria com humildade (Tg 1:5), sem presumir infalibilidade.',
      ],
      avoidingExcesses:
        'Evite tanto o autoritarismo (“Deus me deu a única resposta”) quanto a passividade que recusa buscar direção bíblica nos momentos difíceis.',
      servingOthers:
        'Coloque a escuta e a lucidez a serviço de famílias, equipes e jovens que precisam pensar com calma à luz da Palavra.',
      theologicalGuardrail: GUARDRAIL_MANIFESTATION,
    },
    step6Quiz: [
      {
        id: 'gq-sab-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Em 1 Coríntios 12:7–8, qual é a finalidade declarada por Paulo para a palavra de sabedoria e demais manifestações?',
        options: [
          'O bem comum e a edificação de toda a igreja.',
          'Provar quem possui maior status espiritual na comunidade.',
          'Substituir o estudo sistemático das Escrituras.',
          'Garantir sucesso financeiro individual.',
        ],
        correctIndex: 0,
        reference: '1 Coríntios 12:7–8',
        explanation:
          'Paulo afirma expressamente em 1 Co 12:7 que a manifestação do Espírito é concedida a cada um visando o bem comum (“para o que for útil”).',
        contextualization: 'Nenhum dom existe para autopromoção; todos servem ao Corpo de Cristo.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-sab-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Como o episódio de Atos 6:1–7 ilustra a aplicação responsável de sabedoria na igreja?',
        options: [
          'Os apóstolos ignoraram a queixa para focar apenas em pregação.',
          'Propuseram uma solução justa e organizada que cuidou das viúvas sem abandonar a Palavra.',
          'Decidiram tudo em segredo sem ouvir a congregação.',
          'Proibiram a assistência social dentro da comunidade.',
        ],
        correctIndex: 1,
        reference: 'Atos 6:1–7',
        explanation:
          'A sabedoria prática em Atos 6 uniu cuidado concreto com as viúvas, transparência comunitária e preservação do ministério da Palavra e da oração.',
        contextualization: 'Sabedoria bíblica resolve tensões protegendo pessoas e prioridades espirituais.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-sab-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual sinal bíblico ajuda a discernir se um conselho reflete sabedoria do alto segundo Tiago 3:17?',
        options: [
          'É imposto com tom agressivo e recusa qualquer questionamento.',
          'É puro, pacífico, moderado, tratável e cheio de misericórdia.',
          'Promete resultados imediatos sem esforço nem ética.',
          'Depende exclusivamente de sonhos secretos não confirmados pela Bíblia.',
        ],
        correctIndex: 1,
        reference: 'Tiago 3:17',
        explanation:
          'Tiago 3:17 define a sabedoria vinda do alto como pura, pacífica, indulgente, tratável, plena de misericórdia e sem hipocrisia.',
        contextualization: 'O caráter e o fruto da orientação revelam se ela ecoa o Espírito de Deus.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'A palavra de sabedoria aplica a verdade bíblica com lucidez, paz e humildade em decisões concretas, sempre para o bem comum da igreja.',
      finalReflection:
        'Em qual decisão atual você precisa desacelerar, orar e ouvir a Escritura e conselheiros maduros antes de agir?',
      furtherStudyReferences: ['1 Coríntios 12:1–11', 'Tiago 3:13–18', 'Atos 15:1–29', 'Provérbios 2:1–11'],
    },
  },

  {
    id: 'g-conhecimento',
    themeId: 'tema-manifestacao',
    name: 'Palavra de conhecimento',
    shortReference: '1 Co 12:8',
    subtitle: 'Compreensão precisa da verdade ou de uma realidade concreta para edificar e consolar.',
    step1Knowing: {
      whatIs:
        'A palavra de conhecimento (ou ciência) é a capacitação concedida pelo Espírito para compreender e comunicar verdades reveladas ou percepções específicas voltadas à edificação e ao cuidado da igreja.',
      purpose:
        'Esclarecer o entendimento bíblico, revelar cuidado pastoral oportuno e ajudar a comunidade a agir com sensibilidade e verdade.',
      churchImportance:
        'Fortalece a convicção na fidelidade de Deus e combate tanto a ignorância doutrinária quanto a frieza diante das necessidades reais das pessoas.',
      distinctionsVsSimilar:
        'Não se confunde com curiosidade invasiva nem com mero acúmulo acadêmico (habilidade natural). Enquanto a sabedoria orienta o que fazer, o conhecimento traz luz sobre o que é verdadeiro ou relevante compreender.',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:8', '1 Coríntios 13:2, 8–9', 'Atos 5:1–11', 'João 1:47–50'],
      passageContext:
        'Paulo menciona “logos gnoseos” logo após a palavra de sabedoria em 1 Co 12:8. Nos capítulos 8 e 13, ele lembra que o conhecimento sem amor ensoberbece e que hoje conhecemos em parte.',
      occurrencesExplanation:
        'Diferentes tradições cristãs destacam aspectos complementares desse dom: algumas enfatizam a percepção pontual concedida pelo Espírito em situações concretas; outras destacam a capacidade iluminada de articular verdades bíblicas com clareza. Ambas concordam que toda expressão deve submeter-se às Escrituras.',
      biblicalExamples: [
        {
          reference: 'Atos 5:1–4',
          summary:
            'Pedro discerne a falsidade oculta no coração de Ananias, protegendo a integridade moral da igreja nascente.',
        },
        {
          reference: 'Atos 9:10–12',
          summary:
            'Ananias recebe instrução precisa sobre onde encontrar Saulo em Damasco e sobre a oração que ele fazia.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Manifesta-se para acolher quem sofre em silêncio, esclarecer verdades da fé ou proteger a integridade da comunidade.',
      edificationPurpose:
        'Assegura às pessoas que Deus as conhece com amor e orienta a igreja na verdade sem sensacionalismo.',
      responsibleExercise:
        'Tratar qualquer percepção com discrição, respeito à privacidade e submissão humilde à Bíblia e à liderança local.',
      cautionsAndLimits:
        'Jamais expor pecados ou fragilidades pessoais em público para impressionar ouvintes; o conhecimento que humilha contradiz 1 Coríntios 13.',
    },
    step4Discernment: {
      howToStudy:
        'Compare 1 Co 12:8 com 1 Co 8:1 (“o saber ensoberbece, mas o amor edifica”) e 1 Co 13:8–12 (“conhecemos em parte”).',
      principlesOfLoveAndOrder:
        'Qualquer palavra dita em nome de Deus deve ser humilde, verificável à luz da Escritura e conduzida com respeito absoluto à dignidade humana.',
      reflectiveQuestions: [
        'Meu desejo de compreender mais serve para edificar os outros ou para parecer superior?',
        'Ao tratar informações sensíveis sobre alguém, priorizo proteção, sigilo e restauração?',
        'Reconheço com serenidade os limites humanos do meu conhecimento?',
      ],
      matureCounselGuidance:
        'Antes de compartilhar algo que pareça uma percepção específica sobre outra pessoa, ore, examine a Escritura e converse com um pastor ou líder maduro.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Dedique-se à leitura contínua e contextualizada da Bíblia, evitando afirmações precipitadas ou especulações fora do texto.',
      preparationPractices: [
        'Estudar a Bíblia em comunidade para corrigir pontos cegos pessoais.',
        'Praticar o amor que escuta e acolhe antes de falar (Tg 1:19).',
        'Cultivar transparência e admitir quando não se sabe algo.',
      ],
      avoidingExcesses:
        'Fuja do espetáculo espiritual (“revelações” para chamar atenção) e do intelectualismo frio que despreza o cuidado pastoral.',
      servingOthers:
        'Use o entendimento claro da Palavra para encorajar novos crentes e dissipar medos gerados por interpretações distorcidas.',
      theologicalGuardrail: GUARDRAIL_MANIFESTATION,
    },
    step6Quiz: [
      {
        id: 'gq-con-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Que advertência essencial Paulo faz sobre o conhecimento em 1 Coríntios 8:1 e 13:2?',
        options: [
          'Que o conhecimento dispensa o amor quando é teologicamente exato.',
          'Que o conhecimento sem amor ensoberbece e de nada aproveita espiritualmente.',
          'Que os cristãos não devem estudar as Escrituras.',
          'Que quem tem conhecimento nunca erra em suas avaliações.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 8:1; 13:2',
        explanation:
          'Paulo ensina que o conhecimento desvinculado do amor produz orgulho, enquanto o amor constrói e dá sentido verdadeiro a todo dom.',
        contextualization: 'A medida da maturidade nunca é a exibição de saber, mas o amor que edifica.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-con-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Como deve ser tratada uma percepção espiritual sensível sobre a vida particular de um irmão?',
        options: [
          'Anunciada no microfone para provar poder espiritual à plateia.',
          'Tratada com discrição, amor, respeito à privacidade e confirmação pastoral.',
          'Publicada em redes sociais como testemunho.',
          'Usada para pressionar a pessoa a tomar decisões financeiras.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 14:26; Mateus 18:15',
        explanation:
          'O exercício bíblico visa restauração e cuidado; expor publicamente a intimidade alheia fere a dignidade e contradiz o amor cristão.',
        contextualization: 'Discrição e mansidão protegem o rebanho contra abusos espirituais.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-con-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'O que Paulo lembra em 1 Coríntios 13:9 sobre o alcance do nosso conhecimento nesta vida?',
        options: [
          'Que conhecemos todas as coisas de modo completo e infalível.',
          'Que conhecemos em parte, o que exige humildade e exame contínuo.',
          'Que apenas líderes podem conhecer a verdade bíblica.',
          'Que o conhecimento já não tem utilidade na igreja.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 13:9',
        explanation:
          '“Em parte conhecemos” protege a igreja contra pretensões de infalibilidade humana e incentiva humildade mútua.',
        contextualization: 'Humildade epistêmica é marca indispensável do discernimento bíblico.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'A palavra de conhecimento ilumina verdades e necessidades com fidelidade bíblica e discrição pastoral, sempre subordinada ao amor e à Escritura.',
      finalReflection:
        'Como você pode unir busca sincera por entendimento bíblico com humildade e cuidado concreto pelas pessoas ao seu redor?',
      furtherStudyReferences: ['1 Coríntios 8:1–3', '1 Coríntios 12:8', '1 Coríntios 13:2–12', 'Atos 9:10–19'],
    },
  },

  {
    id: 'g-fe',
    themeId: 'tema-manifestacao',
    name: 'Fé',
    shortReference: '1 Co 12:9',
    subtitle: 'Confiança extraordinária em Deus para avançar em desafios e orações pelo Reino.',
    step1Knowing: {
      whatIs:
        'O dom de fé mencionado em 1 Coríntios 12:9 é uma confiança especial concedida pelo Espírito para crer na provisão e na ação soberana de Deus em circunstâncias particularmente desafiadoras.',
      purpose:
        'Encorajar a igreja a perseverar em missões, intercessão e obediência quando os obstáculos humanos parecem intransponíveis.',
      churchImportance:
        'Inspira coragem humilde na congregação, lembrando que a obra de Deus não depende apenas de recursos visíveis.',
      distinctionsVsSimilar:
        'É distinto da fé salvífica (que todo cristão recebe ao crer em Cristo, Ef 2:8) e da fidelidade no Fruto do Espírito (Gl 5:22). Também não é otimismo positivo ou negação da realidade.',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:9', '1 Coríntios 13:2', 'Hebreus 11:1–6, 32–40', 'Atos 27:22–25'],
      passageContext:
        'Em 1 Co 12:9, Paulo inclui “fé” entre dons distribuídos de modo distinto (“a outro, no mesmo Espírito, a fé”), mostrando tratar-se de uma capacitação específica além da fé comum a todos os salvos.',
      occurrencesExplanation:
        'Em 1 Co 13:2, Paulo menciona “toda a fé, a ponto de transportar montes”, ecoando Mateus 17:20 e mostrando que mesmo grande confiança em Deus precisa ser governada pelo amor.',
      biblicalExamples: [
        {
          reference: 'Atos 27:22–25',
          summary:
            'Durante a tempestade no mar, Paulo mantém serenidade confiante na promessa de Deus e fortalece toda a tripulação.',
        },
        {
          reference: 'Hebreus 11:32–39',
          summary:
            'Testemunhas da fé enfrentam tanto grandes livramentos quanto sofrimentos com firmeza, mostrando que fé genuína confia em Deus em qualquer desfecho.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece em oração perseverante, coragem missionária e calma firme em crises, sem jamais desprezar a prudência.',
      edificationPurpose:
        'Levanta corações abatidos e ajuda a comunidade a olhar para a fidelidade de Deus em vez do medo.',
      responsibleExercise:
        'Unir confiança ousada em Deus com responsabilidade prática, transparência financeira e respeito ao ritmo dos irmãos.',
      cautionsAndLimits:
        'Nunca confundir fé com presunção, imprudência ou culpa lançada sobre quem enfrenta doença, luto ou dificuldade.',
    },
    step4Discernment: {
      howToStudy:
        'Leia Hebreus 11 integralmente — observando tanto os livramentos (v. 33–35a) quanto os fiéis que sofreram sem perder a fé (v. 35b–38).',
      principlesOfLoveAndOrder:
        'A fé bíblica nunca exige que Deus obedeça aos nossos desejos; ela confia na bondade e na soberania dEle mesmo quando a resposta difere do esperado.',
      reflectiveQuestions: [
        'Minha confiança repousa no caráter de Deus ou na exigência de um resultado específico?',
        'Ao encorajar alguém que sofre, transmito esperança compassiva sem culpá-lo pela dor?',
        'Equilibro coragem na missão com planejamento responsável e conselho da igreja?',
      ],
      matureCounselGuidance:
        'Grandes projetos de fé na igreja devem passar por oração coletiva, avaliação madura e transparência com a liderança local.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Conheça o que Deus realmente prometeu nas Escrituras em seu contexto, distinguindo promessas bíblicas de desejos pessoais.',
      preparationPractices: [
        'Registrar respostas de oração e aprendizados em tempos difíceis para nutrir gratidão.',
        'Caminhar perto de cristãos que mantêm fé firme em meio a provações.',
        'Unir oração constante com fidelidade nas pequenas responsabilidades diárias.',
      ],
      avoidingExcesses:
        'Rejeite o triunfalismo que nega a dor humana e a mentalidade de “determinar” ações a Deus.',
      servingOthers:
        'Acompanhe missionários, famílias em crise e projetos solidários com oração constante e apoio prático.',
      theologicalGuardrail: GUARDRAIL_MANIFESTATION,
    },
    step6Quiz: [
      {
        id: 'gq-fe-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Por que o dom de fé em 1 Coríntios 12:9 é distinto da fé salvífica?',
        options: [
          'Porque apenas alguns cristãos têm fé para salvação.',
          'Porque todos os salvos têm fé em Cristo, mas 1 Co 12:9 trata de uma confiança extraordinária concedida a alguns em situações específicas.',
          'Porque a fé salvífica não vem de Deus.',
          'Porque o dom de fé só existiu no Antigo Testamento.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 12:9; Efésios 2:8',
        explanation:
          'Todo crente recebe a fé salvífica em Cristo (Ef 2:8), mas em 1 Co 12:9 Paulo lista a fé entre dons específicos distribuídos diferentemente pelo Espírito.',
        contextualization: 'Distinguir fé salvífica do dom de fé evita conclusões injustas sobre a salvação dos crentes.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-fe-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'O que a segunda metade de Hebreus 11:35–38 ensina sobre o exercício maduro da fé?',
        options: [
          'Que pessoas de fé verdadeira nunca atravessam sofrimento ou perseguição.',
          'Que a fé genuína também se manifesta em perseverança fiel mesmo quando não há livramento imediato.',
          'Que sofrer prova ausência do Espírito Santo.',
          'Que a fé dispensa qualquer responsabilidade prática.',
        ],
        correctIndex: 1,
        reference: 'Hebreus 11:35–38',
        explanation:
          'Hebreus 11 elogia igualmente os que obtiveram livramentos e os que perseveraram fielmente em meio a sofrimentos, aguardando a promessa eterna.',
        contextualization: 'Fé bíblica confia em Deus, não em fórmulas de controle.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-fe-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual atitude viola o discernimento bíblico ao tratar do dom de fé?',
        options: [
          'Orar com esperança e consultar a liderança antes de um projeto missionário.',
          'Culpar um irmão doente ou enlutado dizendo que sua dor existe por “falta de fé”.',
          'Reconhecer a soberania de Deus nas respostas às orações.',
          'Unir confiança em Deus com planejamento prudente.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 13:2; Jó 42:7',
        explanation:
          'Culpar quem sofre reproduz o erro dos amigos de Jó e fere o amor cristão; a fé bíblica consola e sustenta.',
        contextualization: 'Discernimento protege vulneráveis contra teologias abusivas.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de fé é confiança extraordinária na fidelidade soberana de Deus para avançar em oração e missão, sempre unida ao amor, à prudência e à compaixão.',
      finalReflection:
        'Onde você é convidado hoje a confiar na fidelidade de Deus com calma, coragem e responsabilidade prática?',
      furtherStudyReferences: ['1 Coríntios 12:9', 'Hebreus 11:1–40', 'Atos 27:21–26', 'Marcos 9:23–24'],
    },
  },

  {
    id: 'g-curas',
    themeId: 'tema-manifestacao',
    name: 'Dons de curar',
    shortReference: '1 Co 12:9',
    subtitle: 'Ação compassiva e soberana de Deus em resposta à oração pela restauração de enfermos.',
    step1Knowing: {
      whatIs:
        'A expressão no plural (“dons de curar”) indica capacitações concedidas soberanamente pelo Espírito em momentos específicos para ministrar restauração física ou emocional em nome de Jesus.',
      purpose:
        'Expressar a compaixão do Reino de Deus, aliviar o sofrimento humano e apontar para Cristo como Senhor da vida.',
      churchImportance:
        'Mantém viva a esperança e o cuidado amoroso da comunidade pelos enfermos, lembrando que Deus se importa com a pessoa inteira.',
      distinctionsVsSimilar:
        'Não é um poder mágico permanente à disposição da vontade humana (nem mesmo Paulo curou a todos, 2 Tm 4:20; 2 Co 12:7–9), nem substitui o cuidado médico responsável (Cl 4:14; 1 Tm 5:23).',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:9, 28, 30', 'Atos 3:1–16', 'Tiago 5:14–16', '2 Timóteo 4:20'],
      passageContext:
        'Paulo usa ambos os termos no plural (“charismata iamaton” — dons de curas) em 1 Co 12:9, 28 e pergunta retoricamente em 12:30: “Têm todos dons de curar?”, esperando resposta negativa.',
      occurrencesExplanation:
        'Nas Escrituras, a cura é sempre obra soberana de Deus: Pedro esclarece imediatamente em Atos 3:12 que não houve poder ou piedade própria, mas a graça de Jesus. Em Tiago 5:14–15, a igreja inteira é instruída a orar pelos enfermos por meio dos presbíteros.',
      biblicalExamples: [
        {
          reference: 'Atos 3:1–16',
          summary:
            'Na porta Formosa, um coxo é restaurado em nome de Jesus, e Pedro redireciona toda a glória exclusivamente para Cristo.',
        },
        {
          reference: '2 Timóteo 4:20; 1 Timóteo 5:23',
          summary:
            'Paulo deixa Trófimo doente em Mileto e recomenda cuidado prático a Timóteo, comprovando que o apóstolo não controlava a cura à própria vontade.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Ocorre em contextos de oração humilde, compaixão genuína e proclamação do evangelho, sempre deixando o resultado nas mãos de Deus.',
      edificationPurpose:
        'Consola enfermos e familiares, fortalecendo a fé em Cristo sem explorar a fragilidade de ninguém.',
      responsibleExercise:
        'Orar com simplicidade, compaixão e respeito absoluto à dignidade do enfermo, incentivando sempre a continuidade do acompanhamento médico.',
      cautionsAndLimits:
        'Jamais prometer cura garantida, pedir interrupção de remédios, cobrar ofertas por oração ou culpar o doente quando a cura não ocorre.',
    },
    step4Discernment: {
      howToStudy:
        'Estude juntos Atos 3, Tiago 5:14–16 e 2 Coríntios 12:7–10 para compreender tanto o poder de Deus para curar quanto Sua graça suficiente na fraqueza.',
      principlesOfLoveAndOrder:
        'Toda oração por cura deve proteger a integridade emocional, física e espiritual do enfermo, sem espetáculo nem pressão.',
      reflectiveQuestions: [
        'Quando oro por alguém doente, deixo claro que a oração caminha em paz com o tratamento médico?',
        'Consigo acompanhar com amor quem continua doente mesmo após muitas orações?',
        'A glória das orações por restauração aponta para Cristo ou para quem ora?',
      ],
      matureCounselGuidance:
        'Diante de enfermidades graves, una a oração dos presbíteros e da igreja (Tg 5:14) ao cuidado médico profissional e ao apoio pastoral contínuo.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Aprofunde uma teologia bíblica do sofrimento, da compaixão de Jesus e da esperança da ressurreição final.',
      preparationPractices: [
        'Visitar enfermos e idosos oferecendo companhia e ajuda prática, não apenas palavras.',
        'Orar com sinceridade e respeito, ouvindo primeiro a necessidade de quem sofre.',
        'Manter equilíbrio bíblico entre expectativa confiante e submissão à vontade de Deus.',
      ],
      avoidingExcesses:
        'Rejeite charlatanismo, encenações, comércio da fé e frases cruéis que responsabilizam o paciente pela doença.',
      servingOthers:
        'Apoie equipes de visitação hospitalar e famílias que cuidam de doentes crônicos.',
      theologicalGuardrail: GUARDRAIL_MANIFESTATION,
    },
    step6Quiz: [
      {
        id: 'gq-cur-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'O que mostra o fato de Paulo deixar Trófimo doente em Mileto (2 Tm 4:20) e ter um espinho na carne (2 Co 12:7–9)?',
        options: [
          'Que Paulo havia perdido a fé no fim da vida.',
          'Que a cura é sempre uma ação soberana de Deus, e não um poder sob controle automático do ser humano.',
          'Que não devemos orar pelos enfermos.',
          'Que Paulo nunca participou de curas.',
        ],
        correctIndex: 1,
        reference: '2 Timóteo 4:20; 2 Coríntios 12:7–9',
        explanation:
          'Mesmo um apóstolo usado por Deus em curas extraordinárias dependia integralmente da vontade soberana do Senhor em cada caso.',
        contextualization: 'Compreender a soberania divina livra a igreja de culpa e promessas abusivas.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-cur-2',
        focus: 'aplicacao',
        difficulty: 'Fácil',
        prompt: 'Qual é a postura bíblica e responsável ao orar por alguém que faz tratamento médico?',
        options: [
          'Pedir que pare os remédios para demonstrar confiança em Deus.',
          'Orar com compaixão pela restauração e encorajar a continuidade do cuidado médico.',
          'Garantir que a cura acontecerá ainda hoje mediante oferta.',
          'Evitar orar por quem toma medicamentos.',
        ],
        correctIndex: 1,
        reference: 'Tiago 5:14–15; Colossenses 4:14',
        explanation:
          'Oração e medicina não são inimigas: Lucas era “o médico amado” (Cl 4:14) e Tiago orienta a oração pastoral sem desprezar cuidados práticos.',
        contextualization: 'Cuidar da saúde é responsabilidade ética compatível com a fé viva.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-cur-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Em Atos 3:12, qual foi a reação imediata de Pedro após a cura do coxo na porta Formosa?',
        options: [
          'Aceitou a veneração da multidão como sinal de seu título.',
          'Recusou qualquer crédito pessoal e apontou integralmente para o poder e o nome de Jesus.',
          'Vendeu amuletos para manter o milagre.',
          'Proibiu o homem de testemunhar no templo.',
        ],
        correctIndex: 1,
        reference: 'Atos 3:12–16',
        explanation:
          'Pedro corrigiu imediatamente qualquer foco nos apóstolos, glorificando apenas Jesus Cristo.',
        contextualization: 'Sinais autênticos nunca constroem culto à personalidade.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'Os dons de curar expressam a compaixão soberana de Deus em resposta à oração, exercidos com humildade, respeito ao tratamento médico e foco total em Cristo.',
      finalReflection:
        'Quem, perto de você, precisa hoje de uma oração sincera acompanhada de presença e cuidado concreto?',
      furtherStudyReferences: ['1 Coríntios 12:9, 28–30', 'Atos 3:1–16', 'Tiago 5:13–16', '2 Coríntios 12:7–10'],
    },
  },

  {
    id: 'g-milagres',
    themeId: 'tema-manifestacao',
    name: 'Operação de milagres',
    shortReference: '1 Co 12:10',
    subtitle: 'Intervenções extraordinárias soberanas de Deus que glorificam a Cristo e confirmam o evangelho.',
    step1Knowing: {
      whatIs:
        'A operação de milagres (“energemata dynameon”, ações de poder) refere-se a intervenções extraordinárias nas quais Deus age soberanamente além do curso natural esperado.',
      purpose:
        'Glorificar a Deus, libertar pessoas em necessidade extrema e confirmar a verdade da mensagem do evangelho.',
      churchImportance:
        'Lembra à igreja que o Deus das Escrituras é o Criador vivo e soberano, despertando reverência e confiança — jamais espetáculo.',
      distinctionsVsSimilar:
        'Distinta de entretenimento, superstição ou técnicas humanas. Nas Escrituras, o milagre nunca é fim em si mesmo nem garante por si só a autenticidade espiritual de alguém (Mt 7:22–23).',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:10, 28–29', 'Hebreus 2:3–4', 'Atos 19:11–12', 'Mateus 7:21–23'],
      passageContext:
        'Paulo lista a operação de milagres em 1 Co 12:10 e 12:28 dentro da diversidade do Corpo, deixando claro em 12:29 que nem todos operam milagres.',
      occurrencesExplanation:
        'Em Hebreus 2:4, sinais, prodígios e vários milagres aparecem como testemunho de Deus distribuído segundo a Sua própria vontade, sempre subordinados à salvação anunciada em Cristo.',
      biblicalExamples: [
        {
          reference: 'Atos 14:8–15',
          summary:
            'Quando a multidão em Listra tenta adorar Paulo e Barnabé após um milagre, ambos rasgam as vestes e clamam para que se voltem apenas ao Deus vivo.',
        },
        {
          reference: 'Atos 19:11–12',
          summary:
            'Deus opera milagres extraordinários pelas mãos de Paulo em Éfeso, destacando-se que era Deus quem os realizava soberanamente.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Surge em momentos soberanos da missão de Deus, acompanhando a pregação fiel do evangelho e a oração humilde.',
      edificationPurpose:
        'Desperta temor reverente a Deus e confiança em Cristo, nunca curiosidade mórbida ou dependência de “operadores”.',
      responsibleExercise:
        'Manter absoluta honestidade diante dos fatos, evitar exageros ao relatar testemunhos e dar toda honra somente a Deus.',
      cautionsAndLimits:
        'Cuidado com sensacionalismo, busca obsessiva por sinais (Mt 12:39) e confusão entre prodígios e aprovação moral de um líder (Mt 7:22–23).',
    },
    step4Discernment: {
      howToStudy:
        'Leia Mateus 7:21–23, Atos 14:8–18 e 2 Tessalonicenses 2:9 para entender por que sinais sozinhos nunca substituem o exame doutrinário e o fruto moral.',
      principlesOfLoveAndOrder:
        'Onde há autenticidade espiritual, há verdade, transparência, humildade e exaltação exclusiva de Jesus Cristo.',
      reflectiveQuestions: [
        'Minha fé está firmada na Palavra e na pessoa de Cristo ou depende de experiências extraordinárias contínuas?',
        'Ao ouvir um relato extraordinário, mantenho reverência junto com prudência e honestidade?',
        'Rejeito qualquer liderança que use supostos milagres para se colocar acima da crítica bíblica?',
      ],
      matureCounselGuidance:
        'Avalie relatos extraordinários com serenidade, verdade verificável e acompanhamento de lideranças íntegras.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Estude os sinais de Jesus no Evangelho de João: cada milagre aponta para quem Ele é (Pão da Vida, Luz do Mundo, Ressurreição e Vida).',
      preparationPractices: [
        'Cultivar fidelidade silenciosa no cotidiano em vez de buscar protagonismo extraordinário.',
        'Praticar veracidade rigorosa ao contar testemunhos — sem aumentar nem distorcer fatos.',
        'Orar com reverência reconhecendo que a vontade de Deus é boa, perfeita e agradável.',
      ],
      avoidingExcesses:
        'Evite tanto o ceticismo que limita o poder do Criador quanto a credulidade que aceita qualquer espetáculo sem exame bíblico.',
      servingOthers:
        'Encoraje a igreja a celebrar tanto as intervenções extraordinárias quanto a providência silenciosa de Deus todos os dias.',
      theologicalGuardrail: GUARDRAIL_MANIFESTATION,
    },
    step6Quiz: [
      {
        id: 'gq-mil-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'O que Jesus adverte em Mateus 7:22–23 a respeito de pessoas que afirmam ter operado muitos milagres?',
        options: [
          'Que todo milagre comprova automaticamente comunhão verdadeira com Cristo.',
          'Que sinais e prodígios sem obediência e relacionamento real com Cristo não garantem aprovação divina.',
          'Que milagres são o único critério para escolher líderes.',
          'Que ninguém jamais deve orar por intervenções de Deus.',
        ],
        correctIndex: 1,
        reference: 'Mateus 7:21–23',
        explanation:
          'Jesus declara que a vontade do Pai e o relacionamento genuíno com Ele — não a exibição de feitos extraordinários — definem o verdadeiro discípulo.',
        contextualization: 'Caráter e fidelidade à Palavra são inegociáveis.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-mil-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Como Paulo e Barnabé reagiram em Listra (Atos 14:11–15) quando a multidão quis exaltá-los por causa de um milagre?',
        options: [
          'Aproveitaram o prestígio para estabelecer uma sede própria.',
          'Rejeitaram enfaticamente a exaltação pessoal e anunciaram o Deus vivo.',
          'Ficaram em silêncio para não constranger a plateia.',
          'Cobraram ofertas pelo sinal ocorrido.',
        ],
        correctIndex: 1,
        reference: 'Atos 14:11–15',
        explanation:
          'Eles impediram imediatamente qualquer adoração humana, reafirmando que eram homens comuns servindo ao Deus Criador.',
        contextualization: 'Humildade radical acompanha o serviço autêntico.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-mil-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual postura demonstra maturidade ao lidar com testemunhos de milagres na igreja?',
        options: [
          'Exagerar detalhes para tornar a história mais emocionante.',
          'Unir reverência ao poder soberano de Deus com honestidade nos fatos e exame bíblico.',
          'Desprezar quem não tem histórias espetaculares para contar.',
          'Substituir a pregação da Bíblia por busca incessante de prodígios.',
        ],
        correctIndex: 1,
        reference: 'Hebreus 2:4; 1 Tessalonicenses 5:21',
        explanation:
          'A verdade não precisa de exageros: honramos a Deus sendo honestos nos relatos e examinando tudo pelas Escrituras.',
        contextualization: 'Transparência protege a credibilidade do evangelho.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'A operação de milagres manifesta a soberania de Deus para confirmar o evangelho e glorificar a Cristo, exigindo humildade, veracidade e exame bíblico.',
      finalReflection:
        'Sua confiança em Deus permanece firme tanto quando Ele age extraordinariamente quanto quando sustenta você na providência silenciosa do dia a dia?',
      furtherStudyReferences: ['1 Coríntios 12:10, 28–29', 'Atos 14:8–18', 'Mateus 7:21–23', 'Hebreus 2:1–4'],
    },
  },

  {
    id: 'g-profecia',
    themeId: 'tema-manifestacao',
    name: 'Profecia',
    shortReference: '1 Co 12:10; 14:3',
    subtitle: 'Comunicação edificante, exortativa e consoladora plenamente subordinada às Escrituras.',
    step1Knowing: {
      whatIs:
        'No Novo Testamento, o dom de profecia consiste em comunicar uma mensagem que traz edificação, exortação e consolação à igreja (1 Co 14:3), sempre sujeita ao julgamento da comunidade à luz das Escrituras.',
      purpose:
        'Encorajar o povo de Deus, despertar arrependimento sincero e consolar corações cansados com a verdade do evangelho.',
      churchImportance:
        'Paulo recomenda especialmente a profecia em 1 Coríntios 14 porque fala de modo inteligível para fortalecer toda a congregação.',
      distinctionsVsSimilar:
        'É distinta da Escritura inspirada e infalível dos profetas e apóstolos bíblicos (o cânon está fechado e é autoridade final). Também difere do ofício contínuo de profeta (Ef 4:11) e de adivinhação ou controle sobre escolhas pessoais.',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:10', '1 Coríntios 14:1–5, 29–33', 'Romanos 12:6', '1 Tessalonicenses 5:19–22'],
      passageContext:
        'Em 1 Coríntios 14, Paulo regula cuidadosamente a profecia no culto: dois ou três falem com ordem, e os outros julguem (14:29). Em Romanos 12:6, exige que seja exercida “segundo a proporção da fé”.',
      occurrencesExplanation:
        'A ordem de “julgar” as profecias (1 Co 14:29) e “examinar tudo e reter o bem” (1 Ts 5:20–21) demonstra que a profecia congregacional não tem autoridade infalível equivalente à Bíblia.',
      biblicalExamples: [
        {
          reference: 'Atos 15:32',
          summary:
            'Judas e Silas, sendo profetas, encorajam e fortalecem os irmãos em Antioquia com muitas palavras.',
        },
        {
          reference: 'Atos 11:27–30',
          summary:
            'Ágabo alerta sobre uma grande fome, levando a igreja de Antioquia a organizar ajuda solidária para os irmãos na Judeia.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece com clareza, ordem e objetivo pastoral: edificar, exortar e consolar a comunidade — nunca gerar pânico ou confusão (1 Co 14:33).',
      edificationPurpose:
        'Conduz a igreja à santidade, à esperança em Cristo e à responsabilidade prática no amor.',
      responsibleExercise:
        'Falar com humildade, sem reivindicar infalibilidade, submetendo toda palavra à Bíblia e ao discernimento sereno da igreja e da liderança.',
      cautionsAndLimits:
        'Jamais usar “Deus me mandou dizer” para decidir casamento, emprego, finanças ou intimidar consciências; nada pode contradizer a Escritura.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 1 Coríntios 14 inteiro e compare com 1 João 4:1–3 e 1 Tessalonicenses 5:19–22. Observe as duas salvaguardas: não desprezar levianamente, nem aceitar sem examinar.',
      principlesOfLoveAndOrder:
        '“O espírito dos profetas está sujeito aos profetas; porque Deus não é de confusão, e sim de paz” (1 Co 14:32–33).',
      reflectiveQuestions: [
        'Essa palavra edifica, exorta e consola em harmonia plena com a Bíblia?',
        'Quem fala demonstra humildade para ser avaliado pela igreja e pela liderança?',
        'O conteúdo promove liberdade responsável em Cristo ou medo e manipulação?',
      ],
      matureCounselGuidance:
        'Toda palavra profética que envolva decisões relevantes deve ser examinada calma e abertamente com pastores e irmãos maduros antes de qualquer ação.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Conheça profundamente toda a Escritura — quanto melhor se conhece a Palavra escrita, mais claro fica o discernimento contra distorções.',
      preparationPractices: [
        'Estudar a proporção da fé (o conjunto harmônico da doutrina bíblica, Rm 12:6).',
        'Aprender a corrigir com mansidão e consolar com verdade (Ef 4:15).',
        'Praticar submissão voluntária à avaliação da comunidade local.',
      ],
      avoidingExcesses:
        'Evite tanto o autoritarismo profético inquestionável quanto o cinismo que despreza a ação edificante do Espírito.',
      servingOthers:
        'Busque encorajar a igreja com palavras bíblicas claras que apontem para a graça e o senhorio de Jesus.',
      theologicalGuardrail: GUARDRAIL_MANIFESTATION,
    },
    step6Quiz: [
      {
        id: 'gq-pro-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Segundo 1 Coríntios 14:3, quais são os três efeitos centrais da profecia na igreja?',
        options: [
          'Adivinhação, prestígio e controle de decisões.',
          'Edificação, exortação e consolação.',
          'Mistério incompreensível, temor e segredo.',
          'Substituição do estudo da Bíblia.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 14:3',
        explanation:
          'Paulo define objetivamente o alvo da profecia em 1 Co 14:3: falar aos homens para edificação, exortação e consolação.',
        contextualization: 'Qualquer fala que só assusta ou humilha desvia-se do propósito bíblico.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-pro-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'O que Paulo ordena em 1 Coríntios 14:29 e 1 Tessalonicenses 5:20–21 quanto às profecias?',
        options: [
          'Aceitar todas sem questionar para não entristecer quem falou.',
          'Não desprezar, mas julgar e examinar tudo à luz da verdade, retendo o que é bom.',
          'Igualar toda palavra profética à autoridade infalível das Escrituras.',
          'Permitir que várias pessoas falem ao mesmo tempo sem ordem.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 14:29; 1 Tessalonicenses 5:20–21',
        explanation:
          'A igreja é chamada ao equilíbrio bíblico: nem desprezar por cinismo, nem aceitar sem julgamento escriturístico.',
        contextualization: 'Avaliar profecias não é falta de fé — é obediência direta ao Novo Testamento.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-pro-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Como agir se alguém disser “Deus me revelou que você deve entregar todas as suas economias hoje”?',
        options: [
          'Obedecer imediatamente por medo de desobedecer a Deus.',
          'Rejeitar a coerção, examinar o ensino pelas Escrituras e buscar orientação pastoral madura.',
          'Esconder o caso da liderança da igreja.',
          'Assumir que profecias estão acima da ética bíblica.',
        ],
        correctIndex: 1,
        reference: '1 João 4:1; 2 Coríntios 9:7',
        explanation:
          'A Bíblia condena a coerção financeira (2 Co 9:7) e manda provar os espíritos (1 Jo 4:1). Deus nunca contradiz Sua própria Palavra.',
        contextualization: 'A Escritura é sempre a régua final de proteção espiritual.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de profecia serve para edificar, exortar e consolar a igreja com ordem e humildade, sempre avaliado pela comunidade sob a autoridade final das Escrituras.',
      finalReflection:
        'Como você pode cultivar um coração aberto à exortação da Palavra e, ao mesmo tempo, firme no exame bíblico?',
      furtherStudyReferences: ['1 Coríntios 14:1–40', 'Romanos 12:6', '1 Tessalonicenses 5:19–22', 'Atos 15:32'],
    },
  },

  {
    id: 'g-discernimento',
    themeId: 'tema-manifestacao',
    name: 'Discernimento de espíritos',
    shortReference: '1 Co 12:10; 1 Jo 4:1',
    subtitle: 'Capacidade de distinguir o que procede do Espírito de Deus de erros ou motivações humanas.',
    step1Knowing: {
      whatIs:
        'O discernimento de espíritos é a capacitação espiritual para distinguir a origem verdadeira de ensinos, manifestações e influências — separando a obra do Espírito Santo do engano espiritual ou da mera emoção humana.',
      purpose:
        'Proteger a igreja contra heresias, manipulações, falsos mestres e distorções espirituais.',
      churchImportance:
        'Preserva a saúde doutrinária, ética e emocional da congregação, especialmente em tempos de confusão religiosa.',
      distinctionsVsSimilar:
        'Não é desconfiança crônica, espírito crítico amargo nem julgamento precipitado de intenções alheias. Também difere de mera intuição psicológica (habilidade natural), pois atua inseparavelmente da Palavra de Deus.',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:10', '1 João 4:1–6', 'Atos 16:16–18', 'Hebreus 5:14'],
      passageContext:
        'Em 1 Co 12:10, o discernimento aparece imediatamente após a profecia — associação proposital, pois o exercício profético na igreja exige discernimento fiel (1 Co 14:29).',
      occurrencesExplanation:
        'Enquanto 1 Co 12:10 trata de um dom específico distribuído pelo Espírito, 1 João 4:1 e Hebreus 5:14 mostram que todo cristão também deve exercitar maturidade bíblica para provar ensinos e distinguir o bem do mal.',
      biblicalExamples: [
        {
          reference: 'Atos 16:16–18',
          summary:
            'Mesmo quando a jovem em Filipos pronuncia frases aparentemente verdadeiras, Paulo discerne a origem espiritual oposta ao evangelho.',
        },
        {
          reference: 'Atos 17:11',
          summary:
            'Os bereanos examinam diariamente as Escrituras para verificar se o ensino anunciado correspondia à verdade revelada.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Opera lado a lado com o conhecimento bíblico sólido, avaliando conteúdo cristológico, fruto ético e impacto sobre a igreja.',
      edificationPurpose:
        'Defende os mais vulneráveis de abusos espirituais e ajuda a comunidade a manter o foco no evangelho autêntico.',
      responsibleExercise:
        'Tratar preocupações com serenidade, evidência bíblica clara, diálogo privado e submissão à liderança madura.',
      cautionsAndLimits:
        'Evitar acusações infundadas, “caça às bruxas”, fofoca travestida de alerta espiritual ou suspeita constante contra irmãos sinceros.',
    },
    step4Discernment: {
      howToStudy:
        'Aplique os quatro testes bíblicos clássicos: fidelidade às Escrituras (At 17:11), confissão de Cristo (1 Jo 4:2–3), fruto do caráter (Mt 7:16; Gl 5:22) e edificação ordenada (1 Co 14:33).',
      principlesOfLoveAndOrder:
        'O discernimento espiritual sem amor vira cinismo; o amor sem discernimento vira ingenuidade vulnerável (Fp 1:9–10).',
      reflectiveQuestions: [
        'Avalio discursos e práticas pela Bíblia inteira ou apenas por impressões momentâneas?',
        'Quando noto um erro doutrinário ou prático, busco proteger e restaurar com mansidão ou apenas criticar?',
        'Permito que irmãos maduros também avaliem minhas percepções?',
      ],
      matureCounselGuidance:
        'Nunca acuse publicamente alguém com base em suspeitas solitárias; leve o assunto em oração e conversa madura aos líderes responsáveis.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Treine o discernimento pelo uso contínuo das Escrituras (Hb 5:14) e pelo estudo dos fundamentos centrais da fé cristã.',
      preparationPractices: [
        'Comparar qualquer ensino novo com o contexto bíblico completo.',
        'Observar se uma prática produz mansidão, verdade e paz ou medo e dependência.',
        'Orar com Paulo em Filipenses 1:9 para que o amor cresça em conhecimento e discernimento.',
      ],
      avoidingExcesses:
        'Rejeite tanto a paranoia espiritual (ver ação maligna em tudo) quanto a negligência que ignora desvios graves do evangelho.',
      servingOthers:
        'Ajude novos convertidos a ler a Bíblia com clareza para que não sejam levados por ventos de doutrina (Ef 4:14).',
      theologicalGuardrail: GUARDRAIL_MANIFESTATION,
    },
    step6Quiz: [
      {
        id: 'gq-dis-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual critério objetivo o apóstolo João estabelece em 1 João 4:1–3 para provar os espíritos?',
        options: [
          'A intensidade emocional de quem fala.',
          'A confissão fiel de Jesus Cristo vindo em carne e a coerência com o ensino apostólico.',
          'O tamanho da multidão presente.',
          'A capacidade de fazer previsões sobre o futuro.',
        ],
        correctIndex: 1,
        reference: '1 João 4:1–3',
        explanation:
          'João oferece um teste cristológico e bíblico objetivo: o Espírito de Deus confessa fielmente a pessoa e a obra de Jesus Cristo.',
        contextualization: 'O discernimento bíblico sempre se ancora em Cristo e nas Escrituras.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-dis-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Como Filipenses 1:9–10 integra amor e discernimento na vida cristã?',
        options: [
          'Ensinando que o discernimento deve substituir o amor.',
          'Orando para que o amor aumente cada vez mais em pleno conhecimento e toda percepção, para aprovar as coisas excelentes.',
          'Dizendo que amar significa nunca corrigir erros doutrinários.',
          'Limitando o discernimento a debates acadêmicos.',
        ],
        correctIndex: 1,
        reference: 'Filipenses 1:9–10',
        explanation:
          'Paulo une amor abundante com conhecimento e discernimento para que o cristão viva de modo íntegro e excelente.',
        contextualization: 'Amor verdadeiro é lúcido; discernimento verdadeiro é compassivo.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-dis-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual comportamento distorce o dom de discernimento de espíritos?',
        options: [
          'Examinar ensinos com a Bíblia aberta e diálogo respeitoso.',
          'Cultivar espírito acusador e espalhar suspeitas sobre irmãos sem evidência bíblica.',
          'Buscar conselho da liderança ao identificar um ensino preocupante.',
          'Distinguir entre emoção humana natural e atuação espiritual.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 13:5–7; Mateus 7:1–5',
        explanation:
          'Espírito crítico, fofoca e acusações sem base destroem a comunhão e contradizem o amor e a justiça bíblica.',
        contextualization: 'Discernimento protege a igreja; suspeita amarga a adoece.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O discernimento de espíritos protege a igreja distinguindo a ação do Espírito de Deus de distorções espirituais e humanas, sempre unido às Escrituras e ao amor.',
      finalReflection:
        'Como você pode fortalecer seu hábito diário de examinar ensinos nas Escrituras com serenidade e amor pela igreja?',
      furtherStudyReferences: ['1 Coríntios 12:10', '1 João 4:1–6', 'Filipenses 1:9–11', 'Hebreus 5:14'],
    },
  },

  {
    id: 'g-linguas',
    themeId: 'tema-manifestacao',
    name: 'Variedade de línguas',
    shortReference: '1 Co 12:10; 14:27–28',
    subtitle: 'Expressão espiritual em idioma não aprendido, regulada no culto por ordem e interpretação.',
    step1Knowing: {
      whatIs:
        'A variedade de línguas refere-se à capacitação espiritual para falar em idioma desconhecido ao falante — manifestada em Atos 2 como línguas humanas compreendidas por povos presentes e em 1 Coríntios 14 também em contexto de oração e louvor que requer interpretação no culto público.',
      purpose:
        'Expressar louvor e oração a Deus e, quando acompanhada de interpretação no culto, edificar toda a comunidade.',
      churchImportance:
        'Quando exercida dentro das diretrizes bíblicas de ordem, amor e interpretação, integra a riqueza da adoração sem gerar divisão nem superioridade espiritual.',
      distinctionsVsSimilar:
        'Não é requisito de salvação nem prova única de maturidade espiritual (Paulo pergunta em 1 Co 12:30: “Falam todos em outras línguas?”, indicando resposta negativa). Também não substitui o aprendizado de idiomas humanos para a missão.',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:10, 28–30', '1 Coríntios 14:1–28', 'Atos 2:1–12', 'Atos 10:44–46'],
      passageContext:
        'A igreja de Corinto supervalorizava o falar em línguas no culto público a ponto de gerar confusão para visitantes (1 Co 14:23). Paulo não proíbe o dom (14:39), mas estabelece regras claras de ordem e edificação.',
      occurrencesExplanation:
        'As tradições cristãs históricas respeitam o texto bíblico com compreensões diferentes sobre a continuidade e a natureza exata do dom hoje (idiomas humanos reais versus oração espiritual devocional). Todas convergem nos princípios de 1 Coríntios 13–14: amor acima de tudo e ordem inteligível no culto.',
      biblicalExamples: [
        {
          reference: 'Atos 2:4–11',
          summary:
            'No Pentecostes, os discípulos proclamam as grandezas de Deus em línguas compreendidas por judeus de diversas nações reunidos em Jerusalém.',
        },
        {
          reference: '1 Coríntios 14:27–28',
          summary:
            'Paulo estabelece limite de dois ou no máximo três por vez, um após o outro, e exige silêncio no culto público se não houver intérprete.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'No culto congregacional, aparece sempre de modo ordenado, alternado e interpretado para que toda a igreja compreenda e diga “Amém” (1 Co 14:16, 27–28).',
      edificationPurpose:
        'Garantir que tanto os irmãos quanto os visitantes compreendam o evangelho e sejam edificados com clareza.',
      responsibleExercise:
        'Seguir estritamente as orientações de 1 Coríntios 14:26–28 e 40: tudo seja feito para edificação, com decência e ordem.',
      cautionsAndLimits:
        'Jamais pressionar alguém a imitar sons, classificar cristãos em “primeira e segunda categoria” por falar ou não em línguas, ou ignorar a necessidade de interpretação pública.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 1 Coríntios 12, 13 e 14 na sequência contínua — percebendo por que o capítulo do amor está exatamente no meio da discussão sobre dons.',
      principlesOfLoveAndOrder:
        'Em 1 Coríntios 14:19, Paulo prefere falar cinco palavras com entendimento para instruir os outros a falar dez mil palavras sem compreensão no culto.',
      reflectiveQuestions: [
        'Respeito plenamente irmãos sinceros que possuem experiências ou tradições diferentes da minha sobre este dom?',
        'No culto público, priorizo que a igreja inteira e os visitantes compreendam a mensagem?',
        'Reconheço que a maior evidência do Espírito na vida cristã é o amor e o Fruto do Espírito (Gl 5:22–23)?',
      ],
      matureCounselGuidance:
        'Conversas sobre línguas devem ser conduzidas com mansidão, Bíblia aberta e respeito às diretrizes pastorais da igreja local.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Estude Atos 2, Atos 10, Atos 19 e 1 Coríntios 12–14 comparando o propósito específico de cada passagem no contexto bíblico.',
      preparationPractices: [
        'Cultivar oração sincera com entendimento e profundidade bíblica (1 Co 14:15).',
        'Praticar unidade cristã acima de disputas secundárias sobre experiências pessoais.',
        'Valorizar a clareza da Palavra pregada e ensinada na congregação.',
      ],
      avoidingExcesses:
        'Evite tanto o elitismo espiritual (“quem não fala não tem o Espírito”) quanto a zombaria desrespeitosa diante de irmãos devotos.',
      servingOthers:
        'Promova cultos acolhedores, ordenados e inteligíveis onde visitantes compreendam claramente o amor de Cristo.',
      theologicalGuardrail: GUARDRAIL_MANIFESTATION,
    },
    step6Quiz: [
      {
        id: 'gq-lin-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual regra explícita Paulo estabelece em 1 Coríntios 14:27–28 para o falar em línguas no culto público?',
        options: [
          'Que toda a congregação fale ao mesmo tempo sem necessidade de interpretação.',
          'Que falem no máximo dois ou três, cada um por sua vez, havendo intérprete; se não houver, fique calado na igreja.',
          'Que a pregação seja substituída por línguas.',
          'Que todo novo convertido fale em línguas no mesmo dia.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 14:27–28',
        explanation:
          'Paulo define ordem clara: no máximo dois ou três, um por vez, com interpretação obrigatória para a edificação da assembleia.',
        contextualization: 'Ordem e clareza são expressões de amor à igreja e aos visitantes.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-lin-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'O que a pergunta retórica de Paulo em 1 Coríntios 12:30 (“Falam todos em outras línguas?”) demonstra?',
        options: [
          'Que todos os cristãos devem manifestar exatamente o mesmo dom.',
          'Que nem todos os cristãos recebem o dom de línguas, pois o Espírito distribui dons diversos no Corpo.',
          'Que o dom de línguas é superior ao amor.',
          'Que apenas apóstolos podem orar.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 12:29–30',
        explanation:
          'A sequência de perguntas retóricas em 12:29–30 espera resposta “não” para cada item, reforçando a diversidade dos membros do Corpo.',
        contextualization: 'Nenhum dom específico serve de régua para medir o valor de um cristão.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-lin-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Segundo 1 Coríntios 13:1, o que acontece se alguém falar línguas humanas ou angelicais sem amor?',
        options: [
          'Ainda assim alcança o mais alto nível espiritual.',
          'Torna-se como o bronze que soa ou o címbalo que retine — barulho vazio sem valor espiritual.',
          'Prova automaticamente que possui todos os outros dons.',
          'Fica isento de prestar contas à igreja.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 13:1',
        explanation:
          'Sem o amor que serve e edifica, qualquer manifestação sonora perde seu propósito espiritual.',
        contextualization: 'O amor é o caminho sobremodo excelente acima de todos os dons.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'A variedade de línguas é tratada nas Escrituras sob a prioridade absoluta do amor, da ordem e da interpretação no culto, nunca como critério de superioridade espiritual.',
      finalReflection:
        'Como você pode promover unidade, respeito mútuo e clareza bíblica na adoração comunitária?',
      furtherStudyReferences: ['1 Coríntios 12:27–31', '1 Coríntios 13:1–13', '1 Coríntios 14:1–40', 'Atos 2:1–13'],
    },
  },

  {
    id: 'g-interpretacao',
    themeId: 'tema-manifestacao',
    name: 'Interpretação de línguas',
    shortReference: '1 Co 12:10; 14:13',
    subtitle: 'Comunicação inteligível que transforma a manifestação em línguas em edificação coletiva.',
    step1Knowing: {
      whatIs:
        'A interpretação de línguas é a capacitação concedida pelo Espírito para expressar em linguagem compreensível à congregação o sentido edificante de uma mensagem em línguas.',
      purpose:
        'Assegurar que toda a igreja entenda o que foi expresso, participe conscientemente e seja edificada em unidade.',
      churchImportance:
        'Sem interpretação, a manifestação pública em línguas permanece incompreensível aos ouvintes (1 Co 14:9–11); com ela, o culto mantém clareza e proveito coletivo.',
      distinctionsVsSimilar:
        'Difere da tradução técnica de idiomas estudados academicamente (habilidade natural), embora compartilhe o compromisso ético com clareza, fidelidade e ordem.',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:10, 30', '1 Coríntios 14:5, 13, 26–28'],
      passageContext:
        'Paulo trata a interpretação exclusivamente na carta de 1 Coríntios, sempre vinculada à preocupação central do capítulo 14: “tudo seja feito para edificação” (14:26).',
      occurrencesExplanation:
        'Em 1 Co 14:5, Paulo afirma que quem profetiza é maior do que quem fala em línguas, “a não ser que as interprete, para que a igreja receba edificação”.',
      biblicalExamples: [
        {
          reference: '1 Coríntios 14:13–17',
          summary:
            'Paulo instrui que quem ora em língua peça capacidade de interpretar para que a mente também frutifique e o irmão presente possa concordar dizendo “Amém”.',
        },
        {
          reference: '1 Coríntios 14:27–28',
          summary:
            'A presença ou ausência de intérprete define diretamente se a manifestação deve ocorrer em voz alta na assembleia.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Funciona como ponte de inteligibilidade no culto público, sempre em plena concordância com o ensino claro da Bíblia.',
      edificationPurpose:
        'Une reverência espiritual e compreensão racional, evitando que o culto pareça confuso aos visitantes.',
      responsibleExercise:
        'Expressar o sentido com simplicidade, sobriedade e alinhamento escriturístico, sujeitando-o ao mesmo discernimento da igreja.',
      cautionsAndLimits:
        'Nunca improvisar frases desconexas, contradizer passagens bíblicas ou transformar a interpretação em discurso autoritário sobre a vida alheia.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 1 Coríntios 14:5–19 observando a ênfase repetida de Paulo na inteligência, na clareza e na edificação do próximo.',
      principlesOfLoveAndOrder:
        'O culto cristão honra tanto o coração quanto o entendimento (1 Co 14:15; Mc 12:30).',
      reflectiveQuestions: [
        'A comunicação na minha igreja ajuda visitantes e novos crentes a compreenderem claramente o evangelho?',
        'Reconheço que toda interpretação no culto está subordinada às Escrituras?',
        'Valorizo o entendimento claro da fé tanto quanto a devoção sincera?',
      ],
      matureCounselGuidance:
        'A condução do culto público e a avaliação de manifestações congregacionais devem sempre respeitar a orientação bíblica da liderança local.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Aprofunde o domínio da linguagem bíblica e dos princípios de hermenêutica para comunicar verdades com clareza e fidelidade.',
      preparationPractices: [
        'Orar com o espírito e também com o entendimento (1 Co 14:15).',
        'Cultivar comunicação clara, humilde e centrada em Cristo.',
        'Respeitar a ordem litúrgica e o cuidado com quem visita a igreja pela primeira vez.',
      ],
      avoidingExcesses:
        'Rejeite tanto a desordem sem interpretação quanto a invenção artificial de interpretações desconectadas da Escritura.',
      servingOthers:
        'Empenhe-se para que a linguagem usada na igreja seja acessível, acolhedora e edificante para todos.',
      theologicalGuardrail: GUARDRAIL_MANIFESTATION,
    },
    step6Quiz: [
      {
        id: 'gq-int-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Por que Paulo valoriza a interpretação de línguas em 1 Coríntios 14:5 e 14:26?',
        options: [
          'Para tornar o culto mais longo.',
          'Para que toda a igreja compreenda a mensagem e receba edificação.',
          'Para substituir a leitura bíblica.',
          'Para destacar o intérprete acima dos presbíteros.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 14:5, 26',
        explanation:
          'A finalidade explícita da interpretação é tornar compreensível a mensagem para que toda a congregação seja edificada.',
        contextualization: 'Entendimento compartilhado é essencial na adoração congregacional.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-int-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Segundo 1 Coríntios 14:16, o que falta quando alguém dá graças no culto de forma incompreensível aos presentes?',
        options: [
          'Os presentes não conseguem entender para dizer o “Amém” consciente.',
          'Deus deixa de ouvir orações em silêncio.',
          'O culto perde a validade jurídica.',
          'Nenhuma consequência, pois a compreensão não importa no culto.',
        ],
        correctIndex: 0,
        reference: '1 Coríntios 14:16',
        explanation:
          'Paulo lembra que o ouvinte precisa compreender o que está sendo dito para concordar conscientemente com o “Amém”.',
        contextualization: 'Comunhão exige clareza mútua.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-int-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual critério indispensável deve ser aplicado a qualquer interpretação apresentada em público?',
        options: [
          'Deve ser aceita sem avaliação se soar poética.',
          'Deve harmonizar-se integralmente com a Escritura e visar edificação ordenada.',
          'Pode contradizer um versículo claro se trouxer emoção.',
          'Serve para dar ordens particulares à congregação.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 14:26, 40; 1 Tessalonicenses 5:21',
        explanation:
          'Nenhuma expressão no culto está acima da Escritura; toda fala pública passa pelo crivo da Palavra e da ordem.',
        contextualization: 'A Palavra escrita é o padrão constante de discernimento.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'A interpretação de línguas existe para que a adoração congregacional seja compreensível, ordenada e verdadeiramente edificante para toda a igreja.',
      finalReflection:
        'Como você pode contribuir para que o ambiente da sua comunidade seja claro, acolhedor e compreensível a todos?',
      furtherStudyReferences: ['1 Coríntios 12:10, 30', '1 Coríntios 14:5–19, 26–28'],
    },
  },

  // =========================================================================
  // TEMA 2: DONS DE SERVIÇO, LIDERANÇA E EDIFICAÇÃO — ROMANOS 12:6–8 (6 dons)
  // =========================================================================
  {
    id: 'gs-servico',
    themeId: 'tema-servico',
    name: 'Serviço (ministério)',
    shortReference: 'Rm 12:7',
    subtitle: 'Dedicação prática, fiel e discreta às necessidades concretas do Corpo de Cristo.',
    step1Knowing: {
      whatIs:
        'O dom de serviço (“diakonia”) é a capacitação concedida pela graça de Deus para perceber necessidades práticas e supri-las com alegria, constância e cuidado.',
      purpose:
        'Sustentar a vida diária da comunidade cristã, liberando outros ministérios e tornando visível o amor de Jesus em ações concretas.',
      churchImportance:
        'Sem o serviço fiel nos bastidores, a igreja não acolhe bem, não cuida dos necessitados e não mantém sua missão com excelência.',
      distinctionsVsSimilar:
        'Embora todo cristão seja chamado a servir como discípulo de Jesus (Mc 10:45), o dom de serviço manifesta-se em especial sensibilidade prática e alegria constante no cuidado operacional. Difere do Fruto do Espírito por ser uma função de serviço no Corpo, e não um traço de caráter isolado.',
    },
    step2Biblical: {
      references: ['Romanos 12:6–7', '1 Pedro 4:10–11', 'Atos 6:1–6', 'Romanos 16:1–2'],
      passageContext:
        'Em Romanos 12:3–8, Paulo fundamenta todos os dons na humildade (“não pense de si mesmo além do que convém”) e na unidade de um só corpo com muitos membros.',
      occurrencesExplanation:
        'A palavra grega “diakonia” significa literalmente servir à mesa ou atender necessidades concretas — a mesma raiz do serviço diaconal e do próprio ministério terreno de Jesus (Mc 10:45).',
      biblicalExamples: [
        {
          reference: 'Romanos 16:1–2',
          summary:
            'Febe, serva (“diakonos”) da igreja em Cencreia, é recomendada por Paulo como protetora e auxiliadora fiel de muitos cristãos.',
        },
        {
          reference: 'Atos 9:36–39',
          summary:
            'Dorcas (Tabita) dedica sua vida a obras de caridade e confecção de vestes para viúvas necessitadas em Jope.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece no cuidado de famílias, na assistência a necessitados, na organização de reuniões e no apoio fiel a quem ensina e lidera.',
      edificationPurpose:
        'Faz a igreja funcionar com calor humano, ordem e testemunho coerente diante da sociedade.',
      responsibleExercise:
        'Servir com alegria e constância (“se é ministério, dediquemo-nos ao ministério”, Rm 12:7), sem buscar aplauso nem se deixar levar pelo esgotamento.',
      cautionsAndLimits:
        'Evitar o ressentimento por trabalhar nos bastidores (como Marta em Lc 10:40) e evitar assumir tarefas demais sem descanso e vida devocional.',
    },
    step4Discernment: {
      howToStudy:
        'Leia Romanos 12:1–13 observando como o serviço prático flui diretamente da adoração (“sacrifício vivo”) e do amor sem fingimento.',
      principlesOfLoveAndOrder:
        '1 Pedro 4:11 orienta: “se alguém serve, faça-o na força que Deus supre, para que, em todas as coisas, seja Deus glorificado”.',
      reflectiveQuestions: [
        'Sirvo pela alegria de amar a Cristo e às pessoas ou esperando reconhecimento humano?',
        'Consigo equilibrar serviço ativo com tempo calmo aos pés de Jesus (Lc 10:38–42)?',
        'Sei pedir ajuda e dividir tarefas quando estou sobrecarregado?',
      ],
      matureCounselGuidance:
        'Converse com líderes da sua igreja sobre áreas práticas onde há necessidade real, alinhando dedicação, família e saúde.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Contemple o exemplo de Jesus lavando os pés dos discípulos (Jo 13:1–17) para renovar o sentido espiritual de cada tarefa simples.',
      preparationPractices: [
        'Desenvolver olhar atento para necessidades silenciosas que passam despercebidas.',
        'Cumprir combinados com pontualidade e integridade.',
        'Integrar outros voluntários ao serviço para multiplicar o cuidado sem centralização.',
      ],
      avoidingExcesses:
        'Fuja do ativismo sem oração e da comparação injusta entre tarefas “visíveis” e “invisíveis”.',
      servingOthers:
        'Acolha, apoie e valorize pessoas que servem discretamente na igreja e na comunidade.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-ser-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Segundo 1 Pedro 4:11, com qual recurso e com qual finalidade o serviço cristão deve ser exercido?',
        options: [
          'Com força exclusivamente humana para obter visibilidade.',
          'Na força que Deus supre, para que em todas as coisas Deus seja glorificado por meio de Jesus Cristo.',
          'Apenas quando houver remuneração ou cargo oficial.',
          'Somente em tarefas públicas no púlpito.',
        ],
        correctIndex: 1,
        reference: '1 Pedro 4:11',
        explanation:
          'Pedro ensina que o serviço prático é tão espiritual quanto a pregação: realiza-se na força que Deus supre para a glória dEle.',
        contextualization: 'Nenhuma tarefa fiel feita a Cristo é “menor”.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-ser-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'O que o episódio de Marta e Maria (Lucas 10:38–42) alerta a quem serve intensamente?',
        options: [
          'Que servir em tarefas práticas é errado.',
          'Que o serviço ansioso não deve sufocar a comunhão tranquila com Jesus nem gerar ressentimento contra outros.',
          'Que ninguém deve preparar refeições ou receber hóspedes.',
          'Que apenas quem não trabalha pode ouvir Jesus.',
        ],
        correctIndex: 1,
        reference: 'Lucas 10:38–42',
        explanation:
          'Jesus não condena o serviço de Marta, mas sua ansiedade agitada e queixa, lembrando que a comunhão com Ele sustenta todo serviço.',
        contextualization: 'Serviço saudável nasce da comunhão, nunca da ansiedade.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-ser-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Em Romanos 12:3–7, qual atitude fundamental precede o exercício do dom de serviço?',
        options: [
          'Competição para provar quem faz mais na igreja.',
          'Sóbria humildade, reconhecendo que somos membros uns dos outros em um só Corpo.',
          'Isolamento para não precisar trabalhar em equipe.',
          'Fazer tudo sozinho sem jamais descansar.',
        ],
        correctIndex: 1,
        reference: 'Romanos 12:3–7',
        explanation:
          'Paulo exige sobriedade e humildade: cada membro reconhece seu papel sem soberba nem inferioridade.',
        contextualization: 'Interdependência protege contra orgulho e exaustão.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de serviço expressa o amor concreto de Cristo nas necessidades diárias da igreja, exercido na força de Deus com humildade, alegria e equilíbrio.',
      finalReflection:
        'Qual necessidade prática silenciosa ao seu redor você pode atender nesta semana sem buscar aplauso?',
      furtherStudyReferences: ['Romanos 12:1–8', '1 Pedro 4:10–11', 'João 13:1–17', 'Romanos 16:1–2'],
    },
  },

  {
    id: 'gs-ensino',
    themeId: 'tema-servico',
    name: 'Ensino',
    shortReference: 'Rm 12:7',
    subtitle: 'Explicação clara, fiel e transformadora das Escrituras para firmar discípulos na fé.',
    step1Knowing: {
      whatIs:
        'O dom de ensino (“didaskalia”) é a capacitação concedida pelo Espírito para investigar, organizar e explicar as verdades bíblicas de modo claro, fiel e aplicável à vida.',
      purpose:
        'Formar discípulos conscientes, combater a superficialidade e capacitar a igreja a compreender e viver as Escrituras.',
      churchImportance:
        'Mantém a congregação alicerçada na sã doutrina, evitando distorções bíblicas e promovendo crescimento sólido de geração em geração.',
      distinctionsVsSimilar:
        'Difere de mera oratória persuasiva ou habilidade pedagógica secular (habilidade natural), pois envolve fidelidade reverente ao texto bíblico e compromisso com a transformação espiritual. Relaciona-se ao ofício de mestre em Efésios 4:11, mas aqui foca na função prática de ensinar no Corpo.',
    },
    step2Biblical: {
      references: ['Romanos 12:7', '2 Timóteo 2:2, 15', 'Tiago 3:1', 'Atos 18:24–26'],
      passageContext:
        'Em Romanos 12:7, Paulo exorta: “o que ensina esmere-se no fazê-lo”. O ensino bíblico exige dedicação séria, estudo fiel e coerência de vida.',
      occurrencesExplanation:
        'A igreja primitiva perseverava na doutrina dos apóstolos (At 2:42). Em Atos 18:26, Priscila e Áquila ilustram o ensino acolhedor e preciso ao expor com maior exatidão o caminho de Deus a Apolo.',
      biblicalExamples: [
        {
          reference: 'Neemias 8:7–8',
          summary:
            'Esdras e os levitas leem o livro da Lei distintamente e explicam o sentido para que todo o povo compreenda.',
        },
        {
          reference: 'Atos 18:24–26',
          summary:
            'Priscila e Áquila recebem Apolo em particular e lhe explicam com mansidão e exatidão o caminho de Deus.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Acontece em escolas bíblicas, discipulados pessoais, pequenos grupos, famílias e na exposição congregacional do texto.',
      edificationPurpose:
        'Gera clareza real: o aluno sai compreendendo melhor o próprio texto bíblico, não apenas admirando quem ensinou.',
      responsibleExercise:
        'Preparar-se com rigor no contexto bíblico, respeitar o ritmo dos estudantes e ter humildade para dizer “não sei, vou pesquisar”.',
      cautionsAndLimits:
        'Tiago 3:1 adverte sobre a responsabilidade redobrada de quem ensina: evitar improviso descuidado, orgulho intelectual ou ensino desconectado da prática cristã.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 2 Timóteo 2:15 (“maneja bem a palavra da verdade”) e Tito 2:7–8 (integridade, sobriedade e linguagem sadia).',
      principlesOfLoveAndOrder:
        'Ensinar bem não é vencer debates nem exibir vocabulário difícil; é tornar a verdade de Cristo clara e vivível com amor.',
      reflectiveQuestions: [
        'Meu preparo nasce da leitura cuidadosa do contexto bíblico ou de frases soltas repetidas sem exame?',
        'Escuto dúvidas sinceras com paciência e respeito, sem constranger quem pergunta?',
        'Minha vida cotidiana procura coerência com aquilo que ensino aos outros?',
      ],
      matureCounselGuidance:
        'Antes de assumir responsabilidades de ensino, caminhe sob mentoria de professores e pastores experientes da igreja local.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Aprenda princípios saudáveis de interpretação bíblica (contexto histórico, literário e teológico) e leia bons comentários confiáveis.',
      preparationPractices: [
        'Ler a passagem várias vezes em mais de uma tradução antes de estruturar a aula.',
        'Explicar conceitos complexos em linguagem simples, fiel e participativa.',
        'Pedir retorno honesto de colegas e alunos para melhorar a clareza.',
      ],
      avoidingExcesses:
        'Evite tanto a frieza acadêmica sem compaixão quanto o anti-intelectualismo que despreza o estudo diligente.',
      servingOthers:
        'Invista em discipular novos convertidos, crianças, jovens e adultos que desejam aprender a ler a Bíblia com autonomia.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-ens-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Por que Tiago 3:1 recomenda sobriedade a quem deseja ensinar na igreja?',
        options: [
          'Porque ninguém deve ensinar as Escrituras.',
          'Porque quem ensina assume maior responsabilidade diante de Deus pela fidelidade e pelo impacto de suas palavras.',
          'Porque apenas professores universitários podem ensinar na igreja.',
          'Porque o ensino não precisa de preparo.',
        ],
        correctIndex: 1,
        reference: 'Tiago 3:1',
        explanation:
          'Tiago destaca a seriedade do ensino: palavras que moldam a fé de outros exigem integridade, preparo e temor a Deus.',
        contextualization: 'Responsabilidade gera humildade e diligência.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-ens-2',
        focus: 'aplicacao',
        difficulty: 'Fácil',
        prompt: 'O que o exemplo de Priscila e Áquila com Apolo (Atos 18:26) ensina sobre o modo de corrigir e ensinar?',
        options: [
          'Expor erros publicamente para humilhar o orador.',
          'Acolher em particular e explicar o caminho de Deus com maior exatidão e mansidão.',
          'Ignorar lacunas doutrinárias para evitar conversas.',
          'Proibir Apolo de continuar pregando para sempre.',
        ],
        correctIndex: 1,
        reference: 'Atos 18:24–26',
        explanation:
          'Eles combinaram fidelidade doutrinária com delicadeza relacional, fortalecendo ainda mais o ministério de Apolo.',
        contextualization: 'A verdade ensinada com mansidão multiplica frutos.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-ens-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual é a resposta mais íntegra quando um estudante faz uma pergunta bíblica difícil cuja resposta o professor desconhece no momento?',
        options: [
          'Inventar uma explicação rápida para não perder autoridade.',
          'Reconhecer com serenidade que não sabe na hora, pesquisar com cuidado e retornar com a resposta.',
          'Mudar de assunto e repreender o estudante.',
          'Dizer que dúvidas são sinal de incredulidade.',
        ],
        correctIndex: 1,
        reference: '2 Timóteo 2:15; Provérbios 11:2',
        explanation:
          'Honestidade intelectual protege a verdade bíblica e ensina aos alunos o valor da humildade e do estudo sério.',
        contextualization: 'Admitir “não sei” fortalece a confiança pedagógica.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de ensino comunica as Escrituras com fidelidade, clareza e integridade, formando discípulos maduros e humildes na Palavra.',
      finalReflection:
        'Qual passagem bíblica você poderia estudar com mais profundidade nesta semana para compartilhá-la com clareza com alguém?',
      furtherStudyReferences: ['Romanos 12:7', '2 Timóteo 2:2, 15', 'Neemias 8:1–8', 'Atos 18:24–28'],
    },
  },

  {
    id: 'gs-exortacao',
    themeId: 'tema-servico',
    name: 'Exortação (encorajamento)',
    shortReference: 'Rm 12:8',
    subtitle: 'Palavra oportuna que consola, fortalece e convida irmãos a perseverar em Cristo.',
    step1Knowing: {
      whatIs:
        'O dom de exortação (“paraklesis”) é a capacitação concedida pelo Espírito para colocar-se ao lado de alguém — encorajando, consolando e chamando à fidelidade prática em Cristo.',
      purpose:
        'Levantar corações desanimados, fortalecer quem enfrenta tentações ou cansaço e estimular passos concretos de obediência.',
      churchImportance:
        'Mantém viva a perseverança da comunidade (Hb 3:13), impedindo que pessoas desanimadas se isolem e esfriem na fé.',
      distinctionsVsSimilar:
        'Não é bronca ríspida nem positividade rasa desconectada da verdade. Em grego, “paraklesis” une consolo afetuoso e apelo firme à maturidade — equilibrando verdade e empatia.',
    },
    step2Biblical: {
      references: ['Romanos 12:8', 'Atos 4:36', 'Atos 11:22–24', 'Hebreus 10:24–25'],
      passageContext:
        'Em Romanos 12:8, Paulo liga a exortação imediatamente após o ensino: enquanto o ensino ilumina o entendimento, a exortação fortalece a vontade e o coração para viver a verdade.',
      occurrencesExplanation:
        'Barnabé recebeu dos apóstolos o apelido “Filho da Consolação/Encorajamento” (At 4:36) por sua forma constante de acolher, defender e animar outros discípulos.',
      biblicalExamples: [
        {
          reference: 'Atos 9:26–27',
          summary:
            'Quando todos temiam Saulo recém-convertido, Barnabé o acolhe, escuta sua história e o apresenta aos apóstolos.',
        },
        {
          reference: 'Atos 11:22–24',
          summary:
            'Em Antioquia, Barnabé alegra-se com a graça de Deus e exorta todos a permanecerem firmes no Senhor com coração decidido.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Manifesta-se no acompanhamento pessoal, em conversas francas e amorosas, em cartas pastorais e no apoio a quem recomeça após falhas.',
      edificationPurpose:
        'Transforma culpa paralisante em arrependimento esperançoso e cansaço em renovação espiritual.',
      responsibleExercise:
        'Ouvir profundamente antes de aconselhar, escolher o momento adequado e fundamentar o encorajamento na graça real de Cristo.',
      cautionsAndLimits:
        'Evitar respostas prontas para dores profundas, evitar confundir exortação com repreensão dura sem misericórdia, e respeitar limites de aconselhamento profissional quando necessário.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 1 Tessalonicenses 5:14 — Paulo mostra que encorajar exige discernimento: admoestar os desordenados, consolar os desanimados, amparar os fracos e ser paciente com todos.',
      principlesOfLoveAndOrder:
        'Verdade sem empatia fere; empatia sem verdade ilude. O encorajamento bíblico abraça ambas em Cristo (Ef 4:15).',
      reflectiveQuestions: [
        'Costumo ouvir realmente a dor do outro antes de oferecer conselhos ou versículos?',
        'Minhas palavras de correção deixam a pessoa esmagada ou apontam esperança de restauração?',
        'Procuro encorajar irmãos que estão cansados mesmo quando ninguém percebe?',
      ],
      matureCounselGuidance:
        'Em situações de sofrimento emocional grave ou crise complexa, caminhe junto com pastores e incentive apoio especializado quando indicado.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Medite nas cartas de Paulo aos Tessalonicenses e aos Filipenses para aprender o tom afetuoso e firme da exortação apostólica.',
      preparationPractices: [
        'Praticar escuta empática sem interromper nem minimizar a dor alheia.',
        'Enviar mensagens ou fazer visitas intencionais de encorajamento a irmãos desanimados.',
        'Aprender a oferecer segunda chance com sabedoria, como Barnabé fez com João Marcos (At 15:37–39; 2 Tm 4:11).',
      ],
      avoidingExcesses:
        'Evite tanto a aspereza crítica quanto a condescendência que nunca chama ao arrependimento quando há pecado destrutivo.',
      servingOthers:
        'Torne-se um porto seguro de encorajamento para novos convertidos, jovens e obreiros fatigados.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-exo-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual é o sentido bíblico abrangente da palavra “exortação” (“paraklesis”) em Romanos 12:8?',
        options: [
          'Apenas repreender com voz severa.',
          'Colocar-se ao lado para consolar, encorajar e estimular à fidelidade prática em Cristo.',
          'Elogiar tudo mesmo quando contradiz o evangelho.',
          'Evitar conversas pessoais profundas.',
        ],
        correctIndex: 1,
        reference: 'Romanos 12:8; Atos 11:23',
        explanation:
          '“Paraklesis” envolve proximidade afetuosa que consola o abatido e chama com firmeza amorosa à perseverança.',
        contextualization: 'Encorajamento bíblico fortalece tanto o coração quanto a obediência.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-exo-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Que sensibilidade pastoral Paulo ensina em 1 Tessalonicenses 5:14?',
        options: [
          'Tratar todas as pessoas com o mesmo tom ríspido.',
          'Adaptar o cuidado a cada necessidade: admoestar os insubmissos, consolar os desanimados e amparar os fracos com paciência.',
          'Ignorar os fracos até que se fortaleçam sozinhos.',
          'Delegar todo encorajamento apenas aos apóstolos.',
        ],
        correctIndex: 1,
        reference: '1 Tessalonicenses 5:14',
        explanation:
          'O encorajamento maduro distingue entre quem precisa de consolo, quem precisa de amparo e quem precisa de alerta amoroso.',
        contextualization: 'Sabedoria relacional multiplica a eficácia do cuidado cristão.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-exo-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Como Barnabé demonstrou discernimento e graça no exercício do encorajamento em Atos 9:26–27?',
        options: [
          'Espalhou desconfiança contra Paulo entre os irmãos.',
          'Acolheu Paulo, verificou sua história e construiu pontes de confiança junto aos apóstolos.',
          'Ignorou completamente a igreja em Jerusalém.',
          'Exigiu um cargo em troca de seu apoio.',
        ],
        correctIndex: 1,
        reference: 'Atos 9:26–27',
        explanation:
          'Barnabé enxergou a obra real da graça de Deus em Paulo e serviu de ponte restauradora na comunidade.',
        contextualization: 'Encorajadores constroem pontes onde o medo ergue muros.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de exortação coloca-se ao lado do próximo com escuta, consolo e verdade amorosa para fortalecer a perseverança em Cristo.',
      finalReflection:
        'Quem, na sua convivência, precisa hoje de uma palavra sincera de encorajamento e presença?',
      furtherStudyReferences: ['Romanos 12:8', 'Atos 4:36–37', 'Atos 11:22–26', '1 Tessalonicenses 5:14'],
    },
  },

  {
    id: 'gs-contribuicao',
    themeId: 'tema-servico',
    name: 'Contribuição (generosidade)',
    shortReference: 'Rm 12:8',
    subtitle: 'Alegria em repartir recursos com simplicidade, transparência e desapego para abençoar.',
    step1Knowing: {
      whatIs:
        'O dom de contribuição (“metadidomi”, repartir) é a capacitação concedida pela graça para administrar e compartilhar recursos materiais com alegria incomum, simplicidade e foco no Reino.',
      purpose:
        'Socorrer necessitados, sustentar missões e viabilizar projetos de serviço cristão sem apego nem ostentação.',
      churchImportance:
        'Traduz o evangelho em cuidado concreto pelos pobres, sustento missionário e liberdade em relação à ganância.',
      distinctionsVsSimilar:
        'Todos os cristãos são chamados à mordomia fiel e à generosidade (2 Co 9:7); o dom de contribuição manifesta uma alegria e visão especial em repartir. Não depende de ser rico (veja as igrejas da Macedônia em 2 Co 8:1–4) nem compra influência sobre a igreja.',
    },
    step2Biblical: {
      references: ['Romanos 12:8', '2 Coríntios 8:1–9', '2 Coríntios 9:6–12', 'Mateus 6:1–4'],
      passageContext:
        'Em Romanos 12:8, Paulo acrescenta um qualificador decisivo: “o que contribui, com liberalidade” (ou “simplicidade”, “haplotes” — sem segundas intenções nem busca de controle).',
      occurrencesExplanation:
        'A generosidade bíblica nunca é barganha com Deus para enriquecer; ela brota da graça de Cristo, que se fez pobre para nos enriquecer espiritualmente (2 Co 8:9).',
      biblicalExamples: [
        {
          reference: '2 Coríntios 8:1–5',
          summary:
            'Mesmo em profunda pobreza e provação, as igrejas da Macedônia transbordam em generosidade voluntária para socorrer irmãos necessitados.',
        },
        {
          reference: 'Lucas 8:1–3',
          summary:
            'Joana, Susana e muitas outras mulheres sustentam com seus bens o ministério itinerante de Jesus e dos discípulos.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Expressa-se no sustento de missões, no socorro discreto a famílias em necessidade e no apoio responsável a projetos comunitários.',
      edificationPurpose:
        'Alivia carências reais e gera ações de graças a Deus (2 Co 9:11–12).',
      responsibleExercise:
        'Contribuir com planejamento honesto, discrição (Mt 6:3–4) e apoio a iniciativas sérias que prestam contas com transparência.',
      cautionsAndLimits:
        'Jamais usar doações para controlar decisões pastorais, exigir privilégios ou humilhar quem recebe ajuda; rejeitar toda teologia de troca financeira com Deus.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 2 Coríntios 8–9 inteiros e Mateus 6:1–4 para compreender a motivação pura, voluntária e transparente da generosidade cristã.',
      principlesOfLoveAndOrder:
        '“Cada um contribua segundo tiver proposto no coração, não com tristeza ou por necessidade; porque Deus ama a quem dá com alegria” (2 Co 9:7).',
      reflectiveQuestions: [
        'Quando ajudo alguém ou apoio uma causa, faço-o com simplicidade ou esperando reconhecimento e influência?',
        'Minha generosidade respeita a dignidade de quem recebe e a responsabilidade com minha própria família (1 Tm 5:8)?',
        'Apoio projetos que demonstram integridade e prestação de contas transparente (2 Co 8:20–21)?',
      ],
      matureCounselGuidance:
        'Ao participar de ações sociais ou ofertas coletivas, alinhe-se à diaconia e às lideranças íntegras da igreja para evitar desperdício ou dependência doentia.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Estude o princípio bíblico da mordomia: tudo o que possuímos pertence a Deus, e somos administradores fiéis (Sl 24:1).',
      preparationPractices: [
        'Organizar o orçamento pessoal com honestidade para separar conscientemente recursos para abençoar.',
        'Praticar generosidade discreta sem anunciar em público.',
        'Conhecer de perto projetos missionários e sociais confiáveis antes de apoiar.',
      ],
      avoidingExcesses:
        'Rejeite tanto a avareza que fecha a mão quanto a manipulação religiosa que promete riqueza automática em troca de ofertas.',
      servingOthers:
        'Use recursos, tempo e habilidades de planejamento para aliviar necessidades concretas de viúvas, órfãos, famílias e missões.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-conb-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'O que significa a recomendação de Paulo em Romanos 12:8 de contribuir com “liberalidade/simplicidade” (“haplotes”)?',
        options: [
          'Doar apenas para receber aplauso público.',
          'Repartir com coração sincero, generoso e livre de segundas intenções ou busca de controle.',
          'Contribuir somente quando sobram grandes fortunas.',
          'Exigir cargos na igreja proporcionalmente ao valor doado.',
        ],
        correctIndex: 1,
        reference: 'Romanos 12:8',
        explanation:
          '“Haplotes” indica sinceridade indivisa e generosidade pura, sem manipulação nem interesse oculto.',
        contextualization: 'A motivação do coração importa tanto quanto o recurso partilhado.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-conb-2',
        focus: 'aplicacao',
        difficulty: 'Fácil',
        prompt: 'Qual princípio governa a contribuição cristã em 2 Coríntios 9:7?',
        options: [
          'Coerção emocional para garantir maior arrecadação.',
          'Decisão voluntária, consciente e alegre, jamais sob tristeza ou pressão.',
          'Troca contratual para obrigar Deus a dar prosperidade material.',
          'Obrigação de expor o valor doado diante da congregação.',
        ],
        correctIndex: 1,
        reference: '2 Coríntios 9:7',
        explanation:
          'Paulo rejeita qualquer constrangimento ou tristeza: a generosidade cristã é livre, pensada e alegre.',
        contextualization: 'A graça produz liberdade, nunca barganha.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-conb-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Como a igreja deve reagir se um doador generoso tentar impor decisões particulares por causa do valor que ofertou?',
        options: [
          'Aceitar a exigência para não perder futuros recursos.',
          'Agradecer a oferta com respeito, mas manter a governança bíblica, coletiva e transparente sem privilégios.',
          'Humilhar o doador publicamente.',
          'Encerrar todas as ações sociais da igreja.',
        ],
        correctIndex: 1,
        reference: '2 Coríntios 8:20–21; Tiago 2:1–4',
        explanation:
          'As Escrituras proíbem favoritismo financeiro (Tg 2:1–4) e exigem integridade transparente na administração dos recursos (2 Co 8:20–21).',
        contextualization: 'Ofertas abençoam a missão; jamais compram autoridade.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de contribuição reparte recursos com simplicidade, alegria e transparência, refletindo a graça de Cristo sem ostentação nem barganha.',
      finalReflection:
        'De que maneira prática e discreta você pode praticar generosidade alegre nesta semana?',
      furtherStudyReferences: ['Romanos 12:8', '2 Coríntios 8:1–21', '2 Coríntios 9:6–15', 'Mateus 6:1–4'],
    },
  },

  {
    id: 'gs-lideranca',
    themeId: 'tema-servico',
    name: 'Liderança (presidir)',
    shortReference: 'Rm 12:8',
    subtitle: 'Coordenação diligente e servidora de pessoas e projetos para o bem comum da igreja.',
    step1Knowing: {
      whatIs:
        'O dom de liderança (“proistemi”, estar à frente para cuidar e conduzir) é a capacitação dada pelo Espírito para organizar esforços, inspirar visão saudável e cuidar de equipes com diligência.',
      purpose:
        'Dar direção clara, proteger voluntários contra a desorganização e manter projetos comunitários alinhados à missão de Cristo.',
      churchImportance:
        'Promove unidade, constância e cuidado responsável nas diversas frentes de trabalho da igreja local.',
      distinctionsVsSimilar:
        'Difere radicalmente do autoritarismo corporativo ou busca por poder pessoal (Mc 10:42–45). Também se distingue da administração (1 Co 12:28): enquanto a administração foca mais em sistemas, processos e recursos, a liderança foca especialmente em conduzir, cuidar e motivar pessoas.',
    },
    step2Biblical: {
      references: ['Romanos 12:8', 'Marcos 10:42–45', '1 Pedro 5:2–3', 'Êxodo 18:17–23'],
      passageContext:
        'Paulo resume o espírito desse dom em duas palavras: “o que preside, com diligência” (Rm 12:8) — dedicação responsável, zelo constante e seriedade no cuidado de quem lidera.',
      occurrencesExplanation:
        'O verbo grego “proistemi” carrega tanto a ideia de conduzir à frente quanto a de proteger e zelar (o mesmo verbo usado em 1 Tm 3:4–5 para o cuidado fiel da própria família).',
      biblicalExamples: [
        {
          reference: 'Neemias 2:17–18; 4:13–23',
          summary:
            'Neemias avalia a realidade com sobriedade, compartilha a visão com o povo, organiza equipes por famílias e trabalha lado a lado com todos.',
        },
        {
          reference: 'Êxodo 18:17–23',
          summary:
            'Moisés acolhe o conselho sábio de Jetro e descentraliza a liderança em equipe, protegendo a si mesmo e ao povo do esgotamento.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Manifesta-se na liderança servidora que escuta, delega com clareza, dá o exemplo e presta contas com transparência.',
      edificationPurpose:
        'Ajuda cada membro da equipe a florescer em seu chamado, mantendo paz e propósito compartilhado.',
      responsibleExercise:
        'Liderar por exemplo e diálogo — jamais dominando sobre os que estão sob seu cuidado (1 Pe 5:3).',
      cautionsAndLimits:
        'Evitar centralização excessiva, autoritarismo, manipulação por culpa e descuido com o descanso e a saúde emocional dos voluntários.',
    },
    step4Discernment: {
      howToStudy:
        'Compare Marcos 10:42–45 com 1 Timóteo 3:1–7 e 1 Pedro 5:1–4: a Bíblia mede a liderança primeiro pelo caráter e pela humildade, não pelo carisma.',
      principlesOfLoveAndOrder:
        'Liderança cristã é serviço com responsabilidade; quem não sabe servir e prestar contas ainda não está pronto para liderar.',
      reflectiveQuestions: [
        'As pessoas que caminham comigo sentem-se cuidadas e capacitadas ou pressionadas e exaustas?',
        'Tenho facilidade para ouvir críticas respeitosas e corrigir a rota quando erro?',
        'Busco formar outros líderes ou centralizo tudo em mim?',
      ],
      matureCounselGuidance:
        'Todo líder saudável caminha sob mentoria, conselho plural e prestação de contas clara na igreja local.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Estude o modelo de liderança servidora de Jesus nos Evangelhos e as qualificações de caráter nas Epístolas Pastorais.',
      preparationPractices: [
        'Praticar delegação saudável com expectativas claras e acompanhamento gentil.',
        'Proteger voluntários contra sobrecarga, incentivando ritmo sustentável.',
        'Comunicar decisões com clareza, justiça e transparência.',
      ],
      avoidingExcesses:
        'Fuja tanto do controle rígido que sufoca pessoas quanto da omissão que evita decisões necessárias.',
      servingOthers:
        'Coloque sua diligência para organizar equipes de acolhimento, discipulado, ação social ou ensino.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-lid-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual contraste Jesus estabelece em Marcos 10:42–45 sobre a liderança no Reino de Deus?',
        options: [
          'Que líderes cristãos devem dominar com rigor ainda maior que governantes seculares.',
          'Que entre os discípulos a grandeza consiste em servir, seguindo o exemplo do próprio Cristo.',
          'Que não deve existir nenhuma liderança na igreja.',
          'Que liderança depende apenas de prestígio social.',
        ],
        correctIndex: 1,
        reference: 'Marcos 10:42–45',
        explanation:
          'Jesus inverte a lógica do poder opressor: liderar no Reino é servir com entrega e humildade.',
        contextualization: 'Autoridade espiritual nasce do serviço, nunca da imposição.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-lid-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Que lição prática Moisés aprendeu com Jetro em Êxodo 18:17–23?',
        options: [
          'Que um bom líder deve resolver todos os problemas sozinho.',
          'Que compartilhar responsabilidades com pessoas íntegras e capazes protege o líder e serve melhor ao povo.',
          'Que organização administrativa atrapalha a espiritualidade.',
          'Que líderes não precisam ouvir conselhos.',
        ],
        correctIndex: 1,
        reference: 'Êxodo 18:17–23',
        explanation:
          'Delegar com sabedoria evita o esgotamento e multiplica o cuidado comunitário.',
        contextualization: 'Liderança madura forma equipes em vez de centralizar tudo.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-lid-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual advertência Pedro dirige aos líderes em 1 Pedro 5:2–3?',
        options: [
          'Exercer a liderança por constrangimento ou interesse financeiro.',
          'Servir espontaneamente, sem ganância e sem domínio opressor, tornando-se modelo do rebanho.',
          'Manter distância das necessidades reais da igreja.',
          'Impedir que outros membros opinem.',
        ],
        correctIndex: 1,
        reference: '1 Pedro 5:2–3',
        explanation:
          'Pedro descarta coerção, ganância e autoritarismo, colocando o exemplo íntegro no centro da liderança.',
        contextualization: 'Caráter coerente legitima a liderança bíblica.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de liderança coordena pessoas e projetos com diligência, exemplo íntegro e coração servidor, sempre prestando contas à igreja.',
      finalReflection:
        'Como você pode exercer diligência e cuidado servidor hoje sem centralizar nem sobrecarregar quem caminha com você?',
      furtherStudyReferences: ['Romanos 12:8', 'Marcos 10:42–45', '1 Pedro 5:1–4', 'Êxodo 18:13–24'],
    },
  },

  {
    id: 'gs-misericordia',
    themeId: 'tema-servico',
    name: 'Misericórdia',
    shortReference: 'Rm 12:8',
    subtitle: 'Compaixão ativa e alegre diante dos que sofrem, tornando palpável o amor de Cristo.',
    step1Knowing: {
      whatIs:
        'O dom de misericórdia (“eleon”) é a capacitação concedida pelo Espírito para perceber a dor alheia com profunda sensibilidade e responder com compaixão concreta e alegre.',
      purpose:
        'Acolher enfermos, enlutados, solitários e vulneráveis, manifestando a ternura prática de Jesus.',
      churchImportance:
        'Humaniza a igreja, impede que a ortodoxia se torne fria e oferece um testemunho irrefutável do evangelho.',
      distinctionsVsSimilar:
        'Embora todo cristão seja chamado a ser misericordioso (Lc 6:36; virtude cristã), o dom de misericórdia envolve uma disposição especial e perseverante para estar perto de sofrimentos prolongados. Também não é sentimentalismo passivo sem ação.',
    },
    step2Biblical: {
      references: ['Romanos 12:8', 'Lucas 10:25–37', 'Tiago 1:27', 'Mateus 25:35–40'],
      passageContext:
        'Em Romanos 12:8, Paulo encerra a lista com um detalhe surpreendente: “o que exerce misericórdia, com alegria” — porque quem sofre não precisa de pena pesada ou obrigação fria, mas de presença acolhedora e luminosa.',
      occurrencesExplanation:
        'A misericórdia bíblica une sentimento genuíno e gesto prático: na parábola do Bom Samaritano (Lc 10:33–35), a compaixão move imediatamente ao cuidado concreto e contínuo.',
      biblicalExamples: [
        {
          reference: 'Lucas 10:30–37',
          summary:
            'O samaritano move-se de íntima compaixão, cuida das feridas do desconhecido, interrompe sua agenda e garante abrigo e assistência.',
        },
        {
          reference: 'Mateus 9:36',
          summary:
            'Jesus contempla as multidões cansadas e abatidas com profunda compaixão, ensinando, curando e acolhendo.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece em visitas a hospitais e lares, escuta paciente a enlutados, apoio a órfãos, idosos, pessoas em luto e famílias vulneráveis.',
      edificationPurpose:
        'Restaura dignidade e esperança, lembrando aos que sofrem que não foram esquecidos por Deus nem pela igreja.',
      responsibleExercise:
        'Unir ternura com limites emocionais saudáveis e trabalho em equipe, evitando absorver sozinho toda dor do mundo.',
      cautionsAndLimits:
        'Evitar piedade apenas verbal sem ação (Tg 2:15–16), evitar fomentar dependência emocional doentia e cuidar da própria saúde para não chegar à fadiga por compaixão.',
    },
    step4Discernment: {
      howToStudy:
        'Leia Lucas 10:25–37 e Tiago 2:14–17 observando como a misericórdia autêntica alia proximidade, respeito à dignidade e discernimento prático.',
      principlesOfLoveAndOrder:
        'A misericórdia com alegria (Rm 12:8) trata quem sofre como irmão digno de honra, nunca como objeto de superioridade moral.',
      reflectiveQuestions: [
        'Minha compaixão traduz-se em gestos simples e concretos de presença e apoio?',
        'Consigo cuidar de quem sofre mantendo limites saudáveis e apoio da comunidade?',
        'Trato pessoas vulneráveis com dignidade, alegria e escuta respeitosa?',
      ],
      matureCounselGuidance:
        'Cuidar de casos delicados (luto, doença grave, vulnerabilidade social) funciona melhor em rede com a diaconia, pastores e serviços de apoio.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Contemple a misericórdia que você mesmo recebeu em Cristo (Ef 2:4–5); quem conhece a graça aprende a acolher sem julgamento.',
      preparationPractices: [
        'Aprender a estar presente em silêncio compassivo quando não há explicações simples para a dor.',
        'Participar de equipes de visitação e assistência social responsável.',
        'Cultivar descanso, oração e partilha com a igreja para renovar as forças emocionais.',
      ],
      avoidingExcesses:
        'Evite tanto a indiferença fria quanto a tentativa de “salvar” sozinho todos os problemas alheios sem equilíbrio.',
      servingOthers:
        'Lembre-se de idosos, enfermos, cuidadores cansados e visitantes recém-chegados que precisam de acolhimento gentil.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-mis-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Por que Paulo recomenda em Romanos 12:8 que a misericórdia seja exercida “com alegria”?',
        options: [
          'Para minimizar a seriedade da dor alheia.',
          'Para que o cuidado chegue com ternura luminosa e dignidade, e não como peso frio ou pena constrangedora.',
          'Porque quem sente tristeza não pode ajudar ninguém.',
          'Porque a misericórdia só se aplica a momentos festivos.',
        ],
        correctIndex: 1,
        reference: 'Romanos 12:8',
        explanation:
          'A alegria serena comunica acolhimento genuíno e devolve dignidade a quem sofre, evitando que a pessoa se sinta um fardo.',
        contextualization: 'O modo como cuidamos é parte da cura.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-mis-2',
        focus: 'aplicacao',
        difficulty: 'Fácil',
        prompt: 'Qual é a postura mais bíblica diante de uma família recém-enlutada?',
        options: [
          'Explicar rapidamente todas as causas espirituais do sofrimento.',
          'Oferecer presença acolhedora, escuta respeitosa e auxílio prático sem frases prontas.',
          'Evitar contato para não se envolver emocionalmente.',
          'Cobrar que demonstrem alegria imediata.',
        ],
        correctIndex: 1,
        reference: 'Romanos 12:15; Lucas 10:33–35',
        explanation:
          '“Chorai com os que choram” (Rm 12:15) ensina que presença compassiva e cuidado concreto edificam muito mais do que explicações apressadas.',
        contextualization: 'Empatia real respeita o tempo do luto.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-mis-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Que cuidado preserva a saúde de quem atua frequentemente em ministérios de misericórdia?',
        options: [
          'Assumir sozinho todas as crises sem dividir com a igreja.',
          'Trabalhar em equipe, manter limites emocionais saudáveis e cultivar vida de oração e descanso.',
          'Tornar-se emocionalmente insensível.',
          'Ajudar apenas pessoas próximas.',
        ],
        correctIndex: 1,
        reference: 'Gálatas 6:2; Marcos 6:31',
        explanation:
          'Cuidar em comunidade e respeitar limites previne o esgotamento e sustenta uma compaixão duradoura.',
        contextualization: 'Quem cuida também precisa ser cuidado pelo Corpo.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de misericórdia transforma a compaixão de Cristo em cuidado prático, alegre e digno para quem sofre, exercido em comunidade e equilíbrio.',
      finalReflection:
        'Que gesto simples de compaixão prática você pode oferecer nesta semana a alguém que atravessa um período difícil?',
      furtherStudyReferences: ['Romanos 12:8, 15', 'Lucas 10:25–37', 'Tiago 1:27', 'Mateus 25:34–40'],
    },
  },

  // =========================================================================
  // TEMA 3: DONS MINISTERIAIS E CAPACITAÇÃO DA IGREJA — EFÉSIOS 4:11–16 (5 dons)
  // =========================================================================
  {
    id: 'gm-apostolo',
    themeId: 'tema-ministeriais',
    name: 'Apóstolo',
    shortReference: 'Ef 4:11; 2:20',
    subtitle: 'Vocação missionária pioneira para plantar e fortalecer comunidades, distinta dos Doze fundacionais.',
    step1Knowing: {
      whatIs:
        'Em Efésios 4:11, Cristo concede apóstolos (“enviados”) à igreja. É fundamental distinguir os apóstolos fundacionais de Cristo (os Doze e Paulo, testemunhas da ressurreição e autores inspirados, Ef 2:20) da função missionária pioneira de enviar e plantar igrejas em novas fronteiras.',
      purpose:
        'Lançar bases fiéis do evangelho onde Cristo ainda não é conhecido e fortalecer comunidades recém-formadas na sã doutrina.',
      churchImportance:
        'Mantém a visão missionária da igreja voltada para fora, alcançando novas regiões e culturas com fidelidade ao evangelho.',
      distinctionsVsSimilar:
        'Nenhuma liderança atual possui autoridade apostólica infalível ou revelatória igual à dos apóstolos do Novo Testamento (Ef 2:20). O serviço pioneiro hoje presta contas à igreja local e se submete integralmente à Escritura.',
    },
    step2Biblical: {
      references: ['Efésios 4:11–13', 'Efésios 2:20', 'Atos 13:1–4', '1 Coríntios 15:7–9'],
      passageContext:
        'Em Efésios 4:7–16, Paulo descreve cinco dons ministeriais concedidos pelo Cristo ressurreto com um único alvo em 4:12: “aperfeiçoamento dos santos para o desempenho do seu serviço, para a edificação do corpo de Cristo”.',
      occurrencesExplanation:
        'No Novo Testamento, “apostolos” é usado em sentido estrito para os apóstolos fundacionais de Cristo (At 1:21–22; Ef 2:20) e em sentido amplo para enviados missionários das igrejas (como Barnabé em At 14:14 e Epafrodito em Fp 2:25).',
      biblicalExamples: [
        {
          reference: 'Atos 13:1–4',
          summary:
            'A igreja em Antioquia ora, impõe as mãos e envia Barnabé e Saulo para abrir novas frentes missionárias, às quais eles depois retornam para prestar contas (At 14:26–27).',
        },
        {
          reference: 'Romanos 15:20',
          summary:
            'Paulo descreve o impulso missionário pioneiro de anunciar o evangelho onde Cristo ainda não fora anunciado.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece no envio missionário transcultural, na plantação de novas igrejas saudáveis e na formação de lideranças locais autônomas.',
      edificationPurpose:
        'Expande o alcance do evangelho e capacita cada congregação a crescer com maturidade própria em Cristo.',
      responsibleExercise:
        'Servir com humildade sacrificial, transparência financeira e submissão real à igreja enviadora — sem títulos pomposos nem hierarquia opressiva.',
      cautionsAndLimits:
        'Rejeitar reivindicações modernas de autoridade apostólica infalível, culto à personalidade, títulos que colocam alguém acima da igreja local ou novas “revelações” fora da Bíblia.',
    },
    step4Discernment: {
      howToStudy:
        'Compare Efésios 2:20 (o fundamento único já lançado) com Efésios 4:11–16 (o serviço contínuo de equipar os santos) e Atos 14:26–27 (prestação de contas à igreja).',
      principlesOfLoveAndOrder:
        'O verdadeiro enviado de Cristo jamais constrói um império pessoal; ele aponta para Jesus e fortalece comunidades saudáveis.',
      reflectiveQuestions: [
        'Compreendo claramente a diferença entre os apóstolos fundacionais da Bíblia e o trabalho missionário pioneiro hoje?',
        'Desconfio com sabedoria de títulos religiosos usados para exigir obediência inquestionável?',
        'Como minha igreja pode apoiar missionários pioneiros que servem com humildade e prestação de contas?',
      ],
      matureCounselGuidance:
        'Qualquer chamado missionário pioneiro deve ser discernido, preparado e enviado junto à igreja local e lideranças maduras (At 13:2–3).',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Estude o livro de Atos dos Apóstolos observando o envio, o sofrimento sacrificial, o discipulado e a prestação de contas missionária.',
      preparationPractices: [
        'Orar regularmente por povos não alcançados e plantadores de igrejas.',
        'Aprender sensibilidade cultural sem negociar a fidelidade ao evangelho.',
        'Valorizar a formação de líderes locais em vez de dependência pessoal.',
      ],
      avoidingExcesses:
        'Evite tanto o autoritarismo de “títulos apostólicos” modernos quanto a acomodação que esquece a missão pioneira da igreja.',
      servingOthers:
        'Apoie projetos sérios de plantação de igrejas e missões transculturais com oração, parceria e fidelidade.',
      theologicalGuardrail: GUARDRAIL_MINISTERIAL,
    },
    step6Quiz: [
      {
        id: 'gq-apo-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Segundo Efésios 4:12, qual é o propósito central dos cinco dons ministeriais listados em Efésios 4:11?',
        options: [
          'Concentrar todo o trabalho da igreja nas mãos de cinco títulos exclusivos.',
          'Aperfeiçoar (equipar) os santos para o desempenho do serviço e a edificação do Corpo de Cristo.',
          'Criar hierarquia de prestígio acima da congregação.',
          'Substituir a responsabilidade dos demais membros.',
        ],
        correctIndex: 1,
        reference: 'Efésios 4:11–12',
        explanation:
          'Os dons ministeriais existem para equipar todo o povo de Deus para servir, não para monopolizar o ministério.',
        contextualization: 'Toda liderança bíblica multiplica o serviço do Corpo inteiro.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-apo-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Por que é essencial distinguir os apóstolos fundacionais (Ef 2:20) do trabalho missionário pioneiro hoje?',
        options: [
          'Porque hoje ainda estamos escrevendo novos livros para a Bíblia.',
          'Porque o fundamento apostólico das Escrituras já foi lançado de uma vez por todas; missionários hoje servem sob a Bíblia e prestam contas à igreja.',
          'Porque missões pioneiras não existem mais.',
          'Porque não há diferença entre os dois sentidos.',
        ],
        correctIndex: 1,
        reference: 'Efésios 2:20; Atos 14:26–27',
        explanation:
          'O cânon apostólico é único e irrepetível; hoje o papel missionário pioneiro submete-se integralmente à Escritura e à comunidade.',
        contextualization: 'Essa distinção protege a igreja contra abusos de autoridade.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-apo-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'O que Paulo e Barnabé fizeram ao retornar a Antioquia em Atos 14:26–27?',
        options: [
          'Exigiram que a igreja se curvasse à sua autoridade pessoal.',
          'Reuniram a igreja e relataram com transparência tudo o que Deus fizera por meio deles.',
          'Recusaram-se a dar explicações sobre a viagem.',
          'Mudaram a doutrina ensinada em Jerusalém.',
        ],
        correctIndex: 1,
        reference: 'Atos 14:26–27',
        explanation:
          'Mesmo sendo apóstolos missionários, eles prestaram contas humildemente à igreja que os enviara.',
        contextualization: 'Prestação de contas é marca de saúde ministerial.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom ministerial de apóstolo aponta para a vocação missionária pioneira que planta e fortalece igrejas, claramente distinta da autoridade fundacional irrepetível dos apóstolos bíblicos.',
      finalReflection:
        'Como você pode cultivar um coração missionário que ora e apoia a expansão fiel do evangelho com humildade?',
      furtherStudyReferences: ['Efésios 2:19–22', 'Efésios 4:11–16', 'Atos 13:1–4', 'Atos 14:26–28'],
    },
  },

  {
    id: 'gm-profeta',
    themeId: 'tema-ministeriais',
    name: 'Profeta (ministério)',
    shortReference: 'Ef 4:11; At 15:32',
    subtitle: 'Ministério contínuo de proclamação corajosa da verdade bíblica, consolo e chamada à santidade.',
    step1Knowing: {
      whatIs:
        'Em Efésios 4:11, o profeta representa um serviço ministerial contínuo voltado a proclamar a verdade de Deus com clareza, chamar a igreja à fidelidade ética e fortalecer o povo em tempos difíceis.',
      purpose:
        'Despertar consciência espiritual, confrontar incoerências com amor e renovar a esperança da igreja nas promessas de Deus.',
      churchImportance:
        'Impede que a comunidade se acomode à injustiça, à superficialidade moral ou à perda do primeiro amor.',
      distinctionsVsSimilar:
        'Distingue-se dos profetas canônicos do AT e do fundamento apostólico-profético único de Efésios 2:20 (ninguém acrescenta nova Escritura). Também se distingue do dom pontual de profecia em 1 Co 12:10 por descrever um ministério reconhecido e contínuo de equipar a igreja.',
    },
    step2Biblical: {
      references: ['Efésios 4:11–15', 'Efésios 2:20', 'Atos 15:32', 'Atos 13:1'],
      passageContext:
        'Na igreja primitiva (como em Antioquia, At 13:1), profetas e mestres serviam lado a lado no ensino, na adoração e no encorajamento da comunidade, sempre em unidade.',
      occurrencesExplanation:
        'Em Atos 15:32, Judas e Silas exercem o ministério profético consolando e confirmando os irmãos com muitas palavras edificantes — muito diferente de estereótipos de condenação amarga.',
      biblicalExamples: [
        {
          reference: 'Atos 15:32',
          summary:
            'Judas e Silas fortalecem e encorajam a igreja em Antioquia após a decisão do Concílio de Jerusalém.',
        },
        {
          reference: '2 Samuel 12:1–13',
          summary:
            'Natã confronta o pecado de Davi com coragem, sabedoria e foco na restauração diante de Deus.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece na pregação fiel e corajosa da Escritura, na defesa da justiça e da santidade e no consolo firme em tempos de crise.',
      edificationPurpose:
        'Conduz a comunidade ao arrependimento genuíno e à maturidade ética em Cristo.',
      responsibleExercise:
        '“Seguindo a verdade em amor” (Ef 4:15) — jamais substituindo a Palavra escrita nem condenando sem compaixão.',
      cautionsAndLimits:
        'Evitar tom acusador e arrogante, evitar previsões sensacionalistas e nunca se colocar fora da prestação de contas da igreja local.',
    },
    step4Discernment: {
      howToStudy:
        'Leia Efésios 4:11–16 inteiro e compare com Miqueias 6:8 e 1 Coríntios 14:3: verdade firme sempre caminha com justiça, misericórdia e humildade.',
      principlesOfLoveAndOrder:
        'A voz profética fiel ama a igreja que exorta e inclui a si mesma na necessidade diária da graça de Cristo.',
      reflectiveQuestions: [
        'Quando confronto um erro à luz da Bíblia, faço-o com amor e desejo de restauração?',
        'Submeto toda convicção ao exame objetivo das Escrituras e de irmãos maduros?',
        'Rejeito tanto o silêncio covarde diante da injustiça quanto o discurso condenatório sem misericórdia?',
      ],
      matureCounselGuidance:
        'O ministério de exortação e proclamação precisa caminhar sempre em parceria com mestres e pastores maduros dentro da igreja local.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Estude os profetas bíblicos e o Sermão do Monte para unir fidelidade doutrinária, compaixão pelos oprimidos e santidade pessoal.',
      preparationPractices: [
        'Orar pela igreja com amor antes de trazer qualquer palavra de correção.',
        'Fundamentar toda exortação em textos bíblicos lidos em seu contexto.',
        'Manter integridade pessoal e transparência diante da comunidade.',
      ],
      avoidingExcesses:
        'Fuja do sensacionalismo profético e da postura isolada de quem se julga “o único fiel”.',
      servingOthers:
        'Use a Palavra para despertar esperança, ética cristã e compromisso concreto com a verdade.',
      theologicalGuardrail: GUARDRAIL_MINISTERIAL,
    },
    step6Quiz: [
      {
        id: 'gq-mpr-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Como Efésios 4:15 descreve a forma pela qual a verdade deve ser comunicada para o crescimento da igreja?',
        options: [
          'Com dureza para impor medo.',
          'Seguindo a verdade em amor, crescendo em tudo naquele que é o cabeça, Cristo.',
          'Evitando falar a verdade para não incomodar.',
          'Elevando o orador acima da comunidade.',
        ],
        correctIndex: 1,
        reference: 'Efésios 4:15',
        explanation:
          'Verdade e amor são inseparáveis no crescimento maduro da igreja em Cristo.',
        contextualization: 'Firmeza bíblica nunca dispensa compaixão.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-mpr-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Qual ação caracterizou o ministério profético de Judas e Silas em Atos 15:32?',
        options: [
          'Fizeram previsões financeiras particulares.',
          'Consolaram e fortaleceram os irmãos com muitas palavras edificantes.',
          'Dividiram a igreja em grupos rivais.',
          'Rejeitaram a decisão da liderança de Jerusalém.',
        ],
        correctIndex: 1,
        reference: 'Atos 15:32',
        explanation:
          'O ministério profético no Novo Testamento fortalece a unidade, o consolo e a fidelidade da igreja.',
        contextualization: 'Edificação comunitária é sempre o resultado esperado.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-mpr-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual limite teológico protege a igreja diante de quem reivindica ministério profético hoje?',
        options: [
          'Suas palavras têm a mesma autoridade que um livro da Bíblia.',
          'Toda fala é subordinada à Escritura concluída e deve ser avaliada pela igreja local.',
          'Um profeta nunca pode ser questionado.',
          'Ele não precisa participar de nenhuma igreja local.',
        ],
        correctIndex: 1,
        reference: 'Efésios 2:20; 1 Coríntios 14:29',
        explanation:
          'A Escritura é autoridade suprema e final; qualquer ministério hoje presta contas à Palavra e à igreja.',
        contextualization: 'Humildade sob a Palavra garante proteção espiritual.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O ministério profético em Efésios 4 serve para chamar a igreja à fidelidade, à justiça e ao consolo em Cristo, sempre sob a autoridade final das Escrituras e em amor.',
      finalReflection:
        'Como você pode praticar “a verdade em amor” nas suas conversas e compromissos desta semana?',
      furtherStudyReferences: ['Efésios 4:11–16', 'Atos 13:1–3', 'Atos 15:30–35', 'Miqueias 6:8'],
    },
  },

  {
    id: 'gm-evangelista',
    themeId: 'tema-ministeriais',
    name: 'Evangelista',
    shortReference: 'Ef 4:11; At 21:8',
    subtitle: 'Capacitação especial para anunciar o evangelho com clareza e equipar a igreja a testemunhar.',
    step1Knowing: {
      whatIs:
        'O evangelista é um dom ministerial concedido por Cristo para proclamar as boas novas de salvação de forma clara, acessível e respeitosa a quem ainda não crê, além de treinar a igreja a compartilhar sua fé.',
      purpose:
        'Tornar o evangelho de Jesus compreensível fora das paredes da igreja e despertar o vigor missionário de toda a congregação.',
      churchImportance:
        'Evita que a igreja se feche em si mesma e mantém viva a alegria de acolher pessoas que buscam sentido e reconciliação com Deus.',
      distinctionsVsSimilar:
        'Todo cristão é chamado a dar testemunho de Cristo (Mt 28:19–20; 1 Pe 3:15), mas o evangelista recebe graça particular para abrir conversas, comunicar o evangelho com lucidez e equipar outros crentes nessa missão.',
    },
    step2Biblical: {
      references: ['Efésios 4:11–12', 'Atos 8:26–40', 'Atos 21:8', '2 Timóteo 4:5'],
      passageContext:
        'Em Efésios 4:11, o evangelista integra o conjunto de ministérios que equipam o Corpo. Em Atos 21:8, Filipe é explicitamente chamado “o evangelista”.',
      occurrencesExplanation:
        'O evangelismo bíblico jamais é manipulação emocional: em Atos 8:30–35, Filipe começa ouvindo a pergunta real do etíope e, partindo da Escritura, anuncia Jesus com respeito e clareza.',
      biblicalExamples: [
        {
          reference: 'Atos 8:26–39',
          summary:
            'Filipe aproxima-se do oficial etíope, pergunta se ele entende o que lê em Isaías 53 e explica o evangelho de Jesus com mansidão.',
        },
        {
          reference: 'João 4:7–29',
          summary:
            'Jesus conversa com a mulher samaritana sem preconceito, despertando sua sede espiritual e levando toda uma cidade a ouvi-Lo.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Acontece em diálogos individuais respeitosos, pregações acessíveis, ações comunitárias e treinamento prático de membros da igreja.',
      edificationPurpose:
        'Conduz pessoas ao encontro livre e consciente com Cristo e renova o amor da igreja pelos que ainda não O conhecem.',
      responsibleExercise:
        'Ouvir dúvidas sinceras com empatia, apresentar o evangelho integral com clareza e respeitar a liberdade de consciência do ouvinte (1 Pe 3:15).',
      cautionsAndLimits:
        'Evitar pressão psicológica, manipulação pelo medo, promessas materiais irreais ou obsessão por estatísticas numéricas sem discipulado posterior.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 1 Pedro 3:15–16 e Colossenses 4:5–6: nossa palavra deve ser sempre agradável, temperada com sal, com mansidão e temor.',
      principlesOfLoveAndOrder:
        'A conversão é obra do Espírito Santo (Jo 16:8), nunca resultado de técnicas de persuasão agressiva; nosso papel é testemunhar com fidelidade e amor.',
      reflectiveQuestions: [
        'Quando falo de Jesus a alguém, ouço suas perguntas reais com respeito antes de responder?',
        'Minha conduta cotidiana confirma ou contradiz a mensagem que anuncio?',
        'Preocupo-me com o acolhimento e o discipulado posterior de quem decide seguir a Cristo?',
      ],
      matureCounselGuidance:
        'Integre toda iniciativa evangelística à comunidade local para que novas pessoas sejam recebidas, cuidadas e discipuladas com constância.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Aprofunde a clareza sobre o núcleo do evangelho (criação, queda, redenção em Cristo, arrependimento, fé e nova vida) sem jargões incompreensíveis.',
      preparationPractices: [
        'Cultivar amizades genuínas fora do ambiente eclesiástico sem tratá-las como “metas”.',
        'Aprender a explicar a fé cristã de modo breve, honesto e acessível.',
        'Participar de ações de acolhimento e acompanhamento de visitantes.',
      ],
      avoidingExcesses:
        'Rejeite tanto a timidez que esconde o evangelho quanto a abordagem invasiva que afasta pessoas pela falta de respeito.',
      servingOthers:
        'Ajude irmãos tímidos na igreja a perder o medo de testemunhar com naturalidade e gentileza no dia a dia.',
      theologicalGuardrail: GUARDRAIL_MINISTERIAL,
    },
    step6Quiz: [
      {
        id: 'gq-eva-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual atitude Pedro exige ao respondermos sobre a razão da nossa esperança em 1 Pedro 3:15?',
        options: [
          'Agressividade para vencer o debate a qualquer custo.',
          'Mansidão e temor (respeito), mantendo boa consciência.',
          'Silêncio absoluto diante de qualquer pergunta.',
          'Pressão emocional para forçar uma decisão imediata.',
        ],
        correctIndex: 1,
        reference: '1 Pedro 3:15–16',
        explanation:
          'Pedro une prontidão na resposta com mansidão, respeito e vida íntegra.',
        contextualization: 'O modo como anunciamos faz parte da mensagem do evangelho.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-eva-2',
        focus: 'aplicacao',
        difficulty: 'Fácil',
        prompt: 'Como Filipe iniciou a conversa evangelística com o oficial etíope em Atos 8:30?',
        options: [
          'Interrompendo com críticas à cultura do oficial.',
          'Fazendo uma pergunta respeitosa a partir do que o oficial já estava lendo e ouvindo sua necessidade.',
          'Ignorando as dúvidas dele e fazendo um discurso longo sem diálogo.',
          'Prometendo riquezas materiais imediatas.',
        ],
        correctIndex: 1,
        reference: 'Atos 8:30–35',
        explanation:
          'Filipe partiu da pergunta genuína do ouvinte e anunciou Jesus com clareza a partir da Escritura.',
        contextualization: 'Escuta respeitosa abre portas que discursos rígidos fecham.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-eva-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Que erro pastoral prejudica o evangelismo bíblico?',
        options: [
          'Apresentar Cristo com clareza e integrar o novo crente ao discipulado local.',
          'Focar apenas em contar decisões rápidas sem respeitar a consciência nem acompanhar no discipulado.',
          'Orar pelas pessoas antes de conversar com elas.',
          'Usar linguagem clara e compreensível.',
        ],
        correctIndex: 1,
        reference: 'Mateus 28:19–20; 2 Coríntios 4:2',
        explanation:
          'A Grande Comissão manda fazer discípulos, não apenas números; Paulo rejeita astúcia e manipulação em 2 Co 4:2.',
        contextualization: 'Evangelismo autêntico caminha sempre com discipulado.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom ministerial de evangelista anuncia Cristo com clareza, mansidão e respeito, equipando toda a igreja para testemunhar em amor.',
      finalReflection:
        'Por qual pessoa próxima que ainda não conhece o evangelho você pode orar com amor nesta semana?',
      furtherStudyReferences: ['Efésios 4:11–12', 'Atos 8:26–40', '1 Pedro 3:15–16', 'Colossenses 4:5–6'],
    },
  },

  {
    id: 'gm-pastor',
    themeId: 'tema-ministeriais',
    name: 'Pastor',
    shortReference: 'Ef 4:11; 1 Pe 5:2',
    subtitle: 'Cuidado contínuo, alimentação bíblica, proteção e acompanhamento compassivo do rebanho.',
    step1Knowing: {
      whatIs:
        'O pastor (“poimen”) é o dom ministerial concedido por Cristo para apascentar, proteger, orientar e caminhar de perto com as pessoas da igreja em todas as estações da vida.',
      purpose:
        'Zelar pela saúde espiritual, relacional e doutrinária do rebanho, conduzindo cada membro à maturidade em Cristo.',
      churchImportance:
        'Oferece acolhimento estável, direção fiel e proteção contra lobos espirituais, ajudando a comunidade a viver como família saudável.',
      distinctionsVsSimilar:
        'Difere de mero cargo administrativo ou prestígio institucional. No Novo Testamento, o pastoreio está ligado ao cuidado abnegado (Jo 10:11), à liderança plural de presbíteros (At 20:28) e à parceria estreita com o ensino (Ef 4:11).',
    },
    step2Biblical: {
      references: ['Efésios 4:11–13', '1 Pedro 5:1–4', 'Atos 20:28–31', 'João 21:15–17'],
      passageContext:
        'No texto grego de Efésios 4:11, “pastores e mestres” aparecem estreitamente unidos, destacando que cuidar bem do rebanho exige alimentá-lo com a Palavra fiel.',
      occurrencesExplanation:
        'Jesus apresenta a Si mesmo como o Bom Pastor (Jo 10:11) e o Supremo Pastor (1 Pe 5:4); pastores humanos são subpastores que cuidam de um rebanho que pertence exclusivamente a Cristo.',
      biblicalExamples: [
        {
          reference: 'Atos 20:28–31',
          summary:
            'Paulo exorta os presbíteros de Éfeso a cuidar de si mesmos e de todo o rebanho comprado com o sangue de Cristo, vigiando contra ensinos destrutivos.',
        },
        {
          reference: '1 Tessalonicenses 2:7–12',
          summary:
            'Paulo descreve o cuidado pastoral combinando ternura de mãe que acalenta seus filhos e encorajamento firme de pai.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Manifesta-se na pregação fiel, no aconselhamento paciente, na visitação, na proteção doutrinária e na formação de novos cuidadores.',
      edificationPurpose:
        'Promove segurança espiritual, cura relacional, unidade e crescimento maduro em toda a congregação.',
      responsibleExercise:
        'Servir com transparência, humildade, limites saudáveis e prestação de contas — lembrando sempre que o rebanho é de Deus (1 Pe 5:2).',
      cautionsAndLimits:
        'Evitar domínio opressor, isolamento emocional, acúmulo solitário de funções (que leva ao esgotamento) ou busca por ganho desonesto.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 1 Pedro 5:1–4, 1 Timóteo 3:1–7 e Ezequiel 34:1–16 para contrastar pastores fiéis com pastores que apascentam a si mesmos.',
      principlesOfLoveAndOrder:
        'O verdadeiro pastoreio ama as pessoas em suas fragilidades, fala a verdade com mansidão e nunca usa o rebanho para fins próprios.',
      reflectiveQuestions: [
        'Como posso apoiar e orar pelos pastores e líderes que cuidam da minha igreja (Hb 13:17)?',
        'No cuidado que ofereço a irmãos mais novos na fé, promovo dependência de Cristo ou dependência de mim?',
        'Reconheço a importância da prestação de contas mútua para proteger a integridade ministerial?',
      ],
      matureCounselGuidance:
        'O discernimento de vocação pastoral envolve aprovação da igreja local, formação bíblica sólida, caráter comprovado e caminhada em conselho plural.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Estude o Salmo 23, João 10 e as Epístolas Pastorais para moldar o coração segundo o cuidado do Bom Pastor.',
      preparationPractices: [
        'Cultivar escuta compassiva, sigilo ético e amor constante pela Palavra.',
        'Cuidar da própria vida espiritual e familiar antes de cuidar de outros (At 20:28; 1 Tm 3:5).',
        'Compartilhar o cuidado pastoral em pequenos grupos e equipes maduras.',
      ],
      avoidingExcesses:
        'Evite tanto o clericalismo (só o pastor serve) quanto a sobrecarga que ignora que pastores também são seres humanos que precisam de descanso e cuidado.',
      servingOthers:
        'Aproxime-se de irmãos solitários ou afastados com interesse sincero, sem cobrança nem julgamento.',
      theologicalGuardrail: GUARDRAIL_MINISTERIAL,
    },
    step6Quiz: [
      {
        id: 'gq-pas-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Em 1 Pedro 5:2–4, a quem pertence o rebanho cuidado pelos pastores e presbíteros?',
        options: [
          'Ao pastor fundador da congregação.',
          'A Deus — os pastores são servos que prestam contas ao Supremo Pastor, Jesus Cristo.',
          'Aos maiores contribuintes da igreja.',
          'À liderança que mais falar em público.',
        ],
        correctIndex: 1,
        reference: '1 Pedro 5:2–4',
        explanation:
          'Pedro chama a igreja de “rebanho de Deus” e Cristo de “Supremo Pastor”, eliminando qualquer sentimento de posse pessoal sobre as pessoas.',
        contextualization: 'O rebanho pertence a Cristo; o pastor é um mordomo fiel.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-pas-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Que ordem dupla Paulo dá aos presbíteros de Éfeso em Atos 20:28?',
        options: [
          'Cuidar apenas de projetos externos e esquecer a própria saúde espiritual.',
          'Atender primeiro a si mesmos e depois a todo o rebanho, apascentando a igreja de Deus.',
          'Delegar a leitura bíblica a terceiros.',
          'Afastar-se da convivência com os membros.',
        ],
        correctIndex: 1,
        reference: 'Atos 20:28',
        explanation:
          'A saúde espiritual e moral de quem cuida é inseparável do cuidado saudável oferecido ao rebanho.',
        contextualization: 'Integridade pessoal sustenta o ministério pastoral.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-pas-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual característica diferencia o cuidado pastoral bíblico do controle abusivo?',
        options: [
          'Exigir obediência cega em todas as escolhas pessoais.',
          'Promover maturidade em Cristo, transparência, mansidão e prestação de contas.',
          'Isolar o rebanho do estudo pessoal das Escrituras.',
          'Explorar financeiramente os membros.',
        ],
        correctIndex: 1,
        reference: '1 Pedro 5:3; Efésios 4:13–15',
        explanation:
          'O pastoreio saudável forma cristãos maduros em Cristo, jamais pessoas submissas por medo ou manipulação.',
        contextualization: 'Cuidado verdadeiro gera liberdade madura em Cristo.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom ministerial de pastor reflete o cuidado do Bom Pastor ao alimentar, proteger e acompanhar o rebanho de Deus com humildade, exemplo e prestação de contas.',
      finalReflection:
        'Como você pode cuidar de alguém com ternura e orar pelos pastores da sua igreja nesta semana?',
      furtherStudyReferences: ['Efésios 4:11–16', '1 Pedro 5:1–4', 'Atos 20:28–32', '1 Tessalonicenses 2:7–12'],
    },
  },

  {
    id: 'gm-mestre',
    themeId: 'tema-ministeriais',
    name: 'Mestre',
    shortReference: 'Ef 4:11; 2 Tm 2:2',
    subtitle: 'Ministério dedicado a aprofundar e transmitir a sã doutrina para estabilidade da igreja.',
    step1Knowing: {
      whatIs:
        'O mestre em Efésios 4:11 é o dom ministerial concedido por Cristo para aprofundar a compreensão das Escrituras, proteger a integridade doutrinária e equipar a igreja para não ser levada por ventos de doutrina.',
      purpose:
        'Firmar os crentes no conhecimento sólido de Cristo e capacitar novas gerações de ensinadores fiéis (2 Tm 2:2).',
      churchImportance:
        'Sustenta a fé comunitária em meio a dúvidas, modismos religiosos e desafios culturais complexos.',
      distinctionsVsSimilar:
        'Enquanto o dom de ensino em Romanos 12:7 descreve a função ampla de ensinar em diversos contextos, o mestre de Efésios 4:11 enfatiza o ministério reconhecido e contínuo de formação doutrinária e capacitação de toda a igreja — sempre distinto de elitismo acadêmico.',
    },
    step2Biblical: {
      references: ['Efésios 4:11–14', '2 Timóteo 2:2', 'Tito 1:9', 'Esdras 7:10'],
      passageContext:
        'Logo após listar pastores e mestres em Efésios 4:11, Paulo mostra em 4:14 o resultado esperado: “para que não mais sejamos como meninos, agitados de um lado para outro e levados ao redor por todo vento de doutrina”.',
      occurrencesExplanation:
        'Esdras 7:10 apresenta a sequência bíblica exemplar do mestre: primeiro dispôs o coração para buscar a Lei do Senhor, depois para cumpri-la e só então para ensinar.',
      biblicalExamples: [
        {
          reference: 'Esdras 7:10',
          summary:
            'Esdras une estudo diligente, prática pessoal obediente e ensino fiel das Escrituras ao povo.',
        },
        {
          reference: 'Atos 19:9–10',
          summary:
            'Paulo dedica dois anos de ensino sistemático diário na escola de Tirano em Éfeso, fortalecendo toda a província da Ásia.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Manifesta-se na formação bíblica continuada, na preparação de obreiros, na produção de materiais confiáveis e na resposta calma a dúvidas difíceis.',
      edificationPurpose:
        'Conduz a igreja da fragilidade doutrinária à maturidade consciente e amorosa em Cristo.',
      responsibleExercise:
        'Unir rigor exegético, linguagem acessível e piedade cotidiana — ensinando para transformar vidas, não para impressionar.',
      cautionsAndLimits:
        'Evitar orgulho intelectual, polêmicas estéreis (2 Tm 2:23–24) ou frieza pastoral desconectada da dor real das pessoas.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 2 Timóteo 2:23–26 e Tito 2:1, 7–8 observando o temperamento exigido do mestre: apto para ensinar, paciente, manso ao corrigir os que se opõem.',
      principlesOfLoveAndOrder:
        'A verdadeira teologia bíblica sempre conduz à adoração, à humildade e ao amor ao próximo — nunca à arrogância.',
      reflectiveQuestions: [
        'O que estudo na Bíblia tem transformado primeiro a minha própria obediência (Ed 7:10)?',
        'Consigo diferenciar convicções centrais do evangelho de debates secundários sem gerar divisões?',
        'Invisto tempo em preparar e encorajar outras pessoas para ensinar também (2 Tm 2:2)?',
      ],
      matureCounselGuidance:
        'O serviço de ensino doutrinário maduro caminha em diálogo constante com a igreja local e com a tradição bíblica sadia.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Cultive disciplina de leitura bíblica integral, hermenêutica cuidadosa e estudo histórico confiável.',
      preparationPractices: [
        'Seguir o tríplice ritmo de Esdras 7:10: estudar, praticar e ensinar.',
        'Traduzir verdades profundas em exemplos claros e fiéis ao texto.',
        'Ouvir críticas construtivas com espírito ensinável por toda a vida.',
      ],
      avoidingExcesses:
        'Evite tanto o pedantismo acadêmico inacessível quanto o ensino raso baseado apenas em opiniões pessoais.',
      servingOthers:
        'Prepare estudos acessíveis para ajudar jovens, famílias e obreiros a ler a Bíblia com segurança e alegria.',
      theologicalGuardrail: GUARDRAIL_MINISTERIAL,
    },
    step6Quiz: [
      {
        id: 'gq-mes-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual sequência exemplar aparece na vida de Esdras como mestre em Esdras 7:10?',
        options: [
          'Ensinar primeiro, estudar depois e praticar por último.',
          'Buscar a Lei do Senhor, cumpri-la na própria vida e então ensiná-la ao povo.',
          'Apenas estudar sem se envolver com a comunidade.',
          'Improvisar sem consultar o texto escrito.',
        ],
        correctIndex: 1,
        reference: 'Esdras 7:10',
        explanation:
          'Esdras mostra que o estudo fiel e a vivência obediente precedem e legitimam o ensino.',
        contextualization: 'Coerência pessoal dá peso espiritual ao ensino.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-mes-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'De acordo com Efésios 4:14, qual proteção o ministério fiel de mestres traz à igreja?',
        options: [
          'Impede que os membros façam perguntas.',
          'Livra os crentes da imaturidade que os torna vulneráveis a todo vento de doutrina e engano.',
          'Substitui a necessidade de oração.',
          'Cria disputas constantes sobre temas secundários.',
        ],
        correctIndex: 1,
        reference: 'Efésios 4:14',
        explanation:
          'Ensino bíblico sólido forma estabilidade espiritual e discernimento diante de erros doutrinários.',
        contextualization: 'Estabilidade na Palavra protege toda a comunidade.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-mes-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Como 2 Timóteo 2:24–25 descreve a postura de quem corrige e ensina?',
        options: [
          'Grosseiro e impaciente com quem discorda.',
          'Brando para com todos, apto para instruir, paciente e disciplinando com mansidão.',
          'Indiferente às dúvidas dos ouvintes.',
          'Vencendo discussões por ironia.',
        ],
        correctIndex: 1,
        reference: '2 Timóteo 2:24–25',
        explanation:
          'O servo do Senhor não vive para contendas; ensina com mansidão, paciência e firmeza na verdade.',
        contextualization: 'Mansidão é força sob o controle do Espírito.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom ministerial de mestre aprofunda e transmite a sã doutrina com fidelidade, mansidão e coerência de vida, firmando a igreja em Cristo.',
      finalReflection:
        'Que hábito concreto de estudo bíblico você pode firmar hoje para crescer em estabilidade e compartilhar a verdade com mansidão?',
      furtherStudyReferences: ['Efésios 4:11–16', 'Esdras 7:10', '2 Timóteo 2:2, 23–26', 'Tito 2:1–8'],
    },
  },

  // =========================================================================
  // TEMA 4: OUTROS DONS E MANIFESTAÇÕES NAS ESCRITURAS (4 dons)
  // =========================================================================
  {
    id: 'gs-administracao',
    themeId: 'tema-outros',
    name: 'Administração (governos)',
    shortReference: '1 Co 12:28',
    subtitle: 'Planejamento, ordem e coordenação fiel de recursos e processos para que o ministério floresça.',
    step1Knowing: {
      whatIs:
        'O dom de administração (“kybernesis”, literalmente pilotar ou conduzir o leme de um navio) é a capacitação concedida pelo Espírito para organizar estruturas, cronogramas, finanças e processos com clareza e integridade.',
      purpose:
        'Permitir que os ministérios da igreja funcionem com ordem, transparência e sustentabilidade, evitando desperdícios e confusão.',
      churchImportance:
        'Garante que a boa vontade dos voluntários se transforme em ações organizadas e duradouras que abençoam pessoas reais.',
      distinctionsVsSimilar:
        'Não é burocracia fria nem simples técnica empresarial sem propósito espiritual (habilidade natural). Enquanto a liderança (Rm 12:8) foca em inspirar e conduzir pessoas, a administração (1 Co 12:28) estrutura sistemas, rotas e recursos para sustentar a missão.',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:28', '1 Coríntios 14:40', '2 Coríntios 8:19–21', 'Atos 6:1–6'],
      passageContext:
        'Em 1 Coríntios 12:28, Paulo coloca “governos” (administração) e “socorros” lado a lado com apóstolos, profetas e curas — mostrando que a organização sábia é tão obra do Espírito quanto os dons mais visíveis.',
      occurrencesExplanation:
        'O termo grego “kybernesis” evoca a figura do timoneiro que mantém o barco estável no rumo certo em meio às correntes — exatamente o que a boa administração faz pela igreja.',
      biblicalExamples: [
        {
          reference: '2 Coríntios 8:18–21',
          summary:
            'Paulo organiza a coleta para os cristãos necessitados da Judeia com múltiplos representantes confiáveis, garantindo transparência diante de Deus e dos homens.',
        },
        {
          reference: 'Gênesis 41:33–49',
          summary:
            'José planeja com prudência e administração rigorosa durante os anos de fartura para preservar vidas durante a fome.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece na gestão transparente de ofertas, coordenação de escalas, organização de eventos comunitários e planejamento de longo prazo.',
      edificationPurpose:
        'Traz paz e previsibilidade, liberando pessoas para servir sem estresse desnecessário.',
      responsibleExercise:
        'Lembrar sempre que planilhas, regras e sistemas existem para servir pessoas — nunca pessoas para servir sistemas.',
      cautionsAndLimits:
        'Evitar rigidez burocrática insensível, controle excessivo sobre voluntários ou desvalorização da oração sob pretexto de eficiência técnica.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 1 Coríntios 12:27–31 e 2 Coríntios 8:16–24 para perceber a seriedade espiritual que Paulo atribuía à boa organização e transparência.',
      principlesOfLoveAndOrder:
        'Ordem bíblica (1 Co 14:40) cria liberdade segura; desorganização crônica gera desgaste e injustiça com quem serve.',
      reflectiveQuestions: [
        'Os processos que ajudo a organizar tornam mais fácil amar e acolher pessoas?',
        'Tenho paciência e flexibilidade quando imprevistos humanos exigem adaptar um plano?',
        'Pratico transparência absoluta com recursos e decisões compartilhadas?',
      ],
      matureCounselGuidance:
        'A administração saudável na igreja sempre trabalha em conselho com pastores, diáconos e membros, prestando contas abertamente.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Estude princípios bíblicos de mordomia, integridade e trabalho em equipe (Lc 16:10; Pv 21:5).',
      preparationPractices: [
        'Documentar tarefas com simplicidade para que qualquer voluntário consiga colaborar.',
        'Garantir prestação de contas clara e periódica em qualquer projeto.',
        'Ouvir quem está na linha de frente antes de desenhar regras ou escalas.',
      ],
      avoidingExcesses:
        'Evite tanto a improvisação permanente que sobrecarrega voluntários quanto a frieza que coloca regras acima da compaixão.',
      servingOthers:
        'Coloque sua clareza organizacional a serviço de ações sociais, escolas bíblicas e projetos missionários da igreja.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-adm-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual imagem está por trás da palavra grega “kybernesis” (administração/governos) em 1 Coríntios 12:28?',
        options: [
          'Um juiz que pune erros sem misericórdia.',
          'Um timoneiro que conduz o barco com clareza e equilíbrio no rumo certo.',
          'Um espectador passivo.',
          'Um cargo exclusivo de grandes empresas.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 12:28',
        explanation:
          '“Kybernesis” refere-se à habilidade de guiar o leme com sabedoria, mantendo a comunidade organizada e estável em sua missão.',
        contextualization: 'Organização fiel é reconhecida por Paulo como dom do Espírito.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-adm-2',
        focus: 'aplicacao',
        difficulty: 'Intermediário',
        prompt: 'Como Paulo administrou a oferta enviada aos cristãos da Judeia em 2 Coríntios 8:20–21?',
        options: [
          'Guardando todo o processo em sigilo individual.',
          'Com equipe confiável e transparência irrepreensível diante de Deus e dos homens.',
          'Sem prestar contas às igrejas doadoras.',
          'Improvisando sem planejamento.',
        ],
        correctIndex: 1,
        reference: '2 Coríntios 8:20–21',
        explanation:
          'Paulo protegeu a integridade do evangelho adotando transparência plural na gestão de recursos.',
        contextualization: 'Transparência honra a Deus e protege o testemunho cristão.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-adm-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual desequilíbrio deve ser evitado no exercício do dom de administração na igreja?',
        options: [
          'Planejar com clareza e ouvir os voluntários.',
          'Tratar processos e burocracia como mais importantes do que o cuidado com as pessoas.',
          'Prestar contas financeiras à comunidade.',
          'Orar antes de planejar projetos.',
        ],
        correctIndex: 1,
        reference: 'Marcos 2:27; 1 Coríntios 16:14',
        explanation:
          'Tudo na igreja deve ser feito com amor (1 Co 16:14): sistemas saudáveis servem às pessoas, jamais as oprimem.',
        contextualization: 'Ordem e amor caminham sempre juntos.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de administração (1 Co 12:28) conduz processos e recursos com ordem, transparência e coração voltado às pessoas para que a missão da igreja prospere.',
      finalReflection:
        'Onde a ordem simples e transparente poderia trazer mais paz e cuidado à sua comunidade hoje?',
      furtherStudyReferences: ['1 Coríntios 12:27–28', '1 Coríntios 14:40', '2 Coríntios 8:18–24', 'Lucas 16:10'],
    },
  },

  {
    id: 'gs-socorro',
    themeId: 'tema-outros',
    name: 'Socorros (ajuda prática)',
    shortReference: '1 Co 12:28',
    subtitle: 'Prontidão fiel para apoiar irmãos e líderes assumindo cargas práticas no momento necessário.',
    step1Knowing: {
      whatIs:
        'O dom de socorros (“antilepsis”, segurar firme junto ou tomar sobre si um peso para aliviar outro) é a capacitação concedida pelo Espírito para oferecer auxílio prático imediato e confiável a quem precisa.',
      purpose:
        'Aliviar cargas concretas de irmãos necessitados e apoiar outros ministérios para que cumpram bem sua vocação.',
      churchImportance:
        'Multiplica o alcance da igreja e sustenta quem está sobrecarregado, mantendo o Corpo unido e solidário.',
      distinctionsVsSimilar:
        'Muito próximo do dom de serviço (Rm 12:7), destaca-se pela prontidão em socorrer urgências e apoiar pessoas específicas em momentos de peso ou vulnerabilidade — distinto de simples favor ocasional.',
    },
    step2Biblical: {
      references: ['1 Coríntios 12:28', 'Atos 20:35', 'Atos 6:1–7', 'Êxodo 17:12'],
      passageContext:
        'Paulo menciona “socorros” em 1 Coríntios 12:28 imediatamente antes de “governos”, dignificando o apoio prático fiel como parte vital da arquitetura espiritual da igreja.',
      occurrencesExplanation:
        'A raiz grega “antilambanomai” é usada em Atos 20:35 (“importa socorrer os necessitados”) e evoca o gesto de estender a mão para sustentar quem está prestes a cair.',
      biblicalExamples: [
        {
          reference: 'Êxodo 17:10–12',
          summary:
            'Arão e Hur sustentam os braços fatigados de Moisés durante a batalha, mostrando o valor indispensável de quem apoia fielmente.',
        },
        {
          reference: '2 Timóteo 1:16–18',
          summary:
            'Onesíforo busca Paulo na prisão em Roma sem se envergonhar das correntes e o conforta repetidas vezes com ajuda concreta.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece no amparo a idosos, enfermos, famílias em imprevistos e no apoio constante a professores, missionários e líderes.',
      edificationPurpose:
        'Alivia o peso nos momentos críticos e comunica na prática que ninguém caminha sozinho no Corpo de Cristo.',
      responsibleExercise:
        'Assumir compromissos realistas e cumpri-los com fidelidade, alegria e humildade sem buscar holofotes.',
      cautionsAndLimits:
        'Evitar prometer ajuda e não cumprir, evitar ressentimento silencioso por falta de elogio e saber dizer “não” com sinceridade quando já se está no limite.',
    },
    step4Discernment: {
      howToStudy:
        'Leia Gálatas 6:2 (“levai as cargas uns dos outros”) junto com Gálatas 6:5 (“cada um levará o seu próprio fardo”) para distinguir ajuda saudável de dependência.',
      principlesOfLoveAndOrder:
        'Socorrer com sabedoria fortalece o irmão para voltar a caminhar, sem humilhá-lo nem esgotar quem ajuda.',
      reflectiveQuestions: [
        'Quando assumo um compromisso de ajudar alguém, sou confiável até o fim?',
        'Reconheço o valor eterno do meu apoio mesmo quando ninguém o anuncia publicamente?',
        'Sei comunicar meus limites com honestidade para servir com alegria duradoura?',
      ],
      matureCounselGuidance:
        'Coordene ações de socorro com a diaconia ou equipe de cuidado da igreja para atender quem mais precisa com justiça e constância.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Medite em Atos 20:35 (“mais bem-aventurado é dar que receber”) e no exemplo leal de Onesíforo (2 Tm 1:16–18).',
      preparationPractices: [
        'Treinar atenção prática: oferecer ajuda específica (“posso levar o jantar amanhã?”) em vez de promessas vagas.',
        'Cumprir pequenas tarefas com excelência e pontualidade.',
        'Trabalhar em parceria com outros irmãos para dividir cargas pesadas.',
      ],
      avoidingExcesses:
        'Rejeite a ideia de que ajudar nos bastidores vale menos; rejeite também a culpa de tentar atender todos os pedidos sem descanso.',
      servingOthers:
        'Ofereça apoio prático a famílias com recém-nascidos, pessoas em recuperação médica ou obreiros cansados.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-soc-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual é o sentido central do termo “socorros” (“antilepsis”) em 1 Coríntios 12:28?',
        options: [
          'Apenas dar conselhos teóricos à distância.',
          'Estender a mão para sustentar, aliviar cargas e auxiliar concretamente quem precisa.',
          'Assumir cargos públicos fora da igreja.',
          'Competir por visibilidade no culto.',
        ],
        correctIndex: 1,
        reference: '1 Coríntios 12:28; Atos 20:35',
        explanation:
          '“Antilepsis” descreve apoio concreto e solidário — colocar-se sob a carga de alguém para ajudá-lo a permanecer firme.',
        contextualization: 'O Espírito valoriza profundamente o auxílio prático fiel.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-soc-2',
        focus: 'aplicacao',
        difficulty: 'Fácil',
        prompt: 'Por que Paulo elogia Onesíforo com tanta gratidão em 2 Timóteo 1:16–18?',
        options: [
          'Porque ele só ajudava quando era conveniente e popular.',
          'Porque procurou Paulo diligentemente na prisão e o confortou com ajuda leal sem se envergonhar.',
          'Porque escreveu cartas polêmicas.',
          'Porque evitou envolver-se com prisioneiros.',
        ],
        correctIndex: 1,
        reference: '2 Timóteo 1:16–18',
        explanation:
          'Onesíforo demonstrou coragem e constância prática no momento em que muitos haviam se afastado.',
        contextualization: 'Fidelidade nos momentos difíceis revela o valor do socorro cristão.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-soc-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Que equilíbrio ensinam juntos Gálatas 6:2 e Gálatas 6:5?',
        options: [
          'Nunca ajudar ninguém para não atrapalhar.',
          'Apoiar mutuamente em cargas pesadas e crises, preservando a responsabilidade pessoal de cada um.',
          'Carregar todas as escolhas alheias indefinidamente.',
          'Ajudar apenas quando há garantia de retribuição.',
        ],
        correctIndex: 1,
        reference: 'Gálatas 6:2, 5',
        explanation:
          'A ajuda bíblica socorre fardos esmagadores (6:2) sem anular a responsabilidade saudável de cada discípulo (6:5).',
        contextualization: 'Socorro sábio restaura autonomia e dignidade.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'O dom de socorros (1 Co 12:28) oferece apoio prático fiel e solidário para aliviar cargas reais, multiplicando a força de toda a igreja.',
      finalReflection:
        'De que forma prática e realista você pode aliviar uma carga de alguém nesta semana?',
      furtherStudyReferences: ['1 Coríntios 12:28', 'Atos 20:35', 'Gálatas 6:1–5', '2 Timóteo 1:16–18'],
    },
  },

  {
    id: 'gs-hospitalidade',
    themeId: 'tema-outros',
    name: 'Hospitalidade',
    shortReference: '1 Pe 4:9; Rm 12:13',
    subtitle: 'Acolhimento afetuoso do lar e da mesa que transforma estranhos em família da fé.',
    step1Knowing: {
      whatIs:
        'A hospitalidade (“philoxenia”, literalmente amor ao estrangeiro/visitante) é a disposição graciosa de abrir o lar, a mesa e o tempo para acolher irmãos, visitantes, missionários e solitários com calor humano.',
      purpose:
        'Gerar pertencimento genuíno, fortalecer a comunhão dos pequenos grupos e refletir o acolhimento de Cristo (Rm 15:7).',
      churchImportance:
        'Muitas pessoas encontram o amor de Deus primeiro ao redor de uma mesa simples e acolhedora antes mesmo de compreenderem temas teológicos complexos.',
      distinctionsVsSimilar:
        'Todos os cristãos são exortados a praticar hospitalidade (Rm 12:13; 1 Pe 4:9), mas alguns recebem graça especial para acolher com leveza e naturalidade contagiante. Não tem relação com luxo gastronômico nem etiqueta social — é sobre presença e amor.',
    },
    step2Biblical: {
      references: ['1 Pedro 4:9–10', 'Romanos 12:13', 'Hebreus 13:2', 'Atos 16:14–15'],
      passageContext:
        'Em 1 Pedro 4:9–10, Pedro coloca a hospitalidade sem murmuração exatamente antes da declaração geral sobre dons espirituais: “servi uns aos outros, cada um conforme o dom que recebeu, como bons despenseiros da multiforme graça de Deus”.',
      occurrencesExplanation:
        'No primeiro século, as igrejas reuniam-se nas casas e missionários itinerantes dependiam do acolhimento seguro dos irmãos (3 Jo 5–8). A palavra “philoxenia” enfatiza receber especialmente quem não pertence ao nosso círculo íntimo.',
      biblicalExamples: [
        {
          reference: 'Atos 16:14–15, 40',
          summary:
            'Logo após crer em Cristo, Lídia abre sua casa em Filipos para hospedar Paulo e sua equipe, tornando seu lar o berço da igreja local.',
        },
        {
          reference: 'Atos 18:1–3',
          summary:
            'Áquila e Priscila recebem Paulo em sua casa e oficina em Corinto, unindo hospitalidade, amizade e missão.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Aparece no acolhimento de visitantes no culto, em refeições simples compartilhadas, em pequenos grupos nos lares e na hospedagem solidária de obreiros.',
      edificationPurpose:
        'Quebra o isolamento das grandes cidades e transforma desconhecidos em irmãos amados.',
      responsibleExercise:
        'Acolher com simplicidade e alegria — sem murmuração (1 Pe 4:9) e respeitando os limites financeiros, de segurança e de descanso da família.',
      cautionsAndLimits:
        'Evitar transformar o receber em exibição de perfeição doméstica, evitar convidar apenas quem pode retribuir (Lc 14:12–14) e não sobrecarregar a própria família sem acordo mútuo.',
    },
    step4Discernment: {
      howToStudy:
        'Leia 1 Pedro 4:8–11 e Lucas 14:12–14 para distinguir a hospitalidade do Reino (gratuita e inclusiva) do entretenimento social (seletivo e voltado à aparência).',
      principlesOfLoveAndOrder:
        'A hospitalidade bíblica foca em quem chega, não em impressionar com o cardápio ou a decoração.',
      reflectiveQuestions: [
        'Deixo de receber pessoas por vergonha de não ter uma casa “perfeita”?',
        'Incluo em meu acolhimento visitantes, solitários ou pessoas diferentes do meu grupo habitual?',
        'Converso com minha família para que a hospitalidade seja vivida com alegria e sem sobrecarga?',
      ],
      matureCounselGuidance:
        'Ao acolher desconhecidos ou hospedar pessoas em situação vulnerável, una generosidade à prudência e ao apoio da igreja local.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Medite em Romanos 15:7 (“acolhei-vos uns aos outros, como também Cristo nos acolheu para a glória de Deus”).',
      preparationPractices: [
        'Começar com gestos simples: um café, um almoço descomplicado ou uma conversa atenta após o culto.',
        'Notar quem está sozinho no ambiente da igreja e aproximar-se com naturalidade.',
        'Receber sem murmuração, valorizando a comunhão acima da perfeição.',
      ],
      avoidingExcesses:
        'Evite tanto o fechamento individualista quanto a exaustão por receber sem planejar descanso familiar.',
      servingOthers:
        'Ajude sua igreja a ser um lugar onde visitantes sentem-se verdadeiramente vistos, respeitados e bem-vindos.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-hos-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Qual condição explícita Pedro destaca ao recomendar a hospitalidade em 1 Pedro 4:9?',
        options: [
          'Oferecer banquetes luxuosos.',
          'Ser mutuamente hospitaleiros, sem murmuração.',
          'Receber apenas líderes famosos.',
          'Acolher somente parentes próximos.',
        ],
        correctIndex: 1,
        reference: '1 Pedro 4:9',
        explanation:
          'Pedro recomenda hospitalidade mútua sem queixas, destacando o espírito alegre e gratuito do acolhimento.',
        contextualization: 'Simplicidade com alegria vale mais que luxo com tensão.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-hos-2',
        focus: 'aplicacao',
        difficulty: 'Fácil',
        prompt: 'O que Jesus ensina em Lucas 14:12–14 sobre a hospitalidade do Reino?',
        options: [
          'Convidar apenas amigos influentes que possam retribuir.',
          'Incluir também os que não têm condições de retribuir, praticando acolhimento gratuito.',
          'Nunca convidar amigos para jantar.',
          'Exigir pagamento dos convidados.',
        ],
        correctIndex: 1,
        reference: 'Lucas 14:12–14',
        explanation:
          'Jesus amplia nossa mesa além da troca social interessada, incluindo vulneráveis e solitários.',
        contextualization: 'A mesa cristã reflete a graça gratuita de Deus.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-hos-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Qual postura demonstra discernimento e equilíbrio na prática da hospitalidade?',
        options: [
          'Endividar a família para impressionar visitas.',
          'Acolher com simplicidade, prudência e acordo familiar, mantendo o foco no amor às pessoas.',
          'Recusar receber qualquer pessoa até reformar toda a casa.',
          'Exigir que o visitante siga todas as preferências pessoais do anfitrião.',
        ],
        correctIndex: 1,
        reference: 'Romanos 12:13; 1 Pedro 4:9',
        explanation:
          'Hospitalidade madura une calor humano, simplicidade e responsabilidade com o bem-estar da família.',
        contextualization: 'Acolher bem é fazer o outro sentir-se valorizado, não impressionado.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'A hospitalidade (1 Pe 4:9–10; Rm 12:13) abre espaço de acolhimento simples e alegre que reflete a graça de Cristo e transforma visitantes em irmãos.',
      finalReflection:
        'Quem você poderia acolher com um gesto simples de amizade, conversa ou refeição nos próximos dias?',
      furtherStudyReferences: ['1 Pedro 4:8–11', 'Romanos 12:13', 'Hebreus 13:1–2', 'Atos 16:14–15'],
    },
  },

  {
    id: 'gs-intercessao',
    themeId: 'tema-outros',
    name: 'Intercessão perseverante',
    shortReference: '1 Tm 2:1; Tg 5:16',
    subtitle: 'Sensibilidade fiel e disciplina constante para sustentar a igreja e as nações em oração.',
    step1Knowing: {
      whatIs:
        'Embora as listas clássicas de 1 Co 12 e Rm 12 não usem um substantivo isolado “dom de intercessão”, toda a Escritura testemunha uma vocação especial de oração perseverante em favor da igreja, dos líderes, dos que sofrem e das nações.',
      purpose:
        'Sustentar espiritualmente a comunidade e a missão cristã, apresentando a Deus com constância as necessidades do próximo.',
      churchImportance:
        'Funciona como sustento silencioso da igreja: muitas portas abertas na história bíblica (como Atos 12:5) nasceram da oração incessante do povo de Deus.',
      distinctionsVsSimilar:
        'Todo cristão é chamado a orar uns pelos outros (Tg 5:16; disciplina espiritual universal), mas alguns demonstram particular fôlego, disciplina e carga compassiva na intercessão contínua — sempre sem qualquer sentido de superioridade espiritual.',
    },
    step2Biblical: {
      references: ['1 Timóteo 2:1–4', 'Tiago 5:16', 'Colossenses 4:12', 'Romanos 8:26–27'],
      passageContext:
        'Em Colossenses 4:12, Paulo destaca o exemplo de Epafras, que “sempre se esforça sobremaneira por vós nas orações, para que vos conserveis perfeitos e plenamente convictos em toda a vontade de Deus”.',
      occurrencesExplanation:
        'As Escrituras também esclarecem que a intercessão cristã nunca substitui Cristo — Ele é o único Mediador que intercede eternamente por nós (1 Tm 2:5; Hb 7:25) — mas participa em comunhão da Sua compaixão pelo mundo.',
      biblicalExamples: [
        {
          reference: 'Colossenses 4:12–13',
          summary:
            'Epafras ora intensa e constantemente pela maturidade espiritual das igrejas de Colossos, Laodiceia e Hierápolis.',
        },
        {
          reference: 'Lucas 2:36–38',
          summary:
            'A profetisa Ana serve a Deus continuamente em oração e jejum no templo, aguardando com fidelidade a redenção em Cristo.',
        },
      ],
    },
    step3Application: {
      howItAppearsInScripture:
        'Manifesta-se na oração silenciosa e fiel por missionários, enfermos, autoridades, famílias e crescimento espiritual da igreja.',
      edificationPurpose:
        'Cobre a comunidade em graça e lembra a todos que dependemos da ação de Deus em tudo.',
      responsibleExercise:
        'Orar com a Bíblia aberta, manter sigilo absoluto sobre pedidos confidenciais e jamais usar a oração como palco para indiretas.',
      cautionsAndLimits:
        'Jamais transformar pedidos de oração em fofoca, evitar orgulho espiritual por horas oradas (Mt 6:5–8) e não usar a oração como desculpa para omitir ajuda prática quando ela está ao nosso alcance.',
    },
    step4Discernment: {
      howToStudy:
        'Leia Mateus 6:5–13 e as orações de Paulo (Ef 1:15–23; 3:14–21; Fp 1:9–11) para aprender a orar segundo as prioridades bíblicas.',
      principlesOfLoveAndOrder:
        'A intercessão verdadeira é humilde, discreta e confidencial; ela fala com Deus sobre as pessoas muito mais do que fala com as pessoas sobre suas falhas.',
      reflectiveQuestions: [
        'Quando alguém me confia um pedido íntimo de oração, guardo sigilo absoluto?',
        'Minhas orações por outros incluem não apenas alívio de problemas, mas também crescimento no amor e na verdade (Fp 1:9–11)?',
        'Acompanho minha oração com gestos concretos de cuidado quando posso ajudar?',
      ],
      matureCounselGuidance:
        'Grupos de intercessão na igreja funcionam com saúde quando seguem diretrizes claras de sigilo, foco bíblico e prestação de contas pastoral.',
    },
    step5Maturity: {
      deepeningUnderstanding:
        'Aprenda a orar as Escrituras — usando Salmos e as orações apostólicas para aprofundar e enriquecer sua intercessão.',
      preparationPractices: [
        'Manter uma lista privada e organizada de pessoas, líderes e missionários pelos quais orar.',
        'Orar na hora em que promete orar, evitando o hábito vazio de dizer “vou orar” e esquecer.',
        'Unir intercessão constante com gratidão pelas respostas e pela fidelidade de Deus.',
      ],
      avoidingExcesses:
        'Rejeite fórmulas mágicas de repetição, decretos presunçosos ou a ideia de que intercessores têm um acesso “exclusivo” a Deus negado aos demais cristãos.',
      servingOthers:
        'Envie eventualmente uma mensagem gentil dizendo a alguém: “Hoje orei por você pedindo paz e força em Cristo”.',
      theologicalGuardrail: GUARDRAIL_SERVICE,
    },
    step6Quiz: [
      {
        id: 'gq-itr-1',
        focus: 'interpretacao',
        difficulty: 'Fácil',
        prompt: 'Pelo que Epafras orava diligentemente em favor dos cristãos em Colossenses 4:12?',
        options: [
          'Para que tivessem prestígio político imediato.',
          'Para que permanecessem maduros e plenamente convictos em toda a vontade de Deus.',
          'Para que se afastassem de outras igrejas.',
          'Para que fossem vistos orando em praça pública.',
        ],
        correctIndex: 1,
        reference: 'Colossenses 4:12',
        explanation:
          'A intercessão de Epafras focava a maturidade espiritual e a fidelidade firme à vontade de Deus.',
        contextualization: 'As orações bíblicas priorizam a transformação do coração em Cristo.',
        competency: 'interpretacao',
      },
      {
        id: 'gq-itr-2',
        focus: 'aplicacao',
        difficulty: 'Fácil',
        prompt: 'Qual compromisso ético é inegociável ao receber um pedido confidencial de oração?',
        options: [
          'Compartilhar todos os detalhes íntimos em grupos para que mais pessoas saibam.',
          'Preservar sigilo absoluto, orar fielmente e jamais transformar confiança em fofoca.',
          'Usar o caso como exemplo público em reuniões.',
          'Cobrar da pessoa uma explicação detalhada para publicar.',
        ],
        correctIndex: 1,
        reference: 'Provérbios 11:13; Mateus 6:6',
        explanation:
          'O fiel de espírito encobre o assunto (Pv 11:13): sigilo protege a dignidade do irmão e a confiança na igreja.',
        contextualization: 'Ética e confidencialidade tornam a intercessão um lugar seguro.',
        competency: 'aplicacao',
      },
      {
        id: 'gq-itr-3',
        focus: 'discernimento',
        difficulty: 'Intermediário',
        prompt: 'Que verdade bíblica de 1 Timóteo 2:5 mantém a intercessão cristã teologicamente saudável?',
        options: [
          'Que apenas um pequeno grupo especial tem acesso a Deus.',
          'Que há um só Mediador entre Deus e os homens, Cristo Jesus — todo cristão ora com humildade em nome dEle.',
          'Que a oração dispensa ajuda prática ao próximo.',
          'Que orações longas em público têm mais valor que orações no secreto.',
        ],
        correctIndex: 1,
        reference: '1 Timóteo 2:5; Mateus 6:5–8',
        explanation:
          'Cristo é o único Mediador; a intercessão fraternal jamais cria castas espirituais nem substitui o acesso direto a Deus por Jesus.',
        contextualization: 'Humildade cristocêntrica guarda a vida de oração.',
        competency: 'compreensao',
      },
    ],
    step7Conclusion: {
      synthesis:
        'A intercessão perseverante sustenta a igreja e a missão em oração fiel, bíblica e confidencial, sempre enraizada na mediação única de Cristo.',
      finalReflection:
        'Por quais três pessoas ou causas você pode assumir o compromisso simples e fiel de interceder nesta semana?',
      furtherStudyReferences: ['1 Timóteo 2:1–6', 'Colossenses 4:12–13', 'Tiago 5:16', 'Efésios 3:14–21'],
    },
  },
];

export const GIFT_STUDY_BY_ID: ReadonlyMap<string, GiftFullStudy> = new Map(
  GIFT_FULL_STUDIES.map((g) => [g.id, g]),
);
