import { PROVERBS_DAILY_ENTRIES } from './proverbsData';

export type ProverbPerspectiveLens = 'pratica' | 'coracao' | 'cristo';

export interface ProverbPerspectiveEntry {
  id: string;
  day: number; // 1..31
  chapterId: string;
  lens: ProverbPerspectiveLens;
  lensLabel: string;
  title: string;
  focusVerseRef: string;
  focusVerseSummary: string;
  reflection: string;
  practicalStep: string;
  prayer: string;
  takeaways: string[];
}

interface ExtraChapterPerspectives {
  coracao: Omit<ProverbPerspectiveEntry, 'id' | 'day' | 'chapterId' | 'lens' | 'lensLabel'>;
  cristo: Omit<ProverbPerspectiveEntry, 'id' | 'day' | 'chapterId' | 'lens' | 'lensLabel'>;
}

export const PROVERB_LENS_META: Record<
  ProverbPerspectiveLens,
  { label: string; shortLabel: string; accent: string }
> = {
  pratica: {
    label: 'Sabedoria Prática',
    shortLabel: 'Prática',
    accent: 'text-gold-700 dark:text-gold-300',
  },
  coracao: {
    label: 'Coração e Caráter',
    shortLabel: 'Coração',
    accent: 'text-emerald-700 dark:text-emerald-300',
  },
  cristo: {
    label: 'Teologia e Cristo',
    shortLabel: 'Teologia',
    accent: 'text-sky-700 dark:text-sky-300',
  },
};

const EXTRA_PERSPECTIVES_BY_DAY: Record<number, ExtraChapterPerspectives> = {
  1: {
    coracao: {
      title: 'A coragem silenciosa de recusar o convite da multidão',
      focusVerseRef: 'Provérbios 1:10',
      focusVerseSummary: 'Filho meu, se os pecadores quiserem seduzir-te, não consintas.',
      reflection:
        'O coração jovem ou inseguro muitas vezes confunde pertencimento com cumplicidade. Provérbios 1 expõe como a sedução do erro promete atalho e comunhão instantânea, mas corrói a integridade por dentro. Aprender a dizer não sem hostilidade é um dos primeiros sinais de maturidade espiritual.',
      practicalStep:
        'Identifique um ambiente ou conversa onde você sente pressão para concordar com algo que fere sua consciência e prepare uma resposta serena e firme.',
      prayer:
        'Senhor, firma meu coração no Teu amor para que eu não negocie minha integridade em busca de aceitação humana. Em nome de Jesus, amém.',
      takeaways: [
        'Pertencer a Deus liberta da pressão do grupo',
        'Atalhos desonestos cobram um preço oculto',
        'Firmeza gentil protege a consciência',
      ],
    },
    cristo: {
      title: 'A Sabedoria que clama nas ruas e se encarna em Cristo',
      focusVerseRef: 'Provérbios 1:20–23',
      focusVerseSummary: 'A sabedoria clama lá fora; pelas praças levanta a sua voz.',
      reflection:
        'Diferente de filosofias escondidas em escolas fechadas, a sabedoria bíblica vai ao encontro das pessoas comuns nas praças e portas da cidade. No Novo Testamento, esse clamor ganha rosto em Jesus Cristo, que ensina nas ruas da Galileia e derrama Seu Espírito sobre os que se voltam para Ele (1 Coríntios 1:24).',
      practicalStep:
        'Leia Lucas 7:35 e Colossenses 2:2–3 após Provérbios 1 e anote como Cristo cumpre o chamado público da Sabedoria.',
      prayer:
        'Jesus, Sabedoria viva de Deus, abre meus ouvidos para escutar Tua voz no meio do barulho cotidiano. Amém.',
      takeaways: [
        'Deus toma a iniciativa de falar ao ser humano',
        'Ouvir o chamado de Cristo traz descanso real',
        'A promessa do Espírito renova a mente',
      ],
    },
  },
  2: {
    coracao: {
      title: 'Discernimento como escudo interior nas encruzilhadas',
      focusVerseRef: 'Provérbios 2:10–11',
      focusVerseSummary: 'Quando a sabedoria entrar no teu coração, o bom siso te guardará.',
      reflection:
        'Conhecer regras de fora para dentro cansa; amar a sabedoria de dentro para fora protege. Provérbios 2 ensina que o verdadeiro antídoto contra caminhos tortuosos acontece quando o conhecimento de Deus se torna agradável à alma, transformando a obediência em proteção viva.',
      practicalStep:
        'Substitua hoje uma decisão impulsiva por três perguntas: isso é verdadeiro, é justo e protege quem eu amo?',
      prayer:
        'Pai, faz da Tua verdade prazer para a minha alma e escudo para as minhas escolhas diárias. Em nome de Jesus, amém.',
      takeaways: [
        'Afeição pela verdade vence a sedução do erro',
        'Discernimento evita danos antes que aconteçam',
        'O caráter se forma na constância silenciosa',
      ],
    },
    cristo: {
      title: 'O Senhor mesmo é o tesouro que buscamos',
      focusVerseRef: 'Provérbios 2:5–6',
      focusVerseSummary: 'Porque o Senhor dá a sabedoria, e da sua boca vem o conhecimento.',
      reflection:
        'A busca de Provérbios 2 não termina em um conjunto abstrato de máximas, mas em relacionamento: “acharás o conhecimento de Deus”. O apóstolo Paulo ecoa essa promessa ao declarar que conhecer a Cristo Jesus supera tudo como a pérola de grande valor (Filipenses 3:8; Mateus 13:44–46).',
      practicalStep:
        'Ore hoje pedindo não apenas respostas para problemas práticos, mas intimidade mais profunda com o próprio Senhor.',
      prayer:
        'Senhor, que minha busca por sabedoria nunca substitua a busca por Tua presença. Tu és o meu maior tesouro. Amém.',
      takeaways: [
        'Toda sabedoria genuína procede da boca de Deus',
        'O alvo final do estudo bíblico é conhecer o Senhor',
        'Cristo é o tesouro escondido que vale toda entrega',
      ],
    },
  },
  3: {
    coracao: {
      title: 'A disciplina do Pai vista como cuidado e não rejeição',
      focusVerseRef: 'Provérbios 3:11–12',
      focusVerseSummary: 'O Senhor repreende a quem ama, assim como o pai ao filho a quem quer bem.',
      reflection:
        'Quando um plano falha ou a consciência nos corrige, a reação natural é ressentimento ou desânimo. Provérbios 3 reposiciona a correção divina dentro do amor paternal: Deus não nos disciplina para nos humilhar, mas para podar o que nos feriria mais adiante.',
      practicalStep:
        'Recorde uma correção ou frustração recente e agradeça a Deus por pelo menos um aprendizado que ela produziu em você.',
      prayer:
        'Pai amoroso, dá-me um coração ensinável para receber Tua correção sem dureza nem desespero. Em nome de Jesus, amém.',
      takeaways: [
        'Correção divina é expressão de filiação',
        'Orgulho resiste; humildade amadurece',
        'O cuidado do Pai alcança o longo prazo',
      ],
    },
    cristo: {
      title: 'A Sabedoria como Árvore da Vida restaurada na cruz',
      focusVerseRef: 'Provérbios 3:18',
      focusVerseSummary: 'É árvore de vida para os que a alcançam, e felizes são todos os que a retêm.',
      reflection:
        'A imagem da “árvore da vida” liga Provérbios diretamente ao Éden (Gênesis 2:9) e à Nova Jerusalém (Apocalipse 22:2). O que perdemos pela desobediência, Deus restaura em Cristo: nEle a sabedoria criadora que fundou a terra (Pv 3:19; Jo 1:3) se faz caminho de reconciliação e paz.',
      practicalStep:
        'Compare Provérbios 3:18–19 com João 1:1–4 e contemple Cristo como o Criador que sustenta o seu dia.',
      prayer:
        'Cristo, Árvore da Vida e Sabedoria eterna, renova minha esperança na Tua obra criadora e redentora. Amém.',
      takeaways: [
        'Provérbios conecta sabedoria cotidiana à história da criação',
        'Jesus é a Sabedoria eterna por meio de quem tudo foi feito',
        'A paz verdadeira flui da reconciliação com Deus',
      ],
    },
  },
  4: {
    coracao: {
      title: 'A disciplina do olhar e dos passos no cotidiano',
      focusVerseRef: 'Provérbios 4:25–27',
      focusVerseSummary: 'Os teus olhos olhem direito, e pondera a vereda de teus pés.',
      reflection:
        'Muitas quedas não nascem de uma grande rebelião, mas de pequenas distrações acumuladas. Provérbios 4 chama atenção para o corpo inteiro: ouvidos, olhos, boca e pés precisam caminhar na mesma direção que o coração. Foco espiritual é alinhar atenção e intenção.',
      practicalStep:
        'Escolha uma única distração recorrente de hoje e estabeleça um horário claro para deixá-la de lado enquanto foca no essencial.',
      prayer:
        'Senhor, alinha meus olhos, palavras e passos ao caminho reto que conduz à vida. Em nome de Jesus, amém.',
      takeaways: [
        'Onde o olhar pousa, os pés tendem a seguir',
        'Ponderar a vereda evita arrependimentos evitáveis',
        'Integridade é coerência entre coração e rotina',
      ],
    },
    cristo: {
      title: 'A vereda dos justos que brilha até o dia perfeito',
      focusVerseRef: 'Provérbios 4:18',
      focusVerseSummary: 'Mas a vereda dos justos é como a luz da aurora, que vai brilhando mais e mais até ser dia perfeito.',
      reflection:
        'A vida cristã raramente é um salto instantâneo à perfeição; ela se parece com o amanhecer progressivo. Em Jesus, a Luz do Mundo (João 8:12), a santificação avança de glória em glória até o encontro definitivo com Ele no dia perfeito.',
      practicalStep:
        'Não despreze pequenos avanços espirituais: anote um sinal concreto de crescimento que Deus operou em você no último ano.',
      prayer:
        'Jesus, Luz verdadeira, guia meus passos mesmo quando só enxergo o próximo metro da estrada. Amém.',
      takeaways: [
        'O crescimento espiritual é progressivo como a aurora',
        'Cristo é a Luz que dissipa a confusão interior',
        'A esperança cristã caminha rumo ao dia perfeito',
      ],
    },
  },
  5: {
    coracao: {
      title: 'Cuidar da memória para não negociar a paz',
      focusVerseRef: 'Provérbios 5:1–2',
      focusVerseSummary: 'Atende à minha sabedoria; inclina o teu ouvido ao meu entendimento, para que guardes a discrição.',
      reflection:
        'O capítulo 5 contrasta o mel imediato da impulsividade com o amargor prolongado das escolhas sem freio. Cultivando gratidão pelas bênçãos reais que Deus já deu, o coração fica menos vulnerável a ilusões passageiras que drenam energia, reputação e alegria.',
      practicalStep:
        'Liste três relacionamentos ou responsabilidades confiadas por Deus a você e faça um gesto concreto de cuidado por um deles hoje.',
      prayer:
        'Pai, guarda meus afetos de ilusões passageiras e enche-me de gratidão fiel pelo que já me confiaste. Em nome de Jesus, amém.',
      takeaways: [
        'Gratidão protege o coração contra ilusões',
        'Discrição preserva vínculos preciosos',
        'Pureza de vida gera leveza e confiança',
      ],
    },
    cristo: {
      title: 'O olhar santo e misericordioso do Deus que tudo vê',
      focusVerseRef: 'Provérbios 5:21',
      focusVerseSummary: 'Porque os caminhos do homem estão perante os olhos do Senhor, e ele considera todas as suas veredas.',
      reflection:
        'Viver diante dos olhos de Deus não é viver sob paranoia, mas sob transparência redimida. Em Cristo, não precisamos nos esconder atrás de máscaras: o mesmo Senhor que conhece cada vereda oculta oferece perdão na cruz e poder pelo Espírito para andar na luz (Hebreus 4:13–16).',
      practicalStep:
        'Traga à luz em oração sincera uma área onde você precisa de restauração, confiando na misericórdia de Cristo.',
      prayer:
        'Senhor, nada está oculto aos Teus olhos; purifica-me em Cristo e conduz-me na liberdade da luz. Amém.',
      takeaways: [
        'Transparência diante de Deus liberta da hipocrisia',
        'A onisciência de Deus caminha junto à graça em Cristo',
        'Andar na luz fortalece a comunhão',
      ],
    },
  },
  6: {
    coracao: {
      title: 'Guardando o coração contra a contenda e o cinismo',
      focusVerseRef: 'Provérbios 6:16–19',
      focusVerseSummary: 'Seis coisas o Senhor aborrece... o que semeia contendas entre irmãos.',
      reflection:
        'Entre as atitudes que mais ferem a comunidade está a língua que divide irmãos. Um coração sábio recusa alimentar fofocas, desconfianças gratuitas e soberba sutil, escolhendo ser instrumento de verdade amorosa e reconciliação onde outros acendem conflitos.',
      practicalStep:
        'Se surgir um comentário negativo sobre alguém ausente hoje, redirecione a conversa com graça ou silencie com firmeza.',
      prayer:
        'Espírito Santo, livra minha língua da soberba e da divisão, e usa minhas palavras para curar relacionamentos. Em nome de Jesus, amém.',
      takeaways: [
        'Unidade entre irmãos é preciosa para Deus',
        'Soberba e falsidade sempre corroem a comunhão',
        'Pacificadores refletem o caráter do Reino',
      ],
    },
    cristo: {
      title: 'O Fiador gracioso que pagou o que não podíamos quitar',
      focusVerseRef: 'Provérbios 6:1–5',
      focusVerseSummary: 'Livra-te como a gazela da mão do caçador.',
      reflection:
        'Provérbios 6 adverte com realismo contra assumir fianças impensadas por dívidas que não conseguimos pagar. Curiosamente, o evangelho revela a beleza única de Cristo: somente Ele, em liberdade soberana e amor perfeito, tornou-Se o Fiador de uma aliança superior, quitando nossa dívida moral na cruz (Hebreus 7:22).',
      practicalStep:
        'Pratique prudência financeira hoje e, ao mesmo tempo, adore a Cristo por ter assumido a dívida que ninguém mais poderia pagar.',
      prayer:
        'Jesus, Fiador da nova aliança, obrigado pela Tua graça impagável; ensina-me a administrar meus compromissos com sabedoria. Amém.',
      takeaways: [
        'Prudência prática e gratidão pelo evangelho andam juntas',
        'Cristo assumiu livremente a dívida do nosso pecado',
        'A verdadeira liberdade nasce na graça de Deus',
      ],
    },
  },
  7: {
    coracao: {
      title: 'A intimidade com a Palavra antes da hora da prova',
      focusVerseRef: 'Provérbios 7:4',
      focusVerseSummary: 'Dize à sabedoria: Tu és minha irmã; e chama ao entendimento teu parente.',
      reflection:
        'Ninguém vence a tentação no calor do instante se só procura a Palavra quando já está cercado. Chamar a sabedoria de “irmã” significa cultivar proximidade diária, afetuosa e natural com as Escrituras, para que o discernimento já esteja desperto antes da crise.',
      practicalStep:
        'Escolha um versículo curto desta semana e repita-o em voz baixa em dois momentos de pausa do seu dia.',
      prayer:
        'Senhor, faz da Tua Palavra companhia íntima do meu coração, não apenas um socorro de emergência. Em nome de Jesus, amém.',
      takeaways: [
        'Prevenção espiritual vence a improvisação',
        'Proximidade diária com a Bíblia educa os desejos',
        'Quem conhece o caminho seguro reconhece o desvio cedo',
      ],
    },
    cristo: {
      title: 'O Bom Pastor que conhece e protege Suas ovelhas',
      focusVerseRef: 'Provérbios 7:24–25',
      focusVerseSummary: 'Não se desvie para os caminhos dela o teu coração, e não te deixes perder nas suas veredas.',
      reflection:
        'Provérbios 7 retrata a tragédia de alguém que caminha sem pastor e sem discernimento rumo à própria ruína. O evangelho responde a essa vulnerabilidade humana com Jesus, o Bom Pastor que dá a vida pelas ovelhas e nos ensina a distinguir Sua voz fiel das vozes enganosas (João 10:11–14).',
      practicalStep:
        'Antes de dormir, examine seu dia com o Bom Pastor: onde você ouviu Sua voz com clareza e onde precisa de nova direção?',
      prayer:
        'Jesus, Bom Pastor, guarda meu coração dos desvios sutis e mantém meus ouvidos afinados à Tua voz. Amém.',
      takeaways: [
        'Não somos autossuficientes para caminhar sozinhos',
        'A voz de Cristo guia para pastos seguros',
        'Vigilância com graça substitui o medo paralisante',
      ],
    },
  },
  8: {
    coracao: {
      title: 'A beleza moral de odiar o orgulho e amar a transparência',
      focusVerseRef: 'Provérbios 8:13',
      focusVerseSummary: 'O temor do Senhor é odiar o mal; a soberba, a arrogância e o mau caminho eu odeio.',
      reflection:
        'Temer ao Senhor não é apenas evitar pecados escandalosos; inclui desarmar o orgulho sutil que nos faz sentir superiores aos outros. A sabedoria genuína produz clareza de fala, humildade para aprender e aversão à manipulação.',
      practicalStep:
        'Peça hoje a opinião sincera de alguém confiável sobre uma área onde você pode melhorar sem ficar na defensiva.',
      prayer:
        'Pai, arranca do meu coração a arrogância disfarçada e reveste-me de humildade verdadeira. Em nome de Jesus, amém.',
      takeaways: [
        'Humildade é a porta de entrada para continuar aprendendo',
        'O temor de Deus purifica motivações ocultas',
        'Transparência fortalece a confiança mútua',
      ],
    },
    cristo: {
      title: 'A Sabedoria eterna que se alegra junto ao Pai na criação',
      focusVerseRef: 'Provérbios 8:22–31',
      focusVerseSummary: 'Então eu estava com ele, como arquiteto... regozijando-me no seu mundo habitável.',
      reflection:
        'Provérbios 8 poetiza a sabedoria divina presente na fundação dos mares e dos céus, alegrando-se com a humanidade. A teologia apostólica contempla esse pano de fundo ao anunciar o Filho eterno, por meio de quem e para quem todas as coisas foram criadas (Colossenses 1:15–17; Hebreus 1:2–3).',
      practicalStep:
        'Contemple hoje algum detalhe da criação — o céu, uma planta, a ordem da natureza — e adore o Deus sábio que a sustenta.',
      prayer:
        'Senhor Criador, Tua sabedoria sustenta o universo e se revela plenamente em Cristo; ensina-me a viver em harmonia com Tua ordem. Amém.',
      takeaways: [
        'A sabedoria bíblica está enraizada no próprio caráter de Deus',
        'O universo traz a assinatura da sabedoria do Criador',
        'Em Cristo, a sabedoria eterna habita entre nós',
      ],
    },
  },
  9: {
    coracao: {
      title: 'Como reagimos à correção revela quem estamos nos tornando',
      focusVerseRef: 'Provérbios 9:8–9',
      focusVerseSummary: 'Repreende ao sábio, e ele te amará. Dá instrução ao sábio, e ele se fará mais sábio.',
      reflection:
        'Um dos testes mais honestos do caráter é a nossa reação quando alguém aponta um ponto cego. O zombador devolve ofensa e fecha as portas; o sábio agradece, examina o conselho à luz da Palavra e cresce com ele.',
      practicalStep:
        'Agradeça hoje a alguém que já o corrigiu com verdade e amor em alguma fase da sua caminhada.',
      prayer:
        'Senhor, faz de mim alguém que ama a verdade mais do que a própria imagem e recebe instrução com gratidão. Em nome de Jesus, amém.',
      takeaways: [
        'O sábio transforma correção em degrau de maturidade',
        'Defensividade constante bloqueia o crescimento',
        'Amigos verdadeiros ajudam a enxergar pontos cegos',
      ],
    },
    cristo: {
      title: 'O banquete da Sabedoria e a mesa da graça de Jesus',
      focusVerseRef: 'Provérbios 9:1–5',
      focusVerseSummary: 'A sabedoria edificou a sua casa... Vinde, comei do meu pão e bebei do vinho que misturei.',
      reflection:
        'Provérbios 9 contrasta duas mesas: a da Sabedoria, que convida abertamente para pão, vinho e vida, e a da Insensatez, que oferece águas furtadas que levam à morte. Jesus ecoa esse convite ao anunciar-Se como o Pão da Vida que convida os famintos ao banquete do Reino (João 6:35; Lucas 14:16–24).',
      practicalStep:
        'Aproxime-se da Palavra hoje não como obrigação fria, mas como quem se assenta à mesa farta preparada por Cristo.',
      prayer:
        'Jesus, Pão da Vida, aceito o Teu convite diário para me alimentar da Tua graça e abandonar mesas vazias. Amém.',
      takeaways: [
        'A vida cristã é um banquete de graça, não escassez',
        'Nossas escolhas diárias respondem a um dos dois convites',
        'Em Cristo há saciedade verdadeira para a alma',
      ],
    },
  },
  10: {
    coracao: {
      title: 'O silêncio prudente e a fala que se torna fonte de vida',
      focusVerseRef: 'Provérbios 10:11, 19',
      focusVerseSummary: 'A boca do justo é manancial de vida... no muito falar não falta transgressão.',
      reflection:
        'Em tempos de opiniões instantâneas, falar menos e melhor é uma disciplina contracultural. Provérbios 10 mostra que palavras ponderadas têm poder de refrigerar corações cansados, enquanto a pressa de comentar tudo multiplica feridas desnecessárias.',
      practicalStep:
        'Pratique hoje a regra do manancial: antes de enviar uma mensagem tensa, reduza-a à metade e verifique se ela edifica.',
      prayer:
        'Senhor, põe guarda à minha boca para que minhas palavras sejam manancial de vida e não ruído apressado. Em nome de Jesus, amém.',
      takeaways: [
        'Conter os lábios é sinal de força, não fraqueza',
        'Palavras boas alimentam e restauram pessoas',
        'Integridade no falar gera segurança interior',
      ],
    },
    cristo: {
      title: 'O amor que cobre transgressões e aponta para o Calvário',
      focusVerseRef: 'Provérbios 10:12',
      focusVerseSummary: 'O ódio excita contendas, mas o amor cobre todas as transgressões.',
      reflection:
        'Quando Pedro cita Provérbios 10:12 (1 Pedro 4:8), ele não defende esconder injustiças, mas recusar o espírito vingativo que expõe e destrói o próximo. Esse amor alcança sua medida máxima na cruz, onde Cristo cobriu definitivamente nossas transgressões com Seu sacrifício.',
      practicalStep:
        'Escolha perdoar hoje uma pequena ofensa cotidiana em vez de revidá-la ou comentá-la com terceiros.',
      prayer:
        'Cristo, obrigado pelo amor que cobriu minhas culpas na cruz; capacita-me a amar com misericórdia real. Amém.',
      takeaways: [
        'O ódio amplifica falhas; o amor busca restauração',
        '1 Pedro 4:8 aplica este provérbio à vida da igreja',
        'A graça recebida de Cristo nos capacita a perdoar',
      ],
    },
  },
  11: {
    coracao: {
      title: 'A generosidade que liberta o coração da escassez',
      focusVerseRef: 'Provérbios 11:24–25',
      focusVerseSummary: 'A alma generosa prosperará, e quem dá a beber será dessedentado.',
      reflection:
        'O medo da falta fecha as mãos e encolhe a alma; a generosidade abre espaço para confiança e comunhão. Provérbios 11 revela um paradoxo do Reino: quem reparte tempo, atenção e recursos descobre que o coração se enriquece em paz e propósito.',
      practicalStep:
        'Pratique um gesto discreto de generosidade hoje — seja de tempo, escuta, encorajamento ou recurso material.',
      prayer:
        'Pai generoso, livra-me do medo da escassez e ensina-me a alegria de abençoar sem esperar aplauso. Em nome de Jesus, amém.',
      takeaways: [
        'Generosidade cura o coração da ganância',
        'Abençoar outros renova a própria alma',
        'Integridade vale mais que lucro rápido',
      ],
    },
    cristo: {
      title: 'A balança justa diante do Deus reto e misericordioso',
      focusVerseRef: 'Provérbios 11:1',
      focusVerseSummary: 'Balança enganosa é abominação para o Senhor, mas o peso justo é o seu prazer.',
      reflection:
        'Deus se importa profundamente com a justiça concreta do mercado, do trabalho e dos acordos humanos. A teologia bíblica une santidade e ética: o mesmo Senhor que exige pesos justos nos reveste da justiça perfeita de Cristo para vivermos com honestidade radical no mundo.',
      practicalStep:
        'Revise hoje uma responsabilidade profissional, acadêmica ou doméstica e execute-a com padrão íntegro mesmo sem supervisão.',
      prayer:
        'Senhor justo, que minha fé em Cristo se traduza em honestidade impecável em cada pequena escolha. Amém.',
      takeaways: [
        'Espiritualidade autêntica não separa culto de ética',
        'Deus se agrada da integridade nos detalhes invisíveis',
        'A justiça de Cristo forma discípulos confiáveis',
      ],
    },
  },
  12: {
    coracao: {
      title: 'Palavras que curam a ansiedade e feridas silenciosas',
      focusVerseRef: 'Provérbios 12:18, 25',
      focusVerseSummary: 'A língua dos sábios é medicina... uma boa palavra alegra o coração abatido.',
      reflection:
        'Quase todas as pessoas que encontramos carregam algum peso invisível. Provérbios 12 mostra que uma frase impensada fere como espada, enquanto uma palavra verdadeira, dita no tempo certo, age como remédio capaz de levantar alguém abatido pela ansiedade.',
      practicalStep:
        'Envie hoje uma mensagem sincera e específica encorajando alguém que tem atravessado dias cansativos.',
      prayer:
        'Espírito Consolador, dá-me sensibilidade para oferecer palavras que curem e fortaleçam quem está cansado. Em nome de Jesus, amém.',
      takeaways: [
        'Palavras carregam poder real de ferir ou curar',
        'Ansiedade pesa o coração; encorajamento o alivia',
        'Ouvir com empatia precede a palavra sábia',
      ],
    },
    cristo: {
      title: 'A raiz inabalável dos que estão firmados na justiça',
      focusVerseRef: 'Provérbios 12:3, 12',
      focusVerseSummary: 'A raiz dos justos jamais será abalada.',
      reflection:
        'O que sustenta uma árvore na tempestade não é o brilho da copa, mas a profundidade oculta das raízes. No Novo Testamento, Paulo desenvolve essa imagem mostrando que somos arraigados e edificados em Cristo (Colossenses 2:7), seguros mesmo quando as circunstâncias mudam.',
      practicalStep:
        'Dedique 5 minutos de silêncio hoje para enraizar sua mente em uma promessa de Cristo em vez de reagir às urgências.',
      prayer:
        'Jesus, firma minhas raízes no Teu amor e na Tua verdade para que eu permaneça estável nos dias de vento forte. Amém.',
      takeaways: [
        'Estabilidade interior nasce de raízes profundas em Deus',
        'Aparências passam; o caráter enraizado permanece',
        'Em Cristo encontramos firmeza inabalável',
      ],
    },
  },
  13: {
    coracao: {
      title: 'Andar com sábios e proteger o coração da esperança adiada',
      focusVerseRef: 'Provérbios 13:12, 20',
      focusVerseSummary: 'Quem anda com os sábios será sábio... a esperança que se adia faz adoecer o coração.',
      reflection:
        'Provérbios 13 combina lucidez emocional e sabedoria relacional: reconhece que esperar por algo que demora dói na alma, e por isso precisamos caminhar perto de pessoas sábias que sustentem nossa fé nos intervalos longos da vida.',
      practicalStep:
        'Procure hoje conversar com um irmão ou mentor maduro na fé em vez de carregar uma frustração isoladamente.',
      prayer:
        'Pai, cerca-me de companhias que me aproximem de Ti e sustenta meu coração enquanto espero pelas Tuas promessas. Em nome de Jesus, amém.',
      takeaways: [
        'Companhias moldam silenciosamente nosso destino',
        'A Bíblia valida a dor da espera prolongada',
        'Comunhão sábia fortalece a perseverança',
      ],
    },
    cristo: {
      title: 'O desejo cumprido como árvore da vida no Reino de Deus',
      focusVerseRef: 'Provérbios 13:12b',
      focusVerseSummary: 'Mas o desejo cumprido é árvore de vida.',
      reflection:
        'Todo anseio legítimo por justiça, restauração e comunhão aponta para além deste mundo passageiro. Em Cristo, as promessas de Deus têm o “Sim” e o “Amém” (2 Coríntios 1:20), garantindo que a esperança depositada nEle jamais será decepcionada.',
      practicalStep:
        'Transforme hoje um desejo adiado em oração de entrega, descansando na fidelidade de Cristo.',
      prayer:
        'Senhor Jesus, minha esperança mais profunda está segura em Ti; renova meu ânimo com a certeza da Tua fidelidade. Amém.',
      takeaways: [
        'Esperança bíblica não é otimismo vago, mas confiança em Deus',
        'Em Cristo todas as promessas de Deus se cumprem',
        'A comunhão com Deus sustenta o coração na espera',
      ],
    },
  },
  14: {
    coracao: {
      title: 'O coração sereno como saúde para o corpo inteiro',
      focusVerseRef: 'Provérbios 14:29–30',
      focusVerseSummary: 'O ânimo sereno é a vida do corpo, mas a inveja é a podridão dos ossos.',
      reflection:
        'Séculos antes da medicina moderna estudar estresse e psicossomática, Provérbios 14 observou como a inveja, a comparação e a ira apressada desgastam o corpo e a mente. A serenidade de quem descansa em Deus preserva a saúde integral.',
      practicalStep:
        'Se perceber comparação ou inveja hoje, troque-a imediatamente por uma oração sincera abençoando a pessoa comparada.',
      prayer:
        'Senhor, cura meu coração da comparação e da impaciência, e derrama serenidade sobre minha mente e meu corpo. Em nome de Jesus, amém.',
      takeaways: [
        'Inveja consome por dentro quem a alimenta',
        'Paciência é sinal de grande entendimento',
        'Paz interior floresce na confiança em Deus',
      ],
    },
    cristo: {
      title: 'O refúgio seguro no temor do Senhor e a compaixão pelos pobres',
      focusVerseRef: 'Provérbios 14:26, 31',
      focusVerseSummary: 'No temor do Senhor há firme confiança... quem se compadece do necessitado honra ao Criador.',
      reflection:
        'Provérbios 14 une reverência teológica e amor prático ao vulnerável: honrar o Criador implica tratar com dignidade quem carrega Sua imagem. Jesus leva isso ao extremo em Mateus 25:40, identificando-Se pessoalmente com os pequeninos socorridos em amor.',
      practicalStep:
        'Ore por uma família ou pessoa em vulnerabilidade e descubra uma maneira concreta de servi-la nesta semana.',
      prayer:
        'Jesus, que minha reverência diante de Ti se manifeste em compaixão concreta pelos que mais precisam. Amém.',
      takeaways: [
        'Temer a Deus gera refúgio e segurança, não pânico',
        'Servir ao necessitado honra diretamente o Criador',
        'Cristo une adoração verdadeira e misericórdia ativa',
      ],
    },
  },
  15: {
    coracao: {
      title: 'A resposta branda que desarma conflitos acalorados',
      focusVerseRef: 'Provérbios 15:1, 18',
      focusVerseSummary: 'A resposta branda desvia o furor, mas a palavra dura suscita a ira.',
      reflection:
        'Responder no mesmo tom inflamado parece justiça imediata, mas apenas alimenta o incêndio. A mansidão de Provérbios 15 não é submissão passiva ao erro; é domínio próprio suficiente para escolher clareza e calma em vez de explosão.',
      practicalStep:
        'Na próxima discordância que surgir, baixe propositalmente o volume da voz e faça uma pergunta antes de argumentar.',
      prayer:
        'Espírito Santo, dá-me mansidão forte para responder com calma e verdade mesmo sob provocação. Em nome de Jesus, amém.',
      takeaways: [
        'Mansidão é força sob controle do Espírito',
        'O tom da fala decide o rumo de muitas conversas',
        'Coração alegre ilumina o ambiente ao redor',
      ],
    },
    cristo: {
      title: 'A presença atenta de Deus e a oração dos retos',
      focusVerseRef: 'Provérbios 15:3, 8',
      focusVerseSummary: 'Os olhos do Senhor estão em todo lugar... a oração dos retos é o seu contentamento.',
      reflection:
        'Deus não se impressiona com religiosidade performática, mas se alegra profundamente com a oração sincera do coração reconciliado. Em Cristo, nosso Sumo Sacerdote, temos acesso confiante ao trono da graça porque Ele mesmo intercede por nós (Hebreus 4:16; Romanos 8:34).',
      practicalStep:
        'Faça hoje uma oração breve e completamente honesta — sem frases prontas — sabendo que Deus tem prazer em ouvi-lo.',
      prayer:
        'Pai, obrigado porque em Cristo minha oração imperfeita mas sincera é acolhida com alegria diante de Ti. Amém.',
      takeaways: [
        'Deus prefere oração sincera a rituais vazios',
        'A onipresença de Deus é consolo para os que o buscam',
        'Cristo garante livre acesso ao Pai em oração',
      ],
    },
  },
  16: {
    coracao: {
      title: 'Dominar o próprio espírito vale mais que conquistar cidades',
      focusVerseRef: 'Provérbios 16:32',
      focusVerseSummary: 'Melhor é o longânimo do que o herói da guerra, e o que domina o seu espírito, do que o que toma uma cidade.',
      reflection:
        'Nossa cultura aplaude conquistas externas visíveis, mas a Escritura mede grandeza pelo autodomínio interior. Vencer a própria impaciência, o orgulho e os impulsos exige mais coragem diária do que impressionar multidões.',
      practicalStep:
        'Escolha uma pequena vitória de autodomínio hoje — seja na fala, na alimentação, no tempo de tela ou na paciência.',
      prayer:
        'Senhor, forma em mim o domínio próprio que vem do Teu Espírito, para que eu governe meus impulsos com sabedoria. Em nome de Jesus, amém.',
      takeaways: [
        'Autodomínio é maior que vitórias externas',
        'Orgulho precede a queda; humildade precede a honra',
        'Palavras doces aumentam a persuasão saudável',
      ],
    },
    cristo: {
      title: 'A soberania sábia de Deus sobre os planos humanos',
      focusVerseRef: 'Provérbios 16:9, 33',
      focusVerseSummary: 'O coração do homem traça o seu caminho, mas o Senhor lhe dirige os passos.',
      reflection:
        'Planejar com responsabilidade e descansar na providência divina não são opostos. Provérbios 16 celebra um Deus soberano que governa até o que parece acaso, conduzindo a história rumo ao Seu propósito redentor em Cristo (Efésios 1:11; Romanos 8:28).',
      practicalStep:
        'Escreva seu principal plano para esta semana e acrescente ao lado: “Se o Senhor quiser, e sob a Sua direção”.',
      prayer:
        'Soberano Deus, planejo com diligência, mas entrego o leme dos meus passos à Tua providência sábia em Cristo. Amém.',
      takeaways: [
        'Responsabilidade humana e soberania divina caminham juntas',
        'Nada escapa ao governo providencial de Deus',
        'Consagrar obras ao Senhor traz estabilidade aos planos',
      ],
    },
  },
  17: {
    coracao: {
      title: 'O valor raro de um coração alegre e de um amigo leal',
      focusVerseRef: 'Provérbios 17:17, 22',
      focusVerseSummary: 'Em todo tempo ama o amigo, e na angústia se faz o irmão... o coração alegre é bom remédio.',
      reflection:
        'Amizades superficiais sobrevivem apenas em dias fáceis; a amizade bíblica aparece justamente na angústia. E um coração reconciliado aprende a cultivar leveza e gratidão mesmo em meio às batalhas, funcionando como remédio para a alma.',
      practicalStep:
        'Entre em contato hoje com um amigo que atravessa um momento difícil apenas para perguntar como ele está e orar com ele.',
      prayer:
        'Senhor, ensina-me a ser um amigo leal nos dias de angústia e renova a alegria saudável no meu coração. Em nome de Jesus, amém.',
      takeaways: [
        'Lealdade na dificuldade revela o amigo verdadeiro',
        'Alegria fundamentada em Deus fortalece a alma',
        'Evitar reviver ofensas passadas preserva amizades',
      ],
    },
    cristo: {
      title: 'O crisol que purifica o coração e o Amigo mais chegado que um irmão',
      focusVerseRef: 'Provérbios 17:3',
      focusVerseSummary: 'O crisol prova a prata, e o forno, o ouro; mas aos corações prova o Senhor.',
      reflection:
        'Assim como o ourives aquece o metal não para destruí-lo, mas para remover impurezas até ver seu próprio reflexo, Deus permite provações que purificam nossa fé (1 Pedro 1:7). E em cada forno, não estamos sós: Jesus nos chama de amigos e caminha conosco (João 15:13–15).',
      practicalStep:
        'Diante de uma pressão atual, pergunte em oração: “Senhor, o que o Senhor deseja purificar em mim por meio disso?”',
      prayer:
        'Jesus, Amigo fiel e Refinador amoroso, purifica meu coração nas provações e faz brilhar em mim o Teu caráter. Amém.',
      takeaways: [
        'As provações nas mãos de Deus têm propósito purificador',
        'Cristo é o Amigo que deu a própria vida por nós',
        'O Senhor conhece e cuida do que está no íntimo',
      ],
    },
  },
  18: {
    coracao: {
      title: 'Ouvir antes de responder e vencer o isolamento egoísta',
      focusVerseRef: 'Provérbios 18:1, 13',
      focusVerseSummary: 'Responder antes de ouvir é estultícia e vergonha.',
      reflection:
        'Provérbios 18 denuncia dois hábitos comuns: isolar-se para não ser contrariado e interromper o outro porque já achamos saber tudo. A verdadeira inteligência relacional sabe escutar até o fim antes de formar juízo.',
      practicalStep:
        'Em uma conversa importante hoje, ouça a pessoa inteiramente e resuma o que entendeu antes de apresentar seu ponto de vista.',
      prayer:
        'Pai, livra-me da pressa de julgar e do isolamento orgulhoso; ensina-me a arte humilde de escutar bem. Em nome de Jesus, amém.',
      takeaways: [
        'Quem se isola busca apenas o próprio desejo',
        'Escutar os dois lados evita injustiças',
        'A língua carrega poder de vida ou morte',
      ],
    },
    cristo: {
      title: 'O Nome do Senhor como Torre Forte e refúgio espiritual',
      focusVerseRef: 'Provérbios 18:10',
      focusVerseSummary: 'Torre forte é o nome do Senhor, à qual o justo se acolhe e está seguro.',
      reflection:
        'Enquanto o versículo 11 lembra que a riqueza é apenas uma muralha imaginária, o versículo 10 apresenta o refúgio real: o Nome — isto é, o caráter revelado — do Senhor. No Novo Testamento, esse Nome se revela em Jesus, o único nome dado entre os homens pelo qual somos salvos e guardados (Atos 4:12).',
      practicalStep:
        'Quando sentir insegurança hoje, troque a tentativa de controle imediato por uma breve oração correndo para a Torre Forte.',
      prayer:
        'Senhor, o Teu Nome é minha Torre Forte; refugio-me em Cristo e descanso na segurança que o dinheiro não compra. Amém.',
      takeaways: [
        'Segurança material é frágil e ilusória',
        'O Nome do Senhor revela Seu caráter fiel e protetor',
        'Em Cristo temos refúgio acessível em qualquer hora',
      ],
    },
  },
  19: {
    coracao: {
      title: 'A glória silenciosa de relevar ofensas menores',
      focusVerseRef: 'Provérbios 19:11',
      focusVerseSummary: 'A discrição do homem o torna longânimo, e sua glória é perdoar as injúrias.',
      reflection:
        'Não é preciso transformar cada descuido alheio em batalha. Provérbios 19 mostra que a sensatez amplia nossa margem de paciência e transforma a capacidade de relevar ofensas em sinal de nobreza interior, não de fraqueza.',
      practicalStep:
        'Decida hoje deixar passar sem rancor uma irritação pequena, escolhendo paz em vez de disputa.',
      prayer:
        'Senhor, amplia minha paciência e dá-me nobreza espiritual para relevar ofensas com graça e lucidez. Em nome de Jesus, amém.',
      takeaways: [
        'Sensatez desacelera a ira impulsiva',
        'Perdoar demonstra maturidade e liberdade interior',
        'Escutar conselhos prepara um futuro sábio',
      ],
    },
    cristo: {
      title: 'O propósito firme do Senhor e a compaixão que honra a Deus',
      focusVerseRef: 'Provérbios 19:17, 21',
      focusVerseSummary: 'Muitos propósitos há no coração do homem, mas o desígnio do Senhor permanecerá.',
      reflection:
        'Nossos planos mudam com frequência, mas o propósito redentor de Deus permanece inabalável. Nesse mesmo capítulo, a compaixão pelos pobres é descrita como um ato feito diretamente ao Senhor — antecipando o coração compassivo de Jesus nos Evangelhos.',
      practicalStep:
        'Entregue uma incerteza do futuro ao desígnio firme de Deus e pratique hoje um ato concreto de misericórdia.',
      prayer:
        'Pai, descanso no Teu propósito eterno que nunca falha e peço um coração generoso semelhante ao de Jesus. Amém.',
      takeaways: [
        'O desígnio de Deus prevalece sobre frustrações humanas',
        'Misericórdia prática é adoração reconhecida por Deus',
        'O temor do Senhor conduz à vida plena',
      ],
    },
  },
  20: {
    coracao: {
      title: 'A integridade que deixa um legado de paz aos filhos',
      focusVerseRef: 'Provérbios 20:7',
      focusVerseSummary: 'O justo anda na sua integridade; felizes lhe são os filhos depois dele.',
      reflection:
        'Nossas escolhas privadas nunca são completamente privadas: elas moldam o clima emocional e espiritual de quem vem depois de nós. Andar em integridade — ser a mesma pessoa em público e em segredo — é uma das maiores heranças que alguém pode construir.',
      practicalStep:
        'Pergunte-se hoje: que hábito meu eu gostaria de ver multiplicado nas próximas gerações, e qual preciso corrigir agora?',
      prayer:
        'Senhor, dá-me constância para viver em integridade hoje, deixando marcas de fé e verdade para quem vier depois de mim. Amém.',
      takeaways: [
        'Integridade constrói confiança intergeracional',
        'Conselhos sábios extraem águas profundas do coração',
        'Honestidade vale mais que ganhos imediatos',
      ],
    },
    cristo: {
      title: 'A necessidade humana de purificação e a espera pela justiça de Deus',
      focusVerseRef: 'Provérbios 20:9, 22',
      focusVerseSummary: 'Quem pode dizer: Purifiquei o meu coração, estou limpo do meu pecado?',
      reflection:
        'Provérbios 20 faz uma pergunta devastadoramente honesta que nenhum esforço moral humano consegue responder com “eu”. Precisamos de alguém de fora de nós para purificar o coração — e o Novo Testamento responde: o sangue de Jesus nos purifica de todo pecado (1 João 1:7).',
      practicalStep:
        'Abandone hoje a autossuficiência moral e o desejo de vingança (v. 22), entregando ambos à graça e à justiça de Cristo.',
      prayer:
        'Jesus, só Tu podes purificar o coração humano; lavo minha alma na Tua graça e confio a Ti toda justiça. Amém.',
      takeaways: [
        'Ninguém purifica o próprio coração por esforço próprio',
        'O evangelho responde à pergunta de Provérbios 20:9',
        'Esperar no Senhor liberta do ciclo da vingança',
      ],
    },
  },
  21: {
    coracao: {
      title: 'Mais que aparência certa: motivações pesadas pelo Senhor',
      focusVerseRef: 'Provérbios 21:2–3',
      focusVerseSummary: 'Todo caminho do homem é reto aos seus próprios olhos, mas o Senhor sonda os corações.',
      reflection:
        'Somos especialistas em justificar nossas próprias atitudes. Provérbios 21 lembra que Deus olha além do discurso bem montado e avalia se há justiça e retidão verdadeiras nas motivações — isso lhe agrada muito mais do que gestos religiosos externos.',
      practicalStep:
        'Examine a motivação por trás de uma boa ação que você planeja fazer hoje: é serviço genuíno ou busca por validação?',
      prayer:
        'Senhor que sondas os corações, purifica minhas intenções para que minha justiça seja sincera diante de Ti. Em nome de Jesus, amém.',
      takeaways: [
        'Autoengano faz todo caminho parecer certo',
        'Obediência justa vale mais que religiosidade vazia',
        'Planos diligentes vencem a pressa impulsiva',
      ],
    },
    cristo: {
      title: 'O Rei dos reis que dirige corações e concede a verdadeira vitória',
      focusVerseRef: 'Provérbios 21:1, 31',
      focusVerseSummary: 'Prepara-se o cavalo para o dia da batalha, mas a vitória vem do Senhor.',
      reflection:
        'Até o coração dos governantes mais poderosos está nas mãos de Deus como canais de água. Preparar-se com excelência é dever nosso, mas reconhecer que a vitória pertence ao Senhor nos livra tanto da preguiça quanto da soberba, firmando nossa confiança no Rei Jesus.',
      practicalStep:
        'Prepare-se com dedicação para o principal desafio de hoje, mas comece orando para lembrar de quem vem a vitória.',
      prayer:
        'Senhor Soberano, guia as autoridades do mundo e recebe meu preparo de hoje, pois toda vitória verdadeira vem de Ti. Amém.',
      takeaways: [
        'Nenhuma autoridade humana está acima do governo de Deus',
        'Preparo diligente não substitui dependência do Senhor',
        'Cristo reina com justiça eterna',
      ],
    },
  },
  22: {
    coracao: {
      title: 'Construir um bom nome e educar com constância amorosa',
      focusVerseRef: 'Provérbios 22:1, 6',
      focusVerseSummary: 'Mais vale o bom nome do que as muitas riquezas; e o ser estimado é melhor do que a prata e o ouro.',
      reflection:
        'Reputação íntegra se constrói em anos de coerência e se perde em minutos de descuido. Provérbios 22 une o valor do bom nome à responsabilidade de formar novas gerações com exemplo vivo, humildade e prudência nas relações.',
      practicalStep:
        'Invista hoje tempo intencional ensinando ou encorajando alguém mais jovem na fé ou na vida prática.',
      prayer:
        'Pai, ajuda-me a zelar por um bom nome diante de Ti e dos homens, e a transmitir valores eternos com amor. Em nome de Jesus, amém.',
      takeaways: [
        'Caráter vale mais que patrimônio',
        'Humildade e temor do Senhor trazem honra verdadeira',
        'Formação espiritual se transmite no exemplo diário',
      ],
    },
    cristo: {
      title: 'Igualdade diante do Criador e o olhar generoso do Reino',
      focusVerseRef: 'Provérbios 22:2, 9',
      focusVerseSummary: 'O rico e o pobre se encontram; a todos eles faz o Senhor.',
      reflection:
        'Diante do Criador, classe social não cria hierarquia de valor humano. Em Cristo, essa verdade se concretiza na Igreja, onde ricos e pobres se assentam à mesma mesa da graça (Tiago 2:1–5) e repartem o pão com olhos generosos.',
      practicalStep:
        'Trate hoje com a mesma honra e atenção todas as pessoas com quem cruzar, independentemente de cargo ou condição social.',
      prayer:
        'Senhor Criador de todos, dá-me olhos generosos e um coração livre de acepção de pessoas, à semelhança de Jesus. Amém.',
      takeaways: [
        'Todo ser humano porta igual dignidade diante do Criador',
        'A generosidade reflete o coração do evangelho',
        'A igreja de Cristo derruba barreiras de status',
      ],
    },
  },
  23: {
    coracao: {
      title: 'Educar os apetites e comprar a verdade sem vendê-la',
      focusVerseRef: 'Provérbios 23:23, 26',
      focusVerseSummary: 'Compra a verdade e não a vendas; sim, a sabedoria, a disciplina e o entendimento.',
      reflection:
        'Provérbios 23 alerta contra excessos — na mesa, na ambição financeira e nas companhias — que lentamente anestesiam a consciência. O convite central do Pai é direto e afetuoso: “Dá-me, filho meu, o teu coração”, pois onde está o coração estão os nossos tesouros.',
      practicalStep:
        'Identifique um excesso ou consumo exagerado desta semana e escolha hoje um gesto simples de moderação consciente.',
      prayer:
        'Pai, entrego-Te novamente o meu coração; ensina-me a valorizar a verdade acima de todo ganho ou prazer passageiro. Amém.',
      takeaways: [
        'Moderação protege a clareza espiritual',
        'A verdade não está à venda por conveniência',
        'Deus deseja nosso coração inteiro, não apenas sobras',
      ],
    },
    cristo: {
      title: 'A esperança que não será frustrada e o Redentor poderoso',
      focusVerseRef: 'Provérbios 23:11, 17–18',
      focusVerseSummary: 'Porque o seu Redentor é forte; ele pleiteará a causa deles contra ti.',
      reflection:
        'O termo hebraico para “Redentor” (go’el) designa o parente próximo que defende e resgata o vulnerável. Em Provérbios 23, Deus mesmo assume esse papel — prefigurando Jesus Cristo, nosso Redentor forte que defende nossa causa e garante um futuro de esperança viva.',
      practicalStep:
        'Se a prosperidade de pessoas desonestas o desanimar hoje, releia Provérbios 23:17–18 e descanse no seu Redentor.',
      prayer:
        'Jesus, meu Redentor poderoso, obrigado porque minha causa e meu futuro estão guardados em Tuas mãos. Amém.',
      takeaways: [
        'Deus é o Go’el — o Redentor que defende o vulnerável',
        'Não vale a pena invejar o sucesso sem Deus',
        'Em Cristo nossa esperança tem futuro garantido',
      ],
    },
  },
  24: {
    coracao: {
      title: 'Levantar-se após a queda e cuidar do próprio campo',
      focusVerseRef: 'Provérbios 24:10, 16',
      focusVerseSummary: 'Porque sete vezes cairá o justo e se levantará.',
      reflection:
        'Maturidade não é nunca tropeçar, mas recusar ficar caído no desânimo ou no descuido. Provérbios 24 também retrata o campo coberto de espinhos pela negligência (v. 30–34): cuidar do coração, da família e da vocação exige manutenção regular, não abandono.',
      practicalStep:
        'Escolha uma “cerca caída” na sua rotina — algo negligenciado há tempos — e dê hoje o primeiro passo prático de reparo.',
      prayer:
        'Senhor, renova minhas forças no dia da angústia e dá-me constância para cuidar fielmente do campo que me confiaste. Amém.',
      takeaways: [
        'Resiliência espiritual nasce da graça que levanta',
        'Negligência prolongada gera ruína silenciosa',
        'Sabedoria constrói a casa com firmeza',
      ],
    },
    cristo: {
      title: 'A responsabilidade de socorrer quem caminha para a ruína',
      focusVerseRef: 'Provérbios 24:11–12',
      focusVerseSummary: 'Livra os que estão sendo levados para a morte... Porventura não o considerará aquele que pesa os corações?',
      reflection:
        'A indiferença diante do sofrimento alheio não pode se esconder atrás de “eu não sabia”. Esse chamado à coragem compassiva reflete o coração missionário de Jesus, que não desviou o olhar da nossa ruína, mas veio buscar e salvar o que se havia perdido (Lucas 19:10).',
      practicalStep:
        'Ore hoje por alguém que precisa conhecer a esperança do evangelho ou receber socorro concreto, e dê um passo de aproximação.',
      prayer:
        'Jesus, tira de mim a indiferença confortável e desperta meu coração para amar e socorrer o próximo com Tua compaixão. Amém.',
      takeaways: [
        'Omissão consciente não é neutralidade diante de Deus',
        'A compaixão de Cristo nos envia ao mundo',
        'Sabedoria é doce como mel para a alma que a encontra',
      ],
    },
  },
  25: {
    coracao: {
      title: 'Palavra no tempo certo e domínio próprio como muralha',
      focusVerseRef: 'Provérbios 25:11, 28',
      focusVerseSummary: 'Como maçãs de ouro em salvas de prata, assim é a palavra dita a seu tempo.',
      reflection:
        'Dizer a coisa certa na hora errada perde beleza; dizer com graça no momento oportuno produz impacto duradouro. Da mesma forma, Provérbios 25 compara quem não tem domínio próprio a uma cidade com muros derrubados — vulnerável a qualquer impulso externo.',
      practicalStep:
        'Antes de corrigir ou aconselhar alguém hoje, avalie o momento, o ambiente e o estado emocional da pessoa.',
      prayer:
        'Espírito Santo, reconstrói os muros do meu autodomínio e ensina-me a falar palavras belas no tempo oportuno. Em nome de Jesus, amém.',
      takeaways: [
        'O tempo certo multiplica o valor de uma boa palavra',
        'Sem domínio próprio ficamos vulneráveis a impulsos',
        'Humildade evita constrangimentos e disputas vãs',
      ],
    },
    cristo: {
      title: 'Vencer o mal com o bem à maneira do Sermão do Monte',
      focusVerseRef: 'Provérbios 25:21–22',
      focusVerseSummary: 'Se o que te aborrece tiver fome, dá-lhe pão para comer; se tiver sede, dá-lhe água para beber.',
      reflection:
        'Séculos antes do Novo Testamento, Provérbios 25 já antecipava a ética radical de Jesus e de Paulo em Romanos 12:20–21: responder à hostilidade com serviço concreto desarma o ciclo do ódio e aponta para a graça de Cristo, que nos amou quando ainda éramos inimigos.',
      practicalStep:
        'Ore hoje pedindo bênção genuína sobre uma pessoa difícil de conviver e planeje um gesto de cordialidade.',
      prayer:
        'Jesus, que amaste até os Teus inimigos, capacita-me a vencer o mal com o bem pelo poder do Teu Espírito. Amém.',
      takeaways: [
        'Romanos 12:20 cita diretamente este provérbio',
        'Bondade ativa rompe o ciclo da vingança',
        'O amor aos inimigos revela o coração do evangelho',
      ],
    },
  },
  26: {
    coracao: {
      title: 'Apagar o fogo da fofoca retirando a lenha',
      focusVerseRef: 'Provérbios 26:20',
      focusVerseSummary: 'Sem lenha, o fogo se apaga; e, não havendo maldizente, cessa a contenda.',
      reflection:
        'Muitos conflitos em famílias, trabalhos e igrejas só continuam acesos porque alguém segue repassando comentários. Provérbios 26 usa uma imagem simples e inesquecível: quando você recusa alimentar o boato, o fogo morre por falta de combustível.',
      practicalStep:
        'Decida hoje ser um “ponto final” para qualquer rumor, comentário malicioso ou indireta que chegar até você.',
      prayer:
        'Senhor, guarda meus ouvidos e minha língua para que eu nunca forneça lenha para conflitos entre irmãos. Em nome de Jesus, amém.',
      takeaways: [
        'Quem repassa fofoca mantém a briga acesa',
        'Não entrar em brigas alheias preserva a paz',
        'Sinceridade vence a bajulação enganosa',
      ],
    },
    cristo: {
      title: 'Sabedoria para discernir quando silenciar e quando responder',
      focusVerseRef: 'Provérbios 26:4–5',
      focusVerseSummary: 'Não respondas ao insensato segundo a sua estultícia... Responde ao insensato segundo a sua estultícia.',
      reflection:
        'Esses dois versículos vizinhos parecem opostos de propósito: eles ensinam que sabedoria não é fórmula mecânica, mas discernimento vivo. Jesus exemplificou perfeitamente esse equilíbrio — silenciando diante de acusações vazias em Seu julgamento (Mt 27:14) e respondendo com precisão quando a verdade precisava ser defendida.',
      practicalStep:
        'Diante de uma provocação hoje, peça discernimento em silêncio: este momento pede resposta breve ou silêncio digno?',
      prayer:
        'Jesus, Mestre perfeito do silêncio e da palavra certa, concede-me discernimento para cada conversa difícil. Amém.',
      takeaways: [
        'Sabedoria exige contexto, não respostas automáticas',
        'Jesus modelou quando calar e quando responder',
        'Orgulho de ser “sábio aos próprios olhos” cega a alma',
      ],
    },
  },
  27: {
    coracao: {
      title: 'Amizades que afiam o caráter como ferro contra ferro',
      focusVerseRef: 'Provérbios 27:6, 17',
      focusVerseSummary: 'Leais são as feridas feitas pelo que ama... Como o ferro com o ferro se afia, assim o homem, ao seu amigo.',
      reflection:
        'Bajulação massageia o ego no presente, mas prejudica o futuro; a amizade verdadeira tem coragem de falar a verdade em amor. Assim como o ferro só afia o ferro com algum atrito saudável, relacionamentos maduros nos lapidam para melhor.',
      practicalStep:
        'Cultive hoje uma conversa profunda e honesta com um amigo cristão, abrindo espaço para conselho mútuo.',
      prayer:
        'Pai, obrigado pelos amigos verdadeiros que me ajudam a crescer; ensina-me a falar a verdade com ternura e lealdade. Amém.',
      takeaways: [
        'Correção amorosa é prova de amizade leal',
        'Crescimento saudável acontece em comunidade',
        'Cuidado diário sustenta o rebanho e a casa',
      ],
    },
    cristo: {
      title: 'Humildade diante do amanhã e dependência da graça diária',
      focusVerseRef: 'Provérbios 27:1',
      focusVerseSummary: 'Não te glories do dia de amanhã, porque não sabes o que trará à luz.',
      reflection:
        'Tiago ecoa Provérbios 27:1 ao lembrar que nossa vida é como neblina e que todo plano depende da vontade do Senhor (Tiago 4:13–15). Reconhecer que não controlamos o amanhã não produz medo, mas liberdade para viver plenamente o dia de hoje confiando em Cristo.',
      practicalStep:
        'Em vez de se vangloriar ou se angustiar pelo mês inteiro, concentre-se em obedecer fielmente a Deus nas próximas horas.',
      prayer:
        'Senhor do tempo, entrego o meu amanhã em Tuas mãos e recebo com gratidão a graça que Tu me dás para hoje. Amém.',
      takeaways: [
        'O amanhã pertence exclusivamente ao Senhor',
        'Humildade substitui a presunção pela confiança',
        'Fidelidade no presente honra o Deus eterno',
      ],
    },
  },
  28: {
    coracao: {
      title: 'A coragem serena que nasce da consciência limpa',
      focusVerseRef: 'Provérbios 28:1',
      focusVerseSummary: 'Fogem os perversos, sem que ninguém os persiga; mas o justo é intrépido como o leão.',
      reflection:
        'Culpa não tratada transforma qualquer sombra em ameaça; consciência limpa produz paz e coragem estável. Provérbios 28 mostra que transparência, justiça com os vulneráveis e fidelidade no pouco constroem uma vida firme e confiável.',
      practicalStep:
        'Se há alguma pendência ética ou pedido de perdão pesando na sua consciência, dê o primeiro passo para resolvê-la hoje.',
      prayer:
        'Senhor, conserva minha consciência limpa diante de Ti e dos homens, e dá-me coragem mansa para fazer o que é certo. Amém.',
      takeaways: [
        'Integridade gera ousadia saudável',
        'Quem confia no próprio coração apenas se engana',
        'O fiel é abençoado na constância, não na pressa',
      ],
    },
    cristo: {
      title: 'Confissão honesta e a misericórdia que restaura pecadores',
      focusVerseRef: 'Provérbios 28:13',
      focusVerseSummary: 'O que encobre as suas transgressões jamais prosperará; mas o que as confessa e deixa alcançará misericórdia.',
      reflection:
        'Esconder o pecado consome energia e endurece o coração; confessá-lo e abandoná-lo abre a porta para a misericórdia divina. Em 1 João 1:9, essa promessa brilha em plena luz do evangelho: Cristo é fiel e justo para nos perdoar e purificar de toda injustiça.',
      practicalStep:
        'Reserve um momento de confissão sincera diante de Deus hoje, recebendo em fé o perdão completo garantido na cruz.',
      prayer:
        'Jesus, não quero encobrir minhas falhas; confesso-as diante de Ti, recebo Tua misericórdia e caminho em novidade de vida. Amém.',
      takeaways: [
        'Encobrir o erro bloqueia a cura espiritual',
        'Confissão genuína une honestidade e mudança de rota',
        'A cruz garante misericórdia para quem se arrepende',
      ],
    },
  },
  29: {
    coracao: {
      title: 'O temor dos homens como laço e a liberdade da confiança',
      focusVerseRef: 'Provérbios 29:25',
      focusVerseSummary: 'Quem teme ao homem arma ciladas, mas o que confia no Senhor está seguro.',
      reflection:
        'Viver tentando agradar a todos ou evitar críticas a qualquer custo aprisiona o coração. Provérbios 29 chama esse medo de “cilada”, pois nos faz calar quando deveríamos falar e ceder quando deveríamos permanecer firmes. Confiar no Senhor devolve nossa liberdade interior.',
      practicalStep:
        'Identifique uma decisão que você adiou por medo da opinião alheia e dê hoje um passo obediente diante de Deus.',
      prayer:
        'Senhor, liberta-me da cilada do medo das pessoas e firma meu coração na segurança de agradar somente a Ti. Em nome de Jesus, amém.',
      takeaways: [
        'Agradar pessoas acima de Deus aprisiona a alma',
        'Confiança no Senhor gera estabilidade interior',
        'Domínio da ira preserva a família e a igreja',
      ],
    },
    cristo: {
      title: 'Onde há revelação da Palavra, o povo encontra direção e vida',
      focusVerseRef: 'Provérbios 29:18',
      focusVerseSummary: 'Não havendo profecia, o povo se corrompe; mas o que guarda a lei, esse é feliz.',
      reflection:
        'A palavra “profecia” (visão/revelação) neste provérbio refere-se à Palavra revelada por Deus que orienta o povo — não a metas empresariais soltas. Onde as Escrituras são guardadas e Cristo, a Palavra encarnada, é proclamado, o povo encontra rumo, freio moral e verdadeira bem-aventurança.',
      practicalStep:
        'Valorize a exposição fiel da Bíblia na sua rotina e na sua igreja local, orando pelos que ensinam a Palavra.',
      prayer:
        'Deus da revelação, obrigado pelas Escrituras que iluminam nosso caminho e nos apontam para Cristo, nossa verdadeira visão. Amém.',
      takeaways: [
        'Visão bíblica significa submissão à Palavra revelada',
        'Guardar a instrução de Deus traz verdadeira felicidade',
        'Cristo é a revelação final e perfeita do Pai',
      ],
    },
  },
  30: {
    coracao: {
      title: 'A oração equilibrada de Agur: nem ganância nem desespero',
      focusVerseRef: 'Provérbios 30:7–9',
      focusVerseSummary: 'Não me dês nem a pobreza nem a riqueza; dá-me o pão que me for necessário.',
      reflection:
        'A oração de Agur é uma obra-prima de autoconhecimento espiritual: ele reconhece que tanto a abundância excessiva quanto a carência extrema podem tentar o coração. Pedir o pão necessário cultiva contentamento, honestidade e dependência saudável de Deus.',
      practicalStep:
        'Agradeça hoje pelo sustento concreto deste dia e avalie se algum desejo de consumo tem roubado seu contentamento.',
      prayer:
        'Senhor, afasta de mim a falsidade e a mentira; dá-me o pão necessário e um coração contente e grato em Ti. Em nome de Jesus, amém.',
      takeaways: [
        'Contentamento protege contra a ganância e o desespero',
        'Autoconhecimento nos mantém humildes na oração',
        'Pequenas criaturas da criação ensinam grande sabedoria',
      ],
    },
    cristo: {
      title: 'Toda Palavra de Deus é provada e aponta para o Filho',
      focusVerseRef: 'Provérbios 30:4–5',
      focusVerseSummary: 'Qual é o seu nome, e qual é o nome de seu filho?... Toda palavra de Deus é pura; ele é escudo para os que nele confiam.',
      reflection:
        'Agur contempla a grandeza insondável do Criador e lança uma pergunta cheia de reverência: “Qual é o seu nome, e qual é o nome de seu filho?” No Novo Testamento, o Pai responde plenamente revelando o Filho Jesus, em quem toda Palavra de Deus se confirma como escudo fiel.',
      practicalStep:
        'Leia Provérbios 30:4–5 ao lado de João 3:13 e adore a Deus pela clareza e confiabilidade das Escrituras.',
      prayer:
        'Pai eterno, Tua Palavra é pura e provada; obrigado por nos revelares o Teu Filho Jesus como nosso escudo e Salvador. Amém.',
      takeaways: [
        'As Escrituras são puras, provadas e dignas de confiança',
        'Não devemos acrescentar nem tirar da Palavra de Deus',
        'Cristo revela plenamente o Pai que sustenta o universo',
      ],
    },
  },
  31: {
    coracao: {
      title: 'Sabedoria cotidiana que une competência, compaixão e temor',
      focusVerseRef: 'Provérbios 31:26, 30',
      focusVerseSummary: 'Fala com sabedoria, e a instrução da bondade está na sua língua... a mulher que teme ao Senhor, essa será louvada.',
      reflection:
        'O retrato poético de Provérbios 31 não é uma lista de perfeccionismo exaustivo, mas um acróstico celebrando a sabedoria vivida na vida real: iniciativa, cuidado com a família, mãos abertas aos pobres, fala bondosa e temor do Senhor como raiz de todo valor duradouro.',
      practicalStep:
        'Honre e elogie hoje, de forma sincera, alguém que serve fielmente à família ou à igreja nos bastidores.',
      prayer:
        'Senhor, ensina-me a unir diligência, bondade na fala e temor do Teu Nome na beleza das tarefas comuns. Em nome de Jesus, amém.',
      takeaways: [
        'Caráter reverente supera beleza ou sucesso passageiros',
        'Força e dignidade caminham junto à ternura e generosidade',
        'A sabedoria brilha no cuidado fiel do cotidiano',
      ],
    },
    cristo: {
      title: 'A voz em favor dos sem voz e o Rei justo que serve',
      focusVerseRef: 'Provérbios 31:8–9',
      focusVerseSummary: 'Abre a boca a favor do mudo, pelo direito de todos os que se acham desamparados.',
      reflection:
        'Antes do famoso poema final, a mãe do rei Lemuel instrui o governante a usar sua influência não para privilégio próprio, mas para defender os aflitos e desamparados. Essa vocação real encontra cumprimento supremo em Jesus, o Rei justo que deu voz aos marginalizados e entregou a própria vida para nos redimir.',
      practicalStep:
        'Use hoje alguma influência, recurso ou palavra que você possui para defender ou encorajar alguém que não consegue se defender sozinho.',
      prayer:
        'Jesus, Rei justo e compassivo, ensina-me a usar minha voz e minhas mãos para refletir Tua justiça e graça no mundo. Amém.',
      takeaways: [
        'Autoridade bíblica existe para servir e proteger vulneráveis',
        'Cristo é o Rei perfeito que cumpre Provérbios 31:8–9',
        'O livro termina unindo temor do Senhor, justiça e serviço',
      ],
    },
  },
};

export const PROVERBS_PERSPECTIVES_BY_DAY: Record<number, ProverbPerspectiveEntry[]> =
  PROVERBS_DAILY_ENTRIES.reduce<Record<number, ProverbPerspectiveEntry[]>>((acc, base) => {
    const extra = EXTRA_PERSPECTIVES_BY_DAY[base.day];
    const pratica: ProverbPerspectiveEntry = {
      id: `pro-${base.day}-pratica`,
      day: base.day,
      chapterId: base.chapterId,
      lens: 'pratica',
      lensLabel: PROVERB_LENS_META.pratica.label,
      title: base.title,
      focusVerseRef: base.keyVerseRef,
      focusVerseSummary: base.keyVerseSummary,
      reflection: base.reflection,
      practicalStep: base.practicalChallenge,
      prayer: base.prayer,
      takeaways: base.takeaways,
    };

    const coracao: ProverbPerspectiveEntry = {
      id: `pro-${base.day}-coracao`,
      day: base.day,
      chapterId: base.chapterId,
      lens: 'coracao',
      lensLabel: PROVERB_LENS_META.coracao.label,
      ...extra.coracao,
    };

    const cristo: ProverbPerspectiveEntry = {
      id: `pro-${base.day}-cristo`,
      day: base.day,
      chapterId: base.chapterId,
      lens: 'cristo',
      lensLabel: PROVERB_LENS_META.cristo.label,
      ...extra.cristo,
    };

    acc[base.day] = [pratica, coracao, cristo];
    return acc;
  }, {});

export const ALL_PROVERBS_PERSPECTIVES: ProverbPerspectiveEntry[] = Object.values(
  PROVERBS_PERSPECTIVES_BY_DAY,
).flat();

export function getProverbPerspectivesForDay(day: number): ProverbPerspectiveEntry[] {
  const clamped = Math.min(31, Math.max(1, Math.floor(day)));
  return PROVERBS_PERSPECTIVES_BY_DAY[clamped] ?? PROVERBS_PERSPECTIVES_BY_DAY[1];
}

export function pickInitialPerspectiveIndex(randomFn: () => number = Math.random): number {
  const raw = Math.floor(randomFn() * 3);
  return Math.min(2, Math.max(0, raw));
}
