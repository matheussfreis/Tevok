# DOSSIÊ GERAL EDUCACIONAL E TÉCNICO — TEVOK

**Versão oficial:** `0.6.9` (Alpha)  
**Última atualização:** `30/12/2026`  
**Esquema de cache PWA:** `v29`  
**Identidade editorial e teológica:** Batista Pentecostal (com apresentação respeitosa e honesta de outras tradições cristãs — **preservada integralmente**)  
**Aviso de escopo:** Este documento representa fielmente o código real e a estrutura educacional do Tevok em `30/12/2026`. Nenhum segredo ou valor confidencial está registrado aqui.

---

## 1. Documentação Geral

- **Nome do projeto:** Tevok (`Te` · Teologia, `Vo` · Voz e Vida, `K` · Foco e Rocha).
- **Finalidade:** Aplicação web instalável (PWA conectado) para ensino teológico, estudo bíblico, devocional, oração e acompanhamento pedagógico em português.
- **Arquitetura geral:** SPA em React 19 + TypeScript 7 + Vite 8.3 + Tailwind CSS 4 conectada ao Firebase Authentication (Google OAuth) e Cloud Firestore (até 3 perfis isolados por conta), com fila temporária criptografada em IndexedDB (Web Crypto AES-GCM 256 bits) para tolerância a quedas de rede e cache público separado para traduções bíblicas.
- **Hospedagem preparada:** Vercel (`vercel.json` com headers COOP/PWA e rewrites SPA) + Firebase CLI (`firebase.json`, `firestore.rules`, `firestore.indexes.json`). Cloud Functions v2 existem apenas como scaffold em `/functions` (exigem plano Blaze, não implantadas).

### 1.1. Principais tecnologias e dependências (`package.json`)

| Tecnologia / Biblioteca | Versão declarada | Função e onde é usada |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^19.0.1` | Renderização da interface SPA e hooks de estado. |
| `typescript` | `^7.0.2` | Tipagem estática e checagem (`npm run lint` → `tsc --noEmit`). |
| `vite` / `@vitejs/plugin-react` | `^8.3.0` / `^6.1.1` | Bundler de desenvolvimento e build de produção (`dist/`). |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.3` | Sistema de estilos utilitários (identidade Navy `#0C1829` & Gold `#D99B26`). |
| `firebase` | `^13.5.1` | Auth (Google Popup), Cloud Firestore e App Check (ReCaptchaV3Provider). |
| `vite-plugin-pwa` | `^2.0.0` | Manifest web, Service Worker Workbox e atualização segura. |
| `jspdf` | `^4.2.1` | Geração 100% client-side do Dossiê Técnico em PDF. |
| `lucide-react` | `^0.546.0` | Conjunto de ícones da interface. |
| `tsx` | `^4.21.0` | Execução de testes unitários com `node:test`. |
| `@firebase/eslint-plugin-security-rules` | `^0.0.2` | Validação estática de `firestore.rules`. |

### 1.2. Estrutura de diretórios

- `src/App.tsx`: Orquestrador principal de navegação, sessão, estado do perfil, sincronização, registro de atividades diárias, modais e configurações globais.
- `src/components/`: Componentes React (módulos de estudo, `ChristianFormationModule.tsx` incluindo aba `Afinidades`, `CollectiblesModule.tsx`, `GiftsModule.tsx` em 4 jornadas e 24 páginas individuais, `NotificationsCenter.tsx`, `AchievementsModule.tsx` com modal individual, autenticação, perfis, modais legais, rede contextual e Central Administrativa em `AdminPanelModule.tsx` + `src/components/admin/` cobrindo **20 áreas integradas** incluindo **Confiabilidade de Dados**, Saúde & Firebase com auditoria em 7 colunas, Central Financeira de planejamento em 7 categorias, Simuladores, Monetização e Roadmap Estratégico P0–P4).
- `src/config/`: Fontes únicas de metadados (`versioning.ts`, `appMeta.ts`, `adminModules.ts`, `technicalDossierData.ts`, `xpRewardMatrix.ts`, `publicUrls.ts`).
- `src/data/`: Catálogos bíblicos (39 livros AT em `otStudies/` com 298 estudos, 27 livros NT com 170 estudos orgânicos + `ntLessonMigration.ts`, 100 Estudos Rápidos em 5 etapas, Formação Cristã em `christianFormationData*.ts` com 10 jornadas e 49 temas em 6 categorias, `collectiblesRegistry.ts` centralizando 203 flashcards, 120 personagens, 161 termos, Atlas 118/28 com precisão explícita Confirmada/Tradicional/Hipotética, 42 Perspectivas comparativas, 102 estudos únicos do Laboratório, Mundo Bíblico com 12 dossiês culturais em 10 domínios epistêmicos, Dons estruturado em 4 jornadas × 24 páginas individuais × 7 etapas, Provérbios com 93 perspectivas aprofundadas sem sobreposição de versículos, Bibliomancia com exatamente 400 versículos distintos em todos os 66 livros e 20 temas com contexto histórico-literário, 10 trilhas estruturadas adaptáveis por interesse, 356 conquistas incluindo 10 verificadas de comunidade e 16 de Formação Cristã, orações e 3.155 questões em quizzes).
- `src/engine/`: Motores puros (biblioteca bíblica, retenção adaptativa, desafios, `dailyGoals.ts` iniciando com 3 metas essenciais e expansível para 14 módulos configuráveis com interesses `focusInterests` e política `module_only`, `notificationPrefs.ts` e `notificationsEngine.ts`, 20 modalidades de quiz, parser bíblico, sons, storage sanitizado).
- `src/services/`: Firebase, repositório Firestore, `adminAccess.ts` (RBAC em 6 papéis e 24 permissões), `adminConfigService.ts`, `adminManagementService.ts`, `adminPlanningService.ts` (planejamento financeiro em 7 categorias, simulações isoladas e roadmap P0–P4 com bloqueio duro sem `validationEvidence`), `communityRecognitionService.ts`, `analyticsService.ts` (telemetria canônica v2 com pareamento determinístico e deduplicação), `runtimeLogger.ts` (incluindo telemetria de operações Firestore da sessão), fila criptografada, conectividade, consentimento de cookies e ranking.
- `src/utils/`: Referências cruzadas, integridade administrativa (`adminIntegrity.ts` e `adminIntegrityRepair.ts`), exportações em 4 formatos + **24 relatórios auditáveis** (`adminExports.ts`, `xlsxGenerator.ts` com `createZipArchive` e aba `Auditoria_Calculos`) e gerador sincronizado do Pacote ChatGPT `.zip` (`chatgptExportPackage.ts`), motores puros de inteligência administrativa (`adminDataReliability.ts`, `adminIntelligence.ts`, `adminFinance.ts`, `adminSimulators.ts`, `adminRoadmap.ts`), agregação executiva de analytics (`analyticsAggregation.ts` com v2 sem clamp em 100%, DAU/WAU/MAU, coortes D1/D7/D30 com guarda de amostra `MIN = 5`, retenção por módulo e 12m/custom), reconciliação idempotente, migração segura, sistema de ranks (`rankSystem.ts`, `rankMigration.ts`), compartilhamento visual Canvas 2D e geração de PDF.
- `public/`: Ícones PWA, `icon.svg` e sonda anti-cache `connectivity.json`.
- `functions/`: Scaffold TypeScript de Cloud Functions v2 (não ativo no plano Spark).

### 1.3. Variáveis de ambiente necessárias (somente nomes)

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_DATABASE_ID`
- `VITE_FIREBASE_APPCHECK_SITE_KEY` (opcional — ativa App Check reCAPTCHA v3)
- `VITE_APP_ENV` (`development` | `preview` | `production`)
- `APP_URL` (plataforma)

### 1.4. Coleções do Cloud Firestore

- `/users/{uid}`: Conta Google (sem e-mail/PII; campo `isAdmin` imutável via cliente).
- `/users/{uid}/private/{docId}`: `account_pii`, `migration_log`, `security_events` (estritamente do próprio `uid`).
- `/users/{uid}/profiles/{slot_1|slot_2|slot_3}`: Até 3 perfis independentes por conta.
- `/users/{uid}/profiles/{slot}/study_data/{progress|quizzes|library|ministry}`: Dados de estudo particionados em 4 buckets (`progress` inclui `christianFormationProgress`, `dailyGoalConfig` com `focusInterests`, `dailyActivityCounts`, `dailyTaskHistory`, `achievementUnlockDates` e `collectiblesData`; `ministry` preserva `giftAssessmentAnswers`; `library` guarda `christianFormationDiary` estritamente sob `isOwner(uid)`).
- `/admins/{uid}`: Autoridade administrativa e papéis RBAC em 6 perfis (`super_admin`, `users_admin`, `content_admin`, `analytics_admin`, `support_admin`, `operations_admin`, gravável apenas por Super Admin ou servidor).
- `/admin_interventions/{uid}`: Intervenções auditadas por usuário (conquista manual, ajuste de XP, suspensão/reativação e histórico), restritas a administradores e leitura própria do usuário.
- `/admin_error_logs/{errorId}`: Ocorrências técnicas sanitizadas (tokens/e-mails redigidos) com triagem administrativa (`open` | `analyzing` | `resolved`).
- `/user_recognitions/{uid}`: Conquistas especiais de comunidade/desenvolvimento auditadas por administradores.
- `/public_meta/app_config`: Configuração global única (documento estritamente travado para `app_config`, sem `list`/`delete`: manutenção, banner, bloqueio de traduções e escopos, `moduleStates`, `contentStatusOverrides`, `platformSettings`, diagnósticos).
- `/analytics_user_daily/{YYYY-MM-DD}_{uid}`: Resumo diário compacto de analytics por módulo (zero PII, sem diário privado; `schemaVersion: 2` com `sessionsStarted`, `sessionsEnded`, `userReturnedCount` e preservação sem mutação de docs legados `v1`; listagem restrita a `isAdmin()` com `limit <= 200`).
- `/admin_logs/{docId}`: Logs administrativos append-only com snapshots reversíveis e justificativa (leitura/criação apenas para `isAdmin()`, ID validado).
- `/admin_reports/{docId}`: Histórico append-only de relatórios exportados (PDF, XLSX, CSV, JSON e pacote ChatGPT ZIP) com schema validado (`limit <= 50`, sem `update`).
- `/admin_expenses/{expenseId}`: Lançamentos manuais de planejamento financeiro (`entryKind`: `despesa` | `investimento` | `receita`, BRL/USD, categoria, periodicidade, status), sem cobrança/pagamento real, leitura para `super_admin`/`operations_admin`/`analytics_admin` e escrita apenas para `super_admin`/`operations_admin` (`limit <= 150`).
- `/admin_finance_config/budget_settings`: Documento único travado com orçamento mensal/anual configurado, taxa de câmbio USD/BRL e confirmações explícitas `noExpensesConfirmed`, `noRevenueConfirmed` e `recordsVerifiedUpToIso` (impedindo exibir `R$ 0` como `REAL` sem confirmação).
- `/admin_simulations/{simulationId}`: Simulações estratégicas 100% isoladas de produção (crescimento/infra, cenários financeiros `conservador`/`moderado`/`otimista`/`personalizado` e monetização futura), acessíveis apenas por papéis autorizados (`limit <= 50`).
- `/admin_roadmap/{taskId}`: Tarefas do roadmap estratégico em prioridades `P0`–`P4` nas 9 frentes com `justification`, `completionCriteria` e `validationEvidence` obrigatória (bloqueio duro em UI, serviço e `firestore.rules` impedindo `status == 'concluida'` sem evidência validada; `limit <= 100`).
- `/admin_data/{docId}`: Dados administrativos internos restritos a Super Admin com schema validado (`limit <= 20`).
- `/leaderboard_entries/{entryId}`: Ranking público Top 100 sem PII com exigência de e-mail verificado e validação anti-fraude de XP em leitura única.
- `/test/connection`: Sonda leve de conectividade para usuários autenticados.

---

## 2. Dossiê Individual dos Módulos (Inventário Real)

Cada módulo abaixo descreve identificação, funcionalidades reais, funcionamento técnico, integrações existentes, estado atual e pontos de atenção.

1. **Autenticação e Pré-Login** (`PreAuthConsentGate.tsx`, `AuthScreen.tsx`, `cookieConsent.ts`, `firebase.ts`)
   - *Fluxo:* Consentimento de cookies → Termos de Uso → Login Google (`signInWithPopup`) exigindo `emailVerified === true`.
   - *Estado:* Implementada e funcional.
   - *Atenção:* Pop-up depende do domínio autorizado no Firebase Console e cabeçalho COOP na Vercel.

2. **Página Inicial (Dashboard) & Notificações** (`Dashboard.tsx`, `NotificationsCenter.tsx`, `notificationsEngine.ts`, `notificationPrefs.ts`)
   - *Funcionalidades:* Saudação, resumo de rank/XP/ofensiva, Tarefas Diárias iniciando com 3 metas calmas (`Oração do Dia`, `Provérbios do Dia`, `Pergunta do Dia`) e assistente em 3 passos com `focusInterests`, `Estudo Essencial` adaptado ao vivo, leitura do dia e central de notificações configurável (frequência, agrupamento, horário silencioso e filtros por categoria).
   - *Integrações:* XP, níveis, conquistas, Formação Cristã, Colecionáveis, Trilha Adaptativa e navegação geral.
   - *Estado:* Implementada e funcional (refinada na v0.4.8).

3. **Bíblia Sagrada e Sistema de Tradução** (`BibleModule.tsx`, `src/engine/bibleLibrary.ts`)
   - *Funcionalidades:* 66 livros, 21 traduções baixadas sob demanda (KJA padrão) via jsDelivr / GitHub Raw com cache público em IndexedDB, modo carrossel, destaques, notas, favoritos, marcadores e popovers.
   - *Controle Administrativo:* Respeita `/public_meta/app_config.translationsEnabled`; quando bloqueado, impede novos `fetch()` externos preservando traduções já salvas em cache.
   - *Estado:* Implementada e funcional.

4. **Escola Bíblica — Antigo Testamento (`escola_at`)** (`OTBibleSchoolModule.tsx`, `OTStudyReaderModal.tsx`, `QuickStudiesModal.tsx`, `LessonPlayerShell.tsx`, `schoolRecommendations.ts`, `src/data/otStudies/`)
   - *Funcionalidades:* Módulo independente cobrindo os 39 livros do AT em 5 divisões com 298 estudos (4–16/livro) em player progressivo unificado, card de foco com recomendação adaptativa, barra limpa de 3 ações (`Escolher outro livro`, `Informações sobre {Livro}` abrindo `Livros Bíblicos` e `Estudos rápidos (X/50)`), conclusão explícita com 3 ações (`Revisar estudo`, `Concluir estudo e voltar`, `Próximo estudo`), retomada isolada por `(uid, profileSlot)`, pontes canônicas com o NT e quiz com "Não sei".
   - *Integrações:* XP verificado (`studyXp.ts`, `xpRewardMatrix.ts`, `XP_RULE_VERSION = 0.4.0`), 5 conquistas de Estudos Rápidos AT, personagens, termos e Atlas.
   - *Estado:* Implementada e funcional (39/39 livros na faixa recomendada; aguardando revisão editorial humana final).

5. **Escola Bíblica — Novo Testamento (`escola_nt`, alias `escola`)** (`BibleSchoolModule.tsx`, `StepLessonPlayer.tsx`, `QuickStudiesModal.tsx`, `LessonPlayerShell.tsx`, `schoolRecommendations.ts`, `ntLessonMigration.ts`, `src/data/ntCurriculumData.ts`)
   - *Funcionalidades:* Módulo independente cobrindo os 27 livros do NT em 5 divisões com 170 estudos orgânicos (3–10/livro, eliminando a grade fixa anterior de 8 lições), alinhamento idêntico à entrada do AT (recomendação adaptativa, `Escolher outro livro`, `Informações sobre {Livro}` e `Estudos rápidos (X/50)` com 50 Estudos Rápidos do NT), conclusão explícita com 3 ações, migração automática de IDs legados preservando 100% do progresso e quiz com "Não sei".
   - *Estado:* Implementada e funcional (27/27 livros na faixa recomendada; aguardando revisão editorial humana final).

6. **Livros Bíblicos** (`BooksModule.tsx`, `src/data/booksData.ts`, `src/data/booksEnrichment.ts`, `src/data/booksAtEnrichment.ts`)
   - *Funcionalidades:* Panorama dos 66 livros em 4 abas (`Visão Geral`, `Cristo & Mensagem`, `Guia & Curiosidade`, `Temas & Personagens`), filtros AT/NT e pontes diretas para leitura na Bíblia e estudo nas Escolas AT/NT (sem duplicar o catálogo de estudos do AT).
   - *Estado:* Implementada e funcional.

6. **Personagens Bíblicos** (`CharactersModule.tsx`, `src/data/charactersData.ts`, `src/utils/characterProgress.ts`)
   - *Funcionalidades:* 120 personagens do AT/NT padronizados com ID canônico (`ch-*`), conclusão idempotente uniforme (`+8 XP`), reparo automático de aliases legados (incluindo `ch-maria-mae` / Maria, mãe de Jesus), histórico unificado e compartilhamento visual Navy & Gold.
   - *Integrações:* Estudos AT, Atlas, Termos, XP verificado e reconciliação automática.
   - *Estado:* Implementada e funcional (padronizada na v0.5.0).

7. **Glossário e Termos Teológicos** (`TermsModule.tsx`, `src/data/glossaryData.ts`)
   - *Funcionalidades:* 161 termos com originais hebraico/aramaico/grego, transliteração, contexto e relações doutrinárias.
   - *Integrações:* `RichBibleText` popovers, Perspectivas e Estudos AT.
   - *Estado:* Implementada e funcional.

8. **Atlas Bíblico** (`AtlasModule.tsx`, `src/data/atlasData.ts`, `src/data/atlasExtra.ts`, `src/utils/atlasUtils.ts`)
   - *Funcionalidades:* 118 localidades e 28 rotas, mapa SVG interativo sem APIs pagas, coordenadas reais, certeza arqueológica, filtros por período/região/categoria e links cruzados.
   - *Estado:* Implementada e funcional.

9. **Laboratório Bíblico** (`BibleLabModule.tsx`, `src/data/bibleLabData.ts`, `src/data/bibleLabExtra.ts`)
   - *Funcionalidades:* 30 estudos únicos AT/NT + 4 ferramentas práticas: Estudo Estruturado, Comparar Passagens, Conexões Bíblicas e Revisão Prática (quiz com "Não sei").
   - *Estado:* Implementada e funcional.

10. **Perspectivas Teológicas** (`TheologyModule.tsx`, `src/data/theologicalPerspectivesExtra.ts`)
    - *Funcionalidades:* 30 temas comparativos entre tradições cristãs lado a lado, destacando claramente a referência editorial Batista Pentecostal, consenso, divergências, representantes históricos e links cruzados.
    - *Estado:* Implementada e funcional.

11. **Bibliomancia (Leitura Reflexiva — 400 Versículos)** (`BibliomancyModule.tsx`, `bibliomancyData.ts`, `bibliomancyContextBase.ts`, `bibliomancyExpansionOT.ts`, `bibliomancyExpansionNT.ts`)
    - *Funcionalidades:* Catálogo unificado com exatamente `400` versículos distintos (`204` AT + `196` NT) cobrindo todos os `66` livros da Bíblia e `20` temas (sem duplicidades), cada um com `Contexto da passagem`, reflexão bíblica fiel ao contexto, conexão com Cristo, aplicação prática, exibição na tradução bíblica ativa do usuário, sorteio não repetitivo com aba `"Recentes"`, enquadramento estritamente reflexivo (sem adivinhação) e ações salvar/aplicar/compartilhar (limite Firestore elevado para `400`).
    - *Estado:* Implementada e funcional (expandida na v0.5.2).

12. **Salmo do Dia e Orações** (`PrayersModule.tsx`)
    - *Funcionalidades:* Biblioteca com 600+ orações temáticas e registro diário do Salmo do Dia.
    - *Estado:* Implementada e funcional.

13. **Provérbios (31 dias × 3 Perspectivas Distintas)** (`ProverbsModule.tsx`, `proverbsData.ts`, `proverbsPerspectivesPartA.ts`, `proverbsPerspectivesPartB.ts`, `proverbsPerspectives.ts`, `ShareStudyModal.tsx`)
    - *Funcionalidades:* Leitura diária sincronizada ao dia do mês com destaque sutil de "Provérbio de Hoje", `93` perspectivas únicas e aprofundadas (`3` lentes genuinamente distintas por capítulo: `Espiritual e Teológica`, `Humana e Comportamental` e `Prática e Aplicação Pessoal`), `0` sobreposições de versículos no mesmo capítulo, nota de contexto no capítulo (`contextNote`), referência bíblica complementar clicável (`crossRef`), leitura integral, seletor limpo de capítulos 1–31, ergonomia Android (`>= 44px`), marcação de conclusão e compartilhamento visual.
    - *Estado:* Implementada e funcional (aprofundada na v0.5.2).

14. **Quizzes e Tarefas Diárias** (`QuizModule.tsx`, `QuizResultModal.tsx`, `challengeEngine.ts`)
    - *Funcionalidades:* Quiz adaptativo, Verdadeiro/Mito e Flashcards baseados apenas no histórico real, preservando **"Não sei"** separadamente dos erros e com retomada de partida.
    - *Estado:* Implementada e funcional.

15. **XP, Níveis, Ranks e Conquistas** (`AchievementsModule.tsx`, `AdaptiveModule.tsx`, `studyXp.ts`, `achievementsData.ts`)
    - *Funcionalidades:* 8 ranks invertidos (8 → 1), anti-farming com `rewardedActionIds`, 340 conquistas (incluindo 10 de Estudos Rápidos, 10 verificadas de comunidade, 16 de Formação Cristã e 6 de Colecionáveis) em 15 categorias recolhíveis com raridade, modal individual com data real de desbloqueio (`achievementUnlockDates`), critério e progresso (`unlockedAchievementIds` limitado a `400`).
    - *Estado:* Implementada e funcional.

16. **Ranking Global Top 100** (`LeaderboardSection.tsx`, `leaderboardService.ts`)
    - *Funcionalidades:* Lista pública sem PII com opção anônima e validação de XP no Firestore.
    - *Estado:* Implementada e funcional.

17. **Perfil e Meus Salvos** (`ProfileModule.tsx`, `SavedLibrarySection.tsx`, `src/utils/savedItems.ts`)
    - *Funcionalidades:* Estatísticas reais, gestão de identidade e centralização de salvos (favoritos, notas, destaques, marcadores, descobertas).
    - *Estado:* Implementada e funcional.

18. **Pregação, Oratória, Idiomas Originais, Dons e Mundo Bíblico** (`PreacherModule.tsx`, `OratoryModule.tsx`, `LanguagesModule.tsx`, `GiftsModule.tsx`, `WorldModule.tsx`)
    - *Estado:* Implementadas e funcionais (`Mundo Bíblico` com 10 domínios culturais; `Dons` redesenhado em 3 etapas progressivas cobrindo 5 categorias × 37 fichas × 7 seções em 6 passos com ponte para `Afinidades` em Formação Cristã).

19. **Formação Cristã (`formacao_crista`) & Afinidades de Serviço** (`ChristianFormationModule.tsx`, `christianFormationData.ts`, `studyReturnContext.ts`, `suspendedActivities.ts`, `giftsData.ts`)
    - *Funcionalidades:* 10 jornadas progressivas livremente exploráveis e 6 categorias totalizando 49 temas biblicamente fundamentados em 5 etapas, persistência de etapa/status (`topicStates`), navegação multi-salto com retorno exato ao estudo de origem (`StudyReturnOrigin` + `SuspendedActivityDock`), seção `"Continue sua formação"`, diário evolutivo estritamente privado (`isOwner(uid)` apenas), metas pessoais, aba `Afinidades`, compartilhamento visual público (sem dados privados), XP idempotente e 16 conquistas próprias.
    - *Estado:* Implementada e funcional (continuidade corrigida e consolidada na v0.5.0).

20. **Colecionáveis (`colecionaveis`)** (`CollectiblesModule.tsx`, `collectiblesRegistry.ts`, `collectiblesMigration.ts`)
    - *Funcionalidades:* Hub central exclusivo dos 203 flashcards (161 do Glossário `col:term:*` + 42 dos Quizzes `col:quiz:*`) após remoção de gestão duplicada em `TermsModule.tsx` e `QuizModule.tsx`, com migração automática idempotente preservando campos legados, toast discreto ao desbloquear na leitura/quiz, revisão espaçada leve, conquistas dedicadas e categorias futuras preparadas.
    - *Estado:* Implementada e funcional (centralização definitiva concluída na v0.4.8).

21. **Tarefas Diárias Personalizáveis (3 Iniciais → 14 Módulos)** (`dailyGoals.ts`, `Dashboard.tsx`, `App.tsx`)
    - *Funcionalidades:* Rotina inicial calma com exatamente 3 tarefas (`Oração do Dia`, `Provérbios do Dia`, `Pergunta do Dia`), assistente em 3 passos com `focusInterests`, personalização para 14 módulos reais, atualização automática parcial/concluída, histórico de 30 dias, adaptação de `Estudo Essencial` e `Trilha da História` e política `DAILY_TASK_XP_POLICY = 'module_only'` (zero XP duplicado).
    - *Estado:* Implementada e funcional (refinada na v0.4.8).

22. **Configurações** (`SettingsModule.tsx`, `notificationPrefs.ts`)
    - *Funcionalidades:* Preferências de leitura, tema, sons, configurações completas de notificações internas (frequência, horário silencioso e filtros por categoria), tradução padrão, privacidade LGPD, teste de conexão e atalho discreto **"Administração do Tevok"** ao final da página (visível apenas para `isAdmin === true`).
    - *Estado:* Implementada e funcional.

23. **Central Administrativa (14 Áreas) & Analytics Completo** (`AdminPanelModule.tsx`, `src/components/admin/*`, `adminAccess.ts`, `adminConfigService.ts`, `adminManagementService.ts`, `adminIntegrityRepair.ts`, `adminExports.ts`, `xlsxGenerator.ts`, `analyticsService.ts`, `analyticsAggregation.ts`, `runtimeLogger.ts`, `adminIntegrity.ts`)
    - *Funcionalidades:* Centro de comando responsivo (Desktop + Mobile) com **14 áreas** (`Visão Geral`, `Usuários`, `Analytics`, `Módulos`, `Conquistas e XP`, `Tarefas e Jornadas`, `Colecionáveis`, `Traduções`, `Conteúdos`, `Notificações`, `Diagnósticos`, `Logs e Auditoria`, `Configurações` e `Relatórios e Exportações`), RBAC em 6 papéis, Busca Global `Ctrl+K`, Modo Simulação (`dry-run`), intervenções idempotentes em usuários sem digitar UIDs, reparo guiado de integridade, reversão de ações com justificativa, Analytics `24h`/`7d`/`30d`/`90d`/`all` com gráficos, governança real de módulos/traduções e 15 relatórios exportáveis em **PDF, XLSX, CSV e JSON** mantendo isolamento estrito LGPD (zero diário privado/PII).
    - *Estado:* Implementada e funcional (v0.4.9).

24. **Instalação PWA, Editor Inteligente de Compartilhamento e Conectividade** (`usePWA.ts`, `pwaManager.ts`, `ShareStudyModal.tsx`, `shareCardCanvas.ts`, `shareCardModel.ts`, `connectivityMonitor.ts`, `ConnectionFailureScreen.tsx`)
    - *Funcionalidades:* PWA standalone conectado (esquema `v12`), monitoramento real de conectividade e Editor Inteligente de Compartilhamento 100% local (sem IA nem APIs externas) em 3 etapas progressivas com 3 formatos (`1:1`, `9:16`, `4:5`), 4 modelos oficiais Tevok (`Clássico Navy & Gold`, `Minimalista`, `Destaque Versículo`, `Contemplativo`), personalização contextual apenas com campos reais, edição não destrutiva, separação Imagem vs Texto limpo e descrição opcional desmarcada por padrão — integrado a 13 módulos sem expor dados privados.
    - *Estado:* Implementada e funcional (esquema `v12`, v0.5.2).

25. **App Check e Cloud Functions v2** (`src/services/firebase.ts`, `functions/`)
    - *Estado:* Implementada, mas parcialmente funcional (aguardando chave reCAPTCHA v3 no Console Firebase e plano Blaze para Cloud Functions remotas).

---

## 3. Mapeamento de Funcionalidades Repetidas

| Área | Arquivos envolvidos | Diagnóstico | Recomendação |
| :--- | :--- | :--- | :--- |
| **Salvamento / Favoritos** | `favorites`, `bookmarks`, `bibliomancySavedIds`, `savedDiscoveries`, `savedItems` (`savedItems.ts`) | Estruturas legadas distintas coexistem com a lista unificada `savedItems` para retrocompatibilidade. | Unificar gradualmente sob um adaptador único mantendo migração de leitura. |
| **Histórico de leitura / atividade** | `readingHistory`, `activeStudyDates`, `xpHistory`, `rankHistory`, `attempts`, `learningTimeline.ts` | Camada unificada limitada (`<= 120` eventos) implementada na v0.3.0 sem quebrar arrays legados nem regras Firestore. | Consolidada via `LearningTimelinePanel.tsx`. |
| **Busca e filtros sem acento** | `src/utils/textSearch.ts` (novo na v0.3.0) | Utilitário central criado (`normalizeSearchText`, `slugifySearchId`, `matchesSearchQuery`). | Migrar gradualmente os módulos legados restantes. |
| **Lógica de conclusão / XP** | `studyXp.ts`, `xpRewardMatrix.ts`, `useStudyRewards.ts` | Matriz central de XP (`0.3.0`) e hook reutilizável criados preservando todo histórico anterior. | Estender uso aos callbacks restantes em `App.tsx`. |
| **Estruturas de cards / carrosséis / modais** | `ModalShell.tsx`, `FilterStrip.tsx`, `TimeWindowSelector.tsx`, `LessonStandardBlocks.tsx` | Primitivos compartilhados criados na v0.3.0 com identidade Navy & Gold. | Expandir adoção nos demais módulos. |
| **Carregamento de traduções** | `src/engine/bibleLibrary.ts` | Serviço único real (não há duplicação de API). | Manter centralizado; agora controlado por `/public_meta/app_config`. |

---

## 4. OPORTUNIDADES DE REORGANIZAÇÃO E REDISTRIBUIÇÃO DE FUNCIONALIDADES

> **Importante:** Nenhuma reorganização estrutural abaixo foi executada automaticamente nesta atualização. Elas estão documentadas para análise e aprovação futura.

1. **Modularizar `src/App.tsx` (4.300+ linhas):** extrair controladores de sessão/auth, sincronização, recompensas/XP e roteamento de módulos para hooks dedicados (`useAuthSession`, `useAppSync`, `useModuleRouter`).
2. **Utilitário único de busca e normalização:** centralizar normalização de acentos e busca textual em um único helper compartilhado.
3. **Unificar `savedItems` como índice primário:** criar migração gradual que mantenha leitura de `favorites`/`bookmarks` antigos sem duplicar lógica nas telas.
4. **Primitivos de UI reutilizáveis:** extrair shell de modal acessível (Escape, lock de scroll, portal) e barra de filtros rolável para eliminar estilos repetidos.
5. **Segurança e observabilidade de produção:** ativar App Check (reCAPTCHA v3), configurar domínios autorizados na Vercel/Firebase e revisar formalmente os documentos LGPD antes de escala pública.

---

## 5. Auditoria Curricular dos 66 Livros (v0.4.2)

> **Nota de honestidade editorial:** Nenhuma cobertura é declarada como 100% antes de revisão teológica e pedagógica humana completa (teto técnico automático de `96%`). Na v0.4.2, a distribuição uniforme artificial de `8` lições fixas nos 27 livros do NT foi definitivamente corrigida: livros curtos de 1 capítulo (`Filemom`, `2 João`, `3 João`, `Judas`) foram consolidados em `3` sessões densas e livros extensos (`Mateus`, `Lucas`, `João`, `Atos`, `Romanos`, `1 Coríntios`, `Apocalipse`) foram expandidos para `10` estudos inéditos, com migração automática de IDs legados (`ntLessonMigration.ts`) preservando integralmente progresso e XP. Todos os `66/66` livros estão dentro da faixa recomendada.

- **Totais verificados no código:** `66` livros (`39` AT / `27` NT) · `468` aulas (`298` AT / `170` NT orgânicos, `3–10`/livro no NT e `4–16`/livro no AT) + `100` Estudos Rápidos (`50` AT + `50` NT)
- **Referências bíblicas válidas:** `468 / 468` nas escolas + `100 / 100` nos Estudos Rápidos (`0` inválidas)
- **Duplicatas:** `0` IDs duplicados · `0` títulos duplicados
- **Padrão pedagógico oficial TEVOK:** `Conhecer → Compreender → Interpretar → Relacionar → Aplicar → Ensinar`
- **Progressão verificável:** `8` etapas (`ETAPA 1`–`ETAPA 8`) coexistindo com os `8` Ranks invertidos (`8 → 1`), `310` conquistas (limite Firestore `400`) e matriz central de XP (`xpRewardMatrix.ts`, `ruleVersion: '0.4.0'`)

| Livro | Test. | Divisão | Cap. | Aulas (Rec.) | Temas | Passagens | Contexto | Teologia | Geral | Status | Lacunas |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| Mateus | NT | Evangelhos | 28 | 10 (8–12) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Marcos | NT | Evangelhos | 16 | 8 (6–10) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Lucas | NT | Evangelhos | 24 | 10 (8–12) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| João | NT | Evangelhos | 21 | 10 (8–12) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Atos | NT | História | 28 | 10 (8–12) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Romanos | NT | Cartas Paulinas | 16 | 10 (6–10) | 95% | 95% | 91% | 92% | 93% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 1 Coríntios | NT | Cartas Paulinas | 16 | 10 (6–10) | 95% | 95% | 91% | 92% | 93% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 2 Coríntios | NT | Cartas Paulinas | 13 | 7 (6–10) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Gálatas | NT | Cartas Paulinas | 6 | 6 (4–8) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Efésios | NT | Cartas Paulinas | 6 | 6 (4–8) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Filipenses | NT | Cartas Paulinas | 4 | 5 (3–5) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Colossenses | NT | Cartas Paulinas | 4 | 5 (3–5) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 1 Tessalonicenses | NT | Cartas Paulinas | 5 | 5 (4–8) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 2 Tessalonicenses | NT | Cartas Paulinas | 3 | 4 (3–5) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 1 Timóteo | NT | Cartas Paulinas | 6 | 6 (4–8) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 2 Timóteo | NT | Cartas Paulinas | 4 | 5 (3–5) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Tito | NT | Cartas Paulinas | 3 | 4 (3–5) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Filemom | NT | Cartas Paulinas | 1 | 3 (2–4) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Consolidado em 3 sessões densas na v0.4.2 com migração segura; aguardando revisão humana final. |
| Hebreus | NT | Cartas Gerais | 13 | 8 (6–10) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Tiago | NT | Cartas Gerais | 5 | 5 (4–8) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 1 Pedro | NT | Cartas Gerais | 5 | 5 (4–8) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 2 Pedro | NT | Cartas Gerais | 3 | 4 (3–5) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 1 João | NT | Cartas Gerais | 5 | 5 (4–8) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 2 João | NT | Cartas Gerais | 1 | 3 (2–4) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Consolidado em 3 sessões densas na v0.4.2 com migração segura; aguardando revisão humana final. |
| 3 João | NT | Cartas Gerais | 1 | 3 (2–4) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Consolidado em 3 sessões densas na v0.4.2 com migração segura; aguardando revisão humana final. |
| Judas | NT | Cartas Gerais | 1 | 3 (2–4) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Consolidado em 3 sessões densas na v0.4.2 com migração segura; aguardando revisão humana final. |
| Apocalipse | NT | Profecia | 22 | 10 (8–12) | 94% | 95% | 90% | 90% | 92% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Gênesis | AT | Pentateuco | 50 | 16 (14–18) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Êxodo | AT | Pentateuco | 40 | 14 (10–15) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Levítico | AT | Pentateuco | 27 | 8 (8–12) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Confirmar revisão editorial dedicada de pureza ritual, sacerdócio e festas de Levítico 23. |
| Números | AT | Pentateuco | 36 | 10 (10–15) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Deuteronômio | AT | Pentateuco | 34 | 10 (8–12) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Josué | AT | Históricos | 24 | 8 (8–12) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Juízes | AT | Históricos | 21 | 8 (8–12) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Rute | AT | Históricos | 4 | 4 (3–5) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 1 Samuel | AT | Históricos | 31 | 10 (8–12) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 2 Samuel | AT | Históricos | 24 | 10 (8–12) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 1 Reis | AT | Históricos | 22 | 9 (8–12) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 2 Reis | AT | Históricos | 25 | 9 (8–12) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 1 Crônicas | AT | Históricos | 29 | 8 (8–12) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| 2 Crônicas | AT | Históricos | 36 | 10 (10–15) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Esdras | AT | Históricos | 10 | 5 (4–8) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Neemias | AT | Históricos | 13 | 6 (6–10) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Ester | AT | Históricos | 10 | 5 (4–8) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Jó | AT | Poéticos | 42 | 10 (10–15) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Salmos | AT | Poéticos | 150 | 16 (14–20) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Ampliar classificação por gêneros (lamento, hino, sabedoria, realeza e imprecação). |
| Provérbios | AT | Poéticos | 31 | 8 (8–12) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Eclesiastes | AT | Poéticos | 12 | 6 (6–10) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Cânticos | AT | Poéticos | 8 | 4 (4–8) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Isaías | AT | Profetas Maiores | 66 | 14 (14–18) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Revisar transições entre capítulos 1–39, 40–55 e 56–66 com notas de interpretação. |
| Jeremias | AT | Profetas Maiores | 52 | 14 (14–18) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Lamentações | AT | Profetas Maiores | 5 | 4 (4–8) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Ezequiel | AT | Profetas Maiores | 48 | 10 (10–15) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Daniel | AT | Profetas Maiores | 12 | 8 (6–10) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Oséias | AT | Profetas Menores | 14 | 6 (6–10) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Joel | AT | Profetas Menores | 3 | 4 (3–5) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Amós | AT | Profetas Menores | 9 | 5 (4–8) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Obadias | AT | Profetas Menores | 1 | 4 (2–4) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Jonas | AT | Profetas Menores | 4 | 4 (3–5) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Miqueias | AT | Profetas Menores | 7 | 5 (4–8) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Naum | AT | Profetas Menores | 3 | 4 (3–5) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Habacuque | AT | Profetas Menores | 3 | 4 (3–5) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Sofonias | AT | Profetas Menores | 3 | 4 (3–5) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Ageu | AT | Profetas Menores | 2 | 4 (3–5) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Zacarias | AT | Profetas Menores | 14 | 6 (6–10) | 88% | 95% | 92% | 84% | 90% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |
| Malaquias | AT | Profetas Menores | 4 | 4 (3–5) | 96% | 95% | 92% | 92% | 94% | IMPLEMENTADO | Aguardando validação editorial humana final para certificação de 100%. |

---

## 6. Dossiê Educacional Geral — Visão, Módulos, Jornadas e Regras de Progressão (v0.5.3)

### 6.1. Visão Geral e Proposta Educacional
O **Tevok** (`Te` · Teologia, `Vo` · Voz e Vida, `K` · Foco e Rocha) é um ambiente digital de formação bíblica, teológica, devocional e ministerial em português. Sua proposta pedagógica se organiza em seis movimentos contínuos: **Conhecer → Compreender → Interpretar → Relacionar → Aplicar → Ensinar**, conciliando rigor bíblico, acessibilidade para iniciantes e profundidade progressiva para líderes, professores e pregadores.

### 6.2. Mapa Pedagógico dos Módulos e Recursos (v0.5.3)

| Módulo / Página | Objetivo Pedagógico | Estrutura, Jornadas e Exercícios | Recompensas & Integrações |
| :--- | :--- | :--- | :--- |
| **Página Inicial (`Dashboard`)** | Rotina calma, retomada imediata e metas diárias personalizadas. | Começa com 3 metas essenciais (Oração, Provérbios, Pergunta do Dia), expansível até 14 módulos; interesses (`focusInterests`) adaptam recomendações. | Integração com tarefas diárias (`module_only`, sem XP duplicado), notificações internas e `SuspendedActivityDock`. |
| **Bíblia Sagrada (`BibleModule`)** | Leitura diária confortável em 21 traduções em português (KJA padrão). | 66 livros, modo leitura/carrossel, destaques, notas pessoais, popovers de glossário, personagens e línguas originais. | Cache IndexedDB separado, controle global de traduções, XP de capítulos lidos e Editor de Compartilhamento. |
| **Escola Bíblica AT & NT (`OTBibleSchoolModule`, `BibleSchoolModule`)** | Estudo sistemático de todos os 66 livros sem lacunas nem artificialidade. | `298` estudos AT (`39` livros) + `170` estudos orgânicos NT (`27` livros) + `100` Estudos Rápidos em 5 etapas (`50` AT + `50` NT) no player compartilhado `LessonPlayerShell`. | XP verificado com reconciliação idempotente (`quickStudyReconciliation.ts`), retomada por `(uid, slot)` e conquistas por testamento. |
| **Formação Cristã (`ChristianFormationModule`)** | Amadurecimento do caráter cristão, ética bíblica e prática diária. | `10` jornadas livres, `6` categorias e `49` temas em 5 etapas + diário evolutivo estritamente privado (`isOwner`) + metas pessoais + aba Afinidades de Serviço. | `topicStates` contínuo, retorno multi-salto (`StudyReturnOrigin`), `16` conquistas e bloqueio contra conclusão prematura. |
| **Central de Revisão Adaptativa (`AdaptiveModule` `trilha` + `adaptiveReviewEngine.ts`)** | Consolidar a memória de longo prazo sobre o que o usuário **realmente estudou**. | Três grupos reais (**Recomendados**, **Pendentes**, **Revisados**) priorizando `"Não sei"`, erros, revisões vencidas e colecionáveis desbloqueados; sessão rápida inline; área separada **Sugestões de aprendizado** para conteúdos inéditos. | Recompensa idempotente `adaptive_review` (`+12 XP` por sessão verificada), atualiza revisão espaçada e conquista `ach-review-session-3`. |
| **Colecionáveis (`CollectiblesModule` + `collectiblesRegistry.ts`)** | Centralizar e revisar flashcards desbloqueados organicamente no estudo. | `203` itens (`161` de Termos + `42` de Quizzes); filtros recolhíveis; desbloqueados abrem a origem exata (`termos` ou `quizzes` na categoria exata) com retorno preservado; bloqueados **nunca vazam conteúdo** e mostram guia + link real de desbloqueio. | Migração automática idempotente, revisão espaçada leve, `3` conquistas e compartilhamento público seguro. |
| **Idiomas Originais (`LanguagesModule` + `originalLanguagesCourse.ts`)** | Introduzir Hebraico, Aramaico e Grego Koiné com rigor metodológico. | Alfabetos completos (`22` letras hebraicas + 5 *sofit*, `24` gregas e guia de Aramaico), gramática com alertas contra falsas etimologias, comparações de tradução, **12 etapas** (`6` Iniciante + `6` Avançado), léxico, flashcards e quiz. | Chaves idempotentes `study:language_stage:<id>` (`+18 XP`), `3` conquistas (`ach-lang-stage-1/6/12`) e léxico preservado (`original_word`). |
| **Pregador (`PreacherModule` + `preacherCourseData.ts`)** | Capacitar pregadores e expositores bíblicos fiéis ao texto. | **Curso em 10 etapas** (chamado, estudo do texto, estrutura, aplicação, comunicação no púlpito, prática) com exercício e atividade de conclusão; Construtor de Sermões com rubrica estrutural ao vivo (`evaluateSermonDraft`); Quiz e ponte para Oratória. | Chaves `study:preacher_stage:<id>` (`+20 XP`), `3` conquistas (`ach-preach-stage-1/5/10`), sermões preservados e ponte direta para Oratória. |
| **Oratória (`OratoryModule` + `oratoryCourseData.ts`)** | Desenvolver comunicação clara, vocalidade, postura e confiança em público. | **Curso em 8 etapas** (clareza, dicção/respiração/ritmo, entonação/pausas/projeção, postura, organização, nervosismo, fala em público, desafios) + painel de evolução (`computeOratoryEvolution`), treinos cronometrados, simulador de aula e ponte para Pregador. | Chaves `study:oratory_stage:<id>` (`+18 XP`), `2` conquistas (`ach-oratory-stage-1/8`) e preservação de treinos/simulações. |
| **Dons Espirituais (`GiftsModule`, `GiftsStepQuiz`, `giftsThemesData.ts`, `giftsFullCatalog.ts`)** | Estudo bíblico individual, progressivo e teologicamente equilibrado sobre cada dom — sem testes diagnósticos. | **4 jornadas bíblicas temáticas** (`1 Co 12:4–11` · 9 dons, `Rm 12:3–8` · 6 dons, `Ef 4:11–16` · 5 dons, `Outros Dons` · 4 dons), **24 páginas individuais em 7 etapas** (1 etapa por vez), **`84` questões contextuais** com explicação e `"Não sei"` separado de erros, quadro em **5 distinções conceituais**, e Fruto/Mordomia/Cenários preservados em gavetas separadas. | Estado `giftsProgress` (bucket `ministry`), chaves `study:gift_study:<id>` (`+12 XP`) e `study:gift_theme:<id>` (`+20 XP`), Revisão Adaptativa (`dons`), `6` conquistas novas (`ach-gift-study-1/5/12/24`, `ach-gift-theme-1/4`) e ponte para Afinidades. |
| **Bibliomancia (`BibliomancyModule`)** | Leitura contemplativa e devocional de versículos com contexto bíblico. | `400` versículos distintos cobrindo todos os `66` livros e `20` temas na tradução ativa, sorteio não repetitivo, aba `Recentes` e aviso discreto **Orientação responsável** (oração, contexto, sabedoria e conselho maduro — nunca decisão isolada). | Salvos/aplicados até `400`, botão "Gerar sermão", leitura do capítulo completo e Editor de Compartilhamento. |
| **Provérbios, Orações, Laboratório, Perspectivas, Atlas, Mundo, Personagens & Termos** | Profundidade bíblica, cultural, geográfica, histórica e devocional interligada. | Provérbios (`31` cap. × `3` perspectivas realmente distintas = `93`), `600+` Orações, Laboratório (`102` estudos), Perspectivas (`42`), Atlas (`118` locais / `28` rotas), Mundo (`10` domínios), Personagens (`120` padronizados), Termos (`161`). | Rede contextual clicável (`RichBibleText`), XP verificado por item, Histórico Unificado e Compartilhamento em 13 módulos. |
| **Ranking & Conquistas (`LeaderboardSection`, `AchievementsModule`)** | Engajamento saudável, transparência de evolução e reconhecimento real. | Ranking Top 100 com Pódio visual Top 3, botão `"Minha posição"` e filtro local recolhível (**0 leituras extras no Firestore**); Conquistas com **356 medalhas** (`356/400`), filtros/destaques recolhíveis por ícone e modal individual com data real. | Validação anti-fraude contra XP do perfil, até 4 destaques públicos e `/user_recognitions/{uid}` para comunidade. |

### 6.3. Relacionamentos Entre Módulos e Continuidade
- **Pregador ↔ Oratória:** papéis complementares sem duplicação — `Pregador` foca em fidelidade exegética, estrutura homilética e aplicação pastoral; `Oratória` foca em técnica vocal, dicção, respiração, postura, clareza e controle do nervosismo, com pontes contextuais bilaterais.
- **Colecionáveis ↔ Termos / Quizzes / Revisão:** todo card desbloqueado aponta para o conteúdo exato de origem e registra `StudyReturnOrigin` para volta imediata; cartões revisados alimentam a Central de Revisão Adaptativa.
- **Dons Espirituais ↔ Formação Cristã & Revisão Adaptativa:** cada um dos 24 dons possui página própria em 7 etapas e alimenta diretamente a Central de Revisão Adaptativa (incluindo questões marcadas como `"Não sei"`), enquanto a reflexão de afinidades pessoais de serviço permanece na aba dedicada de Formação Cristã, mantendo Dons Espirituais livre de testes diagnósticos automáticos.

### 6.4. Regras de Progressão, XP, Segurança e Controle Administrativo
- **Idempotência de XP:** todas as etapas verificadas (`language_stage`, `preacher_stage`, `oratory_stage`, `gifts_stage`, `gift_study`, `gift_theme`, `adaptive_review`) usam chaves canônicas `study:{categoria}:{itemId}` dentro de `rewardedActionIds` (limite Firestore `2.500`), impossibilitando ganho duplicado ou perda de progresso legítimo.
- **Teto de Conquistas:** `356` conquistas ativas, mantendo margem segura abaixo do teto `400` definido em `firestore.rules`.
- **Governança Administrativa:** Central Administrativa em 14 áreas com RBAC de 6 papéis, dry-run, logs append-only, controle global de módulos/traduções/manutenção (`/public_meta/app_config`), exportação em 4 formatos (PDF/XLSX/CSV/JSON) e isolamento estrito LGPD (diário privado e PII inacessíveis ao painel admin).

### 6.5. Histórico Resumido de Decisões Educacionais e Arquiteturais
- **v0.3.0 – v0.4.2:** Separação AT/NT, equilíbrio real dos 66 livros (`468` estudos + `100` Estudos Rápidos), padrão em 6 verbos e banco consolidado de `3.155` questões.
- **v0.4.6 – v0.4.9:** Reconciliação de Estudos Rápidos, Formação Cristã (`49` temas), Colecionáveis (`203` flashcards), Tarefas Diárias (`14` módulos), Notificações configuráveis e Central Administrativa em 14 áreas.
- **v0.5.0 – v0.5.2:** Continuidade multi-salto, padronização dos `120` Personagens, Editor Inteligente de Compartilhamento (3 formatos × 4 modelos), endurecimento de `firestore.rules`, aprofundamento de Provérbios (`93` perspectivas distintas) e expansão da Bibliomancia (`400` versículos em `66` livros).
- **v0.5.3:** Central de Revisão Adaptativa baseada apenas em conteúdo estudado, correção integral de Colecionáveis, aprofundamento de Idiomas Originais (`12` etapas), cursos progressivos de Pregador (`10` etapas), Oratória (`8` etapas) e Dons Espirituais (`6` etapas), orientação responsável na Bibliomancia, Pódio Top 3 no Ranking e Conquistas (`350/400`).
- **v0.5.4:** Reconstrução completa de Dons Espirituais em `4` jornadas bíblicas temáticas × `24` páginas individuais em `7` etapas (`84` questões com `"Não sei"` separado, `giftsProgress` no bucket `ministry`, `+6` conquistas → `356/400`) e Auditoria + Correção Geral de Responsividade em todo o aplicativo (`v14`).
- **v0.5.5:** Centralização definitiva do domínio público oficial (`https://tevok.vercel.app`) em `src/config/publicUrls.ts` e expansão unificada do Sistema de Compartilhamento (100% local, zero IA/APIs externas) para `5` arquiteturas visuais oficiais integradas a Conquistas, Cartão de Perfil, Ranking, Cursos, Escolas AT/NT, Formação Cristã, Dons Espirituais, Quizzes e Marcos (`v15`).
- **v0.5.6:** Preferência religiosa cristã opcional em 2 níveis (privada por padrão, isolada pela LGPD no bucket `library`), contextualização cristã recolhível em `7` temas preservando integralmente a doutrina central Batista Pentecostal, convite não bloqueante/adiável/dispensável para perfis existentes, substituição dos emojis por fotos reais de perfil (`ProfileAvatar`, `ProfilePhotoEditor`, recorte quadrado + compressão WebP/JPEG em `/users/{uid}/profile_media/{slot}`), controle independente `"Exibir minha foto no ranking"` e foto opcional nos cartões de Perfil e Ranking (`v16`).
- **v0.5.7:** Limite de conquistas em destaque elevado de `3` para `4` em toda a aplicação, ranking e regras Firestore; reformulação editorial Navy & Gold do cartão compartilhável de perfil (nível/rank central, XP + barra de progresso + XP restante, bloco separado de Ranking Global sem inventar posições e grade `2×2` de até `4` conquistas em `1:1`, `9:16` e `4:5`) e toggles não destrutivos de prévia no `ShareStudyModal` (`v17`).
- **v0.5.8:** Correção definitiva da persistência real de `religiousPreference` e `religiousPromptState` no bucket owner-only `library` (`tevokRepository.ts`), igualdade semântica (`areReligiousPreferencesEqual`), reconhecimento automático de perfis legados (`resolveEffectiveReligiousPromptState`), gating estrito de convite/notificação após `profileLoaded === true` e nova suíte `v058ReligiousPersistence.test.ts` com 9 cenários (`v18`).
- **v0.5.9:** Reformulação completa do sistema de ranks em escada ascendente de `8` categorias × `5` divisões (`Ferro V` → `Mestre I`, `40` faixas, `0` a `220.000+ XP`), migração preguiçosa e idempotente (`rankMigrationVersion = 2`) com aviso único persistido no Firestore (`rankMigrationNotice`), atualização das conquistas de rank (`ach-rank-bronze..ach-rank-mestre` e `ach-estudante-dedicado` em `Ferro IV`), novo visual progressivo Navy & Gold (`RankEmblem.tsx`), correção da ordem do pódio (`1º → 2º → 3º` no mobile e `2º | 1º | 3º` no desktop), normalização em leitura no ranking preservando a fila IndexedDB sem polling e deploy de `firestore.rules` (`v19`).

---

## 7. Reconstrução de Dons Espirituais & Relatório de Auditoria de Responsividade (v0.5.4)

### 7.1. Arquitetura do Novo Módulo Dons Espirituais
- **4 Jornadas Bíblicas Temáticas (`src/data/giftsThemesData.ts`):**
  1. `tema-manifestacao` — *Dons de Manifestação do Espírito* (`1 Coríntios 12:4–11`, `9` dons: `g-sabedoria`, `g-conhecimento`, `g-fe`, `g-curas`, `g-milagres`, `g-profecia`, `g-discernimento`, `g-linguas`, `g-interpretacao`).
  2. `tema-servico` — *Dons de Serviço, Liderança e Edificação* (`Romanos 12:3–8`, `6` dons: `gs-servico`, `gs-ensino`, `gs-exortacao`, `gs-contribuicao`, `gs-lideranca`, `gs-misericordia`, com nota explicativa de referência cruzada para Profecia em `Rm 12:6`).
  3. `tema-ministeriais` — *Dons Ministeriais e Capacitação da Igreja* (`Efésios 4:11–16`, `5` dons: `gm-apostolo`, `gm-profeta`, `gm-evangelista`, `gm-pastor`, `gm-mestre`).
  4. `tema-outros` — *Outros Dons e Manifestações nas Escrituras* (`1 Co 12:28; 1 Pe 4:9–11; 1 Tm 2:1`, `4` dons: `gs-administracao`, `gs-socorro`, `gs-hospitalidade`, `gs-intercessao`, com panorama bíblico sobre `1 Co 7:7` e `1 Pe 4:10–11`).
- **Estrutura de Cada Página Individual (`src/data/giftsFullCatalog.ts`):** exatamente **7 etapas** exibidas uma por vez com barra de progresso discreta e navegação livre sem perda de estado: `1. Introdução e significado`, `2. Base bíblica`, `3. Propósito e edificação`, `4. Como se manifesta na prática`, `5. Equilíbrio, discernimento e cuidados`, `6. Reflexão pessoal (sem diagnóstico automático)` e `7. Mini quiz de fixação` (`3` questões contextuais com explicação imediata e opção `"Não sei — quero aprender agora"`).
- **Separação Conceitual & Salvaguardas Teológicas:** distinção explícita em 5 categorias (*Dons Espirituais × Dons Ministeriais × Habilidades Naturais × Fruto do Espírito × Virtudes Cristãs*), mantendo **Fruto do Espírito (9)**, **Mordomia Bíblica (4)**, **Cenários Práticos (10)** e **Fundamento em 6 pilares** acessíveis em gavetas dedicadas sem jamais misturá-los aos dons. Zero testes diagnósticos automáticos; ensino fiel à soberania do Espírito (`1 Co 12:11`), rejeitando a ideia de adquirir dons apenas por treino.
- **Persistência, Sincronização e Segurança:** estado `giftsProgress` validado em `firestore.rules` (bucket `ministry`: `byGiftId <= 40`, `completedThemeIds <= 12`, `completedThemeQuizIds <= 12`), mesclado em 3 vias por `mergeGiftsProgressStates` (`conflictResolver.ts`), reconciliado com `rewardedActionIds` em `storage.ts` e integrado ao Histórico de Atividades (`origin: 'dons'`) e à Central de Revisão Adaptativa.

### 7.2. Relatório da Auditoria Geral de Responsividade (v0.5.4)
- **Telas e módulos auditados:** telas públicas e de entrada (`AuthScreen`, `PreAuthConsentGate`, `ProfileSelectorScreen`, `ProfileCreationWizard`, `Onboarding`), shell principal (`Layout`, `index.css`, `LessonPlayerShell`), modais e popovers (`ModalShell`, `AppTutorialModal`, `LegalModal`, `QuickStudiesModal`, `RewardModal`, `ShareStudyModal`, `NotificationsCenter`, `QuizResultModal`, `InfoPopover`, `EditProfileModal`), módulos centrais (`Dashboard`, `SchoolHub`, `BibleModule`, `GiftsModule`, `GiftsStepQuiz`, `InlineDomainQuiz`, `QuizModule`, `ProverbsModule`, `BibliomancyModule`, `BibleLabModule`, `TheologyModule`, `OratoryModule`, `PrayersModule`, `SettingsModule`, `ProfileModule`, `CollectiblesModule`, `AchievementsModule`, `AdaptiveModule`, `ChristianFormationModule`) e Central Administrativa (`AdminPanelModule`, `AdminAnalyticsFullTab`, `AdminV040ExpansionTab` e demais abas em `src/components/admin/`).
- **Problemas identificados e correções aplicadas:**
  1. **Overflow horizontal e largura fixa:** substituído `w-screen` por `w-full` em `LessonPlayerShell.tsx` e `.teolearn-modal-viewport` (`src/index.css`); adicionado `overflow-x: clip; max-width: 100%` global em `html, body` e `min-h-[100dvh] overflow-x-clip` em `Layout.tsx`.
  2. **Tela de entrada em celular horizontal (`800×360`) e `320px`:** alterado `h-[100dvh] overflow-hidden` em `AuthScreen.tsx` para `min-h-[100dvh] overflow-y-auto overflow-x-clip`, com `flex-wrap` no rodapé legal para evitar corte de botão ou links.
  3. **Cabeçalho mobile, barra inferior e safe-area (`Layout.tsx` + `index.css`):** compactação segura do cabeçalho em `320px–360px` evitando colisão entre marca, indicador de sincronização e ícones; barra inferior mobile com `pb-safe` (`env(safe-area-inset-bottom)`), rótulos com `truncate` e `text-[10px] min-[360px]:text-[11px]`, modo compacto automático para mobile horizontal (`@media (max-height: 460px) and (orientation: landscape)`) e `scroll-margin-top/bottom` em inputs para teclado virtual.
  4. **Modais e sheets em telas menores (`vh` → `dvh`):** migrados `ModalShell`, `AppTutorialModal`, `LegalModal`, `QuickStudiesModal`, `RewardModal`, `ShareStudyModal`, `NotificationsCenter`, `QuizResultModal`, `InfoPopover` e seletor de versículos em `BibleModule` para `max-h-[*dvh]`, `overscroll-contain`, `pb-safe` e botões de fechamento com alvo mínimo `40×40px`.
  5. **Grades e barras de busca em `320px`:** ajustadas grades estreitas em `BibleModule` (`grid-cols-4 min-[380px]:grid-cols-5 sm:grid-cols-6`), `Onboarding` (`grid-cols-2 sm:grid-cols-4`), `SchoolHub` (`grid-cols-2 min-[380px]:grid-cols-3`), `NotificationsCenter` (`grid-cols-1 min-[360px]:grid-cols-3`), `EditProfileModal` e `ProfileSelectorScreen` (`grid-cols-2 min-[360px]:grid-cols-3`), `AdminAnalyticsFullTab` (`grid-cols-2 min-[360px]:grid-cols-3`), e substituídos `min-w-[180px..200px]` rígidos por `min-w-0 w-full sm:w-auto sm:min-w-[...]` em `BibleLabModule`, `TheologyModule`, `OratoryModule`, `PrayersModule`, `BibleModule` e `AdminAnalyticsFullTab`, além de `break-words` em `InlineDomainQuiz`.
- **Viewports e dispositivos validados:** Desktop grande (`1440×900`), Tablet (`768×1024`), Celular moderno (`390×844`), Android padrão (`360×800`), Android compacto (`320×568`) e Celular horizontal (`800×360`), confirmando zero overflow horizontal (`scrollWidth <= innerWidth`), tipografia legível, navegação fluida e modais inteiramente acessíveis.

---

## 8. Expansão e Centralização do Sistema de Compartilhamento (v0.5.5)

### 8.1. Domínio Público Oficial Centralizado (`src/config/publicUrls.ts`)
- **Fonte única de verdade:** `PUBLIC_APP_ORIGIN = 'https://tevok.vercel.app'` e `PUBLIC_APP_DISPLAY_HOST = 'tevok.vercel.app'`.
- **Desacoplamento de ambiente:** nunca utiliza `window.location.origin` para montar links ou rodapés de cartões, evitando vazamento de `localhost` ou URLs de prévia; caso o Tevok migre para domínio próprio no futuro, basta atualizar um único arquivo.
- **Honestidade de rotas:** `PUBLIC_PROFILE_ROUTE_ENABLED = false` até que exista uma página pública real sem login respaldada por regras Firestore; enquanto isso, o compartilhamento de perfil gera exclusivamente o cartão visual de identidade + link institucional oficial (`https://tevok.vercel.app`) sem simular rotas quebradas.

### 8.2. Arquitetura Unificada (Zero Sistemas Paralelos, Zero IA/APIs Externas)
- **Camada de modelo e construtores (`src/utils/shareCardModel.ts` + `src/utils/shareBuilders.ts`):** amplia o sistema já existente com `5` arquiteturas visuais (`biblical`, `achievement`, `profile`, `ranking` e `progress`), construtores puros dedicados (`buildAchievementShareInput`, `buildAchievementCollectionShareInput`, `buildProfileShareInput`, `buildRankingShareInput`, `buildProgressShareInput`, `buildQuizResultShareInput`, `buildMilestoneShareInput`), métricas selecionáveis no editor (`toggleDraftMetric`) e sanitização contra vazamento de PII (`sanitizePublicText`).
- **Motor visual local em Canvas 2D (`src/utils/shareCardCanvas.ts`):** renderiza em alta resolução os `3` formatos oficiais (`1:1` 1080×1080, `9:16` 1080×1920, `4:5` 1080×1350) × `4` modelos Tevok (`Clássico Navy & Gold`, `Minimalista`, `Destaque Versículo`, `Contemplativo`), com `10` ícones vetoriais próprios, carregamento seguro de foto de perfil com fallback de símbolo, rodapé centralizado `tevok.vercel.app` e suporte a **Compartilhar Nativo (Web Share)**, **Baixar PNG**, **Copiar Imagem**, **Copiar Link** e **Copiar Texto limpo** (mantendo `"Incluir descrição junto com a imagem"` desmarcada por padrão).

### 8.3. Áreas Integradas & Garantias de Privacidade
- **Conquistas (`AchievementsModule.tsx`):** compartilhamento individual no card e no modal apenas para conquistas desbloqueadas + modo de seleção múltipla (`1–6` conquistas obtidas), bloqueando completamente itens não conquistados.
- **Perfil (`ProfileModule.tsx`):** cartão visual de identidade pública e progresso geral (sem e-mail, UID, data de nascimento, diário privado, histórico detalhado ou flags administrativas), respeitando anonimato e `hideRankingBadgeOnProfile`.
- **Ranking Global (`LeaderboardSection.tsx`, `LeaderboardProfileModal.tsx`):** compartilhamento da posição do usuário e do cartão de perfil público no ranking.
- **Jornadas, Cursos, Escolas e Marcos (`BibleSchoolModule.tsx`, `OTBibleSchoolModule.tsx`, `ChristianFormationModule.tsx`, `GiftsModule.tsx`, `PreacherModule.tsx`, `OratoryModule.tsx`, `LanguagesModule.tsx`, `QuizResultModal.tsx`, `RewardModal.tsx`):** botões discretos e contextuais de progresso e marcos, preservando todos os compartilhamentos bíblicos e de colecionáveis já existentes.

---

## 9. Preferência Religiosa Opcional, Contextualização Cristã & Fotos Reais de Perfil (v0.5.6)

### 9.1. Preferência Religiosa & Salvaguardas Doutrinárias/LGPD
- **Seletor em 2 níveis (`src/data/religiousTraditionsData.ts`, `src/components/ReligiousPreferenceSelector.tsx`):** opcional, editável e removível no cadastro e edição de perfil, com `visibility` padrão `'private'`.
- **Isolamento LGPD (Art. 5º, II):** armazenada dentro de `/users/{uid}/profiles/{slot}/study_data/library` (`isOwner(uid)`-only, inacessível a administradores e outros usuários), nunca exposta automaticamente em ranking, compartilhamentos ou analytics.
- **Integridade doutrinária:** `TraditionContextPanel` apresenta sempre a posição oficial Batista Pentecostal do Tevok primeiro em `7` temas de divergência (`Teologia` e `Dons Espirituais`), diferenciando-a claramente de outras perspectivas históricas cristãs.
- **Convite não bloqueante:** perfis existentes recebem convite discreto, adiável (`14` dias) e dispensável (`notif-profile-religious-tradition-v056` + banners em `Dashboard` e `ProfileModule`).

### 9.2. Fotos Reais de Perfil & Privacidade Independente no Ranking
- **Fontes suportadas (`src/utils/profilePhoto.ts`, `src/components/ProfileAvatar.tsx`, `src/components/ProfilePhotoEditor.tsx`):** foto validada da conta Google (`https://`, sem duplicação), upload local com recorte quadrado/zoom/enquadramento e compressão client-side (`256×256 <= 64 KB` + miniatura `96×96 <= 15.5 KB` gravadas em `/users/{uid}/profile_media/{slot}` sem depender de bucket Storage não provisionado), ou padrão neutro Navy & Gold com iniciais. Zero `blob:` URLs persistidas; bloqueio de `svg+xml` e `javascript:`.
- **Controle independente `"Exibir minha foto no ranking"`:** desligar oculta apenas a foto no ranking público (mantendo a foto privada intacta no perfil e respeitando a opção manual `"Incluir foto de perfil"` nos cartões de compartilhamento de Perfil/Ranking). Aplicado no cliente (`resolveRankingPhotoUrl`) e nas regras `firestore.rules`.

---

## 10. Reformulação do Compartilhamento de Perfil & 4 Conquistas em Destaque (v0.5.7)

- **Limite de destaques ampliado (`3 → 4`):** `MAX_FEATURED_ACHIEVEMENTS = 4` sincronizado em `achievementsData.ts`, `storage.ts`, `tevokRepository.ts`, `conflictResolver.ts`, `leaderboardService.ts`, `utils/leaderboard.ts`, `App.tsx`, `AchievementsModule.tsx`, `ProfileModule.tsx`, `LeaderboardProfileModal.tsx`, `firestore.rules` e `firebase-blueprint.json`. Seleções anteriores (`0–3`) permanecem preservadas; conquistas bloqueadas continuam impedidas.
- **Novo cartão visual de Perfil (`renderProfileBody` em `shareCardCanvas.ts`):** hierarquia clara nos formatos `1:1` (`1080×1080`), `9:16` (`1080×1920`) e `4:5` (`1080×1350`) com foto real (ou monograma Navy & Gold com iniciais), bloco central de nível/rank, XP acumulado + barra de progresso + XP restante (tratando `Patamar máximo` e `blockedByMastery` com transparência), bloco independente de posição e faixa no Ranking Global (omitido se indisponível, anônimo ou oculto) e grade `2×2` para até `4` conquistas em destaque.
- **Controles de prévia não destrutivos (`ShareStudyModal.tsx`):** toggles exclusivos para cartões de perfil (`Exibir foto`, `Exibir XP e barra de progresso`, `Exibir posição no ranking` quando válida e seleção individual das conquistas destacadas no cartão), preservando integralmente a privacidade (zero e-mail, UID, nascimento, diário ou tradição religiosa automática).

---

## 11. Correção Definitiva da Persistência da Tradição Cristã & Denominação (v0.5.8)

- **Causa raiz identificada:** em `src/services/tevokRepository.ts` (`buildStudyBucketPayload`, `case 'library'`), os campos `religiousPreference` e `religiousPromptState` eram **omitidos do payload enviado ao Cloud Firestore**, mesmo com `detectDirtyScopes` marcando `'library'` como alterado e `firestore.rules` já validando ambos os campos no bucket privado `library` (`isOwner(uid)` apenas). Toda gravação sobrescrevia o documento sem esses campos, fazendo com que reabrir o app ou refazer login carregasse o perfil como não preenchido.
- **Esquema persistido (`users/{uid}/profiles/{slot}/study_data/library`):**
  - `religiousPreference`: objeto normalizado (`traditionId`, `denominationId`, `customLabel?`, `visibility`, `updatedAtIso`) ou `null` explícito após remoção intencional.
  - `religiousPromptState`: `{ status: 'pending' | 'snoozed' | 'dismissed' | 'completed', snoozedUntilIso?, dismissedAtIso?, respondedAtIso?, promptShownCount? }`.
- **Consistência, segurança e carregamento:** adicionados `areReligiousPreferencesEqual` e `resolveEffectiveReligiousPromptState` (`religiousTraditionsData.ts`) para evitar falsos diffs (`undefined`/`null`/timestamps) e reconhecer automaticamente perfis legados já preenchidos como `completed`. Notificação (`notif-profile-religious-tradition-v056`) e banners de `Dashboard` e `ProfileModule` passaram a exigir `profileLoaded === true`. Documentado em `firebase-blueprint.json`; `firestore.rules` mantido sem enfraquecimento e validado via ESLint (`0` erros/avisos).
- **Cobertura automatizada (`src/utils/v058ReligiousPersistence.test.ts`):** `9` cenários obrigatórios validados — novo usuário, fechar/reabrir, supressão pós-salvamento, logout/login, edição preservando biblioteca, `"nao_informar"` e remoção explícita, propagação de erro em falha de rede, reconhecimento de perfil legado e convite apenas após carregamento concluído — mais teste de merge semântico no `conflictResolver`.

---

## 12. Reformulação do Sistema de Ranks, Balanceamento de XP & Migração (v0.5.9)

### 12.1. Nova Tabela Oficial de Balanceamento (8 Categorias × 5 Divisões = 40 Faixas)

| Categoria | Faixa de XP | Passo/divisão | V (entrada) | IV | III | II | I (topo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Ferro** | `0 – 2.500` | `+500` | `0` | `500` | `1.000` | `1.500` | `2.000` |
| **2. Bronze** | `2.500 – 7.500` | `+1.000` | `2.500` | `3.500` | `4.500` | `5.500` | `6.500` |
| **3. Prata** | `7.500 – 16.500` | `+1.800` | `7.500` | `9.300` | `11.100` | `12.900` | `14.700` |
| **4. Ouro** | `16.500 – 32.000` | `+3.100` | `16.500` | `19.600` | `22.700` | `25.800` | `28.900` |
| **5. Platina** | `32.000 – 56.000` | `+4.800` | `32.000` | `36.800` | `41.600` | `46.400` | `51.200` |
| **6. Diamante** | `56.000 – 92.000` | `+7.200` | `56.000` | `63.200` | `70.400` | `77.600` | `84.800` |
| **7. Líder** | `92.000 – 145.000` | `+10.600` | `92.000` | `102.600` | `113.200` | `123.800` | `134.400` |
| **8. Mestre** | `145.000 – 220.000+` | `+15.000` | `145.000` | `160.000` | `175.000` | `190.000` | `205.000` |

- **Referência oficial:** `xp` acumulado determina automaticamente categoria e divisão via `resolveRankFromXp` (`src/utils/rankSystem.ts`); metas de domínio (capítulos, estudos, livros e quizzes) continuam expostas como marcos pedagógicos recomendados (`nextRankGates`).

### 12.2. Migração Idempotente, Notificação Única & Conquistas
- **Migração preguiçosa e segura (`src/utils/rankMigration.ts`):** perfis legados são migrados uma única vez (`rankMigrationVersion = 2`) ao serem hidratados em `storage.ts`. `xp`, `xpHistory`, `rankHistory`, conquistas, datas e destaques são preservados sem redução ou concessão duplicada.
- **Notificação única persistida no Firestore (`RankMigrationNoticeModal.tsx`):** gravada em `users/{uid}/profiles/{slot}.profile.rankMigrationNotice` (nunca apenas em `localStorage`), validada e implantada em `firestore.rules`. Exibida uma única vez somente a usuários antigos migrados, dispensável e sem mostrar o rank antigo como atual.
- **Conquistas de rank (`src/data/achievementsData.ts`):** mapeamento `ach-rank-discipulo` → `ach-rank-bronze`, `ach-rank-obreiro` → `ach-rank-prata`, `ach-rank-diacono` → `ach-rank-ouro`, `ach-rank-missionario` → `ach-rank-platina`, `ach-rank-evangelista` → `ach-rank-diamante`, `ach-rank-presbitero` → `ach-rank-lider`, `ach-rank-pastor` → `ach-rank-mestre`, além de `ach-estudante-dedicado` alinhada a `Ferro IV` (`500 XP`). Total da categoria `Ranks`: `14` conquistas (`8` de escada + `5` de XP + `1` complementar).

### 12.3. Visual Progressivo, Correção do Pódio & Performance
- **Rank individual × Ranking geral (`src/components/RankEmblem.tsx`):** `RankEmblem`, `RankPill` e `RankIndividualCard` aplicam estética progressiva Navy & Gold com separação clara entre o estágio individual do estudante e sua posição competitiva no Ranking Global.
- **Correção definitiva do pódio (`src/components/LeaderboardSection.tsx`):** o DOM agora preserva a ordem canônica **`[1º, 2º, 3º]`** (corrigindo a inversão mobile que exibia `2º` acima de `1º`). Em telas `sm+`, classes CSS `order-*` posicionam **`2º | 1º (elevado ao centro) | 3º`**.
- **Performance preservada:** `leaderboardService.ts` mantém a arquitetura existente com fila sincronizada em IndexedDB (zero polling/timers) e normaliza rótulos legados do ranking a partir do `xp` em tempo de leitura, sem escritas extras no Firestore.

---

## 13. Expansão e Atualização Estratégica da Central Administrativa (v0.6.0 → v0.6.2)

### 13.1. Correção Definitiva de Telemetria & Rigor Estatístico de Retenção (v0.6.2)
- **Problema corrigido (`8 inícios / 52 conclusões / 100%`):** o pareamento incompleto da v0.6.1 permitia registrar conclusões sem `start` correspondente e truncava (`Math.min(100, ...)`) taxas acima de `100%`, ocultando inconsistências reais.
- **Telemetria Canônica v2 (`src/utils/analyticsAggregation.ts`, `src/services/analyticsService.ts`):**
  - Eventos canônicos: `activity_started`, `activity_completed`, `activity_abandoned`, `module_opened`, `session_started`, `session_ended`, `user_returned`, `feature_use`.
  - Pareamento determinístico por `activityId`, deduplicação automática contra disparo duplo e registro automático de sessão/retorno.
  - Taxas **nunca truncadas em 100%**: `rawCompletionRatePct` e `pairedCompletionRatePct` convivem com flag `hasCompletionInconsistency` e classificação explícita `INCONSISTENTE` quando `completes > starts`.
  - **Preservação do legado v1:** documentos antigos no Firestore não sofrem mutação silenciosa; quando há mistura `v1 + v2`, o painel exibe alerta explícito de não comparabilidade entre períodos.
- **Retenção D1 / D7 / D30 com Guarda Estatística (`MIN_SIGNIFICANT_COHORT_SAMPLE = 5`):**
  - `0` elegíveis → `"Dados insuficientes"` (`INDISPONIVEL`).
  - `1–4` elegíveis → status `limitado` com `displayValue` exibindo amostra reduzida e período observado (jamais manchete seco `"100%"` para `1` usuário).
  - `>= 5` elegíveis → status `confiavel` (`REAL`).
  - Adicionados usuários recorrentes no período (`recurringUsersInPeriod`), retenção por módulo (`moduleRetention`) e taxa de abandono por módulo.

### 13.2. Confiabilidade de Dados (7 Dimensões) & Auditoria de Infraestrutura (7 Colunas)
- **20ª Área Administrativa — Confiabilidade (`src/utils/adminDataReliability.ts`, `AdminDataReliabilityTab.tsx`):** avalia 7 dimensões objetivas (*Integridade de eventos, Consistência de métricas, Cobertura histórica, Atualidade dos dados, Disponibilidade de integrações, Registros inconsistentes e Indicadores sem amostra suficiente*), atribuindo `confiavel | limitado | inconsistente | indisponivel`, causa objetiva e ação corretiva.
- **Auditoria de Infraestrutura & Segurança (`src/utils/adminIntelligence.ts`, `AdminTechnicalHealthTab.tsx`):** matriz de 10 serviços em **7 colunas** (*Serviço, Estado real, Configuração necessária, Dependências, Custo conhecido ou não confirmado, Necessidade de contratação, Prioridade P0–P4*), diferenciando explicitamente o scaffold local `/functions` de um deploy ativo (não implantado) e oferecendo **guia gratuito em 4 etapas** para ativação do **Firebase App Check Web (reCAPTCHA v3)** sem exigir upgrade para o plano Blaze.

### 13.3. Financeiro de Planejamento (7 Categorias), Simuladores & Roadmap P0–P4
- **Planejamento Financeiro Estritamente Interno (`src/utils/adminFinance.ts`, `AdminFinanceTab.tsx`):** zero pagamentos, checkout, gateways ou cobranças no app. Separação rígida em **7 categorias** (*1. Despesas pagas, 2. Despesas pendentes, 3. Despesas recorrentes confirmadas, 4. Orçamento disponível, 5. Investimentos planejados, 6. Projeções hipotéticas, 7. Receitas recebidas*), proibindo apresentar `R$ 0` como `REAL` sem confirmação explícita (`noExpensesConfirmed` / `noRevenueConfirmed`) ou registros auditados.
- **Simuladores Futuros (`src/utils/adminSimulators.ts`, `AdminSimulatorsTab.tsx`):** cenários **Conservador**, **Moderado** e **Otimista** (+ Personalizado) 100% isolados de produção, com cálculo explícito de **break-even** (`breakEvenMonth`) e **capital necessário estimado** (`estimatedCapitalNeededBrl`).
- **Roadmap P0–P4 com Validação Obrigatória (`src/utils/adminRoadmap.ts`, `adminPlanningService.ts`, `firestore.rules`):** prioridades `P0`–`P4` com `justification`, `completionCriteria` e `validationEvidence` obrigatória — bloqueio duro em **UI, serviço e regras Firestore** impedindo concluir tarefa sem evidência de validação.

### 13.4. Exportações Auditáveis (24 Relatórios + Pacote ChatGPT `.zip`) & Documentação Sincronizada
- **24 Relatórios Oficiais (`adminExports.ts`):** adicionados `confiabilidade_dados` (#23) e `seguranca_governanca` (#24), aba `Auditoria_Calculos` nos arquivos `.xlsx`, e marcação explícita `REAL` / `ESTIMADO` / `SIMULADO` / `INDISPONÍVEL` / `INCONSISTENTE` em todos os formatos (PDF, XLSX, CSV, JSON).
- **Pacote ChatGPT `.zip` (`chatgptExportPackage.ts`):** atualizado para `0.6.2` incluindo `Confiabilidade_Dados`, `Infra_Auditoria_7Col`, `Financeiro_7_Categorias` e `05_metodologia_e_formulas.md` revisado sob estrito isolamento LGPD.
- **Documentação Complementar:** criados `DOSSIE_FUNCIONAL_TEVOK.md` e `DOCUMENTACAO_ADMINISTRATIVA_TEVOK.md` na raiz do projeto, mantendo sincronização total com `package.json`, `versioning.ts`, `CHANGELOG.md` e `firebase-blueprint.json`.

---

## 14. Personalização Visual, Qualidade, Suporte Assíncrono e Avaliações (v0.6.3)

### 14.1. Sistema de Molduras Ornamentais (`src/utils/profileFrames.ts`, `ProfileAvatar.tsx`, `ProfileFramesStudioModal.tsx`)
- **Desbloqueio e Permanência:**
  - **Ranks (`38` molduras permanentes):** todas as divisões de `Ferro V` até `Mestre I` (sem `Mestre IV/V`) desbloqueiam sua moldura ornamental exclusiva de forma permanente conforme o XP acumulado.
  - **Conquistas especiais (`7` molduras permanentes):** vinculadas a conquistas de maior raridade e marcos profundos; permanecem bloqueadas até a conquista constar em `unlockedAchievements`.
  - **Reconhecimentos de comunidade (`5` molduras permanentes extensíveis):** `Alpha`, `Beta`, `Colaborador`, `Apoiador de Fase Especial` e `Pioneiro`, concedidas exclusivamente via `/user_recognitions/{uid}` pela administração, nunca auto-concedidas no cadastro e sem vantagem em XP ou ranking.
  - **Assinantes futuros (`2` entradas de catálogo preparadas):** marcadas com `isFutureSubscriber: true` e bloqueadas no cliente (`isSafeEquippedFrameId`) e em `firestore.rules` (sem cobrança, checkout ou gateway).
- **Molduras Dinâmicas de Ranking & Expiração Limpa:**
  - `Top 100`, `Top 50`, `Top 10`, `Top 3` e `1º Lugar (#1)` ficam elegíveis **somente enquanto** o estudante ocupar aquela posição real no Ranking Global.
  - Ao perder a posição, `resolveEffectiveProfileFrame()` desativa automaticamente a moldura dinâmica e restaura `fallbackPermanentFrameId` (ou sem moldura), sem jamais revogar molduras permanentes.
  - Selo discreto e proporcional (`#1`..`#100`) na borda inferior do avatar sem cobrir o rosto.
  - Validação pública (`resolvePublicLeaderboardFrame`) impede renderização de molduras forjadas por clientes mal-intencionados.

### 14.2. Reporte de Bugs, Central de Suporte Assíncrono & Avaliações (`src/utils/qualityFeedback.ts`, `qualityFeedbackService.ts`)
- **Reportes de Bugs (`/bug_reports/{reportId}`):** usuário cria e acompanha apenas seus próprios reportes com metadados técnicos seguros (`appVersion`, `viewport`, `platformSummary`, `online`); **notas internas** ficam isoladas em `/bug_reports/{reportId}/internal_notes/{noteId}` (exclusivas de admin/suporte em `firestore.rules`).
- **Central de Suporte Assíncrona (`/support_tickets/{ticketId}`):** zero chatbot e zero promessa de tempo real; thread em `/messages`, notas internas isoladas em `/internal_notes`, novo papel RBAC **`support_attendant` (Atendente de Suporte — 7 papéis / 29 permissões)** com autoria registrada.
- **Avaliação Pós-Conclusão do Atendimento (`0–5`):** bloqueada tanto em `canRateSupportTicket()` quanto em `firestore.rules` até o chamado atingir `status == 'concluido'` e `staffReplyCount >= 1`.
- **Avaliação Geral do Aplicativo (`/app_reviews/{uid}`, `/app_review_prompts/{uid}`):** convite discreto exclusivamente em contexto calmo na tela inicial (respeita `Avaliar depois`, `Não perguntar novamente`, já avaliados e uso mínimo orgânico), nota `0–5`, até `3` motivos equilibrados (positivos, neutros e críticos), zero recompensas.

---

## 15. Atualização Global de Interface, Auditoria de Modais e Molduras Artísticas (v0.6.4)

### 15.1. Sistema Global de Ícones Interativos & Tooltip por Toque Longo (`InteractiveIconButton.tsx`, `interactiveIconTooltip.ts`)
- **Perfil limpo sem textos permanentes redundantes:** ações do card principal do Perfil (`Molduras`, `Compartilhar perfil`, `Editar perfil`, `Trocar perfil` e câmera do avatar) e botões de ação/fechamento em cabeçalhos e modais agora usam `<InteractiveIconButton>`.
- **Interação dupla sem conflito:** toque curto executa a ação imediatamente; pressionar e segurar (`>= 460ms`, cancelado se houver arraste `> 10px`) exibe um tooltip flutuante explicativo em portal `document.body` com posicionamento inteligente anti-recorte (`computeInteractiveTooltipPosition`) e suprime o clique acidental ao soltar o dedo.
- **Desktop e Acessibilidade:** hover no mouse e foco via teclado (`:focus-visible`) apresentam o mesmo tooltip com `aria-label`, `aria-describedby` e `role="tooltip"`. Ícones meramente decorativos nunca se tornam clicáveis.

### 15.2. Correção Global de Centralização e Empilhamento de Modais (`ModalShell.tsx`, `modalStack.ts`)
- **Causa raiz corrigida:** modais renderizados dentro de containers com transform/animação (`animate-teolearn-fade`) ou barra lateral desktop ficavam deslocados ou recortados.
- **Arquitetura unificada:** todos os modais do aplicativo (incluindo Estúdio de Molduras, Reporte de Bugs, Central de Suporte, Avaliação do App, Compartilhamento, Edição de Perfil, Ranking, Bíblia, Conquistas, Personagens, Teologia, Glossário, `RichBibleText`, Legal, Cookies, Sincronização, Seletor de Perfis e Busca/Simulação Admin) montam em `document.body` via `ModalShell` com `.teolearn-modal-viewport`, `useModalViewportLock` (`visualViewport` + safe-area), pilha de `z-index` ascendente (`modalStack.ts`), `Escape` exclusivo do modal no topo, cabeçalho/botão fechar sempre acessíveis e rolagem interna com `overscroll-contain`.

### 15.3. Redesenho Artístico das Molduras Ornamentais & Propagação Global (`ProfileAvatar.tsx`, `frameCanvasRenderer.ts`, `shareCardCanvas.ts`)
- **Acabamento artesanal em camadas:** molduras redesenhadas em SVG (com `React.memo` e níveis de detalhe adaptativos `compact | medium | full`) e replicadas em Canvas 2D para exportação PNG com biséis metálicos chanfrados, brilho especular, filigranas, louros clássicos, prismas octagonais facetados, cristas heráldicas e coroas soberanas de 5 pontas estritamente fora da máscara da foto (`r >= 43.6`).
- **Consistência em todo o aplicativo:** a moldura equipada aparece de forma coerente no Perfil, na Tela Inicial (`Dashboard.tsx`), na Barra Lateral Desktop (`Layout.tsx`), nos Cartões Compartilháveis PNG (Perfil e Ranking), no Ranking Global e modal de perfil, em Configurações, no Seletor de Perfis, no Editor de Foto e no Estúdio de Molduras.

---

## 16. Ornamentos Evoluídos em Card Completo, Categoria Exclusiva DOADOR, Persistência Blindada e Nova Logo TVK (v0.6.5)

### 16.1. Evolução Visual dos Ornamentos e Moldura em Card Completo (`ProfileFrameCard.tsx`)
- **Moldura aplicada ao card inteiro:** criado `src/components/ProfileFrameCard.tsx`, envolvendo todo o cartão de perfil no **Início** (`Dashboard.tsx`), **Perfil** (`ProfileModule.tsx`), pré-visualização em tempo real do **Estúdio de Molduras** (`ProfileFramesStudioModal.tsx`) e identidade do **Modal de Perfil no Ranking** (`LeaderboardProfileModal.tsx`).
- **Harmonia sem duplicação:** quando o card está emoldurado, o `ProfileAvatar` interno utiliza `subtleRingOnly` (aro metálico discreto harmonizado), evitando coroas ou louros duplicados. Ornamentos usam proporção fixa (sem distorção) e margens externas seguras (`pt-4 sm:pt-5` quando há coroa) para evitar recortes ou sobreposição entre `320px` e `1440px`.
- **Separação inequívoca Platina vs. Diamante e progressão `V → I`:**
  - **Platina (`platinum_chevron`):** acabamento titânio-prata escovado frio, chevrons arquitetônicos escalonados e rebites hexagonais.
  - **Diamante (`diamond_crystal`):** facetas prismáticas cristalinas, raios e cintilações com animação suave (`tevok-frame-shimmer`, `tevok-frame-glow-pulse`, `tevok-frame-sparkle`), automaticamente desativadas sob `prefers-reduced-motion`.
  - Complexidade escalonada por `ornamentLevel` (`1..6`) em `ProfileFrameCard.tsx`, `ProfileAvatar.tsx` (SVG) e `frameCanvasRenderer.ts` (Canvas 2D).

### 16.2. Nova Categoria Exclusiva `DOADOR` (Sem Checkout ou Simulação)
- **Catálogo ampliado (`58` molduras):** adicionada a 6ª categoria `doador` com **Santuário do Doador** (`frame:donor:patron`, estilo `donor_sanctuary` em ouro champagne e âmbar rosado com selo *Doador do Tevok*) e conquista exclusiva `ach-dev-donor-supporter`.
- **Desbloqueio estritamente verificado:** `resolveProfileFrameInventory` concede a moldura **apenas** quando `specialRecognitionIds` contém o reconhecimento verificado (nunca a partir de `unlockedFrameIds` persistido pelo cliente).
- **Fluxo administrativo e Firestore:** `recordVerifiedDonationAdmin` (`src/services/donorRecognitionService.ts`) integrado à aba *Reconhecimentos Especiais* em `AdminGamificationTab.tsx` grava em `/donations/{donationId}` e `/user_recognitions/{uid}` com trilha de auditoria. As regras em `firestore.rules` exigem `isOwner(resource.data.uid) && resource.data.status == 'verified'` para leitura do titular e `isAdmin()` para criação/atualização (deleção proibida), validadas com ESLint (`0` erros/avisos) e implantadas. **Não há checkout, gateway de pagamento ou simulação para o usuário.**

### 16.3. Correção Definitiva de Persistência e Sincronização de Molduras
- **Guarda `rankingStatusResolved`:** em `src/utils/profileFrames.ts`, quando `rankingStatusResolved === false` (snapshot do ranking ainda carregando ou indisponível na sessão), molduras dinâmicas equipadas são preservadas sem marcar `dynamicFrameExpired: true`.
- **Consistência entre telas:** `ProfileModule.tsx` só aciona a desativação automática de moldura dinâmica após resolução real (`cachedRankingFetchedAtMs !== null`). `Dashboard.tsx` (recebendo `activeAccountUid`/`activeProfileSlot` de `App.tsx`) e `SettingsModule.tsx` agora propagam `persistedUnlockedFrameIds`, posição em cache (`0` leituras extras no Firestore) e `rankingStatusResolved`. Merge 3-vias (`conflictResolver.ts`) preserva `equippedFrameId`, `null` explícito, `fallbackPermanentFrameId` e faz união de `unlockedFrameIds`.

### 16.4. Nova Logo Geométrica TVK e Ícones Web/PWA
- **Substituição restrita à marca:** paleta, tipografia, botões e layout permanecem preservados. O monograma geométrico **TVK** em Midnight Navy (`#0C1829`) e Dourado (`#DFB858`/`#F8E7B4`/`#B6801B`) foi mantido em `public/icon.svg` e `TevokBrandMark.tsx`, adicionado em `ConnectionFailureScreen.tsx`, atualizado nos comentários de `shareCardCanvas.ts` e rasterizado em alta precisão para `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png` (área segura full-bleed) e `public/apple-touch-icon.png`.
- **Nota de plataforma:** este repositório é Vite/React PWA web e **não possui pasta nativa `android/`**.

### 16.5. Verificação Executada (v0.6.5)
- `56/56` testes unitários (`node:test` via `tsx --test`, incluindo `v065OrnamentsDonorAndLogo.test.ts`), `tsc --noEmit` (`0` erros), `vite build` concluído, `eslint firestore.rules` (`0` erros/avisos), `DeployRules` implantado, checagem em Chromium em `1440×900`, `390×844` e `320×640` (`0` erros de console e `0` overflow horizontal) e renderização visual comparativa das molduras.

---

## 17. Correção Definitiva — Medalhão de Foto, Compartilhamento em Card Completo e Monograma Integrado TVK (v0.6.6)

### 17.1. Moldura Esculpida Exclusiva da Fotografia (`PhotoBezelSvg`)
- **Preservação do card externo:** `ProfileFrameCard.tsx` foi integralmente preservado.
- **Novo medalhão concêntrico (`src/components/ProfileAvatar.tsx`):** substituído o antigo aro plano CSS do modo `subtleRingOnly` por **`PhotoBezelSvg`**, composto por ranhura escura externa, bisel metálico chanfrado, brilho especular suave, canal interno escuro rebaixado, filete fino gravado e fechos em miniatura por estilo/raridade (`platinum_chevron`, `diamond_crystal`, `donor_sanctuary`, `celestial_crown`/`sovereign_halo`, `imperial_laurel`/`ranking_laurel`, `filigree_arch`/`community_sigil`/`subscriber_velvet`, `notched_crest`/`achievement_seal` e `classic_bezel`).
- **Zero interferência na fotografia:** a imagem utiliza recorte proporcional (`w-5/6 h-5/6`, estritamente dentro do canal interno escuro) sem filtros, overlays, sombras ou alterações cromáticas nos formatos circular e arredondado.

### 17.2. Composição de Camadas e Moldura Externa no Compartilhamento PNG (`frameCanvasRenderer.ts` & `shareCardCanvas.ts`)
- **Remoção do tingimento sobre a foto:** eliminado o gradiente radial que cobria o avatar em `drawCanvasOrnamentalFrame`.
- **Pilha estrita de renderização:**
  1. Fundo do template
  2. Superfície do cartão e painéis
  3. Fotografia original intacta + **`drawCanvasPhotoBezel`** estritamente fora do raio `r`
  4. Textos, métricas, emblemas e rodapé
  5. **`drawCanvasCardOrnamentalFrame`** aplicado como camada final ao redor de todo o perímetro do cartão exportado (`1:1`, `9:16` e `4:5`)
- **Fidelidade visual:** reproduz as 58 molduras, diferenciação Platina vs. Diamante, cristas de topo com folga segura, fechos laterais, selo `DOADOR DO TEVOK` e badge `#N`.

### 17.3. Monograma Integrado TVK e 6 Variantes Oficiais (`tvkBrandGeometry.ts`)
- **Fonte única matemática:** `src/config/tvkBrandGeometry.ts` define um **único contorno contínuo fechado de 17 vértices** (`X 147..876`, `Y 147..876`, matriz `1024×1024`, zero emendas ou sobreposições), integrando **T** (barra superior e haste central), **V** (diagonais simétricas com vértice inferior nítido) e **K** (integrado à direita compartilhando haste central e diagonal superior).
- **Cores oficiais:** Ouro `#D4AC33` (com profundidade metálica sutil `#E8CB6B → #D4AC33 → #B3891F` na variante principal e no ícone), Navy `#0A192E`, Branco `#FFFFFF` e Preto `#000000`.
- **6 variantes oficiais (`public/brand/`):** `tevok-logo-gold-on-navy`, `tevok-logo-gold-transparent`, `tevok-logo-black-transparent`, `tevok-logo-white-transparent`, `tevok-logo-black-on-white` e `tevok-logo-white-on-black`, todas em **SVG vetorial** e **PNG `1024×1024`**.
- **Ícone dedicado e PWA:** `public/icon.svg`, `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png` (área segura adaptativa) e `public/apple-touch-icon.png` regenerados a partir da mesma geometria, além de `TevokBrandMark.tsx` e `drawTevokEmblem` (`shareCardCanvas.ts`). *Nota:* repositório web/PWA sem pasta nativa `android/`.

### 17.4. Verificação Executada (v0.6.6)
- Inspeção visual em Chromium das 6 variantes TVK (+ teste de escalas `16px–128px` e máscara circular adaptativa), dos 8 estilos representativos de `PhotoBezelSvg` dentro de `ProfileFrameCard` (circular e arredondado) com CSS compilado de produção, e de 5 cartões PNG reais exportados (`1:1`, `4:5`, `9:16` e Ranking) com auditoria RGB comprovando **0% de alteração de cor** nos pixels da fotografia.
- Suíte de testes unitários atualizada (`v066LogoBezelAndShareCard.test.ts` + suítes anteriores), `tsc --noEmit` (`0` erros) e `vite build` concluído.

---

## 18. Ajuste Visual — Fotografia de Perfil Limpa e Identificação Progressiva Top 100 (v0.6.7)

### 18.1. Remoção do Ícone Permanente de Câmera
- Removido exclusivamente o ícone flutuante `<Camera>` sobreposto ao avatar em `src/components/ProfileModule.tsx`, mantendo o componente `InteractiveIconButton` ao redor de `ProfileAvatar` para preservar a edição funcional da foto ao tocar na imagem.

### 18.2. Hierarquia Visual Progressiva `TOP 1` .. `TOP 100`
- `formatRankingPositionBadge` (`src/utils/profileFrames.ts`) define **13 níveis distintos** (`rank1`..`rank10`, `top30`, `top50`, `top100`) com rótulo `TOP N`, paleta própria, borda contrastante e micro-ornamentos (`crown`, `twin_diamonds`, `diamond`, `crest_gem`, `chevron`, `bar_gold`, `pip`, `none`), retornando `null` estritamente fora de `1..100` ou para perfis anônimos.
- Exibição unificada diretamente **abaixo** da fotografia em `ProfileAvatar` (`Top100PositionBadge`) em: Perfil, Início, Pódio e Lista do Ranking, Modal do Ranking, Estúdio de Molduras, Menu Lateral (`Layout.tsx`) e Configurações (`SettingsModule.tsx`), reutilizando o cache local (`globalLeaderboardLoader.getCachedOnly`, zero leituras extras no Firestore).
- Nos cartões compartilháveis PNG (`frameCanvasRenderer.ts` / `shareCardCanvas.ts`), `drawCanvasTop100Badge` desenha a plaqueta correspondente abaixo do medalhão da foto nos formatos `1:1`, `4:5` e `9:16`, evitando duplicação na borda externa do cartão e preservando 0% de alteração sobre os pixels do retrato.
- Testadas visualmente em Chromium as 14 posições solicitadas (`1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 30, 50, 100` e `101` sem selo), linhas mobile `390px` sem overflow e cartões compartilháveis PNG reais.

---

## 19. Modal de Molduras com Confirmação Explícita e Sistema Progressivo Doador I–X (v0.6.8)

### 19.1. Estúdio de Molduras com Pré-visualização Segura (`ProfileFramesStudioModal.tsx` & `App.tsx`)
- Selecionar qualquer moldura no Estúdio atualiza apenas o estado local de pré-visualização (`Pré-visualização — não aplicada`), mantendo intacta a moldura aplicada em `equippedFrameId`.
- O botão primário **`APLICAR MUDANÇA`** aparece ao lado de **`CONCLUIR`** estritamente quando `previewFrameId !== equippedFrameId` (ocultado quando nenhuma mudança foi selecionada).
- Ao confirmar, `handleSaveProfileFrame` persiste diretamente via `saveProfileState`, atualizando imediatamente Perfil/Início/Ranking; em caso de falha, um banner inline informa o usuário e preserva integralmente a moldura anterior.

### 19.2. Sistema Progressivo de Doadores em 10 Níveis (`Doador I` .. `Doador X`)
- **Fonte única e cálculo em centavos (`src/config/donorTiers.ts`):** 10 faixas acumuladas em centavos inteiros BRL (`R$ 1`, `R$ 20`, `R$ 50`, `R$ 100`, `R$ 200`, `R$ 500`, `R$ 1.000`, `R$ 2.000`, `R$ 5.000`, `R$ 10.000`), preservando retrocompatibilidade do nível 1 (`frame:donor:patron` e `ach-dev-donor-supporter`).
- **10 Molduras Evolutivas (`DonorFrameGeometry.tsx`, `ProfileFrameCard.tsx`, `ProfileAvatar.tsx`, `frameCanvasRenderer.ts`):** catálogo elevado para **67 molduras** com progressão geométrica distinta de I a X e **0% de filtro/tingimento** sobre a foto em cards, avatares e Share Cards PNG (`1:1`, `4:5`, `9:16`).
- **10 Conquistas Sem XP (`achievementsData.ts`):** catálogo total em **366/400** conquistas; cada nível possui conquista própria (`xpReward: 0`), ícone vetorial exclusivo (`DonorAchievementIconSvg`) e desbloqueio cumulativo em cascata (`1..N`).
- **Segurança, Deduplicação e Estornos (`donorRecognitionService.ts`, `AdminGamificationTab.tsx`, `firestore.rules`):** zero checkout ou simulação; ID determinístico por `providerRef` normalizado, `amountCents` imutável em update, estorno/revogação com recálculo automático preservando reconhecimentos comunitários, teto de `awardIds`/`specialRecognitionIds` ampliado para `30` e regras validadas via ESLint (`0` erros) e implantadas.

---

## 20. Evolução do Sistema de Ornamentos, Dias Ativos (I–VII) e Tempo de Conta (I–XII) (v0.6.9)

### 20.1. Elevação de Ornamentos Especiais & Hierarquia Global (`PrestigeFrameGeometry.tsx`)
- Utilizando `DonorFrameGeometry.tsx` (**Doador X**) como referência de acabamento multicamadas, foram evoluídas as composições SVG (`ProfileFrameCard.tsx`, `ProfileAvatar.tsx`) e Canvas 2D (`frameCanvasRenderer.ts`) de **Líder I** (`lider_sovereign`), **Mestre III** (`celestial_crown`), **Mestre II** (`mestre_grand_2`), **Mestre I** (`mestre_supreme_1`), **Assinantes** futuros (**Edição Ouro Editorial** e **Safira Imperial**, preservando `isFutureSubscriber: true` sem checkout/cobrança), **Alpha Test** (`community_alpha_relic`) e **Beta Test** (`community_beta_seal`).
- Graus `Comum` (`Ferro`, `Bronze V–II`, primeiros marcos) foram simplificados para ressaltar a hierarquia das conquistas avançadas. Mantido **0% de filtro/tingimento** sobre a fotografia em todos os componentes e exportações PNG.

### 20.2. Dias Ativos (`Atividade I–VII`) & Tempo de Conta (`História I–XII`) (`src/config/prestigeOrnaments.ts`)
- **Dias Ativos (`3, 7, 15, 30, 60, 180, 365`):** contagem deduplicada de datas civis distintas em `activeStudyDates` com estudo/leitura/prática genuína (descartando aberturas passivas, eventos `origin === 'sistema'` / `achievement_unlocked` e sem confundir com `streakDays`). Contas existentes reconciliam apenas datas reais já registradas no perfil/histórico (teto ampliado de 365 para `500` em `firestore.rules`, `storage.ts` e `tevokRepository.ts`), sem fabricar dias passados.
- **Tempo de Conta (`3d, 7d, 15d, 30d, 60d, 180d, 1a..5a, 10a`):** cálculo civil exato com tratamento de ano bissexto (`29/02`) baseado unicamente em `createdLocalDate`/`joinedAt` imutável no banco (rejeitando explicitamente `birthDate` ou datas futuras inválidas).
- **Catálogo & Conquistas:** **86 molduras** (abas `Dias Ativos`, `História` e `Assinante` adicionadas em `ProfileFramesStudioModal.tsx`) e **385/400 conquistas** (+19 com `xpReward: 0` e ícones vetoriais exclusivos em `UnifiedAchievementIconSvg` / `AchievementsModule.tsx`). Regras Firestore validadas via ESLint (`0` erros) e implantadas.


