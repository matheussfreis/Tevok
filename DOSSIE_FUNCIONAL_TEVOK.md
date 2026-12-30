# DOSSIÊ FUNCIONAL — TEVOK

**Versão oficial:** `0.6.9` (Alpha)  
**Última atualização:** `30/12/2026`  
**Esquema de cache PWA:** `v29`  
**Identidade doutrinária central:** Batista Pentecostal (integralmente preservada, com contextualização histórica respeitosa de outras tradições cristãs quando relevante)

---

## 1. Propósito e Escopo Funcional

O **Tevok** (*Te · Teologia, Vo · Voz e Vida, K · Foco e Rocha*) é uma plataforma educacional e devocional cristã online (PWA conectado) projetada para formação bíblica progressiva, prática ministerial responsável, revisão adaptativa e acompanhamento do crescimento espiritual sem substituir a comunhão da igreja local.

### 1.1. Garantias Inegociáveis da Plataforma
- **Integridade doutrinária:** nenhum fluxo administrativo, preferência religiosa do usuário ou atualização analítica altera a doutrina central Batista Pentecostal ou reescreve conteúdos bíblicos.
- **Privacidade e LGPD:** diários pessoais (`christianFormationDiary`), notas/favoritos privados, preferência religiosa opcional (`religiousPreference`) e dados de identificação pessoal (`/users/{uid}/private/*`) permanecem estritamente restritos ao próprio titular (`isOwner(uid)`), jamais sendo expostos em rankings, compartilhamentos automáticos, analytics ou exportações administrativas.
- **Modelo gratuito e sem cobranças ativas:** a versão `0.6.9` **não possui** pagamentos, assinaturas, checkout, gateways ou cobranças. A categoria exclusiva **DOADOR** (*Doador I* a *Doador X*) é estritamente de reconhecimento verificado acumulado em centavos BRL (`/donations` + `/user_recognitions`), sem simulação no app. Qualquer área financeira ou de monetização na Central Administrativa — assim como o catálogo de futuras molduras de assinante (*Edição Ouro Editorial* e *Safira Imperial*) — é voltada apenas a **planejamento interno e preparação arquitetural**.

---

## 2. Fluxo Completo do Estudante

1. **Pré-autenticação e Conformidade (LGPD):**
   - Consentimento granular de cookies (`Essenciais`, `Analíticos` e `Marketing`) sem carregamento de scripts opcionais antes da autorização.
   - Aceite explícito dos Termos de Uso e acesso à suíte jurídica completa (Privacidade, Cookies, Exclusão e Transparência).
2. **Autenticação e Multi-Perfil:**
   - Login exclusivo com Conta Google verificada (`emailVerified === true`) via Firebase Authentication.
   - Até **3 perfis independentes** por conta (`slot_1`, `slot_2`, `slot_3`), cada um com seu progresso, XP, conquistas, metas, preferências e foto real opcional (foto Google, upload com recorte quadrado ou monograma Navy & Gold).
   - Preferência religiosa/denominação opcional em 2 níveis (privada por padrão, editável e removível).
3. **Resiliência de Conectividade:**
   - Monitoramento real de internet e Firestore (`/connectivity.json` + sonda Firebase).
   - Fila temporária criptografada em IndexedDB (AES-GCM 256 bits) para evitar perda de progresso em oscilações momentâneas de rede, sempre distinguindo *"Salvo neste dispositivo"* de *"Sincronizado com a nuvem"*.

---

## 3. Mapa Funcional dos Módulos de Estudo e Prática

| Módulo | Experiência Funcional Real | Integrações Principais |
| :--- | :--- | :--- |
| **Página Inicial (Dashboard) & Tarefas Diárias** | Saudação, resumo de rank/XP/ofensiva, **3 metas diárias calmas por padrão** (Oração do Dia, Provérbios do Dia e Pergunta do Dia) expansíveis até **14 módulos configuráveis** e central de notificações com frequência e horário silencioso. | XP verificado, Formação Cristã, Revisão Adaptativa e Histórico Unificado. |
| **Bíblia Sagrada (21 Traduções)** | 66 livros com 21 traduções em português baixadas sob demanda (KJA padrão) em cache público IndexedDB, modo carrossel, marcações, notas, favoritos e popovers bíblicos. | Escolas AT/NT, Glossário, Atlas, Personagens e Controle Administrativo de traduções. |
| **Escola Bíblica — Antigo Testamento (`escola_at`)** | 39 livros em 5 divisões, **298 estudos** + **50 Estudos Rápidos** em 5 etapas, player progressivo unificado com retomada automática, recomendação adaptativa e quiz com *"Não sei"*. | XP idempotente, Revisão Adaptativa, Livros Bíblicos e Conquistas. |
| **Escola Bíblica — Novo Testamento (`escola_nt`)** | 27 livros em 5 divisões, **170 estudos orgânicos** (3–10/livro) + **50 Estudos Rápidos** em 5 etapas, migração segura de IDs legados preservando 100% do histórico e quiz com *"Não sei"*. | XP idempotente, Revisão Adaptativa, Livros Bíblicos e Conquistas. |
| **Formação Cristã & Afinidades** | 10 jornadas livres, 6 categorias, **49 temas em 5 etapas**, continuidade multi-salto (`StudyReturnOrigin`), diário evolutivo estritamente privado (`isOwner`-only), metas pessoais e aba de Afinidades de Serviço. | Leitura bíblica, 16 conquistas dedicadas e Histórico Unificado. |
| **Dons Espirituais** | **4 jornadas bíblicas temáticas** (`1 Co 12`, `Rm 12`, `Ef 4`, `Outros Dons`) × **24 páginas individuais em 7 etapas** (1 etapa por vez), **84 questões contextuais** com *"Não sei"* separado de erros, distinção clara em 5 dimensões e zero diagnóstico automático. | Revisão Adaptativa, Formação Cristã (Afinidades), Conquistas e Compartilhamento. |
| **Central de Quizzes & Desafios** | **3.155 questões**, 20 modalidades reais, 22 áreas temáticas, 32 Verdadeiro/Mito e 42 Flashcards, preservando *"Não sei"* separadamente de erros e com retomada de partida. | Motor Ebbinghaus, Colecionáveis, Revisão Adaptativa e XP. |
| **Revisão Adaptativa** | Revisão espaçada baseada estritamente no histórico já estudado (*Recomendados, Pendentes, Revisados* + sessão inline, incluindo Dons e itens *"Não sei"*), separada de *Sugestões de aprendizado*. | Todos os módulos de estudo, Quizzes e Colecionáveis. |
| **Colecionáveis** | Hub centralizado de **203 flashcards** (161 Glossário + 42 Quizzes) com navegação exata para a origem nos desbloqueados e bloqueio rígido contra vazamento nos bloqueados. | Termos Teológicos, Quizzes, Revisão e Compartilhamento. |
| **Idiomas Originais, Pregador & Oratória** | Cursos progressivos integrados: Idiomas Originais (**12 etapas**, alfabetos Hebraico/Aramaico/Grego sem falsas etimologias), Pregador (**10 etapas** + Construtor de Sermões com rubrica) e Oratória (**8 etapas** com ponte contextual ao Pregador). | Referências bíblicas, XP idempotente e Compartilhamento. |
| **Provérbios, Bibliomancia & Orações** | Provérbios com **93 perspectivas distintas** (3 lentes por capítulo sem sobreposição de versículos), Bibliomancia com **400 versículos distintos** em 66 livros sob orientação estritamente reflexiva (sem adivinhação) e **600+ orações** + Salmo do Dia. | Tradução bíblica ativa, Meus Salvos e Editor de Compartilhamento. |
| **Referências & Aprofundamento** | Livros Bíblicos (66), Personagens (120 padronizados), Glossário (161 termos), Atlas Bíblico (118 locais / 28 rotas com precisão Confirmada/Tradicional/Hipotética), Laboratório Bíblico (102 estudos), Perspectivas Teológicas (42 temas + contextualização recolhível) e Mundo Bíblico (10 domínios). | Rede Contextual clicável (`RichBibleText`) e XP verificado. |

---

## 4. Gamificação, Ranks, Conquistas e Compartilhamento

- **Sistema de Ranks (`38` faixas oficiais):**
  - 7 categorias com **5 divisões (`V → I`)**: `Ferro`, `Bronze`, `Prata`, `Ouro`, `Platina`, `Diamante`, `Líder`.
  - Categoria máxima **Mestre com 3 divisões (`III → II → I`)**: `Mestre III` (`145.000 XP`), `Mestre II` (`170.000 XP`) e `Mestre I` (`195.000+ XP`, rank máximo).
  - Migração idempotente (`rankMigrationVersion = 2`) preservando 100% do XP, conquistas e histórico.
- **Conquistas (`385/400`):** 15 categorias recolhíveis, data real de desbloqueio (`achievementUnlockDates`), até **4 conquistas em destaque** no perfil/ranking, **10 conquistas progressivas de Doador (`xpReward: 0`)**, **7 conquistas de Dias Ativos (`Atividade I–VII`, `xpReward: 0`)**, **12 conquistas de Tempo de Conta (`História I–XII`, `xpReward: 0`)** com ícones vetoriais exclusivos e reconhecimentos comunitários verificados via `/user_recognitions/{uid}`.
- **Ranking Global Top 100:** opcional, sem PII, com controle independente *"Exibir minha foto no ranking"* e Pódio Top 3 corrigido em mobile e desktop.
- **Sistema Unificado de Compartilhamento:** estúdio 100% local em Canvas 2D (sem IA nem APIs externas), domínio único oficial (`https://tevok.vercel.app`), **5 arquiteturas visuais** (Bíblico, Conquista individual/coleção 1–6, Cartão de Perfil público sem PII, Ranking Global e Progresso/Jornadas/Marcos) nos formatos `1:1`, `9:16` e `4:5`.

---

## 5. Estado Funcional Real: O Que Existe Hoje vs. O Que Está Planejado

| Capacidade | Estado Real na v0.6.9 | Observação Objetiva |
| :--- | :--- | :--- |
| Estudo bíblico, cursos, quizzes, dons, ranks, perfil, molduras ornamentais em card completo, medalhão de foto e compartilhamento | **Ativo e funcional** | Operando 100% no plano gratuito (Firebase Spark + Vercel Hobby). Inclui **86 molduras** (38 divisões de rank com **Líder I** e **Mestre III–I** evoluídos, Platina e Diamante distintos, **7 de Dias Ativos** reais `Atividade I–VII`, **12 de Tempo de Conta** `História I–XII` por data de criação imutável, **10 níveis progressivos Doador I–X** sem checkout, **Alpha/Beta Test** evoluídos, **2 futuras molduras de Assinante** bloqueadas sem cobrança e 5 dinâmicas com `rankingStatusResolved`), fluxo seguro **`APLICAR MUDANÇA`**, moldura no card completo (`ProfileFrameCard`), medalhão esculpido da foto (`PhotoBezelSvg`, 0% de filtro/overlay), identificação **Top 100**, compartilhamento PNG (`1:1`/`9:16`/`4:5`) e monograma **TVK**. |
| Reporte de Bugs, Central de Suporte Assíncrono e Avaliação Geral do Aplicativo | **Ativo e funcional** | Disponíveis em Configurações (e convite calmo discreto na tela inicial para avaliação 0–5), sem chatbot e sem recompensas por avaliar. |
| Central Administrativa (23 áreas, RBAC 7 papéis / 29 permissões, 24 relatórios, Pacote ChatGPT) | **Ativo e funcional** | Inclui grupo Qualidade & Suporte (Bugs, Suporte multi-atendente com notas internas isoladas, Avaliações do App), Telemetria v2 e Confiabilidade em 7 dimensões. |
| Firebase App Check Web (reCAPTCHA v3) | **SDK integrado — ativação gratuita pendente no Console (P0)** | Não exige plano pago; depende apenas do cadastro da chave `VITE_FIREBASE_APPCHECK_SITE_KEY`. |
| Cloud Functions v2, Cloud Billing/Monitoring API, Pagamentos/Assinaturas | **Não ativos / Não implementados (Planejamento futuro)** | Mantidos deliberadamente fora de produção para preservar custo zero até necessidade técnica real comprovada. |
| App Android Nativo (Google Play) | **Planejado (P2–P3)** | PWA já responsivo e instalável; empacotamento Capacitor + conta Play Console permanecem no roadmap com validação pendente. |
