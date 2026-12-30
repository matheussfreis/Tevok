# DOCUMENTAÇÃO ADMINISTRATIVA — CENTRAL ADMINISTRATIVA TEVOK

**Versão oficial:** `0.6.3` (Alpha)  
**Última atualização:** `30/12/2026`  
**Esquema de cache PWA:** `v23`  
**Regra de ouro:** Nenhuma estimativa, simulação ou ausência de dado pode ser apresentada como número real confirmado.

---

## 1. Arquitetura de Governança & Controle de Acesso (RBAC)

A Central Administrativa do Tevok (`AdminPanelModule.tsx` + `src/components/admin/*`) reúne **23 áreas integradas**, busca global (`Ctrl+K`), modo de simulação segura (**Dry-Run**) e proteção estrita via **RBAC de 7 papéis e 29 permissões granulares** (`src/services/adminAccess.ts`):

| Papel RBAC | Escopo Principal | Escrita Financeira / Roadmap |
| :--- | :--- | :--- |
| `super_admin` | Controle total (29/29 permissões), gestão de papéis `/admins/{uid}` e reversões. | Sim |
| `operations_admin` | Operações, módulos, traduções, saúde técnica, qualidade/suporte, financeiro de planejamento e roadmap. | Sim |
| `analytics_admin` | Leitura de analytics executivo, confiabilidade, avaliações do app, saúde técnica, financeiro e simuladores. | Somente leitura financeira/roadmap |
| `content_admin` | Conteúdos, pedagogia dos 66 livros, colecionáveis, conquistas e tarefas/jornadas. | Não |
| `users_admin` | Diagnóstico sem PII e intervenções auditadas em contas (`/admin_interventions`). | Não |
| `support_admin` | Suporte operacional, gestão de bugs/chamados, diagnósticos sanitizados e visualização de logs. | Não |
| `support_attendant` | **Atendente de Suporte** *(Novo v0.6.3)*: focado estritamente em triagem de bugs e atendimento assíncrono (`bugs:view/manage`, `support:view/manage`), sem acesso a financeiro, configurações ou permissões. | Não |

### 1.1. Garantias LGPD & Isolamento de Dados
- Administradores **nunca** têm leitura em `/users/{uid}/private/*`, `/users/{uid}/profiles/{slot}/study_data/library` (diários privados, notas pessoais e preferência religiosa) ou `/users/{uid}/profile_media/*`.
- Todas as leituras administrativas são **sob demanda (lazy-load, zero polling)** com `limit` estrito aplicado tanto no cliente quanto nas regras `firestore.rules`.
- Toda ação administrativa relevante registra trilha append-only em `/admin_logs/{docId}` (com diff e justificativa).

---

## 2. As 20 Áreas da Central Administrativa

1. **Visão Geral** (`AdminOverviewTab.tsx`) — resumo executivo, DAU/WAU/MAU, retenção com guarda de amostra, cartão de Confiabilidade de Dados e saúde rápida.
2. **Confiabilidade de Dados** (`AdminDataReliabilityTab.tsx`) — *(Nova na v0.6.2)* auditoria automática em **7 dimensões** com estados `confiavel | limitado | inconsistente | indisponivel`, causa objetiva e ação corretiva.
3. **Analytics Completo** (`AdminAnalyticsFullTab.tsx`) — telemetria canônica v2, funil sem clamp em 100%, alertas de legado v1, coortes D1/D7/D30 com guarda de amostra (`MIN = 5`), usuários recorrentes e retenção por módulo.
4. **Saúde & Firebase** (`AdminTechnicalHealthTab.tsx`) — telemetria real de sessão, **tabela de auditoria de infraestrutura & segurança em 7 colunas** (10 serviços) e **guia gratuito em 4 etapas** para Firebase App Check Web (reCAPTCHA v3).
5. **Central Financeira (Planejamento)** (`AdminFinanceTab.tsx`) — gestão manual estritamente para planejamento interno (zero cobranças/pagamentos) separada em **7 categorias** sem zeros falsos.
6. **Simuladores Estratégicos** (`AdminSimulatorsTab.tsx`) — simuladores isolados de Crescimento/Infraestrutura (3/6/12/24m) e Cenários Financeiros (**Conservador, Moderado, Otimista** + Personalizado) com break-even e **capital necessário estimado**.
7. **Monetização Futura (Simulação)** (`AdminSimulatorsTab.tsx` modo monetização) — estudo puramente hipotético de sustentabilidade futura, 100% desconectado de cobrança real.
8. **Roadmap Estratégico (P0–P4)** (`AdminRoadmapTab.tsx`) — 9 frentes com prioridades `P0`–`P4`, justificativa, dependências, custos planejado/real, critérios e bloqueio duro de conclusão sem `validationEvidence`.
9. **Usuários & Intervenções** — diagnóstico sem PII e ações auditadas (`/admin_interventions`).
10. **Módulos** — governança real (`active`, `disabled`, `hidden`, `maintenance`) em `/public_meta/app_config`.
11. **Conquistas & XP** — catálogo de 356 conquistas e reconhecimentos comunitários (`/user_recognitions`).
12. **Tarefas & Jornadas** — acompanhamento dos 14 módulos de tarefas diárias e jornadas.
13. **Colecionáveis** — auditoria dos 203 flashcards e consistência de catálogo.
14. **Traduções Bíblicas** — controle por escopo preservando caches já salvos.
15. **Conteúdos & Pedagogia (66 Livros)** — auditoria curricular, matriz de integridade e reparo guiado.
16. **Notificações & Comunicados** — aviso global e categorias (com nota honesta sobre ausência de Web Push server-side).
17. **Diagnósticos & Reparo** — erros sanitizados (`/admin_error_logs`), logger de sessão e verificações de integridade.
18. **Logs & Auditoria** — histórico imutável (`/admin_logs`) com diff e reversão justificada.
19. **Configurações & RBAC** — gestão de operadores, manutenção, Dry-Run e parâmetros globais.
20. **Central de Exportações & Pacote ChatGPT** (`AdminGovernanceTab.tsx`) — **24 relatórios auditáveis** (PDF, XLSX, CSV, JSON) + **Pacote para Análise com ChatGPT (.zip)**.

---

## 3. Taxonomia de Classificação de Dados (Obrigatória)

Toda métrica exibida na UI ou exportada em PDF/XLSX/CSV/JSON/ZIP recebe uma classificação explícita:

| Selo | Significado Oficial | Exemplo |
| :--- | :--- | :--- |
| **`REAL`** | Medido diretamente em registros auditáveis do Firestore ou sessão ativa, com amostra suficiente e sem contradição matemática. | Contas ativas em `/users`, despesas confirmadas em `/admin_expenses`. |
| **`ESTIMADO`** | Derivado de conversão ou aproximação sobre dado real (ex.: câmbio USD→BRL ou custo/MAU). | Despesa em USD convertida pela taxa cadastrada. |
| **`SIMULADO`** | Gerado exclusivamente por premissas hipotéticas nos simuladores isolados. | Projeção de 24 meses, break-even e capital necessário. |
| **`INDISPONÍVEL`** | Sem fonte conectada, sem registros confirmados ou amostra zero (jamais substituído por `0` falso). | Cloud Billing API oficial, D7 sem coorte elegível, despesas sem confirmação. |
| **`INCONSISTENTE`** | Dados reais contraditórios detectados pela auditoria (ex.: `completes > starts` em docs legados v1). | Taxa bruta > 100% nunca truncada para 100%. |

---

## 4. Telemetria Canônica v2 & Rigor na Retenção

### 4.1. Eventos Canônicos v2 (`ANALYTICS_SCHEMA_VERSION = 2`)
- `activity_started`, `activity_completed`, `activity_abandoned`, `module_opened`, `session_started`, `session_ended`, `user_returned`, `feature_use`.
- **Pareamento determinístico:** cada conclusão é pareada com um início válido (`activityId`), prevenindo disparos duplicados (`shouldDeduplicateAnalyticsEvent`).
- **Sem clamp artificial em 100%:** se registros históricos apresentarem `completes > starts`, `rawCompletionRatePct` exibe o valor real (ex.: `650%`), `hasCompletionInconsistency = true` e o registro é sinalizado como **`INCONSISTENTE`** — nunca mascarado como `100%`.
- **Legado v1 preservado:** documentos antigos no Firestore não sofrem mutação silenciosa; quando o período selecionado mistura `v1` e `v2`, o painel alerta explicitamente sobre a não comparabilidade.

### 4.2. Retenção D1 / D7 / D30 (`MIN_SIGNIFICANT_COHORT_SAMPLE = 5`)
- **Elegibilidade temporal:** somente usuários cujo primeiro uso ocorreu há pelo menos 1, 7 ou 30 dias antes da data de referência entram na respectiva coorte.
- **Guarda de amostra mínima:**
  - `0` elegíveis → `"Dados insuficientes"` (`INDISPONIVEL`).
  - `1–4` elegíveis → classificação **`limitado`**, exibindo o tamanho exato da amostra e período observado (nunca exibindo `"100%"` isolado para `1` usuário).
  - `>= 5` elegíveis → classificação **`confiavel`** (`REAL`).

---

## 5. Auditoria de Confiabilidade em 7 Dimensões

Implementada em `src/utils/adminDataReliability.ts`:
1. **Integridade de eventos** (presença de `schemaVersion 2` vs legado `v1`, mistura de versões).
2. **Consistência de métricas** (detecção de `completes > starts`, taxas > 100% e falhas de pareamento).
3. **Cobertura histórica** (dias efetivamente cobertos na janela selecionada).
4. **Atualidade dos dados** (idade do registro mais recente).
5. **Disponibilidade de integrações** (Firestore/Auth ativos vs Cloud Billing/Monitoring e App Check pendentes).
6. **Contagem de registros inconsistentes** (quantidade exata de documentos/módulos afetados).
7. **Indicadores sem amostra suficiente** (coortes D1/D7/D30 e indicadores com `< 5` elegíveis ou `0` registros).

---

## 6. Infraestrutura, Segurança & Guia Gratuito de App Check

A aba **Saúde & Firebase** mantém uma matriz auditável em **7 colunas** (*Serviço, Estado real, Configuração necessária, Dependências, Custo conhecido ou não confirmado, Necessidade de contratação, Prioridade P0–P4*) para 10 serviços:
- **Ativos sem custo adicional:** Firebase Authentication, Cloud Firestore (plano Spark), Regras de Segurança (`firestore.rules`), Hospedagem Vercel (Hobby) e PWA/IndexedDB.
- **P0 gratuito pendente de ativação manual:** **Firebase App Check Web (reCAPTCHA v3)** — guia prático em 4 etapas disponível direto na aba:
  1. Criar par de chaves reCAPTCHA v3 (gratuito no Google Cloud / reCAPTCHA Admin) para o domínio `tevok.vercel.app`.
  2. Registrar a chave secreta no Firebase Console → App Check → Apps → Web (modo *Monitoramento* antes de *Enforce*).
  3. Cadastrar `VITE_FIREBASE_APPCHECK_SITE_KEY` nas variáveis de ambiente da Vercel e publicar novo build.
  4. Validar tokens válidos por 7 dias no console antes de habilitar *Enforce* no Firestore.
- **Adiados conscientemente (sem gasto prematuro):** Cloud Functions v2 (apenas scaffold local em `/functions`, **não ativo** — P3), Cloud Billing/Monitoring API (P3), conta Google Play / Android nativo (P2–P3) e domínio próprio (P2).

---

## 7. Planejamento Financeiro (7 Categorias) & Roadmap P0–P4

### 7.1. Separação Estrita em 7 Categorias (`adminFinance.ts`)
1. **Despesas pagas** (apenas `entryKind === 'despesa'` com `status === 'pago'`).
2. **Despesas pendentes** (`status === 'pendente'`).
3. **Despesas recorrentes confirmadas** (run-rate mensalizado de recorrentes pagas/confirmadas).
4. **Orçamento disponível** (teto configurado menos despesas pagas/pendentes do período).
5. **Investimentos planejados** (`entryKind === 'investimento'` ou status `'planejado'`).
6. **Projeções hipotéticas** (sempre vindas dos simuladores — selo `SIMULADO`).
7. **Receitas recebidas** (`entryKind === 'receita'` com `status === 'pago'`).

> **Regra anti-zero falso:** quando não existem lançamentos de despesas ou receitas, o valor só é exibido como `R$ 0,00 (REAL)` se o administrador marcar explicitamente a confirmação (`noExpensesConfirmed` / `noRevenueConfirmed`) com data de verificação (`recordsVerifiedUpToIso`). Caso contrário, exibe `"Não informado / sem confirmação"` (`INDISPONÍVEL`).

### 7.2. Governança do Roadmap P0–P4 (`adminRoadmap.ts` + `firestore.rules`)
- Prioridades oficiais: **`P0` (Crítico imediato)**, **`P1` (Alta prioridade)**, **`P2` (Média / curto-médio prazo)**, **`P3` (Expansão / escala futura)** e **`P4` (Backlog exploratório)**.
- **Bloqueio duro de conclusão em 3 camadas:** nenhuma tarefa pode receber `status = 'concluida'` sem `validationEvidence` preenchida (>= 5 caracteres). A validação é aplicada simultaneamente na interface (`AdminRoadmapTab.tsx`), no serviço (`adminPlanningService.ts`) e nas regras do banco (`firestore.rules`).

---

## 8. Exportações Auditáveis (24 Relatórios + Pacote ChatGPT `.zip`)

- **Catálogo de 24 relatórios** (`adminExports.ts`): preserva os 22 relatórios anteriores e adiciona **`confiabilidade_dados` (#23)** e **`seguranca_governanca` (#24)**.
- **Auditoria em Excel (`.xlsx`):** todos os relatórios incluem a aba **`Auditoria_Calculos`** contendo versão (`0.6.2`), data/hora exata de emissão, período, fórmulas aplicadas, regras de elegibilidade e limites conhecidos.
- **Pacote Sincronizado para Análise com ChatGPT (`.zip`):** gerado de um único snapshot coerente contendo `00_LEIA_ME_PROMPT_CHATGPT.md`, `01_dossie_executivo_tevok.pdf`, `02_planilha_completa_tevok.xlsx` (com as abas `Confiabilidade_Dados`, `Infra_Auditoria_7Col` e `Financeiro_7_Categorias`), `03_dados_estruturados_tevok.json`, CSVs sanitizados, `05_metodologia_e_formulas.md`, `06_fontes_e_limitacoes.md`, `07_simulacoes_selecionadas.json` e `08_resumo_infraestrutura_e_roadmap.md` — **100% livre de PII e diários privados**.

---

## 9. Separação Transparente de Pendências (v0.6.2)

- **Concluído no código e implantado (custo zero):** telemetria canônica v2, fim do clamp em 100%, preservação v1, guarda de amostra na retenção (`MIN = 5`), 20ª área Confiabilidade (7 dimensões), tabela de infra em 7 colunas + guia App Check gratuito, financeiro em 7 categorias sem zeros falsos, simuladores Conservador/Moderado/Otimista + capital necessário, Roadmap P0–P4 com bloqueio duro de conclusão em 3 camadas, `firestore.rules` validadas/implantadas, 24 relatórios + Pacote ChatGPT v0.6.2 e documentação completa.
- **Pendente de ação manual gratuita (fora do código):** cadastrar chave reCAPTCHA v3 e variável `VITE_FIREBASE_APPCHECK_SITE_KEY` na Vercel + Firebase Console (P0); coletar histórico real em `v2` com `>= 5` usuários elegíveis para maturação estatística de D1/D7/D30; preencher/confirmar registros financeiros reais no painel.
- **Adiado intencionalmente (exige orçamento ou escala comprovada):** upgrade Firebase Blaze / deploy de Cloud Functions v2, integração paga Cloud Billing/Monitoring API, registro Google Play Console (Android nativo) e domínio personalizado.

---

## 10. Seção Qualidade & Suporte (3 Novas Áreas na v0.6.3)

1. **Reportes de Bugs (`gestao_bugs` / `AdminQualityBugsTab.tsx`):** contador de bugs `novo` na barra lateral, filtros por status/prioridade/módulo, triagem auditada, retorno público opcional, tempo médio real de resolução (`INDISPONÍVEL` quando sem amostra), exportação CSV/JSON e **Notas Internas** restritas em `/bug_reports/{id}/internal_notes`.
2. **Central de Suporte Assíncrono (`central_suporte` / `AdminQualitySupportTab.tsx`):** fila com contador de pendentes, respostas públicas multi-atendente com autoria, acompanhamento da satisfação pós-conclusão (`0–5`), tempos reais de 1ª resposta e conclusão (`INDISPONÍVEL` quando sem amostra), exportação CSV/JSON e **Notas Internas** em `/support_tickets/{id}/internal_notes`.
3. **Avaliações Gerais do Aplicativo (`avaliacoes_app` / `AdminQualityReviewsTab.tsx`):** nota média geral `0–5`, distribuição por nota, motivos positivos/neutros/críticos, evolução mensal, taxa de participação (`avaliadores / convidados`) e exportação CSV/JSON.

