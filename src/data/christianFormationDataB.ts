import type { FormationTopic } from './christianFormationTypes';
import { buildFormationTopic } from './christianFormationDataA';

const SEEDS_PART_B = [
  // ======================== 4. RELACIONAMENTOS (8) ========================
  {
    id: 'fc-perdao',
    categoryId: 'relacionamentos' as const,
    title: 'Perdão',
    shortSummary: 'Liberar o desejo de vingança à luz da graça que recebemos em Cristo.',
    estimatedMin: 6,
    definition:
      'Perdão bíblico é a decisão consciente, sustentada pela graça de Deus, de renunciar à vingança e ao ressentimento diante de uma ofensa, entregando a justiça final ao Senhor.',
    whyItMatters:
      'A amargura aprisiona o coração de quem a alimenta e contamina todos os relacionamentos ao redor. Perdoar reflete o evangelho que nos alcançou.',
    dailyApplication:
      'Orar por quem feriu, abandonar o hábito de revisitar mágoas antigas em conversas e dar passos prudentes quando a reconciliação é saudável.',
    anchorTextNote:
      'Texto bíblico base: Em Efésios 4 e Colossenses 3, Paulo fundamenta o perdão mútuo diretamente no perdão que Deus já nos concedeu em Cristo.',
    refs: [
      [
        'Efésios 4:31-32',
        'Paulo pede que toda amargura, cólera e gritaria sejam removidas, substituídas por benignidade, compaixão e perdão mútuo "como também Deus em Cristo vos perdoou".',
        'Mostra que o perdão cristão nasce da gratidão pela graça recebida, não de fingir que a dor não existiu.',
      ],
      [
        'Colossenses 3:13',
        'No convívio comunitário real onde surgem queixas, Paulo orienta suportar uns aos outros e perdoar assim como o Senhor nos perdoou.',
        'Lembra que perdoar é prática contínua necessária em toda família e igreja.',
      ],
    ],
    guardrail:
      'Perdoar não significa negar a gravidade do erro, silenciar abusos ou restaurar confiança cega imediatamente; perdão é incondicional no coração, mas confiança reconstruída exige frutos de arrependimento.',
    scenarios: [
      [
        'Uma lembrança de mágoa antiga volta à mente e desperta raiva silenciosa.',
        'Reconhecer a dor diante de Deus em oração e reafirmar a decisão de não alimentar desejo de revanche.',
      ],
      [
        'Um erro pequeno do cônjuge ou amigo gera clima frio por dias.',
        'Conversar com franqueza e perdoar no mesmo dia antes que o ressentimento crie raiz.',
      ],
    ],
    warningSigns: [
      'Guardar um "arquivo mental" de falhas passadas para usar em discussões futuras.',
      'Sentir satisfação secreta quando quem o feriu enfrenta dificuldades.',
    ] as [string, string],
    challengeTitle: 'Oração de liberação sem amargura',
    challengeInstruction:
      'Ore hoje honestamente a Deus por uma pessoa com quem você carrega ressentimento, entregando o julgamento ao Senhor e pedindo cura para o seu coração.',
    challengeDuration: 'Hoje · 10 min',
    observableStep: 'Oração feita com honestidade, renunciando a retaliação.',
    questions: [
      'Existe alguma ofensa que tenho revisitado mentalmente com frequência?',
      'Compreendo a diferença entre liberar perdão no coração e estabelecer limites saudáveis?',
      'Preciso também pedir perdão a alguém que magoei recentemente?',
    ] as [string, string, string],
    consolidationPrompt: 'Escreva um passo realista para deixar a amargura e buscar paz hoje.',
    prayerFocus: 'Peça a Cristo força para perdoar de coração, lembrando da misericórdia que você recebeu.',
  },
  {
    id: 'fc-empatia',
    categoryId: 'relacionamentos' as const,
    title: 'Empatia',
    shortSummary: 'Colocar-se ao lado do próximo com sensibilidade real nas alegrias e dores.',
    estimatedMin: 5,
    definition:
      'Empatia cristã é a disposição sincera de compreender a dor, a história e a alegria do outro, oferecendo presença solidária em vez de julgamentos apressados.',
    whyItMatters:
      'Pessoas em sofrimento raramente precisam primeiro de sermões frios; precisam da compaixão encarnada que Jesus demonstrou.',
    dailyApplication:
      'Fazer perguntas cuidadosas, validar a dor real do próximo e oferecer ajuda prática antes de opinar.',
    anchorTextNote:
      'Texto bíblico base: Paulo resume a solidariedade cristã em Romanos 12 conclamando a igreja a alegrar-se com os que se alegram e chorar com os que choram.',
    refs: [
      [
        'Romanos 12:15',
        'Dentro das marcas do amor sincero na igreja de Roma, Paulo coloca a partilha emocional mútua — tanto na celebração quanto no luto.',
        'Ensina que empatia vence tanto a indiferença diante da dor quanto a inveja diante da vitória alheia.',
      ],
      [
        'Gálatas 6:2',
        'A ordem de levar as cargas uns dos outros é descrita como cumprimento prático da lei de Cristo.',
        'Transforma empatia em alívio concreto de fardos pesados.',
      ],
    ],
    guardrail:
      'Empatia bíblica aproxima-se com compaixão sem absorver desordenadamente o desespero nem renunciar à esperança em Deus.',
    scenarios: [
      [
        'Um amigo passa por luto ou perda de emprego e não sabe o que dizer.',
        'Estar presente, ouvir sem tentar "consertar" com frases prontas e oferecer ajuda prática.',
      ],
      [
        'Alguém demonstra reação defensiva inesperada.',
        'Considerar antes se a pessoa pode estar carregando uma dor ou pressão oculta.',
      ],
    ],
    warningSigns: [
      'Minimizar a dor alheia dizendo "isso não é nada" ou mudando o assunto para si mesmo.',
      'Oferecer soluções rápidas sem primeiro ouvir o que a pessoa sente.',
    ] as [string, string],
    challengeTitle: 'Presença atenta sem frases prontas',
    challengeInstruction:
      'Envie hoje uma mensagem ou faça uma ligação para alguém que atravessa um período difícil, perguntando como pode orar e ajudar na prática.',
    challengeDuration: 'Hoje · 10 min',
    observableStep: 'Contato genuíno realizado com escuta e cuidado.',
    questions: [
      'Tenho facilidade em me colocar no lugar de quem pensa ou vive diferente de mim?',
      'Costumo oferecer conselhos rápidos quando a pessoa só precisava ser ouvida?',
      'Quem próximo a mim está passando por um momento que pede minha presença solidária?',
    ] as [string, string, string],
    consolidationPrompt: 'Anote o nome de alguém a quem você demonstrará cuidado sensível hoje.',
    prayerFocus: 'Peça a Jesus um coração compassivo que chore com os que choram e celebre com os que se alegram.',
  },
  {
    id: 'fc-respeito',
    categoryId: 'relacionamentos' as const,
    title: 'Respeito',
    shortSummary: 'Honrar a dignidade de toda pessoa criada à imagem de Deus.',
    estimatedMin: 5,
    definition:
      'Respeito cristão é reconhecer o valor intrínseco de cada ser humano como portador da imagem de Deus (Imago Dei), tratando todos com dignidade independentemente de posição social ou concordância.',
    whyItMatters:
      'Sem respeito, a convivência deteriora em desprezo, rótulos e hostilidade — especialmente em tempos de polarização.',
    dailyApplication:
      'Evitar apelidos ofensivos, respeitar limites pessoais, discordar de ideias sem atacar a dignidade da pessoa.',
    anchorTextNote:
      'Texto bíblico base: Pedro resume a postura civil e comunitária do cristão chamando à honra devida a todos e ao amor à fraternidade.',
    refs: [
      [
        '1 Pedro 2:17',
        'Escrevendo a cristãos vivendo em ambiente hostil no Império Romano, Pedro ordena: "Tratai todos com honra, amai os irmãos, temei a Deus".',
        'Estabelece o respeito universal como marca pública do discípulo de Cristo.',
      ],
      [
        'Romanos 12:10',
        'Paulo exorta os crentes a amarem-se cordialmente, "preferindo-vos em honra uns aos outros".',
        'Substitui a disputa por superioridade pela iniciativa de honrar o próximo.',
      ],
    ],
    guardrail:
      'Respeitar pessoas não significa concordar com todos os seus posicionamentos ou práticas; significa tratar o ser humano com dignidade mesmo na discordância.',
    scenarios: [
      [
        'Surge uma discordância forte sobre um tema cultural ou político em casa ou nas redes.',
        'Expressar convicções com serenidade, sem zombaria, rótulos ou ataques pessoais.',
      ],
      [
        'Alguém presta um serviço simples (porteiro, atendente, limpeza) em um dia corrido.',
        'Olhar nos olhos, cumprimentar com cordialidade e agradecer pelo trabalho.',
      ],
    ],
    warningSigns: [
      'Mudar o nível de educação conforme o cargo ou utilidade da pessoa.',
      'Usar deboche disfarçado de brincadeira para diminuir alguém.',
    ] as [string, string],
    challengeTitle: 'Honra visível na discordância e na rotina',
    challengeInstruction:
      'Trate com cordialidade intencional todas as pessoas com quem interagir hoje, especialmente se surgir alguma divergência de opinião.',
    challengeDuration: 'Hoje',
    observableStep: 'Interações marcadas por respeito e ausência de sarcasmo.',
    questions: [
      'Há algum grupo ou perfil de pessoas com quem tenho dificuldade de manter respeito?',
      'Minhas postagens e comentários online refletem a honra ensinada em 1 Pedro 2:17?',
      'Como posso honrar melhor as pessoas da minha própria casa?',
    ] as [string, string, string],
    consolidationPrompt: 'Escreva uma forma prática de expressar honra hoje.',
    prayerFocus: 'Peça a Deus que o ajude a enxergar em cada pessoa a dignidade da imagem do Criador.',
  },
  {
    id: 'fc-escuta',
    categoryId: 'relacionamentos' as const,
    title: 'Escuta',
    shortSummary: 'Ouvir com atenção verdadeira antes de julgar, aconselhar ou responder.',
    estimatedMin: 5,
    definition:
      'Escuta ativa é oferecer atenção indivisa — mente, olhar e coração — para compreender de fato o que a outra pessoa está comunicando, em vez de apenas esperar a vez de falar.',
    whyItMatters:
      'Quem não ouve bem julga mal, aconselha fora de hora e faz o próximo sentir-se invisível.',
    dailyApplication:
      'Guardar o celular durante conversas importantes, resumir o que entendeu e fazer perguntas abertas.',
    anchorTextNote:
      'Texto bíblico base: Provérbios classifica como insensatez responder antes de ouvir completamente, elevando a escuta a virtude de sabedoria.',
    refs: [
      [
        'Provérbios 18:13',
        'O provérbio adverte: "Responder antes de ouvir é estultícia e vergonha".',
        'Mostra que ouvir integralmente evita erros de interpretação e constrangimentos desnecessários.',
      ],
      [
        'Tiago 1:19',
        'Tiago coloca "pronto para ouvir" como primeiro hábito de quem recebe a Palavra com mansidão.',
        'Une disciplina espiritual diante de Deus e atenção generosa diante do próximo.',
      ],
    ],
    guardrail:
      'Ouvir com atenção não significa concordar passivamente com fofoca ou maledicência; é sábio interromper conversas que difamam terceiros.',
    scenarios: [
      [
        'Um familiar começa a contar algo importante enquanto você checa notificações no celular.',
        'Colocar o aparelho virado para baixo e dedicar atenção total à conversa.',
      ],
      [
        'Alguém expressa uma dúvida ou crítica que você acha já conhecer.',
        'Ouvir até o final e perguntar "entendi corretamente o que você quis dizer?" antes de argumentar.',
      ],
    ],
    warningSigns: [
      'Formular a resposta na mente enquanto a outra pessoa ainda está falando.',
      'Completar constantemente as frases dos outros por pressa.',
    ] as [string, string],
    challengeTitle: 'Conversa 100% sem telas',
    challengeInstruction:
      'Escolha uma conversa hoje com familiar ou amigo e mantenha celular e telas totalmente afastados, ouvindo para entender antes de responder.',
    challengeDuration: 'Hoje · 15 min',
    observableStep: 'Conversa realizada com atenção plena e zero telas.',
    questions: [
      'As pessoas mais próximas sentem que realmente têm espaço para falar comigo?',
      'O que normalmente me distrai quando alguém tenta conversar comigo?',
      'Como ouvir melhor pode melhorar minha família e meu serviço na igreja?',
    ] as [string, string, string],
    consolidationPrompt: 'Registre um hábito concreto para melhorar sua qualidade de escuta.',
    prayerFocus: 'Peça ao Senhor ouvidos atentos à voz dele e ao coração das pessoas ao seu redor.',
  },
  {
    id: 'fc-amizade',
    categoryId: 'relacionamentos' as const,
    title: 'Amizade',
    shortSummary: 'Cultivar vínculos leais que encorajam, corrigem em amor e fortalecem na fé.',
    estimatedMin: 5,
    definition:
      'Amizade bíblica é aliança de lealdade, verdade e edificação mútua: amigos verdadeiros permanecem na adversidade e ajudam uns aos outros a crescer em santidade e sabedoria.',
    whyItMatters:
      'A vida cristã não foi projetada para o isolamento. Bons amigos protegem contra pontos cegos e sustentam nos dias maus.',
    dailyApplication:
      'Investir tempo intencional em amizades saudáveis, ser leal na ausência do amigo e oferecer verdade com carinho.',
    anchorTextNote:
      'Texto bíblico base: Provérbios descreve o amigo verdadeiro como quem ama em todo tempo e afia o caráter do outro como ferro afia ferro.',
    refs: [
      [
        'Provérbios 17:17',
        'O provérbio celebra a constância: "Em todo tempo ama o amigo, e na angústia se faz o irmão".',
        'Diferencia amizades por conveniência de vínculos leais nos dias difíceis.',
      ],
      [
        'Provérbios 27:17',
        'Assim como o ferro afia o ferro, uma pessoa aperfeiçoa o caráter da outra no convívio honesto.',
        'Mostra que amizades maduras incluem encorajamento e correção construtiva.',
      ],
    ],
    guardrail:
      'Amizades verdadeiras respeitam limites éticos e familiares e nunca pressionam a comprometer princípios diante de Deus.',
    scenarios: [
      [
        'Um amigo querido some por semanas devido a sobrecarga ou desânimo.',
        'Tomar a iniciativa de procurá-lo com cuidado genuíno, sem cobranças egoístas.',
      ],
      [
        'Você percebe que um amigo está prestes a tomar uma decisão muito arriscada.',
        'Conversar em particular com lealdade e carinho, falando a verdade para protegê-lo.',
      ],
    ],
    warningSigns: [
      'Procurar amigos apenas quando precisa de algum favor.',
      'Trocar conversas presenciais profundas exclusivamente por interações superficiais em redes.',
    ] as [string, string],
    challengeTitle: 'Nutrir uma amizade real',
    challengeInstruction:
      'Entre em contato hoje com um amigo com quem você não conversa há algum tempo apenas para saber como ele está e orar por sua vida.',
    challengeDuration: 'Hoje · 10 min',
    observableStep: 'Contato fraterno feito sem pedir nada em troca.',
    questions: [
      'Que tipo de amigo eu tenho sido para as pessoas que Deus colocou em meu caminho?',
      'Minhas amizades mais próximas me aproximam ou me afastam da maturidade em Cristo?',
      'Com quem preciso investir mais presença verdadeira neste mês?',
    ] as [string, string, string],
    consolidationPrompt: 'Anote um passo prático para ser um amigo mais fiel e presente.',
    prayerFocus: 'Agradeça a Deus pelas amizades verdadeiras e peça sabedoria para ser um amigo leal.',
  },
  {
    id: 'fc-familia',
    categoryId: 'relacionamentos' as const,
    title: 'Família',
    shortSummary: 'Cuidar do lar como primeiro espaço de amor, honra, ensino e serviço cristão.',
    estimatedMin: 6,
    definition:
      'A família é o ambiente primário onde o caráter cristão é provado e formado diariamente — por meio de honra, cuidado mútuo, perdão rápido e fidelidade.',
    whyItMatters:
      'De pouco adianta excelência em público se o lar é tratado com negligência ou aspereza. O evangelho começa dentro de casa.',
    dailyApplication:
      'Proteger momentos de convivência à mesa, honrar pais e familiares, dividir tarefas com alegria e orar juntos.',
    anchorTextNote:
      'Texto bíblico base: Josué declara o compromisso espiritual de sua casa, e Paulo aplica o amor sacrificial e a honra mútua diretamente aos vínculos familiares.',
    refs: [
      [
        'Colossenses 3:18-21',
        'Paulo dirige-se diretamente a esposas, maridos, filhos e pais, substituindo dominação e aspereza por amor, obediência no Senhor e cuidado que não desanima os filhos.',
        'Mostra que cada papel na família deve refletir o senhorio gracioso de Cristo.',
      ],
      [
        'Deuteronômio 6:6-7',
        'Moisés ensina que a Palavra de Deus deve estar no coração dos pais e ser compartilhada naturalmente no cotidiano do lar.',
        'Integra fé e vida familiar ordinária sem formalismo artificial.',
      ],
    ],
    guardrail:
      'Nem toda família tem o mesmo formato ou história; mesmo em lares marcados por feridas ou diferenças de fé, o cristão é chamado a amar com sabedoria, oração e limites saudáveis.',
    scenarios: [
      [
        'Você chega em casa esgotado e descarrega a tensão do trabalho em quem mais ama.',
        'Fazer uma breve oração antes de entrar em casa para acolher a família com presença e gentileza.',
      ],
      [
        'As refeições viraram momentos silenciosos com cada um no próprio celular.',
        'Propor ao menos uma refeição por dia sem telas, com gratidão e conversa.',
      ],
    ],
    warningSigns: [
      'Reservar sua melhor versão para estranhos e a pior impaciência para casa.',
      'Adiar constantemente tempo de qualidade com a família para "quando sobrar tempo".',
    ] as [string, string],
    challengeTitle: 'Gesto intencional de cuidado no lar',
    challengeInstruction:
      'Realize hoje uma tarefa doméstica que alivia a carga de alguém da sua casa e dedique 15 minutos de conversa presente (ou ligação para seus pais/familiares).',
    challengeDuration: 'Hoje · 20 min',
    observableStep: 'Serviço concreto realizado no lar e momento de presença vivido.',
    questions: [
      'Quem convive comigo em casa experimenta o fruto do Espírito em minhas atitudes?',
      'Qual hábito simples pode fortalecer a comunhão na minha família esta semana?',
      'Há alguém na minha família que precisa de honra, perdão ou atenção especial?',
    ] as [string, string, string],
    consolidationPrompt: 'Escreva um compromisso prático para abençoar sua família nesta semana.',
    prayerFocus: 'Ore pela proteção, unidade e salvação de cada membro da sua família.',
  },
  {
    id: 'fc-convivencia',
    categoryId: 'relacionamentos' as const,
    title: 'Convivência',
    shortSummary: 'Viver em comunidade com graça, paciência com diferenças e espírito construtivo.',
    estimatedMin: 5,
    definition:
      'Convivência cristã é a arte de caminhar em paz com pessoas de temperamentos, idades e histórias diferentes, preservando a unidade do Espírito pelo vínculo da paz.',
    whyItMatters:
      'Nenhuma comunidade é perfeita. Aprender a conviver sem fofoca nem exclusão fortalece a igreja e testemunha o poder reconciliador do evangelho.',
    dailyApplication:
      'Evitar panelinhas excludentes, acolher visitantes e tratar diferenças secundárias com generosidade.',
    anchorTextNote:
      'Texto bíblico base: Paulo roga aos efésios que suportem uns aos outros em amor, esforçando-se diligentemente para preservar a unidade do Espírito.',
    refs: [
      [
        'Efésios 4:2-3',
        'Paulo associa convivência saudável a quatro pilares concretos: humildade, mansidão, longanimidade e esforço intencional pela paz.',
        'Mostra que boa convivência não acontece por acaso; exige cultivo diário.',
      ],
      [
        'Salmos 133:1',
        'O salmo de romagem celebra quão bom e suave é que os irmãos vivam em união, comparando-a a bênção que renova toda a comunidade.',
        'Destaca o valor espiritual da harmonia fraterna.',
      ],
    ],
    guardrail:
      'Boa convivência não exige anular a própria personalidade nem aceitar desrespeito contínuo; combina acolhimento com comunicação franca.',
    scenarios: [
      [
        'Uma pessoa nova chega à igreja, turma ou empresa e fica isolada.',
        'Aproximar-se com simplicidade, apresentar-se e integrá-la à conversa.',
      ],
      [
        'Alguém tem um jeito de falar ou agir diferente do seu padrão.',
        'Praticar paciência e buscar conhecer a história da pessoa antes de rotulá-la.',
      ],
    ],
    warningSigns: [
      'Comentar defeitos de colegas ou irmãos em grupos paralelos.',
      'Afastar-se imediatamente da comunidade ao primeiro desconforto.',
    ] as [string, string],
    challengeTitle: 'Acolher quem está à margem',
    challengeInstruction:
      'Na próxima reunião, culto ou dia de trabalho, aproxime-se intencionalmente de alguém com quem normalmente não conversa e demonstre acolhimento genuíno.',
    challengeDuration: 'Esta semana',
    observableStep: 'Gesto de acolhimento realizado fora do seu círculo habitual.',
    questions: [
      'Tenho contribuído para unir ou fragmentar os ambientes onde convivo?',
      'Como reajo diante de pessoas com temperamento muito diferente do meu?',
      'Estou disposto a servir a comunidade mesmo quando ela não atende todas as minhas preferências?',
    ] as [string, string, string],
    consolidationPrompt: 'Anote uma atitude prática para melhorar a convivência no seu grupo principal.',
    prayerFocus: 'Peça a Deus um coração pacificador que edifique a comunhão onde estiver.',
  },
  {
    id: 'fc-tratamento-pessoas',
    categoryId: 'relacionamentos' as const,
    title: 'Tratamento das pessoas',
    shortSummary: 'Aplicar a Regra de Ouro sem favoritismo, tratando cada pessoa com graça e justiça.',
    estimatedMin: 5,
    definition:
      'O tratamento cristão das pessoas rejeita acepção de pessoas (favoritismo por aparência, dinheiro ou status) e aplica a Regra de Ouro em encontros rápidos e relações duradouras.',
    whyItMatters:
      'Tiago ensina que a fé genuína se comprova na maneira concreta como tratamos quem não pode nos oferecer vantagens.',
    dailyApplication:
      'Tratar com igual consideração quem serve e quem coordena, agradecer pelo nome e evitar julgamentos pela aparência.',
    anchorTextNote:
      'Texto bíblico base: Jesus resume a Lei e os Profetas na Regra de Ouro (Mateus 7:12), e Tiago confronta o favoritismo social dentro da própria igreja.',
    refs: [
      [
        'Mateus 7:12',
        'No encerramento do Sermão do Monte, Jesus ensina a fazer aos outros o que desejamos que façam a nós, chamando isso de síntese prática das Escrituras.',
        'Fornece um critério imediato e universal para qualquer interação humana.',
      ],
      [
        'Tiago 2:1-4',
        'Tiago repreende a prática de dar o melhor lugar ao visitante rico enquanto se despreza o pobre, chamando isso de julgamento perverso.',
        'Exige tratamento justo e sem parcialidade em todos os ambientes.',
      ],
    ],
    guardrail:
      'Tratar bem a todos não impede discernimento prudente sobre níveis de intimidade ou confiança em relacionamentos específicos.',
    scenarios: [
      [
        'Um erro acontece em um restaurante, loja ou atendimento telefônico.',
        'Solicitar a correção com clareza e calma, sem humilhar o atendente.',
      ],
      [
        'Você percebe que tende a dar mais atenção a pessoas influentes do que a pessoas simples.',
        'Corrigir conscientemente a postura, dedicando atenção sincera a todos.',
      ],
    ],
    warningSigns: [
      'Ser educado com superiores e impaciente com quem presta serviços.',
      'Julgar o valor de alguém pela roupa, escolaridade ou bens.',
    ] as [string, string],
    challengeTitle: 'Prática consciente da Regra de Ouro',
    challengeInstruction:
      'Durante todo o dia de hoje, trate cada atendente, colega e familiar com a mesma paciência e cordialidade que gostaria de receber em um dia difícil.',
    challengeDuration: 'Hoje',
    observableStep: 'Cordialidade consistente praticada em todas as interações do dia.',
    questions: [
      'A forma como trato pessoas anônimas no dia a dia combina com a fé que professo?',
      'Existe alguma forma sutil de favoritismo em minhas relações?',
      'Como posso demonstrar a graça de Jesus no tratamento cotidiano das pessoas hoje?',
    ] as [string, string, string],
    consolidationPrompt: 'Registre um ajuste simples na forma como você trata pessoas no cotidiano.',
    prayerFocus: 'Peça a Deus olhos livres de preconceito e mãos prontas para tratar todos com honra.',
  },

  // ======================== 5. MATURIDADE ESPIRITUAL (7) ========================
  {
    id: 'fc-oracao',
    categoryId: 'maturidade_espiritual' as const,
    title: 'Oração',
    shortSummary: 'Comunhão viva, honesta e contínua com o Pai em nome de Jesus.',
    estimatedMin: 6,
    definition:
      'Oração cristã é relacionamento real com Deus: adoração, confissão, gratidão, intercessão e entrega confiante, não uma fórmula mecânica para obter desejos.',
    whyItMatters:
      'A oração desloca o centro da nossa confiança de nós mesmos para Deus, renova a mente e sustenta toda a vida cristã.',
    dailyApplication:
      'Separar um momento diário sem pressa para orar com a Bíblia aberta e manter conversas breves com Deus ao longo do dia.',
    anchorTextNote:
      'Texto bíblico base: Jesus ensina a orar no secreto com sinceridade, chamando Deus de Pai, alinhando o coração ao Reino antes das petições.',
    refs: [
      [
        'Mateus 6:6-10',
        'No Sermão do Monte, Jesus contrasta orações exibicionistas com a intimidade do quarto secreto, ensinando a começar pela santificação do nome e da vontade do Pai.',
        'Liberta a oração da performance e a ancora na confiança filial.',
      ],
      [
        '1 Tessalonicenses 5:16-18',
        'Paulo orienta a orar sem cessar e dar graças em tudo — descrevendo uma postura contínua de dependência diante de Deus.',
        'Conecta o momento devocional diário com a presença de Deus em todas as horas.',
      ],
    ],
    guardrail:
      'A resposta de Deus à oração sempre passa por sua sabedoria soberana; orar com fé não é dar ordens a Deus, mas confiar nele de todo coração.',
    scenarios: [
      [
        'A mente se distrai facilmente ao tentar orar em silêncio.',
        'Orar em voz baixa utilizando um Salmo aberto ou uma pequena lista escrita de gratidão e intercessão.',
      ],
      [
        'Você só lembra de orar quando surge uma emergência.',
        'Criar gatilhos naturais no dia (ao acordar, antes das refeições e ao deitar) para cultivar constância.',
      ],
    ],
    warningSigns: [
      'Transformar a oração apenas em lista apressada de pedidos sem escuta nem gratidão.',
      'Achar que Deus só ouve orações longas ou com palavras rebuscadas.',
    ] as [string, string],
    challengeTitle: '10 minutos de oração estruturada',
    challengeInstruction:
      'Separe 10 minutos hoje seguindo 4 breves passos: Adoração (2 min), Confissão (2 min), Gratidão (3 min) e Intercessão por 3 pessoas (3 min).',
    challengeDuration: 'Hoje · 10 min',
    observableStep: 'Tempo de oração concluído sem interrupções de celular.',
    questions: [
      'Minha vida de oração tem sido um relacionamento vivo ou apenas um recurso de emergência?',
      'Qual horário e lugar favorecem mais minha concentração para orar?',
      'Por quem Deus está me chamando a interceder com fidelidade esta semana?',
    ] as [string, string, string],
    consolidationPrompt: 'Defina seu horário simples e realista de oração para amanhã.',
    prayerFocus: 'Senhor, ensina-me a orar com sinceridade, perseverança e confiança na tua vontade.',
  },
  {
    id: 'fc-obediencia',
    categoryId: 'maturidade_espiritual' as const,
    title: 'Obediência',
    shortSummary: 'Responder à Palavra de Deus com prática real, nascida do amor e não do medo.',
    estimatedMin: 6,
    definition:
      'Obediência cristã é traduzir o que entendemos das Escrituras em escolhas concretas, motivadas por amor e gratidão a Cristo, não por legalismo.',
    whyItMatters:
      'Ouvir a Palavra sem praticá-la produz ilusão espiritual; a obediência alicerça a vida sobre a rocha nos dias de tempestade.',
    dailyApplication:
      'Ao ler um texto bíblico, perguntar sempre: "Qual passo prático de obediência isso pede de mim hoje?"',
    anchorTextNote:
      'Texto bíblico base: Jesus vincula amor genuíno a obediência (João 14), e Tiago adverte contra ser apenas ouvinte esquecediço da Palavra.',
    refs: [
      [
        'João 14:15',
        'No discurso de despedida, Jesus diz diretamente aos discípulos: "Se me amais, guardareis os meus mandamentos".',
        'Mostra que obediência cristã é fruto de relacionamento amoroso, nunca obrigação fria.',
      ],
      [
        'Tiago 1:22-25',
        'Tiago compara quem apenas ouve a Palavra a alguém que olha o rosto no espelho e logo esquece como é, declarando bem-aventurado quem pratica.',
        'Chama a transformar cada estudo bíblico em mudança concreta de vida.',
      ],
    ],
    guardrail:
      'Obediência não é a causa da nossa salvação — somos salvos pela graça mediante a fé —, mas é o fruto necessário e visível de uma fé viva.',
    scenarios: [
      [
        'Você entende claramente pela Bíblia que precisa corrigir uma atitude, mas adia o passo.',
        'Agir ainda hoje naquilo que já está claro em vez de buscar novos conteúdos para evitar obedecer.',
      ],
      [
        'Uma escolha bíblica parece impopular no seu círculo atual.',
        'Escolher agradar a Deus com serenidade e respeito, confiando em sua fidelidade.',
      ],
    ],
    warningSigns: [
      'Acumular muito conhecimento bíblico sem aplicar quase nada à rotina.',
      'Obedecer apenas aos trechos confortáveis e relativizar os desafiadores.',
    ] as [string, string],
    challengeTitle: 'Um passo imediato de obediência',
    challengeInstruction:
      'Identifique uma instrução bíblica clara que você já conhece bem, mas vem adiando, e dê o primeiro passo concreto hoje.',
    challengeDuration: 'Hoje',
    observableStep: 'Passo prático de obediência executado hoje.',
    questions: [
      'Existe algo que Deus já mostrou claramente em sua Palavra e que ainda estou adiando?',
      'Minha obediência nasce do amor a Cristo ou do desejo de parecer bem diante de pessoas?',
      'Como transformar meus estudos no Tevok em prática semanal verificável?',
    ] as [string, string, string],
    consolidationPrompt: 'Anote o ensinamento bíblico específico que você colocará em prática hoje.',
    prayerFocus: 'Peça a Deus um coração pronto e alegre para ouvir e praticar a sua Palavra.',
  },
  {
    id: 'fc-discernimento',
    categoryId: 'maturidade_espiritual' as const,
    title: 'Discernimento',
    shortSummary: 'Examinar ensinos, escolhas e tendências à luz das Escrituras e do Espírito.',
    estimatedMin: 6,
    definition:
      'Discernimento espiritual é a capacidade formada pela Palavra e guiada pelo Espírito de distinguir o verdadeiro do falso, o excelente do apenas aceitável e o saudável do prejudicial.',
    whyItMatters:
      'Vivemos cercados de vozes, conteúdos e atalhos espirituais. Sem discernimento bíblico, é fácil ser levado por modismos ou interpretações distorcidas.',
    dailyApplication:
      'Conferir citações bíblicas no contexto original (como os bereanos), avaliar frutos de caráter e evitar decisões precipitadas.',
    anchorTextNote:
      'Texto bíblico base: Lucas elogia os crentes de Bereia por examinarem diariamente as Escrituras para verificar o ensino, e Paulo orienta a examinar tudo e reter o bem.',
    refs: [
      [
        'Atos 17:11',
        'Os judeus de Bereia receberam a palavra com prontidão e, ao mesmo tempo, examinavam todos os dias as Escrituras para conferir se as coisas eram assim.',
        'Une abertura humilde à rigorosa checagem bíblica — padrão excelente de discernimento.',
      ],
      [
        '1 Tessalonicenses 5:21',
        'Em meio às instruções sobre profecia e dons espirituais, Paulo comanda: "Julgai todas as coisas, retende o que é bom".',
        'Mostra que espiritualidade pentecostal saudável sempre caminha de mãos dadas com discernimento bíblico.',
      ],
    ],
    guardrail:
      'Discernimento cristão não é espírito crítico, desconfiança paranoica ou caça às bruxas; é amor pela verdade unido à humildade.',
    scenarios: [
      [
        'Um vídeo viral promete resultados espirituais imediatos citando um versículo isolado.',
        'Abrir a Bíblia, ler o capítulo inteiro para entender o contexto e avaliar se o ensino reflete o evangelho.',
      ],
      [
        'Um convite parece bom, mas tira você das prioridades que Deus confiou nesta fase.',
        'Discernir entre "bom" e "melhor" para o momento atual com oração e conselho.',
      ],
    ],
    warningSigns: [
      'Aceitar ou repassar mensagens religiosas sem conferir o contexto bíblico.',
      'Confundir espírito crítico azedo com discernimento espiritual.',
    ] as [string, string],
    challengeTitle: 'Prática dos bereanos em um conteúdo',
    challengeInstruction:
      'Na próxima pregação, vídeo ou post bíblico que acompanhar, abra a referência no seu contexto inteiro (capítulo) e verifique como o texto realmente fundamenta a mensagem.',
    challengeDuration: 'Hoje · 10 min',
    observableStep: 'Passagem verificada no contexto bíblico completo.',
    questions: [
      'Tenho o hábito de conferir ensinos diretamente no contexto das Escrituras?',
      'Como equilibro discernimento firme com humildade e amor pelos irmãos?',
      'Qual área da minha vida pede mais discernimento nesta semana?',
    ] as [string, string, string],
    consolidationPrompt: 'Escreva um critério bíblico que guiará seu discernimento nos conteúdos que consome.',
    prayerFocus: 'Peça ao Espírito Santo lucidez e amor pela verdade para discernir o que agrada ao Senhor.',
  },
  {
    id: 'fc-servico',
    categoryId: 'maturidade_espiritual' as const,
    title: 'Serviço',
    shortSummary: 'Colocar dons, tempo e mãos à disposição da igreja e dos necessitados com alegria.',
    estimatedMin: 5,
    definition:
      'Serviço cristão (diakonia) é a expressão concreta da fé que opera pelo amor, usando os dons recebidos de Deus para edificar a comunidade e socorrer quem precisa.',
    whyItMatters:
      'O discípulo maduro deixa de ser apenas consumidor espiritual e passa a contribuir ativamente para o bem do corpo de Cristo e da sociedade.',
    dailyApplication:
      'Perguntar onde há necessidade real na igreja local ou comunidade e servir com constância, mesmo sem visibilidade.',
    anchorTextNote:
      'Texto bíblico base: Pedro ensina que cada crente recebeu um dom para servir uns aos outros como bons despenseiros da multiforme graça de Deus.',
    refs: [
      [
        '1 Pedro 4:10',
        'Pedro orienta: "Servi uns aos outros, cada um conforme o dom que recebeu, como bons despenseiros da multiforme graça de Deus".',
        'Deixa claro que todo cristão tem algo útil para servir e que os dons são confiados para o bem coletivo.',
      ],
      [
        'Gálatas 5:13',
        'Paulo lembra que fomos chamados à liberdade — não para egoísmo, mas para servirmos uns aos outros pelo amor.',
        'Conecta verdadeira liberdade espiritual à disposição alegre para servir.',
      ],
    ],
    guardrail:
      'Servir com saúde respeita limites de família e descanso; o serviço não substitui a comunhão pessoal com Deus.',
    scenarios: [
      [
        'Na igreja local faltam voluntários em áreas discretas (acolhimento, apoio técnico, cuidado infantil, visitação).',
        'Oferecer disponibilidade regular compatível com sua rotina, servindo com alegria.',
      ],
      [
        'Você serviu com dedicação e ninguém agradeceu publicamente.',
        'Lembrar que o serviço é prestado primeiramente ao Senhor, que vê no secreto.',
      ],
    ],
    warningSigns: [
      'Consumir cultos e conteúdos sem nunca perguntar "como posso servir?".',
      'Servir para compensar culpa ou buscar validação constante.',
    ] as [string, string],
    challengeTitle: 'Um ato de serviço voluntário na comunidade',
    challengeInstruction:
      'Identifique uma necessidade prática na sua igreja, célula ou vizinhança e ofereça sua ajuda concreta esta semana.',
    challengeDuration: 'Esta semana',
    observableStep: 'Ação de serviço planejada e realizada.',
    questions: [
      'De que maneira prática meus dons e habilidades podem abençoar outras pessoas hoje?',
      'Sirvo com alegria mesmo quando a tarefa não tem destaque?',
      'Meu ritmo de serviço está equilibrado com minha família e vida devocional?',
    ] as [string, string, string],
    consolidationPrompt: 'Registre uma forma regular de servir ao próximo que cabe na sua rotina.',
    prayerFocus: 'Peça a Deus alegria para servir como Cristo serviu, usando bem cada dom recebido.',
  },
  {
    id: 'fc-fidelidade-deus',
    categoryId: 'maturidade_espiritual' as const,
    title: 'Fidelidade a Deus',
    shortSummary: 'Devoção exclusiva e perseverante ao Senhor nos dias de fartura e nos dias de prova.',
    estimatedMin: 6,
    definition:
      'Fidelidade a Deus é manter o coração inteiro voltado ao Senhor como prioridade suprema, recusando ídolos sutis — status, dinheiro, aprovação — tanto na bonança quanto na crise.',
    whyItMatters:
      'A fidelidade de Deus sustenta nossa fé; corresponder com lealdade de coração preserva o discípulo contra o esfriamento espiritual.',
    dailyApplication:
      'Honrar Deus nas escolhas de agenda, finanças e relacionamentos, mantendo devoção mesmo sem emoções intensas.',
    anchorTextNote:
      'Texto bíblico base: Josué desafia Israel a servir ao Senhor em sinceridade e verdade, e Apocalipse 2 encoraja a igreja de Esmirna à fidelidade perseverante.',
    refs: [
      [
        'Josué 24:14-15',
        'No encerramento de sua liderança, Josué recorda os atos salvíficos de Deus e chama o povo a decidir livremente servir ao Senhor com sinceridade.',
        'Mostra que fidelidade a Deus é escolha consciente renovada a cada geração e estação.',
      ],
      [
        '2 Timóteo 2:13',
        'No hino cristão primitivo citado por Paulo, afirma-se que "se somos infiéis, ele permanece fiel, pois de maneira nenhuma pode negar-se a si mesmo".',
        'Lembra que nossa fidelidade descansa primeiro na fidelidade imutável do próprio Deus.',
      ],
    ],
    guardrail:
      'Fidelidade a Deus não garante ausência de lutas terrenas; garante a presença, o sustento e a recompensa eterna do Senhor.',
    scenarios: [
      [
        'Uma fase muito próspera e ocupada faz Deus ir ficando em segundo plano.',
        'Reajustar conscientemente o ritmo para que gratidão e comunhão continuem no centro.',
      ],
      [
        'Uma oração importante ainda não foi respondida como você esperava.',
        'Permanecer firme na adoração e confiança, reconhecendo que Deus é bom mesmo no silêncio.',
      ],
    ],
    warningSigns: [
      'Buscar a Deus intensamente só na dificuldade e esfriar quando tudo vai bem.',
      'Permitir que carreira, lazer ou aprovação humana ocupem o trono do coração.',
    ] as [string, string],
    challengeTitle: 'Revisão de prioridades do coração',
    challengeInstruction:
      'Reserve 10 minutos para revisar sua última semana e identificar o que competiu com Deus pelo primeiro lugar, apresentando essa área ao Senhor em oração.',
    challengeDuration: 'Hoje · 10 min',
    observableStep: 'Revisão pessoal feita e prioridade reajustada.',
    questions: [
      'O que tem disputado o primeiro lugar no meu coração ultimamente?',
      'Minha devoção muda muito entre fases boas e fases difíceis?',
      'Como posso demonstrar fidelidade concreta a Deus nesta semana?',
    ] as [string, string, string],
    consolidationPrompt: 'Escreva uma decisão concreta para manter Deus no centro da sua semana.',
    prayerFocus: 'Senhor, renova minha devoção sincera e guarda meu coração de todo ídolo sutil.',
  },
  {
    id: 'fc-compromisso-deus',
    categoryId: 'maturidade_espiritual' as const,
    title: 'Compromisso com Deus',
    shortSummary: 'Discipulado inteiro e deliberado que envolve mente, vocação, recursos e comunidade.',
    estimatedMin: 6,
    definition:
      'Compromisso com Deus é viver sob o senhorio de Cristo em toda a vida — não apenas aos domingos — integrando fé, trabalho, família, comunhão na igreja local e missão.',
    whyItMatters:
      'Uma fé compartimentada enfraquece facilmente; um discipulado inteiro dá sentido e direção a todas as dimensões da existência.',
    dailyApplication:
      'Participar fielmente da igreja local, dedicar talentos e recursos com alegria e buscar agradar a Cristo nas decisões da semana.',
    anchorTextNote:
      'Texto bíblico base: Romanos 12:1-2 apresenta a resposta lógica à misericórdia de Deus: oferecer toda a vida como culto racional, renovando a mente.',
    refs: [
      [
        'Romanos 12:1-2',
        'Depois de 11 capítulos expondo a graça da salvação, Paulo exorta a oferecer a vida inteira como sacrifício vivo e a não se moldar aos padrões deste mundo.',
        'Estabelece que compromisso cristão é culto integral de segunda a domingo.',
      ],
      [
        'Lucas 9:23',
        'Jesus define o discipulado diário: negar-se a si mesmo, tomar a cruz cada dia e segui-lo.',
        'Lembra que seguir a Cristo é decisão cotidiana e não apenas evento do passado.',
      ],
    ],
    guardrail:
      'Compromisso sério com Deus caminha com graça e alegria, nunca com culpa opressiva ou superioridade religiosa sobre outros.',
    scenarios: [
      [
        'A fé fica restrita ao culto de domingo, sem influenciar finanças, escolhas de entretenimento ou trabalho.',
        'Convidar conscientemente o senhorio de Cristo para uma área da semana que estava "separada".',
      ],
      [
        'Falta de envolvimento real com uma comunidade local de fé.',
        'Cultivar comunhão presencial, discipulado e cuidado mútuo na igreja local.',
      ],
    ],
    warningSigns: [
      'Tratar a fé como acessório opcional para momentos convenientes.',
      'Viver um cristianismo isolado, sem comunidade nem prestação de contas.',
    ] as [string, string],
    challengeTitle: 'Integrar fé e rotina de segunda a sexta',
    challengeInstruction:
      'Escolha uma área da sua rotina secular (trabalho, estudos ou finanças) e defina uma atitude prática para vivê-la explicitamente como culto a Deus esta semana.',
    challengeDuration: 'Esta semana',
    observableStep: 'Prática definida e aplicada durante a semana.',
    questions: [
      'Existe alguma área da minha vida onde ainda resisto ao senhorio de Cristo?',
      'Tenho cultivado compromisso real com minha igreja local e comunhão cristã?',
      'O que significa "tomar a cruz cada dia" na minha realidade atual?',
    ] as [string, string, string],
    consolidationPrompt: 'Registre seu compromisso prático para honrar a Cristo de segunda a domingo.',
    prayerFocus: 'Entrega a Deus toda a sua vida como culto vivo, pedindo renovação diária da mente.',
  },
  {
    id: 'fc-constancia-espiritual',
    categoryId: 'maturidade_espiritual' as const,
    title: 'Constância espiritual',
    shortSummary: 'Permanecer enraizado em Cristo através de ritmos simples de Palavra, oração e comunhão.',
    estimatedMin: 6,
    definition:
      'Constância espiritual é permanecer ligado a Cristo todos os dias por meio de meios ordinários da graça — Escritura, oração, comunhão e obediência — evitando extremos entre euforia e frieza.',
    whyItMatters:
      'Árvores frutíferas crescem perto das águas constantes, não de tempestades ocasionais. A constância sustenta a alma em todas as estações.',
    dailyApplication:
      'Manter um ritmo diário realista de leitura bíblica e oração, celebrar o culto comunitário e revisar semanalmente o coração.',
    anchorTextNote:
      'Texto bíblico base: Jesus usa a metáfora da videira e dos ramos em João 15 para ensinar que o fruto nasce da permanência contínua nele.',
    refs: [
      [
        'João 15:4-5',
        'Jesus ensina aos discípulos que o ramo não produz fruto por si mesmo se não permanecer na videira: "quem permanece em mim, e eu nele, esse dá muito fruto".',
        'Mostra que o segredo da vitalidade espiritual é permanência diária em Cristo, não esforço isolado.',
      ],
      [
        'Salmos 1:2-3',
        'O justo medita na Palavra de dia e de noite e é comparado à árvore plantada junto a ribeiros, que dá fruto no tempo certo e não murcha.',
        'Ilustra a estabilidade gerada pela meditação regular nas Escrituras.',
      ],
    ],
    guardrail:
      'Estações de aridez emocional acontecem na caminhada cristã; permanecer fiel na Palavra e na oração nesses períodos é sinal de maturidade, não de abandono por Deus.',
    scenarios: [
      [
        'Após um retiro ou culto marcante, o entusiasmo diminui na semana seguinte.',
        'Apoiar-se no ritmo diário simples de leitura e oração, não apenas em picos emocionais.',
      ],
      [
        'Rotina de viagens ou mudanças quebra seus horários usuais.',
        'Adaptar o momento devocional (ex.: ouvir um capítulo ou ler 10 versículos) mantendo o vínculo vivo.',
      ],
    ],
    warningSigns: [
      'Depender exclusivamente de grandes eventos para sentir motivação espiritual.',
      'Passar semanas sem abrir a Bíblia pessoalmente além do culto.',
    ] as [string, string],
    challengeTitle: 'Ritmo simples de 7 dias',
    challengeInstruction:
      'Configure hoje nas suas Tarefas Diárias do Tevok uma meta realista que você consiga cumprir pelos próximos 7 dias seguidos (ex.: 1 capítulo + 1 oração/estudo).',
    challengeDuration: '7 dias',
    observableStep: 'Meta diária sustentável configurada e primeiro dia concluído.',
    questions: [
      'Quais ritmos simples mais me ajudam a permanecer conectado a Cristo?',
      'O que costuma me fazer perder a constância espiritual?',
      'Como posso retomar hoje com leveza e sem culpa paralisante?',
    ] as [string, string, string],
    consolidationPrompt: 'Defina seu ritmo espiritual simples para os próximos sete dias.',
    prayerFocus: 'Peça a Jesus graça para permanecer nele diariamente e produzir fruto que permaneça.',
  },

  // ======================== 6. CONDUTA E SOCIEDADE (6) ========================
  {
    id: 'fc-etica',
    categoryId: 'conduta_sociedade' as const,
    title: 'Ética',
    shortSummary: 'Pautar escolhas públicas e privadas pela retidão bíblica acima da conveniência.',
    estimatedMin: 6,
    definition:
      'Ética cristã é decidir o que é certo diante de Deus e do próximo com base no caráter justo e amoroso revelado nas Escrituras, recusando o "jeitinho" e o relativismo conveniente.',
    whyItMatters:
      'A coerência ética dos cristãos na vida pública confirma a credibilidade do evangelho em uma sociedade marcada pela desconfiança.',
    dailyApplication:
      'Respeitar leis justas, cumprir contratos, recusar vantagens ilícitas e agir com retidão em negócios e estudos.',
    anchorTextNote:
      'Texto bíblico base: O profeta Miqueias resume o que o Senhor requer do seu povo: praticar a justiça, amar a misericórdia e andar humildemente com Deus.',
    refs: [
      [
        'Miqueias 6:8',
        'Diante de uma religiosidade cheia de rituais mas vazia de retidão social, Miqueias declara que Deus requer justiça, misericórdia e humildade diante dele.',
        'Integra fé genuína e conduta ética indissociavelmente.',
      ],
      [
        'Filipenses 4:8',
        'Paulo convoca a mente cristã a ocupar-se com tudo o que é verdadeiro, respeitável, justo, puro, amável e de boa fama.',
        'Oferece uma régua ética elevada para pensamentos, consumos e decisões.',
      ],
    ],
    guardrail:
      'Ética cristã nunca usa a fé como justificativa para desrespeitar a justiça civil ou prejudicar o próximo em nome de vantagens pessoais.',
    scenarios: [
      [
        'Alguém sugere omitir uma informação ou emitir documento irregular para pagar menos.',
        'Recusar com firmeza e educação, escolhendo o caminho transparente mesmo que custe mais.',
      ],
      [
        'Em estudos ou trabalho, surge facilidade para plagiar ou usar trabalho alheio sem crédito.',
        'Dar crédito honesto às fontes e entregar produção própria íntegra.',
      ],
    ],
    warningSigns: [
      'Justificar pequenas desonestidades dizendo "todo mundo faz isso".',
      'Separar padrões morais da igreja dos padrões usados em negócios e internet.',
    ] as [string, string],
    challengeTitle: 'Decisão ética sem atalhos',
    challengeInstruction:
      'Revise uma prática cotidiana (contratos, impostos, direitos autorais, uso de recursos da empresa ou estudos) e corrija qualquer "atalho" tolerado por costume.',
    challengeDuration: 'Esta semana',
    observableStep: 'Critério ético revisado e ajustado na prática.',
    questions: [
      'Existe algum "jeitinho" cultural que acabei normalizando em minha rotina?',
      'Minhas decisões profissionais e acadêmicas passariam pelo crivo de Filipenses 4:8?',
      'Como minha ética diária pode apontar pessoas para o caráter de Deus?',
    ] as [string, string, string],
    consolidationPrompt: 'Registre um padrão ético claro que você reafirma hoje diante de Deus.',
    prayerFocus: 'Peça a Deus coragem para andar em retidão e misericórdia em toda a sua conduta.',
  },
  {
    id: 'fc-justica',
    categoryId: 'conduta_sociedade' as const,
    title: 'Justiça',
    shortSummary: 'Agir com equidade, defender o vulnerável e rejeitar favoritismo ou opressão.',
    estimatedMin: 6,
    definition:
      'Justiça bíblica (mishpat) significa dar a cada pessoa o que lhe é devido em dignidade e direito, protegendo especialmente os vulneráveis e mantendo balanças honestas.',
    whyItMatters:
      'Deus ama a justiça e se importa profundamente com órfãos, viúvas, pobres e oprimidos; ignorar a justiça contradiz o coração das Escrituras.',
    dailyApplication:
      'Pagar valores justos sem atrasos indevidos, defender quem sofre injustiça em seu ambiente e recusar parcialidade.',
    anchorTextNote:
      'Texto bíblico base: Isaías 1 e Provérbios 31 chamam o povo de Deus a buscar a justiça prática e abrir a boca em favor dos que não têm voz.',
    refs: [
      [
        'Isaías 1:17',
        'Chamando Israel ao arrependimento verdadeiro, o profeta ordena: "Aprendei a fazer o bem; procurai o que é justo; ajudai o oprimido".',
        'Mostra que justiça se aprende e se pratica em ações concretas na comunidade.',
      ],
      [
        'Provérbios 31:8-9',
        'A instrução ao governante ordena abrir a boca em favor do mudo e defender com retidão os direitos do pobre e do necessitado.',
        'Convoca todo cristão com alguma influência a usá-la para proteger vulneráveis.',
      ],
    ],
    guardrail:
      'A justiça bíblica é sempre unida à verdade, à misericórdia e ao amor — nunca à vingança pessoal, ódio ou partidarismo cego.',
    scenarios: [
      [
        'Um prestador de serviço ou funcionário entrega o trabalho corretamente e aguarda pagamento.',
        'Pagar no prazo combinado e com valor justo, honrando o suor do trabalhador.',
      ],
      [
        'Um colega mais frágil é culpado injustamente por um erro coletivo.',
        'Posicionar-se com clareza e fatos para defender a verdade.',
      ],
    ],
    warningSigns: [
      'Omitir-se diante de injustiças visíveis por conveniência pessoal.',
      'Usar dois pesos e duas medidas ao avaliar erros de amigos versus desconhecidos.',
    ] as [string, string],
    challengeTitle: 'Equidade em uma relação concreta',
    challengeInstruction:
      'Observe hoje suas relações de trabalho, compras ou convivência e pratique um ato objetivo de justiça, equidade ou defesa respeitosa de alguém vulnerável.',
    challengeDuration: 'Esta semana',
    observableStep: 'Ação concreta de justiça e imparcialidade realizada.',
    questions: [
      'Tenho usado os mesmos pesos e medidas ao julgar minhas ações e as dos outros?',
      'Onde posso usar minha voz ou influência para defender o que é justo?',
      'Como unir amor à justiça e espírito de misericórdia no meu dia a dia?',
    ] as [string, string, string],
    consolidationPrompt: 'Anote uma situação em que você escolherá agir com justiça imparcial.',
    prayerFocus: 'Peça ao Senhor um coração sensível à justiça e corajoso para defender o que é reto.',
  },
  {
    id: 'fc-generosidade',
    categoryId: 'conduta_sociedade' as const,
    title: 'Generosidade',
    shortSummary: 'Partilhar tempo, recursos e acolhimento com alegria, vencendo o egoísmo.',
    estimatedMin: 5,
    definition:
      'Generosidade cristã é a prática alegre e voluntária de compartilhar bens, tempo, conhecimento e hospitalidade como resposta à generosidade abundante de Deus em Cristo.',
    whyItMatters:
      'A generosidade quebra o poder do materialismo sobre o coração e supre necessidades reais na igreja e na sociedade.',
    dailyApplication:
      'Planejar regularmente ofertas e apoio a necessitados, compartilhar conhecimento sem mesquinhez e praticar hospitalidade.',
    anchorTextNote:
      'Texto bíblico base: Paulo incentiva os coríntios à oferta voluntária para os irmãos necessitados da Judeia, lembrando que Deus ama quem dá com alegria.',
    refs: [
      [
        '2 Coríntios 9:7-8',
        'Paulo rejeita pressão ou tristeza na contribuição, afirmando que cada um contribua segundo propôs no coração, com alegria, confiando na suficiência de Deus.',
        'Ensina que generosidade saudável é planejada, livre e alegre — nunca manipulada.',
      ],
      [
        'Provérbios 11:24-25',
        'O texto sapiencial observa que a alma generosa prospera e quem refresca outros também será refrescado.',
        'Destaca a fecundidade relacional e espiritual de uma vida de mãos abertas.',
      ],
    ],
    guardrail:
      'Generosidade bíblica nunca é moeda de troca para exigir prosperidade financeira automática de Deus; ela nasce da graça e do amor ao próximo.',
    scenarios: [
      [
        'Você toma conhecimento de uma família da comunidade passando por aperto real.',
        'Ajudar discretamente com alimentos, recursos ou indicação de trabalho, preservando a dignidade da família.',
      ],
      [
        'Um colega iniciante pede ajuda para aprender algo que você domina.',
        'Compartilhar conhecimento generosamente em vez de reter informação por insegurança.',
      ],
    ],
    warningSigns: [
      'Adiar a generosidade esperando "sobrar muito" no futuro.',
      'Ajudar apenas para divulgar a própria imagem.',
    ] as [string, string],
    challengeTitle: 'Partilha planejada e discreta',
    challengeInstruction:
      'Separe hoje uma contribuição concreta — financeira, de tempo, livro, alimento ou mentoria — para abençoar alguém necessitado sem divulgação pessoal.',
    challengeDuration: 'Esta semana',
    observableStep: 'Ato discreto de generosidade planejado e executado.',
    questions: [
      'Minha relação com dinheiro e tempo revela confiança em Deus ou apego ansioso?',
      'A generosidade faz parte do meu orçamento planejado ou só de sobras ocasionais?',
      'Como posso abençoar alguém discretamente esta semana?',
    ] as [string, string, string],
    consolidationPrompt: 'Defina um gesto concreto de generosidade que você praticará nos próximos dias.',
    prayerFocus: 'Agradeça a Deus por sua provisão e peça um coração livre da avareza e pronto para partilhar.',
  },
  {
    id: 'fc-honestidade-profissional',
    categoryId: 'conduta_sociedade' as const,
    title: 'Honestidade profissional',
    shortSummary: 'Exercer a vocação e o trabalho com transparência, zelo e integridade diante de Deus.',
    estimatedMin: 6,
    definition:
      'Honestidade profissional é cumprir horário, qualidade, contratos e compromissos no trabalho com transparência real, servindo clientes, colegas e empregadores sem fraude nem dissimulação.',
    whyItMatters:
      'Passamos grande parte da vida no ambiente de trabalho; nossa ética profissional é um dos principais púlpitos silenciosos do evangelho.',
    dailyApplication:
      'Entregar o que foi prometido, proteger dados e recursos confiados, cobrar preço justo e recusar promessas enganosas.',
    anchorTextNote:
      'Texto bíblico base: Paulo ensina trabalhadores cristãos a servirem com sinceridade de coração, não apenas quando observados, sabendo que servem ao Senhor Cristo.',
    refs: [
      [
        'Colossenses 3:22-24',
        'Paulo corrige o trabalho "só para ser visto" e orienta dedicação sincera de coração, lembrando que a verdadeira recompensa vem do Senhor.',
        'Fundamenta a excelência e a transparência profissional mesmo sem supervisão.',
      ],
      [
        'Provérbios 11:1',
        'A balança enganosa é abominação ao Senhor, mas o peso justo é o seu prazer.',
        'Condena diretamente fraudes comerciais, medidas adulteradas e promessas falsas.',
      ],
    ],
    guardrail:
      'Excelência profissional cristã não exige aceitar exploração abusiva nem sacrificar família; une diligência íntegra a limites saudáveis e comunicação clara.',
    scenarios: [
      [
        'Você trabalha remotamente e ninguém monitora suas horas exatas.',
        'Cumprir sua jornada e entregas com a mesma integridade que teria sob supervisão direta.',
      ],
      [
        'Um cliente não entende detalhes técnicos e seria fácil cobrar a mais ou esconder uma limitação.',
        'Explicar com clareza opções reais, limites e preço justo.',
      ],
    ],
    warningSigns: [
      'Fazer corpo mole quando a liderança está ausente.',
      'Usar recursos ou tempo da empresa para interesses particulares sem autorização.',
    ] as [string, string],
    challengeTitle: 'Zelo íntegro nas entregas da semana',
    challengeInstruction:
      'Escolha uma entrega ou tarefa profissional desta semana e execute-a com transparência total, pontualidade e clareza na comunicação com todos os envolvidos.',
    challengeDuration: 'Esta semana',
    observableStep: 'Entrega realizada com transparência e pontualidade.',
    questions: [
      'Quem trabalha comigo reconhece confiabilidade e transparência em minha conduta?',
      'Existe alguma prática no meu trabalho que precisa ser ajustada para refletir integridade?',
      'Como posso honrar a Cristo hoje através da minha profissão ou estudos?',
    ] as [string, string, string],
    consolidationPrompt: 'Escreva um compromisso de integridade profissional para aplicar esta semana.',
    prayerFocus: 'Consagre seu trabalho ao Senhor e peça sabedoria para exercê-lo com zelo e retidão.',
  },
  {
    id: 'fc-responsabilidade-social',
    categoryId: 'conduta_sociedade' as const,
    title: 'Responsabilidade social',
    shortSummary: 'Buscar o bem comum da cidade, cuidar dos vulneráveis e zelar pela criação.',
    estimatedMin: 6,
    definition:
      'Responsabilidade social cristã é compreender que amar o próximo inclui trabalhar pelo bem da cidade, apoiar os necessitados, agir como cidadão íntegro e cuidar responsavelmente do ambiente comum.',
    whyItMatters:
      'O evangelho transforma pessoas que transformam ambientes; indiferença ao sofrimento coletivo empobrece o testemunho da igreja.',
    dailyApplication:
      'Apoiar projetos sociais idôneos, respeitar espaços públicos, votar e participar civicamente com consciência bíblica e cuidar do bairro.',
    anchorTextNote:
      'Texto bíblico base: Jeremias orienta os exilados na Babilônia a buscarem a paz e o bem da cidade onde Deus os colocou, orando por ela.',
    refs: [
      [
        'Jeremias 29:7',
        'Mesmo vivendo em uma cidade pagã, o povo de Deus recebe ordem clara: "Procurai a paz da cidade para onde vos desterrei e orai por ela ao Senhor".',
        'Demonstra que o cristão não foge da sociedade nem se conforma ao mal, mas busca ativamente o bem comum.',
      ],
      [
        'Tiago 1:27',
        'Tiago descreve a religião pura diante de Deus incluindo visitar órfãos e viúvas em suas tribulações e guardar-se incontaminado do mundo.',
        'Une santidade pessoal e compaixão social prática como duas faces da mesma fé.',
      ],
    ],
    guardrail:
      'Ação social cristã caminha junto com a proclamação do evangelho — não substitui a salvação em Cristo, mas torna tangível o amor do Reino.',
    scenarios: [
      [
        'O bairro ou comunidade enfrenta necessidade concreta (doação de sangue, alimentos, reforço escolar, mutirão).',
        'Participar ativamente ou apoiar iniciativas sérias que aliviam dores reais.',
      ],
      [
        'Tentações cotidianas de desrespeitar regras coletivas (trânsito, lixo, fila).',
        'Dar exemplo de cidadania responsável pensando no bem de todos.',
      ],
    ],
    warningSigns: [
      'Apenas criticar os problemas da cidade sem nunca orar nem contribuir positivamente.',
      'Achar que o cuidado com o próximo termina nas portas do templo.',
    ] as [string, string],
    challengeTitle: 'Orar e agir pelo bem da sua cidade',
    challengeInstruction:
      'Ore hoje pelas autoridades e famílias da sua cidade e identifique uma iniciativa comunitária ou solidária confiável que você pode apoiar neste mês.',
    challengeDuration: 'Hoje + Este mês',
    observableStep: 'Oração feita e ação solidária escolhida.',
    questions: [
      'Tenho orado pelo bem da minha cidade e contribuído de forma prática para o bem comum?',
      'Como minhas atitudes diárias no trânsito, na rua e no bairro refletem amor ao próximo?',
      'Qual necessidade social próxima a mim posso apoiar com consistência?',
    ] as [string, string, string],
    consolidationPrompt: 'Registre uma atitude cidadã ou solidária que você colocará em prática este mês.',
    prayerFocus: 'Ore pela paz e justiça da sua cidade e peça sabedoria para ser instrumento do bem.',
  },
  {
    id: 'fc-testemunho-cristao',
    categoryId: 'conduta_sociedade' as const,
    title: 'Testemunho cristão',
    shortSummary: 'Anunciar a esperança em Cristo com palavras sábias confirmadas por vida coerente.',
    estimatedMin: 6,
    definition:
      'Testemunho cristão é viver e falar de tal modo que nossa conduta desperte perguntas sobre a esperança que há em nós, estando prontos para responder com mansidão, respeito e clareza bíblica.',
    whyItMatters:
      'Falar de Cristo sem coerência afasta pessoas; viver bem sem nunca explicar a razão da esperança deixa o evangelho implícito demais. Vida e palavra caminham juntas.',
    dailyApplication:
      'Viver com integridade visível, aproveitar conversas naturais para partilhar a fé sem agressividade e orar pela salvação de pessoas próximas.',
    anchorTextNote:
      'Texto bíblico base: Pedro ensina a santificar a Cristo como Senhor no coração e responder sobre nossa esperança com mansidão, temor e boa consciência.',
    refs: [
      [
        '1 Pedro 3:15-16',
        'Escrevendo a cristãos observados de perto por vizinhos incrédulos, Pedro instrui a estarem sempre preparados para responder sobre a esperança em Cristo — sempre "com mansidão e temor".',
        'Une clareza da mensagem, postura respeitosa e consciência limpa.',
      ],
      [
        'Atos 1:8',
        'Jesus promete o poder do Espírito Santo para que os discípulos sejam suas testemunhas começando perto de casa e alcançando os confins da terra.',
        'Mostra que testemunhar depende do poder do Espírito Santo e começa onde já vivemos.',
      ],
    ],
    guardrail:
      'Testemunhar não é vencer debates agressivos nem constranger ninguém; é apresentar Cristo com fidelidade, amor e respeito à liberdade de quem ouve.',
    scenarios: [
      [
        'Um colega pergunta como você consegue manter calma e esperança diante de uma crise difícil.',
        'Compartilhar com simplicidade e autenticidade como a fé em Jesus sustenta sua vida, sem discurso decorado.',
      ],
      [
        'Você comete uma falha visível diante de pessoas que sabem que você é cristão.',
        'Pedir perdão com humildade verdadeira — frequentemente isso testemunha o evangelho mais do que fingir perfeição.',
      ],
    ],
    warningSigns: [
      'Usar a fé como argumento para atacar pessoas nas redes sociais.',
      'Esconder completamente sua fé por vergonha em conversas legítimas.',
    ] as [string, string],
    challengeTitle: 'Orar e abençoar três pessoas próximas',
    challengeInstruction:
      'Anote no seu diário privado 3 pessoas próximas que ainda não conhecem Cristo profundamente, ore por elas durante a semana e busque uma oportunidade natural de servi-las.',
    challengeDuration: 'Esta semana',
    observableStep: 'Intercessão iniciada e gesto concreto de cuidado praticado.',
    questions: [
      'Minha rotina diária desperta curiosidade saudável sobre a esperança em Cristo?',
      'Sei explicar o evangelho de maneira simples, respeitosa e bíblica em poucos minutos?',
      'Por quais pessoas próximas Deus tem me chamado a orar e servir com paciência?',
    ] as [string, string, string],
    consolidationPrompt: 'Escreva em duas frases como você explicaria hoje a esperança que tem em Jesus.',
    prayerFocus: 'Peça ao Espírito Santo ousadia mansa, coerência de vida e portas abertas para testemunhar.',
  },
];

export const FORMATION_TOPICS_PART_B: FormationTopic[] = SEEDS_PART_B.map(buildFormationTopic);
