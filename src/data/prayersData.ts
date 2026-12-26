import { EXPANDED_PRAYERS } from './prayersExpanded';

export type PrayerTheme =
  | 'Gratidão'
  | 'Sabedoria'
  | 'Família'
  | 'Paz e Ansiedade'
  | 'Cura e Consolo'
  | 'Perdão e Santidade'
  | 'Missões e Igreja'
  | 'Salmos em Oração'
  | 'Manhã e Noite';

export const PRAYER_THEMES: PrayerTheme[] = [
  'Gratidão',
  'Sabedoria',
  'Família',
  'Paz e Ansiedade',
  'Cura e Consolo',
  'Perdão e Santidade',
  'Missões e Igreja',
  'Salmos em Oração',
  'Manhã e Noite',
];

export interface PrayerEntry {
  id: string;
  title: string;
  theme: PrayerTheme;
  reference: string;
  versePrompt: string;
  prayerText: string;
  practicalStep: string;
  xpReward: number;
}

export const PRAYERS_LIBRARY: PrayerEntry[] = [
  // Gratidão
  {
    id: 'pray-grat-1',
    title: 'Gratidão pela salvação e nova vida',
    theme: 'Gratidão',
    reference: 'Efésios 2:8–9',
    versePrompt: 'Pela graça sois salvos, mediante a fé; e isto não vem de vós, é dom de Deus.',
    prayerText:
      'Pai eterno, agradeço-Te porque a minha salvação não depende dos meus méritos, mas da Tua graça derramada na cruz por Cristo. Obrigado por me perdoares, me adotares como filho e renovares o meu propósito a cada manhã. Que a gratidão guie minhas palavras e atitudes hoje. Em nome de Jesus, amém.',
    practicalStep: 'Agradeça verbalmente a Deus por três bênçãos específicas antes de checar o celular.',
    xpReward: 10,
  },
  {
    id: 'pray-grat-2',
    title: 'Coração grato em todas as circunstâncias',
    theme: 'Gratidão',
    reference: '1 Tessalonicenses 5:18',
    versePrompt: 'Em tudo dai graças, porque esta é a vontade de Deus em Cristo Jesus para convosco.',
    prayerText:
      'Senhor Deus, ensina-me a reconhecer a Tua bondade tanto nos dias fáceis quanto nas estações difíceis. Não permitas que a murmuração roube a alegria da Tua presença no meu lar e no meu trabalho. Recebe o meu louvor sincero por tudo o que tens sustentado em minha vida. Em nome de Jesus, amém.',
    practicalStep: 'Envie hoje uma mensagem agradecendo a alguém que tem sido apoio na sua caminhada.',
    xpReward: 10,
  },
  {
    id: 'pray-grat-3',
    title: 'Provisão diária e contentamento',
    theme: 'Gratidão',
    reference: 'Mateus 6:11',
    versePrompt: 'O pão nosso de cada dia nos dá hoje.',
    prayerText:
      'Pai amado, obrigado pelo alimento na mesa, pela saúde e pela força para trabalhar e servir. Livra o meu coração da ingratidão e da comparação constante com o que não tenho. Ajuda-me a usar com generosidade tudo aquilo que colocas em minhas mãos. Em nome de Jesus, amém.',
    practicalStep: 'Separe um gesto concreto de partilha ou generosidade para abençoar alguém nesta semana.',
    xpReward: 10,
  },

  // Sabedoria
  {
    id: 'pray-sab-1',
    title: 'Pedido de sabedoria para decisões difíceis',
    theme: 'Sabedoria',
    reference: 'Tiago 1:5',
    versePrompt: 'Se alguém tem falta de sabedoria, peça-a a Deus, que a todos dá livremente.',
    prayerText:
      'Senhor, reconheço que o meu entendimento é limitado diante das escolhas que preciso tomar hoje. Peço que o Teu Espírito Santo ilumine a minha mente, traga discernimento sobre caminhos ocultos e alinhe os meus desejos à Tua Palavra. Não me deixes agir por impulso nem por vaidade. Em nome de Jesus, amém.',
    practicalStep: 'Antes de responder algo importante hoje, pause por um minuto e ore em silêncio.',
    xpReward: 10,
  },
  {
    id: 'pray-sab-2',
    title: 'Discernimento ao ouvir a Palavra',
    theme: 'Sabedoria',
    reference: 'Salmos 119:18',
    versePrompt: 'Desvenda os meus olhos, para que veja as maravilhas da tua lei.',
    prayerText:
      'Pai, quando eu abrir a Bíblia, não permitas que seja uma leitura apressada ou mecânica. Abre os olhos do meu coração para compreender o sentido original do texto, perceber a pessoa de Jesus em toda a Escritura e praticar com sinceridade o que aprendo. Em nome de Jesus, amém.',
    practicalStep: 'Anote uma frase ou verdade bíblica que tocou seu coração hoje no Diário.',
    xpReward: 10,
  },
  {
    id: 'pray-sab-3',
    title: 'Sabedoria nas palavras e no falar',
    theme: 'Sabedoria',
    reference: 'Colossenses 4:6',
    versePrompt: 'A vossa palavra seja sempre agradável, temperada com sal.',
    prayerText:
      'Senhor, põe uma guarda nos meus lábios e dá-me sensibilidade para saber quando falar e quando calar. Que a minha boca nunca seja usada para ferir, espalhar boatos ou humilhar quem errou, mas para consolar, ensinar com mansidão e apontar para Cristo. Em nome de Jesus, amém.',
    practicalStep: 'Pratique ouvir sem interromper na próxima conversa relevante do seu dia.',
    xpReward: 10,
  },

  // Família
  {
    id: 'pray-fam-1',
    title: 'Proteção e unidade no lar',
    theme: 'Família',
    reference: 'Josué 24:15',
    versePrompt: 'Eu e a minha casa serviremos ao Senhor.',
    prayerText:
      'Pai celestial, consagro a minha família e o meu lar diante do Teu altar. Derrama paz sobre os relacionamentos, cura feridas antigas entre pais, filhos e cônjuges, e livra nossa casa de contendas, frieza e desânimo. Que Cristo seja o centro visível em nossa rotina diária. Em nome de Jesus, amém.',
    practicalStep: 'Ore especificamente em voz alta pelo nome de cada pessoa da sua casa.',
    xpReward: 10,
  },
  {
    id: 'pray-fam-2',
    title: 'Paciência e amor nas relações familiares',
    theme: 'Família',
    reference: '1 Coríntios 13:4–7',
    versePrompt: 'O amor é paciente, é benigno; tudo sofre, tudo crê, tudo espera, tudo suporta.',
    prayerText:
      'Senhor Jesus, Tu sabes que muitas vezes é dentro de casa que a nossa paciência é mais provada. Reveste-me do fruto do Espírito para amar com gestos concretos, perdoar rapidamente pequenas falhas e servir aos que caminham comigo sem cobrança egoísta. Em nome de Jesus, amém.',
    practicalStep: 'Faça hoje um gesto de cuidado silencioso por alguém da sua família.',
    xpReward: 10,
  },
  {
    id: 'pray-fam-3',
    title: 'Pelos filhos e pela próxima geração',
    theme: 'Família',
    reference: 'Provérbios 22:6',
    versePrompt: 'Instrui o menino no caminho em que deve andar.',
    prayerText:
      'Deus fiel, coloco diante de Ti as crianças, adolescentes e jovens da minha família e da minha igreja. Guarda suas mentes das influências destrutivas, desperta neles temor alegre ao Teu nome e dá aos adultos testemunho coerente para inspirar sua fé. Em nome de Jesus, amém.',
    practicalStep: 'Compartilhe um versículo ou testemunho simples com alguém mais jovem nesta semana.',
    xpReward: 10,
  },

  // Paz e Ansiedade
  {
    id: 'pray-paz-1',
    title: 'Entregando a ansiedade aos pés de Cristo',
    theme: 'Paz e Ansiedade',
    reference: 'Filipenses 4:6–7',
    versePrompt: 'Não andeis ansiosos por coisa alguma; em tudo, pela oração e súplica, sejam conhecidas as vossas petições.',
    prayerText:
      'Pai querido, entrego agora o peso dos pensamentos acelerados e o medo do amanhã que tentam sufocar meu coração. Troco a minha inquietação pela paz que excede todo o entendimento. Guarda a minha mente e as minhas emoções firmes em Cristo Jesus, meu refúgio seguro. Em nome de Jesus, amém.',
    practicalStep: 'Liste o que preocupa você em uma folha e entregue cada item em oração pausada.',
    xpReward: 10,
  },
  {
    id: 'pray-paz-2',
    title: 'Descanso na providência do Bom Pastor',
    theme: 'Paz e Ansiedade',
    reference: '1 Pedro 5:7',
    versePrompt: 'Lançando sobre ele toda a vossa ansiedade, porque ele tem cuidado de vós.',
    prayerText:
      'Senhor, confesso que muitas vezes quero controlar o futuro que pertence somente a Ti. Acalma a minha alma como a criança segura nos braços do Pai. Lembra-me a cada hora que Tu cuidas dos detalhes que não consigo enxergar e jamais me abandonas. Em nome de Jesus, amém.',
    practicalStep: 'Leia o Salmo 23 devagar antes de dormir, respirando com serenidade.',
    xpReward: 10,
  },
  {
    id: 'pray-paz-3',
    title: 'Coragem diante de notícias difíceis',
    theme: 'Paz e Ansiedade',
    reference: 'João 16:33',
    versePrompt: 'No mundo tereis aflições, mas tende bom ânimo; eu venci o mundo.',
    prayerText:
      'Jesus, meu Salvador, quando o cenário ao meu redor parece instável, firma os meus olhos na Tua vitória definitiva. Dá-me serenidade para dar um passo de cada vez sem entrar em pânico, sabendo que nenhuma tempestade é maior que a Tua voz. Em nome de Jesus, amém.',
    practicalStep: 'Substitua hoje 15 minutos de excesso de notícias por leitura bíblica e oração.',
    xpReward: 10,
  },

  // Cura e Consolo
  {
    id: 'pray-cura-1',
    title: 'Clamor por restauração física e emocional',
    theme: 'Cura e Consolo',
    reference: 'Salmos 147:3',
    versePrompt: 'Sara os quebrantados de coração e liga-lhes as feridas.',
    prayerText:
      'Pai compassivo, aproxima-Te daqueles que enfrentam dores no corpo, enfermidades prolongadas ou cansaço profundo na alma. Estende a Tua mão de misericórdia para fortalecer, consolar e restaurar segundo a Tua boa vontade. Dá sabedoria aos médicos e esperança viva a quem sofre. Em nome de Jesus, amém.',
    practicalStep: 'Envie uma palavra de consolo ou faça uma ligação para alguém que está doente ou enlutado.',
    xpReward: 10,
  },
  {
    id: 'pray-cura-2',
    title: 'Consolo no luto e nas perdas',
    theme: 'Cura e Consolo',
    reference: '2 Coríntios 1:3–4',
    versePrompt: 'O Deus de toda consolação nos consola em toda a nossa tribulação.',
    prayerText:
      'Deus de toda consolação, Tu conheces cada lágrima silenciosa que ninguém mais vê. Abraça o coração ferido, enxuga o pranto e renova a certeza da ressurreição e da vida eterna em Cristo. Que nunca falte fé nos dias de vale escuro. Em nome de Jesus, amém.',
    practicalStep: 'Ore hoje por uma família próxima que atravessa luto ou perda recente.',
    xpReward: 10,
  },

  // Perdão e Santidade
  {
    id: 'pray-perd-1',
    title: 'Confissão sincera e coração limpo',
    theme: 'Perdão e Santidade',
    reference: '1 João 1:9',
    versePrompt: 'Se confessarmos os nossos pecados, ele é fiel e justo para nos perdoar.',
    prayerText:
      'Senhor santo e misericordioso, não quero esconder nenhuma área da minha vida diante de Ti. Confesso os pecados em pensamentos, omissões e palavras que entristeceram o Teu Espírito. Lava-me no sangue de Jesus, restaura a alegria da salvação e sustenta os meus passos em santidade. Em nome de Jesus, amém.',
    practicalStep: 'Peça perdão hoje caso tenha ofendido ou tratado alguém com impaciência.',
    xpReward: 10,
  },
  {
    id: 'pray-perd-2',
    title: 'Graça para perdoar quem nos feriu',
    theme: 'Perdão e Santidade',
    reference: 'Efésios 4:32',
    versePrompt: 'Perdoando-vos uns aos outros, como também Deus vos perdoou em Cristo.',
    prayerText:
      'Pai, sozinho eu não tenho forças para soltar a mágoa quando sou ferido injustamente. Mas diante da grandeza da dívida que me perdoaste na cruz, escolho liberar perdão hoje. Arranca toda raiz de amargura do meu coração e cura a minha memória pela Tua graça. Em nome de Jesus, amém.',
    practicalStep: 'Entregue em oração o nome de alguém que precisa do seu perdão sincero.',
    xpReward: 10,
  },
  {
    id: 'pray-perd-3',
    title: 'Vigilância contra a tentação',
    theme: 'Perdão e Santidade',
    reference: '1 Coríntios 10:13',
    versePrompt: 'Fiel é Deus, que não vos deixará tentar acima do que podeis.',
    prayerText:
      'Senhor Jesus, fortalece o meu domínio próprio nas horas de fraqueza e solidão. Dá-me olhos atentos para reconhecer o escape que preparas e coragem para fugir de hábitos que enfraquecem minha comunhão contigo. Quero agradar-Te mesmo quando ninguém está olhando. Em nome de Jesus, amém.',
    practicalStep: 'Defina um limite prático hoje para um gatilho de distração ou tentação conhecido.',
    xpReward: 10,
  },

  // Missões e Igreja
  {
    id: 'pray-mis-1',
    title: 'Pela igreja local, pastores e obreiros',
    theme: 'Missões e Igreja',
    reference: 'Efésios 4:11–13',
    versePrompt: 'Aperfeiçoamento dos santos, para a obra do ministério, para edificação do corpo de Cristo.',
    prayerText:
      'Senhor da Igreja, derrama unidade, humildade e fogo do Espírito Santo sobre a minha congregação local. Protege e fortalece os pastores, professores, evangelistas, diáconos e voluntários que servem com dedicação. Que sejamos uma comunidade acolhedora, fiel às Escrituras e ativa no amor. Em nome de Jesus, amém.',
    practicalStep: 'Ore pelos líderes da sua igreja local e envie uma palavra de encorajamento a um deles.',
    xpReward: 10,
  },
  {
    id: 'pray-mis-2',
    title: 'Pela evangelização e missionários no mundo',
    theme: 'Missões e Igreja',
    reference: 'Mateus 28:19–20',
    versePrompt: 'Ide, portanto, fazei discípulos de todas as nações.',
    prayerText:
      'Deus de toda a terra, envia trabalhadores para a Tua seara e abre portas para o Evangelho onde o nome de Cristo ainda é pouco conhecido. Sustenta os missionários no campo com saúde, provisão e ousadia. Usa também a minha própria vida como testemunha viva no lugar onde estudo ou trabalho. Em nome de Jesus, amém.',
    practicalStep: 'Ore por alguém próximo que ainda não conhece Jesus e busque servi-lo com amor hoje.',
    xpReward: 10,
  },

  // Salmos em Oração
  {
    id: 'pray-sal-1',
    title: 'Oração do Salmo 23 — O Senhor é meu Pastor',
    theme: 'Salmos em Oração',
    reference: 'Salmos 23:1–6',
    versePrompt: 'O Senhor é o meu pastor; nada me faltará.',
    prayerText:
      'Bom Pastor, guia os meus passos por veredas de justiça por amor do Teu nome. Mesmo quando atravessar momentos sombrios e incertos, não temerei mal algum porque a Tua vara e o Teu cajado me consolam. A Tua bondade e misericórdia me seguirão todos os dias da minha vida. Em nome de Jesus, amém.',
    practicalStep: 'Medite no Salmo 23 versículo por versículo na aba Bíblia.',
    xpReward: 10,
  },
  {
    id: 'pray-sal-2',
    title: 'Oração do Salmo 91 — Abrigo do Altíssimo',
    theme: 'Salmos em Oração',
    reference: 'Salmos 91:1–2',
    versePrompt: 'Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará.',
    prayerText:
      'Altíssimo Deus, Tu és o meu refúgio e a minha fortaleza, o meu Deus em quem confio. Cobre a minha entrada e a minha saída com a Tua fidelidade como escudo e broquel. Que o meu coração encontre descanso seguro debaixo das Tuas asas hoje e sempre. Em nome de Jesus, amém.',
    practicalStep: 'Leia o Salmo 91 em voz tranquila ao iniciar suas atividades.',
    xpReward: 10,
  },
  {
    id: 'pray-sal-3',
    title: 'Oração do Salmo 51 — Cria em mim um coração puro',
    theme: 'Salmos em Oração',
    reference: 'Salmos 51:10–12',
    versePrompt: 'Cria em mim, ó Deus, um coração puro e renova dentro de mim um espírito inabalável.',
    prayerText:
      'Senhor, cria em mim um coração puro e renova dentro de mim um espírito firme e disposto. Não me retires da Tua presença nem retires de mim o Teu Santo Espírito. Restitui-me a alegria da Tua salvação para que eu testemunhe aos outros do Teu perdão transformador. Em nome de Jesus, amém.',
    practicalStep: 'Pratique 3 minutos de exame silencioso diante de Deus e agradeça pela graça.',
    xpReward: 10,
  },

  // Manhã e Noite
  {
    id: 'pray-mn-1',
    title: 'Consagração ao acordar',
    theme: 'Manhã e Noite',
    reference: 'Salmos 143:8',
    versePrompt: 'Faze-me ouvir a tua benignidade pela manhã, pois em ti confio.',
    prayerText:
      'Bom dia, Senhor! Antes que as demandas do dia preencham minha agenda, entrego a Ti o meu tempo, minha força e minhas conversas. Mostra-me o caminho em que devo andar e ajuda-me a refletir a paciência e a verdade de Jesus em cada tarefa que realizar hoje. Em nome de Jesus, amém.',
    practicalStep: 'Faça esta breve oração antes de abrir mensagens ou redes sociais pela manhã.',
    xpReward: 10,
  },
  {
    id: 'pray-mn-2',
    title: 'Entrega e descanso ao encerrar o dia',
    theme: 'Manhã e Noite',
    reference: 'Salmos 4:8',
    versePrompt: 'Em paz me deito e logo pego no sono, porque só tu, Senhor, me fazes repousar seguro.',
    prayerText:
      'Pai amado, obrigado por me sustentares até o fim deste dia. Entrego nas Tuas mãos o que consegui fazer e também aquilo que não saiu como eu esperava. Perdoa minhas falhas de hoje, renova as minhas forças durante o sono e guarda a minha casa em paz. Em nome de Jesus, amém.',
    practicalStep: 'Agradeça por um momento específico deste dia antes de desligar as luzes.',
    xpReward: 10,
  },
  // --- Novas Orações (31 a 65) ---
  {
    id: 'pray-extra-1',
    title: 'Renovação do primeiro amor',
    theme: 'Gratidão',
    reference: 'Apocalipse 2:4–5',
    versePrompt: 'Tens contra ti que deixaste o teu primeiro amor. Lembra-te, pois, de onde caíste...',
    prayerText:
      'Senhor Jesus, aviva o meu coração para que a comunhão contigo nunca se torne apenas uma rotina fria. Resgata a alegria sincera do dia em que Te conheci e renova o meu zelo pela Tua Palavra. Em nome de Jesus, amém.',
    practicalStep: 'Reserve 10 minutos hoje para louvar a Deus em gratidão sem pedir nada material.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-2',
    title: 'Sabedoria financeira e mordomia',
    theme: 'Sabedoria',
    reference: 'Provérbios 3:9–10',
    versePrompt: 'Honra ao Senhor com os teus bens e com as primícias de toda a tua renda.',
    prayerText:
      'Pai, reconheço que tudo o que possuo vem das Tuas mãos. Dá-me sabedoria para administrar finanças com generosidade, honestidade e prudência, sem cair na armadilha da ganância ou do desperdício. Em nome de Jesus, amém.',
    practicalStep: 'Pratique um ato de generosidade financeira ou partilha hoje.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-3',
    title: 'Proteção contra fofocas e contendas',
    theme: 'Família',
    reference: 'Provérbios 16:28',
    versePrompt: 'O homem perverso espalha contenda, e o difamador separa os maiores amigos.',
    prayerText:
      'Senhor, livra-me de participar de conversas que difamam o próximo ou semeiam divisão na família e na igreja. Que os meus lábios sejam instrumento de paz e edificação. Em nome de Jesus, amém.',
    practicalStep: 'Recuse-se a comentar defeitos alheios em uma conversa hoje.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-4',
    title: 'Calmando o coração em dias turbulentos',
    theme: 'Paz e Ansiedade',
    reference: 'Salmos 62:1',
    versePrompt: 'Somente em Deus a minha alma espera; dele vem a minha salvação.',
    prayerText:
      'Deus de paz, quando as pressões ao meu redor tentam me desestabilizar, faze-me aquietar e repousar na certeza de que Tu controlas todas as coisas. Em nome de Jesus, amém.',
    practicalStep: 'Respire fundo e repita o Salmo 62:1 três vezes em silêncio.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-5',
    title: 'Cura da amargura e do ressentimento',
    theme: 'Cura e Consolo',
    reference: 'Hebreus 12:15',
    versePrompt: 'Atentando diligentemente para que ninguém seja fautor da graça de Deus, nem que alguma raiz de amargura...',
    prayerText:
      'Pai, arranca do meu íntimo qualquer raiz de rancor ou ferida mal resolvida. Cura a minha memória e enche o meu coração com o Teu amor perdoador. Em nome de Jesus, amém.',
    practicalStep: 'Ore por alguém com quem você teve atrito no passado.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-6',
    title: 'Integridade no ambiente de trabalho',
    theme: 'Perdão e Santidade',
    reference: 'Colossenses 3:23',
    versePrompt: 'Tudo quanto fizerdes, fazei-o de todo o coração, como ao Senhor e não aos homens.',
    prayerText:
      'Senhor, ajuda-me a trabalhar com excelência, honestidade e dedicação, refletindo o caráter de Cristo em cada tarefa profissional. Em nome de Jesus, amém.',
    practicalStep: 'Faça suas tarefas de hoje com o máximo capricho e dedicação.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-7',
    title: 'Audácia na proclamação do Evangelho',
    theme: 'Missões e Igreja',
    reference: 'Atos 4:29',
    versePrompt: 'E agora, Senhor, olha para as suas ameaças e concede aos teus servos que fale a tua palavra com toda a ousadia.',
    prayerText:
      'Espírito Santo, dá-me coragem para compartilhar a esperança que há em Cristo com amigos e familiares que ainda não O conhecem. Em nome de Jesus, amém.',
    practicalStep: 'Escreva o nome de uma pessoa para quem você deseja testemunhar e ore por ela.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-8',
    title: 'Oração do Salmo 84 — Desejo pela casa de Deus',
    theme: 'Salmos em Oração',
    reference: 'Salmos 84:1–2',
    versePrompt: 'Quão amáveis são os teus tabernáculos, Senhor dos Exércitos!',
    prayerText:
      'Senhor dos Exércitos, a minha alma suspira e desfalece pelos átrios do Senhor. Quão bom é estar na Tua presença reunido com os irmãos para adorar o Teu nome. Em nome de Jesus, amém.',
    practicalStep: 'Programe-se para participar ativamente da comunhão da sua igreja esta semana.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-9',
    title: 'Proteção durante viagens e deslocamentos',
    theme: 'Manhã e Noite',
    reference: 'Salmos 121:8',
    versePrompt: 'O Senhor guardará a tua saída e a tua entrada, desde agora e para sempre.',
    prayerText:
      'Pai, coloco minhas viagens e deslocamentos diários sob a Tua guarda protetora. Livra-nos de acidentes e guia nossos caminhos em segurança. Em nome de Jesus, amém.',
    practicalStep: 'Faça uma oração de proteção antes de ligar o veículo ou sair de casa.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-10',
    title: 'Gratidão pelos livramentos invisíveis',
    theme: 'Gratidão',
    reference: 'Salmos 34:7',
    versePrompt: 'O anjo do Senhor acampa-se ao redor dos que o temem e os livra.',
    prayerText:
      'Senhor, obrigado por tantos perigos e armadilhas dos quais Tu me livraste, mesmo quando eu nem percebia. A minha vida está segura em Tuas mãos. Em nome de Jesus, amém.',
    practicalStep: 'Reconheça um livramento recente e agradeça a Deus em voz alta.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-11',
    title: 'Sabedoria para educar os pensamentos',
    theme: 'Sabedoria',
    reference: '2 Coríntios 10:5',
    versePrompt: 'Levando cativo todo pensamento à obediência de Cristo.',
    prayerText:
      'Pai, ajuda-me a filtrar a mente contra ansiedades, dúvidas e tentações. Dá-me domínio próprio para reter apenas o que é puro e verdadeiro em Cristo. Em nome de Jesus, amém.',
    practicalStep: 'Identifique um pensamento negativo hoje e substitua-o por uma promessa bíblica.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-12',
    title: 'Harmonia e diálogo no casamento',
    theme: 'Família',
    reference: 'Efésios 5:33',
    versePrompt: 'Cada um de vós ame o seu próprio esposa como a si mesmo, e a esposa respeiTE o marido.',
    prayerText:
      'Senhor, fortalece os lares com respeito mútuo, diálogo franco, perdão rápido e amor sacrificial baseado no Teu exemplo. Em nome de Jesus, amém.',
    practicalStep: 'Demonstre apreço especial pelo cônjuge hoje com palavras afirmativas.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-13',
    title: 'Paz contra o medo do futuro',
    theme: 'Paz e Ansiedade',
    reference: 'Salmos 31:15',
    versePrompt: 'Os meus dias estão nas tuas mãos; livra-me das mãos dos meus inimigos e dos meus perseguidores.',
    prayerText:
      'Senhor, o meu amanhã não me assusta porque sei que ele está inteiramente guardado sob o Teu cuidado soberano. Em nome de Jesus, amém.',
    practicalStep: 'Entregue sua maior incerteza profissional ou pessoal a Deus agora.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-14',
    title: 'Consolo para quem chora em segredo',
    theme: 'Cura e Consolo',
    reference: 'Salmos 56:8',
    versePrompt: 'Tu contas as minhas venturas; põe as minhas lágrimas no teu odre; não estão elas no teu livro?',
    prayerText:
      'Pai, Tu recolhes cada lágrima derramada na solidão. Consola os corações quebrantados e traz renovo à alma aflita. Em nome de Jesus, amém.',
    practicalStep: 'Lembre de alguém que chora em silêncio e ore especificamente por essa pessoa.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-15',
    title: 'Renovação da pureza e santidade',
    theme: 'Perdão e Santidade',
    reference: 'Salmos 119:9',
    versePrompt: 'Com que purificará o jovem o seu caminho? Observando-o conforme a tua palavra.',
    prayerText:
      'Senhor, limpa o meu coração de impurezas e protege os meus olhos e desejos contra as corrupções do mundo. Em nome de Jesus, amém.',
    practicalStep: 'Evite conteúdos ou ambientes que estimulem pensamentos impuros hoje.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-16',
    title: 'Unidade entre irmãos na fé',
    theme: 'Missões e Igreja',
    reference: 'Salmos 133:1',
    versePrompt: 'Oh! Quão bom e quão suave é que os irmãos vivam em união!',
    prayerText:
      'Senhor, derrama um espírito de paz, cooperação e amor genuíno entre os membros da nossa comunidade cristã. Em nome de Jesus, amém.',
    practicalStep: 'Envie uma mensagem de encorajamento a um irmão da sua igreja.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-17',
    title: 'Oração do Salmo 27 — O Senhor é minha luz',
    theme: 'Salmos em Oração',
    reference: 'Salmos 27:1',
    versePrompt: 'O Senhor é a minha luz e a minha salvação; a quem temerei?',
    prayerText:
      'Senhor, Tu és a minha luz e a minha salvação. Firma os meus passos para que eu não tema nenhum mal nem desanime nas adversidades. Em nome de Jesus, amém.',
    practicalStep: 'Leia o Salmo 27 meditativamente.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-18',
    title: 'Despertar matinal com propósito',
    theme: 'Manhã e Noite',
    reference: 'Lamentações 3:22–23',
    versePrompt: 'As misericórdias do Senhor são a causa de não sermos consumidos... novas são cada manhã.',
    prayerText:
      'Pai, obrigado porque Tuas misericórdias se renovaram hoje para mim. Capacita-me a viver este novo dia para a Tua glória. Em nome de Jesus, amém.',
    practicalStep: 'Faça uma lista de 3 propósitos simples para o dia de hoje.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-19',
    title: 'Gratidão pela armadura de Deus',
    theme: 'Gratidão',
    reference: 'Efésios 6:11',
    versePrompt: 'Revesti-vos de toda a armadura de Deus, para que possais estar firmes...',
    prayerText:
      'Senhor, agradeço porque nos equips com a verdade, a justiça, o evangelho da paz, o escudo da fé e a espada do Espírito. Em nome de Jesus, amém.',
    practicalStep: 'Declare mentalmente que você está revestido da armadura espiritual hoje.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-20',
    title: 'Discernimento contra enganos e falsas doutrinas',
    theme: 'Sabedoria',
    reference: '1 João 4:1',
    versePrompt: 'Amados, não creiais a todo o espírito, mas provai se os espíritos são de Deus...',
    prayerText:
      'Pai, dá-me discernimento espiritual aguçado pela Tua Palavra para rejeitar ensinamentos que distorcem a verdade de Cristo. Em nome de Jesus, amém.',
    practicalStep: 'Confira uma doutrina ou ensinamento recente diretamente na Bíblia.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-21',
    title: 'Provisão para o sustento do lar',
    theme: 'Família',
    reference: 'Filipenses 4:19',
    versePrompt: 'O meu Deus suprirá todas as vossas riquezas segundo a sua glória em Cristo Jesus.',
    prayerText:
      'Senhor, confio na Tua promessa de provisão para as necessidades do meu lar. Abençoa o trabalho das nossas mãos e livra-nos da escassez. Em nome de Jesus, amém.',
    practicalStep: 'Organize suas prioridades financeiras com gratidão e sobriedade.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-22',
    title: 'Paz no meio das tempestades da vida',
    theme: 'Paz e Ansiedade',
    reference: 'Marcos 4:39',
    versePrompt: 'E ele, despertando, repreendeu o vento e disse ao mar: Acalma-te, emudece.',
    prayerText:
      'Jesus, acalma os ventos contrários que agitam a minha mente e a minha família. Tu tens todo poder sobre qualquer tempestade. Em nome de Jesus, amém.',
    practicalStep: 'Entregue o problema mais difícil de resolver diretamente nas mãos de Cristo.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-23',
    title: 'Consolo na solidão',
    theme: 'Cura e Consolo',
    reference: 'Salmos 68:6',
    versePrompt: 'Deus faz que o solitário viva em família.',
    prayerText:
      'Pai, quando a sensação de solidão apertar, lembra-me de que Tu habitas comigo e me concedes uma família espiritual na fé. Em nome de Jesus, amém.',
    practicalStep: 'Ligue para alguém que vive sozinho para demonstrar afeto cristão.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-24',
    title: 'Graça para recomeçar após falhar',
    theme: 'Perdão e Santidade',
    reference: 'Provérbios 24:16',
    versePrompt: 'Porque sete vezes cairá o justo e se levantará.',
    prayerText:
      'Senhor, quando eu tropeçar e cair, não permitas que o desespero me paralise. Dá-me forças para levantar, confessar o erro e prosseguir. Em nome de Jesus, amém.',
    practicalStep: 'Perdoe a si mesmo por uma falha passada já confessada a Deus.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-25',
    title: 'Pela expansão da Palavra entre os povos',
    theme: 'Missões e Igreja',
    reference: '2 Tessalonicenses 3:1',
    versePrompt: 'Oração para que a palavra do senhor se propague e seja glorificada...',
    prayerText:
      'Pai missionário, faze com que o Evangelho corra sem impedimentos por todas as nações e culturas da terra. Em nome de Jesus, amém.',
    practicalStep: 'Ore por um país onde o cristianismo é perseguido.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-26',
    title: 'Oração do Salmo 103 — Benefícios do Senhor',
    theme: 'Salmos em Oração',
    reference: 'Salmos 103:2–3',
    versePrompt: 'Bendize, ó minha alma, ao Senhor, e não te esqueças de nenhum de seus benefícios.',
    prayerText:
      'Senhor, meu coração transborda de louvor porque Tu perdoas todas as minhas iniquidades e curas todas as minhas enfermidades. Em nome de Jesus, amém.',
    practicalStep: 'Liste 5 grandes benefícios que Deus já te deu na vida.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-27',
    title: 'Descanso noturno protegido',
    theme: 'Manhã e Noite',
    reference: 'Provérbios 3:24',
    versePrompt: 'Quando te deitares, não temerás; antes, o teu sono será suave.',
    prayerText:
      'Pai, fecho os olhos sabendo que os Teus olhos vigilantes nunca dormem. Guarda o meu descanso de todo mal. Em nome de Jesus, amém.',
    practicalStep: 'Deixe o celular longe da cama ao se deitar hoje.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-28',
    title: 'Gratidão pela comunhão com o Espírito Santo',
    theme: 'Gratidão',
    reference: '2 Coríntios 13:14',
    versePrompt: 'A graça do Senhor Jesus Cristo, e o amor de Deus, e a comunhão do Espírito Santo sejam com todos vós.',
    prayerText:
      'Espírito Santo, agradeço por habitares em mim, consolando, ensinando e guiando meus passos a cada dia. Em nome de Jesus, amém.',
    practicalStep: 'Passe 2 minutos em silêncio ouvindo a direção do Espírito Santo.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-29',
    title: 'Sabedoria para o uso do tempo',
    theme: 'Sabedoria',
    reference: 'Salmos 90:12',
    versePrompt: 'Ensina-nos a contar os nossos dias, de tal maneira que alcancemos corações sábios.',
    prayerText:
      'Senhor, ajuda-me a não desperdiçar o tempo com futilidades, mas a investir minha vida em obras que glorificam o Teu nome. Em nome de Jesus, amém.',
    practicalStep: 'Elimine 20 minutos de distrações digitais para focar no que edifica.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-30',
    title: 'Bênção sobre os amigos e vizinhos',
    theme: 'Família',
    reference: 'Gálatas 6:10',
    versePrompt: 'Enquanto temos tempo, façamos bem a todos, mas principalmente aos domésticos da fé.',
    prayerText:
      'Pai, abençoa meus amigos, colegas e vizinhos. Usa a minha vida para demonstrar o Teu amor prático e sincero a eles. Em nome de Jesus, amém.',
    practicalStep: 'Envie uma palavra gentil para um vizinho ou amigo hoje.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-31',
    title: 'Gratidão pela saúde e disposição',
    theme: 'Gratidão',
    reference: 'Salmos 103:2–3',
    versePrompt: 'Bendize, ó minha alma, ao Senhor, e não te esqueças de nenhum de seus benefícios.',
    prayerText:
      'Senhor, agradeço pelo fôlego de vida, pela força nos meus passos e pelo cuidado silencioso sobre o meu corpo hoje. Em nome de Jesus, amém.',
    practicalStep: 'Caminhe ou alongue-se por 10 minutos em gratidão pela saúde.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-32',
    title: 'Gratidão pelas lições difíceis',
    theme: 'Gratidão',
    reference: '1 Tessalonicenses 5:18',
    versePrompt: 'Em tudo dai graças, porque esta é a vontade de Deus em Cristo Jesus para convosco.',
    prayerText:
      'Pai, obrigado até pelas estações que me ensinaram humildade e dependência. Confio que nada se perde nas Tuas mãos. Em nome de Jesus, amém.',
    practicalStep: 'Anote uma lição positiva que aprendeu em um desafio recente.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-33',
    title: 'Gratidão pela mesa e provisão',
    theme: 'Gratidão',
    reference: 'Tiago 1:17',
    versePrompt: 'Toda boa dádiva e todo dom perfeito vêm do alto, descendo do Pai das luzes.',
    prayerText:
      'Obrigado, Deus provedor, pelo alimento, pelo teto e por cada necessidade suprida hoje. Torna-me generoso com quem tem menos. Em nome de Jesus, amém.',
    practicalStep: 'Separe um item ou ajuda prática para doar esta semana.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-34',
    title: 'Sabedoria nas decisões financeiras',
    theme: 'Sabedoria',
    reference: 'Provérbios 3:9',
    versePrompt: 'Honra ao Senhor com os teus bens e com a primeira parte de todos os teus ganhos.',
    prayerText:
      'Senhor, dá-me prudência, honestidade e contentamento para administrar os recursos que me confiaste sem ansiedade nem avareza. Em nome de Jesus, amém.',
    practicalStep: 'Revise hoje um gasto desnecessário com calma e disciplina.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-35',
    title: 'Sabedoria para ouvir mais e julgar menos',
    theme: 'Sabedoria',
    reference: 'Tiago 1:19',
    versePrompt: 'Todo homem seja pronto para ouvir, tardio para falar, tardio para se irar.',
    prayerText:
      'Pai, freia minha pressa ao julgar. Dá-me ouvidos atentos, palavras medidas e coração manso nas conversas de hoje. Em nome de Jesus, amém.',
    practicalStep: 'Ouça alguém até o final hoje sem interromper nem rebater.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-36',
    title: 'Sabedoria para os estudos e leitura bíblica',
    theme: 'Sabedoria',
    reference: 'Salmos 119:18',
    versePrompt: 'Abre tu os meus olhos, para que veja as maravilhas da tua lei.',
    prayerText:
      'Espírito Santo, ilumina minha mente enquanto leio e estudo. Livra-me da superficialidade e ajuda-me a viver cada verdade aprendida. Em nome de Jesus, amém.',
    practicalStep: 'Leia um capítulo bíblico sublinhando uma prática para hoje.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-37',
    title: 'Paciência e diálogo no casamento',
    theme: 'Família',
    reference: 'Efésios 5:21',
    versePrompt: 'Sujeitando-vos uns aos outros no temor de Deus.',
    prayerText:
      'Senhor, guarda os lares em amor leal, respeito mútuo e diálogo sincero. Afasta toda palavra áspera e renova a ternura diária. Em nome de Jesus, amém.',
    practicalStep: 'Reserve 15 minutos hoje para conversar sem telas.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-38',
    title: 'Proteção sobre crianças e jovens',
    theme: 'Família',
    reference: 'Provérbios 22:6',
    versePrompt: 'Instrui o menino no caminho em que deve andar.',
    prayerText:
      'Pai, protege os filhos, netos e jovens das más influências. Cerca-os de bons exemplos, fé firme e alegria saudável. Em nome de Jesus, amém.',
    practicalStep: 'Encoraje hoje uma criança ou jovem com uma palavra positiva.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-39',
    title: 'Reconciliação entre parentes distantes',
    theme: 'Família',
    reference: 'Romanos 12:18',
    versePrompt: 'Se for possível, quanto estiver em vós, tende paz com todos os homens.',
    prayerText:
      'Deus de paz, amolece corações endurecidos na minha família. Dá-me humildade para dar o primeiro passo onde houver distância. Em nome de Jesus, amém.',
    practicalStep: 'Envie uma mensagem simples de paz a um familiar afastado.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-40',
    title: 'Cuidado com os pais e idosos',
    theme: 'Família',
    reference: 'Êxodo 20:12',
    versePrompt: 'Honra a teu pai e a tua mãe.',
    prayerText:
      'Senhor, renova as forças dos pais e dos mais velhos. Ensina-nos a retribuir com paciência, escuta e presença todo amor recebido. Em nome de Jesus, amém.',
    practicalStep: 'Ligue ou visite um familiar mais velho esta semana.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-41',
    title: 'Serenidade diante de notícias difíceis',
    theme: 'Paz e Ansiedade',
    reference: 'Salmos 112:7',
    versePrompt: 'Não temerá maus rumores; o seu coração está firme, confiando no Senhor.',
    prayerText:
      'Pai, quando o mundo parece agitado, mantém o meu coração ancorado na Tua soberania. Ensina-me a trocar o alarme pela oração. Em nome de Jesus, amém.',
    practicalStep: 'Silencie notificações de notícias por algumas horas hoje.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-42',
    title: 'Alívio da mente acelerada',
    theme: 'Paz e Ansiedade',
    reference: 'Salmos 94:19',
    versePrompt: 'Na multidão dos meus pensamentos dentro de mim, as tuas consolações recrearam a minha alma.',
    prayerText:
      'Jesus, aquieta meus pensamentos acelerados. Envolve minha mente com Tua paz profunda e lembra-me de viver um dia de cada vez. Em nome de Jesus, amém.',
    practicalStep: 'Faça cinco respirações lentas repetindo “O Senhor é minha paz”.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-43',
    title: 'Libertação da comparação com os outros',
    theme: 'Paz e Ansiedade',
    reference: 'Gálatas 6:4',
    versePrompt: 'Prove cada um a sua própria obra, e então terá glória só em si mesmo.',
    prayerText:
      'Senhor, cura o meu coração da inveja e da comparação. Ajuda-me a caminhar em paz no ritmo e no propósito que separaste para mim. Em nome de Jesus, amém.',
    practicalStep: 'Celebre hoje sinceramente a conquista de outra pessoa.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-44',
    title: 'Descanso no tempo de espera',
    theme: 'Paz e Ansiedade',
    reference: 'Lamentações 3:25',
    versePrompt: 'Bom é o Senhor para os que esperam por ele, para a alma que o busca.',
    prayerText:
      'Pai, ensina-me a esperar sem murmurar e sem perder a esperança. Creio que o Teu tempo é sempre mais sábio que a minha pressa. Em nome de Jesus, amém.',
    practicalStep: 'Entregue hoje uma expectativa sem data marcada nas mãos de Deus.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-45',
    title: 'Força para quem cuida de enfermos',
    theme: 'Cura e Consolo',
    reference: 'Isaías 40:29',
    versePrompt: 'Dá força ao cansado e multiplica as forças ao que não tem nenhum vigor.',
    prayerText:
      'Senhor compassivo, renova o vigor físico e emocional de quem cuida de familiares doentes. Sustenta-os com Tua graça e envia apoio prático. Em nome de Jesus, amém.',
    practicalStep: 'Ofereça uma pequena ajuda prática a alguém que cuida de um doente.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-46',
    title: 'Consolo para quem enfrenta luto',
    theme: 'Cura e Consolo',
    reference: 'Salmos 34:18',
    versePrompt: 'Perto está o Senhor dos que têm o coração quebrantado.',
    prayerText:
      'Pai das misericórdias, abraça hoje quem chora uma saudade profunda. Renova a esperança da ressurreição em Cristo e envia amigos fiéis. Em nome de Jesus, amém.',
    practicalStep: 'Envie uma mensagem carinhosa a alguém que perdeu um ente querido.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-47',
    title: 'Cura interior de feridas antigas',
    theme: 'Cura e Consolo',
    reference: 'Salmos 147:3',
    versePrompt: 'Sara os quebrantados de coração e lhes ata as feridas.',
    prayerText:
      'Jesus, médico das almas, alcança as lembranças dolorosas que ainda machucam por dentro. Restaura minha paz e transforma cicatrizes em compaixão. Em nome de Jesus, amém.',
    practicalStep: 'Converse com alguém de confiança ou conselheiro se a dor persistir.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-48',
    title: 'Sabedoria para médicos e profissionais de saúde',
    theme: 'Cura e Consolo',
    reference: 'Provérbios 3:5–6',
    versePrompt: 'Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas.',
    prayerText:
      'Senhor, guia com sabedoria e humanidade os médicos, enfermeiros e cuidadores. Abençoa cada tratamento e restaura os enfermos conforme a Tua vontade. Em nome de Jesus, amém.',
    practicalStep: 'Agradeça pessoalmente a um profissional de saúde esta semana.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-49',
    title: 'Coração limpo diante das tentações',
    theme: 'Perdão e Santidade',
    reference: 'Salmos 51:10',
    versePrompt: 'Cria em mim, ó Deus, um coração puro e renova em mim um espírito reto.',
    prayerText:
      'Pai santo, guarda meus olhos, pensamentos e escolhas. Quando a tentação se aproximar, lembra-me da Tua presença e abre o escape fiel. Em nome de Jesus, amém.',
    practicalStep: 'Afaste-se hoje de um gatilho que costuma enfraquecer sua disciplina.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-50',
    title: 'Arrependimento sincero sem culpa paralisante',
    theme: 'Perdão e Santidade',
    reference: 'Romanos 8:1',
    versePrompt: 'Portanto, agora nenhuma condenação há para os que estão em Cristo Jesus.',
    prayerText:
      'Senhor, confesso minhas falhas de hoje com humildade. Recebo Teu perdão gratuito na cruz e escolho recomeçar com alegria obediente. Em nome de Jesus, amém.',
    practicalStep: 'Troque uma autoacusação repetida por agradecimento à graça.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-51',
    title: 'Integridade no trabalho e nos acordos',
    theme: 'Perdão e Santidade',
    reference: 'Colossenses 3:23',
    versePrompt: 'Tudo quanto fizerdes, fazei-o de todo o coração, como ao Senhor.',
    prayerText:
      'Pai, ajuda-me a ser honesto mesmo quando ninguém está olhando. Que minha ética reflita a verdade e a beleza do Evangelho. Em nome de Jesus, amém.',
    practicalStep: 'Cumpra hoje integralmente um compromisso pendente.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-52',
    title: 'Humildade para pedir desculpas',
    theme: 'Perdão e Santidade',
    reference: 'Mateus 5:23–24',
    versePrompt: 'Vai reconciliar-te primeiro com teu irmão.',
    prayerText:
      'Jesus, tira de mim o orgulho que me impede de reconhecer meus erros. Dá-me coragem para pedir perdão com sinceridade. Em nome de Jesus, amém.',
    practicalStep: 'Peça desculpas objetivas se feriu alguém recentemente.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-53',
    title: 'Oração pelos pastores e professores bíblicos',
    theme: 'Missões e Igreja',
    reference: '1 Tessalonicenses 5:12–13',
    versePrompt: 'Tende-os em grande estima e amor, por causa da sua obra.',
    prayerText:
      'Senhor, fortalece os pastores, diáconos e professores da Palavra. Guarda suas famílias, renova sua alegria e concede fidelidade no ensino. Em nome de Jesus, amém.',
    practicalStep: 'Mande uma mensagem breve de gratidão a um líder da sua igreja.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-54',
    title: 'Coragem para testemunhar com mansidão',
    theme: 'Missões e Igreja',
    reference: '1 Pedro 3:15',
    versePrompt: 'Estai sempre preparados para responder com mansidão e temor.',
    prayerText:
      'Pai, abre portas de conversa natural com pessoas que ainda não Te conhecem. Dá-me amor verdadeiro e clareza para apresentar Jesus. Em nome de Jesus, amém.',
    practicalStep: 'Ore hoje pelo nome de duas pessoas que ainda não creem.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-55',
    title: 'Unidade da igreja local',
    theme: 'Missões e Igreja',
    reference: 'Salmos 133:1',
    versePrompt: 'Oh! quão bom e quão suave é que os irmãos vivam em união!',
    prayerText:
      'Jesus, guarda a igreja de fofocas, divisões e disputas de ego. Une os irmãos no amor prático e no propósito de anunciar Tua graça. Em nome de Jesus, amém.',
    practicalStep: 'Recuse participar de comentários negativos sobre outros irmãos.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-56',
    title: 'Missionários em terras distantes',
    theme: 'Missões e Igreja',
    reference: 'Mateus 28:19–20',
    versePrompt: 'Ide, fazei discípulos de todas as nações... eis que estou convosco.',
    prayerText:
      'Senhor das nações, sustenta os missionários longe de casa. Supre suas necessidades, protege suas vidas e faz frutificar cada semente do Evangelho. Em nome de Jesus, amém.',
    practicalStep: 'Escolha hoje uma região do mundo para incluir em suas orações.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-57',
    title: 'Salmo 27 em oração por coragem',
    theme: 'Salmos em Oração',
    reference: 'Salmos 27:1',
    versePrompt: 'O Senhor é a minha luz e a minha salvação; a quem temerei?',
    prayerText:
      'Senhor, minha luz e salvação, dissipa as sombras que intimidam o meu caminho hoje. Firma os meus passos na Tua fidelidade. Em nome de Jesus, amém.',
    practicalStep: 'Releia o Salmo 27:1–5 antes de encarar uma tarefa difícil.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-58',
    title: 'Salmo 121 em oração por proteção diária',
    theme: 'Salmos em Oração',
    reference: 'Salmos 121:7–8',
    versePrompt: 'O Senhor guardará a tua entrada e a tua saída, desde agora e para sempre.',
    prayerText:
      'Guarda de Israel, que nunca dorme, protege a minha saída e a minha volta para casa hoje. Meu socorro vem somente de Ti. Em nome de Jesus, amém.',
    practicalStep: 'Ore em silêncio ao sair de casa pela manhã.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-59',
    title: 'Consagração da manhã antes da pressa',
    theme: 'Manhã e Noite',
    reference: 'Salmos 5:3',
    versePrompt: 'Pela manhã ouvirás a minha voz, ó Senhor; pela manhã apresentarei a ti a minha oração.',
    prayerText:
      'Bom dia, Pai! Antes das tarefas e cobranças, coloco minha agenda, minha família e minhas palavras nas Tuas mãos. Guia-me em paz hoje. Em nome de Jesus, amém.',
    practicalStep: 'Dedique os primeiros 2 minutos do dia à oração antes das telas.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-60',
    title: 'Entrega serena ao final do dia',
    theme: 'Manhã e Noite',
    reference: 'Salmos 4:8',
    versePrompt: 'Em paz também me deitarei e dormirei, porque só tu, Senhor, me fazes habitar em segurança.',
    prayerText:
      'Senhor, agradeço pelo dia que se encerra. Entrego o que ficou inacabado, peço perdão pelas falhas e descanso sob a Tua guarda. Em nome de Jesus, amém.',
    practicalStep: 'Agradeça por um momento simples do dia antes de dormir.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-61',
    title: 'Alegria constante no Senhor',
    theme: 'Gratidão',
    reference: 'Filipenses 4:4',
    versePrompt: 'Regozijai-vos sempre no Senhor; outra vez digo, regozijai-vos.',
    prayerText:
      'Senhor, enche minha alma com a alegria que não depende das circunstâncias. Que minha gratidão testemunhe da Tua bondade hoje. Em nome de Jesus, amém.',
    practicalStep: 'Compartilhe uma notícia boa ou motivo de gratidão com alguém.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-62',
    title: 'Discernimento para amizades e conselhos',
    theme: 'Sabedoria',
    reference: 'Provérbios 13:20',
    versePrompt: 'O que anda com os sábios ficará sábio.',
    prayerText:
      'Pai, aproxima-me de pessoas sábias que me estimulem à fé e à integridade, e faz de mim também um bom amigo e conselheiro. Em nome de Jesus, amém.',
    practicalStep: 'Converse com alguém maduro na fé nesta semana.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-63',
    title: 'Domínio próprio diante do estresse',
    theme: 'Paz e Ansiedade',
    reference: 'Gálatas 5:22–23',
    versePrompt: 'O fruto do Espírito é... mansidão e domínio próprio.',
    prayerText:
      'Espírito Santo, produz em mim serenidade e firmeza quando a pressão aumentar. Que minhas reações reflitam a mansidão de Cristo. Em nome de Jesus, amém.',
    practicalStep: 'Conte até cinco antes de responder em qualquer situação tensa.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-64',
    title: 'Restauração do ânimo cansado',
    theme: 'Cura e Consolo',
    reference: 'Mateus 11:28',
    versePrompt: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.',
    prayerText:
      'Jesus, entrego a Ti o meu cansaço mental e emocional. Renova minhas forças com o Teu jugo suave e a Tua paz constante. Em nome de Jesus, amém.',
    practicalStep: 'Tire 15 minutos hoje para descansar sem culpa.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-65',
    title: 'Generosidade e mãos abertas',
    theme: 'Missões e Igreja',
    reference: '2 Coríntios 9:7',
    versePrompt: 'Deus ama ao que dá com alegria.',
    prayerText:
      'Senhor, liberta o meu coração de todo egoísmo. Usa meu tempo, dons e recursos para sustentar a missão e aliviar necessidades reais. Em nome de Jesus, amém.',
    practicalStep: 'Apoie hoje uma causa séria ou necessidade próxima com alegria.',
    xpReward: 10,
  },
  {
    id: 'pray-extra-66',
    title: 'Salmo 19 em louvor pela criação e Palavra',
    theme: 'Salmos em Oração',
    reference: 'Salmos 19:14',
    versePrompt: 'Sejam agradáveis as palavras da minha boca e a meditação do meu coração perante a tua face.',
    prayerText:
      'Senhor, minha rocha e meu redentor, que minhas palavras e pensamentos hoje sejam agradáveis diante de Ti e tragam vida a quem me ouvir. Em nome de Jesus, amém.',
    practicalStep: 'Observe o céu por um minuto hoje agradecendo ao Criador.',
    xpReward: 10,
  },
  ...EXPANDED_PRAYERS,
];

const PSALM_THEMES_POOL: Array<{ focus: string; verseHint: string; body: string }> = [
  {
    focus: 'Confiança e direção diante das escolhas',
    verseHint: 'Salmos 1 · Bem-aventurado quem medita na Palavra',
    body: 'Senhor, planta a minha vida junto às águas vivas da Tua Palavra. Afasta-me de conselhos que esfriam a fé e dá-me alegria em meditar nas Escrituras dia e noite para produzir frutos que permanecem.',
  },
  {
    focus: 'Proteção nas lutas e descanso seguro',
    verseHint: 'Salmos 3–4 · O Senhor é escudo ao redor',
    body: 'Pai, Tu és o meu escudo e quem exalta a minha cabeça nos dias de pressão. Deito-me e levanto-me em paz porque o Senhor me sustenta e responde quando clamo com sinceridade.',
  },
  {
    focus: 'Louvor pela majestade e cuidado de Deus',
    verseHint: 'Salmos 8 · Quão admirável é o Teu nome',
    body: 'Senhor, nosso Deus, quão admirável é o Teu nome em toda a terra! Contemplando a Tua grandeza na criação e o Teu cuidado por cada ser humano, ofereço a Ti minha adoração, humildade e obediência.',
  },
  {
    focus: 'Fidelidade em tempos de prova',
    verseHint: 'Salmos 16 e 18 · O Senhor é minha rocha e fortaleza',
    body: 'Deus meu, Tu és a minha rocha, minha fortaleza e meu libertador. Conserva o meu coração longe de ídolos modernos e enche a minha jornada com a alegria plena da Tua presença.',
  },
  {
    focus: 'Oração do Bom Pastor',
    verseHint: 'Salmos 23 · Nada me faltará sob o cuidado do Pastor',
    body: 'Jesus, Bom Pastor, refrigera a minha alma, guia os meus passos pelas veredas da justiça e sustenta a minha fé nos vales escuros, para que eu viva em Tua casa todos os meus dias.',
  },
  {
    focus: 'Coração limpo e espera no Senhor',
    verseHint: 'Salmos 25 e 27 · O Senhor é minha luz e salvação',
    body: 'Senhor, ensina-me os Teus caminhos e guia-me na Tua verdade. O Senhor é a minha luz e a minha salvação — a quem temerei? Fortalece o meu coração enquanto espero no Teu tempo perfeito.',
  },
  {
    focus: 'Misericórdia e alegria do perdão',
    verseHint: 'Salmos 32 e 34 · Provai e vede que o Senhor é bom',
    body: 'Pai, obrigado pela alegria de ter os pecados perdoados e o coração lavado pela graça. Busquei ao Senhor e Ele me acolheu e livrou dos meus temores; meu rosto se alegra em Ti.',
  },
  {
    focus: 'Sede de Deus e renovação da esperança',
    verseHint: 'Salmos 42 e 46 · Deus é nosso refúgio e fortaleza',
    body: 'Como a corça anseia pelas águas, minha alma tem sede de Ti, ó Deus vivo. Aquieta o meu coração agitado e lembra-me de que Tu és socorro bem presente na angústia.',
  },
  {
    focus: 'Arrependimento e espírito renovado',
    verseHint: 'Salmos 51 e 63 · A Tua graça é melhor do que a vida',
    body: 'Senhor misericordioso, purifica o meu coração e renova em mim um espírito firme e generoso. Porque a Tua graça vale mais do que a própria vida, os meus lábios Te louvarão hoje.',
  },
  {
    focus: 'Confiança sob as asas do Altíssimo',
    verseHint: 'Salmos 91 e 103 · Bendize, ó minha alma, ao Senhor',
    body: 'Bendize, ó minha alma, ao Senhor, e não te esqueças de nenhum de Seus benefícios! À sombra das Tuas asas encontro abrigo, perdão completo, consolo e renovo como a águia.',
  },
  {
    focus: 'Amor à Palavra que ilumina o caminho',
    verseHint: 'Salmos 119 e 121 · Lâmpada para os meus pés',
    body: 'Pai, a Tua Palavra é lâmpada para os meus pés e luz para o meu caminho. Do alto vem o meu socorro: o Senhor guarda a minha saída e a minha entrada desde agora e para sempre.',
  },
  {
    focus: 'Louvor pleno pelo amor que dura para sempre',
    verseHint: 'Salmos 139 e 150 · Tudo o que tem fôlego louve ao Senhor',
    body: 'Senhor, Tu me sondas e me conheces por inteiro; guia-me pelo caminho eterno. Que tudo o que há em mim — pensamentos, trabalho, família e voz — louve o Teu santo nome hoje.',
  },
];

const PSALM_DIRECT_INDEX: Record<number, number> = {
  1: 0,
  3: 1,
  4: 1,
  8: 2,
  16: 3,
  18: 3,
  23: 4,
  25: 5,
  27: 5,
  32: 6,
  34: 6,
  42: 7,
  46: 7,
  51: 8,
  63: 8,
  91: 9,
  103: 9,
  119: 10,
  121: 10,
  139: 11,
  150: 11,
};

export interface DailyPsalmPrayer {
  psalmNumber: number;
  chapterId: string;
  focus: string;
  reference: string;
  prayerText: string;
}

export function getDailyPsalmPrayer(psalmNumber: number): DailyPsalmPrayer {
  const safePsalm = Math.max(1, Math.min(150, Math.floor(psalmNumber)));
  const idx = PSALM_DIRECT_INDEX[safePsalm] ?? ((safePsalm - 1) % PSALM_THEMES_POOL.length);
  const tpl = PSALM_THEMES_POOL[idx];
  return {
    psalmNumber: safePsalm,
    chapterId: `psa-${safePsalm}`,
    focus: tpl.focus,
    reference: `Salmos ${safePsalm}`,
    prayerText: `Inspirado em Salmos ${safePsalm}: ${tpl.body} Em nome de Jesus, amém.`,
  };
}
