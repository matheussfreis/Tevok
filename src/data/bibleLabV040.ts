import type { LabStudy } from './bibleLabData';

/**
 * Tevok v0.4.0 — 12 brand-new, non-overlapping investigative studies for the Bible Lab,
 * expanding the catalog from 30 to 42 unique studies (zero duplicate chapterIds with v0.3.0).
 */
const RAW_LAB_STUDIES_V040: LabStudy[] = [
  {
    id: 'lab-v040-gen-1-creation',
    chapterId: 'gen-1',
    reference: 'Gênesis 1:1–2:3',
    bookName: 'Gênesis',
    testament: 'AT',
    category: 'passagens',
    categoryLabel: 'Investigação Textual',
    title: 'A simetria dos seis dias e a criação pela Palavra',
    summary: 'Análise literária dos domínios (dias 1–3) e preenchimentos (dias 4–6) em contraste com mitos mesopotâmicos.',
    readingMinutes: 8,
    focalVerse: '“No princípio, criou Deus os céus e a terra.”',
    biblicalTextObservation:
      'Gênesis 1 estrutura os dias criativos em pares paralelos: luz/luminares (1 e 4), águas-céu/peixes-aves (2 e 5), terra seca/animais-humanidade (3 e 6), culminando no sábado (2:1–3).',
    historicalCulturalContext:
      'Cosmogonias do Antigo Oriente Próximo retratavam o mundo surgindo de batalhas violentas entre deuses. Gênesis apresenta um único Criador soberano sem rivais.',
    theologicalInterpretation:
      'Estabelece a criação boa e intencional a partir da vontade divina e prepara o eco cristológico de João 1:1–3.',
    practicalApplication:
      'Praticar mordomia responsável e gratidão pela ordem e beleza da criação.',
    levels: [
      { level: 1, name: 'Estrutura', content: 'Compare os dias 1–3 (forma) com os dias 4–6 (plenitude).' },
      { level: 2, name: 'Contraste histórico', content: 'Sol e lua são “luzeiros” criados, nunca divindades.' },
      { level: 3, name: 'Eco no NT', content: 'João 1 e Colossenses 1:16 ligam Cristo à obra criadora.' },
    ],
    themeTree: {
      root: 'Criação Soberana',
      branches: [
        { label: 'Ordem', insight: 'A Palavra eficaz organiza o cosmos.', children: ['Gn 1:3', 'Sl 33:6'] },
        { label: 'Descanso', insight: 'O sétimo dia aponta comunhão com o Criador.', children: ['Gn 2:2–3', 'Hb 4:9'] },
      ],
    },
    reflectionQuestions: ['Como o descanso sabático confronta a idolatria do ativismo moderno?'],
    deepeningGuide: ['Compare com João 1:1–5 e Apocalipse 21:1–5'],
    connectedRefs: ['Salmo 33:6–9', 'João 1:1–3', 'Colossenses 1:16', 'Hebreus 11:3'],
  },
  {
    id: 'lab-v040-num-6-blessing',
    chapterId: 'num-6',
    reference: 'Números 6:22–27',
    bookName: 'Números',
    testament: 'AT',
    category: 'passagens',
    categoryLabel: 'Investigação Textual',
    title: 'A bênção sacerdotal e o nome sobre o povo',
    summary: 'Estrutura poética crescente de 3, 5 e 7 palavras hebraicas culminando em shalom.',
    readingMinutes: 6,
    focalVerse: '“O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti.”',
    biblicalTextObservation:
      'As três linhas hebraicas crescem em extensão e profundidade: proteção (3 palavras), graça luminosa (5) e paz integral (7), selando o nome do Senhor sobre Israel.',
    historicalCulturalContext:
      'Os amuletos de prata de Ketef Hinnom (séc. VII–VI a.C.), encontrados em Jerusalém, preservam a mais antiga inscrição bíblica conhecida contendo exatamente essa bênção.',
    theologicalInterpretation:
      'A bênção bíblica não é fórmula mágica, mas súplica comunitária baseada na iniciativa graciosa de Deus.',
    practicalApplication:
      'Interceder pela paz e proteção da igreja e da família confiando no favor imerecido do Senhor.',
    levels: [
      { level: 1, name: 'Forma poética', content: 'Três invocações trinitárias de YHWH em progressão.' },
      { level: 2, name: 'Arqueologia', content: 'Ketef Hinnom preserva o texto antes do exílio babilônico.' },
      { level: 3, name: 'Cumprimento', content: 'Paz plena mediada por Cristo (Ef 2:14).' },
    ],
    themeTree: {
      root: 'Bênção de YHWH',
      branches: [
        { label: 'Preservação', insight: 'Deus guarda Seu povo no deserto.', children: ['Nm 6:24', 'Sl 121:7'] },
        { label: 'Shalom', insight: 'Paz integral e reconciliação.', children: ['Nm 6:26', 'Jo 14:27'] },
      ],
    },
    reflectionQuestions: ['Por que o “resplandecer do rosto” de Deus significa aceitação pessoal e graça?'],
    deepeningGuide: ['Consulte “Shalom” no Glossário e nos exercícios de Hebraico'],
    connectedRefs: ['Salmo 67:1', 'João 14:27', '2 Coríntios 13:13'],
  },
  {
    id: 'lab-v040-deu-6-shema',
    chapterId: 'deu-6',
    reference: 'Deuteronômio 6:4–9',
    bookName: 'Deuteronômio',
    testament: 'AT',
    category: 'temas_teologicos',
    categoryLabel: 'Investigação Teológica',
    title: 'O Shemá: monoteísmo, amor total e discipulado no lar',
    summary: 'Como a confissão central de Israel une doutrina verdadeira, afeto indiviso e ensino cotidiano.',
    readingMinutes: 7,
    focalVerse: '“Ouve, ó Israel, o Senhor, nosso Deus, é o único Senhor.”',
    biblicalTextObservation:
      'Imediatamente após declarar a unicidade de Deus, Moisés ordena amá-Lo com todo coração, alma e força — e conversar sobre Sua Palavra ao sentar, andar, deitar e levantar.',
    historicalCulturalContext:
      'Tratados de suserania do Oriente Antigo exigiam lealdade exclusiva ao soberano; Deuteronômio dirige essa aliança total ao único Deus vivo.',
    theologicalInterpretation:
      'Jesus cita o Shemá como o maior mandamento (Mc 12:29–30), unindo-o ao amor ao próximo (Lv 19:18).',
    practicalApplication:
      'Fazer do lar e da rotina diária espaços naturais de discipulado bíblico.',
    levels: [
      { level: 1, name: 'Confissão', content: 'Shemá (“Ouve”) significa ouvir com obediência.' },
      { level: 2, name: 'Aliança', content: 'A lei é resposta grata à libertação já realizada.' },
      { level: 3, name: 'Síntese NT', content: '1 Coríntios 8:6 integra Pai e Filho na confissão monoteísta.' },
    ],
    themeTree: {
      root: 'Amor indiviso a Deus',
      branches: [
        { label: 'Devoção', insight: 'Coração, alma e força alinhados.', children: ['Dt 6:5'] },
        { label: 'Educação', insight: 'Transmissão geracional no cotidiano.', children: ['Dt 6:7', 'Ef 6:4'] },
      ],
    },
    reflectionQuestions: ['Quais momentos da sua semana podem se tornar espaços de ensino bíblico intencional?'],
    deepeningGuide: ['Compare com Marcos 12:28–31 e 1 Coríntios 8:6'],
    connectedRefs: ['Levítico 19:18', 'Marcos 12:29–31', '1 Coríntios 8:6'],
  },
  {
    id: 'lab-v040-2sa-7-covenant',
    chapterId: '2sa-7',
    reference: '2 Samuel 7:8–16',
    bookName: '2 Samuel',
    testament: 'AT',
    category: 'contexto_aplicacao',
    categoryLabel: 'Investigação Histórica',
    title: 'A Aliança Davídica: “Eu te edificarei uma casa”',
    summary: 'O jogo de palavras hebraico entre “casa” (templo) e “casa” (dinastia eterna) que prepara o Messias.',
    readingMinutes: 8,
    focalVerse: '“A tua casa e o teu reino serão firmados para sempre diante de ti.”',
    biblicalTextObservation:
      'Davi deseja construir uma casa física (templo) para a arca. O profeta Natã transmite a resposta divina: Deus mesmo construirá uma casa (linhagem eterna) para Davi.',
    historicalCulturalContext:
      'A Estela de Tel Dã (séc. IX a.C.) fornece atestação extrabíblica da expressão “Casa de Davi” na região.',
    theologicalInterpretation:
      'Embora os filhos terrenos falhem e sejam disciplinados, a promessa incondicional encontra cumprimento definitivo no reinado eterno de Jesus, Filho de Davi.',
    practicalApplication:
      'Confiar nos propósitos de Deus mesmo quando nossos planos legítimos são redirecionados por Ele.',
    levels: [
      { level: 1, name: 'Ironia literária', content: 'Quem edifica casa para quem? A iniciativa pertence a Deus.' },
      { level: 2, name: 'Contexto histórico', content: 'Ponte com a monarquia e a inscrição de Tel Dã.' },
      { level: 3, name: 'Cristologia', content: 'Lucas 1:32–33 proclama o cumprimento em Jesus.' },
    ],
    themeTree: {
      root: 'Aliança Davídica',
      branches: [
        { label: 'Graça soberana', insight: 'Deus toma a iniciativa antes do templo.', children: ['2 Sm 7:11'] },
        { label: 'Reino eterno', insight: 'Cumprido no Filho de Davi.', children: ['2 Sm 7:16', 'Lc 1:32–33'] },
      ],
    },
    reflectionQuestions: ['Como lidar com maturidade quando Deus diz “não” a um bom projeto pessoal?'],
    deepeningGuide: ['Consulte Estela de Tel Dã na Enciclopédia Mundo Bíblico'],
    connectedRefs: ['Salmo 89:3–4', 'Isaías 9:6–7', 'Lucas 1:32–33'],
  },
  {
    id: 'lab-v040-psa-110-priest',
    chapterId: 'psa-110',
    reference: 'Salmo 110:1–4',
    bookName: 'Salmos',
    testament: 'AT',
    category: 'passagens',
    categoryLabel: 'Investigação Comparativa',
    title: 'Salmo 110: o texto do AT mais citado no NT',
    summary: 'Como um único salmo une realeza davídica e sacerdócio eterno segundo a ordem de Melquisedeque.',
    readingMinutes: 8,
    focalVerse: '“Disse o Senhor ao meu Senhor: Assenta-te à minha direita.”',
    biblicalTextObservation:
      'Davi distingue YHWH de “meu Senhor” (um rei superior a ele mesmo) e anuncia o juramento irrevogável de um sacerdote-rei eterno.',
    historicalCulturalContext:
      'Em Israel, reis pertenciam a Judá e sacerdotes a Levi. Reunir ambos os ofícios apontava para uma figura singular acima da ordem levítica.',
    theologicalInterpretation:
      'Jesus aplica o v. 1 a Si mesmo (Mc 12:35–37), Pedro em Pentecostes (At 2:34–35) e Hebreus desenvolve o v. 4 sobre o sacerdócio perfeito de Cristo.',
    practicalApplication:
      'Descansar no ministério intercessor presente de Cristo exaltado à direita do Pai.',
    levels: [
      { level: 1, name: 'Enigma real', content: 'Como o filho de Davi é também Senhor de Davi?' },
      { level: 2, name: 'Eco de Gênesis 14', content: 'Retorno à figura misteriosa de Melquisedeque.' },
      { level: 3, name: 'Uso apostólico', content: 'Base para a exaltação de Cristo em Atos e Hebreus.' },
    ],
    themeTree: {
      root: 'Rei e Sacerdote Eterno',
      branches: [
        { label: 'Exaltação', insight: 'Autoridade real à direita do Pai.', children: ['Sl 110:1', 'At 2:34'] },
        { label: 'Intercessão', insight: 'Sacerdócio superior sem fim.', children: ['Sl 110:4', 'Hb 7:17'] },
      ],
    },
    reflectionQuestions: ['Por que a união de rei e sacerdote em Cristo nos dá simultaneamente confiança e segurança?'],
    deepeningGuide: ['Compare com Gênesis 14:18–20 e Hebreus 7'],
    connectedRefs: ['Gênesis 14:18–20', 'Marcos 12:35–37', 'Atos 2:34–36', 'Hebreus 7:1–25'],
  },
  {
    id: 'lab-v040-isa-61-luk-4',
    chapterId: 'isa-61',
    reference: 'Isaías 61:1–2',
    bookName: 'Isaías',
    testament: 'AT',
    category: 'passagens',
    categoryLabel: 'Investigação Comparativa',
    title: 'Isaías 61 × Lucas 4: o ano aceitável do Senhor',
    summary: 'Por que Jesus interrompe a leitura na sinagoga de Nazaré exatamente antes do “dia da vingança”?',
    readingMinutes: 7,
    focalVerse: '“O Espírito do Senhor Deus está sobre mim, porque o Senhor me ungiu para pregar boas-novas.”',
    biblicalTextObservation:
      'Em Lucas 4:18–21, Jesus lê o anúncio do jubileu de Isaías 61, fecha o rolo antes da menção ao juízo final e afirma: “Hoje se cumpriu esta Escritura”.',
    historicalCulturalContext:
      'O Ano do Jubileu (Lv 25) previa libertação de cativos e restauração de dívidas — símbolo poderoso do alívio messiânico.',
    theologicalInterpretation:
      'A pausa profética distingue a primeira vinda de Cristo (tempo da graça e salvação) da Sua segunda vinda (consumação da justiça final).',
    practicalApplication:
      'Anunciar o evangelho como boas-novas de graça, cura interior e restauração comunitária.',
    levels: [
      { level: 1, name: 'Comparação textual', content: 'Repare exatamente onde Jesus para de ler.' },
      { level: 2, name: 'Jubileu', content: 'Eco de Levítico 25 em perspectiva messiânica.' },
      { level: 3, name: 'Tempo da Igreja', content: 'Ainda vivemos no “ano aceitável” da salvação.' },
    ],
    themeTree: {
      root: 'Missão Ungida pelo Espírito',
      branches: [
        { label: 'Graça hoje', insight: 'Boas-novas aos pobres e quebrantados.', children: ['Is 61:1', 'Lc 4:18'] },
        { label: 'Justiça futura', insight: 'Dia da vingança reservado à consumação.', children: ['Is 61:2b'] },
      ],
    },
    reflectionQuestions: ['Qual impacto tem perceber que a missão de Jesus começou com unção do Espírito para abençoar feridos?'],
    deepeningGuide: ['Leia Lucas 4:16–30 na Bíblia do Tevok'],
    connectedRefs: ['Levítico 25:8–17', 'Lucas 4:16–21', '2 Coríntios 6:2'],
  },
  {
    id: 'lab-v040-dan-7',
    chapterId: 'dan-7',
    reference: 'Daniel 7:1–14',
    bookName: 'Daniel',
    testament: 'AT',
    category: 'contexto_aplicacao',
    categoryLabel: 'Investigação Histórica',
    title: 'Os quatro reinos e o Filho do Homem',
    summary: 'Leitura responsável do gênero apocalíptico sem sensacionalismo nem especulações datadas.',
    readingMinutes: 8,
    focalVerse: '“Foi-lhe dado domínio, e glória, e o reino, para que todos os povos o servissem.”',
    biblicalTextObservation:
      'Quatro animais emergem do mar revolto e são julgados pelo Ancião de Dias; em contraste, alguém “como um filho de homem” recebe domínio eterno.',
    historicalCulturalContext:
      'A apocalíptica consola comunidades sob impérios terrenos (Babilônia, Medo-Pérsia, Grécia e Roma/potências subsequentes na interpretação clássica).',
    theologicalInterpretation:
      'Jesus assume o título “Filho do Homem” (Mc 14:62), ligando Sua autoridade celestial ao Reino indestrutível.',
    practicalApplication:
      'Discernir crises globais com serenidade firmada na soberania eterna de Deus.',
    levels: [
      { level: 1, name: 'Símbolos', content: 'Mar = instabilidade das nações; bestas = impérios opressores.' },
      { level: 2, name: 'Contraste', content: 'Reinos humanos passam; o Reino do Filho permanece.' },
      { level: 3, name: 'NT', content: 'Mateus 26:64 e Apocalipse 1:7.' },
    ],
    themeTree: {
      root: 'Soberania sobre os impérios',
      branches: [
        { label: 'Tribunal divino', insight: 'A história presta contas a Deus.', children: ['Dn 7:9–10'] },
        { label: 'Reino eterno', insight: 'Vitória final do Filho do Homem.', children: ['Dn 7:14', 'Ap 11:15'] },
      ],
    },
    reflectionQuestions: ['Por que evitar especulações sensacionalistas protege a esperança cristã real?'],
    deepeningGuide: ['Compare com Daniel 2 e Apocalipse 11'],
    connectedRefs: ['Daniel 2:44', 'Mateus 26:64', 'Apocalipse 1:13'],
  },
  {
    id: 'lab-v040-hab-2-faith',
    chapterId: 'hab-2',
    reference: 'Habacuque 2:1–4',
    bookName: 'Habacuque',
    testament: 'AT',
    category: 'passagens',
    categoryLabel: 'Investigação Comparativa',
    title: '“O justo viverá pela fé” no AT e em Paulo',
    summary: 'Como a resposta de Deus ao clamor do profeta contra a injustiça ecoa em Romanos, Gálatas e Hebreus.',
    readingMinutes: 7,
    focalVerse: '“Eis o soberbo; sua alma não é reta nele; mas o justo viverá pela sua fé.”',
    biblicalTextObservation:
      'Habacuque questiona por que Deus permite a arrogância babilônica. Deus assegura que a visão se cumprirá no tempo certo e chama o justo à fidelidade confiante.',
    historicalCulturalContext:
      'Às vésperas da invasão babilônica de Judá (fim do séc. VII a.C.), o profeta expressa luto e honestidade diante do aparente silêncio divino.',
    theologicalInterpretation:
      'O termo hebraico emunah une fé e firmeza fiel; o NT retoma o verso para enfatizar justificação (Rm 1:17; Gl 3:11) e perseverança (Hb 10:38).',
    practicalApplication:
      'Levar dúvidas sinceras em oração e seguir confiando mesmo sem respostas imediatas.',
    levels: [
      { level: 1, name: 'Lamento honesto', content: 'A fé bíblica dialoga com Deus na dor.' },
      { level: 2, name: 'Emunah', content: 'Confiança perseverante em tempos sombrios.' },
      { level: 3, name: 'Tríade NT', content: 'Romanos 1:17, Gálatas 3:11 e Hebreus 10:38.' },
    ],
    themeTree: {
      root: 'Viver pela fé',
      branches: [
        { label: 'Justificação', insight: 'Aceitação pela fé em Cristo.', children: ['Rm 1:17', 'Gl 3:11'] },
        { label: 'Perseverança', insight: 'Não recuar diante da espera.', children: ['Hc 2:3–4', 'Hb 10:38'] },
      ],
    },
    reflectionQuestions: ['Qual diferença existe entre incredulidade cínica e lamento honesto de fé?'],
    deepeningGuide: ['Leia Romanos 1:16–17 em paralelo'],
    connectedRefs: ['Romanos 1:17', 'Gálatas 3:11', 'Hebreus 10:37–38'],
  },
  {
    id: 'lab-v040-jhn-1-logos',
    chapterId: 'jhn-1',
    reference: 'João 1:1–18',
    bookName: 'João',
    testament: 'NT',
    category: 'temas_teologicos',
    categoryLabel: 'Investigação Teológica',
    title: 'O Verbo eterno que tabernaculou entre nós',
    summary: 'Como o prólogo de João dialoga simultaneamente com Gênesis 1, Êxodo 33 e a cultura grega.',
    readingMinutes: 8,
    focalVerse: '“E o Verbo se fez carne e habitou entre nós, cheio de graça e de verdade.”',
    biblicalTextObservation:
      'O verbo grego eskēnōsen (“armou sua tenda/tabernáculo”) conecta a encarnação de Jesus à presença gloriosa de Deus no tabernáculo do deserto.',
    historicalCulturalContext:
      'Tanto judeus (Sabedoria/Palavra de Deus) quanto gregos (Logos como razão ordenadora) compreendiam o peso da abertura — mas a afirmação de que o Logos “se fez carne” era radicalmente inédita.',
    theologicalInterpretation:
      'Assegura de forma cristalina a plena divindade e a plena humanidade de Jesus Cristo.',
    practicalApplication:
      'Conhecer o caráter do Pai olhando para a vida, graça e verdade reveladas em Jesus.',
    levels: [
      { level: 1, name: 'Eco de Gênesis', content: '“No princípio” retoma a criação.' },
      { level: 2, name: 'Eco de Êxodo', content: 'Glória, graça e verdade evocam Êxodo 33–34.' },
      { level: 3, name: 'Encarnação', content: 'Deus entra na história real em carne e osso.' },
    ],
    themeTree: {
      root: 'A Encarnação do Verbo',
      branches: [
        { label: 'Divindade', insight: 'O Verbo era Deus desde o princípio.', children: ['Jo 1:1'] },
        { label: 'Humanidade real', insight: 'Tabernaculou entre nós.', children: ['Jo 1:14', 'Fp 2:7'] },
      ],
    },
    reflectionQuestions: ['Por que afirmar que Deus se fez carne traz consolo real diante das fragilidades humanas?'],
    deepeningGuide: ['Estude “logos” nos exercícios de Grego do Tevok'],
    connectedRefs: ['Gênesis 1:1', 'Êxodo 34:6', 'Filipenses 2:6–8', 'Colossenses 1:15–19'],
  },
  {
    id: 'lab-v040-act-17-athens',
    chapterId: 'act-17',
    reference: 'Atos 17:16–34',
    bookName: 'Atos',
    testament: 'NT',
    category: 'contexto_aplicacao',
    categoryLabel: 'Investigação Histórica',
    title: 'Paulo no Areópago: ponte cultural sem sincretismo',
    summary: 'Como o apóstolo anuncia o Criador e a ressurreição a filósofos estoicos e epicureus em Atenas.',
    readingMinutes: 8,
    focalVerse: '“Pois nele vivemos, e nos movemos, e existimos.”',
    biblicalTextObservation:
      'Em vez de insultar os atenienses, Paulo parte da observação cultural (“Ao deus desconhecido”), cita poetas gregos e conduz firmemente à necessidade de arrependimento e à ressurreição.',
    historicalCulturalContext:
      'Atenas mantinha prestígio intelectual; epicureus duvidavam de providência divina ativa e estoicos inclinavam-se ao panteísmo racional.',
    theologicalInterpretation:
      'Apologética bíblica combina respeito genuíno pelo interlocutor com fidelidade inegociável ao evangelho da ressurreição.',
    practicalApplication:
      'Dialogar com colegas céticos ou de outras visões de mundo ouvindo bem antes de apresentar Cristo.',
    levels: [
      { level: 1, name: 'Ponto de contato', content: 'Observação atenta e respeitosa do contexto.' },
      { level: 2, name: 'Contraste firme', content: 'Deus não habita em templos feitos por mãos humanas.' },
      { level: 3, name: 'Clímax', content: 'A ressurreição divide ouvintes entre zombaria, curiosidade e fé.' },
    ],
    themeTree: {
      root: 'Apologética no Areópago',
      branches: [
        { label: 'Pontes culturais', insight: 'Usar referências compreensíveis.', children: ['At 17:23, 28'] },
        { label: 'Verdade central', insight: 'Ressurreição e prestação de contas.', children: ['At 17:30–31'] },
      ],
    },
    reflectionQuestions: ['Qual ponte respeitosa você pode usar ao conversar sobre fé com alguém distante da igreja?'],
    deepeningGuide: ['Explore Atenas e Bereia no Atlas Bíblico'],
    connectedRefs: ['Salmo 146:6', '1 Coríntios 9:22', '1 Pedro 3:15'],
  },
  {
    id: 'lab-v040-1co-15-resurrection',
    chapterId: '1co-15',
    reference: '1 Coríntios 15:1–20',
    bookName: '1 Coríntios',
    testament: 'NT',
    category: 'temas_teologicos',
    categoryLabel: 'Investigação Teológica',
    title: 'A ressurreição corporal como coração do evangelho',
    summary: 'Análise do credo primitivo (v. 3–7) e das consequências históricas e espirituais da vitória de Cristo.',
    readingMinutes: 8,
    focalVerse: '“Se Cristo não ressuscitou, é vã a nossa pregação, e vã a vossa fé.”',
    biblicalTextObservation:
      'Paulo transmite uma confissão antiquíssima recebida poucos anos após a cruz, listando testemunhas oculares — muitas ainda vivas — antes de argumentar que a ressurreição garante nossa futura restauração.',
    historicalCulturalContext:
      'O pensamento grego dualista desprezava o corpo físico, levando alguns em Corinto a negar a ressurreição corporal futura.',
    theologicalInterpretation:
      'O cristianismo não é mito moral atemporal, mas fé enraizada em acontecimento histórico verificável que inaugura a nova criação.',
    practicalApplication:
      'Servir com constância sabendo que no Senhor nenhum trabalho fiel é vão (1 Co 15:58).',
    levels: [
      { level: 1, name: 'Credo antigo', content: 'Morreu, sepultado, ressuscitou, apareceu (v. 3–7).' },
      { level: 2, name: 'Lógica teológica', content: 'Sem ressurreição não há perdão nem esperança eterna.' },
      { level: 3, name: 'Ética final', content: 'Perseverança prática decorre da vitória sobre a morte.' },
    ],
    themeTree: {
      root: 'Ressurreição de Cristo',
      branches: [
        { label: 'História', insight: 'Testemunhas oculares reais.', children: ['1 Co 15:5–8'] },
        { label: 'Esperança', insight: 'Primícias dos que dormem.', children: ['1 Co 15:20, 58'] },
      ],
    },
    reflectionQuestions: ['Por que o cristianismo rejeita a ideia de que a ressurreição seria apenas uma metáfora?'],
    deepeningGuide: ['Explore Corinto no Atlas e leia 1 Coríntios 15:50–58'],
    connectedRefs: ['Romanos 4:25', '1 Tessalonicenses 4:14', 'Apocalipse 1:18'],
  },
  {
    id: 'lab-v040-heb-11-faith',
    chapterId: 'heb-11',
    reference: 'Hebreus 11:1–16',
    bookName: 'Hebreus',
    testament: 'NT',
    category: 'personagens',
    categoryLabel: 'Investigação Comparativa',
    title: 'A fé dos patriarcas à luz da cidade eterna',
    summary: 'Como o autor de Hebreus relê Gênesis para fortalecer cristãos tentados a retroceder.',
    readingMinutes: 7,
    focalVerse: '“A fé é a certeza daquilo que esperamos e a prova das coisas que não vemos.”',
    biblicalTextObservation:
      'Usando a anáfora “pela fé”, o autor percorre Abel, Enoque, Noé, Abraão e Sara, destacando que morreram olhando de longe para uma pátria celestial.',
    historicalCulturalContext:
      'Os leitores originais sofriam pressão social e perda de bens, sentindo a tentação de abandonar a confissão pública em Cristo.',
    theologicalInterpretation:
      'Fé bíblica é confiança perseverante na fidelidade de Deus ancorada em promessas concretas — não otimismo vago.',
    practicalApplication:
      'Perseverar em obediência discreta mesmo quando o cumprimento pleno ainda está à frente.',
    levels: [
      { level: 1, name: 'Definição', content: 'Convicção fundamentada no caráter fiel de Deus.' },
      { level: 2, name: 'Retorno ao AT', content: 'Relê Gênesis sob prisma cristocêntrico.' },
      { level: 3, name: 'Aplicação', content: 'Conduz a fixar os olhos em Jesus (Hb 12:1–2).' },
    ],
    themeTree: {
      root: 'Fé perseverante',
      branches: [
        { label: 'Confiança', insight: 'Crer que Deus recompensa quem o busca.', children: ['Hb 11:6'] },
        { label: 'Esperança', insight: 'Peregrinos rumo à pátria celestial.', children: ['Hb 11:13–16'] },
      ],
    },
    reflectionQuestions: ['Por que Hebreus 11 não esconde as falhas humanas de Abraão ou Sara?'],
    deepeningGuide: ['Explore Abraão na rede de Personagens e no Atlas (Ur → Canaã)'],
    connectedRefs: ['Gênesis 12:1–4', 'Romanos 4:18–21', 'Hebreus 12:1–2'],
  },
];

export const LAB_STUDIES_V040: LabStudy[] = RAW_LAB_STUDIES_V040.map((s) => ({
  ...s,
  levels: [
    ...s.levels,
    { level: 4, name: 'Observação do texto', content: s.biblicalTextObservation },
    { level: 5, name: 'Contexto histórico-cultural', content: s.historicalCulturalContext },
    { level: 6, name: 'Síntese teológica', content: s.theologicalInterpretation },
    { level: 7, name: 'Aplicação e síntese', content: `${s.practicalApplication} Referências ligadas: ${s.connectedRefs.join(', ')}.` },
  ].slice(0, 7),
  reflectionQuestions:
    s.reflectionQuestions.length >= 3
      ? s.reflectionQuestions
      : [
          ...s.reflectionQuestions,
          `Qual detalhe de ${s.reference} mais ajuda a evitar interpretações fora de contexto?`,
          `Como a verdade central de “${s.title}” pode moldar sua prática cristã nesta semana?`,
        ].slice(0, 3),
  deepeningGuide:
    s.deepeningGuide.length >= 2
      ? s.deepeningGuide
      : [
          ...s.deepeningGuide,
          `Consulte as passagens paralelas: ${s.connectedRefs.slice(0, 3).join(', ')}.`,
        ],
}));

