/**
 * Tevok Oratory — Progressive Practical Communication Course & Evolution Engine (v0.5.3)
 *
 * Covers:
 * 1. Fundamentos da comunicação clara
 * 2. Dicção, pronúncia, respiração e ritmo
 * 3. Entonação, pausas e projeção vocal
 * 4. Linguagem corporal e postura
 * 5. Organização de ideias e clareza
 * 6. Controle do nervosismo e preparação
 * 7. Comunicação em público e apresentações
 * 8. Desafios progressivos e avaliação da evolução
 */

import type { TeolearnState } from '../types/teolearn';

export interface OratoryCourseStage {
  id: string;
  stageNumber: number;
  title: string;
  focusArea: string;
  durationMin: number;
  explanation: string;
  practicalSteps: string[];
  realLifeChallenge: string;
  exercise: {
    prompt: string;
    options: [string, string, string];
    correctIndex: 0 | 1 | 2;
    feedback: string;
  };
}

export const ORATORY_COURSE_STAGES: OratoryCourseStage[] = [
  {
    id: 'ora-01-fundamentos',
    stageNumber: 1,
    title: 'Fundamentos da comunicação clara',
    focusArea: 'Base Comunicativa',
    durationMin: 5,
    explanation:
      'Comunicar bem não significa falar bonito nem usar palavras difíceis — significa construir uma ponte real entre a sua ideia e a compreensão de quem ouve. Toda comunicação eficaz equilibra três elementos: clareza de propósito (o que o ouvinte precisa entender), empatia (em que linguagem ele compreende melhor) e autenticidade (falar com naturalidade, sem personagens artificiais).',
    practicalSteps: [
      'Antes de falar, resuma sua mensagem principal em uma única frase simples.',
      'Substitua jargões técnicos por expressões cotidianas sempre que houver ouvintes iniciantes.',
      'Observe a reação do público para ajustar ritmo e exemplos em tempo real.',
    ],
    realLifeChallenge:
      'Explique um assunto que você domina para um familiar ou amigo em 60 segundos, sem usar nenhum termo técnico difícil.',
    exercise: {
      prompt: 'Qual é o melhor indicador de uma comunicação realmente eficaz?',
      options: [
        'O ouvinte compreende a ideia central com clareza e lembra do que foi comunicado.',
        'O orador fala na maior velocidade possível sem fazer pausas.',
        'O discurso usa termos raros que impressionam mesmo sem serem entendidos.',
      ],
      correctIndex: 0,
      feedback:
        'Exato! O sucesso da oratória se mede pela compreensão e conexão real com o ouvinte.',
    },
  },
  {
    id: 'ora-02-diccao-respiracao-ritmo',
    stageNumber: 2,
    title: 'Dicção, pronúncia, respiração e ritmo',
    focusArea: 'Técnica Vocal',
    durationMin: 6,
    explanation:
      'Uma voz cansada ou apressada nasce quase sempre de respiração curta no peito e articulação fechada. A respiração diafragmática (expandindo suavemente o abdômen ao inspirar) fornece ar estável para frases completas sem ofegar. Articular bem consoantes finais (“r”, “s”, “m”) e variar o ritmo (desacelerando em ideias-chave) torna a fala nítida e agradável.',
    practicalSteps: [
      'Pratique 5 ciclos de respiração 4-2-6: inspire pelo nariz em 4s, segure 2s, solte suavemente em 6s.',
      'Leia um parágrafo articulando conscientemente cada sílaba e cada final de palavra.',
      'Evite acelerar nos momentos de empolgação: respire no ponto final antes de iniciar a próxima frase.',
    ],
    realLifeChallenge:
      'Leia um texto de 10 linhas em voz alta gravando no celular; ouça verificando se engoliu finais de palavras ou correu demais.',
    exercise: {
      prompt: 'Como a respiração diafragmática ajuda quem fala em público?',
      options: [
        'Dá sustentação estável à voz, reduz tensão na garganta e ajuda a controlar o ritmo.',
        'Faz a voz ficar automaticamente mais aguda e acelerada.',
        'Elimina a necessidade de articular as palavras com clareza.',
      ],
      correctIndex: 0,
      feedback:
        'Correto! Respirar com apoio diafragmático protege as pregas vocais e transmite serenidade.',
    },
  },
  {
    id: 'ora-03-entonacao-pausas-projecao',
    stageNumber: 3,
    title: 'Entonação, pausas e projeção vocal',
    focusArea: 'Expressividade',
    durationMin: 6,
    explanation:
      'Fala monótona (mesmo volume e mesmo tom do começo ao fim) faz o cérebro do ouvinte desligar em poucos minutos. Alternar entonação (curiosidade, seriedade, calor humano), projetar a voz com apoio respiratório (sem gritar) e usar pausas de 2 segundos após uma frase importante dão peso e respiração emocional à apresentação.',
    practicalSteps: [
      'Escolha uma palavra-chave por frase para destacar levemente com entonação.',
      'Substitua muletas sonoras (“ééé...”, “né”, “tipo”) por uma pausa silenciosa breve.',
      'Projete a voz olhando para a fileira do fundo, mantendo a garganta relaxada.',
    ],
    realLifeChallenge:
      'Faça uma fala de 2 minutos inserindo propositalmente 3 pausas silenciosas de 2 segundos após frases importantes.',
    exercise: {
      prompt: 'Qual é o efeito mais positivo de uma pausa silenciosa bem posicionada durante uma fala?',
      options: [
        'Permite ao ouvinte absorver a ideia principal e substitui vícios de linguagem como “ééé”.',
        'Demonstra sempre que o orador esqueceu o conteúdo.',
        'Deve ser evitada completamente para não perder atenção.',
      ],
      correctIndex: 0,
      feedback:
        'Muito bem! A pausa intencional transmite segurança, reduz muletas vocais e valoriza o que foi dito.',
    },
  },
  {
    id: 'ora-04-linguagem-corporal-postura',
    stageNumber: 4,
    title: 'Linguagem corporal e postura',
    focusArea: 'Presença',
    durationMin: 6,
    explanation:
      'Antes da primeira palavra, sua postura já comunica presença e respeito. Mantenha os pés firmes na largura dos ombros (evitando balançar repetidamente), ombros relaxados, gestos abertos na altura do peito acompanhando o sentido da fala e contato visual distribuído suavemente entre esquerda, centro e direita do ambiente.',
    practicalSteps: [
      'Firme os dois pés no chão para eliminar o balanço inconsciente de nervosismo.',
      'Use gestos descritivos naturais (enumerar pontos, abrir as mãos ao acolher) e volte à posição neutra.',
      'Mantenha contato visual por 3 a 5 segundos em diferentes setores da plateia, sem fixar apenas o chão ou as anotações.',
    ],
    realLifeChallenge:
      'Ensaie 90 segundos em frente ao espelho observando se suas mãos ajudam a explicar ou repetem tiques nervosos.',
    exercise: {
      prompt: 'Qual postura corporal comunica maior equilíbrio e naturalidade em público?',
      options: [
        'Pés firmes, ombros soltos, gestos abertos coerentes com a fala e contato visual distribuído.',
        'Braços rigidamente cruzados e olhar fixo apenas no papel durante toda a fala.',
        'Caminhar sem parar em alta velocidade de um lado para o outro.',
      ],
      correctIndex: 0,
      feedback:
        'Exato! Presença serena e gestos coerentes amplificam a clareza da sua mensagem.',
    },
  },
  {
    id: 'ora-05-organizacao-ideias',
    stageNumber: 5,
    title: 'Organização de ideias e clareza',
    focusArea: 'Estrutura',
    durationMin: 7,
    explanation:
      'Quando o pensamento está desorganizado, a fala dá voltas e perde força. Use estruturas mentais simples que o público acompanha sem esforço: (1) Abertura → 3 Pontos → Fechamento; (2) Situação → Problema → Solução; ou (3) Princípio → Exemplo → Aplicação. Sinalize a transição entre partes (“Primeiro...”, “Em segundo lugar...”, “Para concluir...”).',
    practicalSteps: [
      'Limite apresentações curtas (5–15 min) a no máximo 3 ideias principais.',
      'Use marcadores claros de sequência para o público saber onde está.',
      'Corte digressões interessantes que não servem ao objetivo central da fala.',
    ],
    realLifeChallenge:
      'Estruture uma fala de 3 minutos usando o modelo “Princípio → Exemplo concreto → Aplicação” no Simulador de Aula.',
    exercise: {
      prompt: 'Por que organizar uma fala em 2 ou 3 blocos claros facilita tanto o orador quanto o público?',
      options: [
        'Reduz a chance de esquecimento para quem fala e aumenta muito a retenção de quem ouve.',
        'Permite falar sobre assuntos desconexos sem precisar de preparo.',
        'Substitui completamente a necessidade de exemplos.',
      ],
      correctIndex: 0,
      feedback:
        'Correto! Clareza estrutural é o melhor antídoto contra o “branco” e contra a confusão do público.',
    },
  },
  {
    id: 'ora-06-controle-nervosismo',
    stageNumber: 6,
    title: 'Controle do nervosismo e preparação',
    focusArea: 'Domínio Emocional',
    durationMin: 6,
    explanation:
      'Sentir frio na barriga antes de falar não é defeito — é energia de preparo. O nervosismo paralisa quando tentamos decorar palavra por palavra ou focamos na nossa imagem (“o que vão pensar de mim?”). Ele se transforma em firmeza quando mudamos o foco para servir ao ouvinte, dominamos o roteiro por tópicos (não decoreba) e fazemos 2 minutos de respiração lenta antes de subir.',
    practicalSteps: [
      'Prepare um roteiro de tópicos-chave (mapa visual) em vez de tentar decorar um texto palavra por palavra.',
      'Faça 3 respirações lentas antes de iniciar e comece os primeiros 30 segundos em ritmo calmo.',
      'Troque a pergunta “como estou me saindo?” por “como posso ajudar quem está me ouvindo hoje?”.',
    ],
    realLifeChallenge:
      'Antes da sua próxima fala ou participação em grupo, execute 1 minuto de respiração 4-2-6 e anote apenas 3 palavras-chave de apoio.',
    exercise: {
      prompt: 'Qual estratégia reduz mais eficazmente o risco de “dar branco” por nervosismo?',
      options: [
        'Dominar a sequência lógica por tópicos-chave e focar em servir o ouvinte, sem tentar decorar frase por frase.',
        'Decorar mil palavras idênticas e recomeçar do zero se errar uma sílaba.',
        'Evitar ensaiar em voz alta antes da apresentação.',
      ],
      correctIndex: 0,
      feedback:
        'Excelente! Quando você domina a lógica dos tópicos, consegue expressar a ideia naturalmente mesmo sob pressão.',
    },
  },
  {
    id: 'ora-07-comunicacao-publico-apresentacoes',
    stageNumber: 7,
    title: 'Comunicação em público e apresentações',
    focusArea: 'Apresentações',
    durationMin: 7,
    explanation:
      'Em reuniões, aulas, seminários ou apresentações com slides, sua voz conduz a sala — os slides são apenas apoio visual, nunca teleprompter lotado de texto. Comece com uma abertura que engaje em 20 segundos, gerencie o tempo deixando margem para perguntas e encerramento, e adapte o nível de detalhe ao perfil de quem está presente.',
    practicalSteps: [
      'Se usar slides, mantenha frases curtas e legíveis; nunca leia de costas para o público.',
      'Planeje 85% do tempo disponível para fala e reserve 15% para conclusão calma ou perguntas.',
      'Ao responder perguntas difíceis, agradeça, resuma a pergunta e responda com objetividade (ou admita honestamente se precisar pesquisar).',
    ],
    realLifeChallenge:
      'Crie uma simulação de aula completa no Simulador de Oratória com objetivo, desenvolvimento, perguntas para a turma e conclusão.',
    exercise: {
      prompt: 'Qual prática torna uma apresentação com slides ou quadro muito mais envolvente?',
      options: [
        'Usar poucos elementos visuais de apoio enquanto você mantém contato visual e conversa com o público.',
        'Encher cada slide com 20 linhas de texto e ler tudo de costas para a plateia.',
        'Ultrapassar o tempo combinado para mostrar todos os slides preparados.',
      ],
      correctIndex: 0,
      feedback:
        'Perfeito! O protagonista da comunicação é a conexão entre você e as pessoas, não um muro de texto na tela.',
    },
  },
  {
    id: 'ora-08-desafios-evolucao',
    stageNumber: 8,
    title: 'Desafios progressivos e acompanhamento da evolução',
    focusArea: 'Maestria Contínua',
    durationMin: 6,
    explanation:
      'Oratória é habilidade prática que cresce por ciclos curtos e constantes: treinar uma micro-habilidade (ex.: pausas), aplicar em uma fala real, autoavaliar 4 pilares (Clareza, Estrutura, Objetividade e Conexão) e registrar o próximo ajuste. Quem deseja aplicar essa técnica ao púlpito pode conectar diretamente sua evolução ao curso da Escola do Pregador.',
    practicalSteps: [
      'Escolha 1 foco por semana (ex.: Semana 1 = pausas; Semana 2 = contato visual; Semana 3 = gestão do tempo).',
      'Use o painel de evolução da Oratória para acompanhar suas médias de autoavaliação e treinos concluídos.',
      'Celebre progressos reais: comunicação natural e confiante é construída apresentação após apresentação.',
    ],
    realLifeChallenge:
      'Complete 1 exercício cronometrado na aba Exercícios e registre sua autoavaliação de 1 a 5 nos 4 critérios.',
    exercise: {
      prompt: 'Qual método produz evolução mais consistente na oratória ao longo dos meses?',
      options: [
        'Treinos regulares focados em 1 melhoria por vez, combinados com autoavaliação honesta e prática real.',
        'Esperar nascer com um “dom mágico” sem nunca treinar em voz alta.',
        'Tentar corrigir 15 detalhes técnicos simultaneamente durante uma única fala.',
      ],
      correctIndex: 0,
      feedback:
        'Excelente! Evolução real nasce de prática frequente, foco incremental e acompanhamento honesto.',
    },
  },
];

export interface OratoryEvolutionSummary {
  completedStages: number;
  totalStages: number;
  stagesPercent: number;
  drillsCompleted: number;
  simulationsCount: number;
  quizzesCompleted: number;
  avgClareza: number;
  avgEstrutura: number;
  avgObjetividade: number;
  avgFidelidade: number;
  overallScore: number; // 0..100
  stageLabel: 'Iniciando prática' | 'Em desenvolvimento' | 'Comunicador consistente' | 'Comunicação madura';
}

export function computeOratoryEvolution(state: TeolearnState): OratoryEvolutionSummary {
  const rewardedSet = new Set(state.rewardedActionIds ?? []);
  const completedStages = ORATORY_COURSE_STAGES.filter((s) =>
    rewardedSet.has(`study:oratory_stage:${s.id}`),
  ).length;
  const totalStages = ORATORY_COURSE_STAGES.length;
  const stagesPercent = Math.round((completedStages / totalStages) * 100);
  const drillsCompleted = state.oratoryDrillsCompleted ?? 0;
  const sims = state.classSimulations ?? [];
  const simulationsCount = sims.length;
  const quizzesCompleted = state.oratoryQuizzesCompleted ?? 0;

  const avgOf = (getter: (s: (typeof sims)[number]) => number) =>
    sims.length === 0
      ? 0
      : Number((sims.reduce((acc, s) => acc + getter(s), 0) / sims.length).toFixed(1));

  const avgClareza = avgOf((s) => s.selfEvaluation?.clareza ?? 0);
  const avgEstrutura = avgOf((s) => s.selfEvaluation?.estrutura ?? 0);
  const avgObjetividade = avgOf((s) => s.selfEvaluation?.objetividade ?? 0);
  const avgFidelidade = avgOf((s) => s.selfEvaluation?.fidelidade ?? 0);

  const stageWeight = (completedStages / totalStages) * 50;
  const drillWeight = Math.min(25, drillsCompleted * 5);
  const simWeight = Math.min(25, simulationsCount * 8);
  const overallScore = Math.min(100, Math.round(stageWeight + drillWeight + simWeight));

  const stageLabel: OratoryEvolutionSummary['stageLabel'] =
    overallScore >= 80
      ? 'Comunicação madura'
      : overallScore >= 50
      ? 'Comunicador consistente'
      : overallScore >= 20
      ? 'Em desenvolvimento'
      : 'Iniciando prática';

  return {
    completedStages,
    totalStages,
    stagesPercent,
    drillsCompleted,
    simulationsCount,
    quizzesCompleted,
    avgClareza,
    avgEstrutura,
    avgObjetividade,
    avgFidelidade,
    overallScore,
    stageLabel,
  };
}
