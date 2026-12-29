import type { BibliomancyTheme } from './bibliomancyData';
import { parseBibleReference } from '../engine/scriptureParser';

export type ActiveBibliomancyTheme = Exclude<BibliomancyTheme, 'Todos'>;

export interface LegacyEntryOverride {
  theme?: ActiveBibliomancyTheme;
  context?: string;
  reflection?: string;
  practicalGuidance?: string;
}

/**
 * Mapeamento base dos 10 temas legados para os 20 temas bíblicos aprofundados.
 */
export const LEGACY_THEME_MAP: Record<string, ActiveBibliomancyTheme> = {
  'Sabedoria e Direção': 'Sabedoria e discernimento',
  'Coragem e Paz': 'Coragem',
  'Refúgio e Consolo': 'Sofrimento e consolo',
  'Esperança e Propósito': 'Esperança',
  'Força e Superação': 'Perseverança',
  'Fé e Confiança': 'Fé e confiança em Deus',
  'Amor e Comunhão': 'Amor e perdão',
  'Perdão e Graça': 'Amor e perdão',
  'Provisão e Cuidado': 'Promessas e fidelidade de Deus',
  'Alegria e Louvor': 'Promessas e fidelidade de Deus',
};

/**
 * Contextos bíblico-históricos específicos e refinamentos teológicos para passagens-chave
 * do catálogo base (bib-1..bib-242), garantindo leitura fiel ao sentido original — nunca
 * slogans fora de contexto ou promessas mágicas.
 */
export const LEGACY_REFERENCE_OVERRIDES: Record<string, LegacyEntryOverride> = {
  'Provérbios 3:5–6': {
    context: 'Discurso paternal de sabedoria (Pv 3:1–12) exortando o jovem israelita a fundamentar suas decisões no temor do Senhor em vez de apoiar-se apenas na própria autossuficiência.',
  },
  'Salmos 119:105': {
    context: 'Na estrofe hebraica *Nun* do Salmo 119, o salmista celebra a Torá (instrução escrita de Deus) como lamparina de azeite que ilumina passo a passo caminhos escuros.',
  },
  'Tiago 1:5': {
    context: 'Escrevendo a cristãos sob provações reais (Tg 1:2–4), Tiago orienta pedir sabedoria a Deus especificamente para atravessar tribulações com maturidade e constância.',
  },
  'Provérbios 15:22': {
    theme: 'Sabedoria e discernimento',
    context: 'Provérbio real sobre governança e tomada de decisão: projetos conduzidos no isolamento falham por pontos cegos, enquanto conselhos maduros trazem discernimento.',
  },
  'Eclesiastes 3:1': {
    context: 'Abertura do célebre poema sobre os tempos em Eclesiastes 3:1–8, lembrando que a existência humana é marcada por estações alternadas governadas pela providência divina.',
  },
  'Colossenses 3:16': {
    theme: 'Maturidade espiritual',
    context: 'Instrução de Paulo à comunidade de Colossos sobre o culto coletivo e a formação mútua: a Palavra de Cristo deve moldar o ensino, o aconselhamento e o louvor da igreja.',
  },
  'Efésios 5:15–16': {
    theme: 'Maturidade espiritual',
    context: 'Na exortação prática aos efésios sobre andar como filhos da luz, Paulo chama a igreja ao discernimento atento no uso do tempo em dias moralmente exigentes.',
  },
  'Isaías 41:10': {
    context: 'Palavra de encorajamento dirigida ao Israel abatido diante da ameaça do exílio: a coragem do povo da aliança repousa na fidelidade de Deus, não na força militar própria.',
  },
  'Josué 1:9': {
    context: 'Comissionamento de Josué após a morte de Moisés, antes de liderar Israel na travessia do Jordão; a coragem é vinculada à meditação na Lei (v. 8) e à presença fiel de Deus.',
  },
  'João 14:27': {
    theme: 'Vida de Jesus e seus ensinamentos',
    context: 'No cenáculo, na noite anterior à crucificação, Jesus prepara os discípulos perturbados oferecendo uma paz interior enraizada na reconciliação com Deus, não na ausência de conflitos.',
  },
  'Filipenses 4:6–7': {
    theme: 'Oração',
    context: 'Escrevendo da prisão romana a uma igreja que enfrentava pressões e conflitos internos, Paulo propõe substituir a ansiedade pela oração confiante acompanhada de gratidão.',
  },
  '2 Timóteo 1:7': {
    theme: 'Coragem',
    context: 'Paulo encoraja seu colaborador Timóteo, jovem e sobrecarregado diante da oposição em Éfeso, lembrando que o Espírito recebido no chamado produz firmeza, amor e equilíbrio.',
  },
  'Mateus 14:27': {
    theme: 'Vida de Jesus e seus ensinamentos',
    context: 'Durante uma tempestade noturna no mar da Galileia, Jesus caminha ao encontro dos discípulos assustados no barco e revela Sua presença soberana.',
  },
  'João 16:33': {
    theme: 'Vida de Jesus e seus ensinamentos',
    context: 'Conclusão do discurso de despedida de Jesus no cenáculo: Ele anuncia com franqueza que discípulos enfrentarão aflições no mundo, mas firma o ânimo deles na Sua vitória definitiva.',
  },
  'Salmos 34:4': {
    theme: 'Oração',
    context: 'Salmo acróstico atribuído a Davi após livramento em situação de extremo perigo (1Sm 21), testemunhando que buscar o Senhor em oração sincera vence temores paralisantes.',
  },
  'Salmos 145:18': {
    theme: 'Oração',
    context: 'Hino final de louvor de Davi celebrando a majestade e a acessibilidade do Rei eterno, próximo de todos os que O invocam com sinceridade de coração.',
  },
  'Mateus 11:28': {
    theme: 'Vida de Jesus e seus ensinamentos',
    context: 'Dirigido às multidões exaustas sob o peso de fardos religiosos legalistas e dores da vida, Jesus oferece descanso real ao convidá-las a aprender de Sua mansidão e humildade (v. 29).',
  },
  '2 Coríntios 1:3–4': {
    context: 'Abertura da carta mais pessoal de Paulo após atravessar uma aflição severa na Ásia: o consolo recebido de Deus capacita o cristão a consolar solidariamente outros sofredores.',
  },
  'Lamentações 3:22–23': {
    theme: 'Promessas e fidelidade de Deus',
    context: 'Escrito em meio às ruínas de Jerusalém destruída em 586 a.C., este trecho mostra esperança teológica profunda brotando exatamente no centro do luto nacional.',
  },
  'Mateus 5:4': {
    theme: 'Sofrimento e consolo',
    context: 'Segunda bem-aventurança do Sermão do Monte: Jesus acolhe os que pranteiam diante das perdas e do pecado no mundo, prometendo o consolo fiel do Reino de Deus.',
  },
  'João 11:35': {
    theme: 'Vida de Jesus e seus ensinamentos',
    context: 'Diante do túmulo de Seu amigo Lázaro e do choro de Maria e Marta em Betânia, Jesus manifesta plena compaixão humana mesmo sabendo que realizaria o milagre em seguida.',
  },
  'Hebreus 4:15–16': {
    theme: 'Oração',
    context: 'Apresentando Jesus como Sumo Sacerdote fiel que compartilhou nossa humanidade sem pecar, o autor convida cristãos cansados a buscar misericórdia e graça oportuna em oração.',
  },
  'Romanos 8:28': {
    theme: 'Promessas e fidelidade de Deus',
    context: 'No contexto dos sofrimentos presentes (Rm 8:18–30), Paulo explica que Deus faz todas as coisas cooperarem para o verdadeiro "bem" definido no v. 29: sermos conformados à imagem de Cristo.',
    reflection: 'O versículo não afirma que tudo o que acontece é bom em si mesmo nem promete conforto imediato, mas assegura que Deus usa até adversidades reais para moldar em nós o caráter de Cristo.',
  },
  'Jeremias 29:11': {
    theme: 'Promessas e fidelidade de Deus',
    context: 'Carta de Jeremias aos judeus exilados na Babilônia (Jr 29:1–14): Deus adverte contra falsos profetas que prometiam retorno imediato e garante restauração fiel após setenta anos de exílio.',
    reflection: 'Lido em seu contexto real, o texto não é promessa de prosperidade rápida sem lutas, mas testemunho da fidelidade de Deus que preserva esperança e futuro mesmo em longas estações de disciplina e espera.',
    practicalGuidance: 'Persevere com fidelidade no lugar onde você está hoje (Jr 29:7), confiando nos planos de Deus mesmo quando o processo leva mais tempo do que você esperava.',
  },
  'Efésios 2:10': {
    theme: 'Propósito e vocação',
    context: 'Logo após ensinar que a salvação é inteiramente pela graça mediante a fé (Ef 2:8–9), Paulo explica o propósito dessa graça: uma vida transformada para praticar boas obras.',
  },
  'Filipenses 1:6': {
    theme: 'Maturidade espiritual',
    context: 'Ação de graças de Paulo pela parceria fiel da igreja de Filipos no Evangelho, expressando confiança de que Deus leva adiante o amadurecimento espiritual que iniciou.',
  },
  '1 Coríntios 15:58': {
    theme: 'Serviço cristão',
    context: 'Conclusão prática do grande capítulo sobre a ressurreição corporal de Cristo (1Co 15): porque a morte foi vencida, o serviço fiel realizado no Senhor jamais se perde no vazio.',
  },
  'Salmos 37:4': {
    theme: 'Fé e confiança em Deus',
    context: 'Salmo sapiencial de Davi exortando os fiéis a não invejarem a prosperidade passageira dos ímpios, mas encontrarem sua maior satisfação no próprio Senhor.',
    reflection: 'O versículo não funciona como cheque em branco para desejos egoístas: quando nosso prazer maior está no próprio Deus, nossos desejos são purificados e alinhados à vontade dEle.',
  },
  'Ester 4:14': {
    theme: 'Propósito e vocação',
    context: 'Mardoqueu confronta a rainha Ester diante do decreto de extermínio contra os judeus na Pérsia, chamando-a à coragem responsável em sua posição de influência.',
  },
  'Romanos 12:2': {
    theme: 'Maturidade espiritual',
    context: 'Exortação central sobre a ética cristã em Roma: resistir à pressão cultural que tenta nos moldar por fora, cultivando uma mente renovada pela verdade do Evangelho.',
  },
  'Mateus 6:33': {
    theme: 'Vida de Jesus e seus ensinamentos',
    context: 'Conclusão do ensino de Jesus contra a ansiedade por comida e vestimenta no Sermão do Monte: reordenar o coração para o Reino de Deus e Sua justiça cura a inquietação material.',
  },
  'Filipenses 4:13': {
    theme: 'Perseverança',
    context: 'Escrevendo preso em Roma enquanto agradece uma oferta dos filipenses, Paulo declara nos v. 11–12 que aprendeu a viver contente tanto na fartura quanto na fome e na necessidade.',
    reflection: 'No seu sentido original, este versículo não é lema de conquistas ilimitadas, mas testemunho de contentamento e perseverança: Cristo fortalece o cristão para permanecer fiel tanto na abundância quanto na escassez.',
    practicalGuidance: 'Encare as limitações ou demandas de hoje apoiando-se na força de Cristo para permanecer fiel e contente, independentemente do cenário externo.',
  },
  '2 Coríntios 12:9': {
    theme: 'Sofrimento e consolo',
    context: 'Após orar três vezes pedindo que Deus removesse um "espinho na carne", Paulo recebe uma resposta diferente da esperada: a graça suficiente de Cristo que se aperfeiçoa na fraqueza.',
  },
  'Gálatas 6:9': {
    theme: 'Perseverança',
    context: 'No encerramento da carta aos Gálatas, após ensinar sobre semear no Espírito e carregar as cargas uns dos outros, Paulo encoraja constância na prática do bem sem desânimo.',
  },
  'Habacuque 3:19': {
    theme: 'Perseverança',
    context: 'Oração final do profeta Habacuque após lidar honestamente com a injustiça e a invasão babilônica iminente: ele escolhe confiar na força de Deus em meio ao colapso econômico.',
  },
  'Tiago 1:12': {
    theme: 'Perseverança',
    context: 'Conclusão do ensino inicial de Tiago sobre provações: quem permanece firme no amor a Deus durante os testes recebe a promessa da vida eterna.',
  },
  'Hebreus 12:1–2': {
    theme: 'Perseverança',
    context: 'Logo após a galeria de testemunhas da fé de Hebreus 11, o autor usa a imagem de uma corrida de resistência cujo foco constante é Jesus, que suportou a cruz.',
  },
  'Provérbios 24:16': {
    theme: 'Perseverança',
    context: 'Advertência contra tramar o mal contra o justo (v. 15–16): mesmo sofrendo quedas e adversidades repetidas, quem caminha com Deus se reergue pela graça.',
  },
  'Zacarias 4:6': {
    theme: 'Propósito e vocação',
    context: 'Palavra encorajadora ao governador Zorobabel durante a reconstrução do segundo templo sob forte oposição: a obra de Deus avança pela capacitação do Espírito, não pela força bruta.',
  },
  'Marcos 9:23': {
    context: 'Diante de um pai angustiado que duvidava se Jesus poderia curar seu filho enfermo ("se tu podes alguma coisa"), Jesus desloca a pergunta para a confiança no poder de Deus — e o pai responde honestamente no v. 24: "Eu creio! Ajuda-me na minha falta de fé!"',
    reflection: 'O versículo não transforma a fé humana em técnica mágica para forçar resultados, mas convida a confiar no poder compassivo de Cristo mesmo quando nossa fé ainda é pequena e trêmula.',
  },
  'Mateus 17:20': {
    context: 'Após os discípulos não conseguirem libertar um jovem atormentado, Jesus usa uma hipérbole judaica ("mover montes" significava superar obstáculos impossíveis) para mostrar que o valor da fé está em Deus, não na autossuficiência.',
    reflection: 'Uma fé pequena, porém sincera e voltada para o Deus vivo, é suficiente para caminhar em obediência diante de obstáculos que parecem intransponíveis.',
  },
  'Tiago 2:17': {
    theme: 'Obediência',
    context: 'Confrontando uma fé puramente verbal que ignora irmãos sem roupa nem alimento (Tg 2:14–16), Tiago mostra que a fé salvadora autêntica sempre produz frutos concretos de amor e obediência.',
  },
  '1 Coríntios 13:4–7': {
    theme: 'Amor e perdão',
    context: 'No centro da discussão sobre dons espirituais em Corinto (caps. 12–14), Paulo apresenta o amor (*ágape*) prático e paciente como o caminho excelente sem o qual nenhum dom edifica.',
  },
  'João 13:34–35': {
    theme: 'Vida de Jesus e seus ensinamentos',
    context: 'Logo após lavar os pés dos discípulos na Última Ceia, Jesus dá o mandamento do amor mútuo modelado na Sua própria entrega sacrificial como marca pública dos Seus seguidores.',
  },
  'Provérbios 17:17': {
    theme: 'Relacionamentos',
    context: 'Provérbio sobre lealdade comunitária: a amizade genuína não se baseia em conveniência momentânea, mas permanece firme e se aprofunda como fraternidade na hora da angústia.',
  },
  'Romanos 12:10': {
    theme: 'Relacionamentos',
    context: 'Instrução prática sobre a vida interna da igreja de Roma, chamando cristãos de diferentes origens sociais a praticar afeto sincero e tomar a iniciativa de honrar uns aos outros.',
  },
  'Gálatas 6:2': {
    theme: 'Serviço cristão',
    context: 'Orientando como restaurar com mansidão irmãos que tropeçaram (v. 1), Paulo resume a "lei de Cristo" na solidariedade prática que compartilha pesos reais na comunidade.',
  },
  'Salmos 133:1': {
    theme: 'Relacionamentos',
    context: 'Cântico de romagem entoado pelos peregrinos israelitas ao subirem juntos a Jerusalém para as festas, celebrando a beleza rara da unidade fraterna.',
  },
  'Provérbios 15:1': {
    theme: 'Relacionamentos',
    context: 'Observação clássica da literatura sapiencial sobre comunicação em conflitos: a resposta calma desarma a escalada da raiva, enquanto palavras ásperas alimentam brigas.',
  },
  'Efésios 4:2–3': {
    theme: 'Relacionamentos',
    context: 'Abertura da seção prática de Efésios: antes de tratar de dons e funções, Paulo destaca humildade, mansidão e paciência como bases para preservar a unidade do Espírito.',
  },
  '1 João 3:18': {
    theme: 'Serviço cristão',
    context: 'Logo após perguntar como pode permanecer o amor de Deus em quem fecha o coração ao irmão necessitado (v. 17), João exige que o amor se comprove em ações concretas.',
  },
  'Filipenses 2:3–4': {
    theme: 'Humildade',
    context: 'Introdução ao hino da humildade de Cristo (Fp 2:5–11): Paulo chama os filipenses a abandonar disputas de vaidade e olhar com interesse sincero para o bem dos outros.',
  },
  'Eclesiastes 4:9–10': {
    theme: 'Relacionamentos',
    context: 'Observação realista do Pregador sobre os perigos do trabalho solitário e ganancioso (v. 7–8), destacando o valor prático da companhia mútua quando alguém tropeça.',
  },
  '1 João 1:9': {
    theme: 'Arrependimento',
    context: 'Confrontando quem negava ter pecado (v. 8, 10), João afirma que a comunhão na luz não exige fingir perfeição, mas confessar com honestidade para receber perdão e purificação.',
  },
  'Salmos 32:5': {
    theme: 'Arrependimento',
    context: 'Salmo penitencial de Davi após um período de silêncio e culpa oculta que desgastou até sua saúde física (v. 3–4), celebrando o alívio imediato da confissão sincera.',
  },
  'Isaías 1:18': {
    theme: 'Arrependimento',
    context: 'No início das profecias de Isaías, após denunciar cultos hipócritas acompanhados de injustiça social (v. 11–17), Deus convida Judá ao arrependimento genuíno e à purificação graciosa.',
  },
  'Lucas 15:20': {
    theme: 'Arrependimento',
    context: 'Clímax da parábola do Filho Pródigo contada por Jesus aos fariseus que criticavam Sua acolhida aos pecadores: o Pai corre ao encontro de quem decide voltar para casa.',
  },
  'Tiago 4:6': {
    theme: 'Humildade',
    context: 'Citando Provérbios 3:34 diante de rivalidades e ambições egoístas na igreja, Tiago lembra que a soberba encontra resistência de Deus, enquanto a humildade recebe graça abundante.',
  },
  'Malaquias 3:10': {
    theme: 'Obediência',
    context: 'Na antiga aliança, o dízimo sustentava os levitas, o templo, órfãos e viúvas em Israel (Dt 14:28–29). Diante da infidelidade pós-exílio, Deus chama o povo de volta à obediência fiel na aliança.',
    reflection: 'Mais do que uma fórmula de enriquecimento automático, o texto confronta a retenção egoísta e convida o povo de Deus a confiar na fidelidade divina praticando obediência e generosidade comunitária.',
    practicalGuidance: 'Revise sua administração financeira buscando fidelidade, simplicidade e generosidade alegre com a obra de Deus e os necessitados.',
  },
  'Provérbios 3:9–10': {
    theme: 'Obediência',
    context: 'Instrução sapiencial ligada à lei das primícias (Dt 26:1–11): entregar a Deus a primeira parte da colheita reconhecia publicamente que toda provisão vem do Criador.',
    reflection: 'Os provérbios expressam princípios gerais de sabedoria, não contratos mecânicos: honrar a Deus em primeiro lugar com nossos recursos educa o coração na gratidão e na mordomia responsável.',
  },
  'Mateus 6:11': {
    theme: 'Oração',
    context: 'No centro da Oração do Pai Nosso, Jesus ensina os discípulos a pedir o sustento necessário para "hoje", ecoando a dependência diária do maná no deserto (Êx 16).',
  },
  '2 Coríntios 9:8': {
    theme: 'Serviço cristão',
    context: 'No contexto da oferta solidária para a igreja pobre de Jerusalém, Paulo lembra que Deus concede recursos e graça justamente para que possamos abundar em boas obras em favor de outros.',
  },
  '1 Tessalonicenses 5:16–18': {
    theme: 'Oração',
    context: 'Recomendações breves de Paulo para a vida comunitária em Tessalônica: alegria constante, oração contínua e gratidão "em tudo" (em meio às circunstâncias, não fingindo que o mal é bom).',
  },
  'Salmos 51:10': {
    theme: 'Arrependimento',
    context: 'Oração de arrependimento profundo de Davi após ser confrontado pelo profeta Natã (2Sm 12): ele reconhece que precisa de uma criação nova no coração, operada somente por Deus.',
  },
  'Mateus 5:9': {
    theme: 'Relacionamentos',
    context: 'Sétima bem-aventurança do Sermão do Monte: promover paz ativa e reconciliação em meio a divisões manifesta a filiação espiritual do Deus de paz.',
  },
  'Lucas 6:31': {
    theme: 'Relacionamentos',
    context: 'No Sermão da Planície, em meio ao ensino sobre amar até adversários e recusar vingança, Jesus resume a reciprocidade ativa da graça.',
  },
  'Gálatas 5:22–23': {
    theme: 'Maturidade espiritual',
    context: 'Contrastando as "obras da carne" que dividem comunidades (v. 19–21) com o "fruto do Espírito" (no singular), Paulo descreve o caráter integrado produzido pelo Espírito Santo.',
  },
  'Mateus 7:7': {
    theme: 'Oração',
    context: 'No Sermão do Monte, Jesus incentiva a perseverança confiante na oração baseando-se no caráter bondoso do Pai celestial, que sabe dar boas dádivas aos filhos (v. 11).',
  },
  'João 8:32': {
    theme: 'Vida de Jesus e seus ensinamentos',
    context: 'Dirigido aos que haviam crido em Jesus, condicionado ao v. 31 ("se vós permanecerdes na minha palavra"): a libertação verdadeira da escravidão do pecado nasce de permanecer no ensino de Cristo.',
  },
  '1 Pedro 2:9': {
    theme: 'Propósito e vocação',
    context: 'Retomando os títulos da aliança de Êxodo 19:5–6, Pedro lembra a cristãos marginalizados sua dignidade comunitária e missão de proclamar as virtudes de Deus.',
  },
  'Atos 1:8': {
    theme: 'Propósito e vocação',
    context: 'Últimas palavras de Jesus antes da ascensão, redirecionando a curiosidade dos discípulos sobre datas políticas para a missão de testemunhar no poder do Espírito Santo até os confins da terra.',
  },
  'Apocalipse 3:8': {
    theme: 'Promessas e fidelidade de Deus',
    context: 'Carta à igreja fiel e de "pouca força" em Filadélfia: apesar da oposição local, Cristo assegura acesso fiel ao Seu Reino e oportunidades de testemunho que ninguém pode cancelar.',
  },
};

const BOOK_DEFAULT_CONTEXT: Record<string, string> = {
  gen: 'Narrativa fundacional de Gênesis, que revela Deus como Criador soberano e Senhor fiel de Sua aliança com os patriarcas.',
  exo: 'Relato da libertação de Israel no livro de Êxodo, revelando a presença fiel, a santidade e a aliança redentora de Deus.',
  lev: 'Instruções da aliança em Levítico, que ensinam como um povo redimido vive a santidade na adoração e na justiça cotidiana.',
  num: 'Jornada de Israel no deserto registrada em Números, marcada pela fidelidade constante de Deus em meio às provas do caminho.',
  deu: 'Discursos de renovação da aliança proferidos por Moisés em Deuteronômio antes da entrada de Israel na terra prometida.',
  jos: 'Narrativa de Josué sobre coragem, obediência à Palavra e cumprimento das promessas feitas por Deus ao Seu povo.',
  jdg: 'Período dos Juízes em Israel, demonstrando a paciência libertadora de Deus diante da fragilidade humana.',
  rut: 'História de lealdade, acolhimento e providência redentora narrada no livro de Rute nos dias dos juízes.',
  '1sa': 'Transição de Israel para a monarquia em 1 Samuel, contrastando aparências humanas com um coração fiel a Deus.',
  '2sa': 'Reinado de Davi em 2 Samuel, unindo louvor, aliança divina e realismo honesto diante das falhas humanas.',
  '1ki': 'História dos reis de Israel e Judá em 1 Reis, onde a fidelidade da Palavra de Deus se sustenta mesmo em tempos de crise e escassez.',
  '2ki': 'Ministério profético em 2 Reis, evidenciando o cuidado soberano de Deus sobre os fiéis em tempos turbulentos.',
  '1ch': 'Memória litúrgica e histórica de 1 Crônicas, chamando a comunidade pós-exílica à adoração humilde e fiel.',
  '2ch': 'História de Judá em 2 Crônicas, destacando o valor da oração humilde, do arrependimento e da dependência de Deus.',
  ezr: 'Restauração pós-exílica em Esdras, centrada no retorno fiel ao estudo e à prática das Escrituras.',
  neh: 'Reconstrução dos muros e da vida comunitária de Jerusalém sob a liderança de Neemias, unindo oração, trabalho e renovação espiritual.',
  est: 'Relato de Ester na diáspora persa, mostrando a providência silenciosa de Deus e a coragem responsável em momentos decisivos.',
  job: 'Diálogo sapiencial do livro de Jó, enfrentando honestamente o mistério do sofrimento sem abandonar a confiança na soberania de Deus.',
  psa: 'Oração poética do Saltério — o hinário bíblico de Israel — ensinando a levar temores, dores, gratidão e confiança diretamente a Deus.',
  pro: 'Literatura sapiencial de Provérbios, oferecendo princípios práticos e contrastes morais para viver no temor do Senhor no cotidiano.',
  ecc: 'Reflexão sapiencial de Eclesiastes sobre a brevidade da vida, a vaidade das ambições vazias e a sabedoria de temer a Deus.',
  sng: 'Poesia de Cânticos celebrando a beleza, a dedicação e a força duradoura do amor fiel dentro da aliança.',
  isa: 'Mensagem profética de Isaías, anunciando a santidade soberana de Deus, o consolo ao povo aflito e a promessa redentora do Messias.',
  jer: 'Ministério profético de Jeremias em tempos de colapso e exílio, unindo denúncia da falsidade e promessa firme de restauração.',
  lam: 'Lamento poético sobre a queda de Jerusalém em Lamentações, onde a dor honesta coexiste com a memória das misericórdias renovadas de Deus.',
  ezk: 'Profecia de Ezequiel aos exilados na Babilônia, anunciando a glória presente de Deus e a promessa de renovação interior pelo Espírito.',
  dan: 'Testemunho de fidelidade de Daniel e seus amigos no exílio babilônico, afirmando a soberania eterna de Deus sobre todos os reinos.',
  hos: 'Profecia de Oseias ao Reino do Norte, revelando o amor leal e perseverante de Deus em busca de um coração verdadeiramente arrependido.',
  jol: 'Chamado profético de Joel ao arrependimento sincero do coração, seguido pela promessa do derramamento do Espírito.',
  amo: 'Denúncia profética de Amós contra cultos desconectados da ética, convocando o povo à justiça constante.',
  oba: 'Profecia concisa de Obadias confrontando o orgulho e a falta de solidariedade diante da aflição alheia.',
  jon: 'Narrativa profética de Jonas expondo o contraste entre o coração estreito humano e a compaixão ampla de Deus pelas nações.',
  mic: 'Profecia de Miqueias em Judá, unindo denúncia contra injustiças, esperança messiânica e celebração da misericórdia perdoadora de Deus.',
  nam: 'Oráculo profético de Naum afirmando que Deus julga a opressão implacável e permanece refúgio bom para os que nEle confiam.',
  hab: 'Diálogo franco do profeta Habacuque com Deus diante da injustiça, culminando em fé perseverante mesmo em meio à escassez.',
  zep: 'Profecia de Sofonias anunciando que, além do juízo purificador, o Senhor se alegra e restaura com amor o Seu povo humilde.',
  hag: 'Encorajamento profético de Ageu à comunidade pós-exílica desanimada, lembrando a presença fiel de Deus no trabalho presente.',
  zec: 'Visões e exortações de Zacarias após o exílio, destacando a ação do Espírito de Deus e a justiça comunitária.',
  mal: 'Último livro profético do Antigo Testamento, chamando o povo à reverência sincera e afirmando a fidelidade imutável de Deus.',
  mat: 'Evangelho segundo Mateus, apresentando Jesus como o Messias prometido que cumpre as Escrituras e ensina a ética do Reino dos Céus.',
  mrk: 'Evangelho segundo Marcos, retratando Jesus como o Servo poderoso e compassivo que chama discípulos à fé e à entrega.',
  luk: 'Evangelho segundo Lucas, destacando a misericórdia de Jesus pelos pecadores, pobres, estrangeiros e corações quebrantados.',
  jhn: 'Evangelho segundo João, revelando a identidade divina de Jesus e convidando o leitor à fé viva e à comunhão permanente com Ele.',
  act: 'Livro de Atos dos Apóstolos, narrando a expansão do Evangelho e a vida comunitária da igreja primitiva no poder do Espírito Santo.',
  rom: 'Epístola de Paulo aos Romanos, a exposição mais abrangente do Evangelho da graça, da justificação pela fé e da vida transformada.',
  '1co': 'Primeira Carta de Paulo aos Coríntios, aplicando a sabedoria da cruz e o amor cristão aos desafios concretos da igreja local.',
  '2co': 'Segunda Carta de Paulo aos Coríntios, revelando o consolo de Deus nas aflições e o poder da graça aperfeiçoado na fraqueza.',
  gal: 'Carta de Paulo aos Gálatas, defendendo a liberdade no Evangelho da graça e a vida guiada pelo fruto do Espírito.',
  eph: 'Carta de Paulo aos Efésios, celebrando a graça salvadora em Cristo e a unidade prática da Igreja em amor e maturidade.',
  php: 'Carta de Paulo aos Filipenses escrita da prisão, destacando alegria serena em Cristo, humildade servidora e contentamento.',
  col: 'Carta de Paulo aos Colossenses, proclamando a supremacia absoluta de Cristo e suas implicações práticas na vida diária.',
  '1th': 'Primeira Carta de Paulo aos Tessalonicenses, encorajando santidade cotidiana, trabalho digno, gratidão e esperança firme.',
  '2th': 'Segunda Carta de Paulo aos Tessalonicenses, fortalecendo a perseverança da igreja sob pressão e confiando na fidelidade do Senhor.',
  '1ti': 'Primeira Carta Pastoral de Paulo a Timóteo, orientando sobre integridade pessoal, ensino saudável e contentamento na piedade.',
  '2ti': 'Última carta de Paulo, dirigida a Timóteo da prisão romana, convocando à coragem serena e ao manejo fiel das Escrituras.',
  tit: 'Carta de Paulo a Tito em Creta, unindo a graça salvadora de Deus à vida sensata, justa e dedicada a boas obras.',
  phm: 'Carta pessoal de Paulo a Filemom, demonstrando o poder reconciliador do Evangelho em relações feridas.',
  heb: 'Carta aos Hebreus, exortando cristãos cansados a perseverarem com os olhos fixos em Jesus, nosso Sumo Sacerdote fiel.',
  jas: 'Carta de Tiago, herdeira da tradição sapiencial bíblica, convocando a uma fé viva comprovada em sabedoria, fala controlada e amor prático.',
  '1pe': 'Primeira Carta de Pedro a cristãos sob pressão social, fundamentando a esperança viva, a santidade e a humildade no exemplo de Cristo.',
  '2pe': 'Segunda Carta de Pedro, incentivando o crescimento diligente na fé e a confiança na paciência fiel do Senhor.',
  '1jn': 'Primeira Carta de João, assegurando os cristãos no amor concreto de Deus, na confissão sincera e na comunhão fraterna.',
  '2jn': 'Segunda Carta de João, unindo fidelidade à verdade bíblica e prática concreta do mandamento do amor.',
  '3jn': 'Terceira Carta de João, encorajando hospitalidade fiel e imitação de bons exemplos na comunidade cristã.',
  jud: 'Carta de Judas, exortando à vigilância fiel na fé e celebrando o poder de Deus que guarda os Seus de tropeços.',
  rev: 'Livro do Apocalipse, visão profética dada a João para fortalecer igrejas sob pressão com a certeza da vitória final e renovação em Cristo.',
};

export function resolveLegacyContext(reference: string): string {
  const override = LEGACY_REFERENCE_OVERRIDES[reference];
  if (override?.context) return override.context;
  const parsed = parseBibleReference(reference);
  if (parsed && BOOK_DEFAULT_CONTEXT[parsed.bookId]) {
    return BOOK_DEFAULT_CONTEXT[parsed.bookId];
  }
  return 'Passagem das Escrituras selecionada para leitura reflexiva em fidelidade ao seu contexto bíblico e literário.';
}

export function resolveLegacyTheme(reference: string, legacyTheme: string): ActiveBibliomancyTheme {
  const override = LEGACY_REFERENCE_OVERRIDES[reference];
  if (override?.theme) return override.theme;
  return LEGACY_THEME_MAP[legacyTheme] ?? 'Sabedoria e discernimento';
}
