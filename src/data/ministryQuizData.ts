import { ATLAS_LOCATIONS, ATLAS_ROUTES } from './atlasData';
import { BIBLICAL_CHARACTERS } from './charactersData';
import { BOOKS_INFO } from './booksData';
import { CompetencyKey, Difficulty, QuizQuestion } from '../types/teolearn';

export type QuizDomain = 'pregacao' | 'oratoria' | 'dons' | 'atlas';

function rotateOpts(correct: string, wrongs: [string, string, string], seed: number): { options: string[]; correctIndex: number } {
  const idx = Math.abs(seed) % 4;
  const options = [...wrongs];
  options.splice(idx, 0, correct);
  return { options, correctIndex: idx };
}

interface CuratedQ {
  id: string;
  cat: string;
  testament: 'NT' | 'AT' | 'GERAL';
  diff: Difficulty;
  comp: CompetencyKey;
  format?: QuizQuestion['format'];
  prompt: string;
  correct: string;
  wrongs: [string, string, string];
  ref: string;
  exp: string;
  ctx: string;
}

const PREACHING_CURATED: CuratedQ[] = [
  {
    id: 'pr-1', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Qual é a diferença fundamental entre "exegese" e "eisegese" na preparação de um sermão?',
    correct: 'Exegese extrai o sentido real do texto em seu contexto; eisegese projeta no texto uma ideia prévia do pregador.',
    wrongs: [
      'Exegese é pregar sem abrir a Bíblia; eisegese é ler versículos em ordem.',
      'Ambas significam inventar aplicações alegóricas para cada palavra.',
      'Eisegese só se aplica ao Antigo Testamento; exegese só às cartas.',
    ],
    ref: '2 Timóteo 2:15',
    exp: 'O pregador fiel pratica exegese (conduzir para fora o que o texto diz), nunca eisegese (forçar sua opinião para dentro do texto).',
    ctx: 'A autoridade do púlpito vem exclusivamente do texto bíblico fielmente exposto.',
  },
  {
    id: 'pr-2', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Qual tipo de sermão acompanha a progressão natural de uma passagem inteira, deixando o próprio texto ditar os tópicos?',
    correct: 'Sermão expositivo',
    wrongs: ['Sermão improvisado sem texto', 'Discurso motivacional secular', 'Sermão puramente alegórico'],
    ref: 'Neemias 8:8',
    exp: 'Em Neemias 8:8, os levitas liam claramente e davam o sentido para que o povo entendesse a leitura — o retrato clássico da exposição bíblica.',
    ctx: 'A pregação expositiva protege a igreja de ouvir apenas os temas favoritos do pregador.',
  },
  {
    id: 'pr-3', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Antes de definir os tópicos de uma mensagem, o que todo pregador deve escrever em uma única frase clara (até ~15 palavras)?',
    correct: 'A ideia central (proposição) que resume fielmente a mensagem do texto.',
    wrongs: ['Três piadas para quebrar o gelo inicial.', 'A duração exata dos cânticos do culto.', 'Uma lista de críticas a outras igrejas.'],
    ref: 'Eclesiastes 12:10–11',
    exp: 'Se o pregador não consegue resumir o texto em uma frase nítida, os ouvintes dificilmente lembrarão a mensagem na segunda-feira.',
    ctx: 'Cada tópico do sermão deve sustentar e aplicar essa única ideia central.',
  },
  {
    id: 'pr-4', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Intermediário', comp: 'interpretacao',
    prompt: 'Ao expor um texto rico em várias perspectivas (como João 13 — Jesus lavando os pés), qual é a postura correta do pregador?',
    correct: 'Mostrar os ângulos legítimos enraizados no próprio texto (cuidado de Deus, serviço humilde, acolher a graça) sem contradizer o contexto.',
    wrongs: [
      'Escolher apenas uma frase isolada e inventar sentidos secretos.',
      'Dizer que o texto não tem nenhum sentido objetivo.',
      'Ignorar o diálogo entre Jesus e Pedro.',
    ],
    ref: 'João 13:1–17',
    exp: 'Uma passagem bíblica pode iluminar múltiplas camadas verdadeiras quando cada ângulo nasce da observação textual e do contexto imediato.',
    ctx: 'Apresentar perspectivas distintas enriquece a edificação sem cair em subjetivismo.',
  },
  {
    id: 'pr-5', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Qual deve ser o papel das ilustrações em uma pregação cristã?',
    correct: 'Servir como janelas breves e verdadeiras que esclarecem o ponto bíblico sem roubar o centro do texto.',
    wrongs: [
      'Ocupar mais tempo do que a própria explicação da Palavra.',
      'Expor problemas íntimos de membros da congregação sem permissão.',
      'Emocionar o público com histórias falsas vendidas como reais.',
    ],
    ref: 'Mateus 13:34',
    exp: 'Jesus usava parábolas simples e cotidianas para tornar claras verdades profundas do Reino.',
    ctx: 'Ilustrações iluminam o texto; nunca o substituem.',
  },
  {
    id: 'pr-6', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Intermediário', comp: 'aplicacao',
    prompt: 'O que caracteriza uma aplicação bíblica saudável em vez de moralismo vazio ("seja uma pessoa melhor")?',
    correct: 'Conectar a prática específica à graça e à obra redentora de Cristo, capacitando o ouvinte pelo Espírito.',
    wrongs: [
      'Criar listas pesadas de culpa sem apontar para o evangelho.',
      'Repreender a igreja com tom de superioridade.',
      'Prometer riqueza automática para quem seguir três passos.',
    ],
    ref: 'Tito 2:11–12',
    exp: 'A graça de Deus salvadora é quem nos educa a viver de modo sóbrio, justo e piedoso.',
    ctx: 'Sem o evangelho, a aplicação vira apenas esforço humano frustrante.',
  },
  {
    id: 'pr-7', cat: 'Pregação e Homilética', testament: 'NT', diff: 'Intermediário', comp: 'interpretacao',
    prompt: 'Em Lucas 24:27, que princípio essencial de pregação Jesus demonstra no caminho de Emaús?',
    correct: 'Toda a Escritura (Antigo Testamento incluído) deve ser pregada apontando para o cumprimento em Cristo.',
    wrongs: [
      'Pregadores devem evitar citar o Antigo Testamento.',
      'Só os Evangelhos podem ser usados em cultos dominicais.',
      'Explicar a Bíblia deve levar menos de um minuto.',
    ],
    ref: 'Lucas 24:27',
    exp: 'Começando por Moisés e todos os profetas, Jesus explicou o que dele constava em todas as Escrituras.',
    ctx: 'A pregação cristocêntrica evita transformar heróis do AT em meros exemplos morais desconectados de Jesus.',
  },
  {
    id: 'pr-8', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Intermediário', comp: 'comunicacao',
    prompt: 'Qual é a principal função da introdução de um sermão?',
    correct: 'Conquistar a atenção respeitosa, situar a pergunta real da vida e conduzir naturalmente ao texto bíblico.',
    wrongs: [
      'Pedir desculpas por dez minutos dizendo que não preparou a mensagem.',
      'Entregar já todas as conclusões e aplicações finais.',
      'Citar versículos desconexos sem explicar o assunto.',
    ],
    ref: 'Atos 17:22–23',
    exp: 'Paulo em Atenas começa observando a realidade dos ouvintes para então conectá-la diretamente ao evangelho.',
    ctx: 'Uma boa introdução é uma ponte curta entre o mundo do ouvinte e o mundo do texto.',
  },
  {
    id: 'pr-9', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Avançado', comp: 'interpretacao',
    prompt: 'Por que o pregador deve distinguir textos "descritivos" de textos "prescritivos"?',
    correct: 'Porque nem toda atitude narrada na Bíblia é ordem divina para ser imitada literalmente hoje.',
    wrongs: [
      'Porque textos descritivos não são inspirados por Deus.',
      'Porque apenas o livro de Apocalipse é prescritivo.',
      'Para poder ignorar passagens difíceis no púlpito.',
    ],
    ref: '1 Coríntios 10:11',
    exp: 'Narrativas registram fatos (inclusive falhas humanas); preceitos e ensinos explícitos definem normas éticas e doutrinárias.',
    ctx: 'Essa distinção evita erros graves ao pregar sobre Juízes, Samuel, Reis e até Atos.',
  },
  {
    id: 'pr-10', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Intermediário', comp: 'comunicacao',
    prompt: 'O que caracteriza um sermão "biográfico"?',
    correct: 'Estuda a jornada de um personagem bíblico, suas virtudes, falhas e, acima de tudo, a fidelidade de Deus.',
    wrongs: [
      'Narra apenas a biografia do próprio pregador.',
      'Ignora completamente os pecados do personagem para idealizá-lo.',
      'Dispensa o uso do texto bíblico.',
    ],
    ref: 'Hebreus 11:1–39',
    exp: 'A Bíblia mostra personagens reais com acertos e quedas para que o herói da história seja sempre Deus e Sua graça.',
    ctx: 'Idealizar personagens bíblicos afasta o ouvinte da identificação honesta.',
  },
  {
    id: 'pr-11', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Avançado', comp: 'comunicacao',
    prompt: 'Em uma mensagem evangelística fiel às Escrituras, quais quatro pilares não podem faltar?',
    correct: 'Caráter santo e amoroso de Deus, realidade do pecado, obra suficiente de Cristo na cruz/ressurreição e chamado à fé e arrependimento.',
    wrongs: [
      'Sucesso financeiro, elogios políticos, promessa de saúde perfeita e medo.',
      'Somente histórias engraçadas sem mencionar a cruz.',
      'Apenas condenar o público sem apresentar esperança em Cristo.',
    ],
    ref: '1 Coríntios 15:1–4',
    exp: 'Paulo resume o evangelho na morte, sepultamento e ressurreição de Cristo segundo as Escrituras, convidando à resposta pela fé.',
    ctx: 'Manipulação emocional nunca produz discipulado genuíno.',
  },
  {
    id: 'pr-12', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Intermediário', comp: 'comunicacao',
    prompt: 'Qual é o papel correto da conclusão em um sermão?',
    correct: 'Recapitular a verdade central com clareza e chamar o ouvinte a uma resposta prática e honesta diante de Deus.',
    wrongs: [
      'Introduzir um assunto totalmente novo e nunca discutido antes.',
      'Prometer encerrar "só mais um minutinho" por cinco vezes seguidas.',
      'Repetir literalmente toda a introdução sem fechamento.',
    ],
    ref: 'Atos 2:36–38',
    exp: 'Pedro conclui seu sermão de Pentecostes resumindo quem Jesus é e apontando o passo prático de arrependimento e fé.',
    ctx: 'Pousar o avião com firmeza multiplica a retenção da mensagem.',
  },
  {
    id: 'pr-13', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Avançado', comp: 'interpretacao',
    prompt: 'Qual é o perigo de alegorizar cada detalhe físico de uma narrativa (ex.: cada pedra de Davi representa um pecado secreto inventado)?',
    correct: 'O pregador substitui o sentido pretendido pelo autor inspirado pela própria imaginação incontrolável.',
    wrongs: [
      'O sermão fica muito claro e fácil de conferir na Bíblia.',
      'Aumenta a fidelidade histórica ao texto.',
      'Elimina qualquer necessidade de oração.',
    ],
    ref: '1 Coríntios 4:6',
    exp: 'Paulo exorta a não ultrapassar o que está escrito. Tipologia bíblica só é segura quando fundamentada na própria Escritura.',
    ctx: 'Se o sentido não pode ser confirmado no texto, o ouvinte fica refém da criatividade do pregador.',
  },
  {
    id: 'pr-14', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Qual é o número geralmente recomendado de tópicos principais no corpo de um sermão para favorecer a memória do ouvinte?',
    correct: 'Entre 2 e 4 tópicos claros e ligados à ideia central.',
    wrongs: ['Entre 12 e 15 tópicos sem relação entre si.', 'Apenas um grande parágrafo sem estrutura.', 'Exatamente 9 tópicos obrigatórios.'],
    ref: 'Provérbios 15:23',
    exp: 'A memória de curto prazo retém melhor blocos enxutos e lógicos. Poucos tópicos bem aprofundados educam mais do que uma lista extensa.',
    ctx: 'Clareza estrutural é ato de amor com quem escuta.',
  },
  {
    id: 'pr-15', cat: 'Pregação e Homilética', testament: 'NT', diff: 'Intermediário', comp: 'aplicacao',
    prompt: 'Em 1 Timóteo 4:16 ("tem cuidado de ti mesmo e da doutrina"), o que Paulo ensina ao jovem pregador?',
    correct: 'Caráter piedoso e sã doutrina são inseparáveis; pregar bem exige viver coerentemente o que se ensina.',
    wrongs: [
      'Apenas boa dicção importa; vida pessoal não interfere no ensino.',
      'Estudar doutrina atrapalha a vida devocional.',
      'Jovens não devem ensinar nas igrejas locais.',
    ],
    ref: '1 Timóteo 4:16',
    exp: 'A credibilidade da mensagem é confirmada pelo testemunho diário do mensageiro.',
    ctx: 'Pregação bíblica une mente esclarecida, coração quebrantado e vida íntegra.',
  },
  {
    id: 'pr-16', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Avançado', comp: 'comunicacao',
    prompt: 'No sermão "textual", de onde nascem diretamente os tópicos principais?',
    correct: 'Das próprias frases ou divisões internas de um ou poucos versículos-base.',
    wrongs: ['De notícias aleatórias do jornal da semana.', 'De citações filosóficas sem conexão com o texto.', 'De um dicionário secular de autoajuda.'],
    ref: 'Salmo 23:1',
    exp: 'Diferente do expositivo (que cobre um parágrafo/capítulo), o textual desdobra um único versículo ou pequeno trecho respeitando seu contexto.',
    ctx: 'Mesmo em um só versículo, o pregador precisa ler o capítulo ao redor antes de preparar o esboço.',
  },
  {
    id: 'pr-17', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Intermediário', comp: 'interpretacao',
    prompt: 'Qual é o primeiro cuidado ao preparar um sermão "temático" (sobre perdão, oração ou graça, por exemplo)?',
    correct: 'Conferir o contexto original de cada versículo citado para não fazer colagem de frases fora de contexto.',
    wrongs: ['Juntar o maior número possível de versículos mesmo sem lê-los inteiros.', 'Escolher apenas versículos fáceis e evitar nuances.', 'Ignorar a diferença entre Antigo e Novo Testamento.'],
    ref: 'Atos 17:11',
    exp: 'Os bereanos examinavam as Escrituras para confirmar se tudo era realmente assim.',
    ctx: 'O sermão temático é legítimo quando permanece fiel ao sentido de cada texto selecionado.',
  },
  {
    id: 'pr-18', cat: 'Pregação e Homilética', testament: 'GERAL', diff: 'Especialista', comp: 'interpretacao',
    prompt: 'Quando um pregador aborda uma doutrina secundária onde há diferentes visões cristãs ortodoxas, qual atitude demonstra honestidade teológica?',
    correct: 'Explicar com clareza a convicção da igreja local, apresentar com respeito as outras leituras relevantes e manter foco na unidade essencial em Cristo.',
    wrongs: ['Ridicularizar quem interpreta diferente como se não fosse cristão.', 'Ocultar que existem outras interpretações históricas.', 'Substituir a Bíblia por boatos de internet.'],
    ref: 'Efésios 4:15; Romanos 14:1–5',
    exp: 'Falar a verdade em amor fortalece a maturidade da congregação e previne divisões desnecessárias.',
    ctx: 'O compromisso com a honestidade teológica distingue o ensino maduro do dogmatismo agressivo.',
  },
];

const ORATORY_CURATED: CuratedQ[] = [
  {
    id: 'or-1', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Qual recurso vocal ajuda o público a absorver uma frase bíblica importante logo após dizê-la?',
    correct: 'Fazer uma pausa intencional de cerca de 2 segundos em silêncio.',
    wrongs: ['Acelerar a fala para dizer mais palavras por minuto.', 'Preencher o espaço com "ééé...", "tipo assim" ou "né?".', 'Gritar o final de toda frase.'],
    ref: 'Provérbios 17:27',
    exp: 'A pausa dá tempo para o ouvinte processar a verdade e cria peso natural sem precisar elevar o volume.',
    ctx: 'Silêncio controlado transmite segurança e respeito ao auditório.',
  },
  {
    id: 'or-2', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Por que o contato visual natural é tão importante ao ensinar ou pregar?',
    correct: 'Gera conexão humana genuína, transmite sinceridade e permite perceber se a turma está acompanhando.',
    wrongs: ['Serve para intimidar quem está sentado na primeira fila.', 'É obrigatório fixar os olhos em uma única pessoa o tempo todo.', 'Deve ser evitado olhando apenas para o teto.'],
    ref: 'Atos 14:9',
    exp: 'Olhar com naturalidade para diferentes setores da sala transforma um monólogo em diálogo vivo.',
    ctx: 'Se houver timidez inicial, alterne o olhar entre rostos acolhedores em pequenos blocos de 3 a 5 segundos.',
  },
  {
    id: 'or-3', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Qual é a melhor forma de lidar com o nervosismo antes de falar em público?',
    correct: 'Canalizar a adrenalina com respiração profunda, preparação sólida dos dois primeiros minutos e foco em servir os ouvintes.',
    wrongs: ['Acreditar que sentir nervosismo significa falta de fé ou fracasso.', 'Tentar decorar cada vírgula com desespero cinco minutos antes.', 'Evitar preparar o esboço para "falar na hora".'],
    ref: 'Êxodo 4:10–12; 1 Coríntios 2:3',
    exp: 'Até Paulo relata ter chegado aos coríntios "em fraqueza, temor e grande tremor". Preparo e dependência de Deus vencem o travamento.',
    ctx: 'Mudar o foco de "como estou parecendo?" para "como posso abençoar quem ouve?" reduz muito a ansiedade.',
  },
  {
    id: 'or-4', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Intermediário', comp: 'comunicacao',
    prompt: 'Quando um professor ensina uma classe com visitantes que nunca leram a Bíblia, o que deve fazer com siglas e termos como "Rm 8:1" ou "exegese"?',
    correct: 'Explicar de modo simples e acolhedor ("na carta de Paulo aos Romanos, capítulo 8, versículo 1") sem jargões fechados.',
    wrongs: ['Falar mais rápido para parecer erudito.', 'Usar ainda mais palavras em grego sem traduzi-las.', 'Supor que quem não conhece a sigla não deveria estar na sala.'],
    ref: '1 Coríntios 14:9',
    exp: 'Paulo ensina: "Se não pronunciardes palavras inteligíveis, como se entenderá o que se diz?". Clareza edifica.',
    ctx: 'Acessibilidade de linguagem não diminui a profundidade bíblica; multiplica o alcance.',
  },
  {
    id: 'or-5', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Intermediário', comp: 'comunicacao',
    prompt: 'O que caracteriza a "modulação" (variação de entonação e ritmo) na fala?',
    correct: 'Alternar tom, velocidade e intensidade conforme a emoção real do texto (consolo, alerta, alegria, reflexão).',
    wrongs: ['Falar o culto inteiro no mesmo tom monótono e linear.', 'Gravar uma voz teatral artificial diferente da sua.', 'Falar sempre o mais alto possível no microfone.'],
    ref: 'Neemias 8:8',
    exp: 'A voz expressa o significado. Gritar o tempo todo cansa os ouvidos e faz o ponto verdadeiramente importante desaparecer.',
    ctx: 'Grave 60 segundos de leitura no celular para notar seus padrões de velocidade e dicção.',
  },
  {
    id: 'or-6', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Ao ensinar crianças na Escola Bíblica, qual adaptação comunicativa funciona melhor?',
    correct: 'Histórias concretas, frases curtas, perguntas visuais e participação ativa.',
    wrongs: ['Leitura contínua de 40 minutos de texto abstrato.', 'Conceitos filosóficos sem exemplos práticos.', 'Exigir silêncio absoluto sem nenhuma interação.'],
    ref: 'Deuteronômio 6:7',
    exp: 'Jesus falava de sementes, ovelhas, moedas e pão — imagens fáceis de visualizar.',
    ctx: 'Comunicar bem exige considerar a faixa etária e o contexto de cada audiência.',
  },
  {
    id: 'or-7', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Intermediário', comp: 'comunicacao',
    prompt: 'Se um aluno fizer uma pergunta difícil em aula e você não souber a resposta naquele instante, qual é a atitude mais madura?',
    correct: 'Agradecer pela pergunta, admitir honestamente "não sei agora, vou pesquisar com rigor e trago na próxima aula".',
    wrongs: ['Inventar uma resposta improvisada para não perder autoridade.', 'Repreender o aluno por fazer perguntas difíceis.', 'Ignorar a pergunta e mudar de assunto bruscamente.'],
    ref: 'Provérbios 11:2',
    exp: 'A humildade intelectual gera confiança duradoura e modela para a turma o valor do estudo honesto.',
    ctx: 'Com isso você também ensina que aprender é uma caminhada contínua.',
  },
  {
    id: 'or-8', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Intermediário', comp: 'comunicacao',
    prompt: 'O que são "palavras de transição" em uma apresentação estruturada?',
    correct: 'Sinalizações curtas ("em primeiro lugar", "agora observe o contraste", "mas o que isso muda hoje?") que guiam a mente do ouvinte.',
    wrongs: ['Cacoetes verbais repetidos sem sentido.', 'Pular de assunto sem avisar a audiência.', 'Ler novamente o título a cada minuto.'],
    ref: 'Colossenses 4:6',
    exp: 'Transições claras funcionam como placas de sinalização em uma estrada: impedem que o ouvinte se perca.',
    ctx: 'Treine cada transição junto com a passagem de um tópico ao próximo.',
  },
  {
    id: 'or-9', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Avançado', comp: 'comunicacao',
    prompt: 'Por que a coerência entre linguagem corporal (não verbal) e palavras é decisiva?',
    correct: 'Porque quando o corpo contradiz a frase (ex.: falar de alegria com rosto fechado ou de calma andando freneticamente), o ouvinte tende a desconfiar da mensagem.',
    wrongs: ['Porque gestos exagerados substituem o estudo bíblico.', 'Porque o comunicador deve ficar completamente imóvel como estátua.', 'Porque a postura só importa em vídeos gravados.'],
    ref: 'Provérbios 16:23–24',
    exp: 'Postura firme mas relaxada, expressão facial sincera e gestos abertos confirmam visualmente o que a voz anuncia.',
    ctx: 'Evite gestos repetitivos (balançar chaves, mexer sem parar em papéis ou cruzar braços defensivamente).',
  },
  {
    id: 'or-10', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Fácil', comp: 'comunicacao',
    prompt: 'Qual hábito de respiração ajuda a manter a voz firme e projetada sem forçar a garganta?',
    correct: 'Respiração diafragmática (expandindo o abdômen ao inspirar suavemente pelo nariz).',
    wrongs: ['Prender o ar o máximo possível durante toda a frase.', 'Levantar os ombros com respirações curtas e rápidas no peito.', 'Falar enquanto expira sem pausa.'],
    ref: 'Salmo 150:6',
    exp: 'O apoio diafragmático dá fôlego natural, previne rouquidão e acalma o sistema nervoso.',
    ctx: 'Três respirações lentas (4s inspira, 4s segura, 4s solta) antes de subir ao púlpito fazem grande diferença.',
  },
  {
    id: 'or-11', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Intermediário', comp: 'comunicacao',
    prompt: 'Em uma aula participativa de 30 minutos, qual técnica mantém os alunos engajados?',
    correct: 'Alternar blocos curtos de explicação com leitura coletiva e perguntas abertas que estimulem raciocínio.',
    wrongs: ['Falar ininterruptamente os 30 minutos olhando apenas para o caderno.', 'Fazer apenas perguntas de "sim ou não" óbvias.', 'Encerrar sem resumir o ponto principal.'],
    ref: 'Lucas 10:26',
    exp: 'Jesus frequentemente ensinava fazendo perguntas ("o que está escrito na Lei? Como lês?").',
    ctx: 'O cérebro retém muito mais quando descobre a resposta do que quando apenas a recebe pronta.',
  },
  {
    id: 'or-12', cat: 'Oratória e Comunicação', testament: 'GERAL', diff: 'Avançado', comp: 'comunicacao',
    prompt: 'Como melhorar a dicção (clareza na pronúncia) ao ler textos bíblicos em público?',
    correct: 'Articular conscientemente as vogais e o final das consoantes (sem engolir "s", "r" ou finais de verbo), lendo em ritmo levemente mais lento.',
    wrongs: ['Sussurrar rápido para terminar logo a leitura.', 'Mastigar as sílabas para soar informal demais.', 'Afastar-se do microfone nos trechos difíceis.'],
    ref: '1 Timóteo 4:13',
    exp: 'A leitura pública das Escrituras é um ministério próprio. Treine em voz alta antes do culto.',
    ctx: 'Ouvir a si mesmo lendo 1 minuto revela palavras que você costuma cortar.',
  },
];

const GIFTS_CURATED: CuratedQ[] = [
  {
    id: 'gd-1', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Fácil', comp: 'aplicacao',
    prompt: 'Qual é o critério número 1 da Bíblia para discernir se uma palavra ou impulso supostamente espiritual vem realmente do Espírito Santo?',
    correct: 'Alinhamento total com a Palavra de Deus (Escrituras Sagradas) — o Espírito nunca contradiz o que Ele mesmo inspirou.',
    wrongs: ['A intensidade do arrepio ou da emoção sentida na hora.', 'O volume de voz de quem está falando.', 'A popularidade do pregador nas redes sociais.'],
    ref: '1 João 4:1; 1 Tessalonicenses 5:20–21',
    exp: 'João ordena: "Não creiais em todo espírito, mas provai se os espíritos são de Deus." A Bíblia é o filtro objetivo.',
    ctx: 'Emoções humanas podem ser genuínas ou enganosas; a Escritura é firme e confiável.',
  },
  {
    id: 'gd-2', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Fácil', comp: 'aplicacao',
    prompt: 'Como distinguir a voz do Espírito Santo da impulsividade da carne ou de ansiedade emocional?',
    correct: 'O Espírito conduz à santidade, paz lúcida, humildade, amor e obediência; a carne gera pressa desordenada, vaidade, medo opressor ou busca por atenção.',
    wrongs: ['O Espírito sempre gera confusão e pânico imediato.', 'A carne nunca imita linguagem religiosa.', 'Se parece urgente e secreto, certamente vem de Deus.'],
    ref: 'Gálatas 5:16–23; Tiago 3:17',
    exp: 'A sabedoria do alto é primeiro pura, depois pacífica, moderada, tratável e cheia de misericórdia e bons frutos.',
    ctx: 'Discernir também envolve orar, esperar confirmação bíblica e ouvir conselheiros maduros.',
  },
  {
    id: 'gd-3', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Fácil', comp: 'compreensao',
    prompt: 'Segundo 1 Coríntios 14:3, quais são os três propósitos da profecia edificante na Nova Aliança?',
    correct: 'Edificação, exortação e consolação da Igreja.',
    wrongs: ['Enriquecimento, fama pessoal e competição entre igrejas.', 'Adivinhação de datas exatas e controle sobre casamentos.', 'Substituir a leitura dos Evangelhos.'],
    ref: '1 Coríntios 14:3',
    exp: 'Toda manifestação profética saudável fortalece a fé, encoraja a obediência e consola os corações — sob avaliação da igreja (v. 29).',
    ctx: 'Palavras que geram manipulação ou medo paralisante violam 1 Coríntios 14:3.',
  },
  {
    id: 'gd-4', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Intermediário', comp: 'aplicacao',
    prompt: 'Qual é a postura ética e bíblica ao orar por uma pessoa enferma em tratamento médico?',
    correct: 'Orar com fé e compaixão pedindo cura e consolo, mantendo todo acompanhamento médico prescrito.',
    wrongs: ['Mandar a pessoa abandonar os remédios para "provar fé".', 'Culpar o doente dizendo que não foi curado por falta de fé.', 'Garantir cura física imediata em troca de ofertas.'],
    ref: 'Tiago 5:14–16; Colossenses 4:14',
    exp: 'Deus continua curando soberanamente em resposta à oração, e também usa médicos e ciência (Lucas era chamado "médico amado").',
    ctx: 'Fé madura une oração confiante, humildade e responsabilidade com a vida.',
  },
  {
    id: 'gd-5', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Intermediário', comp: 'compreensao',
    prompt: 'Qual é a diferença entre "Dons Ministeriais" (Ef 4:11–13) e "Dons de Serviço" (Rm 12:6–8)?',
    correct: 'Ef 4 destaca funções de equipamento e cuidado da Igreja (apóstolos, profetas, evangelistas, pastores, mestres); Rm 12 destaca práticas de serviço no Corpo (ensino, exortação, generosidade, liderança, misericórdia).',
    wrongs: [
      'Ef 4 é só para o Antigo Testamento; Rm 12 é para anjos.',
      'Os dons de serviço não são espirituais.',
      'Apenas pastores possuem dons espirituais.',
    ],
    ref: 'Efésios 4:11–13; Romanos 12:6–8',
    exp: 'Todo membro do Corpo de Cristo recebeu graça para edificar a comunidade com humildade.',
    ctx: 'Nenhum dom torna alguém espiritualmente superior a outro irmão.',
  },
  {
    id: 'gd-6', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Intermediário', comp: 'aplicacao',
    prompt: 'O que Paulo ordena em 1 Coríntios 14:27–28 sobre o exercício do dom de línguas no culto público?',
    correct: 'Que seja praticado com ordem (dois ou no máximo três, um por vez) e sempre com interpretação; sem intérprete, fale em silêncio consigo e com Deus.',
    wrongs: ['Que todos falem ao mesmo tempo sem controle.', 'Que quem fala em línguas é mais salvo que os outros.', 'Que se proíba qualquer manifestação mesmo quando há ordem.'],
    ref: '1 Coríntios 14:27–28, 40',
    exp: 'Porque Deus não é Deus de confusão, mas de paz — tudo deve ser feito com decência e ordem para edificar a Igreja.',
    ctx: 'O equilíbrio bíblico evita tanto o descaso quanto a desordem.',
  },
  {
    id: 'gd-7', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Avançado', comp: 'interpretacao',
    prompt: 'Por que uma manifestação impressionante sem amor e sem fruto do Espírito é classificada por Paulo como "nada"?',
    correct: 'Porque os dons são ferramentas de serviço; o amor e o fruto do Espírito revelam o caráter de Cristo e dão sentido eterno a toda ação.',
    wrongs: ['Porque Paulo desprezava os dons do Espírito.', 'Porque dons só existem em segredo.', 'Porque o amor substitui a oração.'],
    ref: '1 Coríntios 13:1–3; Gálatas 5:22–23',
    exp: 'Mesmo falar línguas ou profetizar sem amor vira "bronze que soa ou címbalo que retine".',
    ctx: 'O fruto é a raiz; o dom é o serviço.',
  },
  {
    id: 'gd-8', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Intermediário', comp: 'aplicacao',
    prompt: 'Como o Espírito Santo confirma e desenvolve um dom ou vocação na vida de um cristão?',
    correct: 'Por meio da Palavra, da paz interior, do desejo de servir, do fruto visível na comunidade e da confirmação de irmãos maduros ao longo do tempo.',
    wrongs: ['Apenas por um teste rápido online que concede um título.', 'Por autoproclamação sem prestar contas a nenhuma igreja local.', 'Ignorando opiniões de líderes fiéis às Escrituras.'],
    ref: 'Atos 13:1–3; 1 Timóteo 3:1–10',
    exp: 'Em Antioquia, o chamado de Barnabé e Paulo foi confirmado na oração comunitária e no testemunho da igreja.',
    ctx: 'Nenhum questionário substitui a caminhada e o discernimento comunitário.',
  },
  {
    id: 'gd-9', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Avançado', comp: 'compreensao',
    prompt: 'No teste bíblico de 1 João 4:2–3, qual confissão teológica central autentica o Espírito de Deus diante de falsos profetas?',
    correct: 'Confessar fielmente que Jesus Cristo veio em carne (verdadeiro Deus e verdadeiro homem, Salvador único).',
    wrongs: ['Afirmar que qualquer religião leva ao mesmo lugar sem Cristo.', 'Dizer que Jesus foi apenas um anjo ou ilusão.', 'Prometer prosperidade garantida.'],
    ref: '1 João 4:1–3',
    exp: 'O verdadeiro Espírito sempre glorifica a pessoa e a obra de Jesus Cristo (João 16:14).',
    ctx: 'Cristologia saudável é um dos testes mais claros contra enganos espirituais.',
  },
  {
    id: 'gd-10', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Especialista', comp: 'interpretacao',
    prompt: 'O que Paulo quis dizer em 1 Tessalonicenses 5:19–21 ao unir "Não extingais o Espírito" e "Julgai todas as coisas"?',
    correct: 'Evitar os dois extremos: nem sufocar a atuação legítima do Espírito por frieza, nem aceitar tudo sem critério bíblico.',
    wrongs: [
      'Apenas aceitar tudo sem questionar nunca.',
      'Desprezar toda profecia e dom espiritual hoje.',
      'Confiar somente em sonhos pessoais.',
    ],
    ref: '1 Tessalonicenses 5:19–21',
    exp: 'A postura Batista Pentecostal equilibrada abraça a ação do Espírito e a examina cuidadosamente pela Palavra.',
    ctx: 'Fervor espiritual e discernimento bíblico caminham de mãos dadas.',
  },
  {
    id: 'gd-11', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Intermediário', comp: 'aplicacao',
    prompt: 'Qual é o erro mais perigoso no uso do dom de "contribuição" (Rm 12:8)?',
    correct: 'Usar ofertas ou apoio financeiro para barganhar bênçãos ou tentar controlar decisões da igreja.',
    wrongs: ['Doar com alegria e discrição.', 'Apoiar missionários de forma transparente.', 'Planejar o orçamento da família com honestidade.'],
    ref: '2 Coríntios 9:7',
    exp: 'Deus ama quem dá com alegria e simplicidade — jamais como moeda de troca.',
    ctx: 'Generosidade bíblica liberta o coração da ganância.',
  },
  {
    id: 'gd-12', cat: 'Dons e Discernimento', testament: 'NT', diff: 'Intermediário', comp: 'compreensao',
    prompt: 'Sobre o dom de "discernimento de espíritos" (1 Co 12:10), qual afirmação está correta?',
    correct: 'Distingue com sobriedade e humildade o que procede de Deus do que vem de engano ou motivação carnal, sempre em amor e diálogo responsável.',
    wrongs: ['Autoriza acusar qualquer irmão em público sem evidência.', 'Dispensa a leitura diária da Bíblia.', 'É sinônimo de espírito crítico amargo.'],
    ref: '1 Coríntios 12:10; Mateus 18:15',
    exp: 'O discernimento verdadeiro protege a igreja sem criar paranoia ou julgamentos precipitados.',
    ctx: 'Quando houver dúvida real sobre um ensino, converse em particular e examine as Escrituras juntos.',
  },
];

function buildCurated(list: CuratedQ[], prefix: string): QuizQuestion[] {
  return list.map((item, idx) => {
    const { options, correctIndex } = rotateOpts(item.correct, item.wrongs, idx * 7 + 3);
    return {
      id: `${prefix}-${item.id}`,
      category: item.cat,
      testament: item.testament,
      format: item.format ?? 'multiple_choice',
      difficulty: item.diff,
      prompt: item.prompt,
      options,
      correctIndex,
      reference: item.ref,
      explanation: item.exp,
      contextualization: item.ctx,
      competency: item.comp,
    };
  });
}

function normalizeQuizText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function nameAppearsInText(candidateName: string, haystack: string): boolean {
  const haystackNorm = normalizeQuizText(haystack);
  if (!haystackNorm) return false;
  const baseName = candidateName.split('(')[0]?.trim() || candidateName;
  const forms = Array.from(new Set([candidateName, baseName]))
    .map((f) => normalizeQuizText(f))
    .filter((f) => f.length >= 2);
  return forms.some((form) => {
    const regex = new RegExp(`(?<![\\p{L}\\d])${escapeRegExp(form)}(?![\\p{L}\\d])`, 'iu');
    return regex.test(haystackNorm);
  });
}

function buildAtlasQuestions(): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  ATLAS_LOCATIONS.forEach((loc, idx) => {
    const promptForName = `Qual local bíblico na região de "${loc.region}" corresponde a esta descrição: ${loc.description}`;
    const leakageContext = [
      promptForName,
      loc.description,
      loc.region,
      loc.disambiguation ?? '',
      loc.modernHint ?? '',
    ].join(' ');

    const eligiblePeers = ATLAS_LOCATIONS.filter((x) => {
      if (x.id === loc.id) return false;
      if (normalizeQuizText(x.name) === normalizeQuizText(loc.name)) return false;
      // Exclude any candidate mentioned inside the prompt/description/region (e.g. "Antioquia da Síria" for Selêucia)
      if (nameAppearsInText(x.name, leakageContext)) return false;
      // Avoid confusing same-prefix homonyms when possible
      return true;
    });

    const picked: string[] = [];
    const step = Math.max(1, Math.floor(eligiblePeers.length / 7));
    for (let attempt = 0; attempt < eligiblePeers.length && picked.length < 3; attempt++) {
      const candidate = eligiblePeers[(idx * 3 + attempt * step + 5) % eligiblePeers.length];
      if (!candidate) continue;
      if (picked.includes(candidate.name)) continue;
      picked.push(candidate.name);
    }
    if (picked.length < 3) {
      for (const candidate of ATLAS_LOCATIONS) {
        if (picked.length >= 3) break;
        if (candidate.id === loc.id || picked.includes(candidate.name)) continue;
        picked.push(candidate.name);
      }
    }

    const distractors: [string, string, string] = [picked[0], picked[1], picked[2]];

    const firstRef = loc.refs.split(';')[0]?.trim() || loc.name;
    const q1 = rotateOpts(loc.name, distractors, idx * 5 + 1);
    out.push({
      id: `atlas-loc-name-${loc.id}`,
      category: 'Atlas e Geografia',
      testament: loc.testament === 'Ambos' ? 'GERAL' : loc.testament,
      format: 'multiple_choice',
      difficulty: idx % 3 === 0 ? 'Fácil' : idx % 3 === 1 ? 'Intermediário' : 'Avançado',
      prompt: promptForName,
      options: q1.options,
      correctIndex: q1.correctIndex,
      reference: firstRef,
      explanation: `${loc.name} (${loc.region}): ${loc.description}`,
      contextualization: loc.events.slice(0, 2).join(' · ') || loc.description,
      competency: 'retencao',
    });

    const regionPrompt = `Em qual região bíblica está localizada "${loc.name}"?`;
    const regionPeers = Array.from(new Set(ATLAS_LOCATIONS.map((x) => x.region))).filter(
      (r) => r !== loc.region && !nameAppearsInText(r, `${regionPrompt} ${loc.disambiguation ?? ''}`)
    );
    const regionPool = regionPeers.length >= 3
      ? regionPeers
      : Array.from(new Set(ATLAS_LOCATIONS.map((x) => x.region))).filter((r) => r !== loc.region);
    const q2 = rotateOpts(loc.region, [
      regionPool[idx % regionPool.length],
      regionPool[(idx + 2) % regionPool.length],
      regionPool[(idx + 4) % regionPool.length],
    ], idx * 3 + 2);
    out.push({
      id: `atlas-loc-reg-${loc.id}`,
      category: 'Atlas e Geografia',
      testament: loc.testament === 'Ambos' ? 'GERAL' : loc.testament,
      format: 'multiple_choice',
      difficulty: idx % 2 === 0 ? 'Intermediário' : 'Avançado',
      prompt: regionPrompt,
      options: q2.options,
      correctIndex: q2.correctIndex,
      reference: firstRef,
      explanation: `${loc.name} fica na região de ${loc.region}${loc.modernHint ? ` (${loc.modernHint})` : ''}.`,
      contextualization: loc.events[0] ?? loc.description,
      competency: 'compreensao',
    });
  });

  ATLAS_ROUTES.forEach((route, idx) => {
    const startLoc = ATLAS_LOCATIONS.find((l) => l.id === route.stops[0]);
    const endLoc = ATLAS_LOCATIONS.find((l) => l.id === route.stops[route.stops.length - 1]);
    if (!startLoc || !endLoc) return;
    const wrongRoutes = ATLAS_ROUTES.filter((r) => r.id !== route.id).slice(0, 3).map((r) => r.name);
    const q = rotateOpts(route.name, [
      wrongRoutes[0] ?? 'Rota de Jonas',
      wrongRoutes[1] ?? 'Exílio na Assíria',
      wrongRoutes[2] ?? 'Retorno de Neemias',
    ], idx * 9 + 4);
    out.push({
      id: `atlas-route-${route.id}`,
      category: 'Atlas e Geografia',
      testament: route.testament === 'Ambos' ? 'GERAL' : route.testament,
      format: 'order',
      difficulty: 'Intermediário',
      prompt: `Qual rota bíblica parte de ${startLoc.name} e termina em ${endLoc.name}? (${route.summary})`,
      options: q.options,
      correctIndex: q.correctIndex,
      reference: startLoc.refs.split(';')[0]?.trim() || startLoc.name,
      explanation: `${route.name} (${route.period}): ${route.summary}`,
      contextualization: `Passa por ${route.stops.length} pontos principais · Distância aprox. ${route.distanceApprox}.`,
      competency: 'compreensao',
    });
  });

  return out;
}

function buildDeepCharacterQuestions(): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  BIBLICAL_CHARACTERS.forEach((c, idx) => {
    const peers = BIBLICAL_CHARACTERS.filter((x) => x.id !== c.id);
    const firstRef = c.keyRefs.split(';')[0]?.trim() || c.name;
    const wrongs: [string, string, string] = [
      peers[(idx * 5 + 3) % peers.length].name,
      peers[(idx * 5 + 13) % peers.length].name,
      peers[(idx * 5 + 23) % peers.length].name,
    ];
    if (c.genealogy && c.genealogy.trim().length > 6) {
      const q = rotateOpts(c.name, wrongs, idx + 4);
      out.push({
        id: `char-deep-gen-${c.id}`,
        category: 'Personagens',
        testament: c.testament,
        format: 'who_am_i',
        difficulty: 'Avançado',
        prompt: `Quem sou eu? Linhagem/genealogia: ${c.genealogy}. Conhecido como "${c.epithet}".`,
        options: q.options,
        correctIndex: q.correctIndex,
        reference: firstRef,
        explanation: `${c.name} — ${c.summary}`,
        contextualization: c.mainLesson,
        competency: 'retencao',
      });
    }
    if (c.intentions && c.intentions.trim().length > 6) {
      const wrongLessons = [
        peers[(idx + 7) % peers.length].intentions || peers[(idx + 7) % peers.length].mainLesson,
        peers[(idx + 15) % peers.length].intentions || peers[(idx + 15) % peers.length].mainLesson,
        peers[(idx + 27) % peers.length].intentions || peers[(idx + 27) % peers.length].mainLesson,
      ] as [string, string, string];
      const q = rotateOpts(c.intentions, wrongLessons, idx * 3 + 1);
      if (new Set(q.options).size === 4) {
        out.push({
          id: `char-deep-int-${c.id}`,
          category: 'Personagens',
          testament: c.testament,
          format: 'interpret',
          difficulty: 'Intermediário',
          prompt: `Qual motivação ou intenção marcou a jornada de ${c.name} (${c.epithet})?`,
          options: q.options,
          correctIndex: q.correctIndex,
          reference: firstRef,
          explanation: `${c.name}: ${c.intentions}`,
          contextualization: c.mainLesson,
          competency: 'interpretacao',
        });
      }
    }
    if (c.places && c.places.length > 0) {
      const pNames = c.places.slice(0, 2).map((p) => p.name).join(' e ');
      const otherPlaces =
        BIBLICAL_CHARACTERS[(idx + 9) % BIBLICAL_CHARACTERS.length].places
          ?.slice(0, 2)
          .map((p) => p.name)
          .join(' e ') ?? 'Ur e Nínive';
      const q = rotateOpts(pNames, [
        otherPlaces !== pNames ? otherPlaces : 'Társis e Malta',
        'Atenas e Roma (império tardio)',
        'Babilônia e Susã (exílio persa)',
      ], idx * 2 + 5);
      if (new Set(q.options).size === 4) {
        out.push({
          id: `char-deep-loc-${c.id}`,
          category: 'Atlas e Geografia',
          testament: c.testament,
          format: 'multiple_choice',
          difficulty: 'Avançado',
          prompt: `Por quais locais bíblicos ${c.name} passou em sua trajetória?`,
          options: q.options,
          correctIndex: q.correctIndex,
          reference: firstRef,
          explanation: `${c.name} esteve ligado a ${c.places.map((p) => p.name).join(', ')}.`,
          contextualization: c.places[0].note ?? c.summary,
          competency: 'retencao',
        });
      }
    }
  });
  return out;
}

function buildBooksDeepQuestions(): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  BOOKS_INFO.forEach((b, idx) => {
    const peers = BOOKS_INFO.filter((x) => x.id !== b.id && x.testament === b.testament);
    const distractors: [string, string, string] = [
      peers[(idx * 3 + 2) % peers.length].mainTheme,
      peers[(idx * 3 + 6) % peers.length].mainTheme,
      peers[(idx * 3 + 11) % peers.length].mainTheme,
    ];
    if (new Set([b.mainTheme, ...distractors]).size === 4) {
      const q = rotateOpts(b.mainTheme, distractors, idx + 2);
      out.push({
        id: `book-deep-theme-${b.id}`,
        category: 'Livros da Bíblia',
        testament: b.testament,
        format: 'multiple_choice',
        difficulty: b.testament === 'NT' ? 'Fácil' : 'Intermediário',
        prompt: `Qual é o tema central do livro de ${b.name} (${b.chaptersCount} cap.)?`,
        options: q.options,
        correctIndex: q.correctIndex,
        reference: b.keyVerse,
        explanation: `${b.name} (${b.group}, escrito por ${b.author}): ${b.mainTheme}`,
        contextualization: `Público original: ${b.audience} · Data aprox.: ${b.dateWritten}.`,
        competency: 'compreensao',
      });
    }
    const audDistractors: [string, string, string] = [
      peers[(idx + 4) % peers.length].audience,
      peers[(idx + 9) % peers.length].audience,
      peers[(idx + 14) % peers.length].audience,
    ];
    if (new Set([b.audience, ...audDistractors]).size === 4) {
      const q = rotateOpts(b.audience, audDistractors, idx * 5 + 3);
      out.push({
        id: `book-deep-aud-${b.id}`,
        category: 'Livros da Bíblia',
        testament: b.testament,
        format: 'identify_book',
        difficulty: 'Avançado',
        prompt: `Para quem foi originalmente endereçado o livro de ${b.name}?`,
        options: q.options,
        correctIndex: q.correctIndex,
        reference: b.keyVerse,
        explanation: `${b.name} foi escrito para: ${b.audience}.`,
        contextualization: `Local provável: ${b.placeWritten}.`,
        competency: 'retencao',
      });
    }
  });
  return out;
}

export function getMinistryAndAtlasQuizQuestions(): QuizQuestion[] {
  return [
    ...buildCurated(PREACHING_CURATED, 'min-pr'),
    ...buildCurated(ORATORY_CURATED, 'min-or'),
    ...buildCurated(GIFTS_CURATED, 'min-gd'),
    ...buildAtlasQuestions(),
    ...buildDeepCharacterQuestions(),
    ...buildBooksDeepQuestions(),
  ];
}

export function getDomainQuestions(domain: QuizDomain): QuizQuestion[] {
  const all = getMinistryAndAtlasQuizQuestions();
  if (domain === 'pregacao') return all.filter((q) => q.category === 'Pregação e Homilética');
  if (domain === 'oratoria') return all.filter((q) => q.category === 'Oratória e Comunicação');
  if (domain === 'dons') return all.filter((q) => q.category === 'Dons e Discernimento');
  return all.filter((q) => q.category === 'Atlas e Geografia');
}
