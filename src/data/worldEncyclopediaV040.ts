export type EpistemicLevel = 'evidencia' | 'interpretacao' | 'hipotese';

export interface WorldEncyclopediaArticleV040 {
  id: string;
  section: 'História' | 'Arqueologia' | 'Cultura' | 'Política e sociedade';
  title: string;
  period: string;
  summary: string;
  evidence: string;
  interpretation: string;
  hypothesis: string;
  epistemicLevel: EpistemicLevel;
  bibleRefs: string;
  relatedCivIds: string[];
  relatedPlaceIds: string[];
}

export interface CulturalComparisonItem {
  id: string;
  topic: string;
  ancientIsraelAndANE: string;
  grecoRomanNTWorld: string;
  biblicalSignificance: string;
  refs: string;
}

/**
 * Tevok v0.4.0 — Historical, archaeological & cultural encyclopedia supplements.
 * Explicitly separates verifiable EVIDENCE, reasoned INTERPRETATION, and open HYPOTHESIS.
 */
export const WORLD_ENCYCLOPEDIA_V040: WorldEncyclopediaArticleV040[] = [
  {
    id: 'we-v040-tel-dan',
    section: 'Arqueologia',
    title: 'Estela de Tel Dã e a “Casa de Davi”',
    period: 'c. século IX a.C.',
    summary: 'Fragmento de inscrição aramaica erguida em Dã mencionando vitória militar sobre o rei de Israel e a dinastia davídica.',
    evidence: 'Placa de basalto descoberta em 1993–1994 com o termo aramaico “bytdwd” (“Casa de Davi”).',
    interpretation: 'Atesta historicamente que a linhagem de Davi era reconhecida por nações vizinhas menos de dois séculos após seu reinado.',
    hypothesis: 'A identificação precisa do autor como Hazael, rei de Aram-Damasco, é amplamente aceita, embora o texto seja fragmentário.',
    epistemicLevel: 'evidencia',
    bibleRefs: '2 Samuel 7:16; 2 Reis 8:28–29',
    relatedCivIds: ['arameus', 'israelitas'],
    relatedPlaceIds: ['da', 'damasco'],
  },
  {
    id: 'we-v040-qumran',
    section: 'Arqueologia',
    title: 'Manuscritos de Qumran (Rolos do Mar Morto)',
    period: 'c. séc. III a.C. – I d.C.',
    summary: 'Acervo de centenas de manuscritos encontrados em cavernas próximas ao Mar Morto incluindo quase todos os livros do AT.',
    evidence: 'O Grande Rolo de Isaías (1QIsaᵃ) e fragmentos hebraicos/aramaicos cerca de mil anos mais antigos que códices massoréticos medievais.',
    interpretation: 'Demonstra estabilidade impressionante na transmissão do AT junto a pequenas variantes textuais de valor acadêmico.',
    hypothesis: 'A relação exata da comunidade de Qumran com todos os grupos essênios descritos por Flávio Josefo segue debatida.',
    epistemicLevel: 'evidencia',
    bibleRefs: 'Isaías 40:8; Lucas 4:16–21',
    relatedCivIds: ['israelitas'],
    relatedPlaceIds: ['qumran', 'mar_morto', 'jerusalem'],
  },
  {
    id: 'we-v040-cilindro-ciro',
    section: 'História',
    title: 'O Cilindro de Ciro e a política persa de retorno',
    period: 'c. 539 a.C.',
    summary: 'Peça de argila em escrita cuneiforme acádia que documenta a tomada da Babilônia e a tolerância religiosa de Ciro II.',
    evidence: 'Inscrição que descreve autorização persa para retorno de povos exilados e restauração de santuários locais.',
    interpretation: 'Corrobora o ambiente político real por trás do decreto de Esdras 1 (sem mencionar diretamente Jerusalém no texto do cilindro).',
    hypothesis: 'Estudiosos discutem se o edito persa específico para Judá combinava respeito religioso com estratégia de fronteira diante do Egito.',
    epistemicLevel: 'interpretacao',
    bibleRefs: 'Esdras 1:1–4; Isaías 44:28–45:1',
    relatedCivIds: ['persas', 'babilonios'],
    relatedPlaceIds: ['babilonia', 'susa', 'jerusalem'],
  },
  {
    id: 'we-v040-inscr-pilatos',
    section: 'Arqueologia',
    title: 'Pedra de Pôncio Pilatos (Cesareia Marítima)',
    period: 'c. 26–36 d.C.',
    summary: 'Bloco calcário com inscrição latina encontrado em 1961 no teatro de Cesareia Marítima.',
    evidence: 'Registra textualmente “Pontius Pilatus, Praefectus Iudaeae” dedicando uma construção ao imperador Tibério.',
    interpretation: 'Confirma o título administrativo exato e a atuação histórica de Pilatos na Judeia romana.',
    hypothesis: 'O edifício original (“Tiberieum”) possivelmente era um farol ou monumento cívico de culto imperial.',
    epistemicLevel: 'evidencia',
    bibleRefs: 'Lucas 3:1; João 19:1–16',
    relatedCivIds: ['romanos'],
    relatedPlaceIds: ['cesareia_maritima', 'jerusalem'],
  },
  {
    id: 'we-v040-casa-familiar',
    section: 'Cultura',
    title: 'Habitação, alimentação e educação familiar bíblica',
    period: 'Antiguidade e séc. I d.C.',
    summary: 'Panorama da vida cotidiana real em vilarejos de Israel e cidades mediterrâneas.',
    evidence: 'Restos arquitetônicos revelam casas de quatro cômodos na Idade do Ferro, cisternas rebocadas, prensas de oliva e moinhos domésticos.',
    interpretation: 'A família extensa era a principal unidade econômica, educacional e religiosa (Deuteronômio 6:7).',
    hypothesis: 'Níveis exatos de alfabetização formal fora de círculos sacerdotais e de escribas variavam bastante por região.',
    epistemicLevel: 'interpretacao',
    bibleRefs: 'Deuteronômio 6:4–9; Provérbios 31; Marcos 2:1–4',
    relatedCivIds: ['israelitas'],
    relatedPlaceIds: ['nazare', 'cafarnaum'],
  },
  {
    id: 'we-v040-pax-romana',
    section: 'Política e sociedade',
    title: 'Estradas romanas, Pax Romana e expansão missionária',
    period: 'séc. I d.C.',
    summary: 'Como infraestrutura imperial e língua grega koiné criaram a “plenitude dos tempos” para o evangelho.',
    evidence: 'Marcos miliários, estradas pavimentadas (como a Via Ápia e Via Egnácia) e inscrições gregas em cidades visitadas por Paulo.',
    interpretation: 'Relativa segurança viária e língua franca aceleraram cartas apostólicas e viagens missionárias.',
    hypothesis: 'Comunidades cristãs também aproveitaram redes comerciais portuárias informais além das estradas estatais.',
    epistemicLevel: 'interpretacao',
    bibleRefs: 'Gálatas 4:4; Atos 16–28',
    relatedCivIds: ['romanos', 'gregos'],
    relatedPlaceIds: ['filipos', 'corinto', 'efeso', 'roma'],
  },
];

export const CULTURAL_COMPARISONS_V040: CulturalComparisonItem[] = [
  {
    id: 'cc-mesa',
    topic: 'Hospitalidade e comunhão à mesa',
    ancientIsraelAndANE: 'Dever sagrado que incluía lavar os pés, oferecer abrigo e proteger o hóspede contra ameaças (Gn 18; Jz 19).',
    grecoRomanNTWorld: 'Banquetes estruturados por status social e lugares de honra; Jesus subverte essa lógica acolhendo excluídos.',
    biblicalSignificance: 'Torna a Ceia e as refeições de Jesus sinais poderosos de paz e inclusão pactual.',
    refs: 'Gênesis 18:1–8; Lucas 14:7–14; Gálatas 2:11–12',
  },
  {
    id: 'cc-educacao',
    topic: 'Educação e transmissão da memória',
    ancientIsraelAndANE: 'Transmissão oral em família, festas anuais e memória coletiva ligada à aliança (Dt 6; Sl 78).',
    grecoRomanNTWorld: 'Sinagogas comunitárias, leitura pública semanal da Torá e escolas filosóficas/retóricas em cidades helênicas.',
    biblicalSignificance: 'Explica por que Paulo dialoga com o Areópago em Atenas e ensina regularmente nas sinagogas.',
    refs: 'Deuteronômio 6:6–9; Atos 17:16–34; 2 Timóteo 3:15',
  },
  {
    id: 'cc-economia',
    topic: 'Agricultura, comércio e trabalho',
    ancientIsraelAndANE: 'Economia agrária sazonal (trigo, cevada, oliva, videira) regulada pelo sábado e ano sabático para proteção do pobre.',
    grecoRomanNTWorld: 'Economia urbana diversificada com guildas de artesãos (como fabricantes de tendas) e comércio marítimo.',
    biblicalSignificance: 'Ilumina parábolas agrícolas nos Evangelhos e o sustento missionário de Paulo, Áquila e Priscila.',
    refs: 'Levítico 25; Mateus 13; Atos 18:1–3',
  },
];
