# TEVOK — Especificação de Segurança Firestore (Fase 0)

## 1. Modelo de Confiança e Invariantes de Dados

1. **Autenticação Obrigatória e E-mail Verificado**:
   - Nenhuma leitura ou escrita de dados de usuário é permitida sem `request.auth != null && request.auth.token.email_verified == true`.
   - Proibido `allow read, write: if request.auth != null;` ou qualquer acesso público a dados privados.

2. **Isolamento Absoluto entre Contas e Privacidade LGPD (Ownership & Privacy)**:
   - Todos os documentos sob `/users/{uid}/**` exigem `request.auth.uid == uid` (ou leitura estritamente limitada para operadores administrativos autorizados, **excluindo dados privados**).
   - Os campos `uid` (em `/users/{uid}`) e `ownerUid` (em `private`, `profiles` e `study_data`) são **imutáveis** e devem coincidir com `request.auth.uid` na criação e em todas as atualizações.
   - `allow list` em `/users` e subcoleções é proibido para usuários comuns e limitado (`limit <= 50`) apenas para administradores verificados. `/users/{uid}/private/**` (`account_pii`, `migration_log`, `security_events`) e `/users/{uid}/profiles/{slot}/study_data/library` (diários, anotações pessoais e diário de Formação Cristã) são **estritamente exclusivos do titular** (`isOwner`) e **nunca legíveis por administradores**.

3. **Isolamento entre Perfis e Limite Máximo Rígido de 3 Perfis por Conta**:
   - Os perfis residem em `/users/{uid}/profiles/{profileId}`, onde `profileId` deve obrigatoriamente pertencer ao conjunto fechado `['slot_1', 'slot_2', 'slot_3']`.
   - O campo `slot` deve coincidir com `profileId` e é imutável.
   - Isso garante **no nível do servidor (Firestore Rules)** que nenhuma conta consiga criar um 4º perfil (mesmo via requisições diretas à API REST do Firestore).
   - Os dados de estudo de cada perfil são isolados em `/users/{uid}/profiles/{profileId}/study_data/{bucketId}` com `bucketId in ['progress', 'quizzes', 'library', 'ministry']`.

4. **Proteção de Integridade de Progressão (XP, Revisão e Migração)**:
   - `xp` deve ser inteiro não negativo (`>= 0 && <= 1000000`).
   - Em atualizações regulares (`migrationApplied` inalterado), `xp` não pode ser reduzido nem inflado arbitrariamente em um único salto: `incoming.xp >= existing.xp && incoming.xp <= existing.xp + 500` (exceto ajustes administrativos auditados via `isValidAdminProfilePatch`).
   - A transferência de progresso legado (`localStorage` -> nuvem) só é permitida uma única vez (`migrationApplied: false -> true`, imutável depois de `true`) e limitada a teto razoável (`<= 100000` XP).
   - `revision` inicia em `1` e deve incrementar exatamente `+1` a cada atualização, garantindo controle otimista de concorrência contra sobrescritas silenciosas entre abas/dispositivos.

5. **Isolamento de PII, RBAC Administrativo e Prevenção de Escalação de Privilégios**:
   - E-mail e metadados privados ficam isolados em `/users/{uid}/private/account_pii`, nunca expostos a outros usuários ou administradores.
   - A coleção `/admins/{uid}` suporta RBAC granular (`super_admin`, `users_admin`, `content_admin`, `analytics_admin`, `support_admin`, `operations_admin`), gerenciável exclusivamente por `isSuperAdmin()` sem auto-remoção/rebaixamento do próprio Super Admin. Usuários comuns jamais podem criar ou alterar `/admins/{uid}` ou `/users/{uid}.isAdmin`.
   - `/admin_logs/{docId}` é imutável (*append-only*: `allow update, delete: if false`), `/admin_interventions/{uid}` registra intervenções administrativas sem exclusão pelo cliente, e `/admin_error_logs/{docId}` armazena apenas diagnósticos sanitizados sem PII.
   - Nenhum documento aceita campos não listados (`keys().hasOnly(...)` na criação e `affectedKeys().hasOnly(...)` na atualização).

6. **Integridade Temporal**:
   - `createdAt` deve ser igual a `request.time` na criação e é imutável.
   - `updatedAt` deve ser igual a `request.time` em toda criação e atualização.

---

## 2. Vetores Adversariais ("Dirty Dozen")

| # | Ataque | Payload / Ação Maliciosa | Resultado Esperado |
|---|--------|--------------------------|--------------------|
| 1 | Acesso não autenticado | `get` em `/users/uidA/profiles/slot_1` sem token | **DENY** |
| 2 | Leitura entre usuários | Usuário B (`uidB`) tenta ler `/users/uidA/profiles/slot_1` | **DENY** |
| 3 | Escrita entre usuários | Usuário B (`uidB`) tenta atualizar `/users/uidA/profiles/slot_1/study_data/library` | **DENY** |
| 4 | Bypass do limite de 3 perfis | Usuário A tenta criar `/users/uidA/profiles/slot_4` ou UUID aleatório | **DENY** |
| 5 | Escalação arbitrária de XP | Usuário A tenta atualizar `xp: 10 -> 999999` em um único update | **DENY** |
| 6 | Replay de migração | Usuário A com `migrationApplied == true` tenta redefinir para `false` ou injetar XP | **DENY** |
| 7 | Injeção de campo administrativo | Usuário A envia `{ role: "admin", isAdmin: true }` em `/users/uidA` ou `/profiles/slot_1` | **DENY** (`hasOnly` bloqueia) |
| 8 | Auto-promoção em `/admins` | Usuário A tenta `create` em `/admins/uidA` | **DENY** (`write: if false`) |
| 9 | Spoofing de `ownerUid` | Usuário A tenta gravar `ownerUid: "uidB"` em `/users/uidA/profiles/slot_1` | **DENY** |
| 10 | Adulteração de timestamp / concorrência | Usuário A envia `updatedAt` antigo ou mantém `revision` repetida | **DENY** |
| 11 | Exclusão cruzada de perfil | Usuário B tenta `delete` em `/users/uidA/profiles/slot_2` | **DENY** |
| 12 | Bucket arbitrário / sobrecarga | Usuário A tenta criar `/study_data/evil_bucket` ou strings > limite | **DENY** |
