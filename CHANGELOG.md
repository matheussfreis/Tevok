# Tevok — CHANGELOG

Versão atual: 0.2.0

Registro oficial, permanente e cronológico das alterações concluídas no Tevok.
Padrão de versionamento: `MAJOR.MINOR.PATCH` (dígitos de `0` a `9` em cada posição, incremento único por ciclo concluído).

---

## [0.2.0] — 26/12/2026

### Adicionado
- **Controle de acesso administrativo real (RBAC)** (`src/services/adminAccess.ts`, `src/services/adminAccess.test.ts`): verificação fail-closed por Firebase Auth Custom Claim (`admin === true`) ou documento autoritativo `/admins/{uid}` (`isAdmin === true`), sem nunca confiar em campos editáveis pelo cliente ou `localStorage`.
- **Área Administrativa dedicada** (`src/components/AdminPanelModule.tsx`): separada das Configurações comuns, reunindo o Dossiê Técnico Oficial em PDF, resumo de arquitetura/segurança na nuvem e diagnóstico operacional de PWA, cache e Service Worker.
- **Proteção no Firestore e Cloud Functions v2** (`firestore.rules`, `firestore.rules.test.ts`, `firebase-blueprint.json`, `functions/src/index.ts`): helper `isAdmin()`, campo `/users/{uid}.isAdmin` inicializado como `false` e bloqueado para mutação/escalação via cliente, coleções restritas (`/admin_data`, `/admin_reports`, `/admin_logs`), separação de metadados públicos (`/public_meta`) e callables protegidos `getAdminOverview` e `recordAdminAuditLog` (sem e-mails ou UIDs fixos no código).

### Modificado
- **Alpha Landing (`src/components/AuthScreen.tsx`)** reformulada com comunicação acolhedora e humana, removendo especificações técnicas (`21 traduções`, `Escola do NT`, `3 perfis`, `Firebase`) e preservando o layout compacto sem rolagem.
- **Configurações comuns (`src/components/SettingsModule.tsx`)** limpas de detalhes internos (Dossiê Técnico, esquema de cache, Service Worker, IndexedDB e AES-GCM), mantendo versão pública, instalação/atualização, teste de conexão, conta e links LGPD — e exibindo atalho para a Área Administrativa exclusivamente a administradores verificados.
- **Tela de inicialização (`src/components/StartupSplash.tsx`, `src/App.tsx`)** preservando exatamente as 4 etapas reais existentes com duração visual mínima de `2000ms` por etapa e confirmação final **`Tudo pronto!`** / **`Sua jornada de aprendizado pode continuar.`** mantida por **`3000ms`** (`~11s` no fluxo normal).
- Esquema interno de cache do PWA elevado para `v8` (`PWA_CACHE_SCHEMA_VERSION = 'v8'`) e versão oficial atualizada de `0.1.9` para `0.2.0`.

---

## [0.1.9] — 26/12/2026

### Adicionado
- **Política de prioridade e agrupamento para sincronização Firebase** (`src/services/syncPolicy.ts`, `src/services/syncPolicy.test.ts`): classificação determinística em 3 níveis (`immediate`, `batched` e `background`), debounce local criptografado (`1s`), consolidação em lotes de leitura/estudo (`12s` ou 10 mutações) e flush imediato ao concluir capítulos, trocar de módulo, ocultar a aba (`visibilitychange: hidden`) ou sair da página (`pagehide`).
- **Coalescência de operações na fila criptografada** (`src/services/encryptedSyncQueue.ts`): `upsertCoalescedOperation` re-criptografa atualizações pendentes sequenciais não chaveadas no mesmo registro IndexedDB preservando `baseState`/`baseRevision` mais antigos, evitando rajadas de escrita ao reconectar.
- **Identidade visual definitiva Tevok** (`public/icon.svg`, `src/components/TevokBrandMark.tsx`): novo monograma geométrico **Keystone "T" com abertura em losango**, legível de `16px` a `512px` em superfícies escuras e claras; todos os PNGs PWA/Apple (`pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`) regenerados a partir do SVG oficial.
- **Navegação inteligente de atividades suspensas** (`src/services/suspendedActivities.ts`, `src/components/SuspendedActivityDock.tsx`, `src/services/suspendedActivities.test.ts`): botão flutuante compacto no canto inferior esquerdo (acima da barra inferior mobile) para retomar Quiz, Bíblia, Escola Bíblica ou Atlas com contexto preservado entre trocas de aba, refresh e reabertura (escopo isolado por `(uid, profileSlot)`, menu compacto quando há 2+ atividades).

### Modificado
- **Tela de carregamento progressiva real** (`src/components/StartupSplash.tsx`, `src/App.tsx`): 4 etapas reais verificadas (`internet` com latência em ms, `services` nuvem/Firestore, `auth` e `context`), barra de progresso suave, espera visual mínima moderada (`520ms`), transição de saída, distinção clara entre falha de internet e indisponibilidade Firebase e opção explícita de modo limitado local em falhas de inicialização.
- **Otimização de leituras e escritas no Firestore** (`src/services/tevokRepository.ts`, `src/services/syncEngine.ts`, `src/App.tsx`): sonda leve de revisão em 1 documento (`probeProfileRevision`) reutilizando cache do perfil quando inalterado; remoção de `updateDoc(activeProfileSlot)` em leituras de sincronização em segundo plano; cache de sessão para `listUserProfiles` e redução de escritas redundantes em `ensureAccountDocuments`; remoção de `legacyDismissed` das dependências de bootstrap da conta em `App.tsx`.
- **Cabeçalho e sidebar com novo monograma** (`src/components/Layout.tsx`): `TevokBrandMark` integrado com equilíbrio junto à marca `Tevok` no desktop e no mobile.
- Esquema interno de cache do PWA elevado para `v7` (`PWA_CACHE_SCHEMA_VERSION = 'v7'`) e versão oficial atualizada de `0.1.8` para `0.1.9`.

---

## [0.1.8] — 26/12/2026

### Adicionado
- **Expansor individual de descrição de traduções bíblicas** (`src/components/TranslationDescriptionExpander.tsx`): mantém os cartões de tradução compactos na criação de perfil e no Onboarding, detecta automaticamente textos que excedem o espaço disponível (`ResizeObserver` + heurística inicial), exibe o botão discreto **"Ver descrição completa"** / **"Recolher"** e expande exclusivamente a tradução selecionada preservando 100% do texto original sem aninhamento inválido de botões.
- **Modais guiados independentes com persistência por perfil** (`src/components/GuidedIntroModals.tsx` e `src/services/navigationSession.ts`):
  - **Por que começar pelos 4 Evangelhos** (`BibleGospelsIntroModal`): exibido automaticamente na primeira visita de cada perfil ao módulo da Bíblia, explicando a centralidade dos Evangelhos sem desvalorizar o Antigo Testamento e como prosseguir na leitura.
  - **Página padrão e módulos favoritos** (`SchoolFavoritesIntroModal`): exibido automaticamente na primeira visita de cada perfil ao hub de Aprender, orientando a organização da página inicial e o passo a passo para favoritar, acessar e remover módulos.
  - Flags independentes gravadas sob `tevok_guides_seen_v1:${uid}:${slot}` com limpeza automática ao excluir perfil ou conta e possibilidade de reabertura manual por ajuda discreta.

### Modificado
- **Criação de perfil e Onboarding sem truncamento** (`src/components/ProfileCreationWizard.tsx`, `src/components/Onboarding.tsx`): remoção de `truncate` / `line-clamp` inadequados em rótulos de avatares, estilos de tradução e nome no resumo; cartões de tradução migrados para `<div role="radio" tabIndex={0}>` acessíveis com expansores individuais.
- **Indicador mínimo de sincronização no cabeçalho** (`src/components/SyncStatusIndicator.tsx`, `src/components/Layout.tsx`): remoção definitiva do rótulo **"Nuvem"** no desktop e no mobile, mantendo apenas o ícone clicável que abre diálogo contextual com estado real da conexão, sincronização, contagem de pendências/erros, última confirmação e ação de nova verificação.
- **Cabeçalho da Bíblia e do Hub de Aprender** (`src/components/BibleModule.tsx`, `src/components/SchoolHub.tsx`): remoção do popover `?` (*"Por que começar pelos 4 Evangelhos?"*) do cabeçalho da Bíblia; atalhos discretos adicionados para reabrir os dois modais; remoção de `truncate` em títulos de módulos favoritos.
- **Cabeçalho compactado do Atlas Bíblico** (`src/components/AtlasModule.tsx`): barra superior reduzida a uma única linha com 5 botões de ícone acessíveis (**Enquadramento e filtros**, **Rotas históricas**, **Camadas do mapa**, **Pesquisar local** e **Legenda e progresso**), garantindo apenas um painel aberto por vez, fechamento por `Escape`/clique externo, preservação dos filtros selecionados e maior área útil para o mapa em telas móveis; rótulos de camadas e rotas exibidos sem truncamento.
- Esquema interno de cache do PWA elevado para `v6` (`PWA_CACHE_SCHEMA_VERSION = 'v6'`) e versão oficial atualizada de `0.1.7` para `0.1.8`.

---

## [0.1.7] — 26/12/2026

### Adicionado
- **Assistente de criação de perfil em 4 etapas** (`src/components/ProfileCreationWizard.tsx`): modal compacto em tema escuro Navy & Gold dividido em *Identidade*, *Ritmo diário*, *Tradução bíblica* (KJA padrão com expansão para todas as 21 traduções) e *Confirmação*, com barra segmentada de progresso e transições suaves.
- **Persistência isolada de sessão de navegação e quiz em andamento** (`src/services/navigationSession.ts` e `src/services/navigationSession.test.ts`): restaura automaticamente o perfil ativo verificado, a aba/módulo atual e a sessão de quiz em andamento após recarregar a página, com chaves escopadas por `(uid, profileSlot)`, expiração de 24 horas para quizzes e limpeza explícita em logout, troca de perfil e exclusão de perfil/conta.
- **Auditoria pedagógica automatizada do banco de quizzes** (`src/engine/quizPedagogy.test.ts`): valida integridade estrutural, unicidade de alternativas, referências/explicações, ausência de vazamento de distratores nas perguntas do Atlas (incluindo regressão de *Selêucia*) e ausência de respostas autoevidentes nos geradores de livros/personagens.

### Modificado
- **Seletor de perfis reformulado** (`src/components/ProfileSelectorScreen.tsx`): interface calma e focada em tema escuro, exibindo o último perfil utilizado em primeiro lugar com metadados discretos, ocultando o formulário de criação atrás do botão dedicado e movendo ações secundárias (*Editar*, *Excluir*, *Excluir conta* e *Sair*) para menus contextuais.
- **Central de Desafios e Quizzes reorganizada** (`src/components/QuizModule.tsx`): fluxo progressivo guiado (**Modalidade → Configurar → Resumo → Jogar → Resultado**) com estatísticas recolhidas por padrão e restauração transparente de partidas interrompidas.
- **Validação contextual no parser bíblico** (`src/engine/scriptureParser.ts` e `src/engine/scriptureParser.test.ts`): impede que abreviações de 2 letras colidindo com artigos/preposições em português (como `"Os 8 ranks"`, `"os 12 apóstolos"`, `"Na 1ª viagem"`) virem links bíblicos, preservando citações legítimas (`Oséias 8`, `Em Oséias 8`, `Os 8:1`, `(Os 8)`).
- **Tema escuro como padrão global** (`src/engine/storage.ts`, `index.html`, `src/components/Onboarding.tsx`): novos perfis iniciam em modo escuro com script pré-pintura no HTML evitando flash branco no carregamento, mantendo a alternância manual persistida.
- **Correção geométrica de rios e zoom no Atlas Bíblico** (`src/components/AtlasModule.tsx`): tronco e ramos do Delta do Nilo ancorados matematicamente em um vértice comum `(399,434)` com preenchimento sutil do delta; confluência Eufrates/Tigre ancorada em `(880,424)` prosseguindo até o Golfo Pérsico; Rio Jordão traçado sob os elipses do Mar da Galileia e Mar Morto; espessuras proporcionais suaves ao zoom elevado até `4x`.
- **Qualidade pedagógica dos quizzes** (`src/data/ministryQuizData.ts`, `src/engine/megaQuizBank.ts`): filtro impedindo distratores citados no enunciado/descrição/região (corrigindo o caso *Selêucia / Antioquia da Síria*) e bloqueio de perguntas autoevidentes geradas por template.
- Esquema interno de cache do PWA elevado para `v5` (`PWA_CACHE_SCHEMA_VERSION = 'v5'`) e versão oficial atualizada de `0.1.6` para `0.1.7`.

---

## [0.1.6] — 26/12/2026

### Adicionado
- **Monitoramento centralizado de conectividade real** (`src/services/connectivityMonitor.ts`): verifica continuamente tanto o acesso à internet (`/connectivity.json` com `no-store`) quanto a disponibilidade real do Firebase/Cloud Firestore (`testFirestoreConnection`), distinguindo `connected`, `disconnected`, `firebase_unavailable`, `auth_error`, `permission_error`, `transient_error` e `recovering`, com backoff progressivo de reconexão (`3s`, `6s`, `12s`, `24s`, `30s`).
- **Tela dedicada de falha de conexão** (`src/components/ConnectionFailureScreen.tsx`): interface Navy & Gold com título oficial **"Não foi possível conectar"**, explicação clara da causa (sem internet ou serviço Firebase indisponível), aviso transparente de proteção criptografada de alterações pendentes, indicador visual de reconexão automática com contagem regressiva, horário da última tentativa, botão **"Tentar novamente"** e fluxo de recuperação automática com drenagem da fila e notificação de retorno.
- **Armazenamento local temporário criptografado em IndexedDB** (`src/services/secureCrypto.ts` e `src/services/encryptedSyncQueue.ts`): banco dedicado `tevok_encrypted_sync_queue_v1` (com object stores isoladas `operations`, `key_meta` e `idempotency_ledger`, **sem `localStorage`**) utilizando Web Crypto API nativa (**AES-GCM 256 bits**), derivação de chave não-exportável via **PBKDF2-SHA256** (`150.000` iterações), **IV aleatório único de 96 bits** por operação, **AAD** vinculado a `uid|profileSlot|opId|schemaVersion`, verificação de integridade **SHA-256** e saneamento explícito que impede gravação de tokens ou credenciais.
- **Motor inteligente de sincronização e resolução de conflitos em 3 vias** (`src/services/syncEngine.ts` e `src/services/conflictResolver.ts`): fila ordenada por `(uid, profileSlot)`, estados explícitos (`pending`, `sending`, `synced`, `temporary_failure`, `needs_intervention`), deduplicação idempotente por `opId`, recuperação automática de operações interrompidas em `sending` ao reabrir o app, validação estrita de propriedade `(uid, profileSlot)`, merge inteligente por tipo de dado (preservando notas, marcadores, capítulos, lições, quizzes e XP entre dois dispositivos sem sobrescrita cega) e confirmação exclusiva após resposta positiva do Cloud Firestore.
- **Proteção na troca de perfil e encerramento de sessão** (`src/components/PendingLogoutModal.tsx`) e **indicador discreto de sincronização** (`src/components/SyncStatusIndicator.tsx` integrado ao `Layout.tsx`), distinguindo explicitamente **"Salvo neste dispositivo"** de **"Sincronizado com a nuvem"**.
- **Fluxo obrigatório pré-login de consentimento e Termos de Uso** (`src/components/PreAuthConsentGate.tsx` e `src/services/cookieConsent.ts`): no primeiro acesso, exibe primeiro o painel compacto e acessível de consentimento de cookies (**Aceitar todos**, **Rejeitar cookies opcionais** e **Personalizar**, com categorias **Essenciais**, **Analíticos** e **Marketing** e classificação precisa dos serviços Google/Firebase, bloqueando qualquer script opcional antes da autorização); em seguida, solicita confirmação explícita dos **Termos de Uso** (caixa não pré-marcada) antes de exibir a landing page.
- **Suíte completa de testes dos 12 cenários críticos de falha e preservação** (`src/services/syncAndConnectivity.test.ts`) e **suíte de consentimento, termos e fluxo pré-login** (`src/services/cookieConsent.test.ts`).

### Modificado
- **Landing page compacta antes do login** (`src/components/AuthScreen.tsx`): reformulada para caber integralmente em uma única tela sem scroll em dispositivos móveis comuns e desktop, preservando a identidade Navy & Gold com logotipo e nome **Tevok**, frase principal curta, descrição em até duas linhas, três benefícios discretos, botão **Entrar com Google** e links discretos para Termos de Uso, Política de Privacidade e Cookies.
- **Modal de Preferências de Cookies e Central Legal** (`src/components/CookieConsentBanner.tsx` e `src/components/LegalModal.tsx`): atualizados com a categoria **Marketing**, classificação transparente dos serviços Firebase/Google e envio compatível com `firestore.rules` (`toFirestoreCookiePreferences`).
- **Padronização definitiva do nome da marca para `Tevok`** (somente a inicial maiúscula) em toda a interface, logotipos (`Te` + `vok`), telas de carregamento/autenticação/perfis, cabeçalhos, menus, notificações, metadados HTML, manifest/PWA, documentação, `CHANGELOG.md`, Dossiê Técnico e arquivo PDF exportado (`Tevok-Dossie-Tecnico-v0.1.6.pdf`).
- **Remoção definitiva da identidade de aplicativo offline**: eliminadas promessas e rótulos de funcionamento offline integral na landing/onboarding, Bíblia, Perfil, Configurações, Legal, Pregação e PWA, preservando apenas o cache técnico de textos bíblicos públicos e a fila temporária criptografada de proteção contra quedas de conexão.
- Esquema interno de cache do PWA elevado para `v4` (`PWA_CACHE_SCHEMA_VERSION = 'v4'`) e versão oficial atualizada de `0.1.5` para `0.1.6` em `src/config/versioning.ts`, `package.json`, `package-lock.json`, `CHANGELOG.md` e `src/config/technicalDossierData.ts`.

### Segurança
- Dados pendentes durante falhas de conexão nunca são armazenados em texto puro nem em `localStorage`; cada registro é cifrado em AES-GCM 256 bits com vinculação criptográfica (AAD) ao `uid` e `profileSlot`, bloqueando acesso cruzado entre contas e perfis e limpando chaves derivadas da memória ao encerrar sessão.
- Documentação transparente no Dossiê Técnico e na Transparência de Armazenamento sobre as garantias e limitações inerentes à criptografia no ambiente de navegador (proteção contra leitura casual/adulteração/isolamento entre contas vs. vetor XSS).

---

## [0.1.5] — 26/12/2026

### Adicionado
- Rebranding completo e definitivo para **Tevok** (Te · Teologia, Vo · Voz e Vida, K · Foco e Rocha), preservando e refinando a identidade visual Navy & Gold (`#0C1829` / `#D99B26`), com novo emblema SVG e ícones PWA regenerados (`public/icon.svg`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`).
- Integração real com **Firebase Authentication (Login com Google)** e **Cloud Firestore** (`src/services/firebase.ts`, `src/services/tevokRepository.ts`, `src/components/AuthScreen.tsx`, `src/components/FirebaseErrorBoundary.tsx`), utilizando banco dedicado provisionado no projeto Firebase e suporte a variáveis `VITE_FIREBASE_*` para portabilidade na Vercel.
- Sistema de **múltiplos perfis independentes** (`src/components/ProfileSelectorScreen.tsx`), permitindo até **3 perfis isolados por conta Google** (`slot_1`, `slot_2`, `slot_3`), cada um com 4 coleções de dados de estudo (`progress`, `quizzes`, `library`, `ministry`), avatar, tradução preferida, criação, edição, alternância, exclusão segura em cascata com dupla confirmação e exclusão definitiva da conta com reautenticação Google.
- Serviço de **migração segura e verificada de dados legados** (`src/services/legacyMigration.ts`): detecta progresso salvo anteriormente no navegador (`localStorage` / `IndexedDB` legado), valida e sanitiza os registros, envia ao perfil escolhido no Firestore, realiza confirmação de integridade por leitura remota e só limpa as chaves legadas após confirmação total (preservando os dados locais intactos em caso de falha).
- **Regras de segurança endurecidas do Cloud Firestore** (`firestore.rules`, `firebase-blueprint.json`, `security_spec.md`), auditadas com `@firebase/eslint-plugin-security-rules` (0 erros) e implantadas ao vivo no projeto Firebase, garantindo isolamento estrito por `request.auth.uid`, exigência de `email_verified == true`, limite máximo de 3 slots de perfil, segregação de PII em `private/account_pii`, validação de tipos/tamanhos/limites de progressão, concorrência otimista (`revision`), consultas limitadas (`limit <= 10`) e negação padrão global (`allow read, write: if false`).
- **Suíte legal e conformidade LGPD completa** (`src/components/LegalModal.tsx`, `src/components/CookieConsentBanner.tsx`, `src/services/cookieConsent.ts`): Termos de Uso, Política de Privacidade (com tratamento explícito de dados sensíveis de convicção religiosa — Arts. 5º II e 11 da LGPD — e proteção a crianças e adolescentes — Art. 14), Política de Cookies, Política de Exclusão de Dados, Transparência de Armazenamento e banner de consentimento de cookies não bloqueante com opções *Aceitar todos*, *Rejeitar não essenciais* e *Personalizar preferências*.
- Estrutura oficial de **Firebase CLI e Cloud Functions v2** (`firebase.json`, `firestore.indexes.json`, `functions/package.json`, `functions/tsconfig.json`, `functions/src/index.ts`) pronta para implantação em plano Blaze para auditoria e validação server-side complementar.
- Suítes de testes automatizados de segurança, regras Firestore e migração (`firestore.rules.test.ts` e `src/services/tevokSecurityAndMigration.test.ts`).

### Modificado
- **Eliminação definitiva do `localStorage` como armazenamento de dados do usuário** (`src/engine/storage.ts`, `src/components/BibliomancyModule.tsx`, `src/App.tsx`): todo o progresso, perfil, anotações, marcadores, favoritos, diário, sermões, quizzes e conquistas passam a residir exclusivamente no Cloud Firestore. O `IndexedDB` permanece restrito ao cache público das traduções bíblicas sob demanda, e o armazenamento local mínimo fica restrito a preferências não sensíveis de consentimento de cookies/UI.
- **StartupSplash** (`src/components/StartupSplash.tsx` e `src/services/connectivity.ts`) atualizado com marca Tevok e distinção explícita entre falha de conexão à internet (`/connectivity.json`) e indisponibilidade do Cloud Firestore (`testFirestoreConnection`).
- **Layout, Configurações, Perfil, Dossiê Técnico e PWA** atualizados para a marca Tevok, adicionando atalhos de troca de perfil, encerramento de sessão, acesso permanente aos documentos legais e preferências de cookies, esquema interno de cache PWA elevado para `v3` e nome do PDF exportado atualizado para `Tevok-Dossie-Tecnico-v0.1.5.pdf`.
- **`vercel.json`**, **`.env.example`** e **`.gitignore`** atualizados com cabeçalho `Cross-Origin-Opener-Policy: same-origin-allow-popups` (compatibilidade do pop-up Google Auth em HTTPS), documentação completa de variáveis `VITE_FIREBASE_*` e `VITE_FIREBASE_APPCHECK_SITE_KEY`, e proteção contra commit de chaves privadas ou logs do Firebase.

### Segurança
- Integração de **Firebase App Check (`ReCaptchaV3Provider`)** no SDK (`src/services/firebase.ts`), ativada automaticamente quando `VITE_FIREBASE_APPCHECK_SITE_KEY` está configurada no ambiente, com monitoramento e enforcement documentados para ativação no Console Firebase.
- Proteção contra criação de perfis acima do limite de 3, acesso cruzado entre contas, manipulação irrestrita de XP, gravação de campos arbitrários, escalonamento de privilégios e consultas não paginadas.
- Auditoria de dependências de produção (`npm audit --omit=dev`): 0 vulnerabilidades encontradas.

---

## [0.1.4] — 26/12/2026

### Adicionado
- Base ampliada de desafios bíblicos (`src/data/challengesExpandedData.ts`) com 40+ questões curadas inéditas (personagens, acontecimentos, geografia, história, contexto e interpretação), 28 desafios de Verdadeiro ou Mito e 36 Flashcards temáticos com referências verificadas e explicações educativas coerentes com a linha Batista Pentecostal sem impor opiniões denominacionais como consenso universal.
- Motor de desafios personalizáveis e adaptativos (`src/engine/challengeEngine.ts` e `src/engine/challengeEngine.test.ts`) com reconciliação de filtros sem conflitos (testamento, livro, capítulo isolado, intervalo de capítulos, livro inteiro, tema, dificuldade, quantidade, modalidade e escopo de estudo) e **Quiz Automático e Adaptativo** estritamente ancorado no histórico real do usuário (jamais marcando como estudado o que ainda não foi estudado).
- Utilitários e testes de precisão geográfica do Atlas (`src/utils/atlasUtils.ts` e `src/utils/atlasUtils.test.ts`) com filtros por período histórico, macrorregião, certeza arqueológica e busca insensível a acentos incluindo nomes históricos.
- Expansão completa do Laboratório Bíblico (`src/data/bibleLabData.ts` e `src/data/bibleLabData.test.ts`) de 3 protótipos para **22 estudos curados** em 4 categorias (`Livros e Passagens`, `Personagens Bíblicos`, `Temas Teológicos` e `Contexto e Aplicação`), diferenciando explicitamente Texto Bíblico, Contexto Histórico-Cultural, Interpretação Teológica e Aplicação Prática, acompanhados de 7 níveis de exegese, árvore de conexões e guia de aprofundamento.
- Tela de inicialização Navy & Gold (`src/components/StartupSplash.tsx`), endpoint anti-cache `/connectivity.json`, serviço de verificação real de conectividade (`src/services/connectivity.ts` com `AbortController`, timeout e validação de payload JSON, sem depender apenas de `navigator.onLine`) e suíte de testes (`src/services/connectivity.test.ts`).
- Contratos desacoplados preparados para futura integração com Firebase (`src/services/cloudArchitecture.ts`: `AuthProviderContract`, `ProfileSyncRepository` e `RemoteBibleProviderContract`) com adaptadores locais honestos ativos e zero dependência de SDK não configurado.

### Modificado
- Central de Desafios e Quizzes (`src/components/QuizModule.tsx` e `src/components/QuizResultModal.tsx`) totalmente reformulada com destaque para o Quiz Automático e Adaptativo, atalhos rápidos, personalizador combinável com contagem em tempo real, feedback com precisão separada da opção **"Não sei"** e recomendações práticas de revisão.
- Atlas Bíblico (`src/components/AtlasModule.tsx` e `src/data/atlasData.ts`) aprimorado com cartografia histórica detalhada (relevo montanhoso, litoral, rios, fronteiras regionais, rosa dos ventos e escala adaptativa), zoom por roda/botões e pan, revisão de coordenadas geográficas (como Cencreia, Samaria, Siquém, Cafarnaum, Betsaida, Dã, Cesareia de Filipe, Monte Carmelo, Megido, Jope, Emaús, Betânia, Belém e Monte Nebo), desambiguação de homônimos, histórico de nomes e transparência para sítios arqueologicamente debatidos (como Monte Sinai, Emaús e Caná).
- Laboratório Bíblico (`src/components/BibleLabModule.tsx`) redesenhado com barra de descoberta por categoria/testamento/busca, seleção horizontal de estudos, leitura estruturada em 4 abas e caderno de descobertas integrado.
- Arquitetura PWA e textos de conectividade (`vite.config.ts`, `vercel.json`, `src/hooks/usePWA.ts`, `src/utils/pwaManager.ts`, `src/components/PWABanners.tsx`, `src/components/SettingsModule.tsx` e `src/engine/notificationsEngine.ts`) revisados para o modelo **conectado instalável**, removendo a promessa de funcionamento 100% offline, protegendo `/connectivity.json` contra cache no Workbox (`globIgnores` + `NetworkOnly`) e na Vercel (`Cache-Control: no-store`), elevando o esquema interno de cache PWA para `v2` e garantindo preservação integral dos dados locais (`IndexedDB` e `localStorage`).
- Dossiê Técnico Oficial (`src/config/technicalDossierData.ts`) e metadados centrais (`src/config/versioning.ts`, `package.json`, `package-lock.json`) sincronizados para a versão `0.1.4`.

---

## [0.1.3] — 26/12/2026

### Adicionado
- Descrições claras, simples e verificáveis para todas as 21 traduções bíblicas na seleção do perfil (`src/engine/bibleLibrary.ts` e `src/components/Onboarding.tsx`), mantendo a KJA como tradução padrão.
- Utilitário puro de embaralhamento Fisher-Yates para alternativas de quizzes (`src/utils/quizShuffle.ts`) com preservação exata de `originalIndex` e `isCorrect`, ordem canônica em pares Verdadeiro/Falso e suíte de testes (`src/utils/quizShuffle.test.ts`).
- Motor de estatísticas reais do perfil e mapeamento de atalhos clicáveis de requisitos de rank (`src/utils/profileStats.ts` e `src/utils/profileStats.test.ts`), além de campos opcionais retrocompatíveis para dias ativos (`activeStudyDates`), maior sequência (`bestStreakDays`) e histórico real de evolução de ranks (`rankHistory`).

### Modificado
- Primeira página de apresentação inicial (`src/components/Onboarding.tsx`) reformulada para ser curta, acolhedora e direta em identidade Navy & Gold, convidando iniciantes e leitores diários sem sobrecarga de texto.
- Criação de perfil simplificada em 4 passos rápidos, removendo completamente o quiz bíblico inicial de 8 perguntas e liberando a evolução de rank a partir do uso real sem bloqueio por diagnóstico inicial.
- Embaralhamento das alternativas aplicado em toda a experiência de quizzes (`src/components/QuizModule.tsx`, `src/components/InlineDomainQuiz.tsx` e `src/components/StepLessonPlayer.tsx`), preservando integralmente a opção separada **"Não sei"**, explicações e pontuação.
- Página de recompensas (`src/components/AchievementsModule.tsx`) compactada e reorganizada com barra de progresso integrada ao topo, destaque da próxima meta e cartões mais enxutos para reduzir rolagem.
- Card do usuário na página inicial (`src/components/Dashboard.tsx`) reformulado em Navy & Gold destacando nome, rank atual, dias acumulados de estudo e XP acumulada, com o botão de informação (`?`) reposicionado sem prejudicar a leitura do rank.
- Página de Perfil (`src/components/ProfileModule.tsx`) reorganizada sem as trilhas extensas de rank, passando a exibir exclusivamente estatísticas reais verificáveis (dias de estudo, sequência atual/maior, XP, capítulos, livros, lições, missões, desafios, desempenho em quizzes, evolução da taxa de acertos apenas com histórico real e conquistas) e atalho direto para a página de Ranks.
- Página exclusiva de Ranks (`src/components/AdaptiveModule.tsx`) consolidada com descrições detalhadas, requisitos clicáveis com redirecionamento funcional para cada atividade correspondente, trilha dos 8 ranks e histórico real de evolução.

### Corrigido
- Posicionamento das modais da página Aprender (`src/components/SchoolHub.tsx` e `src/index.css`): modais portadas diretamente para `document.body` via `createPortal`, eliminando a ancoragem incorreta em ancestrais com `transform` (`.animate-teolearn-fade`), com centralização real no viewport (`100dvh`), áreas seguras (`env(safe-area-inset-*)`), rolagem interna (`overscroll-contain`) e fechamento por `Escape` sem bloquear rolagem tátil em dispositivos móveis.

---

## [0.1.2] — 26/12/2026

### Corrigido
- Resolução definitiva do conflito de dependência (`ERESOLVE`) durante `npm install` na Vercel entre `vite` (`8.4.6`, que exige `peerOptional esbuild@"^0.27.0 || ^0.28.0"`) e a declaração anterior de `esbuild` (`^0.25.0`, que resolvia para `0.25.12`), atualizando `esbuild` para `^0.28.0` (`0.28.2` instalado e deduplicado com `vite` e `tsx`) sem uso de `--force` ou `--legacy-peer-deps`.

### Infraestrutura
- Geração do lockfile oficial `package-lock.json` via instalação limpa com `npm install` e remoção de `bun.lock` para eliminar ambiguidade de gerenciador de pacotes no ambiente de build da Vercel.
- Declaração explícita de `"engines": { "node": ">=20.19.0" }` no `package.json`, alinhada aos requisitos de runtime do Vite 8, `@vitejs/plugin-react` e `vite-plugin-pwa`.
- Refinamento do `vercel.json` com regras literais separadas de `Cache-Control` para `/sw.js` e `/registerSW.js`, cache imutável para `/workbox-*.js` e `/assets/*`, cabeçalho `Content-Type: application/manifest+json; charset=utf-8` para `/manifest.webmanifest` e proteção do fallback SPA (`/index.html`) excluindo arquivos estáticos, PWA e metadados (`favicon.ico`, `robots.txt`, `sitemap.xml`).
- Sincronização da versão `0.1.2` em `package.json`, `src/config/versioning.ts`, Dossiê Técnico (`src/config/technicalDossierData.ts`) e suítes de testes automatizados com validação de lockfile, alinhamento de dependências e roteamento SPA da Vercel.

---

## [0.1.1] — 26/12/2026

### Adicionado
- Sistema central de versionamento oficial em `src/config/versioning.ts` seguindo estritamente o padrão `MAJOR.MINOR.PATCH` (0–9), com validação, comparação e cálculo automático de transição (`0.1.9 -> 0.2.0`, `0.9.9 -> 1.0.0`).
- Arquivo oficial `CHANGELOG.md` na raiz do projeto com histórico cumulativo e categorias padronizadas.
- Estrutura estruturada de geração dinâmica do Dossiê Técnico (`src/config/technicalDossierData.ts`) compartilhada entre a visualização em tela e a exportação em PDF.
- Implementação PWA completa com Web App Manifest (`standalone`, identidade visual Navy & Gold), ícones de instalação (`icon.svg`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`) e registro de Service Worker gerenciado via `vite-plugin-pwa`.
- Hooks e utilitários de ciclo de vida PWA (`src/utils/pwaManager.ts`, `src/hooks/usePWA.ts`) com detecção de conectividade online/offline, suporte à instalação em navegadores compatíveis (incluindo orientação para iOS Safari) e fluxo discreto de atualização segura sem perda de dados em `localStorage` ou `IndexedDB`.
- Componentes de interface PWA (`src/components/PWAInstallButton.tsx` e `src/components/PWABanners.tsx`) e painel de diagnóstico PWA/Offline nas Configurações.
- Arquivo `vercel.json` na raiz para roteamento SPA, cabeçalhos de cache adequados para Service Worker e manifest, e preparação para futura hospedagem HTTPS na Vercel.
- Suítes de testes automatizados para o sistema de versionamento e consistência documental (`src/config/versioning.test.ts`) e para o gerenciador PWA (`src/utils/pwaManager.test.ts`).

### Modificado
- Sincronização da versão oficial `0.1.1` em `package.json`, `src/config/appMeta.ts`, `CHANGELOG.md`, Dossiê Técnico (tela e PDF), metadados PWA e rodapés da aplicação.
- Atualização do motor de exportação do Dossiê Técnico em PDF (`src/utils/auditPdfGenerator.ts`) e da prévia nas Configurações (`src/components/SettingsModule.tsx`) para utilizar fonte única de verdade, distinguir explicitamente o estado real de cada módulo (`Implementado`, `Parcialmente implementado`, `Em desenvolvimento`, `Planejado`, `Pendente`) e incluir seções atualizadas de versionamento, PWA, offline e preparação Vercel.
- Atualização de `vite.config.ts`, `tsconfig.json` e `index.html` com suporte a `vite-plugin-pwa`, meta tags móveis/iOS, `theme-color` Navy (`#0C1829`) e exclusão explícita das traduções bíblicas externas do Cache Storage para evitar duplicação com o IndexedDB.
- Atualização dos testes existentes (`src/engine/upgradeVerification.test.ts` e `src/utils/auditPdfGenerator.test.ts`) para validar a versão `0.1.1` e a integridade do dossiê atualizado.

### Segurança
- Separação explícita entre a versão oficial do aplicativo (`0.1.1`) e a versão interna de esquema de cache (`v1`), garantindo que atualizações do Service Worker limpem apenas caches estáticos obsoletos sem apagar progresso, anotações, marcadores ou traduções bíblicas salvas em `localStorage` e `IndexedDB`.
- Configuração de cabeçalhos básicos de segurança (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`) no `vercel.json`.

### Infraestrutura
- Adição da dependência de desenvolvimento `vite-plugin-pwa` para geração automatizada de manifest e Service Worker Workbox compatível com Vite 8.3.
- Preparação estrutural para futura publicação SPA/PWA na Vercel via `vercel.json` (sem deploy nesta etapa e sem adição de backend ou banco remoto).

---

## [0.1.0] — 26/12/2026

### Adicionado
- Versão base inicial (Alpha) do TEOLEARN em React 19, TypeScript, Vite 8.3 e Tailwind CSS 4.
- Arquitetura modular offline-first com persistência em `localStorage` e `IndexedDB` (incluindo cache sob demanda de 21 traduções bíblicas em português).
- Módulos de Bíblia Sagrada, Escola Bíblica do Novo Testamento (216 lições curriculares e missões), Central de Quizzes adaptativa, Atlas Bíblico georreferenciado, Enciclopédia de Personagens, Provérbios, Orações, Laboratório Bíblico, Pregação, Oratória, Idiomas Originais, Perspectivas e Escola dos Dons.
- Motor inicial de exportação do Dossiê Técnico em PDF (`jsPDF`) integrado às Configurações.
