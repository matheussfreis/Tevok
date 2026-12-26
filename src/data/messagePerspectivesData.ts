import { generateCanonicalPerspectives } from './perspectivesGenerator';

export interface MessageAngle {
  id: string;
  label: string;
  lens: string;
  insight: string;
  heartQuestion: string;
}

export interface MessagePerspective {
  id: string;
  reference: string;
  chapterId: string;
  title: string;
  bookGroup:
    | 'Evangelhos'
    | 'Atos'
    | 'Cartas Paulinas'
    | 'Cartas Gerais'
    | 'Pentateuco'
    | 'Históricos'
    | 'Poéticos e Sabedoria'
    | 'Profetas Maiores'
    | 'Profetas Menores';
  testament?: 'NT' | 'AT';
  bookId?: string;
  bookName?: string;
  theme?: string;
  focusTag?: string;
  placeId?: string;
  scene: string;
  centralTruth: string;
  angles: MessageAngle[];
  xpReward: number;
}

const FLAGSHIP_PERSPECTIVES: MessagePerspective[] = [
  {
    id: 'persp-jhn-13-lava-pes',
    reference: 'João 13:1–17',
    chapterId: 'jhn-13',
    title: 'Jesus lava os pés dos discípulos',
    bookGroup: 'Evangelhos',
    scene:
      'Na véspera da cruz, o Mestre se levanta da mesa, tira o manto, cinge-se com uma toalha e começa a lavar os pés empoeirados dos discípulos — inclusive de Judas e de Pedro.',
    centralTruth:
      'Um único gesto de amor revela o coração de Deus que serve, purifica e convida você a aceitar cuidado antes de cuidar de outros.',
    xpReward: 30,
    angles: [
      {
        id: 'j13-a1',
        label: 'Deus quer cuidar de nós',
        lens: 'Graça e cuidado',
        insight:
          'Antes de pedir qualquer sacrifício, o Senhor se ajoelha diante da poeira do caminho. Muitas vezes imaginamos Deus apenas cobrando perfeição, mas João 13:1–5 mostra um Salvador que toma a iniciativa de cuidar de quem ama até o fim.',
        heartQuestion: 'Qual área cansada ou empoeirada da sua vida você precisa entregar ao cuidado de Jesus hoje?',
      },
      {
        id: 'j13-a2',
        label: 'Pedro precisou permitir ser cuidado',
        lens: 'Humildade de receber',
        insight:
          'Pedro disse “nunca me lavarás os pés” (João 13:8). Parece humildade, mas às vezes resistimos à graça por orgulho ou vergonha de sermos vistos frágeis. Jesus respondeu com ternura firme: aceitar o cuidado dEle é essencial para ter parte com Ele.',
        heartQuestion: 'Você tem mais facilidade para ajudar os outros do que para permitir que Deus e pessoas cuidem de você?',
      },
      {
        id: 'j13-a3',
        label: 'Liderança como serviço',
        lens: 'Liderança cristã',
        insight:
          'Sabendo que o Pai havia posto tudo em Suas mãos (João 13:3), Jesus não usou Seu poder para ser servido, mas para servir. Na visão wesleyana e reformada — e na prática batista e pentecostal — a verdadeira autoridade no Reino nasce da toalha e da bacia.',
        heartQuestion: 'Onde sua influência (casa, trabalho ou igreja) pode virar serviço humilde esta semana?',
      },
      {
        id: 'j13-a4',
        label: 'Purificação diária',
        lens: 'Santificação',
        insight:
          'Quem já tomou banho precisa apenas lavar os pés (João 13:10). A salvação é completa na cruz, mas a caminhada diária acumula poeira. A comunhão constante com Cristo restaura nossa leveza e nos mantém limpos.',
        heartQuestion: 'O que tem sujado seus passos nesta semana e precisa de confissão e paz?',
      },
      {
        id: 'j13-a5',
        label: 'Amar mesmo quem vai decepcionar',
        lens: 'Perdão prático',
        insight:
          'Jesus também lavou os pés de Judas e de Pedro, que o negaria horas depois. O cuidado dEle não dependeu do desempenho dos discípulos. Amar assim transforma relacionamentos difíceis.',
        heartQuestion: 'Existe alguém difícil a quem você pode oferecer um gesto simples de bondade hoje?',
      },
    ],
  },
  {
    id: 'persp-jhn-4-samaritana',
    reference: 'João 4:1–30',
    chapterId: 'jhn-4',
    title: 'A mulher junto ao poço de Jacó',
    bookGroup: 'Evangelhos',
    scene:
      'Ao meio-dia, Jesus se senta cansado em Samaria e pede água a uma mulher que evitava o horário comum por causa de sua história.',
    centralTruth:
      'A graça atravessa preconceitos, escuta a sede real do coração e transforma feridas em testemunho.',
    xpReward: 25,
    angles: [
      {
        id: 'j4-a1',
        label: 'Jesus valoriza quem se sente invisível',
        lens: 'Acolhimento',
        insight:
          'Enquanto a cultura mantinha distância, Jesus iniciou uma conversa digna. Ele escolheu o caminho mais difícil para encontrar uma única pessoa.',
        heartQuestion: 'Quem ao seu redor precisa se sentir ouvido sem julgamento?',
      },
      {
        id: 'j4-a2',
        label: 'Da vergonha ao testemunho',
        lens: 'Restauração',
        insight:
          'Ela chegou sozinha para esconder sua dor e saiu deixando o cântaro para chamar a cidade inteira. Um encontro real com Cristo muda a nossa identidade.',
        heartQuestion: 'Que “cântaro antigo” você ainda segura por medo de confiar no novo?',
      },
      {
        id: 'j4-a3',
        label: 'Adoração sem fronteiras',
        lens: 'Espiritualidade',
        insight:
          'Adorar em espírito e em verdade (João 4:24) liberta a fé de lugares ou aparências e a leva para toda a vida diária.',
        heartQuestion: 'Sua adoração continua viva fora do templo?',
      },
      {
        id: 'j4-a4',
        label: 'Evangelismo que pergunta e escuta',
        lens: 'Comunicação',
        insight:
          'Jesus começou com uma necessidade humana real (“dá-me de beber”). Boas conversas de fé nascem de respeito e empatia.',
        heartQuestion: 'Como você pode abrir espaço para ouvir antes de ensinar?',
      },
    ],
  },
  {
    id: 'persp-luk-15-prodigo',
    reference: 'Lucas 15:11–32',
    chapterId: 'luk-15',
    title: 'O pai e os dois filhos',
    bookGroup: 'Evangelhos',
    scene:
      'Um filho parte desperdiçando a herança; o outro fica em casa obedecendo, mas com o coração ressentido. O pai sai correndo ao encontro dos dois.',
    centralTruth:
      'O Pai não ama apenas quem volta de longe — Ele também convida quem está perto a trocar o orgulho pela alegria da graça.',
    xpReward: 25,
    angles: [
      {
        id: 'l15-a1',
        label: 'O Deus que corre ao encontro',
        lens: 'Misericórdia',
        insight:
          'Antes mesmo do discurso preparado pelo filho, o pai o abraçou e cobriu de honra (Lucas 15:20–22). O arrependimento sempre encontra braços abertos.',
        heartQuestion: 'Você ainda teme voltar para Deus achando que Ele vai recebê-lo com frieza?',
      },
      {
        id: 'l15-a2',
        label: 'O perigo do coração do filho mais velho',
        lens: 'Legalismo vs. graça',
        insight:
          'O irmão obedecia por obrigação, não por alegria (Lucas 15:29). É possível estar dentro da igreja e ainda assim longe do coração do Pai.',
        heartQuestion: 'Você celebra quando alguém que errou recebe graça ou sente que “não é justo”?',
      },
      {
        id: 'l15-a3',
        label: 'Voltar para si mesmo',
        lens: 'Lucidez espiritual',
        insight:
          'No fundo do poço, “caindo em si” foi o início da volta. A graça não esconde a consequência, mas oferece um caminho de retorno.',
        heartQuestion: 'Existe um passo simples de sinceridade que você vem adiando?',
      },
      {
        id: 'l15-a4',
        label: 'A festa da restauração',
        lens: 'Comunidade',
        insight:
          'O pai chamou todos para festejar. A igreja deve parecer uma casa de festa para quem reencontrou o lar, não um tribunal.',
        heartQuestion: 'Como sua comunidade pode acolher melhor quem está recomeçando?',
      },
    ],
  },
  {
    id: 'persp-mat-14-aguas',
    reference: 'Mateus 14:22–33',
    chapterId: 'mat-14',
    title: 'Pedro anda sobre as águas',
    bookGroup: 'Evangelhos',
    scene:
      'Na quarta vigília da noite, no meio da tempestade, Jesus vem andando sobre o mar e chama Pedro para fora do barco.',
    centralTruth:
      'Quando olhamos para o vento, afundamos; mas a mão de Jesus chega antes do nosso desespero.',
    xpReward: 25,
    angles: [
      {
        id: 'm14-a1',
        label: 'Coragem de sair da zona segura',
        lens: 'Fé prática',
        insight:
          'Onze ficaram no barco seguro; Pedro saiu pela palavra “Vem!”. Mesmo imperfeita, a fé que dá o passo conhece Jesus mais de perto.',
        heartQuestion: 'Qual passo de obediência pede que você saia do barco nesta fase?',
      },
      {
        id: 'm14-a2',
        label: 'O foco define a estabilidade',
        lens: 'Confiança',
        insight:
          'O vento não mudou quando Pedro olhou para ele — apenas a atenção dele mudou. Onde pousamos o olhar muda nossa paz.',
        heartQuestion: 'Quais notícias ou medos têm roubado sua visão de Jesus?',
      },
      {
        id: 'm14-a3',
        label: 'Uma oração curta que salva',
        lens: 'Oração real',
        insight:
          '“Senhor, salva-me!” tem três palavras, e Jesus imediatamente estendeu a mão (Mateus 14:30–31). Você não precisa de discursos longos para ser socorrido.',
        heartQuestion: 'Você se sente à vontade para fazer orações simples e honestas no meio da crise?',
      },
      {
        id: 'm14-a4',
        label: 'A tempestade revela quem Ele é',
        lens: 'Adoração',
        insight:
          'Dentro do barco, os discípulos adoraram: “Verdadeiramente és o Filho de Deus”. A tempestade virou escola de fé.',
        heartQuestion: 'Que lição sobre Deus só uma fase difícil poderia ensinar a você?',
      },
    ],
  },
  {
    id: 'persp-jhn-11-lazaro',
    reference: 'João 11:1–44',
    chapterId: 'jhn-11',
    title: 'Jesus chora diante do túmulo de Lázaro',
    bookGroup: 'Evangelhos',
    scene:
      'Jesus ama a família de Betânia, mas chega quatro dias depois. Mesmo sabendo que vai ressuscitar Lázaro, Ele se comove e chora.',
    centralTruth:
      'O tempo de Deus nem sempre coincide com a nossa pressa, mas a Sua compaixão está presente em cada lágrima.',
    xpReward: 25,
    angles: [
      {
        id: 'j11-a1',
        label: 'Deus chora com você',
        lens: 'Compaixão',
        insight:
          '“Jesus chorou” (João 11:35). Mesmo sabendo que o milagre viria em minutos, Ele respeitou e compartilhou a dor humana.',
        heartQuestion: 'Que dor sua precisa ouvir hoje que Deus se importa e sente com você?',
      },
      {
        id: 'j11-a2',
        label: 'A espera também é parte do plano',
        lens: 'Confiança no tempo',
        insight:
          'Marta e Maria disseram “se estivesses aqui...”. A demora parecia abandono, mas preparava uma revelação maior da glória de Deus.',
        heartQuestion: 'Em que situação você precisa confiar mesmo quando a resposta parece atrasada?',
      },
      {
        id: 'j11-a3',
        label: 'Ele não só faz milagres — Ele é a Vida',
        lens: 'Esperança',
        insight:
          'Jesus diz “Eu sou a ressurreição e a vida” (João 11:25). Nossa esperança não está apenas em algo que Ele entrega, mas em quem Ele é.',
        heartQuestion: 'Você busca mais as mãos de Deus ou a presença dEle?',
      },
      {
        id: 'j11-a4',
        label: 'Tirem a pedra e desatem as faixas',
        lens: 'Cooperação da igreja',
        insight:
          'Só Jesus deu vida, mas chamou a comunidade para tirar a pedra e ajudar Lázaro a caminhar livre. Milagres e cuidado comunitário caminham juntos.',
        heartQuestion: 'Como você pode ajudar alguém que acabou de recomeçar a se soltar de velhas faixas?',
      },
    ],
  },
  {
    id: 'persp-luk-19-zaqueu',
    reference: 'Lucas 19:1–10',
    chapterId: 'luk-19',
    title: 'Zaqueu na figueira',
    bookGroup: 'Evangelhos',
    scene:
      'Um cobrador de impostos rico e rejeitado sobe numa árvore só para ver Jesus passar — e o Mestre para, olha para cima e se convida para a casa dele.',
    centralTruth:
      'A graça chama você pelo nome antes da sua mudança e transforma o coração de dentro para fora.',
    xpReward: 25,
    angles: [
      {
        id: 'l19-a1',
        label: 'Jesus nota quem está escondido',
        lens: 'Graça pessoal',
        insight:
          'Em meio à multidão, Jesus parou exatamente sob aquela árvore e disse “Zaqueu”. Ele conhece sua história e seu nome.',
        heartQuestion: 'Você já se sentiu pequeno demais na multidão para Deus notar?',
      },
      {
        id: 'l19-a2',
        label: 'Aceitação gera mudança real',
        lens: 'Transformação',
        insight:
          'Zaqueu não mudou primeiro para ganhar visita; a visita de Jesus gerou generosidade e reparação (Lucas 19:8).',
        heartQuestion: 'O que a alegria de ser aceito por Cristo inspira você a consertar?',
      },
      {
        id: 'l19-a3',
        label: 'Quebrando rótulos da cidade',
        lens: 'Inclusão',
        insight:
          'Todos murmuraram “hospedou-se com um pecador”. Jesus vê o que uma pessoa pode se tornar, não apenas o passado dela.',
        heartQuestion: 'Existe alguém que você já rotulou como “sem jeito”?',
      },
      {
        id: 'l19-a4',
        label: 'Salvar o perdido é a missão',
        lens: 'Propósito',
        insight:
          'O desfecho resume o evangelho: buscar e salvar o que se havia perdido (Lucas 19:10).',
        heartQuestion: 'Sua semana reserva algum espaço para quem ainda não conhece Jesus?',
      },
    ],
  },
  {
    id: 'persp-mat-5-bem-aventurancas',
    reference: 'Mateus 5:1–12',
    chapterId: 'mat-5',
    title: 'As Bem-aventuranças',
    bookGroup: 'Evangelhos',
    scene:
      'Sentado no monte, Jesus abre o Seu ensino mais conhecido declarando abençoados os humildes, os que choram, os mansos e os pacificadores.',
    centralTruth:
      'O Reino de Deus vira os valores do mundo de cabeça para baixo e abençoa justamente quem depende da graça.',
    xpReward: 25,
    angles: [
      {
        id: 'm5-a1',
        label: 'Abençoado mesmo na fragilidade',
        lens: 'Consolo',
        insight:
          'Reconhecer que somos pobres de espírito (Mateus 5:3) não é derrota — é a porta de entrada para o Reino.',
        heartQuestion: 'Onde você tem tentado parecer forte quando deveria se apoiar em Deus?',
      },
      {
        id: 'm5-a2',
        label: 'Felicidade diferente do sucesso',
        lens: 'Valores do Reino',
        insight:
          'O mundo aplaude os autossuficientes; Jesus chama de bem-aventurados os mansos e misericordiosos.',
        heartQuestion: 'Qual valor do Reino mais desafia a cultura ao seu redor?',
      },
      {
        id: 'm5-a3',
        label: 'Ser pacificador ativo',
        lens: 'Relacionamentos',
        insight:
          'Pacificador não é quem foge de conversa difícil, mas quem constrói pontes com verdade e amor.',
        heartQuestion: 'Em qual relacionamento você pode levar paz hoje?',
      },
      {
        id: 'm5-a4',
        label: 'Uma promessa presente e futura',
        lens: 'Esperança',
        insight:
          'Muitas promessas aqui já começam hoje (“deles é o Reino”) e se completam plenamente na eternidade.',
        heartQuestion: 'Que esperança eterna alivia um peso temporário hoje?',
      },
    ],
  },
  {
    id: 'persp-luk-10-bom-samaritano',
    reference: 'Lucas 10:25–37',
    chapterId: 'luk-10',
    title: 'O Bom Samaritano',
    bookGroup: 'Evangelhos',
    scene:
      'Um homem ferido fica caído na estrada. Duas figuras religiosas seguem adiante, mas um estrangeiro desprezado para, cuida e paga a hospedagem.',
    centralTruth:
      'Amar o próximo não é um debate teórico — é parar a agenda para cuidar de quem está ferido diante de nós.',
    xpReward: 25,
    angles: [
      {
        id: 'l10-a1',
        label: 'Religião sem compaixão fica vazia',
        lens: 'Integridade',
        insight:
          'Saber a Bíblia de cor não impede de passar para o outro lado da rua. Jesus liga conhecimento direto ao cuidado real.',
        heartQuestion: 'Quando a pressa religiosa já fez você ignorar uma necessidade simples?',
      },
      {
        id: 'l10-a2',
        label: 'Compaixão custa tempo e recurso',
        lens: 'Amor prático',
        insight:
          'O samaritano usou azeite, tempo, montaria e dinheiro próprio. Amor verdadeiro aparece na agenda e no bolso.',
        heartQuestion: 'Qual gesto concreto de cuidado você pode fazer por alguém nesta semana?',
      },
      {
        id: 'l10-a3',
        label: 'O herói inesperado',
        lens: 'Humildade',
        insight:
          'Jesus colocou um samaritano — rival dos judeus — como exemplo. Deus frequentemente age por meio de quem subestimamos.',
        heartQuestion: 'Você está aberto a aprender bondade com pessoas diferentes de você?',
      },
      {
        id: 'l10-a4',
        label: 'Cristo como o nosso Samaritano',
        lens: 'Evangelho',
        insight:
          'Antes de imitarmos o samaritano, fomos nós os feridos na estrada a quem Jesus socorreu por pura graça.',
        heartQuestion: 'Lembrar o quanto você já foi cuidado muda a forma como trata os outros?',
      },
    ],
  },
  {
    id: 'persp-jhn-8-mulher-adultera',
    reference: 'João 8:1–11',
    chapterId: 'jhn-8',
    title: 'Graça e verdade diante das pedras',
    bookGroup: 'Evangelhos',
    scene:
      'Acusadores trazem uma mulher para ser apedrejada, mas Jesus escreve no chão e desafia quem não tem pecado a atirar a primeira pedra.',
    centralTruth:
      'Jesus jamais diminui o peso do pecado, mas sempre oferece perdão antes de pedir uma nova vida.',
    xpReward: 25,
    angles: [
      {
        id: 'j8-a1',
        label: 'Cuidado com as pedras na mão',
        lens: 'Autocrítica',
        insight:
          'Ao ouvir a frase de Jesus, os acusadores saíram um a um. Lembrar da própria fraqueza nos torna muito mais misericordiosos.',
        heartQuestion: 'Existe alguém que você está julgando mais duro do que gostaria de ser julgado?',
      },
      {
        id: 'j8-a2',
        label: 'Nem condenação nem acomodação',
        lens: 'Equilíbrio bíblico',
        insight:
          '“Nem eu te condeno” (graça) e “vai e não peques mais” (verdade). O evangelho abraça sem deixar tudo como estava.',
        heartQuestion: 'Você costuma pender mais para condenar ou para ignorar o erro?',
      },
      {
        id: 'j8-a3',
        label: 'Uma segunda chance real',
        lens: 'Recomeço',
        insight:
          'Jesus devolveu dignidade à mulher diante de todos. Nenhum erro define o fim de quem aceita o perdão dEle.',
        heartQuestion: 'Você já aceitou o perdão de Deus para deixar o passado para trás?',
      },
      {
        id: 'j8-a4',
        label: 'Pausa sábia antes de responder',
        lens: 'Sabedoria',
        insight:
          'Em meio à gritaria, Jesus se abaixou em silêncio. Nem toda provocação merece resposta imediata.',
        heartQuestion: 'Onde uma pausa calma evitaria um conflito nesta semana?',
      },
    ],
  },
  {
    id: 'persp-mrk-4-tempestade',
    reference: 'Marcos 4:35–41',
    chapterId: 'mrk-4',
    title: 'Jesus dorme no barco na tempestade',
    bookGroup: 'Evangelhos',
    scene:
      'Pescadores experientes entram em pânico quando a água invade o barco, enquanto Jesus descansa tranquilamente sobre uma almofada na popa.',
    centralTruth:
      'O silêncio de Deus em meio ao vento não é indiferença — é a paz soberana de quem já está dentro do barco com você.',
    xpReward: 25,
    angles: [
      {
        id: 'm4-a1',
        label: 'A presença vale mais que a calmaria',
        lens: 'Paz',
        insight:
          'O barco tinha o próprio Criador dos mares dentro dele. Se Jesus está com você, a tempestade não tem a última palavra.',
        heartQuestion: 'O que ajuda você a lembrar da presença de Deus em dias turbulentos?',
      },
      {
        id: 'm4-a2',
        label: 'Quando Deus parece dormir',
        lens: 'Dúvida honesta',
        insight:
          '“Não te importa que pereçamos?” — quantas vezes oramos assim? Jesus não os rejeitou pela pergunta; Ele acalmou o mar.',
        heartQuestion: 'Você já sentiu que Deus demorou a agir quando o medo apertou?',
      },
      {
        id: 'm4-a3',
        label: 'Fé que amadurece no barco',
        lens: 'Crescimento',
        insight:
          'Antes da tempestade eles conheciam o mestre; depois conheceram o Senhor sobre a natureza.',
        heartQuestion: 'Que tempestade passada hoje virou testemunho de confiança na sua vida?',
      },
      {
        id: 'm4-a4',
        label: 'Paz aprendida com Cristo',
        lens: 'Descanso',
        insight:
          'Jesus dormiu porque confiava plenamente no Pai. O descanso da alma nasce da certeza de quem governa o amanhã.',
        heartQuestion: 'Qual preocupação você pode entregar para descansar de verdade esta noite?',
      },
    ],
  },
  {
    id: 'persp-mat-20-trabalhadores',
    reference: 'Mateus 20:1–16',
    chapterId: 'mat-20',
    title: 'Os trabalhadores da vinha',
    bookGroup: 'Evangelhos',
    scene:
      'Pessoas contratadas de manhã cedo e no final da tarde recebem exatamente o mesmo salário generoso do dono da vinha.',
    centralTruth:
      'A graça de Deus não funciona por inveja nem por mérito — Ele é generoso com quem chega cedo e com quem chega na última hora.',
    xpReward: 25,
    angles: [
      {
        id: 'm20-a1',
        label: 'Nunca é tarde para recomeçar',
        lens: 'Esperança',
        insight:
          'Mesmo quem foi chamado na “undécima hora” recebeu acolhida inteira. Não existe atraso irreversível no Reino de Deus.',
        heartQuestion: 'Você já pensou que perdeu tempo demais para servir ou aprender a Bíblia?',
      },
      {
        id: 'm20-a2',
        label: 'A armadilha da comparação',
        lens: 'Contentamento',
        insight:
          'Os primeiros só ficaram insatisfeitos quando olharam para o que os outros receberam. A comparação rouba a alegria da graça.',
        heartQuestion: 'Em que área a comparação tem apagado sua gratidão?',
      },
      {
        id: 'm20-a3',
        label: 'Generosidade divina acima da lógica',
        lens: 'Caráter de Deus',
        insight:
          'O dono pergunta: “És mau porque eu sou bom?” Deus dá muito mais do que o justo merecimento.',
        heartQuestion: 'Como seria sua semana se você agradecesse pela bondade de Deus com os outros?',
      },
      {
        id: 'm20-a4',
        label: 'Servir por amor, não por disputa',
        lens: 'Serviço',
        insight:
          'O privilégio de trabalhar na vinha já é uma bênção, independentemente do aplauso ou posição.',
        heartQuestion: 'Você consegue servir em paz mesmo quando ninguém aplaude?',
      },
    ],
  },
  {
    id: 'persp-luk-7-perfume',
    reference: 'Lucas 7:36–50',
    chapterId: 'luk-7',
    title: 'O vaso de perfume aos pés de Jesus',
    bookGroup: 'Evangelhos',
    scene:
      'Na casa de um fariseu, uma mulher conhecida pelo pecado chora, molha os pés de Jesus com lágrimas e derrama um perfume precioso.',
    centralTruth:
      'Quem percebe o tamanho do perdão recebido ama com gratidão inteira, sem medo da opinião alheia.',
    xpReward: 25,
    angles: [
      {
        id: 'l7-a1',
        label: 'Quem muito é perdoado, muito ama',
        lens: 'Gratidão',
        insight:
          'A frieza do anfitrião contrastou com a entrega da mulher. Gratidão real nasce quando entendemos o quanto fomos perdoados.',
        heartQuestion: 'O que reacenderia hoje a gratidão pelo que Cristo já perdoou em você?',
      },
      {
        id: 'l7-a2',
        label: 'Hospitalidade do coração',
        lens: 'Acolhida',
        insight:
          'Simão ofereceu um jantar formal, mas faltou água para os pés e um abraço de boas-vindas (Lucas 7:44–46). Deus prefere amor sincero a protocolo.',
        heartQuestion: 'Sua fé tem mais forma externa ou afeto sincero?',
      },
      {
        id: 'l7-a3',
        label: 'Jesus defende quem busca graça',
        lens: 'Proteção',
        insight:
          'Enquanto o dono murmurava em silêncio, Jesus a defendeu publicamente e a enviou em paz.',
        heartQuestion: 'Como você pode defender alguém que está lutando para recomeçar?',
      },
      {
        id: 'l7-a4',
        label: 'O passado não cancela a devoção',
        lens: 'Dignidade',
        insight:
          'Ela não deixou que a fama do passado a impedisse de entrar naquela sala e adorar.',
        heartQuestion: 'Que vergonha precisa perder a voz para que você se aproxime de Jesus?',
      },
    ],
  },
  {
    id: 'persp-jhn-21-restauracao-pedro',
    reference: 'João 21:15–19',
    chapterId: 'jhn-21',
    title: 'Café da manhã na praia: Jesus restaura Pedro',
    bookGroup: 'Evangelhos',
    scene:
      'Depois da ressurreição, Jesus acende uma fogueira na praia — lembrando o fogo onde Pedro o negara três vezes — e pergunta três vezes: “Tu me amas?”',
    centralTruth:
      'A restauração de Deus vai direto à ferida, não para humilhar, mas para devolver propósito e paz.',
    xpReward: 30,
    angles: [
      {
        id: 'j21-a1',
        label: 'Três negações, três afirmações',
        lens: 'Restauração',
        insight:
          'Com delicadeza cirúrgica, Jesus apagou cada lembrança de fracasso dando a Pedro três chances de reafirmar seu amor.',
        heartQuestion: 'Que falha antiga Jesus deseja hoje transformar em testemunho de cura?',
      },
      {
        id: 'j21-a2',
        label: 'Primeiro o amor, depois a tarefa',
        lens: 'Identidade',
        insight:
          'Jesus não perguntou “promete nunca mais falhar?”, mas “tu me amas?”. O serviço saudável nasce do amor, não do medo.',
        heartQuestion: 'Você tem servido para provar valor ou como resposta ao amor de Cristo?',
      },
      {
        id: 'j21-a3',
        label: 'A fogueira da cura',
        lens: 'Cura emocional',
        insight:
          'O cheiro do carvão poderia trazer culpa, mas Jesus recriou aquela cena servindo pão quente com amor.',
        heartQuestion: 'Você permite que Deus dê um novo sentido a memórias dolorosas?',
      },
      {
        id: 'j21-a4',
        label: 'O chamado continua vivo',
        lens: 'Propósito',
        insight:
          '“Apascenta as minhas ovelhas” e “Segue-me”. Depois da queda, Pedro voltou a ser confiado com pessoas preciosas.',
        heartQuestion: 'Você acredita que Deus ainda tem propósito para você depois dos seus erros?',
      },
    ],
  },
  {
    id: 'persp-act-2-pentecostes',
    reference: 'Atos 2:1–18',
    chapterId: 'act-2',
    title: 'Pentecostes: línguas de fogo e unidade',
    bookGroup: 'Atos',
    scene:
      'Na festa de Pentecostes, o Espírito Santo desce sobre homens e mulheres reunidos em oração, e cada povo ouve as maravilhas de Deus em sua própria língua.',
    centralTruth:
      'O Espírito Santo não vem para dividir ou criar elitismo — Ele capacita pessoas comuns a anunciar Jesus a todos os povos.',
    xpReward: 25,
    angles: [
      {
        id: 'a2-a1',
        label: 'Oração perseverante prepara o terreno',
        lens: 'Comunhão',
        insight:
          'Eles estavam “reunidos no mesmo lugar” em oração e unidade antes do vento soprar.',
        heartQuestion: 'Como você pode cultivar unidade genuína com sua comunidade local?',
      },
      {
        id: 'a2-a2',
        label: 'Reversão de Babel',
        lens: 'Missão global',
        insight:
          'Se em Babel o orgulho confundiu as línguas, em Pentecostes o Espírito conectou nações diferentes pelo evangelho.',
        heartQuestion: 'Como a mensagem de Cristo pode alcançar culturas diferentes perto de você?',
      },
      {
        id: 'a2-a3',
        label: 'Derramado sobre todos',
        lens: 'Inclusão',
        insight:
          'Filhos, filhas, jovens e velhos: o Espírito capacita toda geração, não apenas especialistas.',
        heartQuestion: 'Qual dom simples você já pode colocar a serviço hoje?',
      },
      {
        id: 'a2-a4',
        label: 'Experiência ancorada na Palavra',
        lens: 'Equilíbrio pentecostal',
        insight:
          'Logo após o derramamento, Pedro abriu o profeta Joel para explicar tudo pelas Escrituras.',
        heartQuestion: 'Você busca sempre unir fervor espiritual e fidelidade bíblica?',
      },
    ],
  },
  {
    id: 'persp-rom-8-28',
    reference: 'Romanos 8:28–39',
    chapterId: 'rom-8',
    title: 'Todas as coisas cooperam para o bem',
    bookGroup: 'Cartas Paulinas',
    scene:
      'Paulo escreve para cristãos enfrentando dor e perseguição, garantindo que nada pode separá-los do amor de Deus em Cristo.',
    centralTruth:
      'Nem tudo o que acontece é bom, mas Deus tece até as dores para moldar você à imagem de Jesus.',
    xpReward: 25,
    angles: [
      {
        id: 'r8-a1',
        label: 'O “bem” é parecer-se com Cristo',
        lens: 'Propósito',
        insight:
          'O versículo seguinte (Romanos 8:29) explica o bem: ser transformado à imagem do Filho — não apenas conforto imediato.',
        heartQuestion: 'Como uma dificuldade recente está formando caráter em você?',
      },
      {
        id: 'r8-a2',
        label: 'Segurança inabalável',
        lens: 'Identidade',
        insight:
          'Tribulação, angústia ou futuro incerto: nada consegue romper o amor de Deus em Cristo Jesus (Romanos 8:38–39).',
        heartQuestion: 'Qual medo diminui quando você crê que nada pode separá-lo desse amor?',
      },
      {
        id: 'r8-a3',
        label: 'Deus trabalha mesmo nos bastidores',
        lens: 'Providência',
        insight:
          '“Cooperam” fala de um trabalho conjunto e contínuo. Deus não desperdiça lágrimas nem recomeços.',
        heartQuestion: 'Você consegue confiar na obra silenciosa de Deus enquanto ainda não vê o resultado?',
      },
      {
        id: 'r8-a4',
        label: 'Sem condenação, com esperança',
        lens: 'Graça',
        insight:
          'Romanos 8 abre com “nenhuma condenação” e fecha com “nenhuma separação”. Isso é paz para caminhar firme.',
        heartQuestion: 'Você tem vivido mais pela culpa ou pela graça?',
      },
    ],
  },
  {
    id: 'persp-1co-13-amor',
    reference: '1 Coríntios 13:1–13',
    chapterId: '1co-13',
    title: 'O caminho mais excelente do amor',
    bookGroup: 'Cartas Paulinas',
    scene:
      'Entre os capítulos sobre dons espirituais (12 e 14), Paulo coloca o hino do amor ágape como critério eterno de todo serviço.',
    centralTruth:
      'Dons e conhecimento edificam apenas quando caminham vestidos de paciência, bondade e humildade.',
    xpReward: 25,
    angles: [
      {
        id: 'c13-a1',
        label: 'Sem amor, talento faz barulho vazio',
        lens: 'Motivação',
        insight:
          'Até línguas de anjos e fé que move montes perdem sentido sem amor (1 Coríntios 13:1–3).',
        heartQuestion: 'O que motiva seus serviços hoje: cuidado com pessoas ou aprovação?',
      },
      {
        id: 'c13-a2',
        label: 'Amor descrito em verbos reais',
        lens: 'Prática diária',
        insight:
          'É paciente, não inveja, não se orgulha, não guarda rancor. Amor bíblico se prova nos dias comuns.',
        heartQuestion: 'Qual dessas qualidades do amor você quer praticar com alguém hoje?',
      },
      {
        id: 'c13-a3',
        label: 'Humildade no conhecimento',
        lens: 'Sabedoria',
        insight:
          '“Em parte conhecemos” (1 Coríntios 13:9). Quanto mais aprendemos a Bíblia, mais humildes precisamos ficar.',
        heartQuestion: 'Seu estudo bíblico está gerando mais ternura ou mais discussões?',
      },
      {
        id: 'c13-a4',
        label: 'O que nunca passa',
        lens: 'Eternidade',
        insight:
          'Fé, esperança e amor permanecem — e o amor é o maior porque atravessa a eternidade.',
        heartQuestion: 'Você está investindo energia no que vai durar para sempre?',
      },
    ],
  },
  {
    id: 'persp-php-2-esvaziamento',
    reference: 'Filipenses 2:5–11',
    chapterId: 'php-2',
    title: 'A mente de Cristo: descer para servir',
    bookGroup: 'Cartas Paulinas',
    scene:
      'Paulo canta um dos hinos cristãos mais antigos sobre Jesus, que sendo Deus não se apegou a privilégios, mas assumiu forma de servo até a cruz.',
    centralTruth:
      'O caminho da verdadeira grandeza em Cristo nunca é empurrar os outros para baixo — é amar com humildade.',
    xpReward: 25,
    angles: [
      {
        id: 'p2-a1',
        label: 'Abrir mão de privilégios por amor',
        lens: 'Kenosis',
        insight:
          'Jesus renunciou ao uso egoísta da glória para chegar perto de nós. Isso redefine como usamos nossos próprios direitos.',
        heartQuestion: 'Que direito ou razão você poderia ceder hoje para preservar a paz?',
      },
      {
        id: 'p2-a2',
        label: 'Obediência até o fim',
        lens: 'Entrega',
        insight:
          'A humildade de Cristo não foi pose — foi obediência confiante ao Pai em toda circunstância.',
        heartQuestion: 'Existe uma escolha simples de obediência diante de você nesta semana?',
      },
      {
        id: 'p2-a3',
        label: 'Exaltado pelo Pai, não por si',
        lens: 'Confiança',
        insight:
          'Quem se humilha diante de Deus não precisa se autopromover. O Pai honra no tempo certo.',
        heartQuestion: 'Você descansa sabendo que Deus vê o bem feito em segredo?',
      },
      {
        id: 'p2-a4',
        label: 'Teologia que cura divisões',
        lens: 'Unidade da igreja',
        insight:
          'Paulo escreveu esse hino profundo para resolver um pequeno atrito entre irmãos em Filipos. Doutrina alta serve à vida prática.',
        heartQuestion: 'O que você aprende sobre Jesus tem ajudado você a amar melhor as pessoas?',
      },
    ],
  },
  {
    id: 'persp-heb-12-corrida',
    reference: 'Hebreus 12:1–3',
    chapterId: 'heb-12',
    title: 'Correr a corrida olhando para Jesus',
    bookGroup: 'Cartas Gerais',
    scene:
      'Cercados pela nuvem de testemunhas do capítulo 11, os leitores são convidados a tirar o peso excessivo e correr com perseverança olhando firmemente para Cristo.',
    centralTruth:
      'A fé não é uma corrida de velocidade de um dia — é uma maratona guiada pelos olhos fixos em Jesus.',
    xpReward: 25,
    angles: [
      {
        id: 'h12-a1',
        label: 'Largar pesos que não são pecado, mas atrasam',
        lens: 'Foco',
        insight:
          'Hebreus separa “peso” e “pecado”. Nem tudo que nos atrasa é errado — às vezes é apenas excesso de distração ou ansiedade.',
        heartQuestion: 'Que peso desnecessário você pode deixar no chão hoje para caminhar mais leve?',
      },
      {
        id: 'h12-a2',
        label: 'Olhar para o Autor e Consumador',
        lens: 'Perseverança',
        insight:
          'Quem começou a boa obra também a completa. Fixar o olhar em Jesus renova o ânimo quando as pernas cansam.',
        heartQuestion: 'O que costuma tirar seus olhos de Cristo nos dias difíceis?',
      },
      {
        id: 'h12-a3',
        label: 'Você não corre sozinho',
        lens: 'Comunidade',
        insight:
          'Uma nuvem de testemunhas — homens e mulheres imperfeitos que confiaram em Deus — já percorreu essa estrada.',
        heartQuestion: 'Qual história bíblica mais encoraja você a não desistir?',
      },
      {
        id: 'h12-a4',
        label: 'A alegria que sustentou a cruz',
        lens: 'Propósito eterno',
        insight:
          'Pela alegria que lhe estava proposta, Jesus suportou a dor. Ver o horizonte eterno dá sentido às lutas presentes.',
        heartQuestion: 'Que promessa futura traz força para o passo de hoje?',
      },
    ],
  },
];

const BOOK_NAME_FROM_ID: Record<string, string> = {
  mat: 'Mateus', mrk: 'Marcos', luk: 'Lucas', jhn: 'João', act: 'Atos',
  rom: 'Romanos', '1co': '1 Coríntios', '2co': '2 Coríntios', gal: 'Gálatas',
  eph: 'Efésios', php: 'Filipenses', col: 'Colossenses', '1th': '1 Tessalonicenses',
  '2th': '2 Tessalonicenses', '1ti': '1 Timóteo', '2ti': '2 Timóteo', tit: 'Tito',
  phm: 'Filemom', heb: 'Hebreus', jas: 'Tiago', '1pe': '1 Pedro', '2pe': '2 Pedro',
  '1jn': '1 João', '2jn': '2 João', '3jn': '3 João', jud: 'Judas', rev: 'Apocalipse',
};

const enrichedFlagship: MessagePerspective[] = FLAGSHIP_PERSPECTIVES.map((p, idx) => {
  const bId = p.chapterId.split('-')[0];
  const themes = ['Graça e Cuidado', 'Liderança e Serviço', 'Perdão e Reconciliação', 'Fé em Meio à Crise', 'Missões e Testemunho', 'Obra do Espírito Santo'];
  return {
    ...p,
    testament: 'NT' as const,
    bookId: bId,
    bookName: BOOK_NAME_FROM_ID[bId] ?? p.bookGroup,
    theme: p.id === 'persp-jhn-13-lava-pes' ? 'Graça e Cuidado' : themes[idx % themes.length],
    focusTag: 'Destaque editorial',
    placeId: p.id === 'persp-jhn-13-lava-pes' ? 'jerusalem' : p.id === 'persp-jhn-4-samaritana' ? 'samaria' : undefined,
  };
});

export const MESSAGE_PERSPECTIVES: MessagePerspective[] = [
  ...enrichedFlagship,
  ...generateCanonicalPerspectives(),
];
