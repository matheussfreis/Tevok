/**
 * Tevok Preacher Formation — 10-Stage Progressive Course & Practice Rubric (v0.5.3)
 *
 * Covers the complete 10-stage biblical preaching journey:
 * 1. Fundamentos e propósito da pregação
 * 2. Autoridade e interpretação das Escrituras
 * 3. Hermenêutica e exegese aplicadas à preparação de mensagens
 * 4. Identificação da ideia central do texto
 * 5. Construção de sermões expositivos, temáticos e textuais
 * 6. Introdução, desenvolvimento e conclusão
 * 7. Ilustrações, aplicações e transições
 * 8. Comunicação, postura e condução da mensagem
 * 9. Preparação espiritual e responsabilidade do pregador
 * 10. Prática, apresentação e avaliação de sermões
 */

import type { SermonOutline } from '../types/teolearn';

export interface PreacherCourseStage {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  durationMin: number;
  explanation: string;
  biblicalFoundation: {
    references: string[];
    summary: string;
  };
  examples: Array<{ label: string; detail: string }>;
  exercise: {
    prompt: string;
    options: [string, string, string];
    correctIndex: 0 | 1 | 2;
    feedback: string;
  };
  completionActivity: string;
}

export const PREACHER_COURSE_STAGES: PreacherCourseStage[] = [
  {
    id: 'preg-01-fundamentos',
    stageNumber: 1,
    title: 'Fundamentos e propósito da pregação',
    subtitle: 'Proclamar a Palavra de Deus para glorificar a Cristo e edificar a Igreja',
    durationMin: 6,
    explanation:
      'A pregação cristã não é palestra motivacional nem exibição retórica pessoal: é o anúncio fiel da Palavra de Deus em dependência do Espírito Santo. Seu propósito central é apontar para Cristo, chamar pecadores ao arrependimento e fé, consolar os abatidos e equipar os santos para uma vida transformada.',
    biblicalFoundation: {
      references: ['2 Timóteo 4:2', 'Romanos 10:14–17', '1 Coríntios 2:1–5'],
      summary:
        'Paulo instrui Timóteo a pregar a Palavra com paciência e doutrina, lembrando que a fé vem pelo ouvir a mensagem de Cristo, sustentada no poder de Deus e não na sabedoria humana.',
    },
    examples: [
      {
        label: 'Pedro no Pentecostes (Atos 2:14–41)',
        detail:
          'Explica o derramamento do Espírito à luz de Joel e dos Salmos, culminando na morte e ressurreição de Jesus como Senhor e Cristo.',
      },
      {
        label: 'Esdras diante do povo (Neemias 8:8)',
        detail:
          'Lê o livro claramente, dá o sentido e faz o povo compreender o que está sendo lido.',
      },
    ],
    exercise: {
      prompt: 'Qual é o critério principal que define uma pregação bíblica fiel?',
      options: [
        'Expor com fidelidade o sentido da Escritura apontando para Cristo e edificando a igreja.',
        'Garantir aplausos usando apenas histórias emocionantes sem abrir o texto bíblico.',
        'Evitar qualquer aplicação prática para manter o discurso estritamente abstrato.',
      ],
      correctIndex: 0,
      feedback:
        'Exato! A fidelidade à Escritura, a centralidade em Cristo e a edificação prática formam o coração da pregação.',
    },
    completionActivity:
      'Escreva em uma frase qual propósito espiritual você deseja que norteie cada mensagem que preparar.',
  },
  {
    id: 'preg-02-autoridade-escrituras',
    stageNumber: 2,
    title: 'Autoridade e interpretação das Escrituras',
    subtitle: 'Submeter o pregador ao texto, nunca o texto às opiniões do pregador',
    durationMin: 7,
    explanation:
      'O pregador é arauto, não autor da mensagem. Sua autoridade no púlpito existe apenas enquanto permanece fiel ao texto inspirado. Antes de perguntar “o que eu quero dizer hoje?”, o pregador pergunta “o que Deus revelou nesta passagem em seu contexto histórico, literário e redentor?”.',
    biblicalFoundation: {
      references: ['2 Timóteo 3:16–17', '2 Pedro 1:20–21', 'Atos 17:11'],
      summary:
        'Toda Escritura é inspirada por Deus e suficiente para ensinar, repreender, corrigir e instruir na justiça; por isso os bereanos conferiam cada mensagem nas Escrituras.',
    },
    examples: [
      {
        label: 'Eisegese vs Exegese',
        detail:
          'Usar Filipenses 4:13 para prometer vitórias financeiras é eisegese (inserir sentido alheio); expor o contentamento em Cristo na escassez e na abundância (Fp 4:11–13) é exegese fiel.',
      },
      {
        label: 'Jesus no caminho de Emaús (Lucas 24:27)',
        detail:
          'Expõe o que a respeito dele constava em Moisés e em todos os profetas, respeitando a unidade da revelação.',
      },
    ],
    exercise: {
      prompt: 'O que caracteriza a postura correta do pregador diante de um texto bíblico difícil?',
      options: [
        'Investigar contexto, gênero literário e passagens paralelas antes de ensinar o texto.',
        'Substituir o sentido original por uma alegoria inventada para facilitar o sermão.',
        'Isolar metade de um versículo e ignorar o parágrafo inteiro ao redor.',
      ],
      correctIndex: 0,
      feedback:
        'Correto! A autoridade da pregação repousa na submissão honesta ao contexto e ao ensino completo das Escrituras.',
    },
    completionActivity:
      'Escolha um versículo muito citado fora de contexto e leia o capítulo inteiro onde ele aparece.',
  },
  {
    id: 'preg-03-hermeneutica-exegese',
    stageNumber: 3,
    title: 'Hermenêutica e exegese aplicadas à preparação de mensagens',
    subtitle: 'Método prático em 4 passos: observar, contextualizar, interpretar e conectar',
    durationMin: 8,
    explanation:
      'Uma boa preparação começa na mesa de estudo antes do esboço. Aplique quatro perguntas metódicas ao texto: (1) Observação — quem fala, a quem, quais verbos e repetições se destacam? (2) Contexto — o que vem antes e depois? Qual é o gênero (narrativa, poesia, epístola, profecia)? (3) Sentido original — o que a passagem comunicou aos primeiros ouvintes? (4) Ponte teológica — qual princípio permanente se conecta a Cristo e à nossa realidade?',
    biblicalFoundation: {
      references: ['2 Timóteo 2:15', 'Esdras 7:10', 'Salmos 119:18'],
      summary:
        'Esdras dispôs o coração para buscar a Lei, praticá-la e então ensiná-la — unindo rigor exegético e obediência.',
    },
    examples: [
      {
        label: 'Análise de uma Epístola (Efésios 2:1–10)',
        detail:
          'Observe o contraste estrutural “vós estáveis mortos” (vv. 1–3) → “Mas Deus” (vv. 4–7) → “Pela graça sois salvos” (vv. 8–10). A própria estrutura do texto entrega os tópicos do sermão.',
      },
      {
        label: 'Análise de Narrativa (Marcos 4:35–41)',
        detail:
          'Acompanhe a progressão dramática (ordem de Jesus, tempestade, clamor dos discípulos, palavra soberana, pergunta “quem é este?”) para não moralizar a história.',
      },
    ],
    exercise: {
      prompt: 'Por que o gênero literário (epístola, salmo, parábola, narrativa) muda a forma como preparamos a mensagem?',
      options: [
        'Porque cada gênero comunica a verdade com regras próprias de estrutura, figuras e aplicação.',
        'Porque apenas as epístolas podem ser pregadas na igreja hoje.',
        'Porque narrativas nunca contêm ensinamentos teológicos.',
      ],
      correctIndex: 0,
      feedback:
        'Exato! Ler uma parábola, um provérbio ou uma carta apostólica respeitando seu gênero evita distorções graves.',
    },
    completionActivity:
      'Leia uma perícope de 8–12 versículos e sublinhe os verbos principais e conectivos (“portanto”, “mas”, “porque”).',
  },
  {
    id: 'preg-04-ideia-central',
    stageNumber: 4,
    title: 'Identificação da ideia central do texto',
    subtitle: 'Transformar um estudo rico em uma proposição clara, fiel e memorável',
    durationMin: 7,
    explanation:
      'Todo grande sermão responde a uma pergunta simples: “Se o ouvinte lembrar apenas de uma verdade desta passagem amanhã, qual deve ser?”. A Ideia Central do Texto (também chamada de Big Idea ou Proposição Exegética) resume em uma frase clara o assunto do texto (do que ele trata) e o complemento (o que o texto afirma sobre esse assunto).',
    biblicalFoundation: {
      references: ['1 Coríntios 14:8–9', 'Eclesiastes 12:9–11', 'Habacuque 2:2'],
      summary:
        'Paulo lembra que se a trombeta der som incerto, ninguém se preparará; clareza na ideia central torna a mensagem compreensível e transformadora.',
    },
    examples: [
      {
        label: 'Salmo 23 — Ideia Central',
        detail:
          '“Porque o Senhor é o Pastor fiel que supre, guia e protege, o crente pode descansar com confiança tanto nos pastos verdejantes quanto no vale da sombra da morte.”',
      },
      {
        label: 'Romanos 8:1–4 — Ideia Central',
        detail:
          '“Em Cristo Jesus, não há condenação para os que creem porque Deus cumpriu na cruz o que a Lei não podia realizar.”',
      },
    ],
    exercise: {
      prompt: 'Qual é o sinal prático de que a Ideia Central do seu sermão está bem formulada?',
      options: [
        'Cabe em uma frase clara que resume fielmente a passagem inteira e orienta todos os tópicos.',
        'Reúne cinco assuntos diferentes sem relação entre si para cobrir mais conteúdo.',
        'Usa palavras técnicas complexas que os ouvintes não conseguem repetir.',
      ],
      correctIndex: 0,
      feedback:
        'Perfeito! Uma proposição clara, fiel ao texto e memorável dá unidade e direção a toda a pregação.',
    },
    completionActivity:
      'Formule em 1 frase a Ideia Central de Salmos 1 ou João 15:1–8 usando o Construtor de Sermões.',
  },
  {
    id: 'preg-05-tipos-sermoes',
    stageNumber: 5,
    title: 'Construção de sermões expositivos, temáticos e textuais',
    subtitle: 'Quando e como empregar cada formato com fidelidade às Escrituras',
    durationMin: 8,
    explanation:
      'Três formatos clássicos se complementam na vida da igreja: (1) Sermão Expositivo — expõe uma passagem completa, extraindo dela a ideia central, os pontos principais e os subpontos; (2) Sermão Textual — extrai os pontos principais diretamente de um texto breve (1–3 versículos), desenvolvendo-os com apoio bíblico; (3) Sermão Temático — reúne múltiplas passagens fiéis ao contexto para ensinar um tema doutrinário ou pastoral (ex.: perdão, oração, família).',
    biblicalFoundation: {
      references: ['Neemias 8:8', 'Atos 20:27', '1 Timóteo 4:13'],
      summary:
        'Anunciar “todo o desígnio de Deus” pede predominância da exposição fiel combinada, quando oportuno, a séries temáticas sólidas.',
    },
    examples: [
      {
        label: 'Expositivo (Efésios 2:1–10)',
        detail:
          '1. Nossa condição sem Cristo (vv. 1–3); 2. A intervenção graciosa de Deus (vv. 4–7); 3. O propósito da salvação em boas obras (vv. 8–10).',
      },
      {
        label: 'Temático bíblico (Oração)',
        detail:
          '1. Oração como comunhão filial (Mt 6:9); 2. Oração com perseverança e fé (Lc 18:1); 3. Oração submetida à vontade de Deus (1 Jo 5:14).',
      },
    ],
    exercise: {
      prompt: 'Qual é o maior cuidado necessário ao preparar um sermão temático?',
      options: [
        'Garantir que cada texto citado seja usado respeitando seu contexto original, sem provar ideias alheias.',
        'Evitar ler a Bíblia durante a mensagem para não cansar os ouvintes.',
        'Escolher versículos apenas pela aparência de palavras repetidas.',
      ],
      correctIndex: 0,
      feedback:
        'Excelente! Mesmo no sermão temático, cada texto de apoio deve ser tratado com respeito ao seu contexto.',
    },
    completionActivity:
      'Compare no módulo Pregador (aba Modelos) um sermão expositivo e um textual e observe como os pontos nascem do texto.',
  },
  {
    id: 'preg-06-introducao-desenvolvimento-conclusao',
    stageNumber: 6,
    title: 'Introdução, desenvolvimento e conclusão',
    subtitle: 'Arquitetura clara para conduzir o ouvinte do texto à resposta de fé',
    durationMin: 7,
    explanation:
      'A introdução conquista atenção relevante, apresenta a tensão humana ou espiritual que o texto aborda e introduz a passagem. O desenvolvimento desdobra 2 a 4 movimentos claros nascidos do texto, equilibrando explicação, prova bíblica e aplicação. A conclusão não abre um assunto novo: recapitula a verdade central e chama o ouvinte a uma resposta concreta diante de Deus.',
    biblicalFoundation: {
      references: ['Mateus 7:24–27', 'Atos 17:22–31', 'Hebreus 10:19–25'],
      summary:
        'No Sermão do Monte, Jesus conclui com a imagem marcante dos dois construtores, levando os ouvintes à decisão prática.',
    },
    examples: [
      {
        label: 'Introdução eficaz (Atos 17:22–23)',
        detail:
          'Paulo parte de algo real que os atenienses conheciam (“Ao Deus Desconhecido”) e imediatamente conduz ao Deus Criador e a Cristo ressurreto.',
      },
      {
        label: 'Conclusão sem “falsos pousos”',
        detail:
          'Evite anunciar “para encerrar...” três vezes seguidas. Prepare a frase final com clareza para pousar com firmeza e reverência.',
      },
    ],
    exercise: {
      prompt: 'Qual erro deve ser evitado na conclusão de um sermão?',
      options: [
        'Introduzir um tema inédito e complexo nos últimos minutos, diluindo a ideia central.',
        'Recapitular brevemente a verdade principal e convidar à aplicação prática.',
        'Terminar com apelo claro à fé, arrependimento ou obediência conforme o texto.',
      ],
      correctIndex: 0,
      feedback:
        'Correto! A conclusão concentra e aplica tudo o que já foi exposto — nunca abre um novo sermão no final.',
    },
    completionActivity:
      'Rascunhe no Construtor a introdução, 3 tópicos equilibrados e a conclusão de uma mensagem breve.',
  },
  {
    id: 'preg-07-ilustracoes-aplicacoes-transicoes',
    stageNumber: 7,
    title: 'Ilustrações, aplicações e transições',
    subtitle: 'Abrir janelas de compreensão e conectar a verdade eterna à vida real',
    durationMin: 7,
    explanation:
      'Spurgeon chamava as ilustrações de “janelas que deixam a luz entrar na casa”: elas servem ao texto, nunca competem com ele. As transições são pontes verbais que ajudam a congregação a acompanhar a linha de raciocínio (“Vimos o que Deus fez; agora vejamos como responder...”). Já a aplicação traduz a verdade bíblica para escolhas concretas no lar, trabalho, emoções e serviço à igreja — sempre ancorada na graça, não em moralismo.',
    biblicalFoundation: {
      references: ['Marcos 4:33–34', 'Tiago 1:22–25', '2 Samuel 12:1–7'],
      summary:
        'Natã usou uma breve parábola para iluminar a consciência de Davi; Jesus ensinou com sementes, redes, ovelhas e dracmas do cotidiano.',
    },
    examples: [
      {
        label: 'Aplicação específica vs genérica',
        detail:
          'Em vez de apenas dizer “perdoe mais”, aplique: “Antes de encerrar esta semana, ore por quem feriu você e dê um passo concreto de reconciliação ou liberação de rancor.”',
      },
      {
        label: 'Regra de ouro para ilustrações pessoais',
        detail:
          'Nunca seja o herói das suas próprias ilustrações; se citar uma experiência pessoal, aponte para a graça de Deus e proteja a privacidade da sua família e igreja.',
      },
    ],
    exercise: {
      prompt: 'Qual é o papel legítimo de uma ilustração dentro da pregação?',
      options: [
        'Tornar mais clara e palpável uma verdade já extraída do texto bíblico.',
        'Substituir a explicação bíblica quando o pregador não estudou a passagem.',
        'Colocar o pregador como protagonista admirado pela congregação.',
      ],
      correctIndex: 0,
      feedback:
        'Perfeito! A ilustração serve à Palavra como janela de luz, nunca como estrela principal.',
    },
    completionActivity:
      'Revise um esboço seu e acrescente uma frase de transição entre os tópicos e pelo menos duas aplicações concretas.',
  },
  {
    id: 'preg-08-comunicacao-postura',
    stageNumber: 8,
    title: 'Comunicação, postura e condução da mensagem',
    subtitle: 'Clareza, naturalidade, ritmo e conexão respeitosa com a congregação',
    durationMin: 6,
    explanation:
      'A forma como você conduz a mensagem deve facilitar — nunca distrair — a escuta da Palavra. Fale com clareza, mantenha contato visual acolhedor por todo o auditório, respeite o tempo combinado e use pausas intencionais após verdades importantes. Não imite trejeitos artificiais de outros pregadores: Deus usa sua voz autêntica, equilibrada e treinada. Para treinos práticos de dicção, respiração e postura, integre seu estudo ao módulo de Oratória.',
    biblicalFoundation: {
      references: ['Colossenses 4:6', '1 Coríntios 14:19', 'Provérbios 15:23'],
      summary:
        'Palavra temperada com graça, inteligibilidade e senso de oportunidade torna a comunicação frutífera.',
    },
    examples: [
      {
        label: 'Leitura bíblica expressiva',
        detail:
          'Leia o texto bíblico em voz alta antes da pregação em casa, respeitando pontuações e ênfases: uma boa leitura já começa a explicar o texto.',
      },
      {
        label: 'Integração com Oratória',
        detail:
          'Use os treinos cronometrados e exercícios vocais do módulo Oratória para aperfeiçoar projeção, pausas e controle do nervosismo.',
      },
    ],
    exercise: {
      prompt: 'Como a postura vocal e física do pregador serve melhor à Palavra?',
      options: [
        'Com naturalidade, clareza, contato visual e respeito ao tempo, sem distrair do texto.',
        'Gritando continuamente do início ao fim para parecer mais espiritual.',
        'Imitando rigorosamente o sotaque e os gestos de um pregador famoso.',
      ],
      correctIndex: 0,
      feedback:
        'Exato! Naturalidade treinada, clareza e respeito à congregação deixam a mensagem brilhar.',
    },
    completionActivity:
      'Leia em voz alta o texto base do seu próximo sermão duas vezes, praticando pausas e contato visual.',
  },
  {
    id: 'preg-09-preparacao-espiritual',
    stageNumber: 9,
    title: 'Preparação espiritual e responsabilidade do pregador',
    subtitle: 'Integridade de vida, oração, humildade e temor de Deus antes do púlpito',
    durationMin: 7,
    explanation:
      'Antes de preparar o sermão, Deus prepara o pregador. Pregação sem oração vira discurso seco; pregação sem integridade escandaliza o Evangelho. Tiago adverte que os mestres serão julgados com maior rigor. Cultive vida devocional secreta, permita que o texto confronte primeiro o seu próprio coração, preste contas à liderança local e suba ao púlpito dependente do Espírito Santo.',
    biblicalFoundation: {
      references: ['Tiago 3:1', '1 Timóteo 4:16', 'Atos 6:4', 'Salmos 51:10–13'],
      summary:
        '“Tem cuidado de ti mesmo e da doutrina”: caráter coerente e vida de oração sustentam o ministério da Palavra.',
    },
    examples: [
      {
        label: 'Aplicar o texto a si mesmo primeiro',
        detail:
          'Antes de perguntar o que a igreja precisa ouvir, pergunte: “Onde esta passagem corrige, consola ou desafia a minha própria vida hoje?”.',
      },
      {
        label: 'Humildade após pregar',
        detail:
          'Receba elogios devolvendo a glória a Deus e acolha críticas construtivas com espírito ensinável, sem se abater nem se ensoberbecer.',
      },
    ],
    exercise: {
      prompt: 'Por que 1 Timóteo 4:16 une “tem cuidado de ti mesmo” e “da doutrina”?',
      options: [
        'Porque a integridade pessoal e a fidelidade bíblica são inseparáveis no ministério de ensino.',
        'Porque o caráter do pregador não interfere na credibilidade da mensagem.',
        'Porque basta estudar doutrina sem cultivar vida de oração.',
      ],
      correctIndex: 0,
      feedback:
        'Verdadeiro e essencial! Vida coerente e sã doutrina caminham sempre juntas diante de Deus e da igreja.',
    },
    completionActivity:
      'Separe 5 minutos de oração antes de abrir seus comentários ou esboços, entregando o preparo e os ouvintes ao Senhor.',
  },
  {
    id: 'preg-10-pratica-avaliacao',
    stageNumber: 10,
    title: 'Prática, apresentação e avaliação de sermões',
    subtitle: 'Ensaiar, apresentar, ouvir retorno maduro e evoluir continuamente',
    durationMin: 8,
    explanation:
      'Ninguém amadurece na pregação apenas lendo teoria: é preciso escrever esboços completos, ensaiar em voz alta controlando o tempo, apresentar em contextos reais (pequenos grupos, cultos, escola bíblica) e avaliar com honestidade após cada entrega. Revise quatro critérios: (1) Fidelidade ao texto; (2) Clareza da ideia central; (3) Coerência da estrutura e aplicações; (4) Comunhão, empatia e condução no tempo.',
    biblicalFoundation: {
      references: ['1 Timóteo 4:14–15', 'Provérbios 27:17', 'Hebreus 5:14'],
      summary:
        'Paulo exorta Timóteo a meditar e dedicar-se para que seu progresso seja manifesto a todos; ferro afia ferro em comunidade.',
    },
    examples: [
      {
        label: 'Ciclo de evolução em 3 passos',
        detail:
          '1. Estruture no Estúdio de Prática do Tevok e verifique a rubrica; 2. Ensaie cronometrando na Oratória; 3. Peça feedback sincero a um líder ou irmão maduro após ministrar.',
      },
      {
        label: 'Autoavaliação construtiva',
        detail:
          'Anote 1 ponto forte a preservar e 1 ajuste concreto para a próxima pregação — crescimento constante sem perfeccionismo paralisante.',
      },
    ],
    exercise: {
      prompt: 'Qual hábito mais acelera o amadurecimento saudável de um pregador?',
      options: [
        'Preparar esboços fiéis, ensaiar com controle de tempo e acolher avaliações construtivas após cada prática.',
        'Evitar qualquer revisão ou retorno de líderes para não ouvir críticas.',
        'Improvisar sem esboço nem leitura prévia do contexto bíblico.',
      ],
      correctIndex: 0,
      feedback:
        'Parabéns! Prática deliberada, humildade para aprender e fidelidade ao texto constroem um ministério sólido.',
    },
    completionActivity:
      'Conclua um esboço completo no Construtor de Sermões atingindo pelo menos 80% na rubrica de avaliação estrutural.',
  },
];

export interface SermonRubricCheck {
  key: string;
  label: string;
  met: boolean;
  tip: string;
}

export interface SermonDraftEvaluation {
  scorePercent: number;
  readinessLabel: 'Rascunho inicial' | 'Em estruturação' | 'Pronto para ensaio' | 'Estrutura sólida';
  checks: SermonRubricCheck[];
  metCount: number;
  totalChecks: number;
}

export function evaluateSermonDraft(
  draft: Pick<
    SermonOutline,
    'title' | 'baseText' | 'objective' | 'context' | 'introduction' | 'topics' | 'illustrations' | 'applications' | 'conclusion'
  >,
): SermonDraftEvaluation {
  const validTopics = (draft.topics ?? []).filter((t) => t.title.trim().length >= 3);
  const checks: SermonRubricCheck[] = [
    {
      key: 'baseText',
      label: 'Texto bíblico base definido',
      met: draft.baseText.trim().length >= 4,
      tip: 'Informe livro, capítulo e versículos que fundamentam a mensagem.',
    },
    {
      key: 'title',
      label: 'Título claro e fiel ao texto',
      met: draft.title.trim().length >= 5,
      tip: 'Crie um título breve que reflita a ideia central da passagem.',
    },
    {
      key: 'objective',
      label: 'Ideia central / objetivo da mensagem',
      met: draft.objective.trim().length >= 15,
      tip: 'Resuma em 1 frase o que o ouvinte deve compreender e praticar.',
    },
    {
      key: 'context',
      label: 'Contexto histórico e literário',
      met: draft.context.trim().length >= 15,
      tip: 'Anote o cenário do livro e o que vem antes e depois do texto.',
    },
    {
      key: 'introduction',
      label: 'Introdução que conecta o ouvinte ao texto',
      met: draft.introduction.trim().length >= 15,
      tip: 'Apresente a relevância da passagem e conduza suavemente à leitura.',
    },
    {
      key: 'topics',
      label: 'Pelo menos 2 tópicos estruturados',
      met: validTopics.length >= 2,
      tip: 'Organize o desenvolvimento em 2 a 4 movimentos nascidos do texto.',
    },
    {
      key: 'applications',
      label: 'Aplicações práticas concretas',
      met: draft.applications.trim().length >= 15,
      tip: 'Indique passos concretos de fé e obediência para o cotidiano.',
    },
    {
      key: 'conclusion',
      label: 'Conclusão firme e apelo claro',
      met: draft.conclusion.trim().length >= 15,
      tip: 'Recapitule a ideia central e finalize com convite claro à resposta.',
    },
  ];

  const metCount = checks.filter((c) => c.met).length;
  const scorePercent = Math.round((metCount / checks.length) * 100);
  const readinessLabel: SermonDraftEvaluation['readinessLabel'] =
    scorePercent >= 90
      ? 'Estrutura sólida'
      : scorePercent >= 70
      ? 'Pronto para ensaio'
      : scorePercent >= 40
      ? 'Em estruturação'
      : 'Rascunho inicial';

  return {
    scorePercent,
    readinessLabel,
    checks,
    metCount,
    totalChecks: checks.length,
  };
}

export function countCompletedPreacherStages(rewardedActionIds: readonly string[] | undefined): {
  completed: number;
  total: number;
  percent: number;
} {
  const set = new Set(rewardedActionIds ?? []);
  let completed = 0;
  for (const st of PREACHER_COURSE_STAGES) {
    if (set.has(`study:preacher_stage:${st.id}`)) {
      completed += 1;
    }
  }
  const total = PREACHER_COURSE_STAGES.length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}
