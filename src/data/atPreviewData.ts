export interface ATPreviewSection {
  id: string;
  title: string;
  range: string;
  booksCount: number;
  plannedLessons: number;
  badge: string;
  summary: string;
  bridgeToJesus: string;
  keyRefs: string;
  keyThemes: string[];
  studyTip: string;
  essentialChapters: string;
}

export const AT_PREVIEW_SECTIONS: ATPreviewSection[] = [
  {
    id: 'at-pentateuco',
    title: 'Pentateuco',
    range: 'Gênesis a Deuteronômio',
    booksCount: 5,
    plannedLessons: 25,
    badge: 'Guia completo',
    summary: 'Criação, queda, aliança com Abraão, Êxodo, Sinai e a caminhada até as portas de Canaã.',
    bridgeToJesus: 'Os sacrifícios, a Páscoa e a promessa do “Profeta como Moisés” apontam diretamente para Cristo (Jo 5:46).',
    keyRefs: 'Gn 1:1; Gn 12:1–3; Êx 12; Dt 18:15',
    keyThemes: ['Criação e propósito', 'Aliança e fé', 'Libertação do Egito', 'Santidade e culto', 'Obediência de coração'],
    studyTip: 'Observe sempre o padrão: primeiro Deus liberta por graça (Êx 12), depois entrega a Lei (Êx 20).',
    essentialChapters: 'Gn 1–3; Gn 12; Êx 3; Êx 12; Êx 20; Lv 16; Dt 6',
  },
  {
    id: 'at-historicos',
    title: 'Livros Históricos',
    range: 'Josué a Ester',
    booksCount: 12,
    plannedLessons: 24,
    badge: 'Guia completo',
    summary: 'Conquista da terra, juízes, monarquia de Davi e Salomão, divisão dos reinos, exílio e reconstrução.',
    bridgeToJesus: 'A promessa de um trono eterno à casa de Davi se cumpre no reinado de Jesus (2 Sm 7:12–16; Lc 1:32).',
    keyRefs: 'Js 1:8; 1 Sm 16; 2 Sm 7; Ed 1',
    keyThemes: ['Fidelidade na terra', 'Ciclo de queda e resgate', 'Coração de servo', 'Consequências da idolatria', 'Providência no exílio'],
    studyTip: 'Leia cada narrativa perguntando o que Deus está fazendo, e não apenas tentando imitar heróis humanos.',
    essentialChapters: 'Js 1; Jz 2; Rt 1–4; 1 Sm 16–17; 2 Sm 7; 1 Rs 8; Ed 1; Ne 8; Et 4',
  },
  {
    id: 'at-poeticos',
    title: 'Poéticos e Sabedoria',
    range: 'Jó a Cântico dos Cânticos',
    booksCount: 5,
    plannedLessons: 20,
    badge: 'Guia completo',
    summary: 'Oração honesta no sofrimento, louvor dos Salmos, sabedoria prática de Provérbios e reflexão sobre a vida.',
    bridgeToJesus: 'Salmos messiânicos como o 22 e o 110 revelam a cruz e a exaltação do Senhor com impressionante clareza.',
    keyRefs: 'Jó 19:25; Sl 22; Sl 23; Pv 3:5–6',
    keyThemes: ['Sofrimento e confiança', 'Oração sincera', 'Temor do Senhor', 'Sentido da vida', 'Amor fiel'],
    studyTip: 'Na poesia hebraica, a segunda linha costuma repetir, ampliar ou contrastar a primeira ideia.',
    essentialChapters: 'Jó 1–2; Jó 38–42; Sl 1; Sl 22–23; Sl 51; Sl 103; Pv 3; Ec 3; Ec 12',
  },
  {
    id: 'at-profetas-maiores',
    title: 'Profetas Maiores',
    range: 'Isaías a Daniel',
    booksCount: 5,
    plannedLessons: 22,
    badge: 'Guia completo',
    summary: 'Chamados à fidelidade moral, lamento pela queda de Jerusalém, visões da Nova Aliança e do Reino eterno.',
    bridgeToJesus: 'O Servo Sofredor (Is 53), a Nova Aliança (Jr 31) e o Filho do Homem (Dn 7) são centrais no Novo Testamento.',
    keyRefs: 'Is 53; Jr 31:31; Ez 36:26; Dn 7:13',
    keyThemes: ['Santidade e justiça', 'Servo Sofredor', 'Nova Aliança no coração', 'Espírito renovador', 'Soberania sobre impérios'],
    studyTip: 'Profetas não apenas preveem o futuro: eles confrontam injustiças do presente em nome da aliança.',
    essentialChapters: 'Is 6; Is 40; Is 53; Jr 29; Jr 31; Lm 3; Ez 36–37; Dn 3; Dn 7',
  },
  {
    id: 'at-profetas-menores',
    title: 'Profetas Menores',
    range: 'Oséias a Malaquias',
    booksCount: 12,
    plannedLessons: 18,
    badge: 'Guia completo',
    summary: 'Doze vozes proféticas que anunciam justiça social, arrependimento sincero, derramamento do Espírito e esperança.',
    bridgeToJesus: 'O nascimento em Belém (Mq 5:2), o derramamento do Espírito (Jl 2:28) e o precursor João Batista (Ml 4:5).',
    keyRefs: 'Jl 2:28; Mq 5:2; Hc 2:4; Ml 4:5',
    keyThemes: ['Amor fiel de Deus', 'Justiça aos vulneráveis', 'Dia do Senhor', 'Derramamento do Espírito', 'Fé perseverante'],
    studyTip: 'Por serem curtos, quase todos os profetas menores podem ser lidos inteiros em 10 a 20 minutos.',
    essentialChapters: 'Os 11; Jl 2; Am 5; Jn 1–4; Mq 5–6; Hc 3; Sf 3; Zc 9; Ml 3–4',
  },
];
