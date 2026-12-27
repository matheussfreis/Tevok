import { EXTRA_LAB_STUDIES } from './bibleLabExtra';
import { LAB_STUDIES_V040 } from './bibleLabV040';
import { LAB_STUDIES_V046 } from './bibleLabV046';

export type LabCategoryId =
  | 'passagens'
  | 'personagens'
  | 'temas_teologicos'
  | 'contexto_aplicacao';

export type LabDifficulty = 'Essencial' | 'Intermediário' | 'Avançado';

export const LAB_DIFFICULTIES: readonly ('Todas' | LabDifficulty)[] = [
  'Todas',
  'Essencial',
  'Intermediário',
  'Avançado',
];

export interface LabStudy {
  id: string;
  chapterId: string;
  reference: string;
  bookName: string;
  testament: 'AT' | 'NT';
  category: LabCategoryId;
  categoryLabel: string;
  difficulty?: LabDifficulty;
  title: string;
  summary: string;
  readingMinutes: number;
  focalVerse: string;
  /** Explicit separation: observable biblical text facts */
  biblicalTextObservation: string;
  /** Explicit separation: historical, geographic & literary background */
  historicalCulturalContext: string;
  /** Explicit separation: balanced theological interpretation */
  theologicalInterpretation: string;
  /** Explicit separation: honest, grounded practical application */
  practicalApplication: string;
  levels: Array<{ level: number; name: string; content: string }>;
  themeTree: {
    root: string;
    branches: Array<{ label: string; insight: string; children: string[] }>;
  };
  reflectionQuestions: string[];
  deepeningGuide: string[];
  connectedRefs: string[];
}

export const LAB_CATEGORIES: Array<{ id: 'all' | LabCategoryId; label: string }> = [
  { id: 'all', label: 'Todos os estudos' },
  { id: 'passagens', label: 'Livros e Passagens' },
  { id: 'personagens', label: 'Personagens Bíblicos' },
  { id: 'temas_teologicos', label: 'Temas Teológicos' },
  { id: 'contexto_aplicacao', label: 'Contexto e Aplicação' },
];

export const LAB_STUDIES: LabStudy[] = [
  {
    id: 'lab-jhn-4-7',
    chapterId: 'jhn-4',
    reference: 'João 4:7–26',
    bookName: 'João',
    testament: 'NT',
    category: 'passagens',
    categoryLabel: 'Livros e Passagens',
    title: 'O pedido de água e a quebra de barreiras',
    summary: 'Como Jesus inicia um diálogo pastoral em Sicar superando barreiras étnicas, religiosas e sociais.',
    readingMinutes: 6,
    focalVerse: '“Veio uma mulher de Samaria tirar água. Disse-lhe Jesus: Dá-me de beber.”',
    biblicalTextObservation:
      'O texto relata que Jesus, cansado da viagem ao meio-dia, sentou-se junto ao poço de Jacó em Sicar, enquanto os discípulos compravam alimento. Ao chegar uma mulher samaritana, Jesus toma a iniciativa pedindo água e conduz a conversa até a verdadeira adoração em espírito e em verdade (Jo 4:6–24).',
    historicalCulturalContext:
      'A tensão entre judeus e samaritanos remontava ao período pós-exílico e ao santuário rival no Monte Gerizim (cf. 2 Rs 17; Ed 4). Além disso, convenções sociais desencorajavam mestres judeus a dialogar publicamente com mulheres desconhecidas e compartilhar recipientes com samaritanos.',
    theologicalInterpretation:
      'O episódio une a humanidade real de Jesus (sede e cansaço) à Sua missão messiânica inclusiva. A verdadeira adoração não fica restrita a um monte geográfico específico, mas realiza-se por meio da verdade revelada em Cristo e da atuação viva do Espírito Santo.',
    practicalApplication:
      'O testemunho cristão saudável começa com escuta respeitosa e disposição para dialogar com pessoas frequentemente ignoradas, evitando postura de superioridade religiosa.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Três fatos simples abrem a cena: uma mulher vem de Samaria, busca água ao meio-dia e Jesus inicia o diálogo pedindo algo básico (“Dá-me de beber”).' },
      { level: 2, name: 'Contexto imediato', content: 'Os versículos 6 e 8 mostram Jesus cansado e sozinho enquanto os discípulos estão na cidade. O encontro prepara o anúncio de que os campos já estão prontos para a colheita (v. 35).' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Havia rivalidade antiga entre judeus e samaritanos e normas sociais rígidas sobre contato com estrangeiros. O pedido de Jesus rompe essas barreiras sem minimizar a verdade.' },
      { level: 4, name: 'Contexto geográfico', content: 'Sicar ficava no vale entre os montes Ebal e Gerizim, rota central entre a Judeia e a Galileia. Passar por Samaria era o caminho mais curto, embora evitado por muitos peregrinos.' },
      { level: 5, name: 'Investigação linguística', content: 'O contraste entre água comum e hydōr zōn (“água viva / corrente”) cria uma ponte literária característica do Evangelho de João.' },
      { level: 6, name: 'Interpretação teológica', content: 'Revela Jesus como o Messias prometido (v. 26) cuja graça restaura dignidade e antecipa a missão transcultural de Atos 1:8.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Comunicar o evangelho envolve humildade, empatia e clareza bíblica centrada em Cristo.' },
    ],
    themeTree: {
      root: 'João 4:7–26',
      branches: [
        { label: 'Mulher samaritana', insight: 'De isolada ao meio-dia a anunciadora na cidade (v. 28–30).', children: ['Dignidade restaurada', 'Testemunho local'] },
        { label: 'Adoração verdadeira', insight: 'Em espírito e em verdade, acima de disputas geográficas.', children: ['Monte Gerizim vs. Jerusalém', 'Sinceridade espiritual'] },
        { label: 'Barreiras culturais', insight: 'O amor de Cristo atravessa divisões históricas.', children: ['Missões transculturais', 'Unidade da Igreja'] },
        { label: 'Humanidade de Jesus', insight: 'Cansaço e sede reais aproximam o Salvador dos que sofrem.', children: ['Compaixão (Hb 4:15)', 'Diálogo acessível'] },
      ],
    },
    reflectionQuestions: [
      'Quais barreiras culturais ou preconceitos ainda dificultam o diálogo cristão hoje?',
      'Como Jesus combina acolhimento genuíno com verdade honesta nos versículos 16–18?',
      'O que muda na prática quando entendemos a adoração “em espírito e em verdade”?',
    ],
    deepeningGuide: [
      'Compare João 3 (Nicodemos, mestre judeu à noite) com João 4 (mulher samaritana ao meio-dia).',
      'Leia 2 Reis 17:24–41 para entender a origem histórica da tensão samaritana.',
      'Observe no Atlas Bíblico a localização de Siquém/Sicar entre a Judeia e a Galileia.',
    ],
    connectedRefs: ['2 Reis 17:24', 'Jeremias 2:13', 'Atos 1:8', 'Gálatas 3:28'],
  },
  {
    id: 'lab-act-2-4',
    chapterId: 'act-2',
    reference: 'Atos 2:1–18',
    bookName: 'Atos',
    testament: 'NT',
    category: 'passagens',
    categoryLabel: 'Livros e Passagens',
    title: 'Pentecostes: Espírito, Escritura e missão às nações',
    summary: 'O derramamento do Espírito em Jerusalém, a explicação de Pedro à luz de Joel e o nascimento missionário da Igreja.',
    readingMinutes: 6,
    focalVerse: '“E todos foram cheios do Espírito Santo, e começaram a falar noutras línguas...”',
    biblicalTextObservation:
      'Reunidos no dia de Pentecostes em Jerusalém, os discípulos ouvem um som semelhante a vento impetuoso, veem línguas como de fogo pousando sobre cada um e falam em idiomas compreendidos por peregrinos de diversas regiões. Pedro levanta-se e explica o evento citando Joel 2:28–32 e proclamando a ressurreição de Jesus.',
    historicalCulturalContext:
      'Pentecostes (Shavuot, 50 dias após a Páscoa) era uma das três festas de peregrinação judaicas, trazendo judeus e prosélitos da Mesopotâmia, Egito, Ásia Menor e Roma para Jerusalém (At 2:9–11).',
    theologicalInterpretation:
      'O derramamento do Espírito cumpre a promessa profética de Joel e a palavra de Jesus em Atos 1:8. Na compreensão pentecostal-batista, a ação do Espírito capacita homens e mulheres para o testemunho, sempre harmonizada com a pregação fiel das Escrituras e centralizada em Cristo.',
    practicalApplication:
      'Buscar renovação espiritual não se separa do estudo bíblico nem do amor ao próximo: a plenitude do Espírito gera comunhão, coragem testemunhal e serviço ético.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Os termos coletivos (“todos juntos”, “toda a casa”, “sobre cada um”) mostram que o derramamento alcançou toda a comunidade reunida.' },
      { level: 2, name: 'Contexto imediato', content: 'Atos 2 responde diretamente à instrução de Atos 1:4–8: esperar a promessa do Pai para testemunhar até os confins da terra.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'A presença de peregrinos de mais de quinze regiões criou um auditório multilíngue imediato para o evangelho.' },
      { level: 4, name: 'Contexto geográfico', content: 'Jerusalém é o ponto de partida de onde a mensagem se expande para Judeia, Samaria e todo o Mediterrâneo.' },
      { level: 5, name: 'Investigação linguística', content: 'O verbo grego eplēsthēsan (“foram cheios”) expressa capacitação ativa pelo Espírito para proclamação.' },
      { level: 6, name: 'Interpretação teológica', content: 'Enquanto Babel dispersou idiomas pela soberba humana, Pentecostes reúne povos distintos para ouvir as grandezas de Deus.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Vida cheia do Espírito une fervor devocional, clareza bíblica e compromisso missionário.' },
    ],
    themeTree: {
      root: 'Atos 2:1–18',
      branches: [
        { label: 'Sinais e Escritura', insight: 'Pedro interpreta os sinais imediatamente à luz de Joel 2 e dos Salmos.', children: ['Joel 2:28–32', 'Pregação expositiva'] },
        { label: 'Missão universal', insight: 'Cada nação ouve as obras de Deus em sua própria língua.', children: ['Contraste com Babel', 'Tradução da Bíblia'] },
        { label: 'Comunidade transformada', insight: 'Os versículos 42–47 mostram perseverança na doutrina, comunhão e generosidade.', children: ['Doutrina apostólica', 'Partir do pão e oração'] },
      ],
    },
    reflectionQuestions: [
      'Por que Pedro recorre imediatamente às Escrituras do Antigo Testamento para explicar o Pentecostes?',
      'Como Atos 2:42–47 descreve os frutos práticos de uma igreja cheia do Espírito?',
      'De que maneira podemos unir fervor espiritual e fidelidade bíblica no dia a dia?',
    ],
    deepeningGuide: [
      'Compare Gênesis 11:1–9 (Babel) com Atos 2:5–12 (Pentecostes).',
      'Leia Joel 2:28–32 no Antigo Testamento e observe como Pedro aplica o texto em Atos 2:16–21.',
      'Estude os quatro pilares comunitários descritos em Atos 2:42.',
    ],
    connectedRefs: ['Gênesis 11:1–9', 'Joel 2:28–32', 'Atos 1:8', '1 Coríntios 12:7'],
  },
  {
    id: 'lab-rom-8-28',
    chapterId: 'rom-8',
    reference: 'Romanos 8:28–30',
    bookName: 'Romanos',
    testament: 'NT',
    category: 'passagens',
    categoryLabel: 'Livros e Passagens',
    title: 'Propósito divino e esperança em meio ao sofrimento',
    summary: 'Leitura cuidadosa de Romanos 8:28 no seu contexto real de fragilidade, oração do Espírito e transformação à imagem de Cristo.',
    readingMinutes: 5,
    focalVerse: '“Sabemos que todas as coisas cooperam para o bem daqueles que amam a Deus...”',
    biblicalTextObservation:
      'Paulo escreve que todas as coisas cooperam juntas para o bem dos que amam a Deus e são chamados segundo o Seu propósito, definindo logo no versículo 29 qual é esse propósito: sermos conformados à imagem de Seu Filho.',
    historicalCulturalContext:
      'A carta foi redigida provavelmente em Corinto (c. 57 d.C.) para uma igreja mista de judeus e gentios em Roma, vivendo sob o Império Romano e sujeita a tensões sociais e perseguições.',
    theologicalInterpretation:
      'O versículo não afirma que todo mal seja bom em si mesmo, nem promete conforto material automático. Ele assegura a soberania providencial de Deus, que atua inclusive através de aflições para amadurecer o caráter dos fiéis à semelhança de Cristo.',
    practicalApplication:
      'Em tempos difíceis, evitar clichês simplistas ajuda a acolher quem sofre com verdade: a esperança cristã reconhece a dor real enquanto confia na fidelidade de Deus.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'O texto distingue “todas as coisas cooperam para o bem” de “todas as coisas são boas”. O bem é definido no v. 29.' },
      { level: 2, name: 'Contexto imediato', content: 'Os vv. 18–27 tratam dos sofrimentos do tempo presente, do gemido da criação e da intercessão do Espírito em nossas fraquezas.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Cristãos em Roma enfrentavam instabilidade civil (como a expulsão sob Cláudio) e precisavam de esperança sólida.' },
      { level: 4, name: 'Contexto geográfico', content: 'Carta enviada de Corinto por meio de Febe, diaconisa de Cencreia (Rm 16:1).' },
      { level: 5, name: 'Investigação linguística', content: 'O verbo grego synergei (“trabalha juntamente / coopera”) indica ação coordenada em direção a um fim redentor.' },
      { level: 6, name: 'Interpretação teológica', content: 'O bem maior segundo o v. 29 não é facilidade imediata, mas conformidade ao caráter de Jesus Cristo.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Confiar na providência de Deus fortalece a perseverança sem negar a realidade das lágrimas.' },
    ],
    themeTree: {
      root: 'Romanos 8:28–30',
      branches: [
        { label: 'Soberania e providência', insight: 'Deus conduz a história redentora mesmo quando circunstâncias são duras.', children: ['Gênesis 50:20', 'Romanos 8:35–39'] },
        { label: 'Conformidade a Cristo', insight: 'O versículo 29 esclarece o objetivo final do “bem”.', children: ['Santificação', 'Maturidade espiritual'] },
        { label: 'Intercessão do Espírito', insight: 'Nos vv. 26–27 o Espírito auxilia quando não sabemos orar.', children: ['Oração sincera', 'Consolo divino'] },
      ],
    },
    reflectionQuestions: [
      'Por que ler Romanos 8:28 junto com o versículo 29 evita interpretações superficiais?',
      'Como o paralelo com José em Gênesis 50:20 ilumina o sentido de Deus transformar o mal em bem?',
      'Como podemos consolar alguém em sofrimento com fidelidade bíblica e sensibilidade?',
    ],
    deepeningGuide: [
      'Leia todo o capítulo 8 de Romanos de uma só vez para acompanhar a linha de raciocínio de Paulo.',
      'Compare Romanos 8:28–39 com Gênesis 50:20 e Tiago 1:2–4.',
    ],
    connectedRefs: ['Gênesis 50:20', 'Romanos 8:18–27', 'Romanos 8:35–39', 'Tiago 1:2–4'],
  },
  {
    id: 'lab-psa-23-1',
    chapterId: 'psa-23',
    reference: 'Salmo 23:1–6',
    bookName: 'Salmos',
    testament: 'AT',
    category: 'passagens',
    categoryLabel: 'Livros e Passagens',
    title: 'O Pastor fiel no vale de sombra escura',
    summary: 'A mudança literária de “Ele” para “Tu” no centro do Salmo 23 e o significado de confiança bíblica.',
    readingMinutes: 5,
    focalVerse: '“Ainda que eu ande pelo vale da sombra da morte, não temerei mal algum, porque tu estás comigo.”',
    biblicalTextObservation:
      'O salmo usa duas metáforas principais para descrever o cuidado do Senhor: o Pastor que guia, restaura e protege (vv. 1–4) e o Anfitrião generoso que prepara uma mesa e acolhe com bondade e misericórdia (vv. 5–6).',
    historicalCulturalContext:
      'Na Judeia antiga, pastores conduziam rebanhos por ravinas estreitas e sombreadas entre Belém e o deserto da Judeia, usando o bordão (defesa contra predadores) e o cajado (orientação das ovelhas).',
    theologicalInterpretation:
      'A coragem do salmista não nasce da ausência de vales escuros, mas da presença pessoal do Senhor. No Novo Testamento, Jesus aplica diretamente essa imagem a Si mesmo ao declarar: “Eu sou o bom pastor” (Jo 10:11).',
    practicalApplication:
      'Nos momentos de incerteza, a oração passa da teoria sobre Deus (“Ele”) para o relacionamento direto com Deus (“Tu estás comigo”).',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Nos vv. 1–3 o salmista fala de Deus na 3ª pessoa (“Ele me faz repousar”); no v. 4, ao entrar no vale, muda para a 2ª pessoa (“Tu estás comigo”).' },
      { level: 2, name: 'Contexto imediato', content: 'O Salmo 23 fica entre o lamento messiânico do Salmo 22 e o cântico do Rei da Glória no Salmo 24.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Unção da cabeça com óleo e cálice transbordante eram gestos clássicos de hospitalidade e proteção no Antigo Oriente.' },
      { level: 4, name: 'Contexto geográfico', content: 'Os vales áridos ao redor de Belém e do deserto da Judeia exigiam guia atento para encontrar pastos e águas tranquilas.' },
      { level: 5, name: 'Investigação linguística', content: 'O termo hebraico hesed (“misericórdia / bondade fiel”, v. 6) expressa amor leal de aliança que “persegue/acompanha” o fiel.' },
      { level: 6, name: 'Interpretação teológica', content: 'Aponta para Cristo, o Bom Pastor que dá a vida pelas ovelhas (Jo 10:11) e garante comunhão eterna.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Descansar no cuidado de Deus reduz a ansiedade e renova a fidelidade cotidiana.' },
    ],
    themeTree: {
      root: 'Salmo 23',
      branches: [
        { label: 'Presença no vale', insight: 'A fé madura não nega o perigo; confia na companhia do Pastor.', children: ['Mudança para “Tu”', 'Bordão e cajado'] },
        { label: 'Hesed (amor leal)', insight: 'Bondade e misericórdia acompanham todos os dias.', children: ['Fidelidade da aliança', 'Esperança eterna'] },
        { label: 'Cumprimento em Cristo', insight: 'Jesus assume o título de Bom Pastor no Evangelho de João.', children: ['João 10:11–14', '1 Pedro 5:4'] },
      ],
    },
    reflectionQuestions: [
      'O que chama sua atenção na mudança de “Ele” para “Tu” exatamente no versículo 4?',
      'Como o conceito de “nada me faltará” se relaciona com contentamento e não com luxo?',
      'De que maneira lembrar da presença do Pastor muda sua resposta diante do medo?',
    ],
    deepeningGuide: [
      'Leia os Salmos 22, 23 e 24 em sequência e observe o arco literário.',
      'Compare o Salmo 23 com Ezequiel 34 e João 10:1–18.',
    ],
    connectedRefs: ['Ezequiel 34:11–16', 'João 10:11–14', 'Hebreus 13:20'],
  },
  {
    id: 'lab-mat-5-3',
    chapterId: 'mat-5',
    reference: 'Mateus 5:3–12',
    bookName: 'Mateus',
    testament: 'NT',
    category: 'passagens',
    categoryLabel: 'Livros e Passagens',
    title: 'As Bem-Aventuranças e a ética do Reino',
    summary: 'O retrato do discípulo segundo Jesus no Sermão do Monte: humildade, fome de justiça, misericórdia e paz.',
    readingMinutes: 6,
    focalVerse: '“Bem-aventurados os humildes de espírito, porque deles é o reino dos céus.”',
    biblicalTextObservation:
      'Mateus 5:3–12 reúne oito declarações de bem-aventurança pronunciadas por Jesus aos discípulos no monte, descrevendo características interiores e promessas ligadas ao Reino dos Céus.',
    historicalCulturalContext:
      'No século I, muitos esperavam um Messias militar que derrubasse Roma pela força. Jesus apresenta um Reino com valores contraculturais fundamentados na mansidão, pureza de coração e reconciliação.',
    theologicalInterpretation:
      'As bem-aventuranças não são uma lista de méritos para comprar a salvação, mas a descrição da vida transformada pela graça daqueles que já pertencem ao Reino de Deus.',
    practicalApplication:
      'Seguir Jesus na prática envolve cultivar humildade espiritual, praticar misericórdia concreta e agir como pacificador em casa, no trabalho e na comunidade.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'A primeira (v. 3) e a oitava (v. 10) bem-aventuranças terminam no tempo presente: “deles É o reino dos céus”, formando uma moldura literária.' },
      { level: 2, name: 'Contexto imediato', content: 'Abre o Sermão do Monte (Mt 5–7), seguido diretamente pela vocação dos discípulos como sal da terra e luz do mundo (vv. 13–16).' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Em uma sociedade marcada por honra pública e domínio imperial, exaltar mansos e pacificadores soava profundamente surpreendente.' },
      { level: 4, name: 'Contexto geográfico', content: 'Região montanhosa junto ao norte do Mar da Galileia, onde multidões acompanhavam o ensino de Jesus.' },
      { level: 5, name: 'Investigação linguística', content: 'Makários (“bem-aventurado / abençoado”) indica plenitude aprovada por Deus, muito além de euforia passageira.' },
      { level: 6, name: 'Interpretação teológica', content: 'Ecoa Isaías 61:1–3, apresentando Jesus como o Rei que inaugura a restauração prometida pelos profetas.' },
      { level: 7, name: 'Síntese e aplicação', content: 'O caráter do discípulo reflete os valores do Reino antes mesmo das palavras.' },
    ],
    themeTree: {
      root: 'Mateus 5:3–12',
      branches: [
        { label: 'Humildade de espírito', insight: 'Reconhecer total dependência da graça de Deus.', children: ['Contraste com autossuficiência', 'Porta do Reino'] },
        { label: 'Misericórdia e justiça', insight: 'A fé autêntica anseia por retidão e compaixão prática.', children: ['Fome de justiça', 'Pacificadores'] },
        { label: 'Perseverança', insight: 'Fidelidade mesmo diante de incompreensão ou perseguição.', children: ['Testemunho firme', 'Esperança eterna'] },
      ],
    },
    reflectionQuestions: [
      'Qual diferença existe entre “humilde de espírito” e baixa autoestima?',
      'Qual das bem-aventuranças mais desafia sua rotina nesta semana?',
      'Como ser pacificador sem se omitir diante da injustiça?',
    ],
    deepeningGuide: [
      'Compare Mateus 5:3–12 com Isaías 61:1–3 e Lucas 6:20–26.',
      'Leia Mateus 5:13–16 logo em seguida para ver o impacto público das bem-aventuranças.',
    ],
    connectedRefs: ['Isaías 61:1–3', 'Salmo 37:11', 'Lucas 6:20–26'],
  },
  {
    id: 'lab-isa-53-5',
    chapterId: 'isa-53',
    reference: 'Isaías 52:13–53:12',
    bookName: 'Isaías',
    testament: 'AT',
    category: 'passagens',
    categoryLabel: 'Livros e Passagens',
    title: 'O Servo Sofredor e o elo entre os dois Testamentos',
    summary: 'O quarto cântico do Servo em Isaías e como o Novo Testamento reconhece nele a obra redentora de Jesus.',
    readingMinutes: 6,
    focalVerse: '“Mas ele foi traspassado pelas nossas transgressões e moído pelas nossas iniquidades...”',
    biblicalTextObservation:
      'O poema inicia com o anúncio da exaltação do Servo (Is 52:13), descreve Sua rejeição e sofrimento vicário em favor de outros (Is 53:3–9) e conclui com Sua vindicação e fruto duradouro (Is 53:10–12).',
    historicalCulturalContext:
      'Escrito no horizonte da mensagem consoladora de Isaías 40–55 para um povo ferido pelo exílio, o texto mostra que a redenção definitiva de Deus não viria por violência imperial, mas por entrega redentora.',
    theologicalInterpretation:
      'O Novo Testamento cita repetidamente Isaías 53 para explicar a cruz de Cristo (At 8:32–35; 1 Pe 2:22–25; Mt 8:17), destacando a substituição redentora e a reconciliação com Deus.',
    practicalApplication:
      'Contemplar o custo da redenção inspira gratidão humilde, abandono da culpa perdoada e amor disposto a servir.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Os pronomes contrastam continuamente “Ele” (o Servo inocente) e “nós” (os culpados alcançados pela paz).' },
      { level: 2, name: 'Contexto imediato', content: 'A passagem começa realmente em Isaías 52:13, onde a glória final do Servo já é anunciada antes da descrição da dor.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Na linguagem sacrificial de Israel, a expressão “oferta pela culpa” (asham, v. 10) remetia diretamente a Levítico.' },
      { level: 4, name: 'Contexto geográfico', content: 'Proferido em Judá/Jerusalém, mas lido séculos depois na estrada deserta de Gaza pelo oficial etíope em Atos 8.' },
      { level: 5, name: 'Investigação linguística', content: 'Shalom (“paz / integridade restaurada”, v. 5) descreve reconciliação plena com Deus.' },
      { level: 6, name: 'Interpretação teológica', content: 'Filipe parte exatamente deste texto em Atos 8:35 para anunciar Jesus ao eunuco etíope.' },
      { level: 7, name: 'Síntese e aplicação', content: 'A cruz é o centro da unidade bíblica entre Antigo e Novo Testamento.' },
    ],
    themeTree: {
      root: 'Isaías 53',
      branches: [
        { label: 'Entrega vicária', insight: 'O inocente carrega as dores e transgressões de muitos.', children: ['1 Pedro 2:24', '2 Coríntios 5:21'] },
        { label: 'Unidade AT–NT', insight: 'Um dos textos proféticos mais citados pelos apóstolos.', children: ['Atos 8:32–35', 'Marcos 10:45'] },
        { label: 'Vindicação final', insight: 'O poema termina em vitória, luz e justificação (vv. 10–12).', children: ['Ressurreição', 'Intercessão de Cristo'] },
      ],
    },
    reflectionQuestions: [
      'Por que começar a leitura em Isaías 52:13 enriquece a compreensão do capítulo 53?',
      'Como Atos 8:26–39 mostra a importância de ler o Antigo Testamento à luz de Cristo?',
      'Que impacto o amor sacrificial do Servo produz em nossa forma de perdoar os outros?',
    ],
    deepeningGuide: [
      'Leia Isaías 52:13–53:12 lado a lado com 1 Pedro 2:21–25.',
      'Releia Atos 8:26–39 observando a pergunta do eunuco etíope e a resposta de Filipe.',
    ],
    connectedRefs: ['Atos 8:32–35', '1 Pedro 2:22–25', 'Marcos 10:45', 'Romanos 4:25'],
  },
  {
    id: 'lab-gen-12-1',
    chapterId: 'gen-12',
    reference: 'Gênesis 12:1–3',
    bookName: 'Gênesis',
    testament: 'AT',
    category: 'personagens',
    categoryLabel: 'Personagens Bíblicos',
    title: 'Abraão: fé peregrina e bênção para todas as famílias',
    summary: 'O chamado de Abrão em Harã e o plano missionário universal de Deus desde o primeiro livro da Bíblia.',
    readingMinutes: 5,
    focalVerse: '“...e em ti serão benditas todas as famílias da terra.”',
    biblicalTextObservation:
      'Deus ordena que Abrão deixe sua terra, parentela e casa paterna rumo à terra que Lhe mostraria, prometendo fazer dele uma grande nação e abençoá-lo para que fosse bênção a todas as famílias da terra.',
    historicalCulturalContext:
      'No Antigo Oriente Próximo, segurança econômica e proteção legal dependiam profundamente do clã e da terra natal. Partir para um destino ainda não revelado representava grande vulnerabilidade.',
    theologicalInterpretation:
      'Gênesis 12 marca a resposta graciosa de Deus após a dispersão de Babel (Gn 11). Em Gálatas 3:8, Paulo interpreta essa promessa como o anúncio antecipado do evangelho alcançando todos os povos em Cristo.',
    practicalApplication:
      'Deus não abençoa Seus servos para o acúmulo egoísta, mas para que se tornem canais de bênção, justiça e testemunho para outros.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'A promessa combina chamado (“sai”), compromisso divino (“abençoar-te-ei”) e propósito (“sê tu uma bênção”).' },
      { level: 2, name: 'Contexto imediato', content: 'Segue diretamente a narrativa da Torre de Babel (Gn 11:1–9) e a genealogia de Tera em Ur e Harã.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Deixar a casa paterna significava abrir mão de herança, proteção tribal e status social estabelecido.' },
      { level: 4, name: 'Contexto geográfico', content: 'A rota percorre o Crescente Fértil: de Ur dos Caldeus até Harã e depois descendo a Siquém e Betel em Canaã.' },
      { level: 5, name: 'Investigação linguística', content: 'A raiz hebraica brk (“abençoar”) aparece cinco vezes em apenas dois versículos, enfatizando a generosidade divina.' },
      { level: 6, name: 'Interpretação teológica', content: 'A aliança abraâmica é a coluna vertebral da missão bíblica cumprida em Jesus Cristo (Mt 1:1; Gl 3:8).' },
      { level: 7, name: 'Síntese e aplicação', content: 'Fé bíblica caminha em obediência passo a passo mesmo sem ver todo o mapa de antemão.' },
    ],
    themeTree: {
      root: 'Chamado de Abraão',
      branches: [
        { label: 'Obediência pela fé', insight: 'Hebreus 11:8 destaca que Abraão partiu sem saber para onde ia.', children: ['Confiança prática', 'Vida peregrina'] },
        { label: 'Propósito universal', insight: 'A eleição de Israel sempre visou abençoar todas as nações.', children: ['Gálatas 3:8', 'Grande Comissão'] },
        { label: 'Altar e dependência', insight: 'Ao chegar em Canaã (vv. 7–8), Abraão levanta altares e invoca o Senhor.', children: ['Siquém e Betel', 'Adoração no caminho'] },
      ],
    },
    reflectionQuestions: [
      'Qual a diferença entre ser abençoado apenas para si e ser abençoado para ser bênção?',
      'Como Hebreus 11:8–10 avalia a jornada de fé de Abraão?',
      'Que passo concreto de obediência você reconhece que precisa dar hoje?',
    ],
    deepeningGuide: [
      'Trace a viagem de Abraão no módulo Atlas Bíblico (Ur → Harã → Siquém → Hebrom).',
      'Compare Gênesis 12:1–3 com Gálatas 3:6–9 e Apocalipse 7:9.',
    ],
    connectedRefs: ['Gênesis 11:31', 'Gálatas 3:8', 'Hebreus 11:8–10'],
  },
  {
    id: 'lab-rut-1-16',
    chapterId: 'rut-1',
    reference: 'Rute 1:16–18',
    bookName: 'Rute',
    testament: 'AT',
    category: 'personagens',
    categoryLabel: 'Personagens Bíblicos',
    title: 'Rute e Noemi: lealdade fiel e acolhimento redentor',
    summary: 'Como uma estrangeira viúva entra na história da redenção através de amor leal e da providência silenciosa de Deus.',
    readingMinutes: 5,
    focalVerse: '“...o teu povo é o meu povo, o teu Deus é o meu Deus.”',
    biblicalTextObservation:
      'Após perderem seus maridos em Moabe, Noemi incentiva as noras a retornarem às suas famílias. Rute, porém, escolhe acompanhar a sogra idosa até Belém, comprometendo-se com seu povo e com o Deus de Israel.',
    historicalCulturalContext:
      'Na época dos Juízes, mulheres viúvas sem filhos e estrangeiras ocupavam posição de extrema fragilidade econômica. A Lei mosaica previa o respigo nos campos (Lv 19:9–10) e o resgatador familiar (goel) para protegê-las.',
    theologicalInterpretation:
      'O livro de Rute contrasta com o caos moral de Juízes mostrando que Deus inclui estrangeiros humildes em Sua família da aliança: Rute torna-se bisavó de Davi e integra a genealogia de Jesus (Mt 1:5).',
    practicalApplication:
      'A fidelidade cotidiana nas relações familiares e o acolhimento prático ao vulnerável são expressões reais da piedade bíblica.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'O juramento de Rute abrange lugar, convivência, identidade comunitária e fé no Senhor.' },
      { level: 2, name: 'Contexto imediato', content: 'A decisão acontece num momento de luto, pobreza e fome — sem qualquer garantia humana de retorno rápido.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Moabitas tinham histórico conflituoso com Israel, tornando o acolhimento de Boaz ainda mais notável.' },
      { level: 4, name: 'Contexto geográfico', content: 'Trajeto do planalto de Moabe (leste do Mar Morto) atravessando o Jordão até Belém da Judeia.' },
      { level: 5, name: 'Investigação linguística', content: 'A narrativa ilustra o hesed (lealdade amorosa) humano refletindo o hesed de Deus, e o termo goel (“resgatador”).' },
      { level: 6, name: 'Interpretação teológica', content: 'Boaz como resgatador prefigura a graça redentora de Cristo que acolhe judeus e gentios.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Escolhas silenciosas de lealdade e compaixão têm alcance maior do que imaginamos.' },
    ],
    themeTree: {
      root: 'Lealdade de Rute',
      branches: [
        { label: 'Inclusão da graça', insight: 'Uma moabita entra na linhagem messiânica em Mateus 1:5.', children: ['Rute 4:17', 'Mateus 1:5'] },
        { label: 'Justiça prática', insight: 'As leis do respigo em Levítico 19 protegiam pobres e estrangeiros.', children: ['Cuidado com vulneráveis', 'Generosidade de Boaz'] },
        { label: 'Providência silenciosa', insight: 'Deus age através de gestos ordinários de trabalho e bondade.', children: ['Rute 2:3', 'Restauração de Noemi'] },
      ],
    },
    reflectionQuestions: [
      'O que a decisão de Rute ensina sobre compromisso além da conveniência?',
      'Como a atitude de Boaz no capítulo 2 aplica a lei bíblica com generosidade real?',
      'De que maneira podemos praticar acolhimento concreto com pessoas isoladas hoje?',
    ],
    deepeningGuide: [
      'Leia os 4 capítulos de Rute em uma única sessão (cerca de 15 minutos).',
      'Confira Levítico 19:9–10 e Deuteronômio 24:19 sobre o cuidado com o estrangeiro e a viúva.',
    ],
    connectedRefs: ['Levítico 19:9–10', 'Rute 4:13–17', 'Mateus 1:5'],
  },
  {
    id: 'lab-1ki-19-11',
    chapterId: '1ki-19',
    reference: '1 Reis 19:4–15',
    bookName: '1 Reis',
    testament: 'AT',
    category: 'personagens',
    categoryLabel: 'Personagens Bíblicos',
    title: 'Elias no Horebe: exaustão humana e o sussurro divino',
    summary: 'O cuidado físico e espiritual de Deus com um profeta exausto logo após a vitória no Monte Carmelo.',
    readingMinutes: 5,
    focalVerse: '“...e depois do fogo, um cicio tranquilo e suave.”',
    biblicalTextObservation:
      'Ameaçado por Jezabel após o confronto no Carmelo, Elias foge ao deserto, pede a morte por exaustão, recebe descanso e alimento por meio de um anjo e caminha até o Horebe, onde o Senhor se revela não no vento, terremoto ou fogo, mas num sussurro suave, renovando sua missão.',
    historicalCulturalContext:
      'No século IX a.C., sob Acabe e Jezabel, o culto a Baal pressionava violentamente os profetas fiéis no Reino do Norte. Elias sentia-se completamente sozinho.',
    theologicalInterpretation:
      'A narrativa mostra a humanidade real dos servos de Deus (cf. Tg 5:17). Deus trata primeiro o corpo exausto (sono e pão), depois a percepção distorcida (havia 7.000 fiéis) e então restaura o propósito.',
    practicalApplication:
      'Cansaço emocional e físico não anulam a fé. Cuidar do descanso, buscar comunhão verdadeira e ouvir a Palavra com calma fazem parte da saúde espiritual.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Antes de qualquer repreensão ou nova tarefa, o texto destaca duas vezes o cuidado básico: dormir, beber água e comer.' },
      { level: 2, name: 'Contexto imediato', content: 'Acontece imediatamente depois do ápice espiritual do capítulo 18 no Monte Carmelo.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'O Horebe (Sinai) era o monte da aliança com Moisés; Elias retorna às raízes da revelação de Deus.' },
      { level: 4, name: 'Contexto geográfico', content: 'Do Monte Carmelo e Jezreel, descendo a Berseba no Neguebe e avançando até o Sinai/Horebe.' },
      { level: 5, name: 'Investigação linguística', content: 'A expressão hebraica qol demamah daqqah significa literalmente “som de um silêncio suave / brisa tênue”.' },
      { level: 6, name: 'Interpretação teológica', content: 'Deus não atua apenas em grandes demonstrações espetaculares; Sua presença soberana também restaura no silêncio e na constância.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Reconhecer limites humanos, descansar e caminhar em comunidade previne o isolamento espiritual.' },
    ],
    themeTree: {
      root: 'Elias no Horebe',
      branches: [
        { label: 'Cuidado integral', insight: 'Deus cuida do corpo cansado antes de reorientar a mente.', children: ['Descanso e pão', 'Tiago 5:17'] },
        { label: 'Voz suave', insight: 'Nem toda ação de Deus vem em espetáculo barulhento.', children: ['Discernimento', 'Escuta reverente'] },
        { label: 'Remanescente fiel', insight: 'Elias não estava só: havia sete mil fiéis e Eliseu como cooperador.', children: ['Comunhão', 'Mentoria espiritual'] },
      ],
    },
    reflectionQuestions: [
      'Por que grandes esforços ou vitórias podem ser seguidos por profundo cansaço emocional?',
      'O que aprendemos com a forma paciente como Deus acolhe Elias antes de lhe dar novas tarefas?',
      'Quem são os companheiros de fé com quem você pode compartilhar cargas hoje?',
    ],
    deepeningGuide: [
      'Leia 1 Reis 18 e 19 em sequência para perceber o contraste emocional.',
      'Veja a citação de Tiago 5:17 sobre Elias ser “homem sujeito às mesmas paixões que nós”.',
    ],
    connectedRefs: ['1 Reis 18:36–40', 'Tiago 5:17', 'Romanos 11:2–5'],
  },
  {
    id: 'lab-act-9-27',
    chapterId: 'act-11',
    reference: 'Atos 9:26–27; 11:22–26',
    bookName: 'Atos',
    testament: 'NT',
    category: 'personagens',
    categoryLabel: 'Personagens Bíblicos',
    title: 'Barnabé: o ministério da consolação e encorajamento',
    summary: 'O exemplo bíblico de liderança servidora que acolheu Paulo, confiou em João Marcos e fortaleceu Antioquia.',
    readingMinutes: 5,
    focalVerse: '“...era homem bom, cheio do Espírito Santo e de fé.”',
    biblicalTextObservation:
      'José, levita de Chipre apelidado pelos apóstolos de Barnabé (“filho da consolação/encorajamento”), vende um terreno para socorrer necessitados (At 4:36–37), apresenta Saulo aos discípulos temerosos em Jerusalém (At 9:27), encoraja os novos convertidos em Antioquia e vai buscar Paulo em Tarso para servirem juntos (At 11:22–26).',
    historicalCulturalContext:
      'A igreja em Jerusalém desconfiava legitimamente de Saulo devido ao seu passado perseguidor. Em Antioquia, o surgimento de crentes gentios inaugurava uma fronteira inédita que precisava de liderança sábia.',
    theologicalInterpretation:
      'Atos descreve Barnabé como “homem bom, cheio do Espírito Santo e de fé” (At 11:24), mostrando que a plenitude do Espírito se manifesta em generosidade, discernimento de potencial nos outros e humildade para ceder protagonismo.',
    practicalApplication:
      'Igrejas saudáveis precisam de encorajadores que construam pontes, deem segundas chances responsáveis (como Barnabé fez com João Marcos) e celebrem o crescimento alheio sem ciúmes.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Atos registra quatro marcas de Barnabé: generosidade (cap. 4), acolhimento (cap. 9), encorajamento (cap. 11) e restauração de Marcos (cap. 15).' },
      { level: 2, name: 'Contexto imediato', content: 'Em Atos 11:23, ao ver a graça de Deus entre os gentios, Barnabé alegra-se e exorta todos a permanecerem firmes no Senhor.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Judeu da diáspora em Chipre, Barnabé compreendia tanto a cultura judaica quanto o mundo helenístico.' },
      { level: 4, name: 'Contexto geográfico', content: 'Serviu entre Chipre, Jerusalém, Antioquia da Síria, Tarso e Ásia Menor.' },
      { level: 5, name: 'Investigação linguística', content: 'Paráklēsis (“consolação / encorajamento”) pertence à mesma família de parákletos, termo usado para o Espírito Santo.' },
      { level: 6, name: 'Interpretação teológica', content: 'O ministério de segunda chance deu frutos: anos depois, o próprio Paulo elogia João Marcos como muito útil (2 Tm 4:11).' },
      { level: 7, name: 'Síntese e aplicação', content: 'Encorajar outros no serviço cristão multiplica o impacto do evangelho muito além do esforço individual.' },
    ],
    themeTree: {
      root: 'Exemplo de Barnabé',
      branches: [
        { label: 'Construtor de pontes', insight: 'Aproximou Saulo recém-convertido dos apóstolos em Jerusalém.', children: ['Atos 9:27', 'Superando desconfianças'] },
        { label: 'Humildade na liderança', insight: 'Buscou Paulo em Tarso e não competiu por visibilidade.', children: ['Trabalho em equipe', 'Antioquia'] },
        { label: 'Restauração', insight: 'Investiu em João Marcos após uma falha na 1ª viagem.', children: ['Atos 15:37–39', '2 Timóteo 4:11'] },
      ],
    },
    reflectionQuestions: [
      'Qual diferença Barnabé fez na história do apóstolo Paulo e de João Marcos?',
      'Por que celebrar o crescimento de outros sem competição é sinal de maturidade espiritual?',
      'Quem hoje na sua convivência precisa de uma palavra sincera de encorajamento?',
    ],
    deepeningGuide: [
      'Acompanhe todas as menções a Barnabé em Atos 4:36–37; 9:27; 11:22–30; 13:1–3; 15:36–39.',
      'Compare Atos 15:37–39 com 2 Timóteo 4:11 para ver o fruto da paciência pastoral.',
    ],
    connectedRefs: ['Atos 4:36–37', 'Atos 13:1–3', '2 Timóteo 4:11'],
  },
  {
    id: 'lab-eph-2-8',
    chapterId: 'eph-2',
    reference: 'Efésios 2:8–10',
    bookName: 'Efésios',
    testament: 'NT',
    category: 'temas_teologicos',
    categoryLabel: 'Temas Teológicos',
    title: 'Salvação pela graça mediante a fé e boas obras',
    summary: 'O equilíbrio bíblico entre a gratuidade absoluta da salvação e a vocação prática para as boas obras.',
    readingMinutes: 5,
    focalVerse: '“Porque pela graça sois salvos, mediante a fé; e isto não vem de vós; é dom de Deus.”',
    biblicalTextObservation:
      'Paulo declara que a salvação é fruto da graça de Deus recebida mediante a fé, não procedente de obras humanas para que ninguém se glorie (vv. 8–9), acrescentando que somos feitura de Deus criados em Cristo Jesus para boas obras (v. 10).',
    historicalCulturalContext:
      'Escrita da prisão por volta de 60–62 d.C. para igrejas da Ásia Menor, a carta mostra que judeus e gentios são salvos da mesma maneira e unidos num só corpo em Cristo.',
    theologicalInterpretation:
      'A passagem harmoniza Paulo e Tiago: boas obras nunca são a raiz nem o pagamento da salvação, mas são o fruto natural e esperado de quem foi regenerado pela graça.',
    practicalApplication:
      'Compreender a graça liberta tanto do orgulho religioso (“eu mereço”) quanto do desespero (“nunca serei bom o bastante”), gerando serviço alegre e grato.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Observe as preposições: salvos PELA graça, MEDIANTE a fé, NÃO de obras, PARA boas obras.' },
      { level: 2, name: 'Contexto imediato', content: 'Os vv. 1–7 contrastam nossa antiga condição (“mortos em delitos”) com o grande amor e misericórdia de Deus.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'No mundo greco-romano e no legalismo religioso, favores eram trocados por mérito; o evangelho apresenta graça imerecida.' },
      { level: 4, name: 'Contexto geográfico', content: 'Destinada a Éfeso e igrejas vizinhas na província romana da Ásia.' },
      { level: 5, name: 'Investigação linguística', content: 'Poiēma (“feitura / obra de arte”, v. 10) destaca o cuidado criador de Deus ao renovar o ser humano em Cristo.' },
      { level: 6, name: 'Interpretação teológica', content: 'Sola Gratia e Sola Fide sustentam uma ética ativa de amor, jamais indiferença moral.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Servimos não para tentar comprar o amor de Deus, mas porque já fomos alcançados por Ele.' },
    ],
    themeTree: {
      root: 'Efésios 2:8–10',
      branches: [
        { label: 'Graça e fé', insight: 'A salvação é dom gratuito, eliminando toda vanglória.', children: ['Romanos 3:24', 'Tito 3:5'] },
        { label: 'Boas obras como fruto', insight: 'Fomos recriados em Cristo para praticar o bem.', children: ['Tiago 2:17', 'Tito 2:14'] },
        { label: 'Nova identidade', insight: 'O termo poiēma revela propósito e dignidade em Cristo.', children: ['Nova criatura', 'Unidade da Igreja'] },
      ],
    },
    reflectionQuestions: [
      'Por que ler o versículo 10 junto aos versículos 8–9 é essencial para não distorcer a graça?',
      'Como a gratuidade da salvação combate o orgulho espiritual?',
      'Que boas obras concretas estão diante de você hoje no ambiente em que vive?',
    ],
    deepeningGuide: [
      'Leia Efésios 2:1–22 completo para ver como a graça também derruba muros entre pessoas.',
      'Compare Efésios 2:8–10 com Tito 3:4–8 e Tiago 2:14–18.',
    ],
    connectedRefs: ['Romanos 3:24', 'Tito 3:5–8', 'Tiago 2:17'],
  },
  {
    id: 'lab-1co-13-1',
    chapterId: '1co-13',
    reference: '1 Coríntios 12:31–13:13',
    bookName: '1 Coríntios',
    testament: 'NT',
    category: 'temas_teologicos',
    categoryLabel: 'Temas Teológicos',
    title: 'Dons espirituais, amor e ordem para edificação',
    summary: 'Por que Paulo posiciona o capítulo do amor exatamente entre a diversidade dos dons (cap. 12) e a ordem do culto (cap. 14).',
    readingMinutes: 6,
    focalVerse: '“Agora, pois, permanecem a fé, a esperança e o amor, estes três; porém o maior destes é o amor.”',
    biblicalTextObservation:
      'Entre a exposição sobre os dons do Espírito (1 Co 12) e as orientações sobre profecia, línguas e ordem na reunião cristã (1 Co 14), Paulo ensina que nenhum dom — mesmo o mais impressionante — tem valor espiritual sem amor paciente, bondoso e humilde.',
    historicalCulturalContext:
      'A igreja em Corinto era rica em manifestações espirituais (1 Co 1:7), mas enfrentava divisões partidárias, competição por status e desordem nas reuniões públicas.',
    theologicalInterpretation:
      'Os dons espirituais são capacitações reais concedidas pelo Espírito para o proveito comum (1 Co 12:7). Na perspectiva Batista Pentecostal, o exercício dos dons permanece sujeito à autoridade das Escrituras, ao amor fraternal e ao critério da edificação da Igreja (1 Co 14:26, 40).',
    practicalApplication:
      'A maturidade espiritual não se mede pelo espetáculo, mas pela capacidade de servir com paciência, mansidão e edificação coletiva.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Em 1 Co 13:4–7, o amor é descrito com quinze verbos de ação concreta, não como sentimento abstrato.' },
      { level: 2, name: 'Contexto imediato', content: '1 Co 13 não é um poema isolado de casamento; é o coração ético de 1 Co 12–14 sobre a vida comunitária e os dons.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Corinto valorizava retórica brilhante e competição por prestígio; Paulo inverte essa lógica valorizando quem serve com amor.' },
      { level: 4, name: 'Contexto geográfico', content: 'Escrita em Éfeso (c. 55 d.C.) para a cosmopolita cidade portuária de Corinto na Grécia.' },
      { level: 5, name: 'Investigação linguística', content: 'Agápē define amor compromissado que busca o bem do outro mesmo quando isso custa esforço pessoal.' },
      { level: 6, name: 'Interpretação teológica', content: 'Dons são temporários para esta era (13:8–10); o amor permanece eternamente como marca central do Reino.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Examine qualquer exercício ministerial por uma pergunta bíblica: isso edifica a igreja em amor e verdade?' },
    ],
    themeTree: {
      root: '1 Coríntios 12–14',
      branches: [
        { label: 'Propósito dos dons', insight: 'Concedidos para o proveito comum e unidade do corpo (12:7).', children: ['Diversidade sem divisão', 'Serviço mútuo'] },
        { label: 'Caminho excelente', insight: 'O amor dirige, regula e dá sentido a toda capacitação.', children: ['Paciência e bondade', 'Sem soberba'] },
        { label: 'Ordem e discernimento', insight: 'Decência, clareza e exame à luz das Escrituras (14:29, 40).', children: ['1 Tessalonicenses 5:19–21', 'Edificação coletiva'] },
      ],
    },
    reflectionQuestions: [
      'Como muda nossa leitura de 1 Coríntios 13 quando o lemos conectado aos capítulos 12 e 14?',
      'Qual característica do amor em 1 Co 13:4–7 mais precisa ser exercitada nas relações da igreja hoje?',
      'Como equilibrar abertura à ação do Espírito com ordem, sobriedade e discernimento bíblico?',
    ],
    deepeningGuide: [
      'Leia 1 Coríntios 12, 13 e 14 em sequência contínua anotando quantas vezes aparece a palavra “edificação”.',
      'Relacione com 1 Tessalonicenses 5:19–21 e Romanos 12:3–10.',
    ],
    connectedRefs: ['1 Coríntios 12:4–11', '1 Coríntios 14:26–40', '1 Tessalonicenses 5:19–21'],
  },
  {
    id: 'lab-gal-5-22',
    chapterId: 'gal-5',
    reference: 'Gálatas 5:16–25',
    bookName: 'Gálatas',
    testament: 'NT',
    category: 'temas_teologicos',
    categoryLabel: 'Temas Teológicos',
    title: 'O Fruto do Espírito e a liberdade cristã',
    summary: 'Por que Paulo escreve “fruto” no singular e como o Espírito forma o caráter de Cristo sem cair em legalismo nem libertinagem.',
    readingMinutes: 5,
    focalVerse: '“Mas o fruto do Espírito é: amor, alegria, paz, longanimidade, benignidade, bondade, fidelidade, mansidão, domínio próprio.”',
    biblicalTextObservation:
      'Paulo contrasta as “obras da carne” (plural, vv. 19–21) com o “fruto do Espírito” (singular, vv. 22–23), exortando os crentes que vivem no Espírito a também andarem guiados por Ele (v. 25).',
    historicalCulturalContext:
      'Na Galácia, falsos mestres pressionavam cristãos gentios a guardar rituais da Lei mosaica para serem aceitos por Deus; outros temiam que a liberdade da graça levasse à desordem moral.',
    theologicalInterpretation:
      'O singular “fruto” indica um caráter integrado produzido pelo Espírito Santo, e não uma lista opcional onde escolhemos apenas duas virtudes. Enquanto dons capacitam para servir, o fruto revela semelhança com Cristo.',
    practicalApplication:
      'Crescimento espiritual é orgânico como o cultivo de uma árvore: requer permanência diária em Cristo (Jo 15), oração e escolhas coerentes.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Note o contraste gramatical: obras da carne (no plural, fragmentação) versus fruto do Espírito (no singular, unidade de caráter).' },
      { level: 2, name: 'Contexto imediato', content: 'Gálatas 5:13–15 define a verdadeira liberdade cristã como liberdade para servir uns aos outros em amor.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Listas de virtudes e vícios eram comuns na educação ética do século I, mas Paulo fundamenta a ética na obra do Espírito.' },
      { level: 4, name: 'Contexto geográfico', content: 'Dirigida às igrejas da Galácia (Ásia Menor) fundadas nas viagens missionárias de Paulo.' },
      { level: 5, name: 'Investigação linguística', content: 'Makrothymía (“longanimidade / paciência longa”) expressa firmeza serena diante de provocações sem explosão imediata.' },
      { level: 6, name: 'Interpretação teológica', content: 'A verdadeira santificação vence o legalismo e a indulgência mediante a vida guiada pelo Espírito.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Avalie seu progresso espiritual observando se amor, paz, mansidão e domínio próprio crescem em suas reações.' },
    ],
    themeTree: {
      root: 'Fruto do Espírito',
      branches: [
        { label: 'Relação com Deus', insight: 'Amor, alegria e paz enraizados na graça.', children: ['João 15:4–5', 'Alegria estável'] },
        { label: 'Relação com o próximo', insight: 'Paciência, benignidade e bondade nas interações reais.', children: ['Serviço em amor', 'Perdão'] },
        { label: 'Caráter pessoal', insight: 'Fidelidade, mansidão e domínio próprio sob a guia do Espírito.', children: ['Integridade', 'Equilíbrio emocional'] },
      ],
    },
    reflectionQuestions: [
      'Qual a importância de diferenciar o Fruto do Espírito (caráter) dos Dons Espirituais (serviço)?',
      'Qual dos nove aspectos do fruto você sente maior necessidade de cultivar neste momento?',
      'Como “andar no Espírito” se expressa em decisões comuns de trabalho e família?',
    ],
    deepeningGuide: [
      'Compare Gálatas 5:22–25 com João 15:1–8 (a videira e os ramos).',
      'Observe como Gálatas 6:1–2 aplica imediatamente o fruto do Espírito na restauração de quem tropeça.',
    ],
    connectedRefs: ['João 15:4–8', 'Gálatas 5:13–15', 'Romanos 8:1–14'],
  },
  {
    id: 'lab-heb-4-14',
    chapterId: 'heb-4',
    reference: 'Hebreus 4:14–16',
    bookName: 'Hebreus',
    testament: 'NT',
    category: 'temas_teologicos',
    categoryLabel: 'Temas Teológicos',
    title: 'Cristo, Sumo Sacerdote compassivo e acesso à graça',
    summary: 'Como a encarnação e a obra sacerdotal perfeita de Jesus abrem livre acesso em oração no tempo oportuno.',
    readingMinutes: 5,
    focalVerse: '“Acheguemo-nos, portanto, confiadamente, junto ao trono da graça...”',
    biblicalTextObservation:
      'O autor convida os leitores a permanecerem firmes na fé porque Jesus, o Filho de Deus, é nosso grande Sumo Sacerdote: Ele compadece-se de nossas fraquezas, pois foi tentado em todas as coisas à nossa semelhança, porém sem pecado, abrindo acesso confiante ao trono da graça.',
    historicalCulturalContext:
      'Na Antiga Aliança, apenas o sumo sacerdote entrava no Santo dos Santos uma vez por ano no Dia da Expiação (Lv 16). Cristãos de origem judaica sob pressão cultural eram tentados a recuar para o antigo sistema ritual.',
    theologicalInterpretation:
      'A obra de Jesus cumpre definitivamente o sacerdócio levítico. Sua santidade sem pecado não O torna distante; ao contrário, Sua experiência humana plena garante misericórdia compassiva e ajuda real.',
    practicalApplication:
      'Diante de falhas ou tentações, o caminho bíblico não é fugir de Deus por vergonha, mas aproximar-se em arrependimento confiante do trono da graça.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Duas exortações estruturam o trecho: “conservemos firmes a nossa confissão” (v. 14) e “acheguemo-nos confiadamente” (v. 16).' },
      { level: 2, name: 'Contexto imediato', content: 'Vem logo após Hebreus 4:12–13 mostrar que nada fica oculto diante de Deus — e exatamente por isso precisamos da graça sacerdotal de Cristo.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Para leitores familiarizados com o Templo, chamar o trono de Deus de “trono da graça” acessível a todos era revolucionário.' },
      { level: 4, name: 'Contexto geográfico', content: 'Comunidade cristã de tradição judaica enfrentando pressão social no mundo mediterrâneo do século I.' },
      { level: 5, name: 'Investigação linguística', content: 'Parrēsía (“confiança / ousadia franca”) denota liberdade de falar abertamente sem temor servil.' },
      { level: 6, name: 'Interpretação teológica', content: 'Jesus une divindade soberana (“Filho de Deus”) e compaixão encarnada (“tentado sem pecado”).' },
      { level: 7, name: 'Síntese e aplicação', content: 'A oração cristã repousa na mediação perfeita de Cristo, nunca em nossa perfeição pessoal.' },
    ],
    themeTree: {
      root: 'Hebreus 4:14–16',
      branches: [
        { label: 'Mediação de Cristo', insight: 'Um único Sumo Sacerdote perfeito substitui os sacrifícios repetidos.', children: ['Hebreus 7:25', 'Hebreus 10:19–22'] },
        { label: 'Empatia verdadeira', insight: 'Jesus conhece por experiência real o peso da tentação humana.', children: ['Mateus 4:1–11', 'Misericórdia'] },
        { label: 'Oração confiante', insight: 'Acesso direto para receber graça em ocasião oportuna.', children: ['Liberdade espiritual', 'Perseverança'] },
      ],
    },
    reflectionQuestions: [
      'Por que o fato de Jesus ter sido tentado sem pecar O torna ainda mais capaz de nos socorrer?',
      'Qual diferença existe entre aproximar-se de Deus por medo e aproximar-se do “trono da graça”?',
      'Como Hebreus ajuda a compreender a transição entre o Antigo e o Novo Testamento?',
    ],
    deepeningGuide: [
      'Compare Levítico 16 (Dia da Expiação) com Hebreus 4:14–16 e 10:19–25.',
      'Medite em 1 Timóteo 2:5 sobre a mediação única de Cristo.',
    ],
    connectedRefs: ['Levítico 16', 'Hebreus 7:25', 'Hebreus 10:19–22', '1 Timóteo 2:5'],
  },
  {
    id: 'lab-mic-6-8',
    chapterId: 'mic-6',
    reference: 'Miqueias 6:6–8',
    bookName: 'Miqueias',
    testament: 'AT',
    category: 'contexto_aplicacao',
    categoryLabel: 'Contexto e Aplicação',
    title: 'Justiça, misericórdia e humildade acima do ritual vazio',
    summary: 'O resumo profético da piedade autêntica em tempos de religiosidade externa desconectada da ética.',
    readingMinutes: 5,
    focalVerse: '“...que pratiques a justiça, e ames a misericórdia, e andes humildemente com o teu Deus.”',
    biblicalTextObservation:
      'Em formato de diálogo forense, o adorador pergunta se deveria oferecer milhares de carneiros ou rios de azeite para agradar ao Senhor. O profeta responde lembrando o que Deus já revelou: praticar a justiça, amar a misericórdia e andar humildemente com Deus.',
    historicalCulturalContext:
      'No século VIII a.C., em Judá e Samaria, elites acumulavam terras explorando camponeses (Mq 2:1–2; 3:9–11) enquanto mantinham cultos luxuosos no templo como se rituais compensassem a injustiça.',
    theologicalInterpretation:
      'Os profetas não abolem a adoração, mas denunciam a hipocrisia de separar culto e caráter. Jesus ecoa o mesmo princípio em Mateus 23:23 ao apontar justiça, misericórdia e fé como os preceitos mais importantes da Lei.',
    practicalApplication:
      'A coerência cristã exige honestidade nos negócios, compaixão pelos vulneráveis e humildade constante no relacionamento com Deus.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'A escalada retórica dos sacrifícios (bezerros → milhares de carneiros → primogênito) contrasta com a simplicidade clara do v. 8.' },
      { level: 2, name: 'Contexto imediato', content: 'Nos vv. 1–5, Deus relembra Sua fidelidade redentora desde o Êxodo; a resposta ética nasce da gratidão.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Miqueias, natural da vila rural de Moresete, conhecia de perto a opressão sofrida por famílias pequenas.' },
      { level: 4, name: 'Contexto geográfico', content: 'Moresete ficava nas colinas baixas de Judá (Sefelá), próxima à fronteira com a planície costeira.' },
      { level: 5, name: 'Investigação linguística', content: 'Três termos-chave hebraicos: mishpat (justiça reta), hesed (misericórdia leal) e hatsnea (caminhar com humildade vigilante).' },
      { level: 6, name: 'Interpretação teológica', content: 'Relacionamento verdadeiro com Deus integra devoção vertical (andar com Deus) e ética horizontal (justiça e misericórdia).' },
      { level: 7, name: 'Síntese e aplicação', content: 'Culto autêntico continua na segunda-feira através de integridade, bondade e mansidão.' },
    ],
    themeTree: {
      root: 'Miqueias 6:6–8',
      branches: [
        { label: 'Justiça (Mishpat)', insight: 'Tratar cada pessoa com retidão e defender o vulnerável.', children: ['Amós 5:24', 'Integridade diária'] },
        { label: 'Misericórdia (Hesed)', insight: 'Não apenas tolerar, mas amar a compaixão leal.', children: ['Oséias 6:6', 'Mateus 23:23'] },
        { label: 'Humildade com Deus', insight: 'Dependência contínua longe da arrogância religiosa.', children: ['Tiago 4:6', 'Comunhão sincera'] },
      ],
    },
    reflectionQuestions: [
      'Como podemos evitar o erro de substituir obediência ética por ativismo religioso?',
      'O que significa na prática “amar a misericórdia” e não apenas suportá-la?',
      'De que forma Mateus 23:23 confirma a mensagem de Miqueias 6:8?',
    ],
    deepeningGuide: [
      'Leia Miqueias 6:1–8 junto com Oséias 6:6 e Amós 5:21–24.',
      'Veja como Jesus cita esse princípio profético em Mateus 9:13 e 23:23.',
    ],
    connectedRefs: ['Oséias 6:6', 'Amós 5:24', 'Mateus 23:23', 'Tiago 1:27'],
  },
  {
    id: 'lab-php-4-11',
    chapterId: 'php-4',
    reference: 'Filipenses 4:10–13',
    bookName: 'Filipenses',
    testament: 'NT',
    category: 'contexto_aplicacao',
    categoryLabel: 'Contexto e Aplicação',
    title: 'Filipenses 4:13 lido no contexto real do contentamento',
    summary: 'Como o contexto da prisão de Paulo corrige o uso isolado de “tudo posso” e revela a força cristã para atravessar fartura e escassez.',
    readingMinutes: 5,
    focalVerse: '“Tudo posso naquele que me fortalece.”',
    biblicalTextObservation:
      'Paulo agradece a oferta enviada pelos filipenses, afirma que aprendeu a viver contente tanto na escassez quanto na abundância, tanto saciado quanto com fome, e conclui: “Tudo posso naquele que me fortalece”.',
    historicalCulturalContext:
      'Paulo escreve preso sob custódia romana (c. 61 d.C.), dependendo da solidariedade material da igreja em Filipos (trazida por Epafrodito). Entre filósofos estoicos, “autossuficiência” era desprender-se de tudo pela força própria; Paulo ressignifica o termo como “suficiência em Cristo”.',
    theologicalInterpretation:
      'O versículo não promete realização de qualquer ambição pessoal ou sucesso garantido sem limites. Ele assegura que Cristo fortalece o crente para permanecer fiel e contente em qualquer circunstância — tanto na abundância quanto na privação.',
    practicalApplication:
      'Ler versículos famosos em seu parágrafo completo protege contra promessas artificiais e ancora nossa paz na presença suficiente de Cristo.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'A palavra “tudo” no v. 13 refere-se diretamente às situações listadas no v. 12: passar necessidade, ter fartura, ter fome e ter abundância.' },
      { level: 2, name: 'Contexto imediato', content: 'Os vv. 10–19 formam uma seção de gratidão pela oferta generosa da igreja de Filipos.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Prisioneiros romanos precisavam que amigos lhes levassem comida e roupas; Epafrodito quase morreu nessa viagem (Fp 2:25–30).' },
      { level: 4, name: 'Contexto geográfico', content: 'De Roma (prisão) para Filipos, colônia romana na Macedônia.' },
      { level: 5, name: 'Investigação linguística', content: 'Autárkēs (“contente / suficiente”, v. 11) é redefinido pelo v. 13: não autossuficiência orgulhosa, mas suficiência em Cristo.' },
      { level: 6, name: 'Interpretação teológica', content: 'O contentamento cristão é aprendido progressivamente (“aprendi”, v. 11) pela dependência de Cristo.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Um ótimo exercício de leitura fiel: sempre leia os versículos anteriores e posteriores antes de citar um texto bíblico.' },
    ],
    themeTree: {
      root: 'Filipenses 4:10–13',
      branches: [
        { label: 'Texto e contexto', insight: 'Ler vv. 11–12 impede transformar o v. 13 em slogan fora de propósito.', children: ['Boa hermenêutica', '2 Timóteo 2:15'] },
        { label: 'Contentamento aprendido', insight: 'Fidelidade tanto na falta quanto na fartura.', children: ['1 Timóteo 6:6–8', 'Gratidão'] },
        { label: 'Força em Cristo', insight: 'A suficiência vem do relacionamento com o Senhor.', children: ['2 Coríntios 12:9', 'Alegria estável'] },
      ],
    },
    reflectionQuestions: [
      'Como o sentido de Filipenses 4:13 muda quando lemos os versículos 11 e 12 juntos?',
      'Por que manter fidelidade na abundância também exige a força de Cristo?',
      'Que hábitos práticos ajudam a cultivar contentamento e gratidão hoje?',
    ],
    deepeningGuide: [
      'Leia todo o capítulo 4 de Filipenses observando a conexão entre oração (vv. 6–7), mente renovada (v. 8) e contentamento (vv. 11–13).',
      'Compare com 2 Coríntios 12:9 e 1 Timóteo 6:6–8.',
    ],
    connectedRefs: ['Filipenses 4:6–8', '2 Coríntios 12:9', '1 Timóteo 6:6–8'],
  },
  {
    id: 'lab-luk-15-11',
    chapterId: 'luk-15',
    reference: 'Lucas 15:11–32',
    bookName: 'Lucas',
    testament: 'NT',
    category: 'passagens',
    categoryLabel: 'Livros e Passagens',
    title: 'Os dois filhos e a compaixão do Pai',
    summary: 'Uma leitura completa de Lucas 15 revelando tanto a graça ao filho mais novo quanto o convite ao irmão mais velho.',
    readingMinutes: 6,
    focalVerse: '“Vinha ele ainda longe, quando seu pai o avistou e, compadecido dele, correndo, o abraçou e beijou.”',
    biblicalTextObservation:
      'Respondendo às críticas de fariseus e escribas porque acolhia pecadores (Lc 15:1–2), Jesus conta a parábola de um pai com dois filhos: o mais novo desperdiça a herança e retorna arrependido; o mais velho permanece em casa, mas ressente-se da festa da graça.',
    historicalCulturalContext:
      'Pedir a herança com o pai vivo era grave desonra familiar no Oriente antigo. Do mesmo modo, um patriarca respeitado correr em público para abraçar o filho desonrado quebrava todo protocolo de dignidade social.',
    theologicalInterpretation:
      'A parábola confronta dois afastamentos diferentes de Deus: a rebeldia aberta (filho mais novo) e a religiosidade ressentida baseada em mérito (filho mais velho). Para ambos, o Pai sai ao encontro oferecendo restauração.',
    practicalApplication:
      'Tanto quem se afastou quanto quem serve há anos na igreja precisa lembrar que nossa permanência na casa do Pai é sempre fruto de graça, não de privilégio merecido.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'A história não termina no abraço do v. 24; quase um terço da parábola (vv. 25–32) dedica-se ao diálogo do pai com o filho mais velho.' },
      { level: 2, name: 'Contexto imediato', content: 'Lucas 15:1–2 explica o motivo das três parábolas (ovelha, dracma e dois filhos): murmuração contra a compaixão de Jesus.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'O manto melhor, o anel e as sandálias simbolizavam plena restauração à condição de filho, não de escravo.' },
      { level: 4, name: 'Contexto geográfico', content: 'Contada por Jesus em Sua jornada rumo a Jerusalém, cercado por publicanos, pecadores e líderes religiosos.' },
      { level: 5, name: 'Investigação linguística', content: 'O verbo splanchnízomai (“compadecer-se profundamente”, v. 20) expressa misericórdia visceral que move à ação.' },
      { level: 6, name: 'Interpretação teológica', content: 'O final aberto (não sabemos se o irmão mais velho entrou na festa) convida cada leitor a examinar o próprio coração.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Celebrar o arrependimento do próximo é um dos testes mais claros de que realmente compreendemos a graça.' },
    ],
    themeTree: {
      root: 'Parábola dos Dois Filhos',
      branches: [
        { label: 'Coração do Pai', insight: 'Sai ao encontro tanto do filho rebelde quanto do ressentido.', children: ['Compaixão ativa', 'Restauração plena'] },
        { label: 'Arrependimento real', insight: 'O filho mais novo reconhece o pecado sem exigir privilégios.', children: ['Humildade', 'Recomeço'] },
        { label: 'Alerta ao legalismo', insight: 'É possível estar perto geograficamente e distante em afeto.', children: ['Lucas 15:28–32', 'Alegria pela graça'] },
      ],
    },
    reflectionQuestions: [
      'Por que o diálogo com o irmão mais velho (vv. 25–32) é central para entender a mensagem de Jesus?',
      'Como o comportamento do pai redefine nossa imagem do caráter de Deus?',
      'Em que situações você percebe o risco de agir com o espírito do irmão mais velho?',
    ],
    deepeningGuide: [
      'Leia Lucas 15:1–32 completo observando o tema recorrente da “alegria” nas três parábolas.',
      'Compare com Jonas 4, onde o profeta também se incomoda com a misericórdia de Deus.',
    ],
    connectedRefs: ['Lucas 15:1–10', 'Jonas 4:1–11', 'Efésios 2:4–5'],
  },
  {
    id: 'lab-dan-3-16',
    chapterId: 'dan-3',
    reference: 'Daniel 3:16–18',
    bookName: 'Daniel',
    testament: 'AT',
    category: 'personagens',
    categoryLabel: 'Personagens Bíblicos',
    title: 'Fidelidade “e, se não”: coragem sem barganha',
    summary: 'A resposta de Sadraque, Mesaque e Abede-Nego diante da fornalha como modelo de fé que não negocia convicções.',
    readingMinutes: 5,
    focalVerse: '“...nosso Deus a quem servimos pode livrar-nos... e, se não, fica sabendo, ó rei, que não serviremos a teus deuses.”',
    biblicalTextObservation:
      'Pressionados pelo rei Nabucodonosor a prostrarem-se diante da estátua de ouro sob pena de morte na fornalha, os três jovens judeus afirmam que Deus tem poder para livrá-los — e acrescentam que, mesmo se não os livrasse daquele modo, ainda assim permaneceriam fiéis.',
    historicalCulturalContext:
      'No Império Neobabilônico (séc. VI a.C.), cerimônias públicas de lealdade à imagem imperial fundiam obediência política e culto pagão. Recusar-se equivalia a traição de Estado.',
    theologicalInterpretation:
      'A verdadeira fé confia plenamente no poder de Deus sem tentar controlá-Lo por barganha. Ela submete o resultado à soberania divina e preserva a integridade moral diante de pressões culturais.',
    practicalApplication:
      'É possível servir com excelência e respeito no trabalho e na sociedade sem negociar princípios éticos fundamentais da fé cristã.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'A fala combina respeito civil (“ó rei”), confiança no poder divino (“pode livrar-nos”) e lealdade incondicional (“e, se não”).' },
      { level: 2, name: 'Contexto imediato', content: 'Mesmo ocupando cargos administrativos na Babilônia (Dn 2:49), os jovens recusam a idolatria imposta.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Exilados judeus viviam como minoria religiosa em uma superpotência estrangeira.' },
      { level: 4, name: 'Contexto geográfico', content: 'Planície de Dura, na província da Babilônia (atual Iraque central).' },
      { level: 5, name: 'Investigação linguística', content: 'O texto original de Daniel 2:4–7:28 foi escrito em aramaico, a língua diplomática internacional da época.' },
      { level: 6, name: 'Interpretação teológica', content: 'No v. 25, o livramento acontece DENTRO da fornalha, mostrando a presença de Deus com os fiéis no fogo da provação.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Fé madura ama a Deus por quem Ele é, e não apenas pelo que Ele entrega.' },
    ],
    themeTree: {
      root: 'Fidelidade em Daniel 3',
      branches: [
        { label: 'Fé sem barganha', insight: 'A expressão “e, se não” supera a espiritualidade interessada.', children: ['Jó 13:15', 'Habacuque 3:17–18'] },
        { label: 'Presença na prova', insight: 'Deus caminha com Seus servos mesmo dentro da fornalha.', children: ['Isaías 43:2', 'Daniel 3:25'] },
        { label: 'Ética pública', insight: 'Firmeza respeitosa sem agressividade nem covardia.', children: ['Atos 5:29', 'Integridade no trabalho'] },
      ],
    },
    reflectionQuestions: [
      'Por que a frase “e, se não” revela uma fé mais madura do que exigir resultados específicos de Deus?',
      'Como manter respeito pelas pessoas e firmeza nas convicções bíblicas ao mesmo tempo?',
      'Onde você sente mais pressão cultural para flexibilizar valores cristãos hoje?',
    ],
    deepeningGuide: [
      'Compare Daniel 3:16–18 com Habacuque 3:17–18 e Atos 5:27–29.',
      'Observe no capítulo 1 e 3 como Daniel e seus amigos unem respeito e fidelidade.',
    ],
    connectedRefs: ['Isaías 43:2', 'Habacuque 3:17–18', 'Atos 5:29'],
  },
  {
    id: 'lab-jas-1-19',
    chapterId: 'jas-1',
    reference: 'Tiago 1:19–25',
    bookName: 'Tiago',
    testament: 'NT',
    category: 'contexto_aplicacao',
    categoryLabel: 'Contexto e Aplicação',
    title: 'Ouvir, falar menos e praticar a Palavra',
    summary: 'Sabedoria prática do Novo Testamento sobre controle da ira, escuta atenta e coerência entre estudo bíblico e ação.',
    readingMinutes: 5,
    focalVerse: '“Todo homem, pois, seja pronto para ouvir, tardio para falar, tardio para se irar.”',
    biblicalTextObservation:
      'Tiago exorta os crentes a serem rápidos para ouvir, lentos para falar e lentos para se irar (v. 19), alertando que ouvir a Palavra sem praticá-la equivale a olhar o rosto no espelho e esquecer imediatamente como se é (vv. 22–24).',
    historicalCulturalContext:
      'A carta de Tiago dialoga diretamente com a tradição sapiencial de Provérbios e com o Sermão do Monte, dirigindo-se a comunidades cristãs judaicas dispersas que enfrentavam tensões sociais e conflitos verbais.',
    theologicalInterpretation:
      'A ira humana impulsiva não produz a justiça de Deus (v. 20). O objetivo do estudo das Escrituras não é apenas acumular informação intelectual, mas permitir que a Palavra transforme atitudes concretas.',
    practicalApplication:
      'Antes de responder com pressa em discussões familiares, comunitárias ou digitais, pausar para ouvir e examinar o próprio coração reflete a sabedoria bíblica.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Três imperativos equilibram a comunicação: prontidão para escutar, freio na fala e domínio sobre a ira.' },
      { level: 2, name: 'Contexto imediato', content: 'Os vv. 26–27 aplicam o texto imediatamente: controle da língua, cuidado com órfãos e viúvas e integridade pessoal.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Espelhos antigos de bronze polido exigiam atenção para ver detalhes; sair sem ajustar o que se viu tornava o gesto inútil.' },
      { level: 4, name: 'Contexto geográfico', content: 'Carta circular dirigida “às doze tribos na dispersão” (Tg 1:1), provavelmente a partir de Jerusalém.' },
      { level: 5, name: 'Investigação linguística', content: 'Parakýptō (“atentar / inclinar-se para olhar de perto”, v. 25) indica estudo cuidadoso e perseverante.' },
      { level: 6, name: 'Interpretação teológica', content: 'A “lei perfeita da liberdade” (v. 25) aponta para o evangelho cumprido em Cristo que liberta para amar.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Estudar a Bíblia no Tevok cumpre seu alvo quando transforma a forma como ouvimos, falamos e servimos.' },
    ],
    themeTree: {
      root: 'Tiago 1:19–25',
      branches: [
        { label: 'Escuta e mansidão', insight: 'A ira apressada raramente produz justiça verdadeira.', children: ['Provérbios 15:1', 'Domínio próprio'] },
        { label: 'Espelho da Palavra', insight: 'Ler a Escritura para autoexame antes de julgar outros.', children: ['Prática coerente', 'Mateus 7:24'] },
        { label: 'Religião pura', insight: 'Fala sadia e compaixão pelos necessitados (vv. 26–27).', children: ['Cuidado social', 'Santidade prática'] },
      ],
    },
    reflectionQuestions: [
      'Em que situações você percebe mais dificuldade para ser “pronto para ouvir e tardio para falar”?',
      'Como evitar a ilusão de estudar muitos textos bíblicos sem aplicá-los à vida real?',
      'Qual atitude concreta de Tiago 1:19–27 você deseja praticar esta semana?',
    ],
    deepeningGuide: [
      'Compare Tiago 1:19–25 com Mateus 7:24–27 e Provérbios 17:27–28.',
      'Leia Tiago 3:1–18 para aprofundar o ensino bíblico sobre o uso sábio das palavras.',
    ],
    connectedRefs: ['Provérbios 15:1', 'Mateus 7:24–27', 'Tiago 3:13–18'],
  },
  {
    id: 'lab-col-1-15',
    chapterId: 'col-1',
    reference: 'Colossenses 1:15–20',
    bookName: 'Colossenses',
    testament: 'NT',
    category: 'temas_teologicos',
    categoryLabel: 'Temas Teológicos',
    title: 'A supremacia e suficiência de Jesus Cristo',
    summary: 'O grande hino cristológico de Colossenses apresentando Cristo como Senhor da criação e Cabeça da Igreja.',
    readingMinutes: 6,
    focalVerse: '“Ele é a imagem do Deus invisível, o primogênito de toda a criação... para que em todas as coisas tenha a primazia.”',
    biblicalTextObservation:
      'Paulo exalta Jesus em dois grandes movimentos: Sua supremacia sobre toda a criação — tudo foi criado por meio dEle e para Ele (vv. 15–17) — e Sua supremacia sobre a nova criação e a Igreja, reconciliando todas as coisas pelo sangue da Sua cruz (vv. 18–20).',
    historicalCulturalContext:
      'A igreja em Colossos (evangelizada por Epafras) sofria pressão de ensinamentos sincretistas que combinavam misticismo, culto a anjos e regras ascéticas como se Cristo não fosse suficiente (Cl 2:8–23).',
    theologicalInterpretation:
      'O termo “primogênito” (prōtótokos) no uso bíblico indica supremacia de posição e herança (cf. Sl 89:27), não que Cristo tenha sido criado — o próprio v. 16 declara que todas as coisas foram criadas por Ele. Em Cristo habita corporalmente toda a plenitude da divindade (Cl 2:9).',
    practicalApplication:
      'Quando Cristo ocupa o centro da fé, o cristão não precisa buscar superstições, amuletos ou fórmulas místicas paralelas para se sentir seguro.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'A expressão “todas as coisas” repete-se seis vezes em cinco versículos, afirmando o alcance universal do senhorio de Cristo.' },
      { level: 2, name: 'Contexto imediato', content: 'Prepara diretamente a exortação de Colossenses 2:6–10: continuar andando em Cristo, no qual estamos completos.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'O Vale do Licos (Colossos, Laodiceia, Hierápolis) era marcado por sincretismo filosófico e religioso.' },
      { level: 4, name: 'Contexto geográfico', content: 'Colossos situava-se no interior da Ásia Menor, a leste de Éfeso.' },
      { level: 5, name: 'Investigação linguística', content: 'Eikōn (“imagem”) significa representação fiel e visível; prōtótokos expressa preeminência soberana.' },
      { level: 6, name: 'Interpretação teológica', content: 'Conecta criação e redenção: o mesmo Cristo que sustenta o universo é quem reconcilia o pecador pela cruz.' },
      { level: 7, name: 'Síntese e aplicação', content: 'A centralidade de Cristo dá critério seguro para discernir ensinos religiosos e manter uma fé sadia.' },
    ],
    themeTree: {
      root: 'Supremacia de Cristo',
      branches: [
        { label: 'Senhor da criação', insight: 'Tudo existe por meio dEle, nEle e para Ele (vv. 16–17).', children: ['João 1:1–3', 'Hebreus 1:2–3'] },
        { label: 'Cabeça da Igreja', insight: 'Primogênito dentre os mortos que dá vida e direção ao corpo.', children: ['Ressurreição', 'Unidade cristã'] },
        { label: 'Suficiência plena', insight: 'Refuta sincretismos e superstições espirituais (Cl 2:8–10).', children: ['Discernimento', 'Paz pela cruz'] },
      ],
    },
    reflectionQuestions: [
      'Como o versículo 16 esclarece o sentido correto da palavra “primogênito” no versículo 15?',
      'Por que compreender a suficiência de Cristo protege contra superstições religiosas?',
      'Que áreas da vida prática precisam hoje reconhecer a primazia de Jesus?',
    ],
    deepeningGuide: [
      'Compare Colossenses 1:15–20 com João 1:1–14, Filipenses 2:5–11 e Hebreus 1:1–4.',
      'Leia Colossenses 2:6–15 para ver as implicações pastorais desse hino.',
    ],
    connectedRefs: ['João 1:1–14', 'Salmo 89:27', 'Colossenses 2:8–10', 'Hebreus 1:1–4'],
  },
  {
    id: 'lab-2ti-2-15',
    chapterId: '2ti-2',
    reference: '2 Timóteo 2:15; 3:14–17',
    bookName: '2 Timóteo',
    testament: 'NT',
    category: 'contexto_aplicacao',
    categoryLabel: 'Contexto e Aplicação',
    title: 'Manejar bem a Palavra da Verdade',
    summary: 'Princípios bíblicos para estudar, interpretar e ensinar as Escrituras com fidelidade, humildade e propósito transformador.',
    readingMinutes: 5,
    focalVerse: '“Procura apresentar-te a Deus aprovado, como obreiro que não tem de que se envergonhar, que maneja bem a palavra da verdade.”',
    biblicalTextObservation:
      'Em sua última carta, Paulo instrui Timóteo a manejar com retidão a Palavra da verdade, evitando debates inúteis (2 Tm 2:14–16), e lembra que toda a Escritura é inspirada por Deus e útil para ensinar, repreender, corrigir e educar na justiça (2 Tm 3:16–17).',
    historicalCulturalContext:
      'Escrita em Roma pouco antes do martírio de Paulo (c. 66–67 d.C.), a carta prepara Timóteo para conduzir a igreja em Éfeso em meio a ensinos distorcidos e pressões externas.',
    theologicalInterpretation:
      'A Escritura é autoridade confiável inspirada por Deus (theópneustos). O propósito final de seu estudo não é vencer debates por vaidade, mas capacitar o cristão para toda boa obra com sabedoria e mansidão.',
    practicalApplication:
      'Diferenciar texto bíblico, interpretação e aplicação pessoal é uma forma prática de honrar o mandamento de manejar bem a Palavra.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'Quatro funções práticas da Escritura em 3:16: ensinar (o que é certo), repreender (onde erramos), corrigir (como voltar) e educar (como permanecer).' },
      { level: 2, name: 'Contexto imediato', content: 'Paulo contrasta o estudo sério da Palavra com “contendas de palavras” que apenas confundem os ouvintes (2:14).' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'Timóteo conhecia as Sagradas Letras desde a infância pela fé de sua avó Loide e sua mãe Eunice (1:5; 3:15).' },
      { level: 4, name: 'Contexto geográfico', content: 'Enviada da prisão em Roma para Timóteo na região de Éfeso.' },
      { level: 5, name: 'Investigação linguística', content: 'Orthotomeō (“manejar bem”) significa literalmente “cortar reto / traçar caminho reto”, como um artesão cuidadoso.' },
      { level: 6, name: 'Interpretação teológica', content: 'A inspiração bíblica fundamenta a confiança na Palavra como regra segura de fé e prática.' },
      { level: 7, name: 'Síntese e aplicação', content: 'Estudar com método, oração e honestidade intelectual edifica a fé própria e a dos ouvintes.' },
    ],
    themeTree: {
      root: 'Manejar bem a Palavra',
      branches: [
        { label: 'Método fiel', insight: 'Respeitar contexto, gênero literário e intenção do texto.', children: ['Exegese responsável', 'Evitar achismos'] },
        { label: 'Quatro utilidades', insight: 'Ensinar, repreender, corrigir e educar na justiça (3:16).', children: ['Formação do caráter', 'Prática do bem'] },
        { label: 'Espírito manso', insight: 'Em 2 Tm 2:24–25 o servo do Senhor instrui com mansidão.', children: ['Sem brigas estéreis', 'Amor à verdade'] },
      ],
    },
    reflectionQuestions: [
      'Qual a diferença entre estudar a Bíblia para aprender e usá-la apenas para vencer discussões?',
      'Como as quatro funções de 2 Timóteo 3:16 atuam juntas no crescimento espiritual?',
      'Que hábito simples pode melhorar a qualidade da sua leitura bíblica nesta semana?',
    ],
    deepeningGuide: [
      'Leia 2 Timóteo 2:14–26 e 3:14–17 observando o tom pastoral de Paulo.',
      'Compare com Esdras 7:10 (estudar, cumprir e ensinar a Lei do Senhor).',
    ],
    connectedRefs: ['Esdras 7:10', 'Atos 17:11', '2 Timóteo 2:24–25'],
  },
  {
    id: 'lab-rev-21-1',
    chapterId: 'rev-21',
    reference: 'Apocalipse 21:1–5',
    bookName: 'Apocalipse',
    testament: 'NT',
    category: 'passagens',
    categoryLabel: 'Livros e Passagens',
    title: 'Novos céus, nova terra e o consolo da eternidade',
    summary: 'Como o clímax do Apocalipse encerra a história bíblica com a presença definitiva de Deus restaurando toda a criação.',
    readingMinutes: 5,
    focalVerse: '“E lhes enxugará dos olhos toda lágrima, e a morte já não existirá...”',
    biblicalTextObservation:
      'João contempla novos céus e nova terra e a Nova Jerusalém descendo da parte de Deus, ouvindo a declaração solene: “Eis o tabernáculo de Deus com os homens”, seguida da promessa de que Deus enxugará toda lágrima e fará novas todas as coisas.',
    historicalCulturalContext:
      'Escrito por João na ilha de Patmos às sete igrejas da Ásia Menor que enfrentavam perseguição e pressão do culto imperial romano, o livro oferece consolo e perseverança à Igreja sofredora.',
    theologicalInterpretation:
      'A esperança cristã final não é um escapismo desencarnado, mas a renovação plena da criação na comunhão eterna com Deus — fechando em perfeita harmonia o arco iniciado em Gênesis 1–2 (a árvore da vida retorna em Ap 22:2).',
    practicalApplication:
      'A certeza do futuro em Cristo sustenta a esperança no luto e motiva o serviço fiel no presente, sem cair em especulações apocalípticas sensacionalistas.',
    levels: [
      { level: 1, name: 'Observação textual', content: 'A promessa não diz apenas “novas coisas”, mas “faço novas TODAS as coisas” (v. 5) — restauração, não descarte.' },
      { level: 2, name: 'Contexto imediato', content: 'Apocalipse 21–22 forma a conclusão esperançosa de toda a Bíblia, ecoando Gênesis 1–3 sem pecado nem maldição.' },
      { level: 3, name: 'Contexto histórico-cultural', content: 'A linguagem apocalíptica simbólica confortava comunidades perseguidas afirmando que o Cordeiro reina acima de qualquer império.' },
      { level: 4, name: 'Contexto geográfico', content: 'Visão recebida por João na pequena ilha de Patmos, no Mar Egeu.' },
      { level: 5, name: 'Investigação linguística', content: 'Kainós (“novo em qualidade / renovado”) destaca transformação qualitativa da criação.' },
      { level: 6, name: 'Interpretação teológica', content: 'O maior prêmio da eternidade é o próprio Deus habitando com Seu povo (“o tabernáculo de Deus com os homens”).' },
      { level: 7, name: 'Síntese e aplicação', content: 'Esperança escatológica saudável gera consolo, santidade e compaixão no tempo presente.' },
    ],
    themeTree: {
      root: 'Apocalipse 21:1–5',
      branches: [
        { label: 'Presença de Deus', insight: 'A promessa “Emanuel” (Deus conosco) atinge sua plenitude eterna.', children: ['Êxodo 25:8', 'João 1:14'] },
        { label: 'Consolo definitivo', insight: 'Fim do luto, do clamor, da dor e da morte.', children: ['Isaías 25:8', '1 Coríntios 15:54'] },
        { label: 'Arco Gênesis–Apocalipse', insight: 'Da criação original à criação restaurada com a árvore da vida.', children: ['Gênesis 2:9', 'Apocalipse 22:1–5'] },
      ],
    },
    reflectionQuestions: [
      'Como ler Apocalipse 21 junto com Gênesis 1–2 ilumina a unidade de toda a Bíblia?',
      'Por que a presença de Deus (“tabernáculo de Deus com os homens”) é o centro da esperança cristã?',
      'Como essa esperança transforma a maneira de encarar perdas e desafios hoje?',
    ],
    deepeningGuide: [
      'Compare Isaías 25:8 e 65:17 com Apocalipse 21:1–5.',
      'Leia Apocalipse 22:1–5 e liste os ecos diretos de Gênesis 2.',
    ],
    connectedRefs: ['Gênesis 2:9', 'Isaías 25:8', 'Isaías 65:17', 'Apocalipse 22:1–5'],
  },
  ...EXTRA_LAB_STUDIES,
  ...LAB_STUDIES_V040,
  ...LAB_STUDIES_V046,
];

export function getLabStudyDifficulty(study: LabStudy): LabDifficulty {
  if (study.difficulty) return study.difficulty;
  if (study.readingMinutes >= 7 || study.levels.length >= 7) return 'Avançado';
  if (study.readingMinutes >= 6 || study.category === 'temas_teologicos') return 'Intermediário';
  return 'Essencial';
}

export function filterLabStudies(
  studies: LabStudy[],
  opts: {
    category: 'all' | LabCategoryId;
    testament: 'ALL' | 'AT' | 'NT';
    difficulty?: 'Todas' | LabDifficulty;
    query?: string;
  }
): LabStudy[] {
  const normQ = (opts.query ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  return studies.filter((s) => {
    if (opts.category !== 'all' && s.category !== opts.category) return false;
    if (opts.testament !== 'ALL' && s.testament !== opts.testament) return false;
    if (opts.difficulty && opts.difficulty !== 'Todas' && getLabStudyDifficulty(s) !== opts.difficulty) {
      return false;
    }
    if (normQ) {
      const hay = [
        s.title,
        s.reference,
        s.bookName,
        s.summary,
        s.categoryLabel,
        s.focalVerse,
        ...s.connectedRefs,
      ]
        .join(' ')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      if (!hay.includes(normQ)) return false;
    }
    return true;
  });
}
