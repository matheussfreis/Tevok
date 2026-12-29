import { FULL_BIBLE_BOOKS, type RawBibleData } from '../engine/bibleLibrary';
import { parseBibleReference } from '../engine/scriptureParser';
import { BIBLIOMANCY_EXPANSION_OT } from './bibliomancyExpansionOT';
import { BIBLIOMANCY_EXPANSION_NT } from './bibliomancyExpansionNT';
import {
  LEGACY_REFERENCE_OVERRIDES,
  resolveLegacyContext,
  resolveLegacyTheme,
} from './bibliomancyContextBase';

export const BIBLIOMANCY_THEMES = [
  'Todos',
  'Sabedoria e discernimento',
  'Fé e confiança em Deus',
  'Oração',
  'Amor e perdão',
  'Esperança',
  'Coragem',
  'Perseverança',
  'Arrependimento',
  'Obediência',
  'Justiça',
  'Humildade',
  'Santidade',
  'Relacionamentos',
  'Sofrimento e consolo',
  'Propósito e vocação',
  'Serviço cristão',
  'Maturidade espiritual',
  'Promessas e fidelidade de Deus',
  'Vida de Jesus e seus ensinamentos',
  'Ensinamentos apostólicos',
] as const;

export type BibliomancyTheme = (typeof BIBLIOMANCY_THEMES)[number];
export type ActiveBibliomancyTheme = Exclude<BibliomancyTheme, 'Todos'>;

export interface BibliomancyEntry {
  id: string;
  reference: string;
  verseText: string;
  theme: ActiveBibliomancyTheme;
  context: string;
  reflection: string;
  christLens: string;
  practicalGuidance: string;
  bookId: string;
  testament: 'AT' | 'NT';
}

type RawLegacyTuple = [
  ref: string,
  verse: string,
  legacyTheme: string,
  refl: string,
  christ: string,
  prac: string,
];

export type BibliomancyExpansionTuple = [
  ref: string,
  verse: string,
  theme: ActiveBibliomancyTheme,
  context: string,
  refl: string,
  christ: string,
  prac: string,
];

const OT_BOOK_IDS = new Set([
  'gen', 'exo', 'lev', 'num', 'deu', 'jos', 'jdg', 'rut', '1sa', '2sa',
  '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est', 'job', 'psa', 'pro',
  'ecc', 'sng', 'isa', 'jer', 'lam', 'ezk', 'dan', 'hos', 'jol', 'amo',
  'oba', 'jon', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal',
]);

function resolveBookMeta(reference: string): { bookId: string; testament: 'AT' | 'NT' } {
  const parsed = parseBibleReference(reference);
  const bookId = parsed?.bookId ?? 'psa';
  return {
    bookId,
    testament: OT_BOOK_IDS.has(bookId) ? 'AT' : 'NT',
  };
}

const BIBLIOMANCY_TUPLES: RawLegacyTuple[] = [
  // Sabedoria e Direção (24)
  ['Provérbios 3:5–6', 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento. Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas.', 'Sabedoria e Direção', 'Quando falta clareza, a ansiedade tenta assumir o controle. Entregar a direção a Deus é descansar em Sua sabedoria soberana.', 'Cristo é a Sabedoria de Deus encarnada que guiou Seus passos perfeitamente até a cruz.', 'Entregue hoje uma decisão pendente em oração antes de agir.'],
  ['Salmos 119:105', 'Lâmpada para os meus pés é a tua palavra e luz para o meu caminho.', 'Sabedoria e Direção', 'A Escritura não acende o horizonte inteiro de uma vez, mas ilumina com precisão o próximo passo.', 'Jesus é a Palavra viva e a Luz do mundo que conduz à vida eterna.', 'Leia ao menos um trecho bíblico hoje buscando luz para uma escolha real.'],
  ['Tiago 1:5', 'Se algum de vós tem falta de sabedoria, peça-a a Deus, que a todos dá liberalmente e não o lança em rosto; e ser-lhe-á dada.', 'Sabedoria e Direção', 'Reconhecer ignorância não é fraqueza; é o ponto de partida para receber discernimento do alto.', 'Em Cristo estão escondidos todos os tesouros da sabedoria e do conhecimento.', 'Peça discernimento concreto para o dilema que mais ocupa sua mente.'],
  ['Salmos 32:8', 'Instruir-te-ei e ensinar-te-ei o caminho que deves seguir; guiar-te-ei com os meus olhos.', 'Sabedoria e Direção', 'Deus não guia à distância com mapas frios, mas com olhar próximo e cuidado paternal.', 'O Bom Pastor chama Suas ovelhas pelo nome e caminha adiante delas.', 'Pare em silêncio por cinco minutos hoje para escutar Sua direção.'],
  ['Provérbios 16:3', 'Confia ao Senhor as tuas obras, e teus pensamentos serão estabelecidos.', 'Sabedoria e Direção', 'Planos ganham solidez quando são submetidos à vontade de Deus desde o início.', 'Jesus sempre agia fazendo exatamente o que via o Pai fazer.', 'Apresente a Deus a sua agenda do dia antes de começar as tarefas.'],
  ['Provérbios 16:9', 'O coração do homem planeja o seu caminho, mas o Senhor lhe dirige os passos.', 'Sabedoria e Direção', 'Planejar é sábio, mas manter as mãos abertas permite que Deus corrija a rota com graça.', 'Cristo ajustou nossas expectativas terrenas ao plano eterno do Reino.', 'Aceite com serenidade qualquer imprevisto hoje como possível ajuste divino.'],
  ['Isaías 30:21', 'E os teus ouvidos ouvirão a palavra do que está por detrás de ti, dizendo: Este é o caminho; andai nele.', 'Sabedoria e Direção', 'No meio do ruído das opiniões humanas, Deus continua falando com mansidão à consciência guiada pela Palavra.', 'O Espírito de Cristo nos conduz a toda a verdade nos momentos de bifurcação.', 'Evite decisões impulsivas; confira se há paz bíblica no passo escolhido.'],
  ['Provérbios 15:22', 'Onde não há conselho, os projetos saem vãos, mas com a multidão de conselheiros se confirmam.', 'Sabedoria e Direção', 'A sabedoria floresce na humildade de ouvir irmãos maduros na fé.', 'A igreja é o Corpo de Cristo onde um membro supre a visão do outro.', 'Converse com alguém de confiança antes de tomar uma decisão grande.'],
  ['Provérbios 11:14', 'Não havendo sábios conselhos, o povo cai; mas na multidão de conselheiros há segurança.', 'Sabedoria e Direção', 'O isolamento amplia pontos cegos; o conselho piedoso protege o coração.', 'Jesus formou discípulos em comunidade, nunca em isolamento.', 'Valorize hoje um conselho sincero mesmo que desafie sua pressa.'],
  ['Eclesiastes 3:1', 'Tudo tem o seu tempo determinado, e há tempo para todo o propósito debaixo do céu.', 'Sabedoria e Direção', 'A pressa frequentemente desperdiça estações necessárias de preparo e maturação.', 'No tempo exato, na plenitude dos tempos, Deus enviou Seu Filho.', 'Identifique em que estação você está e viva-a sem ansiedade.'],
  ['Provérbios 19:21', 'Muitos propósitos há no coração do homem, mas o conselho do Senhor permanecerá.', 'Sabedoria e Direção', 'Nem todo desejo pessoal sobrevive ao teste do tempo, mas o propósito divino é inabalável.', 'A vontade eterna do Pai se cumpriu de modo perfeito na obra de Cristo.', 'Troque a frustração por planos mudados pela confiança no propósito firme de Deus.'],
  ['Salmos 25:4', 'Faze-me saber os teus caminhos, Senhor; ensina-me as tuas veredas.', 'Sabedoria e Direção', 'A oração mais sábia pede primeiro direção divina antes de pedir sucesso humano.', 'Jesus é literalmente o Caminho, a Verdade e a Vida.', 'Comece o dia fazendo esta curta oração com sinceridade.'],
  ['Provérbios 4:18', 'Mas a vereda dos justos é como a luz da aurora, que vai brilhando mais e mais até ser dia perfeito.', 'Sabedoria e Direção', 'A clareza espiritual muitas vezes chega aos poucos, conforme obedecemos à luz que já temos.', 'Cristo é a Estrela da Manhã que dissipa toda sombra interior.', 'Dê o único passo claro de hoje confiando que o amanhã terá nova luz.'],
  ['Provérbios 2:6', 'Porque o Senhor dá a sabedoria, e da sua boca vem o conhecimento e o entendimento.', 'Sabedoria e Direção', 'Inteligência acumula dados; sabedoria bíblica aplica a verdade com temor de Deus.', 'Jesus crescia em sabedoria e nos ensina a unir mente e coração.', 'Leia um capítulo de Provérbios buscando um princípio prático.'],
  ['Salmos 37:23', 'Os passos de um homem bom são confirmados pelo Senhor, e ele se deleita no seu caminho.', 'Sabedoria e Direção', 'Deus não apenas indica o destino; Ele se alegra em sustentar cada passo do trajeto.', 'Andar com Cristo é caminhar em companhia diária, não apenas chegar a um ponto.', 'Caminhe hoje com integridade nas pequenas escolhas.'],
  ['Provérbios 14:12', 'Há caminho que ao homem parece direito, mas o fim dele são os caminhos da morte.', 'Sabedoria e Direção', 'Nem tudo que parece fácil ou popular produz vida espiritual verdadeira.', 'Cristo nos convida à porta estreita que conduz à vida genuína.', 'Avalie seus hábitos atuais pelo fruto que produzem em longo prazo.'],
  ['Colossenses 3:16', 'A palavra de Cristo habite em vós abundantemente, em toda a sabedoria.', 'Sabedoria e Direção', 'Quanto mais a Palavra mora em nós, mais naturais se tornam as escolhas sábias.', 'O Evangelho molda nossa mente para pensarmos segundo o coração de Jesus.', 'Memorize hoje um versículo curto para guiar seus pensamentos.'],
  ['Salmos 1:1–2', 'Bem-aventurado o homem que não anda segundo o conselho dos ímpios... antes tem o seu prazer na lei do Senhor.', 'Sabedoria e Direção', 'As vozes que alimentamos diariamente moldam o rumo das nossas decisões.', 'Cristo é o Justo perfeito que meditou na Palavra e venceu toda tentação.', 'Reduza hoje o tempo de vozes ansiosas e aumente o espaço da Escritura.'],
  ['Provérbios 10:19', 'Na multidão de palavras não falta transgressão, mas o que modera os seus lábios é prudente.', 'Sabedoria e Direção', 'Falar menos e ouvir mais evita feridas desnecessárias e revela domínio próprio.', 'Jesus sabia responder com precisão ou guardar silêncio quando necessário.', 'Pratique hoje ouvir uma pessoa até o fim sem interrompê-la.'],
  ['Provérbios 21:5', 'Os pensamentos do diligente tendem à abundância, mas os de todo apressado tão somente à pobreza.', 'Sabedoria e Direção', 'Constância e cuidado superam a ansiedade de quem tenta resolver tudo de uma vez.', 'A obra de Deus é paciente, ordenada e frutífera.', 'Organize suas três prioridades reais do dia e avance com calma.'],
  ['Provérbios 27:17', 'Como o ferro com o ferro se aguça, assim o homem afia o rosto do seu amigo.', 'Sabedoria e Direção', 'Amizades piedosas nos mantêm firmes e esclarecem decisões difíceis.', 'Jesus compartilhou Sua missão com amigos próximos que caminhavam juntos.', 'Envie uma mensagem honesta para um irmão ou irmã que lhe dá bons conselhos.'],
  ['Salmos 119:130', 'A exposição das tuas palavras dá luz e dá entendimento aos símplices.', 'Sabedoria e Direção', 'A Bíblia foi escrita para pessoas comuns que desejam caminhar com Deus.', 'Jesus ensinou verdades profundas usando parábolas simples do cotidiano.', 'Releia uma passagem conhecida buscando uma lição nova e simples.'],
  ['Provérbios 9:10', 'O temor do Senhor é o princípio da sabedoria, e a ciência do Santo a prudência.', 'Sabedoria e Direção', 'Reverenciar a Deus alinha todas as demais prioridades da existência.', 'Em Cristo conhecemos a santidade e a misericórdia do Pai ao mesmo tempo.', 'Reconheça hoje o senhorio de Deus antes de planejar suas próprias metas.'],
  ['Efésios 5:15–16', 'Portanto, vede prudentemente como andais, não como néscios, mas como sábios, remindo o tempo.', 'Sabedoria e Direção', 'Cada dia é um presente limitado que merece atenção intencional.', 'Cristo nos ensina a investir o tempo naquilo que tem valor eterno.', 'Elimine hoje uma distração que consome energia sem gerar fruto.'],

  // Coragem e Paz (24)
  ['Isaías 41:10', 'Não temas, porque eu sou contigo; não te assombres, porque eu sou teu Deus; eu te fortaleço, e te ajudo.', 'Coragem e Paz', 'A coragem cristã nasce da presença fiel de Deus, não da ausência de lutas.', 'Jesus é Emanuel, Deus conosco em todas as estações.', 'Substitua um medo recorrente por uma oração afirmando a presença divina.'],
  ['Josué 1:9', 'Não to mandei eu? Esforça-te e tem bom ânimo; não temas, nem te espantes, porque o Senhor, teu Deus, é contigo.', 'Coragem e Paz', 'Desafios novos pedem firmeza apoiada na companhia do Senhor.', 'Cristo é o verdadeiro líder que vai adiante de nós até a vitória.', 'Encare hoje a tarefa que você vinha adiando por receio.'],
  ['João 14:27', 'Deixo-vos a paz, a minha paz vos dou; não vo-la dou como o mundo a dá. Não se turbe o vosso coração.', 'Coragem e Paz', 'A paz de Cristo não depende de circunstâncias perfeitas, mas de aliança eterna.', 'Jesus conquistou essa paz reconciliando-nos com o Pai na cruz.', 'Respire fundo e entregue ao Senhor uma preocupação que rouba seu sono.'],
  ['Filipenses 4:6–7', 'Não estejais inquietos por coisa alguma... e a paz de Deus, que excede todo o entendimento, guardará os vossos corações.', 'Coragem e Paz', 'A oração com gratidão transforma ansiedade em serenidade protegida por Deus.', 'Em Cristo nosso coração e mente recebem uma sentinela espiritual.', 'Anote três preocupações e transforme cada uma em pedido de oração e gratidão.'],
  ['Salmos 27:1', 'O Senhor é a minha luz e a minha salvação; a quem temerei? O Senhor é a força da minha vida; de quem me recearei?', 'Coragem e Paz', 'O tamanho da luz de Deus sempre ultrapassa a sombra do medo.', 'Jesus é a Luz que as trevas não puderam vencer.', 'Releia este versículo em voz baixa diante de qualquer tensão do dia.'],
  ['Isaías 26:3', 'Tu conservarás em paz aquele cuja mente está firme em ti; porque ele confia em ti.', 'Coragem e Paz', 'O foco da mente define o clima da alma: fixar-se em Deus estabiliza as emoções.', 'Cristo permaneceu sereno em meio à tempestade no mar da Galileia.', 'Afaste-se por alguns minutos de notícias alarmantes para focar na Palavra.'],
  ['2 Timóteo 1:7', 'Porque Deus não nos deu o espírito de temor, mas de fortaleza, e de amor, e de moderação.', 'Coragem e Paz', 'O pânico não vem de Deus; Ele concede vigor, afeto e equilíbrio mental.', 'O Espírito de Cristo capacita corações tímidos a viverem com ousadia mansa.', 'Escolha uma resposta calma e equilibrada diante de qualquer provocação hoje.'],
  ['Salmos 56:3', 'Em qualquer tempo em que eu temer, confiarei em ti.', 'Coragem e Paz', 'Fé não é nunca sentir medo, mas decidir confiar em Deus quando o medo bate à porta.', 'Jesus levou nossos temores e se compadece da nossa fragilidade.', 'Diga sinceramente: “Estou com receio, mas confio em Ti, Senhor”.'],
  ['Mateus 14:27', 'Jesus, porém, logo lhes falou, dizendo: Tende bom ânimo, sou eu, não temais.', 'Coragem e Paz', 'No meio do vento contrário, a voz de Jesus identifica Sua chegada e acalma o barco.', 'Cristo caminha exatamente sobre aquilo que mais nos assusta.', 'Identifique em sua luta onde a presença de Cristo já está sustentando você.'],
  ['Salmos 4:8', 'Em paz também me deitarei e dormirei, porque só tu, Senhor, me fazes habitar em segurança.', 'Coragem e Paz', 'Descansar é um ato de confiança de que Deus continua acordado cuidando de tudo.', 'Jesus dormiu no barco em paz porque confiava plenamente no Pai.', 'Entregue hoje à noite o que ficou inacabado e durma em paz.'],
  ['João 16:33', 'No mundo tereis aflições, mas tende bom ânimo; eu venci o mundo.', 'Coragem e Paz', 'A Bíblia é realista sobre a dor, mas aponta para uma vitória já conquistada.', 'Porque Cristo venceu, nenhuma aflição tem a palavra final.', 'Encare a dificuldade de hoje lembrando que ela é passageira.'],
  ['Salmos 23:4', 'Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque tu estás comigo.', 'Coragem e Paz', 'A coragem no vale nasce de saber que o Pastor nunca solta a mão da ovelha.', 'Jesus atravessou o vale da morte e ressuscitou para nunca nos deixar sós.', 'Lembre-se de que a sombra nunca pode ferir sem a permissão de Deus.'],
  ['Deuteronômio 31:6', 'Esforçai-vos e animai-vos; não temais... porque o Senhor, teu Deus, é o que vai contigo; não te deixará nem te desamparará.', 'Coragem e Paz', 'A fidelidade divina não recua quando o terreno fica difícil.', 'Em Hebreus 13:5, essa mesma promessa é renovada em Cristo.', 'Dê um passo firme sabendo que você não caminha desacompanhado.'],
  ['Salmos 91:5–6', 'Não terás medo do terror de noite, nem da seta que voa de dia.', 'Coragem e Paz', 'Quem habita sob a guarda do Altíssimo recebe proteção para atravessar perigos visíveis e invisíveis.', 'Cristo é nossa verdadeira cobertura espiritual.', 'Troque o estado de alerta constante por confiança vigilante.'],
  ['Isaías 43:2', 'Quando passares pelas águas, estarei contigo, e quando pelos rios, eles não te submergirão.', 'Coragem e Paz', 'Deus promete companhia dentro da travessia para que a correnteza não defina o fim.', 'Jesus é nosso refúgio nas enchentes da provação.', 'Não lute sozinho; compartilhe sua travessia em oração e comunhão.'],
  ['1 Pedro 5:7', 'Lançando sobre ele toda a vossa ansiedade, porque ele tem cuidado de vós.', 'Coragem e Paz', 'Carregar sozinho aquilo que Deus deseja segurar esgota a alma sem necessidade.', 'O Cristo crucificado prova na prática o quanto Ele cuida de cada um de nós.', 'Solte conscientemente uma preocupação fora do seu controle hoje.'],
  ['Salmos 34:4', 'Busquei ao Senhor, e ele me respondeu; livrou-me de todos os meus temores.', 'Coragem e Paz', 'A busca sincera pelo Senhor dissipa temores que cresciam no silêncio.', 'Cristo nos abre acesso direto ao trono da graça.', 'Fale com Deus sobre o medo específico que você costuma esconder.'],
  ['Colossenses 3:15', 'E a paz de Deus, para a qual também fostes chamados em um corpo, domine em vossos corações.', 'Coragem e Paz', 'A paz de Cristo funciona como árbitro interior ajudando a manter a serenidade.', 'Unidos a Cristo, somos chamados também a promover paz nos relacionamentos.', 'Seja hoje um agente de pacificação em uma conversa tensa.'],
  ['Salmos 112:7', 'Não temerá maus rumores; o seu coração está firme, confiando no Senhor.', 'Coragem e Paz', 'Notícias difíceis não derrubam quem tem raízes fincadas na fidelidade divina.', 'Cristo sustenta corações firmes em meio às oscilações do mundo.', 'Antes de reagir a uma má notícia, faça uma pausa e ore.'],
  ['Números 6:24–26', 'O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti... e te dê a paz.', 'Coragem e Paz', 'A bênção sacerdotal lembra que a verdadeira paz é dom do rosto sorridente de Deus.', 'Em Cristo vemos a plena luz da graça e favor do Pai.', 'Abrace a paz de Deus hoje e deseje paz verdadeira a alguém próximo.'],
  ['Romanos 15:33', 'E o Deus de paz seja com todos vós. Amém.', 'Coragem e Paz', 'Deus não apenas concede paz; Ele mesmo é a fonte viva da paz.', 'Jesus é o Príncipe da Paz prometido pelos profetas.', 'Cultive hoje um ambiente de serenidade em casa ou no trabalho.'],
  ['Salmos 3:5–6', 'Eu me deitei e dormi; acordei, porque o Senhor me sustentou. Não temerei.', 'Coragem e Paz', 'Acordar renovado é prova diária do sustento silencioso de Deus.', 'Cristo venceu a noite da cruz e abriu uma nova manhã para nós.', 'Agradeça pelo simples dom de ter acordado hoje sustentado por Deus.'],
  ['Isaías 12:2', 'Eis que Deus é a minha salvação; nEle confiarei e não temerei.', 'Coragem e Paz', 'Confiança ativa escolhe declarar a salvação divina antes mesmo do alívio chegar.', 'O próprio nome Jesus significa “o Senhor salva”.', 'Transforme uma frase negativa de hoje em confissão de confiança.'],
  ['Romanos 8:31', 'Se Deus é por nós, quem será contra nós?', 'Coragem e Paz', 'Nenhuma oposição supera o favor soberano do Deus que nos ama.', 'O Pai provou estar do nosso lado ao não poupar Seu próprio Filho.', 'Avance com humildade e coragem naquilo que é justo e bom.'],

  // Refúgio e Consolo (22)
  ['Salmos 46:1', 'Deus é o nosso refúgio e fortaleza, socorro bem presente nas angústias.', 'Refúgio e Consolo', 'Não precisamos fingir força quando estamos cansados; o abrigo divino está sempre aberto.', 'Jesus acolheu nossas dores para oferecer descanso verdadeiro.', 'Reserve alguns minutos para repousar em silêncio diante do Senhor.'],
  ['Mateus 11:28', 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.', 'Refúgio e Consolo', 'Jesus convida quem está esgotado a trocar o fardo pesado pelo Seu jugo suave.', 'Na cruz Ele carregou o peso que nenhum ser humano suportaria.', 'Descanse da culpa hoje e entregue sua fadiga a Cristo.'],
  ['Salmos 34:18', 'Perto está o Senhor dos que têm o coração quebrantado e salva os contritos de espírito.', 'Refúgio e Consolo', 'A dor não afasta Deus; pelo contrário, atrai Sua proximidade mais terna.', 'Jesus chorou junto aos que choravam e cura feridas profundas.', 'Não esconda sua tristeza de Deus; ore com total sinceridade.'],
  ['2 Coríntios 1:3–4', 'O Pai das misericórdias e o Deus de toda consolação, que nos consola em toda a nossa tribulação.', 'Refúgio e Consolo', 'O consolo que recebemos hoje nos prepara para abraçar quem sofrerá amanhã.', 'A graça de Cristo transforma cicatrizes em pontes de compaixão.', 'Acolha alguém que está passando por uma fase difícil esta semana.'],
  ['Salmos 147:3', 'Sara os quebrantados de coração e lhes ata as feridas.', 'Refúgio e Consolo', 'Deus trata as feridas da alma com paciência e cuidado de médico compassivo.', 'Pelas pisaduras de Cristo fomos sarados e restaurados.', 'Permita que o tempo de cura aconteça sem se cobrar perfeição imediata.'],
  ['Apocalipse 21:4', 'E Deus limpará de seus olhos toda lágrima; e não haverá mais morte, nem pranto, nem clamor, nem dor.', 'Refúgio e Consolo', 'Nossa esperança final garante que nenhuma dor deste mundo é eterna.', 'A ressurreição de Jesus inaugura a nova criação sem lágrimas.', 'Enxergue a luta de hoje à luz da eternidade prometida.'],
  ['Salmos 62:8', 'Confiai nele, ó povo, em todo o tempo; derramai perante ele o vosso coração; Deus é o nosso refúgio.', 'Refúgio e Consolo', 'Desabafar diante de Deus é mais saudável que guardar ressentimentos em segredo.', 'Jesus derramou Sua alma no Getsêmani, validando nossa oração honesta.', 'Escreva ou ore hoje exatamente o que está pesando em seu peito.'],
  ['Lamentações 3:22–23', 'As misericórdias do Senhor são a causa de não sermos consumidos... renovam-se cada manhã.', 'Refúgio e Consolo', 'Mesmo após noites difíceis, o amanhecer traz estoque novo de compaixão divina.', 'Em Cristo a misericórdia triunfa sobre o desespero.', 'Comece o dia recebendo a graça fresca reservada para hoje.'],
  ['Salmos 91:1–2', 'Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará.', 'Refúgio e Consolo', 'Permanecer perto de Deus oferece abrigo seguro para a mente exausta.', 'Cristo é nossa morada permanente no coração do Pai.', 'Volte seus pensamentos ao Senhor sempre que o cansaço aumentar.'],
  ['Mateus 5:4', 'Bem-aventurados os que choram, porque eles serão consolados.', 'Refúgio e Consolo', 'O Reino não despreza o luto; ele promete abraço celestial aos aflitos.', 'Jesus conheceu a dor humana de perto e consola com verdade.', 'Permita-se sentir e entregar seu pesar ao Deus que escuta.'],
  ['Salmos 18:2', 'O Senhor é o meu rochedo, e o meu lugar forte, e o meu libertador; o meu Deus, a minha fortaleza.', 'Refúgio e Consolo', 'Quando tudo ao redor treme, Deus permanece uma rocha firme sob nossos pés.', 'Cristo é a pedra angular que nunca falha.', 'Apoie hoje sua segurança em quem nunca muda.'],
  ['Isaías 40:11', 'Como pastor apascentará o seu rebanho; entre os seus braços recolherá os cordeirinhos.', 'Refúgio e Consolo', 'Nos dias de maior fraqueza, Deus não nos obriga a correr; Ele nos carrega no colo.', 'Jesus é o Bom Pastor que dá a vida pelas Suas ovelhas.', 'Aceite cuidar de si mesmo hoje com a mesma gentileza de Deus.'],
  ['Salmos 55:22', 'Lança o teu cuidado sobre o Senhor, e ele te susterá; não permitirá jamais que o justo seja abalado.', 'Refúgio e Consolo', 'Transferir o peso para o Senhor renova a firmeza para continuar.', 'Cristo convida cada coração sobrecarregado ao alívio real.', 'Deixe de carregar mentalmente um problema que só Deus pode resolver.'],
  ['Salmos 30:5', 'O choro pode durar uma noite, mas a alegria vem pela manhã.', 'Refúgio e Consolo', 'A tristeza é visitante passageiro na vida de quem caminha com o Pai.', 'A manhã da ressurreição prova que toda sexta-feira sombria tem seu domingo.', 'Persevere mais um dia com esperança viva.'],
  ['Salmos 73:26', 'A minha carne e o meu coração desfalecem; mas Deus é a fortaleza do meu coração e a minha porção.', 'Refúgio e Consolo', 'Quando a própria energia acaba, Deus continua sendo nosso sustento suficiente.', 'Na nossa fraqueza, o poder de Cristo se aperfeiçoa.', 'Reconheça seu limite hoje sem culpa e descanse na graça.'],
  ['Naum 1:7', 'O Senhor é bom, uma fortaleza no dia da angústia; e conhece os que confiam nele.', 'Refúgio e Consolo', 'A bondade de Deus não tira férias nos dias cinzentos.', 'Jesus conhece pelo nome cada pessoa que busca abrigo nele.', 'Lembre-se de um momento passado em que Deus o guardou.'],
  ['Salmos 121:1–2', 'Elevo os meus olhos para os montes: de onde me virá o socorro? O meu socorro vem do Senhor.', 'Refúgio e Consolo', 'Olhar acima do problema relembra quem é o Criador dos céus e da terra.', 'A ajuda mais alta chegou em Cristo, vindo do céu até nós.', 'Desvie o foco da dificuldade e erga os olhos em oração.'],
  ['Isaías 49:15–16', 'Todavia, eu não me esquecerei de ti. Eis que nas palmas das minhas mãos te tenho gravado.', 'Refúgio e Consolo', 'O sentimento de abandono nunca representa a realidade do cuidado de Deus.', 'As mãos marcadas de Cristo mostram até onde vai o Seu amor por nós.', 'Rejeite hoje o pensamento de que você foi esquecido.'],
  ['Salmos 61:2', 'Desde o fim da terra clamo a ti, por estar abatido o meu coração; leva-me para a rocha que é mais alta do que eu.', 'Refúgio e Consolo', 'Quando o coração afunda, pedir socorro é o gesto mais corajoso de fé.', 'Cristo nos ergue acima das ondas da angústia.', 'Faça uma oração curta e honesta pedindo forças para hoje.'],
  ['Salmos 139:23–24', 'Sonda-me, ó Deus, e conhece o meu coração; prova-me e conhece os meus pensamentos.', 'Refúgio e Consolo', 'Ser completamente conhecido e ainda assim amado traz profundo alívio à alma.', 'Jesus olha além das aparências e cura o interior.', 'Peça a Deus que examine com ternura o que está ferido dentro de você.'],
  ['João 11:35', 'Jesus chorou.', 'Refúgio e Consolo', 'O menor versículo da Bíblia revela o tamanho da empatia do Filho de Deus.', 'Cristo não ignora nossas perdas; Ele entra na nossa dor conosco.', 'Não reprima o afeto diante da perda; Deus honra lágrimas sinceras.'],
  ['Hebreus 4:15–16', 'Cheguemos, pois, com confiança ao trono da graça, para que possamos alcançar misericórdia.', 'Refúgio e Consolo', 'Jesus entende nossas fraquezas porque viveu nossa humanidade sem pecar.', 'A porta da graça está aberta sem burocracia para todo necessitado.', 'Aproxime-se de Deus agora mesmo sem medo de rejeição.'],

  // Esperança e Propósito (22)
  ['Romanos 8:28', 'Sabemos que todas as coisas cooperam para o bem daqueles que amam a Deus.', 'Esperança e Propósito', 'Mesmo peças confusas são tecidas por Deus em um quadro maior de graça.', 'Até a cruz, aparente derrota, tornou-se fonte de redenção eterna.', 'Creia que Deus está operando mesmo no que você ainda não entende.'],
  ['Jeremias 29:11', 'Porque eu bem sei os pensamentos que penso de vós, diz o Senhor, pensamentos de paz, e não de mal, para vos dar o fim que esperais.', 'Esperança e Propósito', 'Mesmo em temporadas de espera ou exílio, o plano divino visa restauração.', 'Em Cristo nossa herança futura é garantida e incorruptível.', 'Renove sua esperança olhando para além das dificuldades imediatas.'],
  ['Efésios 2:10', 'Porque somos feitura sua, criados em Cristo Jesus para as boas obras, as quais Deus preparou.', 'Esperança e Propósito', 'Sua vida não é acidente; você foi desenhado para servir com significado.', 'Em Cristo encontramos vocação real para amar e abençoar pessoas.', 'Faça hoje uma pequena boa obra em favor de alguém ao seu redor.'],
  ['Romanos 15:13', 'Ora, o Deus de esperança vos encha de todo o gozo e paz em crença, para que abundeis em esperança.', 'Esperança e Propósito', 'A esperança bíblica não é otimismo vago, mas expectativa confiante no caráter de Deus.', 'O Espírito de Cristo derrama esperança renovada em corações cansados.', 'Compartilhe hoje uma palavra de encorajamento com alguém desanimado.'],
  ['Salmos 138:8', 'O Senhor aperfeiçoará o que me concerne; a tua misericórdia, ó Senhor, é para sempre.', 'Esperança e Propósito', 'Deus não deixa inacabada a obra que começou em um coração sincero.', 'Aquele que começou a boa obra em Cristo há de completá-la.', 'Tenha paciência com seu próprio processo de crescimento.'],
  ['Filipenses 1:6', 'Aquele que em vós começou a boa obra a aperfeiçoará até ao dia de Jesus Cristo.', 'Esperança e Propósito', 'Nosso progresso espiritual é garantido pela fidelidade de quem iniciou a jornada.', 'Cristo sustenta e amadurece Sua igreja continuamente.', 'Celebre hoje um pequeno avanço na sua caminhada com Deus.'],
  ['Isaías 43:19', 'Eis que faço coisa nova, agora sairá à luz; porventura não a percebeis?', 'Esperança e Propósito', 'Deus abre caminhos mesmo em desertos onde parecia não haver futuro.', 'Em Cristo tudo se faz novo para quem crê.', 'Fique atento hoje às pequenas oportunidades de recomeço.'],
  ['1 Coríntios 15:58', 'Sede firmes e constantes, sempre abundantes na obra do Senhor, sabendo que o vosso trabalho não é vão.', 'Esperança e Propósito', 'Nenhum gesto feito em amor para Deus se perde no esquecimento.', 'A ressurreição de Jesus dá valor eterno à fidelidade cotidiana.', 'Realize hoje seu trabalho comum como serviço fiel ao Senhor.'],
  ['Salmos 37:4', 'Deleita-te também no Senhor, e ele te concederá o que deseja o teu coração.', 'Esperança e Propósito', 'Quando nossa maior alegria é Deus, nossos desejos se alinham aos Seus planos.', 'Cristo é o verdadeiro tesouro que satisfaz a alma.', 'Cultive hoje gratidão pela pessoa de Deus antes de listar pedidos.'],
  ['Hebreus 6:19', 'A qual temos como âncora da alma, segura e firme.', 'Esperança e Propósito', 'A esperança em Deus firma nossa vida quando as ondas mudam de direção.', 'Jesus entrou no santuário celestial como garantia da nossa firmeza.', 'Relembre uma promessa bíblica que mantém seu coração ancorado.'],
  ['Miqueias 7:7', 'Eu, porém, olharei para o Senhor; esperarei no Deus da minha salvação; o meu Deus me ouvirá.', 'Esperança e Propósito', 'Esperar em Deus é postura ativa de quem confia mesmo no silêncio.', 'Cristo nos ensina a perseverar até a plena manifestação do Reino.', 'Troque a impaciência de hoje por espera confiante em oração.'],
  ['Lamentações 3:25–26', 'Bom é o Senhor para os que esperam por ele... bom é ter esperança e aguardar em silêncio a salvação.', 'Esperança e Propósito', 'O tempo de espera educa o coração a depender de Deus, não da pressa.', 'Jesus cumpriu perfeitamente os tempos de espera do Pai.', 'Dedique alguns minutos hoje à espera quieta sem reclamar.'],
  ['Salmos 90:12', 'Ensina-nos a contar os nossos dias, de tal maneira que alcancemos corações sábios.', 'Esperança e Propósito', 'Viver com propósito é tratar cada dia como oportunidade preciosa e irrepetível.', 'Cristo dá sentido pleno a cada estação da vida humana.', 'Escolha hoje investir tempo em uma pessoa ou aprendizado importante.'],
  ['Jó 42:2', 'Bem sei eu que tudo podes, e nenhum dos teus pensamentos pode ser impedido.', 'Esperança e Propósito', 'Nenhum obstáculo humano consegue cancelar os propósitos soberanos do Criador.', 'Jesus cumpriu toda escritura mesmo diante de forte oposição.', 'Entregue hoje uma porta fechada confiando que Deus abre outra melhor.'],
  ['Ester 4:14', 'E quem sabe se para tal tempo como este chegaste a este reino?', 'Esperança e Propósito', 'Sua posição atual, família e dons podem ser instrumentos divinos exatamente agora.', 'Cristo se colocou entre nós e o perigo por amor eterno.', 'Pergunte-se hoje: quem Deus colocou perto de mim que precisa de ajuda?'],
  ['Romanos 12:2', 'Transformai-vos pela renovação do vosso entendimento, para que experimenteis qual seja a boa, agradável e perfeita vontade de Deus.', 'Esperança e Propósito', 'Descobrir o propósito começa quando a mente é renovada pela Palavra.', 'A mente de Cristo nos liberta dos padrões superficiais deste mundo.', 'Substitua um pensamento derrotista pela verdade do Evangelho.'],
  ['Salmos 16:11', 'Far-me-ás ver a vereda da vida; na tua presença há abundância de alegrias.', 'Esperança e Propósito', 'O propósito máximo do ser humano é caminhar perto da presença viva de Deus.', 'Jesus nos devolveu acesso à alegria plena junto ao Pai.', 'Busque hoje mais a presença de Deus do que apenas Suas bênçãos.'],
  ['Isaías 55:8–9', 'Porque os meus pensamentos não são os vossos pensamentos, nem os vossos caminhos os meus caminhos.', 'Esperança e Propósito', 'O plano de Deus é sempre mais alto e sábio do que nossa visão imediata.', 'A sabedoria da cruz surpreendeu todo raciocínio humano.', 'Aceite não entender tudo agora e continue obedecendo em paz.'],
  ['Mateus 6:33', 'Mas buscai primeiro o reino de Deus, e a sua justiça, e todas estas coisas vos serão acrescentadas.', 'Esperança e Propósito', 'Quando Deus ocupa o primeiro lugar, as demais preocupações encontram seu lugar certo.', 'Cristo ensina a ordem que gera paz e significado.', 'Coloque o Reino em primeiro lugar na sua decisão mais importante de hoje.'],
  ['2 Coríntios 4:17–18', 'Porque a nossa leve e momentânea tribulação produz para nós um peso eterno de glória.', 'Esperança e Propósito', 'O olhar eterno dá proporção correta aos desafios temporários.', 'Jesus suportou a cruz pela alegria que lhe estava proposta.', 'Mantenha os olhos no que é eterno ao atravessar uma fase exigente.'],
  ['Atos 17:28', 'Porque nele vivemos, e nos movemos, e existimos.', 'Esperança e Propósito', 'Cada fôlego é sustentado pela graça próxima do Criador.', 'Em Cristo a vida humana encontra origem, centro e destino.', 'Lembre-se ao longo do dia de que você vive na presença de Deus.'],
  ['Apocalipse 3:8', 'Eis que diante de ti pus uma porta aberta, e ninguém a pode fechar.', 'Esperança e Propósito', 'Quando Deus abre uma oportunidade para o bem, nenhuma força a impede.', 'Jesus é a Porta que conduz à vida e ao serviço frutífero.', 'Caminhe com humildade pela porta de serviço aberta hoje.'],

  // Força e Superação (22)
  ['Filipenses 4:13', 'Tudo posso naquele que me fortalece.', 'Força e Superação', 'A força de Cristo sustenta o fiel tanto na fartura quanto na escassez.', 'Cristo venceu a fraqueza humana e nos capacita a perseverar.', 'Encare o desafio de hoje apoiando-se na força que vem de Jesus.'],
  ['Isaías 40:31', 'Mas os que esperam no Senhor renovarão as forças; subirão com asas como águias.', 'Força e Superação', 'O cansaço profundo se renova na espera confiante diante de Deus.', 'Cristo é a fonte inexaurível para corações esgotados.', 'Faça hoje uma pausa real para renovar corpo e espírito em oração.'],
  ['2 Coríntios 12:9', 'A minha graça te basta, porque o meu poder se aperfeiçoa na fraqueza.', 'Força e Superação', 'Nossas limitações não impedem a ação de Deus; abrem espaço para Sua glória.', 'A cruz é a prova maior de que Deus manifesta poder na humildade.', 'Pare de se condenar por limites e peça a graça suficiente de hoje.'],
  ['Neemias 8:10', 'Não vos entristeçais; porque a alegria do Senhor é a vossa força.', 'Força e Superação', 'O ânimo restaurado na presença de Deus renova o vigor para reconstruir.', 'Jesus prometeu que a Sua alegria permaneceria completa em nós.', 'Cultive hoje gratidão e alegria espiritual mesmo em tarefas simples.'],
  ['Salmos 28:7', 'O Senhor é a minha força e o meu escudo; nele confiou o meu coração, e fui socorrido.', 'Força e Superação', 'Deus protege de fora e fortalece de dentro ao mesmo tempo.', 'Cristo defende e revigora os que se refugiam nele.', 'Agradeça por uma vez recente em que você se sentiu fortalecido.'],
  ['Efésios 6:10', 'No demais, irmãos meus, fortalecei-vos no Senhor e na força do seu poder.', 'Força e Superação', 'A vitória espiritual depende da armadura da graça, nunca apenas do esforço próprio.', 'Cristo já desarmou os poderes contrários na cruz.', 'Vista-se hoje de verdade, justiça, paz e fé antes de sair.'],
  ['Salmos 126:5', 'Os que semeiam em lágrimas segarão com alegria.', 'Força e Superação', 'O esforço paciente em dias difíceis prepara uma colheita real no futuro.', 'Jesus plantou em dor para colher a redenção de muitos.', 'Continue semeando o bem mesmo sem ver o resultado imediato.'],
  ['Gálatas 6:9', 'E não nos cansemos de fazer bem, porque a seu tempo ceifaremos, se não houvermos desfalecido.', 'Força e Superação', 'Fazer o certo cansa às vezes, mas a colheita chega no tempo exato de Deus.', 'Cristo permaneceu fiel até consumar a obra do Pai.', 'Escolha hoje um ato de bondade fiel mesmo sem aplauso.'],
  ['Habacuque 3:19', 'O Senhor Deus é a minha força, e fará os meus pés como os das cervas.', 'Força e Superação', 'Mesmo em terrenos íngremes, Deus concede equilíbrio para seguir subindo.', 'Em Cristo aprendemos a avançar acima das circunstâncias.', 'Mantenha o passo firme em vez de desanimar com a altura da subida.'],
  ['Salmos 40:1–2', 'Esperei com paciência no Senhor, e ele se inclinou para mim... pôs os meus pés sobre uma rocha.', 'Força e Superação', 'Deus resgata de lamaçais emocionais e firma novamente nossa caminhada.', 'Cristo estende a mão a quem está sem forças para sair sozinho.', 'Não desista no meio do processo; clame e espere o resgate divino.'],
  ['Tiago 1:12', 'Bem-aventurado o homem que sofre a tentação; porque, quando for provado, receberá a coroa da vida.', 'Força e Superação', 'A prova enfrentada com fé fortalece o caráter e amadurece a esperança.', 'Jesus venceu a provação no deserto e nos ensina a permanecer firmes.', 'Encare o teste de hoje como treino de maturidade espiritual.'],
  ['Romanos 8:37', 'Mas em todas estas coisas somos mais do que vencedores, por aquele que nos amou.', 'Força e Superação', 'O amor inabalável de Cristo garante que nenhuma luta nos separa de Deus.', 'Nossa vitória é fruto da obra de Jesus, não da nossa perfeição.', 'Viva hoje com gratidão e firmeza de quem é amado pelo Rei.'],
  ['Salmos 138:3', 'No dia em que eu clamei, me escutaste; e alentaste com força a minha alma.', 'Força e Superação', 'A resposta de Deus nem sempre muda o cenário na hora, mas fortalece a alma por dentro.', 'No Getsêmani, Cristo foi fortalecido para atravessar a hora mais dura.', 'Peça vigor interior para lidar com o que não pode mudar hoje.'],
  ['1 Coríntios 16:13', 'Vigiai, estai firmes na fé; portai-vos varonilmente, e fortalecei-vos.', 'Força e Superação', 'Vigilância, fé firme e coragem sustentam a vida cristã cotidiana.', 'Tudo deve ser feito com amor, seguindo o exemplo de Cristo.', 'Permaneça firme nos seus valores diante da pressão diária.'],
  ['Salmos 118:14', 'O Senhor é a minha força e o meu cântico; e se fez a minha salvação.', 'Força e Superação', 'Quando Deus é nossa força, até a dificuldade encontra espaço para louvor.', 'Jesus nos ensina a cantar esperança antes da vitória plena.', 'Inclua uma música ou salmo de gratidão na sua rotina de hoje.'],
  ['Hebreus 12:1–2', 'Corramos com paciência a carreira que nos está proposta, olhando para Jesus.', 'Força e Superação', 'Olhar para os obstáculos cansa; fixar o olhar em Jesus mantém o ritmo.', 'Cristo é o autor e consumador da nossa fé.', 'Ajuste hoje sua meta para focar no próximo trecho da corrida.'],
  ['Provérbios 24:16', 'Porque sete vezes cairá o justo e se levantará.', 'Força e Superação', 'A marca do justo não é nunca cair, mas levantar-se sempre pela graça.', 'Em Cristo todo recomeço é recebido com misericórdia.', 'Se você falhou ontem, levante-se hoje sem ficar preso na culpa.'],
  ['Zacarias 4:6', 'Não por força nem por violência, mas pelo meu Espírito, diz o Senhor dos Exércitos.', 'Força e Superação', 'As maiores barreiras cedem à ação do Espírito, não ao esforço exaustivo humano.', 'Cristo derrama Seu Espírito para capacitar o impossível.', 'Entregue hoje uma luta difícil à ação soberana do Espírito Santo.'],
  ['Salmos 31:24', 'Esforçai-vos, e ele fortalecerá o vosso coração, vós todos que esperais no Senhor.', 'Força e Superação', 'A coragem de dar o primeiro passo atrai renovação para o coração.', 'O Senhor honra cada pequena atitude de perseverança.', 'Reúna ânimo e conclua hoje uma pendência importante.'],
  ['Salmos 71:16', 'Sairei na força do Senhor Deus; farei menção da tua justiça, e só da tua.', 'Força e Superação', 'Envelhecer ou cansar não reduz a força de quem caminha apoiado em Deus.', 'A justiça de Cristo é nosso amparo em todas as idades.', 'Comece suas tarefas reconhecendo que a força vem do alto.'],
  ['Deuteronômio 33:25', 'E como os teus dias, assim será a tua força.', 'Força e Superação', 'Deus não entrega amanhã o vigor de hoje; cada dia recebe sua medida exata.', 'Jesus nos ensina a confiar no pão e na força de cada dia.', 'Preocupe-se apenas em viver bem o dia de hoje.'],
  ['Salmos 29:11', 'O Senhor dará força ao seu povo; o Senhor abençoará o seu povo com paz.', 'Força e Superação', 'Força sem paz endurece; Deus concede vigor unido à serenidade.', 'Cristo une poder e mansidão de forma perfeita.', 'Peça hoje tanto firmeza quanto mansidão nas suas palavras.'],

  // Fé e Confiança (22)
  ['Hebreus 11:1', 'Ora, a fé é o firme fundamento das coisas que se esperam e a prova das coisas que se não veem.', 'Fé e Confiança', 'Fé verdadeira não é ilusão; é convicção firme no caráter de Deus.', 'Jesus é o fundamento visível de todas as promessas invisíveis.', 'Aja hoje de modo coerente com aquilo que você crê sobre Deus.'],
  ['Marcos 9:23', 'Jesus disse-lhe: Se tu podes crer, tudo é possível ao que crê.', 'Fé e Confiança', 'A fé não obriga Deus, mas abre as portas da alma para receber Sua graça.', 'Até a fé pequena se torna forte quando colocada nas mãos de Cristo.', 'Diga como aquele pai: “Eu creio, Senhor; ajuda a minha incredulidade”.'],
  ['2 Coríntios 5:7', 'Porque andamos por fé e não por vista.', 'Fé e Confiança', 'O que os olhos veem conta apenas parte da história; a fé enxerga a fidelidade divina.', 'Cremos no Cristo vivo mesmo sem vê-lo fisicamente agora.', 'Decida hoje pela obediência fiel mesmo sem garantias visíveis.'],
  ['Romanos 10:17', 'De sorte que a fé é pelo ouvir, e o ouvir pela palavra de Deus.', 'Fé e Confiança', 'A fé cresce naturalmente quando nos expomos com constância à Escritura.', 'O Evangelho de Cristo desperta e alimenta a confiança viva.', 'Ouça ou leia um capítulo bíblico hoje para nutrir sua fé.'],
  ['Salmos 56:4', 'Em Deus louvarei a sua palavra, em Deus pus a minha confiança; não temerei.', 'Fé e Confiança', 'Confiar nas promessas escritas ancora o coração acima das emoções do momento.', 'Todas as promessas de Deus têm em Cristo o seu “sim” e “amém”.', 'Escolha um versículo firme e repita-o hoje quando a dúvida surgir.'],
  ['Provérbios 3:7', 'Não sejas sábio a teus próprios olhos; teme ao Senhor e aparta-te do mal.', 'Fé e Confiança', 'Confiar de verdade exige humildade para reconhecer que não sabemos tudo.', 'Cristo viveu em obediência humilde ao Pai até o fim.', 'Submeta hoje sua opinião pessoal ao ensino claro da Bíblia.'],
  ['Salmos 125:1', 'Os que confiam no Senhor serão como o monte de Sião, que não se abala, mas permanece para sempre.', 'Fé e Confiança', 'A confiança estável forma um caráter difícil de ser derrubado por crises.', 'Firmados em Cristo, resistimos às tempestades passageiras.', 'Mantenha sua rotina de oração mesmo nos dias corridos.'],
  ['Gênesis 15:6', 'E creu ele no Senhor, e imputou-lhe isto por justiça.', 'Fé e Confiança', 'A fé simples na promessa divina sempre foi o caminho de reconciliação com Deus.', 'Jesus é o cumprimento pleno da promessa feita a Abraão.', 'Creia hoje na graça de Deus em vez de tentar merecê-la pelo esforço.'],
  ['Hebreus 11:6', 'Ora, sem fé é impossível agradar-lhe; porque é necessário que aquele que se aproxima de Deus creia que ele existe.', 'Fé e Confiança', 'Deus se alegra quando nos aproximamos esperando Sua bondade e recompensa.', 'Cristo revela plenamente o coração generoso do Pai.', 'Aproxime-se em oração hoje esperando que Deus realmente ouça.'],
  ['Salmos 9:10', 'Em ti confiarão os que conhecem o teu nome; porque tu, Senhor, nunca desamparaste os que te buscam.', 'Fé e Confiança', 'Quanto mais conhecemos o caráter de Deus, mais fácil se torna confiar nEle.', 'Em Jesus conhecemos o nome mais próximo de Deus: Pai.', 'Reserve um momento hoje para conhecer melhor o caráter de Deus na Bíblia.'],
  ['Isaías 7:9', 'Se não crerdes, certamente não permanecereis.', 'Fé e Confiança', 'A firmeza diante da crise depende da confiança prévia na Palavra.', 'Cristo sustenta quem nEle permanece como ramo na videira.', 'Fortaleça hoje suas convicções bíblicas antes que a prova chegue.'],
  ['Marcos 11:22', 'E Jesus, respondendo, disse-lhes: Tende fé em Deus.', 'Fé e Confiança', 'A fé nunca se apoia na própria fé, mas na grandeza do Deus em quem confiamos.', 'Jesus dirige nossos olhos para a fidelidade infinita do Pai.', 'Simplifique hoje sua oração e confie diretamente em Deus.'],
  ['Romanos 4:20–21', 'Não duvidou da promessa de Deus por incredulidade... estando certíssimo de que o que ele tinha prometido também era poderoso para o fazer.', 'Fé e Confiança', 'Fé madura olha mais para o poder de quem prometeu do que para a limitação humana.', 'A ressurreição confirma o poder de Deus para cumprir cada palavra.', 'Troque a dúvida repetida pelo louvor à fidelidade divina.'],
  ['Salmos 37:5', 'Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.', 'Fé e Confiança', 'Entregar significa literalmente “rolar o fardo” para os ombros do Senhor.', 'Cristo tomou sobre Si nossas cargas para nos dar descanso.', 'Decida entregar de fato aquilo que você já orou pedindo ajuda.'],
  ['Salmos 115:11', 'Vós, os que temeis ao Senhor, confiai no Senhor; ele é o seu auxílio e o seu escudo.', 'Fé e Confiança', 'A confiança em Deus atravessa gerações e permanece segura.', 'Em Cristo temos proteção espiritual constante.', 'Pratique hoje confiar antes de exigir explicações completas.'],
  ['Mateus 17:20', 'Se tiverdes fé como um grão de mostarda... nada vos será impossível.', 'Fé e Confiança', 'Não importa o tamanho da fé, mas a grandeza do Deus em quem ela se apoia.', 'Jesus transforma gestos pequenos de confiança em grandes frutos.', 'Dê hoje um pequeno passo de fé em vez de esperar se sentir gigante.'],
  ['Salmos 20:7', 'Uns confiam em carros e outros em cavalos, mas nós faremos menção do nome do Senhor nosso Deus.', 'Fé e Confiança', 'Recursos humanos ajudam, mas a confiança final pertence somente a Deus.', 'Cristo venceu o mal sem armas terrenas, pela fidelidade e amor.', 'Avalie hoje onde está depositada sua verdadeira segurança.'],
  ['Tiago 2:17', 'Assim também a fé, se não tiver as obras, é morta em si mesma.', 'Fé e Confiança', 'A confiança genuína em Deus naturalmente se expressa em atitudes concretas de amor.', 'A fé viva nos torna semelhantes às mãos e pés de Jesus no mundo.', 'Transforme uma crença sua em uma ação visível de bondade hoje.'],
  ['Salmos 31:14–15', 'Mas eu confiei em ti, Senhor; e disse: Tu és o meu Deus. Os meus tempos estão nas tuas mãos.', 'Fé e Confiança', 'Saber que o relógio da vida está nas mãos de Deus traz serenidade profunda.', 'Cristo viveu perfeitamente segundo a hora do Pai.', 'Descanse hoje quanto aos prazos que fogem do seu controle.'],
  ['João 20:29', 'Bem-aventurados os que não viram e creram.', 'Fé e Confiança', 'Jesus abençoa especialmente quem caminha com Ele pela fé viva e constante.', 'O testemunho dos apóstolos nos conecta diretamente ao Cristo ressuscitado.', 'Agradeça hoje pela fé que alcançou sua história.'],
  ['Salmos 42:11', 'Por que estás abatida, ó minha alma?... Espera em Deus, pois ainda o louvarei.', 'Fé e Confiança', 'Às vezes é preciso pregar esperança ao próprio coração abatido.', 'Cristo sustenta nossa alma nos dias de aridez espiritual.', 'Fale verdades bíblicas ao seu próprio coração hoje.'],
  ['1 João 5:4', 'E esta é a vitória que vence o mundo, a nossa fé.', 'Fé e Confiança', 'A fé que nasce de Deus nos impede de sermos moldados pelo medo ou pela vaidade.', 'Vencemos o mundo unidos à vitória de Jesus.', 'Recuse hoje a pressão de agir contra sua consciência cristã.'],

  // Amor e Comunhão (22)
  ['1 Coríntios 13:4–7', 'O amor é sofredor, é benigno; o amor não é invejoso... tudo sofre, tudo crê, tudo espera, tudo suporta.', 'Amor e Comunhão', 'O amor bíblico é decisão prática de buscar o bem do outro com paciência.', 'Cristo é a definição viva e perfeita de todo esse capítulo.', 'Pratique hoje paciência e gentileza com alguém difícil de lidar.'],
  ['João 13:34–35', 'Um novo mandamento vos dou: que vos ameis uns aos outros; como eu vos amei a vós.', 'Amor e Comunhão', 'O sinal mais claro de ser discípulo de Jesus é a qualidade do nosso amor mútuo.', 'A medida do amor cristão é a entrega de Cristo na cruz.', 'Demonstre amor concreto hoje a um irmão ou familiar.'],
  ['1 João 4:19', 'Nós o amamos a ele porque ele nos amou primeiro.', 'Amor e Comunhão', 'Nosso amor é sempre resposta ao afeto iniciador do próprio Deus.', 'Na cruz, Cristo nos amou antes mesmo de voltarmos nosso olhar a Ele.', 'Permita-se receber o amor de Deus antes de tentar agradá-lo.'],
  ['Provérbios 17:17', 'Em todo o tempo ama o amigo e para a hora da angústia nasce o irmão.', 'Amor e Comunhão', 'Amizades verdadeiras revelam seu valor nos dias difíceis.', 'Jesus nos chamou de amigos e permaneceu fiel na hora mais escura.', 'Ligue ou mande mensagem hoje para alguém que precisa de presença.'],
  ['Romanos 12:10', 'Amai-vos cordialmente uns aos outros com amor fraternal, preferindo-vos em honra uns aos outros.', 'Amor e Comunhão', 'Honrar os outros antes de nós mesmos quebra disputas e orgulho.', 'Cristo lavou os pés dos discípulos para ensinar verdadeira honra.', 'Elogie sinceramente hoje o esforço ou virtude de outra pessoa.'],
  ['Gálatas 6:2', 'Levai as cargas uns dos outros e assim cumprireis a lei de Cristo.', 'Amor e Comunhão', 'A comunidade cristã existe para dividir pesos que ninguém deveria carregar só.', 'Jesus carregou nossa maior carga para nos ensinar a servir uns aos outros.', 'Ofereça ajuda prática a alguém que está sobrecarregado.'],
  ['Colossenses 3:14', 'E, sobre tudo isto, revesti-vos de amor, que é o vínculo da perfeição.', 'Amor e Comunhão', 'O amor é o fio que une todas as demais virtudes cristãs.', 'Em Cristo a unidade da igreja supera diferenças pessoais.', 'Use o amor como critério principal antes de responder a alguém hoje.'],
  ['1 Pedro 4:8', 'Mas sobretudo tende ardente amor uns para com os outros, porque o amor cobrirá a multidão de pecados.', 'Amor e Comunhão', 'O amor escolhe restaurar em vez de expor falhas alheias.', 'Cristo cobriu nossas falhas com Sua graça e perdão.', 'Escolha hoje não espalhar o erro de ninguém; ore pela pessoa.'],
  ['Salmos 133:1', 'Oh! quão bom e quão suave é que os irmãos vivam em união!', 'Amor e Comunhão', 'A comunhão sincera atrai refrigério e bênção espiritual.', 'Jesus orou pela unidade dos que creriam nEle.', 'Dê hoje um passo para preservar a paz em sua casa ou igreja.'],
  ['Provérbios 15:1', 'A resposta branda desvia o furor, mas a palavra dura suscita a ira.', 'Amor e Comunhão', 'O tom da nossa voz pode apagar ou incendiar um conflito inteiro.', 'Jesus falava verdades firmes sem perder a mansidão.', 'Baixe o tom e responda com calma à próxima situação tensa.'],
  ['Efésios 4:2–3', 'Com toda a humildade e mansidão, com longanimidade, suportando-vos uns aos outros em amor.', 'Amor e Comunhão', 'Suportar em amor significa oferecer apoio paciente às imperfeições alheias.', 'Cristo suportou nossas fraquezas com paciência incansável.', 'Tenha tolerância amorosa hoje com alguém que age diferente de você.'],
  ['1 João 3:18', 'Meus filhinhos, não amemos de palavra, nem de língua, mas por obra e em verdade.', 'Amor e Comunhão', 'Amor real aparece nas atitudes simples muito mais do que em discursos bonitos.', 'Jesus provou Seu amor com vida entregue e gestos tangíveis.', 'Substitua hoje um “estou orando” vazio por uma ajuda real.'],
  ['Mateus 22:39', 'Amarás o teu próximo como a ti mesmo.', 'Amor e Comunhão', 'O cuidado saudável com o outro nasce também de reconhecer o valor da própria vida em Deus.', 'Cristo se fez nosso próximo mais fiel na parábola e na cruz.', 'Trate hoje com respeito e cuidado quem cruzar o seu caminho.'],
  ['Romanos 12:15', 'Alegrai-vos com os que se alegram e chorai com os que choram.', 'Amor e Comunhão', 'Empatia genuína celebra vitórias sem inveja e acompanha dores sem pressa.', 'Jesus participou tanto da festa em Caná quanto do luto em Betânia.', 'Celebre hoje a conquista de alguém com alegria sincera.'],
  ['Filipenses 2:3–4', 'Nada façais por contenda ou por vanglória, mas por humildade; cada um considere os outros superiores a si mesmo.', 'Amor e Comunhão', 'A humildade cria ambientes seguros onde todos podem crescer.', 'Cristo esvaziou-se de Si mesmo assumindo forma de servo.', 'Ouça hoje mais do que fale em uma reunião ou conversa.'],
  ['Eclesiastes 4:9–10', 'Melhor é serem dois do que um... porque, se um cair, o outro levanta o seu companheiro.', 'Amor e Comunhão', 'Caminhar acompanhado multiplica forças e protege em momentos de queda.', 'Jesus enviava Seus discípulos de dois em dois.', 'Aproxime-se de alguém em vez de se isolar nesta semana.'],
  ['1 Coríntios 16:14', 'Todas as vossas coisas sejam feitas com amor.', 'Amor e Comunhão', 'O amor deve permear não só grandes decisões, mas tarefas comuns.', 'Tudo que Jesus fez nasceu do amor pelo Pai e pelas pessoas.', 'Faça hoje uma tarefa rotineira com carinho e gratidão.'],
  ['Romanos 13:8', 'A ninguém devais coisa alguma, a não ser o amor com que vos ameis uns aos outros.', 'Amor e Comunhão', 'O amor é a única dívida que nunca se esgota enquanto vivemos.', 'Cristo pagou nossa dívida eterna e nos convida a amar livremente.', 'Tome hoje a iniciativa de demonstrar afeto sem esperar retorno.'],
  ['Hebreus 10:24–25', 'E consideremo-nos uns aos outros, para nos estimularmos ao amor e às boas obras.', 'Amor e Comunhão', 'Reunir-se com outros cristãos desperta ânimo mútuo e perseverança.', 'Cristo está presente onde dois ou três se reúnem em Seu nome.', 'Incentive hoje um amigo ou irmão a permanecer firme na fé.'],
  ['Provérbios 10:12', 'O ódio excita contendas, mas o amor cobre todas as transgressões.', 'Amor e Comunhão', 'A mágoa alimenta brigas; o amor abre caminho para reconciliação.', 'Na cruz, Jesus escolheu perdoar em vez de retaliar.', 'Deixe passar hoje uma pequena ofensa sem alimentar discussão.'],
  ['1 João 4:7', 'Amados, amemo-nos uns aos outros; porque o amor é de Deus; e qualquer que ama é nascido de Deus.', 'Amor e Comunhão', 'A presença de Deus se torna visível onde há afeto genuíno.', 'Jesus é a imagem visível do Deus que é amor.', 'Peça a Deus hoje um coração mais atento às necessidades ao redor.'],
  ['João 15:12–13', 'O meu mandamento é este: Que vos ameis uns aos outros... Ninguém tem maior amor do que este: de dar alguém a sua vida pelos seus amigos.', 'Amor e Comunhão', 'O amor verdadeiro envolve disposição para sacrificar conveniência em favor do bem alheio.', 'Cristo cumpriu perfeitamente essas palavras dando Sua vida por nós.', 'Faça hoje uma pequena renúncia de conforto para abençoar alguém.'],

  // Perdão e Graça (20)
  ['1 João 1:9', 'Se confessarmos os nossos pecados, ele é fiel e justo para nos perdoar os pecados e nos purificar de toda injustiça.', 'Perdão e Graça', 'Confissão sincera não encontra rejeição, mas limpeza imediata.', 'O sangue de Jesus purifica completamente a consciência arrependida.', 'Confesse hoje diretamente a Deus o que pesa na consciência e receba perdão.'],
  ['Efésios 4:32', 'Antes sede uns para com os outros benignos, misericordiosos, perdoando-vos uns aos outros, como também Deus vos perdoou em Cristo.', 'Perdão e Graça', 'Perdoar flui quando lembramos o quanto nós mesmos já fomos perdoados.', 'A cruz é a fonte e o modelo de todo perdão humano.', 'Decida soltar uma mágoa antiga em oração diante do Senhor.'],
  ['Salmos 103:12', 'Quanto está longe o Oriente do Ocidente, assim afasta de nós as nossas transgressões.', 'Perdão e Graça', 'Quando Deus perdoa, Ele remove a dívida para uma distância infinita.', 'Cristo pagou o preço inteiro para nunca mais nos cobrar o passado.', 'Pare de reviver hoje uma culpa que Deus já perdoou.'],
  ['Romanos 8:1', 'Portanto, agora nenhuma condenação há para os que estão em Cristo Jesus.', 'Perdão e Graça', 'A voz de acusação constante não vem de Deus para quem está em Cristo.', 'O Justo levou a condenação no nosso lugar para nos libertar.', 'Troque a autocondenação pela gratidão humilde à graça.'],
  ['Miqueias 7:18–19', 'Ele tornará a apiedar-se de nós; sujeitará as nossas iniquidades, e tu lançarás todos os seus pecados nas profundezas do mar.', 'Perdão e Graça', 'Deus tem prazer na misericórdia e sepulta nossos pecados perdoados.', 'Em Cristo a misericórdia vence o julgamento.', 'Acolha hoje o prazer de Deus em perdoar e restaurar você.'],
  ['Efésios 2:8–9', 'Porque pela graça sois salvos, por meio da fé; e isto não vem de vós, é dom de Deus.', 'Perdão e Graça', 'A salvação é presente recebido de mãos vazias, nunca conquista de mérito.', 'Jesus realizou toda a obra necessária para nossa paz com Deus.', 'Descanse hoje da tentativa de comprar o amor divino por desempenho.'],
  ['Isaías 1:18', 'Ainda que os vossos pecados sejam como a escarlata, eles se tornarão brancos como a neve.', 'Perdão e Graça', 'Nenhuma história é manchada demais para a purificação divina.', 'A graça de Cristo lava por completo o passado mais pesado.', 'Aproxime-se de Deus com humildade esperando renovação total.'],
  ['Colossenses 3:13', 'Suportando-vos uns aos outros e perdoando-vos uns aos outros, se alguém tiver queixa contra outro.', 'Perdão e Graça', 'Perdoar é decisão de não cobrar vingança, mesmo quando a dor foi real.', 'O Senhor nos perdoou gratuitamente; assim também devemos fazer.', 'Ore hoje pedindo a Deus graça para liberar perdão a alguém.'],
  ['Tito 3:5', 'Não pelas obras de justiça que houvéssemos feito, mas segundo a sua misericórdia, nos salvou.', 'Perdão e Graça', 'Nosso ponto de partida diante de Deus é sempre a misericórdia.', 'Cristo nos lava e renova pelo Espírito Santo.', 'Trate hoje os erros alheios com a mesma misericórdia recebida.'],
  ['Salmos 32:5', 'Confessei-te o meu pecado... e tu perdoaste a maldade do meu pecado.', 'Perdão e Graça', 'Esconder erros adoece o coração; confessar restaura a leveza da alma.', 'Jesus nos convida à luz porque Seu propósito é curar.', 'Escolha viver em transparência diante de Deus hoje.'],
  ['2 Coríntios 5:17', 'Assim que, se alguém está em Cristo, nova criatura é; as coisas velhas já passaram; eis que tudo se fez novo.', 'Perdão e Graça', 'O passado não tem direito de definir quem você é em Cristo.', 'A graça inaugura uma identidade nova e redimida.', 'Recomece hoje olhando para a frente, não para o retrovisor.'],
  ['Mateus 6:14', 'Porque, se perdoardes aos homens as suas ofensas, também vosso Pai celestial vos perdoará a vós.', 'Perdão e Graça', 'Um coração fechado para perdoar também se fecha para receber alegria.', 'A oração que Jesus ensinou une perdão recebido e perdão oferecido.', 'Inclua na sua oração hoje o nome de alguém que você precisa perdoar.'],
  ['Lucas 15:20', 'E, levantando-se, foi para seu pai; e, quando ainda estava longe, viu-o seu pai, e se moveu de íntima compaixão.', 'Perdão e Graça', 'O Pai corre ao encontro do filho que decide voltar para casa.', 'Essa parábola retrata a graça escandalosa revelada em Cristo.', 'Se você se afastou, dê hoje o primeiro passo de volta sem medo.'],
  ['Romanos 5:8', 'Mas Deus prova o seu amor para conosco em que Cristo morreu por nós, sendo nós ainda pecadores.', 'Perdão e Graça', 'Deus não esperou que nos consertássemos para demonstrar amor.', 'A cruz é a prova definitiva de graça imerecida.', 'Agradeça hoje por um amor que não depende da sua perfeição.'],
  ['Isaías 43:25', 'Eu, eu mesmo, sou o que apago as tuas transgressões por amor de mim, e dos teus pecados não me lembro.', 'Perdão e Graça', 'A graça de Deus não guarda ressentimento nem relê o relatório antigo.', 'Em Cristo somos recebidos como filhos amados sem ficha suja.', 'Abandone hoje o hábito de se culpar pelo que já foi perdoado.'],
  ['Hebreus 8:12', 'Porque serei misericordioso para com suas iniquidades, e de seus pecados e de suas prevaricações não me lembrarei mais.', 'Perdão e Graça', 'A nova aliança é alicerçada em perdão pleno e definitivo.', 'Jesus selou essa promessa com o próprio sacrifício.', 'Celebre hoje a liberdade de viver na nova aliança.'],
  ['Tiago 4:6', 'Antes, ele dá maior graça. Portanto diz: Deus resiste aos soberbos, mas dá graça aos humildes.', 'Perdão e Graça', 'A humildade é o canal aberto por onde a graça flui em abundância.', 'Cristo, sendo manso e humilde, exaltou o caminho da simplicidade.', 'Reconheça hoje onde precisa da ajuda divina em vez de fingir autossuficiência.'],
  ['Salmos 86:5', 'Pois tu, Senhor, és bom, e pronto a perdoar, e abundante em benignidade para com todos os que te invocam.', 'Perdão e Graça', 'Deus nunca perdoa de má vontade; Ele é pronto a acolher quem clama.', 'Jesus demonstrou essa prontidão a cada pessoa arrependida.', 'Clame com confiança hoje sabendo da bondade do Senhor.'],
  ['Romanos 3:24', 'Sendo justificados gratuitamente pela sua graça, pela redenção que há em Cristo Jesus.', 'Perdão e Graça', 'O preço foi alto para Cristo para que fosse totalmente gratuito para nós.', 'Nossa paz com Deus repousa inteiramente na obra de Jesus.', 'Descanse hoje no presente gratuito da salvação.'],
  ['Lucas 23:34', 'E dizia Jesus: Pai, perdoa-lhes, porque não sabem o que fazem.', 'Perdão e Graça', 'Mesmo sob dor extrema, o coração de Cristo transbordou perdão.', 'Seu exemplo nos fortalece quando perdoar parece impossível.', 'Entregue hoje uma injustiça sofrida nas mãos do justo Juiz.'],

  // Provisão e Cuidado (20)
  ['Salmos 23:1', 'O Senhor é o meu pastor; nada me faltará.', 'Provisão e Cuidado', 'Com o verdadeiro Pastor conduzindo, nunca falta o essencial para a caminhada.', 'Jesus é o Bom Pastor que conhece exatamente cada necessidade nossa.', 'Agradeça hoje pelo que você já tem antes de pedir o que falta.'],
  ['Filipenses 4:19', 'O meu Deus, segundo as suas riquezas, suprirá todas as vossas necessidades em glória, por Cristo Jesus.', 'Provisão e Cuidado', 'A medida do cuidado de Deus não é a nossa escassez, mas a Sua riqueza.', 'Em Cristo recebemos cuidado espiritual, emocional e prático.', 'Apresente hoje sua necessidade concreta ao Pai que provê.'],
  ['Mateus 6:26', 'Olhai para as aves do céu, que nem semeiam, nem segam... e vosso Pai celestial as alimenta.', 'Provisão e Cuidado', 'Quem sustenta a criação inteira não se esquece dos próprios filhos.', 'Jesus nos convida a trocar preocupação excessiva por confiança filial.', 'Olhe para a natureza hoje e lembre-se do cuidado constante do Pai.'],
  ['Salmos 37:25', 'Fui moço e agora sou velho; mas nunca vi desamparado o justo, nem a sua semente a mendigar o pão.', 'Provisão e Cuidado', 'A fidelidade de Deus na provisão resiste ao teste de toda uma vida.', 'O Pão da Vida supre o corpo e sacia a alma.', 'Relembre como Deus já proveu em fases difíceis da sua história.'],
  ['Salmos 34:10', 'Os filhos dos leões necessitam e sofrem fome, mas àqueles que buscam ao Senhor bem nenhum faltará.', 'Provisão e Cuidado', 'Quem prioriza o Senhor descobre que nenhum bem necessário lhe é negado.', 'Em Cristo o Pai nos deu o bem supremo.', 'Busque hoje a presença de Deus antes de correr atrás de garantias.'],
  ['Malaquias 3:10', 'Fazei prova de mim nisto, diz o Senhor dos Exércitos, se eu não vos abrir as janelas do céu.', 'Provisão e Cuidado', 'A generosidade liberta o coração do medo da falta.', 'Jesus nos ensina que mais bem-aventurado é dar do que receber.', 'Pratique hoje um gesto generoso mesmo que simples.'],
  ['Provérbios 3:9–10', 'Honra ao Senhor com os teus bens e com a primeira parte de todos os teus ganhos.', 'Provisão e Cuidado', 'Honrar a Deus primeiro coloca finanças e recursos sob Sua bênção.', 'Tudo pertence ao Senhor e somos apenas administradores fiéis.', 'Agradeça hoje pelo seu sustento e administre-o com sabedoria.'],
  ['Salmos 121:7–8', 'O Senhor te guardará de todo o mal; guardará a tua alma. O Senhor guardará a tua entrada e a tua saída.', 'Provisão e Cuidado', 'A proteção divina acompanha tanto o descanso em casa quanto o trabalho fora.', 'Cristo vela por cada passo do Seu povo.', 'Confie hoje a sua saída e retorno ao cuidado do Senhor.'],
  ['Isaías 46:4', 'E até à velhice eu serei o mesmo, e ainda até às cãs eu vos carregarei.', 'Provisão e Cuidado', 'O cuidado de Deus não diminui com o passar dos anos.', 'Jesus permanece o mesmo ontem, hoje e eternamente.', 'Honre alguém mais velho hoje e celebre a fidelidade perene de Deus.'],
  ['Salmos 145:15–16', 'Os olhos de todos esperam em ti, e lhes dás o seu mantimento a seu tempo.', 'Provisão e Cuidado', 'Deus provê exatamente no momento certo, nem atrasado nem precipitado.', 'Cristo multiplicou pães e peixes para multidões famintas.', 'Confie hoje no tempo exato da provisão de Deus.'],
  ['Mateus 6:11', 'O pão nosso de cada dia dá-nos hoje.', 'Provisão e Cuidado', 'A oração diária nos ensina a depender de Deus hoje, sem acumular angústia pelo amanhã.', 'Jesus é o pão vivo que desceu do céu.', 'Faça essa oração agradecendo pelo alimento e sustento de hoje.'],
  ['Gênesis 22:14', 'E chamou Abraão o nome daquele lugar: O Senhor Proverá.', 'Provisão e Cuidado', 'Deus frequentemente revela a provisão bem no alto do monte da obediência.', 'No Calvário, Deus proveu o Cordeiro definitivo para nossa salvação.', 'Continue obedecendo confiando que a provisão já está a caminho.'],
  ['Salmos 84:11', 'Porque o Senhor Deus é um sol e escudo; o Senhor dará graça e glória; não retirará bem algum dos que andam na retidão.', 'Provisão e Cuidado', 'O Senhor ilumina, protege e entrega exatamente o que precisamos para viver bem.', 'Em Cristo recebemos graça sobre graça.', 'Caminhe em integridade hoje sabendo que Deus vela por você.'],
  ['2 Coríntios 9:8', 'E Deus é poderoso para fazer abundar em vós toda a graça, a fim de que tendo sempre... abundeis em toda a boa obra.', 'Provisão e Cuidado', 'Deus supre com fartura para que possamos abençoar outras vidas.', 'A graça de Cristo sempre se multiplica quando é repartida.', 'Compartilhe hoje tempo, ouvido ou recurso com quem precisa.'],
  ['Lucas 12:7', 'E até os cabelos da vossa cabeça estão todos contados. Não temais pois; mais valeis vós do que muitos passarinhos.', 'Provisão e Cuidado', 'Nenhum detalhe da sua vida é pequeno demais para a atenção do Pai.', 'O amor de Cristo valoriza cada pessoa de modo único.', 'Descanse hoje sabendo que você é profundamente cuidado por Deus.'],
  ['Salmos 127:1–2', 'Se o Senhor não edificar a casa, em vão trabalham os que a edificam... aos seus amados dá ele o sono.', 'Provisão e Cuidado', 'Trabalhar demais sem Deus gera ansiedade; trabalhar com Deus traz descanso.', 'Cristo constrói nossa casa espiritual sobre a rocha.', 'Respeite hoje o seu limite de trabalho e permita-se descansar.'],
  ['Tiago 1:17', 'Toda boa dádiva e todo dom perfeito vêm do alto, descendo do Pai das luzes.', 'Provisão e Cuidado', 'Tudo o que temos de bom carrega a assinatura generosa de Deus.', 'O maior presente do Pai foi enviar Seu Filho amado.', 'Liste hoje três dádivas simples que passaram despercebidas.'],
  ['Salmos 104:27–28', 'Todos esperam de ti que lhes dês o seu sustento em tempo oportuno... abres a mão, e se fartam de bens.', 'Provisão e Cuidado', 'O universo inteiro depende da mão aberta e bondosa do Criador.', 'Jesus nos ensina a viver com coração agradecido e livre da avareza.', 'Agradeça antes das refeições hoje com real consciência da provisão.'],
  ['1 Reis 17:16', 'Da panela a farinha se não acabou, e da botija o azeite não faltou, conforme a palavra do Senhor.', 'Provisão e Cuidado', 'Deus sabe esticar recursos simples quando confiamos em Sua palavra.', 'Cristo alimentou milhares partindo de poucos pães entregues.', 'Ofereça o pouco que você tem hoje confiando na bênção divina.'],
  ['Romanos 8:32', 'Aquele que nem mesmo a seu próprio Filho poupou... como nos não dará também com ele todas as coisas?', 'Provisão e Cuidado', 'Se Deus já entregou o maior presente, não negará aquilo de que realmente precisamos.', 'A cruz é a maior garantia do cuidado diário do Pai.', 'Enfrente a incerteza financeira ou prática hoje lembrando dessa promessa.'],

  // Alegria e Louvor (20)
  ['Salmos 118:24', 'Este é o dia que fez o Senhor; regozijemo-nos e alegremo-nos nele.', 'Alegria e Louvor', 'Alegria bíblica é escolha consciente de receber cada dia como presente.', 'Cristo é a pedra angular que transforma nosso dia em celebração.', 'Comece hoje agradecendo por estar vivo neste dia específico.'],
  ['Filipenses 4:4', 'Regozijai-vos sempre no Senhor; outra vez digo, regozijai-vos.', 'Alegria e Louvor', 'A alegria no Senhor independe do clima ou das notícias do momento.', 'Estar em Cristo é fonte contínua de regozijo interior.', 'Escolha hoje uma frase ou música de louvor para alegrar seu ambiente.'],
  ['Salmos 100:1–2', 'Celebrai com júbilo ao Senhor, todas as terras. Servi ao Senhor com alegria.', 'Alegria e Louvor', 'Servir com peso cansa; servir com gratidão transforma a rotina em adoração.', 'Jesus nos convida ao serviço alegre no Reino do Pai.', 'Realize hoje um dever comum com espírito leve e grato.'],
  ['Salmos 16:8–9', 'Tenho posto o Senhor continuamente diante de mim... portanto está alegre o meu coração.', 'Alegria e Louvor', 'Manter o Senhor diante dos olhos traz leveza profunda ao espírito.', 'A ressurreição de Jesus selou nossa alegria eterna.', 'Agradeça hoje em voz baixa por três evidências da bondade de Deus.'],
  ['1 Tessalonicenses 5:16–18', 'Regozijai-vos sempre. Orai sem cessar. Em tudo dai graças.', 'Alegria e Louvor', 'Alegria, oração e gratidão formam um ritmo simples de saúde espiritual.', 'Essa é a vontade de Deus em Cristo Jesus para cada dia.', 'Agradeça hoje até mesmo por um aprendizado vindo de algo difícil.'],
  ['Salmos 103:1–2', 'Bendize, ó minha alma, ao Senhor, e não te esqueças de nenhum de seus benefícios.', 'Alegria e Louvor', 'O esquecimento alimenta a reclamação; a memória desperta o louvor.', 'Em Cristo recebemos perdão, cura, proteção e vida eterna.', 'Recorde agora dois livramentos antigos pelos quais você é grato.'],
  ['João 15:11', 'Tenho-vos dito isto para que o meu gozo permaneça em vós, e o vosso gozo seja completo.', 'Alegria e Louvor', 'Obedecer a Jesus não tira a alegria; é o caminho para completá-la.', 'A própria alegria de Cristo habita em quem permanece nEle.', 'Escolha hoje obedecer com sorriso a um ensino simples do Evangelho.'],
  ['Salmos 34:1', 'Louvarei ao Senhor em todo o tempo; o seu louvor estará continuamente na minha boca.', 'Alegria e Louvor', 'Louvar somente nos dias bons é fácil; louvar em todo tempo fortalece a alma.', 'Cristo entoou um hino antes mesmo de caminhar até o monte das Oliveiras.', 'Pronuncie hoje uma frase de gratidão mesmo no meio da correria.'],
  ['Habacuque 3:18', 'Todavia eu me alegrarei no Senhor; exultarei no Deus da minha salvação.', 'Alegria e Louvor', 'Mesmo quando faltam frutos visíveis, o próprio Deus é razão suficiente para exultar.', 'Em Jesus nossa salvação permanece intacta em qualquer crise.', 'Declare hoje que sua alegria está em Deus, não nas circunstâncias.'],
  ['Salmos 150:6', 'Tudo quanto tem fôlego louve ao Senhor. Louvai ao Senhor!', 'Alegria e Louvor', 'Respirar já é motivo bastante para oferecer louvor ao Criador.', 'Todo fôlego aponta para o Doador da vida eterna.', 'Faça três respirações profundas hoje agradecendo pelo ar nos pulmões.'],
  ['Salmos 30:11', 'Tornaste o meu pranto em folguedo; desataste o meu pano de saco e me cingiste de alegria.', 'Alegria e Louvor', 'Deus é especialista em transformar épocas de luto em canções de vitória.', 'A cruz e a ressurreição são a maior virada da história.', 'Creia que sua estação atual ainda será transformada em testemunho.'],
  ['Salmos 92:1', 'Bom é louvar ao Senhor e cantar louvores ao teu nome, ó Altíssimo.', 'Alegria e Louvor', 'O louvor não muda apenas o ambiente; alinha o nosso próprio coração.', 'Cristo nos conduz em adoração verdadeira ao Pai.', 'Reserve dois minutos hoje para ouvir um salmo ou hino inspirador.'],
  ['Isaías 55:12', 'Porque com alegria saireis e em paz sereis guiados.', 'Alegria e Louvor', 'A promessa de Deus para Seu povo combina celebração e serenidade.', 'Jesus abre uma estrada nova marcada por paz.', 'Encare o próximo compromisso com paz e bom humor.'],
  ['Salmos 63:3–4', 'Porque a tua benignidade é melhor do que a vida; os meus lábios te louvarão.', 'Alegria e Louvor', 'Conhecer o amor fiel de Deus satisfaz mais do que qualquer conquista.', 'A graça de Cristo traz plenitude incomparável.', 'Agradeça hoje simplesmente pelo amor constante do Senhor.'],
  ['Salmos 96:1', 'Cantai ao Senhor um cântico novo, cantai ao Senhor, toda a terra.', 'Alegria e Louvor', 'Cada nova manhã convida a uma expressão fresca de gratidão.', 'O Evangelho sempre renova nossa canção interior.', 'Expresse hoje sua gratidão a Deus com palavras novas e sinceras.'],
  ['Lucas 2:10', 'Não temais, porque eis aqui vos trago novas de grande alegria, que será para todo o povo.', 'Alegria e Louvor', 'O Evangelho é literalmente uma boa notícia capaz de alegrar corações cansados.', 'O nascimento de Cristo inaugurou esperança para todas as nações.', 'Compartilhe hoje uma boa notícia ou palavra de luz com alguém.'],
  ['Salmos 126:2–3', 'Então a nossa boca se encheu de riso... Grandes coisas fez o Senhor por nós, pelas quais estamos alegres.', 'Alegria e Louvor', 'Celebrar o que Deus já fez enche o coração de otimismo para o amanhã.', 'A redenção em Cristo é a maior obra já feita por nós.', 'Conte a alguém hoje algo bom que Deus realizou na sua vida.'],
  ['Provérbios 17:22', 'O coração alegre serve de bom remédio, mas o espírito abatido seca os ossos.', 'Alegria e Louvor', 'A saúde emocional se beneficia profundamente da gratidão e da leveza.', 'Cristo deseja curar tanto o abatimento interior quanto a alma.', 'Cultive hoje bom humor sadio e palavras que levantam as pessoas.'],
  ['Salmos 19:1', 'Os céus declaram a glória de Deus e o firmamento anuncia a obra das suas mãos.', 'Alegria e Louvor', 'A beleza da criação lembra todos os dias da majestade e criatividade divina.', 'Por meio de Cristo todas as coisas foram criadas e subsistem.', 'Olhe para o céu por um minuto hoje e admire a obra do Criador.'],
  ['Sofonias 3:17', 'O Senhor teu Deus, o poderoso, está no meio de ti; ele salvará, ele se deleitará em ti com alegria.', 'Alegria e Louvor', 'Deus não apenas nos suporta; Ele se alegra sobre nós com cânticos de amor.', 'Em Cristo o Pai nos contempla com favor e celebração.', 'Acolha hoje a certeza de que Deus tem alegria em cuidar de você.'],

  // Extra Sabedoria, Paz, Amor & Fé para ultrapassar 215+ passagens únicas (24)
  ['Salmos 139:14', 'Eu te louvarei, porque de um modo terrível e tão maravilhoso fui formado.', 'Alegria e Louvor', 'Sua existência foi desenhada com intenção e valor inestimáveis.', 'Cristo resgatou nossa imagem original para refletirmos a glória de Deus.', 'Recuse comparações hoje e agradeça por ser quem Deus fez você.'],
  ['Salmos 145:18', 'Perto está o Senhor de todos os que o invocam, de todos os que o invocam em verdade.', 'Refúgio e Consolo', 'Sinceridade de coração atrai imediatamente a presença de Deus.', 'Jesus ouve até o clamor silencioso da alma sincera.', 'Fale com Deus agora mesmo sem usar palavras rebuscadas.'],
  ['Provérbios 18:10', 'Torre forte é o nome do Senhor; a ela correrá o justo e estará em alto refúgio.', 'Refúgio e Consolo', 'Invocar o Senhor é entrar em um abrigo seguro acima da confusão.', 'Em Cristo temos acesso contínuo à proteção divina.', 'Pause diante do estresse e diga com fé: “Senhor, Tu és meu refúgio”.'],
  ['Isaías 40:29', 'Dá força ao cansado e multiplica as forças ao que não tem nenhum vigor.', 'Força e Superação', 'Quando a bateria parece zerada, Deus repõe o vigor necessário.', 'Jesus compreende o cansaço físico e emocional dos Seus discípulos.', 'Peça vigor novo para concluir com serenidade apenas o que é essencial hoje.'],
  ['Salmos 51:10', 'Cria em mim, ó Deus, um coração puro e renova em mim um espírito reto.', 'Perdão e Graça', 'Deus não faz apenas pequenos reparos; Ele cria um coração novo.', 'A obra regeneradora de Cristo renova motivações profundas.', 'Peça a Deus hoje pureza de intenção em suas palavras e planos.'],
  ['Mateus 5:9', 'Bem-aventurados os pacificadores, porque eles serão chamado filhos de Deus.', 'Amor e Comunhão', 'Promover a paz reflete diretamente o caráter da família divina.', 'Jesus é o grande Pacificador entre o céu e a terra.', 'Construa hoje uma ponte de diálogo onde existe distância.'],
  ['Lucas 6:31', 'E como vós quereis que os homens vos façam, da mesma maneira lhes fazei vós também.', 'Amor e Comunhão', 'Essa regra simples ilumina decisões éticas em segundos.', 'Cristo nos trata com a generosidade que jamais mereceríamos.', 'Antes de responder hoje, coloque-se por um segundo no lugar do outro.'],
  ['Gálatas 5:22–23', 'Mas o fruto do Espírito é: amor, alegria, paz, paciência, benignidade, bondade, fidelidade, mansidão e domínio próprio.', 'Sabedoria e Direção', 'Maturidade espiritual se mede pelo caráter de Cristo brotando no dia a dia.', 'Jesus viveu cada uma dessas virtudes em plena perfeição.', 'Escolha hoje uma dessas nove virtudes para praticar intencionalmente.'],
  ['Salmos 119:11', 'Escondi a tua palavra no meu coração, para eu não pecar contra ti.', 'Sabedoria e Direção', 'Guardar a Escritura na memória protege escolhas nos momentos de pressão.', 'Jesus venceu tentações citando a Palavra guardada no coração.', 'Memorize hoje uma pequena frase deste versículo.'],
  ['Mateus 7:7', 'Pedi, e dar-se-vos-á; buscai, e encontrareis; batei, e abrir-se-vos-á.', 'Fé e Confiança', 'Deus incentiva nossa perseverança honesta na oração.', 'Cristo garante que o Pai sabe dar boas dádivas aos filhos.', 'Volte hoje a apresentar em oração aquilo que você quase desistiu de pedir.'],
  ['João 8:32', 'E conhecereis a verdade, e a verdade vos libertará.', 'Sabedoria e Direção', 'A verdade de Deus não aprisiona; ela tira pesos de engano e medo.', 'Jesus declarou ser Ele mesmo a Verdade encarnada.', 'Compare hoje um medo com aquilo que a Bíblia realmente diz.'],
  ['Romanos 12:21', 'Não te deixes vencer do mal, mas vence o mal com o bem.', 'Força e Superação', 'Responder à hostilidade com bem quebra o ciclo destrutivo.', 'Cristo venceu o ódio do mundo entregando-se em amor.', 'Retribua hoje uma atitude fria com uma gentileza inesperada.'],
  ['Provérbios 12:25', 'A ansiedade no coração deixa o homem abatido, mas uma boa palavra o alegra.', 'Coragem e Paz', 'Palavras gentis têm poder real de restaurar o ânimo.', 'Jesus é a Boa Palavra do Pai que levanta os abatidos.', 'Diga hoje uma palavra encorajadora a alguém que parece cansado.'],
  ['Salmos 121:3–4', 'Não deixará vacilar o teu pé; aquele que te guarda não tosquanejará.', 'Provisão e Cuidado', 'Enquanto precisamos dormir, o Guarda de Israel nunca fecha os olhos.', 'Cristo intercede continuamente por nós.', 'Descanse hoje com a mente tranquila sabendo quem vigia por você.'],
  ['1 Pedro 2:9', 'Mas vós sois a geração eleita, o sacerdócio real, a nação santa, o povo adquirido.', 'Esperança e Propósito', 'Nossa identidade não vem de falhas passadas, mas da escolha graciosa de Deus.', 'Em Cristo somos chamados a anunciar as virtudes de quem nos trouxe à luz.', 'Viva hoje lembrando do valor que Deus lhe concedeu.'],
  ['Efésios 3:20', 'Ora, àquele que é poderoso para fazer tudo muito mais abundantemente além daquilo que pedimos ou pensamos.', 'Esperança e Propósito', 'A imaginação humana é pequena perto dos recursos infinitos de Deus.', 'O poder de Cristo opera com abundância dentro do Seu povo.', 'Ouse hoje orar com confiança pelo bem de alguém querido.'],
  ['João 10:10', 'Eu vim para que tenham vida, e a tenham com abundância.', 'Esperança e Propósito', 'O convite de Jesus é para plenitude de sentido, paz e propósito.', 'Cristo vence toda força que busca diminuir nossa vida espiritual.', 'Busque hoje o que alimenta sua alma em vez do que a desgasta.'],
  ['Tiago 3:17', 'Mas a sabedoria que do alto vem é, primeiramente, pura, depois pacífica, moderada, tratável, cheia de misericórdia.', 'Sabedoria e Direção', 'A verdadeira sabedoria sempre produz paz e compaixão.', 'Jesus reflete em cada atitude essa sabedoria celestial.', 'Confira hoje se uma ideia lhe traz paz ou apenas orgulho.'],
  ['Salmos 37:7', 'Descansa no Senhor e espera nele; não te indignes por causa daquele que prospera no seu caminho.', 'Coragem e Paz', 'Comparar-se aos outros rouba paz; descansar em Deus preserva a serenidade.', 'Cristo nos chama a olhar para nossa própria vocação com fidelidade.', 'Evite hoje comparações e foque no próximo passo do seu próprio caminho.'],
  ['Hebreus 13:8', 'Jesus Cristo é o mesmo ontem, e hoje, e eternamente.', 'Fé e Confiança', 'Em um mundo que muda rápido demais, Cristo permanece imutável.', 'Sua graça, verdade e fidelidade nunca perdem a validade.', 'Apoie hoje sua segurança na constância do Filho de Deus.'],
  ['Salmos 94:19', 'Na multidão dos meus pensamentos dentro de mim, as tuas consolações recrearam a minha alma.', 'Refúgio e Consolo', 'Quando a mente está agitada, o consolo divino traz descanso real.', 'O Espírito de Cristo aquieta os pensamentos turbulentos.', 'Anote o que está tirando sua paz e entregue cada item em oração.'],
  ['Provérbios 16:24', 'Favos de mel são as palavras suaves: doces para a alma e saúde para os ossos.', 'Amor e Comunhão', 'Palavras ditas com brandura curam e fortalecem quem as ouve.', 'Os ouvintes admiravam as palavras de graça que saíam da boca de Jesus.', 'Use hoje suas palavras para construir ânimo em casa.'],
  ['Atos 1:8', 'Mas recebereis a virtude do Espírito Santo, que há de vir sobre vós; e ser-me-eis testemunhas.', 'Força e Superação', 'Deus não nos manda testemunhar com nossas próprias forças, mas pelo Seu Espírito.', 'O mesmo Espírito de Cristo nos capacita no cotidiano.', 'Seja hoje testemunha de paz e bondade onde você já está.'],
  ['Apocalipse 21:5', 'E o que estava assentado sobre o trono disse: Eis que faço novas todas as coisas.', 'Esperança e Propósito', 'A última palavra da história pertence à renovação completa de Deus.', 'Em Cristo a nova criação já começou em nosso interior.', 'Receba hoje um recomeço com humildade e esperança viva.'],
];

const LEGACY_ENTRIES: BibliomancyEntry[] = BIBLIOMANCY_TUPLES.map(
  ([reference, verseText, legacyTheme, reflection, christLens, practicalGuidance], i) => {
    const override = LEGACY_REFERENCE_OVERRIDES[reference];
    const meta = resolveBookMeta(reference);
    return {
      id: `bib-${i + 1}`,
      reference,
      verseText,
      theme: resolveLegacyTheme(reference, legacyTheme),
      context: resolveLegacyContext(reference),
      reflection: override?.reflection ?? reflection,
      christLens,
      practicalGuidance: override?.practicalGuidance ?? practicalGuidance,
      ...meta,
    };
  },
);

const EXPANSION_TUPLES: BibliomancyExpansionTuple[] = [
  ...BIBLIOMANCY_EXPANSION_OT,
  ...BIBLIOMANCY_EXPANSION_NT,
];

const EXPANSION_ENTRIES: BibliomancyEntry[] = EXPANSION_TUPLES.map(
  ([reference, verseText, theme, context, reflection, christLens, practicalGuidance], i) => {
    const meta = resolveBookMeta(reference);
    return {
      id: `bib-${LEGACY_ENTRIES.length + i + 1}`,
      reference,
      verseText,
      theme,
      context,
      reflection,
      christLens,
      practicalGuidance,
      ...meta,
    };
  },
);

export const BIBLIOMANCY_LIBRARY: BibliomancyEntry[] = [
  ...LEGACY_ENTRIES,
  ...EXPANSION_ENTRIES,
];

export function getBibliomancyByTheme(theme: string): BibliomancyEntry[] {
  if (!theme || theme === 'Todos') return BIBLIOMANCY_LIBRARY;
  return BIBLIOMANCY_LIBRARY.filter((b) => b.theme === theme);
}

export interface DrawBibliomancyOptions {
  recentIds?: string[];
  theme?: string;
  randomFn?: () => number;
}

/**
 * Seleciona um versículo evitando repetições recentes no ciclo de leitura.
 * Só reinicia o ciclo quando todas as passagens disponíveis no tema já foram exploradas,
 * e ainda evita repetir imediatamente o último registro exibido.
 */
export function drawNextBibliomancyEntry(options: DrawBibliomancyOptions = {}): {
  entry: BibliomancyEntry;
  cycleReset: boolean;
} {
  const { recentIds = [], theme = 'Todos', randomFn = Math.random } = options;
  const basePool = getBibliomancyByTheme(theme);
  const pool = basePool.length > 0 ? basePool : BIBLIOMANCY_LIBRARY;
  const recentSet = new Set(recentIds);
  const unseen = pool.filter((b) => !recentSet.has(b.id));

  let candidates: BibliomancyEntry[];
  let cycleReset = false;

  if (unseen.length > 0) {
    candidates = unseen;
  } else {
    cycleReset = true;
    const lastId = recentIds[0];
    const withoutLast = lastId && pool.length > 1 ? pool.filter((b) => b.id !== lastId) : pool;
    candidates = withoutLast.length > 0 ? withoutLast : pool;
  }

  const rawRand = randomFn();
  const safeRand = Number.isFinite(rawRand) ? Math.min(0.999999, Math.max(0, rawRand)) : 0;
  const idx = Math.floor(safeRand * candidates.length);
  return {
    entry: candidates[idx] ?? pool[0],
    cycleReset,
  };
}

export function getRandomBibliomancy(excludeId?: string, theme = 'Todos'): BibliomancyEntry {
  return drawNextBibliomancyEntry({
    recentIds: excludeId ? [excludeId] : [],
    theme,
  }).entry;
}

/**
 * Resolve o texto exato da passagem na tradução ativa do aplicativo (incluindo intervalos
 * como "Provérbios 3:5–6"), preservando `fallbackText` caso os dados ainda estejam carregando.
 */
export function resolveBibliomancyTranslationText(
  reference: string,
  bibleData: RawBibleData | null,
  fallbackText: string,
): string {
  if (!bibleData) return fallbackText;
  const parsed = parseBibleReference(reference);
  if (!parsed) return fallbackText;

  const bookMeta = FULL_BIBLE_BOOKS.find((b) => b.id === parsed.bookId);
  if (!bookMeta) return fallbackText;

  const bookData = bibleData[bookMeta.index];
  const chapterVerses = bookData?.chapters?.[parsed.chapter - 1];
  if (!chapterVerses || chapterVerses.length === 0) return fallbackText;

  const verseNumbers: number[] = [];
  if (parsed.verseList && parsed.verseList.length > 0) {
    verseNumbers.push(...parsed.verseList);
  } else {
    const startVerse = parsed.verseStart ?? 1;
    const endVerse = Math.max(startVerse, parsed.verseEnd ?? startVerse);
    for (let v = startVerse; v <= endVerse; v++) {
      verseNumbers.push(v);
    }
  }

  const parts: string[] = [];
  for (const v of verseNumbers) {
    const verseStr = chapterVerses[v - 1];
    if (typeof verseStr === 'string' && verseStr.trim().length > 0) {
      parts.push(verseStr.trim());
    }
  }

  return parts.length > 0 ? parts.join(' ') : fallbackText;
}
