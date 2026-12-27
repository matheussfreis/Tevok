export interface OfficialVersionParts {
  major: number;
  minor: number;
  patch: number;
}

export interface VersionReleaseMeta {
  version: string;
  date: string;
  summary: string;
}

export type ChangelogCategory =
  | 'Added'
  | 'Changed'
  | 'Fixed'
  | 'Improved'
  | 'Security'
  | 'Removed'
  | 'Technical';

export interface StructuredChangelogEntry {
  version: string;
  date: string;
  category: ChangelogCategory;
  module: string;
  description: string;
  impact: 'Baixo' | 'Médio' | 'Alto';
}

/**
 * Fonte central oficial de versionamento do Tevok.
 * Padrão obrigatório: MAJOR.MINOR.PATCH, onde cada posição assume valores de 0 a 9.
 * Incremento único por ciclo de atualização concluído.
 */
export const PREVIOUS_APP_VERSION = '0.4.1';
export const APP_VERSION = '0.4.2';
export const APP_RELEASE_DATE = '27/12/2026';
export const APP_VERSION_COMPATIBILITY =
  'Compatível retroativamente com perfis existentes (schemaVersion atual), migração automática de IDs legados do NT preservando 100% do progresso/XP, fila criptografada v1 e documentos /users/{uid}.';

/**
 * Versão interna de esquema de cache do PWA (Workbox/Cache Storage).
 * Mantida separada de APP_VERSION para nunca confundir a versão oficial do aplicativo
 * com a versão interna do armazenamento de cache.
 */
export const PWA_CACHE_SCHEMA_VERSION = 'v8';

/**
 * Histórico estruturado recente (categorias padronizadas) para consulta no Painel Admin.
 */
export const STRUCTURED_CHANGELOG_ENTRIES: readonly StructuredChangelogEntry[] = [
  {
    version: '0.4.2',
    date: '27/12/2026',
    category: 'Changed',
    module: 'Currículo NT / Migração de Progresso',
    description:
      'Auditoria pedagógica real dos 27 livros do NT eliminando a distribuição artificial fixa de 8 lições: 170 estudos orgânicos (3–10 por livro; livros de 1 capítulo como Filemom, 2 João, 3 João e Judas consolidados em 3 sessões densas; livros extensos como Mateus, Lucas, João, Atos, Romanos, 1 Coríntios e Apocalipse expandidos para 10 estudos) com mapa automático de migração (ntLessonMigration.ts) preservando 100% do progresso e XP. Conjunto AT+NT agora soma 468 aulas (298 AT + 170 NT), 468/468 referências válidas, 0 duplicatas e 66/66 livros dentro da faixa recomendada.',
    impact: 'Alto',
  },
  {
    version: '0.4.2',
    date: '27/12/2026',
    category: 'Added',
    module: 'Estudos Rápidos (AT/NT) & Conquistas',
    description:
      'Implementados 100 Estudos Rápidos inéditos (50 do AT + 50 do NT, 1 estudo por vez em QuickStudiesModal.tsx) com +10 XP verificado por conclusão, persistência por ID único e 10 novas conquistas independentes por testamento (1, 5, 20, 30 e 50 estudos rápidos em AT e NT), elevando o catálogo para 310 conquistas (limite Firestore 400).',
    impact: 'Alto',
  },
  {
    version: '0.4.2',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Escolas AT/NT & Página Inicial',
    description:
      'Remoção completa do card "Mais ferramentas" na Home; alinhamento estrutural idêntico entre Escola AT e Escola NT com recomendação adaptativa em destaque (schoolRecommendations.ts), barra unificada de 3 ações ("Escolher outro livro", "Informações sobre {Livro}" e "Estudos rápidos (X/50)"), remoção da lista duplicada de missões no NT e conclusão clara em ambos os players com 3 ações ("Revisar estudo", "Concluir estudo e voltar", "Próximo estudo").',
    impact: 'Alto',
  },
  {
    version: '0.4.2',
    date: '27/12/2026',
    category: 'Fixed',
    module: 'Registro de Conclusão & Central Admin',
    description:
      'Correção do reset de etapa ao concluir estudos no AT e garantia de registro consistente de conclusão no NT (com revisão espaçada mantida para "Não sei"/erro); atualização da Auditoria de Conteúdo & Integridade na Central Administrativa exibindo ao vivo AT, NT, 100 Estudos Rápidos, 10 conquistas, equilíbrio pedagógico, migração e limites reais.',
    impact: 'Alto',
  },
  {
    version: '0.4.1',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Escola Bíblica AT / NT',
    description:
      'Padronização da experiência de aprendizado ("profundidade do AT com a experiência de uso do NT"): player progressivo em tela cheia compartilhado (LessonPlayerShell.tsx), retomada de etapa isolada por conta/perfil (lessonResume.ts), gavetas de aprofundamento recolhidas por padrão e pontes mútuas AT/NT preservando todos os IDs e XP.',
    impact: 'Alto',
  },
  {
    version: '0.4.1',
    date: '27/12/2026',
    category: 'Added',
    module: 'Currículo AT (6 livros)',
    description:
      'Conclusão dos 6 livros do AT abaixo da faixa recomendada (+13 estudos autênticos: Números 8→10, 1 Crônicas 6→8, 2 Crônicas 8→10, Jó 8→10, Eclesiastes 5→6, Jeremias 10→14), elevando o total para 514 aulas (298 AT + 216 NT) com 514/514 referências válidas e 0 duplicatas. Permanecem sinalizados os 4 livros curtos do NT (Filemom, 2 João, 3 João e Judas) para preservar IDs e progresso.',
    impact: 'Alto',
  },
  {
    version: '0.4.1',
    date: '27/12/2026',
    category: 'Changed',
    module: 'Livros Bíblicos / Mundo Bíblico',
    description:
      'Refoco de Livros Bíblicos como catálogo panorâmico dos 66 livros (removida duplicação de estudos do AT e modal interno, adicionadas pontes para Escola AT/NT) e remoção da aba duplicada "pessoas" em Mundo Bíblico com ponte direta para o módulo Personagens.',
    impact: 'Médio',
  },
  {
    version: '0.4.0',
    date: '27/12/2026',
    category: 'Added',
    module: 'Central de Quizzes',
    description:
      'Expansão do banco consolidado para 3.155 questões (+18 curadas em Hermenêutica, Exegese, História da Igreja, Arqueologia, Cultura bíblica, Hebraico, Grego, Teologia bíblica/sistemática e Formação Ministerial), 20 modalidades reais, 22 áreas temáticas, 32 Verdadeiro/Mito e 42 Flashcards preservando "Não sei".',
    impact: 'Alto',
  },
  {
    version: '0.4.0',
    date: '27/12/2026',
    category: 'Added',
    module: 'Laboratório Bíblico / Perspectivas / Mundo Bíblico',
    description:
      'Laboratório ampliado de 30 para 42 estudos únicos sem sobreposição de chapterId; Perspectivas ampliadas de 30 para 42 temas (12 em 13 partes com verificação de compreensão inline); Mundo Bíblico com nova aba Arqueol. diferenciando Evidência, Interpretação e Hipótese aberta mais comparações culturais.',
    impact: 'Alto',
  },
  {
    version: '0.4.0',
    date: '27/12/2026',
    category: 'Added',
    module: 'Trilhas / Rede Contextual / Formação Ministerial',
    description:
      '10 trilhas estruturadas avaliadas ao vivo na Trilha Adaptativa, Rede de Conhecimento Contextual clicável em Personagens e Termos, exercícios ministeriais recolhíveis (Pregação, Oratória, Idiomas e Dons não diagnósticos), +28 conquistas (300/400) e aba "Expansão v0.4.0" na Central Administrativa.',
    impact: 'Alto',
  },
  {
    version: '0.4.0',
    date: '27/12/2026',
    category: 'Changed',
    module: 'XP / Versionamento',
    description:
      'XP_RULE_VERSION elevado para 0.4.0 e versão oficial atualizada para 0.4.0 mantendo todo XP histórico, IDs de lição e regras Firestore intactos.',
    impact: 'Médio',
  },
  {
    version: '0.3.0',
    date: '27/12/2026',
    category: 'Changed',
    module: 'Escola Bíblica AT / NT',
    description:
      'Separação definitiva da Escola Bíblica em dois módulos independentes: Escola Bíblica — Antigo Testamento (escola_at, 39 livros, 285 estudos) e Escola Bíblica — Novo Testamento (escola_nt, 27 livros, 216 lições), mantendo alias de compatibilidade escola e pontes canônicas entre AT e NT.',
    impact: 'Alto',
  },
  {
    version: '0.3.0',
    date: '27/12/2026',
    category: 'Added',
    module: 'Auditoria Curricular / Pedagogia',
    description:
      'Matriz curricular individual dos 66 livros (21 campos, teto honesto de 96% pré-revisão humana), validador pedagógico central (501/501 referências válidas, 0 duplicatas de ID/título), padrão pedagógico TEVOK em 6 etapas e nova aba "Pedagogia (66 livros)" na Central Administrativa.',
    impact: 'Alto',
  },
  {
    version: '0.3.0',
    date: '27/12/2026',
    category: 'Added',
    module: 'Progressão / XP / Linha do Tempo',
    description:
      '8 etapas verificáveis de formação (ETAPA 1–8) coexistindo com os 8 Ranks (8 → 1), matriz central de recompensas XP (xpRewardMatrix.ts, ruleVersion 0.3.0) sem apagar histórico anterior, e linha do tempo unificada limitada (<= 120 eventos) derivada do estado do perfil.',
    impact: 'Alto',
  },
  {
    version: '0.3.0',
    date: '27/12/2026',
    category: 'Fixed',
    module: 'Parser Bíblico / Currículo NT',
    description:
      'Suporte a intervalos entre capítulos (ex.: Gênesis 1:26–2:25) e livros de capítulo único (ex.: Obadias 10–14) no scriptureParser.ts elevando referências válidas para 501/501; renomeação do título duplicado em nt-col-8 preservando o ID original e progresso.',
    impact: 'Alto',
  },
  {
    version: '0.3.0',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Motor Adaptativo / Utilitários',
    description:
      'Atualização das contagens reais em adaptiveEngine.ts, avaliação de domínio em 6 dimensões pedagógicas, recomendações adaptativas (reforço, equilíbrio AT/NT e revisão por esquecimento) e criação de utilitários compartilhados (textSearch, ModalShell, FilterStrip, TimeWindowSelector, useStudyRewards).',
    impact: 'Médio',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    category: 'Fixed',
    module: 'Autenticação / Administração',
    description:
      'Reconhecimento real de /users/{uid}.isAdmin === true na verificação administrativa (adminAccess.ts) e no helper isAdmin() de firestore.rules, preservando bloqueio de alteração pelo cliente.',
    impact: 'Alto',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    category: 'Added',
    module: 'Central Administrativa',
    description:
      'Painel administrativo completo com 8 áreas: Visão geral, Dossiê técnico expansível + PDF completo, Logs e diagnóstico reais, Gerenciamento de módulos, Controle de traduções, Configurações globais, Histórico administrativo (/admin_logs) e Diagnóstico de usuários (/users sem PII).',
    impact: 'Alto',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    category: 'Added',
    module: 'Documentação / Dossiê Técnico',
    description:
      'Criação do DOSSIE_TECNICO_TEVOK.md na raiz e expansão do dossiê dinâmico no app/PDF cobrindo todos os módulos reais, mapeamento de duplicações e oportunidades de reorganização.',
    impact: 'Médio',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    category: 'Added',
    module: 'Traduções Bíblicas / Config Global',
    description:
      'Controle centralizado em /public_meta/app_config permitindo bloquear/liberar novos downloads de traduções bíblicas (bibleLibrary.ts), modo de manutenção, aviso global e módulos compatíveis sem apagar cache já salvo.',
    impact: 'Alto',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    category: 'Changed',
    module: 'Configurações / Menu Principal',
    description:
      'Remoção do atalho "Painel Admin" do menu lateral principal (Layout.tsx) e posicionamento discreto da seção "Administração do Tevok" ao final de Configurações, visível apenas para administradores verificados.',
    impact: 'Médio',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    category: 'Added',
    module: 'Conhecimento Bíblico (Etapa 1 & 2)',
    description:
      'Consolidação dos 285 estudos dos 39 livros do AT, 120 personagens, 161 termos teológicos, Atlas Bíblico (118 locais / 28 rotas), 30 Perspectivas comparativas, 30 estudos únicos do Laboratório (4 ferramentas) e 272 conquistas (limite Firestore elevado para 400).',
    impact: 'Alto',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    category: 'Fixed',
    module: 'Laboratório / Persistência de Conquistas',
    description:
      'Remoção de 2 IDs duplicados (lab-gen-12-1, lab-psa-23-1) e 1 passagem redundante (Isaías 53) em bibleLabExtra.ts, além da elevação do limite de unlockedAchievementIds de 200 para 400 em firestore.rules, tevokRepository.ts e storage.ts.',
    impact: 'Alto',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    category: 'Security',
    module: 'Firestore Rules / Logs',
    description:
      'Validação estrita para /public_meta/app_config, logs administrativos append-only (/admin_logs sem update/delete via cliente) e listagem administrativa limitada (/users com limit <= 50, sem PII/e-mail).',
    impact: 'Alto',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    category: 'Technical',
    module: 'Diagnóstico / Logs em Sessão',
    description:
      'Novo logger leve em memória (runtimeLogger.ts) com saneamento de tokens, chaves e e-mails, distinguindo logs da sessão atual de eventos persistidos no Firestore.',
    impact: 'Médio',
  },
];

/**
 * Histórico resumido das versões oficiais concluídas (mais recente primeiro).
 */
export const OFFICIAL_RELEASE_HISTORY: readonly VersionReleaseMeta[] = [
  {
    version: '0.4.2',
    date: '27/12/2026',
    summary:
      'Correções pontuais, alinhamento AT/NT, reequilíbrio real do currículo NT e Estudos Rápidos: remoção completa do card "Mais ferramentas" na Página Inicial; reestruturação pedagógica dos 27 livros do NT (216 fixas → 170 orgânicas de 3 a 10 por livro, consolidando Filemom/2Jo/3Jo/Judas em 3 sessões e expandindo livros maiores para 10) com migração segura de IDs legados preservando 100% do progresso e XP (66/66 livros na faixa recomendada, 468/468 referências válidas, 0 duplicatas); alinhamento completo de entrada entre Escola AT e Escola NT com recomendação adaptativa, botão direto "Informações sobre {Livro}" e novo módulo discreto de 100 Estudos Rápidos (50 AT + 50 NT, +10 XP verificado cada) + 10 novas conquistas independentes por testamento (310/400); fluxo de finalização claro em ambos os players ("Revisar estudo", "Concluir estudo e voltar" e "Próximo estudo"); e Auditoria de Conteúdo & Integridade ampliada ao vivo na Central Administrativa.',
  },
  {
    version: '0.4.1',
    date: '27/12/2026',
    summary:
      'Padronização da experiência de aprendizado e identidade dos módulos: unificação das Escolas AT e NT com player progressivo em tela cheia compartilhado (LessonPlayerShell), retomada de etapa isolada por (uid, profileSlot), gavetas de aprofundamento recolhidas por padrão (AT e NT enriquecido), refoco panorâmico de Livros Bíblicos (sem catálogo AT duplicado), remoção da aba duplicada "pessoas" em Mundo Bíblico com ponte para Personagens, e +13 estudos nos 6 livros do AT antes abaixo da faixa recomendada (514 aulas: 298 AT + 216 NT, 514/514 refs válidas, 0 duplicatas; 4 livros curtos do NT mantidos sinalizados por proteção de progresso). XP_RULE_VERSION mantido em 0.4.0.',
  },
  {
    version: '0.4.0',
    date: '27/12/2026',
    summary:
      'Expansão educacional e consolidação geral (ALPHA): Central de Quizzes ampliada para 3.155 questões, 20 modalidades reais, 22 áreas temáticas, 32 Verdadeiro/Mito e 42 Flashcards mantendo "Não sei"; Laboratório Bíblico ampliado de 30 para 42 estudos únicos; Perspectivas Teológicas de 30 para 42 temas (12 em 13 partes com quiz de compreensão inline); Mundo Bíblico com nova aba Arqueol. separando Evidência, Interpretação e Hipótese aberta; exercícios progressivos de Formação Ministerial (Dons não diagnósticos); 10 trilhas estruturadas na Trilha Adaptativa; Rede de Conhecimento Contextual clicável; 300 conquistas (limite Firestore 400); XP_RULE_VERSION 0.4.0; e aba "Expansão v0.4.0" na Central Administrativa.',
  },
  {
    version: '0.3.0',
    date: '27/12/2026',
    summary:
      'Reestruturação pedagógica, curricular e arquitetural (ALPHA): separação definitiva entre Escola Bíblica AT (escola_at, 39 livros, 285 estudos) e Escola Bíblica NT (escola_nt, 27 livros, 216 lições); matriz curricular auditada para todos os 66 livros com honestidade editorial; validador central atingindo 501/501 referências válidas e 0 duplicatas; padrão pedagógico TEVOK em 6 etapas; 8 etapas verificáveis de formação coexistindo com os 8 Ranks; matriz central de XP (0.3.0) preservando todo o histórico; linha do tempo unificada limitada; avaliação de domínio em 6 dimensões e recomendações adaptativas; aba "Pedagogia (66 livros)" na Central Administrativa; e correção das divergências documentais da v0.2.1.',
  },
  {
    version: '0.2.1',
    date: '27/12/2026',
    summary:
      'Central Administrativa completa, correção prioritária do reconhecimento de /users/{uid}.isAdmin === true, controle centralizado de traduções/manutenção/módulos (/public_meta/app_config), logger real de sessão, histórico administrativo (/admin_logs), diagnóstico de usuários sem PII, Dossiê Técnico completo (Markdown + PDF) com mapeamento de duplicações e consolidação das expansões bíblicas (285 estudos AT, 120 personagens, 161 termos, Atlas 118/28, 30 Perspectivas, 30 estudos únicos no Laboratório e 272 conquistas com limite 400).',
  },
  {
    version: '0.2.0',
    date: '26/12/2026',
    summary:
      'Alpha Landing humanizada, controle de acesso administrativo real (RBAC), separação de dados públicos/internos e ritmo refinado da tela de inicialização: página inicial pré-login reformulada com tom acolhedor e sem especificações técnicas; verificação administrativa real fail-closed (Custom Claim admin === true ou /admins/{uid} com isAdmin === true) com bloqueio de auto-promoção no campo /users/{uid}.isAdmin, coleções administrativas isoladas (/admin_data, /admin_reports, /admin_logs) e metadados públicos separados (/public_meta); extração completa do Dossiê Técnico, diagnóstico PWA/Cache/Service Worker e arquitetura interna para a nova Área Administrativa restrita (AdminPanelModule); preservação exata das 4 etapas reais do StartupSplash com duração visual mínima de 2s por etapa e confirmação final "Tudo pronto!" por 3s (11s no fluxo normal).',
  },
  {
    version: '0.1.9',
    date: '26/12/2026',
    summary:
      'Otimização estrutural de inicialização, Firebase, identidade visual e navegação inteligente: tela de carregamento progressiva real (internet com latência, serviços na nuvem, autenticação e contexto inicial) com modo limitado local opcional em falhas de cold start; classificação de sincronização em 3 níveis (immediate/batched/background), coalescência criptografada na fila IndexedDB, sonda leve de revisão em 1 documento (probeProfileRevision) e eliminação de escritas redundantes de activeProfileSlot e bootstrap; novo ícone geométrico definitivo Tevok (Keystone "T" com abertura em losango) regenerado em SVG e todos os PNGs PWA/Apple; navegação inteligente com dock flutuante compacto (SuspendedActivityDock) preservando Quiz, Bíblia, Escola e Atlas entre módulos e refreshes por (uid, profileSlot).',
  },
  {
    version: '0.1.8',
    date: '26/12/2026',
    summary:
      'Refinamento de interface, textos, cabeçalhos e experiência guiada: remoção de truncamento inadequado em toda a criação de perfil e títulos de favoritos; novo expansor individual de descrição das traduções bíblicas (TranslationDescriptionExpander) preservando integralmente o texto original; cabeçalho mínimo de sincronização exibindo apenas o ícone interativo (sem o rótulo "Nuvem") com diálogo contextual do estado real da conexão; remoção do popover "?" na Bíblia substituído por dois modais guiados independentes e persistidos por perfil (Evangelhos e organização da página padrão/favoritos) reabríveis por ajuda discreta; cabeçalho do Atlas Bíblico compactado em linha única com 5 ícones acessíveis (Enquadramento/Filtros, Rotas, Camadas, Pesquisar e Legenda/Progresso) mantendo apenas um painel aberto por vez.',
  },
  {
    version: '0.1.7',
    date: '26/12/2026',
    summary:
      'Auditoria e reestruturação de UX/UI, quizzes, navegação e Atlas Bíblico: persistência segura de sessão, perfil ativo e quiz em andamento entre atualizações da página (isolada por conta/slot e sem contornar autenticação); novo seletor de perfis limpo com ações secundárias em menus e assistente de criação em 4 etapas (ProfileCreationWizard); Central de Desafios reorganizada em fluxo guiado progressivo (Modalidade → Configurar → Resumo → Jogar → Resultado) com estatísticas recolhidas por padrão; tema escuro adotado como padrão global sem flash branco na inicialização (inclusive no Onboarding); validação contextual no parser bíblico eliminando falsos positivos como "Os 8 ranks" preservando referências reais; auditoria pedagógica automática sobre todo o banco de quizzes corrigindo vazamento de distratores (ex.: Selêucia / Antioquia da Síria) e perguntas autoevidentes; continuidade geométrica dos rios no Atlas Bíblico (delta do Nilo ancorado no vértice compartilhado, confluência Eufrates/Tigre e leito do Jordão sob os lagos) com zoom suave até 4x.',
  },
  {
    version: '0.1.6',
    date: '26/12/2026',
    summary:
      'Padronização definitiva da marca para Tevok e identidade estritamente online (sem promessas de modo aplicativo offline); fluxo obrigatório pré-login com consentimento de cookies (Essenciais, Analíticos e Marketing, sem scripts não essenciais antes da autorização e classificação fiel dos serviços Google/Firebase), confirmação explícita dos Termos de Uso e nova landing page compacta Navy & Gold sem scroll no mobile; monitoramento centralizado de conectividade real com tela dedicada "Não foi possível conectar" e reconexão progressiva; fila local criptografada em IndexedDB (Web Crypto AES-GCM 256 bits) e motor inteligente de sincronização em 3 vias com Firebase, isolamento entre perfis, proteção no logout e indicador discreto de estado.',
  },
  {
    version: '0.1.5',
    date: '26/12/2026',
    summary:
      'Rebranding integral para Tevok (Te · Vo · K, Navy & Gold), autenticação obrigatória com Conta Google via Firebase Authentication, persistência centralizada no Cloud Firestore com suporte a até 3 perfis independentes por conta, eliminação definitiva do localStorage para dados do usuário, migração segura e verificada de dados legados, regras de segurança endurecidas (firestore.rules) auditadas e publicadas, integração SDK de Firebase App Check (reCAPTCHA v3), suíte legal completa em conformidade com a LGPD (Termos, Privacidade, Cookies, Exclusão e Transparência) com banner de consentimento não bloqueante e infraestrutura Firebase CLI / Cloud Functions v2 / Vercel preparada.',
  },
  {
    version: '0.1.4',
    date: '26/12/2026',
    summary:
      'Atualização 2 (Desafios, Atlas, Laboratório e Conectividade): Central de Desafios reformulada com filtros combináveis sem conflitos, Quiz Automático e Adaptativo baseado apenas no histórico real e base ampliada (perguntas curadas, 28 Verdadeiro/Mito e 36 Flashcards); Atlas Bíblico com cartografia histórica aprimorada, precisão geográfica revisada, desambiguação de homônimos e transparência arqueológica; Laboratório Bíblico expandido para 22 estudos estruturados em 4 camadas; tela de inicialização Navy & Gold com verificação real de internet (/connectivity.json), arquitetura preparada para Firebase e revisão do PWA para modelo conectado.',
  },
  {
    version: '0.1.3',
    date: '26/12/2026',
    summary:
      'Atualização 1 de UX, Interface e Gamificação: nova tela inicial acolhedora (Navy & Gold), criação de perfil simplificada sem quiz inicial e com descrições claras das 21 traduções (KJA padrão), embaralhamento das alternativas de quizzes preservando "Não sei", página de recompensas compacta, correção arquitetural das modais de Aprender via Portal no viewport, novo card do usuário na Home, Perfil com estatísticas reais e página exclusiva de Ranks com requisitos clicáveis.',
  },
  {
    version: '0.1.2',
    date: '26/12/2026',
    summary:
      'Resolução definitiva do conflito de peerOptional entre Vite (8.4.6) e esbuild (0.28.2), geração do package-lock.json limpo (removendo bun.lock), declaração de engines.node (>=20.19.0) e refinamento do vercel.json para publicação SPA/PWA na Vercel.',
  },
  {
    version: '0.1.1',
    date: '26/12/2026',
    summary:
      'Sistema oficial de versionamento (0–9), CHANGELOG.md na raiz, Dossiê Técnico dinâmico sincronizado, implementação PWA (manifest, ícones, Service Worker e fluxo seguro de atualização) e preparação para hospedagem na Vercel.',
  },
  {
    version: '0.1.0',
    date: '26/12/2026',
    summary:
      'Versão base Alpha inicial com Bíblia Sagrada (21 traduções em IndexedDB), Escola Bíblica do Novo Testamento, Central de Quizzes adaptativa, Atlas Bíblico, Enciclopédia e exportação do Dossiê Técnico em PDF.',
  },
];

const OFFICIAL_VERSION_REGEX = /^([0-9])\.([0-9])\.([0-9])$/;

export function isValidOfficialVersion(version: string): boolean {
  return OFFICIAL_VERSION_REGEX.test(version.trim());
}

export function parseOfficialVersion(version: string): OfficialVersionParts {
  const trimmed = version.trim();
  const match = OFFICIAL_VERSION_REGEX.exec(trimmed);
  if (!match) {
    throw new Error(
      `Versão inválida "${version}". O padrão oficial do Tevok exige MAJOR.MINOR.PATCH com dígitos de 0 a 9 (ex.: 0.1.6).`
    );
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

export function formatOfficialVersion(parts: OfficialVersionParts): string {
  const { major, minor, patch } = parts;
  const nums = [major, minor, patch];
  for (const n of nums) {
    if (!Number.isInteger(n) || n < 0 || n > 9) {
      throw new Error(
        `Componentes de versão fora da faixa permitida (0–9): ${major}.${minor}.${patch}.`
      );
    }
  }
  return `${major}.${minor}.${patch}`;
}

/**
 * Calcula exatamente a próxima versão oficial seguindo a regra 0–9 do Tevok:
 * - Incrementa PATCH em cada ciclo concluído.
 * - Ao atingir PATCH 9, retorna para 0 e incrementa MINOR.
 * - Ao atingir MINOR 9 e PATCH 9, retorna ambos para 0 e incrementa MAJOR.
 * - Nunca ultrapassa 9 em nenhuma posição (limite superior: 9.9.9).
 */
export function getNextOfficialVersion(currentVersion: string): string {
  const { major, minor, patch } = parseOfficialVersion(currentVersion);

  if (patch < 9) {
    return formatOfficialVersion({ major, minor, patch: patch + 1 });
  }
  if (minor < 9) {
    return formatOfficialVersion({ major, minor: minor + 1, patch: 0 });
  }
  if (major < 9) {
    return formatOfficialVersion({ major: major + 1, minor: 0, patch: 0 });
  }

  throw new Error(
    'Limite máximo do esquema de versionamento atingido (9.9.9). Não é permitido exceder o dígito 9 em nenhuma posição.'
  );
}

export function compareOfficialVersions(a: string, b: string): -1 | 0 | 1 {
  const va = parseOfficialVersion(a);
  const vb = parseOfficialVersion(b);

  if (va.major !== vb.major) return va.major < vb.major ? -1 : 1;
  if (va.minor !== vb.minor) return va.minor < vb.minor ? -1 : 1;
  if (va.patch !== vb.patch) return va.patch < vb.patch ? -1 : 1;
  return 0;
}
