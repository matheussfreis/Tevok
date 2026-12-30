# Tevok — CHANGELOG

Versão atual: 0.6.9

Registro oficial, permanente e cronológico das alterações concluídas no Tevok.
Padrão de versionamento: `MAJOR.MINOR.PATCH` (dígitos de `0` a `9` em cada posição, incremento único por ciclo concluído).

---

## [0.6.9] — 30/12/2026

### Improved
- **Evolução de Ornamentos Especiais & Hierarquia Visual (`src/components/PrestigeFrameGeometry.tsx`, `src/components/ProfileFrameCard.tsx`, `src/components/ProfileAvatar.tsx`, `src/utils/frameCanvasRenderer.ts`)**:
  - Elevação visual inspirada no padrão `Doador X` para **Líder I** (`lider_sovereign`), **Mestre III** (`celestial_crown` evoluído), **Mestre II** (`mestre_grand_2`), **Mestre I** (`mestre_supreme_1`), **Assinantes** futuros (**Edição Ouro Editorial** e **Safira Imperial** com identidades próprias, mantidos `isFutureSubscriber: true` sem pagamento/checkout), **Alpha Test** (`community_alpha_relic` com selo `α`) e **Beta Test** (`community_beta_seal` com selo `β`), em SVG de card/medalhão e nos cartões compartilháveis PNG (`1:1`, `4:5`, `9:16`).
  - Simplificação intencional dos graus `Comum` (`Ferro`, `Bronze V–II` e marcos iniciais) para destacar claramente conquistas e tiers elevados, preservando **0% de filtro/tingimento** sobre a fotografia do usuário.

### Added
- **Dias Ativos (`Atividade I–VII`) & Tempo de Conta (`História I–XII`) (`src/config/prestigeOrnaments.ts`, `src/utils/profileFrames.ts`, `src/data/achievementsData.ts`, `src/components/ProfileFramesStudioModal.tsx`, `src/components/AchievementsModule.tsx`)**:
  - **7 molduras + 7 conquistas (`xpReward: 0`) de Dias Ativos**: `3, 7, 15, 30, 60, 180 e 365` dias civis distintos com estudo/leitura/prática real em `activeStudyDates` (sem contar simples abertura passiva ou eventos `sistema`/`achievement_unlocked`, deduplicado no mesmo dia e independente de `streakDays`). *Nota de transparência:* perfis legados consideram apenas datas reais já gravadas (antes limitadas a 365 entradas; agora ampliadas para `500`), sem fabricação de histórico passado.
  - **12 molduras + 12 conquistas (`xpReward: 0`) de Tempo de Conta**: `3d, 7d, 15d, 30d, 60d, 180d, 1, 2, 3, 4, 5 e 10 anos` calculados em dias civis exatos e aniversários anuais (tratando `29/02` em anos não bissextos) estritamente a partir de `createdLocalDate`/`joinedAt` imutável do banco (nunca `birthDate`).
  - Catálogo ampliado para **86 molduras** (novas abas `Dias Ativos`, `História` e `Assinante` no Estúdio) e **385/400 conquistas** com 19 ícones vetoriais exclusivos (`UnifiedAchievementIconSvg`) e desbloqueio idempotente no login/sincronização sem duplicidade.

### Security
- **Persistência & Firestore Rules (`firestore.rules`, `firebase-blueprint.json`, `src/engine/storage.ts`, `src/services/tevokRepository.ts`, `src/services/conflictResolver.ts`, `src/App.tsx`)**:
  - Limite de `activeStudyDates` elevado para `500` entradas no schema e regras de segurança (validadas com ESLint `0` erros/avisos e implantadas), mantendo `createdLocalDate` / `joinedAt` protegidos contra manipulação e preservando integralmente doutrina, conteúdo bíblico e pontuação de XP/ranks.

---

## [0.6.8] — 30/12/2026

### Improved
- **Fluxo de Confirmação na Modal de Molduras (`src/components/ProfileFramesStudioModal.tsx`, `src/components/ProfileModule.tsx`, `src/App.tsx`)**:
  - Selecionar qualquer moldura atualiza apenas a pré-visualização ao vivo (`Pré-visualização — não aplicada`), sem alterar definitivamente a moldura ativa antes da confirmação.
  - Quando a seleção difere da moldura ativa, exibe o botão em destaque **`APLICAR MUDANÇA`** ao lado de **`CONCLUIR`** (ocultado automaticamente quando não há alteração pendente).
  - Ao confirmar, executa persistência direta no Firestore (`saveProfileState`), atualizando imediatamente os cards de Perfil/Início/Ranking, e exibe erro inline preservando integralmente a moldura anterior em caso de falha.

### Added
- **Sistema Progressivo de Doadores em 10 Níveis (`Doador I` .. `Doador X`) (`src/config/donorTiers.ts`, `src/components/DonorFrameGeometry.tsx`, `src/utils/profileFrames.ts`, `src/data/achievementsData.ts`)**:
  - Faixas acumuladas em centavos inteiros BRL sem erro de arredondamento: `I` (R$ 1), `II` (R$ 20), `III` (R$ 50), `IV` (R$ 100), `V` (R$ 200), `VI` (R$ 500), `VII` (R$ 1.000), `VIII` (R$ 2.000), `IX` (R$ 5.000) e `X` (R$ 10.000).
  - **10 Molduras Ornamentais Evolutivas** (catálogo total elevado para **67 molduras**, mantendo `frame:donor:patron` retrocompatível para o nível `I`), escalando em geometria, filigranas, medalhões laterais, cristas superiores e auréolas em `ProfileFrameCard`, `ProfileAvatar`, Estúdio, Ranking e cartões compartilháveis PNG (`frameCanvasRenderer.ts`), com **0% de filtro/tingimento** sobre a fotografia.
  - **10 Conquistas Individuais Sem XP (`xpReward: 0`)** (`366/400` no catálogo), cada uma com ícone vetorial exclusivo (`DonorAchievementIconSvg`) e desbloqueio cumulativo em cascata (`1..N`).

### Security
- **Auditoria, Deduplicação & Estornos em `/donations` (`src/services/donorRecognitionService.ts`, `src/components/admin/AdminGamificationTab.tsx`, `firestore.rules`, `firebase-blueprint.json`)**:
  - Registro administrativo/futuro webhook com ID determinístico derivado de `providerRef` normalizado (bloqueando contagem duplicada), cálculo estrito sobre transações `status === 'verified'` em `amountCents` (`currency: 'BRL'`) e estorno/revogação com recálculo automático preservando reconhecimentos comunitários não ligados a doações.
  - Limite ampliado para `30` em `awardIds` e `specialRecognitionIds`; regras Firestore validadas com ESLint (`0` erros/avisos) e implantadas. Zero checkout ou cobrança no app.

---

## [0.6.7] — 30/12/2026

### Improved
- **Fotografia de Perfil Limpa (`src/components/ProfileModule.tsx`)**:
  - Removido o ícone permanente de câmera sobreposto à fotografia de perfil para dar protagonismo à imagem e valorizar o medalhão ornamental (`PhotoBezelSvg`).
  - A edição da fotografia continua integralmente funcional ao tocar na própria imagem e pela opção de edição de perfil.

### Added
- **Identificação Visual Progressiva Top 100 (`src/utils/profileFrames.ts`, `src/components/ProfileAvatar.tsx`, `src/utils/frameCanvasRenderer.ts`, `src/utils/shareCardCanvas.ts`)**:
  - 13 níveis visuais distintos em `formatRankingPositionBadge` com rótulo `TOP N` e micro-ornamentos exclusivos: `TOP 1` (ouro soberano + coroa), `TOP 2` (platina + diamantes duplos), `TOP 3` (bronze polido + diamante), `TOP 4–9` (ametista, rubi, safira, água-marinha, esmeralda e petróleo-ouro), `TOP 10` (cobalto + friso dourado), `TOP 30` (11–30), `TOP 50` (31–50) e `TOP 100` (51–100). Ocultado automaticamente para posições `>= 101`, ausentes ou perfis anônimos.
  - Posicionamento consistente diretamente **abaixo** da fotografia em todo o aplicativo: Perfil, Início, Pódio e Lista do Ranking (`gap-3` e espaçamento compacto mobile `390px`), Modal do Ranking, Estúdio de Molduras, Menu Lateral (`Layout.tsx`) e Configurações (`SettingsModule.tsx`) utilizando cache local sem leituras extras no Firestore.
  - Integrado aos cartões compartilháveis PNG (`drawCanvasTop100Badge`) diretamente abaixo do medalhão da foto em `1:1`, `4:5` e `9:16`, suprimindo a duplicação na borda externa e preservando 0% de filtro/sobreposição sobre o rosto.

---

## [0.6.6] — 30/12/2026

### Improved
- **Moldura Esculpida de Foto de Perfil (`src/components/ProfileAvatar.tsx`)**:
  - Preservada integralmente a moldura de card completo (`ProfileFrameCard.tsx`) aprovada e substituído o aro plano CSS ao redor da fotografia (`subtleRingOnly`) pelo medalhão concêntrico multicamadas **`PhotoBezelSvg`** com bisel metálico chanfrado, canal interno escuro rebaixado, filete gravado, brilho especular e fechos em miniatura específicos por material/raridade (`platinum_chevron`, `diamond_crystal`, `donor_sanctuary`, `celestial_crown`/`sovereign_halo`, `imperial_laurel`/`ranking_laurel`, `filigree_arch`/`community_sigil`/`subscriber_velvet`, `notched_crest`/`achievement_seal` e `classic_bezel`).
  - Zero filtros, sombras ou overlays sobre a fotografia nos formatos circular e arredondado (`w-5/6 h-5/6` estritamente dentro do canal escuro).

### Fixed
- **Composição de Camadas e Moldura Externa no Compartilhamento PNG (`src/utils/frameCanvasRenderer.ts`, `src/utils/shareCardCanvas.ts`)**:
  - Removido o gradiente radial que lavava/tingia a foto do usuário em `drawCanvasOrnamentalFrame`.
  - Criado **`drawCanvasPhotoBezel`** desenhado estritamente fora do raio `r` da fotografia (comprovação por auditoria RGB de **0% de alteração** nos pixels do rosto em todos os formatos).
  - Criado **`drawCanvasCardOrnamentalFrame`** aplicado como camada final (**Camada 5**) ao redor da borda completa do cartão PNG exportado (`1:1`, `9:16` e `4:5`), replicando fielmente `ProfileFrameCard` com cantos, cristas de topo com folga segura, fechos laterais, selo `DOADOR DO TEVOK` e badge `#N`.

### Changed
- **Reconstrução do Monograma Integrado TVK & 6 Variantes Oficiais (`src/config/tvkBrandGeometry.ts`, `src/components/TevokBrandMark.tsx`, `public/brand/*`, `public/icon.svg`, `public/pwa-*.png`, `public/apple-touch-icon.png`)**:
  - Fonte única matemática (`TVK_MONOGRAM_VERTICES`) em contorno contínuo de 17 vértices sem emendas na matriz `1024×1024` (`X 147..876`, `Y 147..876`), unindo **T**, **V** e **K** em um único símbolo geométrico coeso nas cores oficiais `#D4AC33`, `#0A192E`, `#FFFFFF` e `#000000`.
  - Geradas todas as 6 variantes oficiais em SVG vetorial + PNG `1024×1024` em `public/brand/` (`gold-on-navy`, `gold-transparent`, `black-transparent`, `white-transparent`, `black-on-white` e `white-on-black`), além do ícone dedicado e ícones PWA adaptativos (`180`, `192`, `512` e `maskable 512`). *Observação:* repositório Vite/PWA web sem pasta nativa `android/`.

---

## [0.6.5] — 30/12/2026

### Added
- **Categoria Exclusiva `DOADOR` & Fluxo de Verificação sem Checkout** (`src/utils/profileFrames.ts`, `src/services/donorRecognitionService.ts`, `src/data/achievementsData.ts`, `src/components/admin/AdminGamificationTab.tsx`, `firestore.rules`):
  - Nova 6ª categoria no catálogo de molduras (**58 molduras no total**), estreando **Santuário do Doador** (`frame:donor:patron`, estilo `donor_sanctuary` em ouro champagne e âmbar rosado com selo discreto *Doador do Tevok*) e a conquista exclusiva `ach-dev-donor-supporter`.
  - Desbloqueio estritamente via confirmação verificada em `/donations/{donationId}` + `/user_recognitions/{uid}` registrada pela administração (`recordVerifiedDonationAdmin`) ou futuro provedor/webhook confiável. Regras Firestore endurecidas com `isOwner(resource.data.uid)` (e-mail verificado), validadas com ESLint (`0` erros/avisos) e implantadas. **Zero checkout, cobrança ou simulação no lado do usuário.**
- **Moldura Ornamental em Card Completo (`src/components/ProfileFrameCard.tsx`)**:
  - Os ornamentos agora envolvem **todo o card de perfil** em **Início** (`Dashboard.tsx`), **Perfil** (`ProfileModule.tsx`), **Estúdio de Molduras** (`ProfileFramesStudioModal.tsx` — pré-visualização em tempo real do card completo) e **Modal de Perfil no Ranking** (`LeaderboardProfileModal.tsx`), com avatar harmonizado via `subtleRingOnly` (sem empilhar coroas duplicadas) e margens seguras contra cortes/sobreposição de 320px a 1440px.

### Improved
- **Evolução Visual dos Ornamentos & Separação Platina vs Diamante** (`src/utils/profileFrames.ts`, `src/components/ProfileAvatar.tsx`, `src/utils/frameCanvasRenderer.ts`, `src/index.css`):
  - **Platina** (`platinum_chevron`): titânio escovado frio, chevrons arquitetônicos escalonados e rebites hexagonais.
  - **Diamante** (`diamond_crystal`): facetas prismáticas cristalinas, raios e cintilações com brilho suave respeitando `prefers-reduced-motion`.
  - Escalonamento visual progressivo entre divisões `V → I` (`Mestre III → I`) refletido no card, avatar SVG e exportação PNG em Canvas 2D.

### Fixed
- **Persistência e Proteção de Molduras Dinâmicas** (`src/utils/profileFrames.ts`, `src/components/ProfileModule.tsx`, `src/components/Dashboard.tsx`, `src/components/SettingsModule.tsx`, `src/App.tsx`):
  - Adicionado `rankingStatusResolved` em `resolveEffectiveProfileFrame()`: molduras dinâmicas de ranking não são mais limpas prematuramente enquanto o snapshot do ranking ainda está carregando ou indisponível na sessão.
  - Propagados `persistedUnlockedFrameIds`, posição em cache (0 leituras extras no Firestore) e `rankingStatusResolved` entre Perfil, Início, Barra Lateral, Configurações e Cartões Compartilháveis.

### Changed
- **Nova Logo Geométrica TVK & Ícones Web/PWA Regenerados** (`public/icon.svg`, `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png`, `public/apple-touch-icon.png`, `src/components/TevokBrandMark.tsx`, `src/components/ConnectionFailureScreen.tsx`, `src/utils/shareCardCanvas.ts`):
  - Substituição exclusiva da marca (sem alterar paleta, tipografia ou layout) pelo monograma geométrico **TVK** em Midnight Navy (`#0C1829`) e Dourado (`#DFB858`/`#F8E7B4`/`#B6801B`), com ícones PNG rasterizados em alta precisão (incluindo variante maskable full-bleed) e marca compacta em `ConnectionFailureScreen.tsx`. *Observação:* este repositório é Vite/PWA web e não possui pasta nativa `android/`.

---

## [0.6.4] — 30/12/2026

### Improved
- **Ícones Interativos no Card de Perfil & Padrão Global de Tooltip por Toque Longo** (`src/components/ui/InteractiveIconButton.tsx`, `src/utils/interactiveIconTooltip.ts`, `src/components/ProfileModule.tsx`, `src/components/Layout.tsx`, `src/components/Dashboard.tsx`, `src/components/SettingsModule.tsx`):
  - Substituição dos botões textuais do card de informações do perfil (*Molduras*, *Compartilhar perfil*, *Editar perfil*, *Trocar perfil* e botão da câmera) por botões de ícone limpos, alinhados e com espaçamento consistente (mantendo contador numérico discreto nas molduras).
  - Padrão global de interação: **toque rápido** executa imediatamente a ação; **pressionar e segurar** (`>= 460ms`, cancelado automaticamente ao arrastar `> 10px`) exibe um tooltip flutuante explicativo em portal sem disparar a ação ao soltar; **hover** no desktop e **foco via teclado** (`:focus-visible`) exibem o mesmo tooltip com acessibilidade ARIA completa (`aria-label`, `aria-describedby`, `role="tooltip"`). Ícones meramente decorativos permanecem não clicáveis.
- **Redesenho Artístico das Molduras Ornamentais (SVG + Canvas 2D) & Aplicação Global Consistente** (`src/components/ProfileAvatar.tsx`, `src/utils/frameCanvasRenderer.ts`, `src/utils/shareCardCanvas.ts`, `src/utils/shareBuilders.ts`, `src/utils/shareCardModel.ts`, `src/services/tevokRepository.ts`):
  - Nova composição artística em múltiplas camadas para todas as categorias e raridades (biséis metálicos chanfrados, brilho especular, filigranas gravadas, arabescos, louros clássicos, prismas octagonais facetados, cristas heráldicas e coroas soberanas de 5 pontas) posicionadas estritamente fora da máscara interna (`r >= 43.6`) para nunca obstruir a foto ou as iniciais, com otimização `React.memo` e níveis de detalhe adaptativos conforme o tamanho do avatar.
  - Aplicação consistente da moldura equipada em **todo o aplicativo**: Perfil, Início (`Dashboard.tsx`), Barra Lateral Desktop (`Layout.tsx`), Cartões Compartilháveis PNG de Perfil e Ranking (`shareCardCanvas.ts`), Ranking Global (`LeaderboardSection.tsx`), Modal de Perfil no Ranking (`LeaderboardProfileModal.tsx`), Configurações (`SettingsModule.tsx`), Seletor de Perfis (`ProfileSelectorScreen.tsx`), Editor de Foto (`ProfilePhotoEditor.tsx`) e Estúdio de Molduras (`ProfileFramesStudioModal.tsx`).

### Fixed
- **Correção Definitiva de Centralização e Auditoria Completa de Modais** (`src/utils/modalStack.ts`, `src/components/ui/ModalShell.tsx`, `src/components/ProfileFramesStudioModal.tsx`, `src/components/BugReportModal.tsx`, `src/components/SupportCenterModal.tsx`, `src/components/AppReviewModal.tsx`, `src/components/ShareStudyModal.tsx`, `src/components/EditProfileModal.tsx`, `src/components/LeaderboardProfileModal.tsx`, `src/components/LegalModal.tsx`, `src/components/BibleModule.tsx`, `src/components/AchievementsModule.tsx`, `src/components/CharactersModule.tsx`, `src/components/TheologyModule.tsx`, `src/components/TermsModule.tsx`, `src/components/RichBibleText.tsx`, `src/components/SyncStatusIndicator.tsx`, `src/components/ProfileSelectorScreen.tsx`, `src/components/ProfileCreationWizard.tsx`, `src/components/RewardModal.tsx`, `src/components/QuizResultModal.tsx`, `src/components/RankMigrationNoticeModal.tsx`, `src/components/GuidedIntroModals.tsx`, `src/components/SectionIntroModal.tsx`, `src/components/PendingLogoutModal.tsx`, `src/components/AppTutorialModal.tsx`, `src/components/QuickStudiesModal.tsx`, `src/components/PWAInstallButton.tsx`, `src/components/CookieConsentBanner.tsx`, `src/components/admin/AdminGlobalSearchModal.tsx`, `src/components/admin/AdminSimulationModal.tsx`):
  - Eliminada a causa raiz de desalinhamento de modais (renderização dentro de containers com animação/transform ou barra lateral fixa): todos os modais do aplicativo agora montam via `createPortal(..., document.body)` dentro de `.teolearn-modal-viewport` com bloqueio seguro de viewport (`useModalViewportLock`), pilha centralizada de `z-index` ascendente (`modalStack.ts`), fechamento por `Escape` restrito exclusivamente ao modal do topo, cabeçalho/fechar sempre acessíveis e rolagem interna com `overscroll-contain` em Desktop e Mobile.

### Quality
- **Suíte de Testes v0.6.4, Zero Mutação Doutrinária & Versão `0.6.4`** (`src/utils/v064UiFramesAndModals.test.ts`, `src/config/versioning.ts`, `DOSSIE_TECNICO_TEVOK.md`, `DOSSIE_FUNCIONAL_TEVOK.md`): cobertura automatizada para posicionamento/tolerância de arraste do tooltip por toque longo, empilhamento e Escape de `modalStack`, integridade artística das 57 molduras e propagação segura de molduras em cartões compartilháveis (bloqueando molduras de assinante/inválidas e respeitando anonimato); preservação integral da doutrina central, conteúdos bíblicos e regras de XP/ranks/conquistas; atualização oficial para `0.6.4` (esquema PWA `v24`). — *Módulo: Interface Global / Modais / Molduras · Impacto: Alto*

---

## [0.6.3] — 30/12/2026

### Added
- **Sistema de Molduras Ornamentais & Personalização de Perfis** (`src/utils/profileFrames.ts`, `src/components/ProfileAvatar.tsx`, `src/components/ProfileFramesStudioModal.tsx`, `src/components/ProfileModule.tsx`, `src/components/LeaderboardSection.tsx`, `src/components/LeaderboardProfileModal.tsx`):
  - **38 molduras ornamentais permanentes de Rank**: uma moldura exclusiva e progressiva para cada uma das 38 divisões oficiais (`Ferro V` até `Mestre I`).
  - **7 molduras permanentes de Conquistas especiais**: vinculadas a conquistas de maior raridade/marcos profundos, desbloqueadas exclusivamente quando a conquista está realmente obtida.
  - **5 molduras permanentes de Reconhecimento de Comunidade**: **Alpha**, **Beta**, **Colaborador**, **Apoiador de Fase Especial** e **Pioneiro** (extensível), concedidas exclusivamente mediante elegibilidade verificada em `/user_recognitions/{uid}` pela administração — nunca auto-concedidas no cadastro e sem vantagem em XP ou ranking.
  - **Estrutura preparada para futuras molduras de Assinante** (`isFutureSubscriber: true`): catalogadas com transparência e rigorosamente bloqueadas no cliente/regras Firestore, sem implementar pagamentos, checkout, gateways ou cobranças.
  - **5 molduras dinâmicas do Ranking Global** (`Top 100`, `Top 50`, `Top 10`, `Top 3` e `1º Lugar #1`): ativas somente enquanto o estudante ocupar a posição real no ranking, com selo proporcional discreto (`#1`..`#100`) na borda inferior sem cobrir o rosto e desativação automática limpa (retornando à moldura permanente de fallback sem revogar nenhuma conquista permanente) ao perder a faixa.
  - **Estúdio de Molduras**: modal dedicado no Perfil com prévia em tempo real, filtros por categoria e desbloqueadas, regras claras (permanente vs dinâmica) e aplicação/remoção em um clique.
- **Reporte de Problemas em Configurações** (`src/components/BugReportModal.tsx`, `src/components/SettingsModule.tsx`, `src/services/qualityFeedbackService.ts`): envio de falhas técnicas por módulo e categoria, anexo automático e transparente de metadados técnicos seguros (`appVersion`, `viewport`, `platformSummary`, `online`), confirmação com protocolo e acompanhamento de status em "Meus reportes" com isolamento absoluto de notas internas da equipe.
- **Central de Suporte Estritamente Assíncrona & Avaliação Pós-Conclusão** (`src/components/SupportCenterModal.tsx`, `src/utils/qualityFeedback.ts`): abertura de solicitações por categoria, histórico de mensagens com autoria, acompanhamento de status (`recebido`, `aguardando_analise`, `em_atendimento`, `aguardando_usuario`, `concluido`), sem chatbot e sem promessa de atendimento em tempo real. A **Avaliação do Atendimento (0 a 5 estrelas)** fica bloqueada até o chamado receber ao menos 1 resposta da equipe e atingir o status `concluido` (validado tanto no cliente quanto em `firestore.rules`).
- **Avaliação Geral do Aplicativo Discreta e Equilibrada** (`src/components/AppReviewModal.tsx`, `src/App.tsx`): convite ocasional exibido exclusivamente em contexto calmo na tela inicial (nunca interrompendo aulas, leitura bíblica, quizzes, orações ou modais), respeitando "Avaliar depois" (snooze), "Não perguntar novamente" e usuários já avaliados; nota de `0` a `5`, até `3` motivos equilibrados (positivos, neutros e críticos), comentário opcional, zero recompensas e zero indução positiva; também acessível voluntariamente em Configurações.
- **Central Administrativa Ampliada para 23 Áreas (Grupo Qualidade & Suporte) & RBAC Multi-Atendente** (`src/components/admin/AdminQualityBugsTab.tsx`, `src/components/admin/AdminQualitySupportTab.tsx`, `src/components/admin/AdminQualityReviewsTab.tsx`, `src/components/AdminPanelModule.tsx`, `src/services/adminAccess.ts`):
  - **Reportes de Bugs**: KPIs reais, contador de novos pendentes na barra lateral, filtros, exportação CSV/JSON, triagem de status/prioridade/retorno público, tempo médio real de resolução (`INDISPONÍVEL` quando sem amostra) e **Notas Internas** restritas em `/bug_reports/{id}/internal_notes`.
  - **Central de Suporte**: fila de chamados com contador de pendentes, respostas públicas multi-atendente com autoria registrada, satisfação pós-conclusão (0–5), tempos médios reais de 1ª resposta e conclusão (`INDISPONÍVEL` quando sem amostra), exportação CSV/JSON e **Notas Internas** em `/support_tickets/{id}/internal_notes`.
  - **Avaliações do App**: nota média geral (0–5), distribuição real de 0 a 5, motivos mais citados com polaridade, evolução mensal, feed filtrável de comentários e taxa de participação (avaliadores vs convidados).
  - **RBAC expandido para 7 papéis / 29 permissões**: adição do papel dedicado **`support_attendant` (Atendente de Suporte)** e das 5 permissões granulares `bugs:view`, `bugs:manage`, `support:view`, `support:manage` e `reviews:view`.

### Security & Quality
- **Regras Firestore Endurecidas e Implantadas, Zero Mutação Doutrinária & Versão `0.6.3`** (`firestore.rules`, `firebase-blueprint.json`, `src/config/versioning.ts`, `src/utils/v063Expansion.test.ts`): regras validadas via ESLint (`0` erros/avisos) e implantadas ao vivo no Firebase garantindo isolamento total das subcoleções `/internal_notes`, proteção anti-fraude para `serviceRating`, `equippedFrameId` e `frame:subscriber:*`; preservação integral da doutrina central, conteúdos bíblicos, XP, ranks e dados existentes; atualização da versão oficial para `0.6.3` (esquema PWA `v23`). — *Módulo: Perfil / Qualidade / Suporte / Central Administrativa · Impacto: Alto*

---

## [0.6.2] — 30/12/2026

### Fixed
- **Telemetria Canônica v2 & Eliminação do Clamp Artificial em 100%** (`src/utils/analyticsAggregation.ts`, `src/services/analyticsService.ts`, `src/App.tsx`): corrigida definitivamente a distorção observada no pacote da v0.6.1 (`8` inícios vs `52` conclusões exibidos como `100%`). Adoção dos eventos canônicos v2 (`activity_started`, `activity_completed`, `activity_abandoned`, `module_opened`, `session_started`, `session_ended`, `user_returned`, `feature_use`) com `ANALYTICS_SCHEMA_VERSION = 2`, pareamento determinístico por `activityId`, deduplicação de eventos repetidos e proibição de mascarar taxas acima de `100%` (agora sinalizadas explicitamente como `INCONSISTENTE` com `rawCompletionRatePct` real). Documentos legados `v1` no Firestore são preservados intactos sem mutação silenciosa, acompanhados de aviso claro de não comparabilidade entre períodos `v1` e `v2`.
- **Rigor Estatístico na Retenção D1 / D7 / D30** (`src/utils/analyticsAggregation.ts`, `src/components/admin/AdminAnalyticsFullTab.tsx`, `src/components/admin/AdminOverviewTab.tsx`): implementada guarda de amostra mínima (`MIN_SIGNIFICANT_COHORT_SAMPLE = 5`) além da elegibilidade temporal real. Quando há `0` elegíveis, exibe `"Dados insuficientes"` (`INDISPONÍVEL`); quando há `1–4` elegíveis, classifica como `limitado` e jamais apresenta um manchete seco `"100%"` sem o tamanho real da amostra e o período observado. Adicionados usuários recorrentes no período, retenção por módulo e taxa de abandono.

### Added
- **20ª Área Administrativa — Confiabilidade de Dados (7 Dimensões)** (`src/utils/adminDataReliability.ts`, `src/components/admin/AdminDataReliabilityTab.tsx`, `src/components/AdminPanelModule.tsx`): auditoria automática e transparente em 7 dimensões (integridade de eventos, consistência de métricas, cobertura histórica, atualidade dos dados, disponibilidade de integrações, contagem de registros inconsistentes e indicadores sem amostra suficiente), atribuindo status `confiavel | limitado | inconsistente | indisponivel`, causa objetiva e correção sugerida.
- **Tabela de Auditoria de Infraestrutura & Segurança (7 Colunas) + Guia Gratuito App Check** (`src/utils/adminIntelligence.ts`, `src/components/admin/AdminTechnicalHealthTab.tsx`): matriz completa com 10 serviços em 7 colunas (*Serviço, Estado real, Configuração necessária, Dependências, Custo conhecido ou não confirmado, Necessidade de contratação, Prioridade P0–P4*), diferenciando explicitamente o scaffold local de `/functions` de um deploy ativo e incluindo guia prático gratuito em 4 etapas para ativação do **Firebase App Check Web (reCAPTCHA v3)** sem exigir upgrade prematuro para o plano Blaze.
- **24 Relatórios Auditáveis & Documentação Completa (Técnica, Funcional e Administrativa)** (`src/utils/adminExports.ts`, `src/utils/chatgptExportPackage.ts`, `DOSSIE_TECNICO_TEVOK.md`, `DOSSIE_FUNCIONAL_TEVOK.md`, `DOCUMENTACAO_ADMINISTRATIVA_TEVOK.md`): catálogo ampliado de 22 para **24 relatórios** (novos: `confiabilidade_dados` #23 e `seguranca_governanca` #24), aba `Auditoria_Calculos` nos exports `.xlsx` e novas abas `Confiabilidade_Dados`, `Infra_Auditoria_7Col` e `Financeiro_7_Categorias` no Pacote ChatGPT `.zip`, com classificação explícita `REAL` / `ESTIMADO` / `SIMULADO` / `INDISPONÍVEL` / `INCONSISTENTE` em cada métrica.

### Changed
- **Painel Financeiro de Planejamento (7 Categorias Sem Zeros Falsos) & Simuladores** (`src/utils/adminFinance.ts`, `src/utils/adminSimulators.ts`, `src/components/admin/AdminFinanceTab.tsx`, `src/components/admin/AdminSimulatorsTab.tsx`): uso estritamente voltado ao planejamento interno (zero pagamentos, checkout ou cobranças). Separação rígida em 7 categorias independentes (1. Despesas pagas, 2. Despesas pendentes, 3. Recorrentes confirmadas, 4. Orçamento disponível, 5. Investimentos planejados, 6. Projeções hipotéticas, 7. Receitas recebidas), exibindo `R$ 0,00` como `REAL` somente quando confirmado via `noExpensesConfirmed` / `noRevenueConfirmed` ou registros auditados. Simuladores padronizados em **Conservador**, **Moderado** e **Otimista** (+ Personalizado) com cálculo explícito de ponto de equilíbrio (`breakEvenMonth`) e capital necessário estimado (`estimatedCapitalNeededBrl`).
- **Roadmap Estratégico P0–P4 com Bloqueio Duro de Conclusão Sem Evidência** (`src/utils/adminRoadmap.ts`, `src/services/adminPlanningService.ts`, `src/components/admin/AdminRoadmapTab.tsx`, `firestore.rules`): prioridades padronizadas em `P0`–`P4` (com compatibilidade de leitura para prioridades legadas), campos `justification` e `validationEvidence`, e bloqueio estrito em 3 camadas (UI, serviço e regras Firestore) impedindo marcar qualquer tarefa como `concluida` sem evidência de validação registrada.

### Security & Quality
- **Regras Firestore Validadas e Implantadas, Zero Mutação Doutrinária & Versão `0.6.2`** (`firestore.rules`, `firebase-blueprint.json`, `src/config/versioning.ts`, `src/utils/v062StrategicUpgrade.test.ts`): `firestore.rules` validadas com ESLint (`0` erros/avisos) e implantadas ao vivo; preservação integral da doutrina Batista Pentecostal, conteúdos bíblicos, usuários, conquistas, XP, ranks e históricos; atualização da versão oficial para `0.6.2` (esquema PWA `v22`). — *Módulo: Central Administrativa / Telemetria / Governança · Impacto: Alto*

---

## [0.6.1] — 30/12/2026

### Added
- **Expansão da Central Administrativa (14 → 19 Áreas Integradas)** (`src/components/AdminPanelModule.tsx`, `src/components/admin/AdminTechnicalHealthTab.tsx`, `src/components/admin/AdminFinanceTab.tsx`, `src/components/admin/AdminSimulatorsTab.tsx`, `src/components/admin/AdminRoadmapTab.tsx`): preservadas integralmente todas as 14 áreas anteriores, os 6 papéis RBAC e o modo Dry-Run, incorporando 5 novas áreas sob o grupo **Inteligência & Finanças** com carregamento sob demanda (lazy-load sem polling):
  - **Saúde & Firebase** (`src/utils/adminIntelligence.ts`, `src/services/runtimeLogger.ts`): separa explicitamente telemetria real coletada pelo app na sessão (leituras/escritas/erros Firestore por coleção, PWA, latência) das métricas oficiais de Cloud Monitoring / Cloud Billing (marcadas como `INDISPONIVEL` até integração server-side externa), exibindo referências Spark vs Blaze, App Check, Play Integrity e prontidão Android/Capacitor.
  - **Central Financeira** (`src/utils/adminFinance.ts`, `src/services/adminPlanningService.ts`): cadastro/edição/exclusão auditada de despesas manuais (BRL e USD com conversão explícita marcada como `ESTIMADO`) em `/admin_expenses` e teto de orçamento/câmbio em `/admin_finance_config/budget_settings`, separando estritamente orçamento configurado de gasto real pago, recorrente vs pontual e custo por MAU (ou `INDISPONÍVEL` quando MAU = 0).
  - **Simuladores Isolados & Monetização** (`src/utils/adminSimulators.ts`): 3 simuladores 100% isolados de produção (zero mutação de contas/receitas reais) — Crescimento & Infraestrutura (horizontes 3/6/12/24 meses, migração Spark → Blaze e gargalos), Cenários Financeiros (Conservador, Moderado, Acelerado, Personalizado) e Monetização & Break-Even (mensal/anual, churn, taxas de loja/gateway, receita líquida, resultado operacional e ponto de equilíbrio) com salvamento em `/admin_simulations` e exportação JSON.
  - **Roadmap Estratégico em 9 Frentes** (`src/utils/adminRoadmap.ts`): gestão de tarefas em `/admin_roadmap` cobrindo Infraestrutura, Firebase, Android, Segurança, LGPD, Monetização, UX, Marketing e Lançamento, com prioridade, status, dependências, prazo, responsável, custo planejado vs real, critérios de conclusão e backlog realista inicial (nunca marcado automaticamente como concluído).
- **Dashboard Executivo & Analytics Ampliado** (`src/utils/analyticsAggregation.ts`, `src/components/admin/AdminOverviewTab.tsx`, `src/components/admin/AdminAnalyticsFullTab.tsx`): adicionados períodos `12m` e `custom` (intervalo livre), cálculo real de **DAU / WAU / MAU**, Stickiness, **Retenção de Coorte D1 / D7 / D30** (retornando `INDISPONÍVEL` quando não há coorte elegível), **Reativação 14d**, novos cadastros, distribuição de Ranks no ranking público e painel de proveniência exibindo classificação (`REAL` / `ESTIMADO` / `SIMULADO` / `INDISPONÍVEL`), fonte, período, cálculo e limitações.
- **22 Relatórios Oficiais & "Exportar Pacote para Análise com ChatGPT (.zip)"** (`src/utils/adminExports.ts`, `src/utils/chatgptExportPackage.ts`, `src/utils/xlsxGenerator.ts`, `src/components/admin/AdminGovernanceTab.tsx`): catálogo ampliado de 15 para **22 relatórios** (PDF, Excel `.xlsx` multi-abas, CSV UTF-8 e JSON) e criação do gerador sincronizado de pacote `.zip` com 14 arquivos gerados a partir de um único snapshot (mesma data/hora e período): `00_LEIA_ME_PROMPT_CHATGPT.md`, `01_dossie_executivo_tevok.pdf`, `02_planilha_completa_tevok.xlsx`, `03_dados_estruturados_tevok.json`, 6 tabelas em `04_csv/*.csv`, `05_metodologia_e_formulas.md`, `06_fontes_e_limitacoes.md`, `07_simulacoes_selecionadas.json` e `08_resumo_infraestrutura_e_roadmap.md`, além de botão para baixar qualquer arquivo individual do mesmo snapshot.

### Security & Quality
- **RBAC Expandido (24 Permissões), Regras Firestore Implantadas & Suíte `v0.6.1`** (`src/services/adminAccess.ts`, `firestore.rules`, `firebase-blueprint.json`, `src/utils/v061AdminExpansion.test.ts`): adicionadas 6 novas permissões (`health:view`, `finance:view`, `finance:manage`, `simulators:use`, `roadmap:view`, `roadmap:manage`) aos 6 papéis existentes, regras endurecidas para `/admin_expenses`, `/admin_finance_config`, `/admin_simulations`, `/admin_roadmap` e formato `zip` em `/admin_reports` (ESLint `0` erros/avisos e implantadas), garantia absoluta de isolamento LGPD (zero acesso/exportação de `/private/*`, `study_data/library`, diários pessoais, senhas, tokens ou preferência religiosa) e elevação da versão oficial para `0.6.1` (esquema PWA `v21`). — *Módulo: Central Administrativa / Segurança / Qualidade · Impacto: Alto*

---

## [0.6.0] — 30/12/2026

### Changed
- **Categoria Mestre com Exatamente 3 Divisões (38 Faixas Totais)** (`src/utils/rankSystem.ts`, `src/engine/adaptiveEngine.ts`, `src/data/achievementsData.ts`, `src/utils/rankMigration.ts`): ajustada exclusivamente a categoria **Mestre** para possuir **3 divisões** (`Mestre III → II → I`), preservando **5 divisões** (`V → I`) em todas as outras 7 categorias (`Ferro` a `Líder`). Nenhuma referência ativa a `Mestre IV` ou `Mestre V` permanece no código, tabela de XP ou conquistas (`ach-rank-mestre` atualizada para `Mestre III`):

| Divisão | Faixa de XP | Requisito de entrada | Passo | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Mestre III** | `145.000 – 169.999 XP` | `145.000 XP` | `+25.000 XP` para II | Divisão inicial |
| **Mestre II** | `170.000 – 194.999 XP` | `170.000 XP` | `+25.000 XP` para I | Divisão intermediária |
| **Mestre I** | `195.000+ XP` | `195.000 XP` | — | **Rank máximo** (sem próxima divisão) |

- **Normalização Silenciosa de Rótulos Residuais** (`src/utils/rankMigration.ts`): perfis já migrados (`rankMigrationVersion = 2`) que possuam strings antigas `Mestre IV` ou `Mestre V` em `algorithmRankTitle`, `rankMigrationNotice` ou `rankHistory` são normalizados automaticamente a partir do `xp` preservado, sem reexibir o aviso de migração da `v0.5.9`. — *Módulo: Ranks / Migração · Impacto: Alto*

### Fixed
- **Cálculo de XP e Detalhamento por Divisão no Painel "Todas as 8 Categorias"** (`src/utils/rankSystem.ts`, `src/components/AdaptiveModule.tsx`, `src/utils/rankOverview.ts`, `src/components/RankEmblem.tsx`): criada a função centralizada `getDivisionsForCategory()` como fonte única de verdade. O painel de categorias agora exibe XP acumulado do usuário, XP necessário para cada divisão (`0 XP (inicial)` em Ferro V, eliminando exibições `/0`), XP restante não negativo, barras de progresso por categoria e divisão, destaque da divisão atual, metas recomendadas inclusive para Mestre e estado explícito **Rank máximo alcançado · Mestre I** (sem XP para divisão inexistente). — *Módulo: Ranks / Interface · Impacto: Alto*
- **Compartilhamento a Partir do Perfil Aberto no Ranking** (`src/components/LeaderboardProfileModal.tsx`, `src/utils/shareBuilders.ts`): memoização de `buildRankingShareInput(entry)` via `useMemo` e adição de `key={entry.entryId}` em `<ShareStudyButton>`, garantindo que abrir outro perfil no ranking e tocar em Compartilhar gere sempre o cartão daquele perfil selecionado (respeitando anonimato e visibilidade da foto), sem vazamento de dados do usuário logado ou reinício indevido da edição. — *Módulo: Ranking / Compartilhamento · Impacto: Alto*

### Improved
- **Redesenho do Cartão Compartilhável de Ranking (1:1, 9:16 e 4:5)** (`src/utils/shareCardCanvas.ts`): reescrita completa de `renderRankingBody` eliminando texto estourado (`"1º lugar no Ranking"` em fonte gigante), colisões de linha de base e visual desproporcional do 1º lugar. Layouts dedicados em Navy & Gold para **Quadrado 1:1**, **Stories 9:16** e **Feed 4:5** com hierarquia clara para **1º (ouro/coroa)**, **2º (prata)** e **3º (bronze)**, avatar via `drawProfileAvatarCircle` (foto privada ou monograma Navy & Gold), rank/divisão, XP, métricas e margens seguras. — *Módulo: Compartilhamento Visual · Impacto: Alto*
- **Cópia Consistente e Suíte de Testes `v0.6.0`** (`src/components/Layout.tsx`, `src/components/Dashboard.tsx`, `src/components/AppTutorialModal.tsx`, `src/utils/v060RankingFixes.test.ts`, `src/utils/v059RankSystem.test.ts`, `src/engine/adaptiveEngine.test.ts`): alinhados rótulos de menu/ajuda e adicionada suíte cobrindo todos os `10` cenários obrigatórios. Versão oficial elevada de `0.5.9` para `0.6.0` (esquema PWA `v20`). — *Módulo: Qualidade / Versionamento · Impacto: Médio*

---

## [0.5.9] — 30/12/2026

### Changed
- **Novo Sistema Ascendente de Ranks — 8 Categorias × 5 Divisões (40 Faixas)** (`src/utils/rankSystem.ts`, `src/types/teolearn.ts`, `src/engine/adaptiveEngine.ts`, `src/utils/ranksAndAchievementsAudit.ts`): substituída integralmente a antiga escada invertida (`Rank 8` → `Rank 1`, `Novo Convertido` → `Mestre`) pela nova progressão ascendente com divisões `V → IV → III → II → I` (entrada em `V`, topo em `I`) e intervalos progressivamente maiores, adotando o **XP acumulado** como referência oficial de classificação (metas de domínio mantidas como marcos recomendados):

| Categoria | Faixa de XP | Passo/divisão | V | IV | III | II | I |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Ferro** | `0 – 2.500` | `+500` | `0` | `500` | `1.000` | `1.500` | `2.000` |
| **2. Bronze** | `2.500 – 7.500` | `+1.000` | `2.500` | `3.500` | `4.500` | `5.500` | `6.500` |
| **3. Prata** | `7.500 – 16.500` | `+1.800` | `7.500` | `9.300` | `11.100` | `12.900` | `14.700` |
| **4. Ouro** | `16.500 – 32.000` | `+3.100` | `16.500` | `19.600` | `22.700` | `25.800` | `28.900` |
| **5. Platina** | `32.000 – 56.000` | `+4.800` | `32.000` | `36.800` | `41.600` | `46.400` | `51.200` |
| **6. Diamante** | `56.000 – 92.000` | `+7.200` | `56.000` | `63.200` | `70.400` | `77.600` | `84.800` |
| **7. Líder** | `92.000 – 145.000` | `+10.600` | `92.000` | `102.600` | `113.200` | `123.800` | `134.400` |
| **8. Mestre** | `145.000 – 220.000+` | `+15.000` | `145.000` | `160.000` | `175.000` | `190.000` | `205.000` |

- **Auditoria & Renomeação das Conquistas de Rank** (`src/data/achievementsData.ts`): substituídos os antigos IDs (`ach-rank-discipulo` → `ach-rank-bronze`, `ach-rank-obreiro` → `ach-rank-prata`, `ach-rank-diacono` → `ach-rank-ouro`, `ach-rank-missionario` → `ach-rank-platina`, `ach-rank-evangelista` → `ach-rank-diamante`, `ach-rank-presbitero` → `ach-rank-lider`, `ach-rank-pastor` → `ach-rank-mestre`) e alinhada `ach-estudante-dedicado` a `Ferro IV` (`500 XP`). Categoria `Ranks` totaliza `14` conquistas (`8` de escada + `5` de XP + `1` complementar), preservando desbloqueios, datas e destaques sem concessão duplicada. — *Módulo: Ranks / Conquistas · Impacto: Alto*

### Added
- **Migração Idempotente & Aviso Único Persistido no Firestore** (`src/utils/rankMigration.ts`, `src/components/RankMigrationNoticeModal.tsx`, `src/engine/storage.ts`, `src/components/Onboarding.tsx`, `src/App.tsx`): migração preguiçosa por perfil (`rankMigrationVersion = 2`) que preserva integralmente `xp`, `xpHistory`, `rankHistory`, conquistas, datas e destaques sem duplicar XP. Aviso único `"Seu rank no Tevok evoluiu!"` persistido no perfil no Cloud Firestore (`rankMigrationNotice`, nunca apenas em `localStorage`), exibido somente a usuários antigos migrados, dispensável e sem jamais exibir o rank antigo como atual. — *Módulo: Migração / Persistência · Impacto: Alto*
- **Componentes Visuais Progressivos de Rank** (`src/components/RankEmblem.tsx`): `RankEmblem`, `RankPill` e `RankIndividualCard` com identidade progressiva Navy & Gold aplicada em `ProfileModule`, `AdaptiveModule`, `LeaderboardProfileModal`, `Dashboard`, `SchoolHub` e `shareBuilders`, separando com clareza **Rank individual** de **Ranking geral**. — *Módulo: Interface / Identidade · Impacto: Alto*

### Fixed
- **Ordem Invertida do Pódio no Ranking** (`src/components/LeaderboardSection.tsx`): corrigido o bug que renderizava `[2º, 1º, 3º]` na ordem literal do DOM (invertendo mobile `< sm`). Agora o DOM e o mobile renderizam estritamente **`1º → 2º → 3º`**, enquanto o desktop (`sm+`) exibe **`2º | 1º (elevado ao centro) | 3º`**. — *Módulo: Ranking · Impacto: Alto*
- **Normalização Leve de Rótulos Legados no Ranking** (`src/services/leaderboardService.ts`, `src/utils/leaderboard.ts`, `src/services/tevokRepository.ts`): entradas remotas legadas têm `rankBadgeLabel`/`rankTitle` normalizados a partir do `xp` em tempo de leitura (zero escritas extras no Firestore), preservando a arquitetura leve com fila sincronizada em IndexedDB (zero polling/timers). — *Módulo: Ranking / Performance · Impacto: Médio*

### Security, Quality & Versioning
- **Regras Firestore Implantadas, Suíte `v0.5.9` & Documentação** (`firestore.rules`, `src/utils/v059RankSystem.test.ts`, `src/config/versioning.ts`, `src/config/versioning.test.ts`, `DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`, `package.json`): allowlist e validação de `rankMigrationVersion` e `rankMigrationNotice` em `firestore.rules` (ESLint `0` erros/avisos e implantado via `DeployRules`); nova suíte `v059RankSystem.test.ts` cobrindo os `12` cenários obrigatórios; atualização de testes dependentes e elevação da versão oficial de `0.5.8` para `0.5.9` (esquema PWA `v19`). — *Módulo: Segurança / Qualidade · Impacto: Médio*

---

## [0.5.8] — 29/12/2026

### Fixed
- **Persistência Real da Tradição Cristã, Denominação e Estado do Convite** (`src/services/tevokRepository.ts`): identificada e corrigida a causa raiz — `buildStudyBucketPayload` (`case 'library'`) omitia `religiousPreference` e `religiousPromptState`, descartando ambos silenciosamente em toda gravação no Cloud Firestore mesmo com `detectDirtyScopes` e `firestore.rules` já configurados. Agora ambos são normalizados e gravados explicitamente no bucket `library` (`isOwner(uid)` apenas), inclusive gravando `religiousPreference: null` na remoção intencional, e `updateProfileIdentity` devolve `religiousPromptState` para sincronização imediata do estado local e cache. — *Módulo: Perfil / Persistência Firestore · Impacto: Alto*
- **Consistência `null` vs `undefined` & Reconhecimento de Perfis Legados** (`src/data/religiousTraditionsData.ts`, `src/engine/storage.ts`, `src/services/conflictResolver.ts`, `src/components/EditProfileModal.tsx`, `src/App.tsx`): introduzidos `areReligiousPreferencesEqual` (igualdade semântica ignorando `updatedAtIso` e `undefined` vs `null`) e `resolveEffectiveReligiousPromptState` (reconhece automaticamente perfis antigos com `religiousPreference` preenchida como `completed`, evitando reexibir o convite). — *Módulo: Perfil / Sincronização · Impacto: Alto*

### Improved
- **Gating Estrito de Notificação e Banners Pós-Carregamento** (`src/engine/notificationsEngine.ts`, `src/components/Dashboard.tsx`, `src/components/ProfileModule.tsx`, `src/App.tsx`): a notificação `notif-profile-religious-tradition-v056` e os banners de convite em Início e Perfil passaram a exigir `profileLoaded === true`, impedindo que estados temporários de carregamento ou falha de leitura sejam tratados como "não preenchido". Escolha `"Prefiro não informar"`, edição, remoção, adiamento e dispensa permanecem respeitados após fechar/reabrir ou logout/login. — *Módulo: Notificações / Perfil · Impacto: Médio*

### Security, Quality & Versioning
- **Blueprint, ESLint de Regras, Suíte `v0.5.8` & Documentação** (`firebase-blueprint.json`, `src/utils/v058ReligiousPersistence.test.ts`, `src/config/versioning.ts`, `src/config/versioning.test.ts`, `DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`, `package.json`): `religiousPreference` e `religiousPromptState` documentados no bucket owner-only `library`; `firestore.rules` auditado com ESLint (`0` erros/avisos, sem enfraquecimento); nova suíte cobrindo todos os `9` cenários obrigatórios (novo cadastro, fechar/reabrir, supressão pós-salvamento, logout/login, edição preservando biblioteca, `"nao_informar"`/remoção, propagação de falha, perfil legado e convite apenas após carregamento); versão oficial atualizada de `0.5.7` para `0.5.8` (esquema PWA `v18`). — *Módulo: Qualidade / Segurança · Impacto: Médio*

---

## [0.5.7] — 29/12/2026

### Improved
- **Aumento de Conquistas em Destaque (3 → 4)** (`src/data/achievementsData.ts`, `src/engine/storage.ts`, `src/services/tevokRepository.ts`, `src/services/conflictResolver.ts`, `src/services/leaderboardService.ts`, `src/utils/leaderboard.ts`, `src/App.tsx`, `src/components/AchievementsModule.tsx`, `src/components/ProfileModule.tsx`, `src/components/LeaderboardProfileModal.tsx`, `firestore.rules`, `firebase-blueprint.json`): limite elevado para `4` conquistas desbloqueadas por perfil (`MAX_FEATURED_ACHIEVEMENTS = 4`), preservando seleções anteriores (`0–3`) na migração, permitindo adicionar/remover/substituir destaques e bloqueando conquistas ainda não obtidas. — *Módulo: Conquistas / Perfil / Ranking · Impacto: Alto*
- **Reformulação do Cartão Compartilhável de Perfil** (`src/utils/shareBuilders.ts`, `src/utils/shareCardModel.ts`, `src/utils/shareCardCanvas.ts`): novo layout editorial Navy & Gold para `1:1` (`1080×1080`), `9:16` (`1080×1920`) e `4:5` (`1080×1350`) com hierarquia clara — foto real ou monograma Navy & Gold com iniciais, nível/rank em destaque como peça central, XP acumulado com barra de progresso limpa e XP restante (respeitando `Patamar máximo` e `blockedByMastery`), bloco visualmente separado de posição/faixa no Ranking Global (omitido quando indisponível, anônimo ou ocultado — nunca inventado) e grade `2×2` equilibrada para até `4` conquistas em destaque com ícones vetoriais. — *Módulo: Compartilhamento · Impacto: Alto*

### Added
- **Controles de Personalização da Prévia do Cartão de Perfil** (`src/components/ShareStudyModal.tsx`, `src/utils/shareCardModel.ts`): toggles não destrutivos no Passo 1 (`Exibir foto`, `Exibir XP e barra de progresso`, `Exibir posição no ranking` quando válida e seleção individual das até `4` conquistas exibidas no cartão), com prévia atualizada sem alterar o perfil real. — *Módulo: Compartilhamento · Impacto: Médio*

### Quality & Versioning
- **Suíte `v0.5.7`, Regras Firestore & Documentação** (`src/utils/v057ProfileShareAndHighlights.test.ts`, `src/utils/v046Evolution.test.ts`, `src/config/versioning.ts`, `src/config/versioning.test.ts`, `DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`, `package.json`): cobertura automatizada do limite `4`, migração, bloqueio de conquistas travadas, separação nível × ranking, omissão honesta de posição inexistente, privacidade (zero e-mail, UID, nascimento, diário ou preferência religiosa) e atualização da versão oficial de `0.5.6` para `0.5.7` (esquema PWA `v17`). — *Módulo: Qualidade / Versionamento · Impacto: Médio*

---

## [0.5.6] — 29/12/2026

### Added
- **Preferência Religiosa Cristã Opcional (2 Níveis) & Contextualização Doutrinária** (`src/data/religiousTraditionsData.ts`, `src/components/ReligiousPreferenceSelector.tsx`, `src/components/TraditionContextPanel.tsx`, `src/components/TheologyModule.tsx`, `src/components/GiftsModule.tsx`): seletor opcional, editável e removível no cadastro e edição de perfil (`Católico`, `Evangélico` → `Batista`, `Assembleia de Deus`, `Presbiteriano`, `Metodista`, `Pentecostal`, `Luterano`, `Adventista`, `Evangélico sem denominação específica`, `Outra denominação evangélica`; `Outra denominação ou tradição`; `Prefiro não informar`), com privacidade padrão `'private'` e isolamento LGPD no bucket `library` (`isOwner(uid)` apenas). Painel recolhível de contextualização cristã em `7` temas (`dons_espirituais`, `batismo_espirito`, `manifestacoes_espirituais`, `escatologia`, `sacramentos_ordenancas`, `eclesiologia_ministerios`, `interpretacao_passagens`) preservando integralmente a doutrina central Batista Pentecostal do Tevok. — *Módulo: Perfil / Doutrina · Impacto: Alto*
- **Convite Discreto para Perfis Existentes** (`src/engine/notificationsEngine.ts`, `src/components/Dashboard.tsx`, `src/components/ProfileModule.tsx`): notificação e banner não bloqueantes, adiáveis (`14` dias) e dispensáveis (`notif-profile-religious-tradition-v056`) direcionando para Perfil → Tradição Cristã sem jamais presumir a religião do usuário. — *Módulo: Notificações / Perfil · Impacto: Médio*

### Improved
- **Fotos Reais de Perfil & Privacidade Independente no Ranking** (`src/utils/profilePhoto.ts`, `src/components/ProfileAvatar.tsx`, `src/components/ProfilePhotoEditor.tsx`, `src/components/ProfileSelectorScreen.tsx`, `src/components/ProfileCreationWizard.tsx`, `src/components/EditProfileModal.tsx`, `src/components/ProfileModule.tsx`, `src/components/SettingsModule.tsx`, `src/components/LeaderboardSection.tsx`, `src/components/LeaderboardProfileModal.tsx`, `src/services/leaderboardService.ts`): substituição dos emojis legados por fotos reais (reaproveitamento validado da foto Google ou upload com recorte quadrado, zoom/pan e compressão WebP/JPEG em `/users/{uid}/profile_media/{slot}`: `256×256 <= 64 KB` + miniatura `96×96 <= 15.5 KB`), fallback neutro Navy & Gold com iniciais e controle independente **"Exibir minha foto no ranking"** respeitado no cliente e em `firestore.rules`. — *Módulo: Perfil / Ranking · Impacto: Alto*
- **Fotos Opcionais no Editor de Compartilhamento** (`src/utils/shareBuilders.ts`, `src/utils/shareCardModel.ts`, `src/utils/shareCardCanvas.ts`, `src/components/ShareStudyModal.tsx`): suporte seguro a URLs `https://` e Data URLs raster comprimidas nos cartões de Perfil e Ranking, remoção de emojis antigos (`avatarSymbol`), opção **"Incluir foto de perfil"** no Passo 1 e garantia de que tradição religiosa nunca é incluída automaticamente. — *Módulo: Compartilhamento · Impacto: Médio*

### Security & Quality
- **Validação de URLs, Regras Firestore & Suíte `v0.5.6`** (`firestore.rules`, `firebase-blueprint.json`, `src/utils/v056ProfilePhotoAndTradition.test.ts`, `src/config/versioning.ts`, `src/config/versioning.test.ts`, `DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`, `package.json`): bloqueio estrito de `blob:`, `http://`, `javascript:` e `data:image/svg+xml`; isolamento de `religiousPreference` no bucket `library`; checagem de `showPhotoInRanking` e `!isAnonymous` em `leaderboard_entries`; e atualização da versão oficial de `0.5.5` para `0.5.6` (esquema PWA `v16`). — *Módulo: Segurança / Qualidade · Impacto: Alto*

---

## [0.5.5] — 29/12/2026

### Added
- **Configuração Centralizada de Domínio Público (`src/config/publicUrls.ts`)**: única fonte de verdade para `PUBLIC_APP_ORIGIN` (`https://tevok.vercel.app`), `PUBLIC_APP_DISPLAY_HOST` (`tevok.vercel.app`), `PUBLIC_PROFILE_ROUTE_ENABLED` (`false`), `buildPublicUrl`, `getPublicShareHostLabel` e `getPublicShareUrl` — desacoplada de `window.location.origin` (nunca vaza `localhost` ou prévia nos cartões/textos) e preparada para migração instantânea de domínio futuro em um único arquivo, sem simular rotas públicas inexistentes. — *Módulo: Compartilhamento / Configuração Global · Impacto: Alto*
- **Expansão Unificada do Editor Inteligente de Compartilhamento (`src/utils/shareBuilders.ts`, `src/utils/shareCardModel.ts`, `src/utils/shareCardCanvas.ts`, `src/components/ShareStudyModal.tsx`)**: ampliação da estrutura existente (sem sistemas paralelos, sem IA e sem APIs externas) com **5 arquiteturas visuais oficiais** em Canvas 2D (`biblical`, `achievement` individual e vitrine curada de `2–6` itens, `profile` com avatar/foto segura e fallback vetorial, `ranking` com brasão `#N`/medalha e `progress` com barra dourada percentual), `10` ícones vetoriais locais, seleção interativa de métricas públicas no Passo 1, **Copiar Imagem** (PNG via Clipboard API) e **Copiar Link** (`https://tevok.vercel.app`) além de Compartilhar Nativo, Baixar PNG e Copiar Texto limpo. — *Módulo: Compartilhamento Unificado · Impacto: Alto*

### Improved
- **Botões Discretos e Contextuais em Novas Áreas do Aplicativo** (`AchievementsModule.tsx`, `ProfileModule.tsx`, `LeaderboardSection.tsx`, `LeaderboardProfileModal.tsx`, `BibleSchoolModule.tsx`, `OTBibleSchoolModule.tsx`, `ChristianFormationModule.tsx`, `GiftsModule.tsx`, `PreacherModule.tsx`, `OratoryModule.tsx`, `LanguagesModule.tsx`, `QuizResultModal.tsx`, `RewardModal.tsx`, `App.tsx`):
  - **Conquistas:** compartilhamento individual no card e no modal detalhado **exclusivamente para conquistas desbloqueadas**, além de modo discreto de seleção múltipla (`1` a `6` conquistas obtidas) sem jamais expor itens bloqueados como conquistados.
  - **Perfil:** cartão visual de identidade no Tevok (nome público, avatar/foto opcional, rank, XP, data de entrada, destaques e métricas selecionáveis) + compartilhamento de progresso geral, com aviso transparente informando que o compartilhamento gera cartão visual e link institucional (sem rota pública direta sem login) e rigoroso bloqueio de PII (e-mail, UID, nascimento, diário privado, histórico detalhado e dados administrativos).
  - **Ranking Global:** compartilhamento da própria posição (`Minha posição`) e no modal de perfil público (respeitando anonimato e `hideRankingBadgeOnProfile`).
  - **Cursos, Jornadas, Escolas e Marcos:** botões contextuais discretos de progresso nas Escolas Bíblicas AT e NT, Formação Cristã, Dons Espirituais (visão geral, jornadas temáticas e estudos individuais), Escola do Pregador, Oratória Cristã, Idiomas Originais, Resultados de Quiz (`QuizResultModal`) e Marcos/Evolução de Rank (`RewardModal`), preservando 100% dos compartilhamentos bíblicos e colecionáveis já existentes. — *Módulo: Experiência Integrada · Impacto: Alto*

### Technical & Quality
- **Suíte de Testes `v0.5.5`, Auditoria de Domínio & Dossiê Atualizado** (`src/utils/v055ShareExpansion.test.ts`, `src/config/versioning.ts`, `src/config/versioning.test.ts`, `src/config/technicalDossierData.ts`, `DOSSIE_TECNICO_TEVOK.md`, `package.json`): testes automatizados garantindo a centralização única de `tevok.vercel.app` em `src/config/publicUrls.ts`, bloqueio de conquistas não obtidas, seleção limitada a `6` conquistas, sanitização de PII/diário privado no cartão de perfil, respeito ao anonimato no ranking e renderização consistente nos `3` formatos (`1:1`, `9:16`, `4:5`) × `4` modelos oficiais; versão oficial atualizada de `0.5.4` para `0.5.5` (esquema PWA `v15`). — *Módulo: Qualidade / Documentação / Versionamento · Impacto: Médio*

---

## [0.5.4] — 29/12/2026

### Added
- **Dons Espirituais — Reconstrução Completa em 4 Jornadas Temáticas & 24 Páginas Individuais em 7 Etapas** (`src/data/giftsThemesTypes.ts`, `src/data/giftsFullCatalog.ts`, `src/data/giftsThemesData.ts`, `src/components/GiftsStepQuiz.tsx`, `src/components/GiftsModule.tsx`): reconstrução integral da experiência de aprendizagem, substituindo a lista extensa em tela única por:
  - **4 Jornadas Bíblicas Temáticas** com página própria de apresentação, contexto bíblico, quadro comparativo, exercícios de discernimento e quiz temático: *Dons de Manifestação do Espírito* (`1 Co 12:4–11`, `9` dons), *Dons de Serviço, Liderança e Edificação* (`Rm 12:3–8`, `6` dons), *Dons Ministeriais e Capacitação da Igreja* (`Ef 4:11–16`, `5` dons) e *Outros Dons e Manifestações nas Escrituras* (`1 Co 12:28; 1 Pe 4:9–11; 1 Tm 2:1`, `4` dons).
  - **24 Páginas Individuais de Estudo em 7 Etapas Progressivas** (`1` etapa visível por vez, indicador discreto de progresso, navegação livre sem perda de estado, retomada automática e navegação anterior/próximo dom): *1. Introdução e significado*, *2. Base bíblica*, *3. Propósito e edificação*, *4. Como se manifesta na prática*, *5. Equilíbrio, discernimento e cuidados*, *6. Reflexão pessoal (sem autodiagnóstico)* e *7. Mini quiz de fixação* (`3` questões contextuais por dom + `12` temáticas = **`84` questões** com feedback explicativo e botão explícito `"Não sei — quero aprender agora"` registrado separadamente de erros).
  - **Separação Conceitual em 5 Dimensões** (*Dons Espirituais × Dons Ministeriais × Habilidades Naturais × Fruto do Espírito × Virtudes Cristãs*), mantendo **Fruto do Espírito (9)**, **Mordomia Bíblica (4)**, **Cenários Práticos (10)** e **Fundamento em 6 etapas** preservados em gavetas recolhíveis sem misturar com dons espirituais.
  - **Persistência, XP Idempotente, Revisão Adaptativa & +6 Conquistas (`356/400`)** (`src/types/teolearn.ts`, `src/engine/storage.ts`, `src/services/tevokRepository.ts`, `src/services/conflictResolver.ts`, `src/utils/studyXp.ts`, `src/engine/adaptiveReviewEngine.ts`, `src/data/achievementsData.ts`, `src/App.tsx`): novo estado `giftsProgress` salvo no bucket `ministry` com mesclagem 3-vias, chaves `study:gift_study:<id>` (`+12 XP`) e `study:gift_theme:<id>` (`+20 XP`), revisão adaptativa com retorno direto ao dom e questões marcadas como `"Não sei"`, e `6` novas conquistas (`ach-gift-study-1/5/12/24`, `ach-gift-theme-1/4`, total `356/400`). — *Módulo: Dons Espirituais · Impacto: Alto*

### Improved
- **Auditoria & Correção Geral de Responsividade em Todo o Aplicativo** (`src/index.css`, `src/components/AuthScreen.tsx`, `src/components/Layout.tsx`, `src/components/ui/ModalShell.tsx`, `src/components/pedagogy/LessonPlayerShell.tsx`, `src/components/BibleModule.tsx`, `src/components/Onboarding.tsx`, `src/components/SchoolHub.tsx`, `src/components/AppTutorialModal.tsx`, `src/components/LegalModal.tsx`, `src/components/QuickStudiesModal.tsx`, `src/components/RewardModal.tsx`, `src/components/ShareStudyModal.tsx`, `src/components/NotificationsCenter.tsx`, `src/components/QuizResultModal.tsx`, `src/components/InfoPopover.tsx`, `src/components/EditProfileModal.tsx`, `src/components/ProfileSelectorScreen.tsx`, `src/components/InlineDomainQuiz.tsx`, `src/components/BibleLabModule.tsx`, `src/components/TheologyModule.tsx`, `src/components/OratoryModule.tsx`, `src/components/PrayersModule.tsx`, `src/components/admin/AdminAnalyticsFullTab.tsx`):
  - Proteção global contra rolagem horizontal (`overflow-x: clip`), substituição de `w-screen` por `w-full` (`LessonPlayerShell` e `.teolearn-modal-viewport`) e `scroll-margin` para teclado virtual em inputs/selects/textareas.
  - Adaptação da tela de entrada (`AuthScreen`) para mobile horizontal (`min-h-[100dvh] overflow-y-auto`, links legais com `flex-wrap`) e da barra superior/inferior mobile (`Layout`) com `safe-area-inset-bottom`, modo compacto em celular horizontal (`max-height: 460px`), prevenção de aperto em `320px` e alvos de toque confortáveis.
  - Migração de todos os modais e bottom sheets para alturas dinâmicas `dvh` (`ModalShell`, `AppTutorialModal`, `LegalModal`, `QuickStudiesModal`, `RewardModal`, `ShareStudyModal`, `NotificationsCenter`, `QuizResultModal`, `InfoPopover`, seletor de versículos na Bíblia) e grades/barras de busca adaptáveis para telas estreitas (`320px`/`360px`) em `BibleModule`, `Onboarding`, `SchoolHub`, `EditProfileModal`, `ProfileSelectorScreen`, `BibleLabModule`, `TheologyModule`, `OratoryModule`, `PrayersModule` e `AdminAnalyticsFullTab`. — *Módulo: Responsividade Global · Impacto: Alto*

### Security & Technical
- **Firestore Rules (`giftsProgress`), Suíte de Testes `v054` & Dossiê Atualizado** (`firestore.rules`, `firebase-blueprint.json`, `src/utils/v054GiftsAndResponsive.test.ts`, `DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`, `package.json`, `src/config/versioning.ts`): validação tipada e limitada de `giftsProgress` no bucket `ministry` (`byGiftId <= 40`, `completedThemeIds <= 12`, `completedThemeQuizIds <= 12`) validada via ESLint (`0` erros/avisos) e implantada no Firebase; testes automatizados validando as 4 jornadas, 24 dons × 7 etapas, 84 questões, progresso, reconciliação, Revisão Adaptativa e conquistas (`356/400`); documentação completa da reconstrução e do relatório de responsividade; versão oficial atualizada de `0.5.3` para `0.5.4` (esquema PWA `v14`). — *Módulo: Segurança / Qualidade / Documentação · Impacto: Médio*

---

## [0.5.3] — 29/12/2026

### Fixed
- **Colecionáveis — Correção de Navegação & Proteção de Conteúdo Bloqueado** (`src/components/CollectiblesModule.tsx`, `src/data/collectiblesRegistry.ts`, `src/App.tsx`): corrigida a ação `"Estudar sobre isso"` / `"Abrir na origem"`, que agora leva itens desbloqueados ao termo exato em `Termos Teológicos` ou à categoria exata em `Desafios/Quizzes` preservando retorno contextual aos Colecionáveis (`StudyReturnOrigin`); itens bloqueados nunca mais vazam o conteúdo secreto (`item.back`/definição) nem na prévia nem na busca, exibindo exclusivamente orientação clara de como desbloquear e redirecionamento funcional ao módulo relacionado. — *Módulo: Colecionáveis · Impacto: Alto*
- **Revisão Adaptativa — Fim da Mistura entre Conteúdo Estudado e Inédito** (`src/engine/adaptiveReviewEngine.ts`, `src/components/AdaptiveModule.tsx`, `src/App.tsx`): substituída a trilha estática desatualizada por uma **Central de Revisão Adaptativa** orientada exclusivamente pelo histórico real do estudante (`Recomendados`, `Pendentes` e `Revisados` — priorizando `"Não sei"`, erros, revisões vencidas e colecionáveis desbloqueados), com sessão rápida inline e área claramente separada **"Sugestões de aprendizado"** para conteúdos ainda não estudados. — *Módulo: Revisão Adaptativa · Impacto: Alto*

### Added
- **Idiomas Originais — Curso Completo (Hebraico, Aramaico e Grego Koiné)** (`src/data/originalLanguagesCourse.ts`, `src/components/LanguagesModule.tsx`): aprofundamento pedagógico estruturado com alfabetos completos (`22` letras hebraicas + 5 formas finais *sofit*, `24` letras do Grego Koiné e guia de Aramaico bíblico), gramática e metodologia responsável (alertas explícitos contra falsas etimologias), comparações entre traduções bíblicas, **12 etapas progressivas** (`6` Iniciante + `6` Avançado) com exercícios verificados, flashcards, léxico expandido e quiz linguístico. — *Módulo: Idiomas Originais · Impacto: Alto*
- **Módulo Pregador — Curso Progressivo em 10 Etapas & Rubrica de Sermão** (`src/data/preacherCourseData.ts`, `src/components/PreacherModule.tsx`): novo curso estruturado em **10 etapas** de pregação bíblica (do chamado e observação exegética à estrutura, aplicação, comunicação no púlpito e prática), cada uma com explicação, fundamento bíblico, exemplos, exercício de verificação e atividade de conclusão (`+20 XP` idempotente), avaliação estrutural ao vivo no Construtor de Sermões (`evaluateSermonDraft`) e ponte contextual para Oratória sem duplicar conteúdo. — *Módulo: Pregador · Impacto: Alto*
- **Módulo Oratória — Curso Prático em 8 Etapas & Evolução Comunicativa** (`src/data/oratoryCourseData.ts`, `src/components/OratoryModule.tsx`): formação progressiva em **8 etapas** (clareza, dicção/respiração/ritmo, entonação/pausas/projeção, postura corporal, organização de ideias, controle do nervosismo, fala em público e desafios progressivos), painel de evolução (`computeOratoryEvolution`) integrando etapas, treinos cronometrados e simulações, e ponte contextual para Pregador. — *Módulo: Oratória · Impacto: Alto*
- **Módulo Dons Espirituais — Jornada Bíblica em 6 Etapas & Distinção em 5 Dimensões** (`src/data/giftsJourneyData.ts`, `src/components/GiftsModule.tsx`): nova **Jornada Progressiva em 6 etapas** fundamentada em `1 Co 12–14`, `Rm 12:3–8`, `Ef 4:1–16` e `1 Pe 4:7–11`, com quadro comparativo explícito distinguindo **Dons Espirituais × Fruto do Espírito × Virtudes Cristãs × Habilidades Naturais × Interesses Pessoais**, apresentação equilibrada das perspectivas teológicas na identidade Batista Pentecostal, exercícios reflexivos estritamente sem diagnóstico automático e preservação integral da Biblioteca de 37 estudos. — *Módulo: Dons Espirituais · Impacto: Alto*
- **Conquistas dos Novos Cursos & Revisão (`350/400`)** (`src/data/achievementsData.ts`): adicionadas `10` novas conquistas integradas às jornadas de Idiomas Originais, Pregador, Oratória, Dons Espirituais e Revisão Adaptativa (total `350`, preservando margem segura abaixo do teto `400` do Cloud Firestore). — *Módulo: Conquistas · Impacto: Médio*

### Improved
- **Bibliomancia — Orientação Responsável Integrada** (`src/components/BibliomancyModule.tsx`): adicionado aviso discreto e expansível (**Orientação responsável**) esclarecendo que os versículos são destinados à leitura, reflexão e edificação — nunca como método isolado para decisões — orientando à oração, leitura do contexto bíblico, avaliação sábia e aconselhamento maduro. — *Módulo: Bibliomancia · Impacto: Médio*
- **Ranking (Top 3 Visual + Minha Posição) & Conquistas (Interface Mais Limpa)** (`src/components/LeaderboardSection.tsx`, `src/components/AchievementsModule.tsx`): Pódio visual destacado para 1º, 2º e 3º lugares, botão rápido `"Minha posição"` com rolagem/realce e filtro local recolhível no Ranking com **zero leituras adicionais no Firestore**; filtros e painel de destaques recolhíveis por ícone discreto em Conquistas para leitura mais limpa e confortável. — *Módulo: Ranking & Conquistas · Impacto: Alto*
- **Dossiê Geral Educacional e Técnico Completo & Versionamento `0.5.3`** (`DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`, `src/utils/v053GeneralUpgrade.test.ts`, `package.json`, `src/config/versioning.ts`): expansão documental cobrindo visão educacional, todos os módulos, regras pedagógicas, relacionamentos entre módulos, progressão, arquitetura técnica, controle administrativo e histórico de decisões; nova suíte de testes unitários e versão oficial atualizada para `0.5.3` (esquema PWA `v13`). — *Módulo: Documentação / Qualidade / Versionamento · Impacto: Alto*

---

## [0.5.2] — 29/12/2026

### Improved
- **Provérbios — 93 Perspectivas Realmente Distintas (31 Capítulos × 3 Lentes)** (`src/data/proverbsData.ts`, `src/data/proverbsPerspectivesPartA.ts`, `src/data/proverbsPerspectivesPartB.ts`, `src/data/proverbsPerspectives.ts`, `src/components/ProverbsModule.tsx`): todos os `31` capítulos foram revisados e aprofundados em `3` abordagens genuinamente distintas e complementares (`Espiritual e Teológica`, `Humana e Comportamental` e `Prática e Aplicação Pessoal`), eliminando textos genéricos e zerando todas as sobreposições de versículos em foco dentro do mesmo capítulo (`0/31` repetições; `24` capítulos corrigidos), com `93` títulos únicos, nota de contexto no capítulo (`contextNote`) e referência bíblica complementar clicável (`crossRef`), preservando IDs (`pro-{dia}-{lente}`), leitura completa do capítulo, XP, salvos e compartilhamento. — *Módulo: Provérbios do Dia · Impacto: Alto*

### Added
- **Bibliomancia — Expansão para Exatamente 400 Versículos Distintos (66 Livros × 20 Temas)** (`src/data/bibliomancyData.ts`, `src/data/bibliomancyContextBase.ts`, `src/data/bibliomancyExpansionOT.ts`, `src/data/bibliomancyExpansionNT.ts`, `src/components/BibliomancyModule.tsx`): ampliação do catálogo unificado (`BIBLIOMANCY_LIBRARY`) de `242` para exatamente **`400` versículos distintos** (`+158` novos: `65` do AT + `93` do NT; total equilibrado de `204` AT + `196` NT) cobrindo **todos os `66` livros da Bíblia** (`39` AT + `27` NT) e **`20` temas**, com `0` duplicidades de ID/referência/texto, preservação integral dos IDs anteriores (`bib-1` a `bib-242`), **Contexto da passagem** para todos os `400` registros, correção de passagens frequentemente citadas fora de contexto, exibição fiel na tradução bíblica ativa do usuário (`resolveBibliomancyTranslationText`), seleção não repetitiva (`drawNextBibliomancyEntry`) com aba `"Recentes"` e linguagem estritamente reflexiva (sem caráter divinatório). — *Módulo: Bibliomancia · Impacto: Alto*

### Security & Technical
- **Firestore Rules (Limite 400), Integridade Administrativa, Testes & Versionamento `0.5.2`** (`firestore.rules`, `src/engine/storage.ts`, `src/services/tevokRepository.ts`, `src/utils/adminIntegrity.ts`, `src/data/proverbsAndBibliomancy.test.ts`, `package.json`, `src/config/versioning.ts`, `DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`): limites de `bibliomancySavedIds` e `bibliomancyAppliedIds` elevados de `300` para `400`, validados com ESLint (`0` erros/avisos) e implantados ao vivo no Firebase; auditoria de integridade ampliada para verificar os `400` registros únicos; nova suíte unitária validando todas as `93` perspectivas sem sobreposição e os `400` versículos em `66` livros; versão oficial atualizada de `0.5.1` para `0.5.2` (esquema PWA `v12`). — *Módulo: Segurança / Qualidade / Versionamento · Impacto: Médio*

---

## [0.5.1] — 28/12/2026

### Added
- **Editor Inteligente de Compartilhamento 100% Local (3 Formatos × 4 Modelos)** (`src/utils/shareCardModel.ts`, `src/utils/shareCardCanvas.ts`, `src/components/ShareStudyModal.tsx`): novo estúdio nativo em 3 etapas progressivas (`1. Conteúdo`, `2. Formato & Modelo`, `3. Compartilhar`) sem APIs externas ou IA, otimizado para Android/mobile (`>= 44px` de toque) e desktop em 2 colunas, com **3 formatos oficiais** (`Quadrado 1:1 1080×1080`, `Stories 9:16 1080×1920` e `Feed 4:5 1080×1350`), **4 modelos visuais Tevok** (`Clássico Navy & Gold`, `Minimalista`, `Destaque Versículo` e `Contemplativo`) com emblema oficial, tipografia adaptativa anti-cortes, pré-ajustes contextuais, edição não destrutiva de texto com `"Restaurar original"` e cobertura expandida para **13 módulos** (`Bíblia`, `Provérbios`, `Bibliomancia`, `Personagens`, `Termos`, `Colecionáveis`, `Formação Cristã`, `Orações`, `Estudos Rápidos`, `Escola AT`, `Escola NT`, `Perspectivas Teológicas` e `Laboratório Bíblico`) exibindo apenas campos reais e preservando privacidade estrita (zero diário privado, XP, rank, e-mail ou UID). — *Módulo: Compartilhamento Inteligente · Impacto: Alto*

### Improved
- **Separação Imagem vs Texto Limpo & Opção de Descrição Desmarcada por Padrão** (`src/components/ShareStudyModal.tsx`, `src/utils/shareCardCanvas.ts`, `src/utils/shareCardModel.ts`): alternância clara entre `Imagem pronta (PNG)` e `Texto copiável` limpo (sem marcações ruidosas); caixa `"Incluir descrição junto com a imagem"` iniciando **desmarcada por padrão** (enviando somente `{ files: [pngFile] }` no Web Share nativo), fallback honesto copiando a legenda quando o sistema/app não aceitar arquivo+texto simultaneamente e orientação transparente sobre limitações de WhatsApp Status e Instagram Stories. — *Módulo: Compartilhamento Inteligente · Impacto: Alto*

### Security
- **Auditoria Completa, Endurecimento & Implantação das Regras Cloud Firestore** (`firestore.rules`, `firebase-blueprint.json`, `firestore.rules.test.ts`): validação estrita de identificadores (`isValidId`) em documentos individuais; substituição de permissões amplas em `/admin_reports` (agora append-only com schema validado e `limit <= 50`) e `/admin_data` (restrito a Super Admin com schema validado e `limit <= 20`); travamento de `/public_meta/{docId}` exclusivamente para `app_config` (sem `list`/`delete`); validação tipada e limites de tamanho em todos os campos dos buckets `progress`, `quizzes`, `library` e `ministry`; exigência de `isVerifiedEmail()` e leitura única otimizada em `/leaderboard_entries`; e preservação do isolamento `isOwner(uid)` para `/private/*` e `christianFormationDiary`. Validadas via `@firebase/eslint-plugin-security-rules` (0 erros/avisos) e implantadas ao vivo no Firebase. — *Módulo: Segurança / Firestore Rules · Impacto: Alto*

### Technical
- **Testes automatizados, Dossiê & Versionamento `0.5.1`** (`src/utils/shareStudio.test.ts`, `firestore.rules.test.ts`, `src/config/versioning.ts`, `package.json`, `DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`): nova suíte unitária cobrindo os 3 formatos, 4 modelos, campos reais, edição/restauração, checkbox desmarcado por padrão, payload imagem-only vs imagem+legenda, texto limpo e layout adaptativo sem estouro; versão oficial elevada de `0.5.0` para `0.5.1` (esquema PWA `v11`). — *Módulo: Qualidade / Versionamento · Impacto: Alto*

---

## [0.5.0] — 28/12/2026

### Fixed
- **Continuidade e progresso real em Formação Cristã e navegação multi-salto** (`src/App.tsx`, `src/components/ChristianFormationModule.tsx`, `src/services/studyReturnContext.ts`, `src/services/suspendedActivities.ts`, `src/utils/studyProgressReconciliation.ts`, `src/components/Layout.tsx`, `src/components/CollectiblesModule.tsx`): preservação automática da etapa atual e do status real (`in_progress`/`paused`/`completed`) em `topicStates`, retorno garantido ao estudo de origem mesmo após visitar Flashcards/Colecionáveis e outros módulos (`StudyReturnOrigin` + `SuspendedActivityDock`), seção `"Continue sua formação"`, bloqueio estrito de conclusão prematura (`canCompleteProgressiveStepStudy`) e garantia de que abrir outros módulos ou desbloquear flashcards jamais marca o estudo de origem como concluído. — *Módulo: Formação Cristã / Navegação · Impacto: Alto*
- **Correção de Maria, mãe de Jesus (`ch-maria-mae`) e padronização dos 120 Personagens Bíblicos** (`src/utils/characterProgress.ts`, `src/utils/studyXp.ts`, `src/utils/studyProgressReconciliation.ts`, `src/services/conflictResolver.ts`, `src/components/CharactersModule.tsx`, `src/components/RichBibleText.tsx`, `src/App.tsx`): eliminada a divergência entre ID canônico (`ch-maria-mae`) e nome normalizado legado (`maria-mae-de-jesus`), padronizando todos os `120` personagens com recompensa uniforme (`+8 XP`), idempotência estrita (zero XP duplicado), reconciliação automática de registros legados/órfãos e feedback visual definitivo de conclusão. — *Módulo: Personagens Bíblicos / XP · Impacto: Alto*

### Improved
- **Histórico Unificado de Atividades em todos os módulos** (`src/utils/learningTimeline.ts`, `src/components/LearningTimelinePanel.tsx`, `src/App.tsx`): registro coerente e filtrado para Formação Cristã, Personagens, Colecionáveis, Estudos Rápidos, Escolas AT/NT, Bíblia, Provérbios, Orações, Salmo do Dia, Atlas, Termos, Bibliomancia, Laboratório, Perspectivas, Oratória e Quizzes, distinguindo claramente `iniciado`, `em andamento`, `interrompido`, `retomado`, `concluído`, `colecionável` e `recompensa`. — *Módulo: Histórico de Atividades · Impacto: Alto*
- **Refinamento visual e ergonômico de Provérbios do Dia** (`src/components/ProverbsModule.tsx`): preservados integralmente os `31` capítulos, `93` perspectivas e o texto completo com hierarquia de leitura mais confortável (`Capítulo → Título → Versículo → Perspectiva única → Painéis`), destaque discreto de `"Provérbio de Hoje"`, seletor limpo de capítulos (`1–31`) e áreas de toque otimizadas (`>= 44px`) para Android. — *Módulo: Provérbios · Impacto: Médio*

### Added
- **Compartilhamento Visual Navy & Gold (PNG + Web Share + Download/Cópia)** (`src/utils/shareCardModel.ts`, `src/utils/shareCardCanvas.ts`, `src/components/ShareStudyModal.tsx`): novo botão discreto `<ShareStudyButton />` integrado a `8` módulos (`Provérbios`, `Bibliomancia`, `Bíblia`, `Personagens`, `Colecionáveis`, `Termos`, `Formação Cristã` e `Orações`), gerando cartões PNG Navy `#0C1829` & Gold `#DFB858` em alta resolução (`1080×1080` e `1080×1350`) com emblema oficial Tevok, Web Share nativo (`navigator.share({ files })`) e fallback confiável para baixar imagem ou copiar texto — com garantia estrita de privacidade (zero diário privado, XP, rank, e-mail ou UID). — *Módulo: Compartilhamento Visual · Impacto: Alto*

### Technical
- **Testes automatizados, regras Firestore & Versionamento `0.5.0`** (`src/utils/studyContinuityAndIntegrity.test.ts`, `firestore.rules`, `package.json`, `src/config/versioning.ts`, `DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`): nova suíte unitária cobrindo continuidade multi-salto, todos os `120` personagens (incluindo `ch-maria-mae`), merge 3-vias, histórico unificado e cartões de compartilhamento; versão oficial atualizada de `0.4.9` para `0.5.0` (regra oficial 0–9, esquema PWA `v10`). — *Módulo: Qualidade / Versionamento · Impacto: Alto*

---

## [0.4.9] — 27/12/2026

### Added
- **Central Administrativa Completa em 14 Áreas & Navegação Responsiva** (`src/components/AdminPanelModule.tsx`, `src/components/admin/*`): centro de comando visual sem necessidade de digitar UIDs ou consultar o banco manualmente, cobrindo `Visão Geral`, `Usuários`, `Analytics`, `Módulos`, `Conquistas e XP`, `Tarefas e Jornadas`, `Colecionáveis`, `Traduções`, `Conteúdos`, `Notificações`, `Diagnósticos`, `Logs e Auditoria`, `Configurações` e `Relatórios e Exportações`, acompanhado de Busca Global (`Ctrl+K` / `AdminGlobalSearchModal.tsx`) e Modo Simulação Dry-Run (`AdminSimulationModal.tsx`). — *Módulo: Central Administrativa · Impacto: Alto*
- **RBAC Granular em 6 Papéis e Gestão Visual de Operadores** (`src/services/adminAccess.ts`, `src/components/admin/AdminGovernanceTab.tsx`): controle por papel (`super_admin`, `users_admin`, `content_admin`, `analytics_admin`, `support_admin`, `operations_admin`) com preservação retroativa de administradores legados e atribuição/revogação visual a partir dos usuários reais. — *Módulo: Segurança / RBAC · Impacto: Alto*
- **Intervenções Auditadas em Usuários, Reparo de Integridade Guiado & Reversão** (`src/services/adminManagementService.ts`, `src/utils/adminIntegrityRepair.ts`): concessão/revogação idempotente de conquistas, ajuste seguro de XP, suspensão/reativação em `/admin_interventions/{uid}`, diagnóstico e reparo guiado de inconsistências por perfil e reversão de ações reversíveis em `/admin_logs` preservando trilha original. — *Módulo: Gestão de Usuários / Integridade · Impacto: Alto*
- **Central de Relatórios & Exportação em 4 Formatos (PDF, XLSX, CSV, JSON)** (`src/utils/adminExports.ts`, `src/utils/xlsxGenerator.ts`): 15 relatórios especializados com filtros de período, módulos, detalhamento e campos, pré-visualização ao vivo, geração real client-side de PDF Navy & Gold, XLSX OOXML multi-abas com acentuação UTF-8, CSV com BOM e JSON estruturado, além de histórico em `/admin_reports`. — *Módulo: Relatórios / Exportações · Impacto: Alto*

### Improved
- **Analytics Completo (`24h`/Timeline/Categorias), Bloqueios Reais e Diagnósticos Sanitizados** (`src/utils/analyticsAggregation.ts`, `src/services/adminConfigService.ts`, `src/App.tsx`): recorte `24h`, série temporal diária, funil e distribuição por categoria; integração real no aplicativo de `moduleStates` (`active`/`disabled`/`hidden`/`maintenance`), `translationMode`/`translationScopes` preservando cache local e banner/manutenção globais; e persistência sanitizada de erros em `/admin_error_logs` com 3 botões práticos de cópia de diagnóstico. — *Módulo: Analytics / Operações / Diagnósticos · Impacto: Alto*

### Security & Technical
- **Firestore Rules, LGPD Estrita & Versionamento `0.4.9`** (`firestore.rules`, `firebase-blueprint.json`, `firestore.rules.test.ts`, `src/utils/adminExports.test.ts`, `src/services/adminManagementService.test.ts`, `DOSSIE_TECNICO_TEVOK.md`): regras validadas via ESLint e implantadas para `/admins/{uid}`, `/admin_interventions/{uid}`, `/admin_error_logs/{errorId}`, `/admin_reports/{reportId}` e `/public_meta/app_config`; garantia estrita de que diários privados (`christianFormationDiary`), notas e `/users/{uid}/private/*` nunca são lidos ou exportados pela Central Administrativa; versão elevada de `0.4.8` para `0.4.9` (`+0.0.1`, PWA schema `v9`). — *Módulo: Segurança / Versionamento · Impacto: Alto*

---

## [0.4.8] — 27/12/2026

### Improved
- **Alinhamento e Preferências de Notificações Internas** (`src/engine/notificationPrefs.ts`, `src/engine/notificationsEngine.ts`, `src/components/NotificationsCenter.tsx`, `src/components/SettingsModule.tsx`, `src/components/Layout.tsx`): avisos agora acompanham Formação Cristã (jornadas interrompidas, desafios pendentes, Afinidades), Colecionáveis (desbloqueios do dia e revisão leve), Conquistas (desbloqueadas hoje e metas próximas), Tarefas Diárias, Estudos e Novidades, com controle completo de frequência (`equilibrada` | `essencial` | `silenciosa`), organização (`grouped` | `chronological`), horário silencioso real (incluindo intervalos que atravessam a meia-noite), filtros individuais por categoria, eliminação de repetição após leitura/conclusão e comunicação honesta sem falsas promessas de Web Push. — *Módulo: Notificações / Configurações · Impacto: Alto*
- **Conquistas Hierárquicas, +8 de Formação Cristã (`332 → 340/400`) e Modal Individual** (`src/data/achievementsData.ts`, `src/components/AchievementsModule.tsx`, `src/App.tsx`): adicionadas `+8` conquistas autênticas para Formação Cristã (`ach-fc-journey-start-1`, `ach-fc-challenge-1`, `ach-fc-sequence-1`, `ach-fc-topic-15`, `ach-fc-theme-humildade`, `ach-fc-theme-lideranca`, `ach-fc-theme-maturidade`, `ach-fc-challenge-5`), lista organizada em categorias recolhíveis com resumo de progresso e modal individual com data real de desbloqueio (`achievementUnlockDates`), critério, progresso atual, XP e controle de destaques públicos (`3/3`). — *Módulo: Conquistas · Impacto: Alto*
- **Tarefas Diárias Calmas (3 Iniciais), Assistente em 3 Passos e Adaptação por Interesses** (`src/engine/dailyGoals.ts`, `src/components/Dashboard.tsx`, `src/utils/schoolRecommendations.ts`, `src/data/learningTrailsV040.ts`, `src/components/AdaptiveModule.tsx`): perfis não personalizados iniciam com exatamente `3` tarefas essenciais (`Oração do Dia`, `Provérbios do Dia` e `Pergunta do Dia`); card diário no Início enxuto e calmo; assistente de personalização em `3` passos com escolha de `focusInterests` que adaptam ao vivo `Estudo Essencial` (`recommendEssentialStudy`) e `Trilha da História` (`getAdaptedLearningTrails`) sem romper continuidade de lições/livros já iniciados. — *Módulo: Tarefas Diárias / Ensino Adaptativo · Impacto: Alto*
- **Centralização Definitiva de Colecionáveis + Toast Discreto** (`src/components/TermsModule.tsx`, `src/components/QuizModule.tsx`, `src/App.tsx`): removidas a filtragem e a subvisão duplicadas de gestão de flashcards em `Glossário` e `Central de Desafios/Quizzes`, preservando a coleta natural durante leitura/quiz, ponte clara para `Colecionáveis` e notificação toast não bloqueante ao desbloquear novo colecionável. — *Módulo: Colecionáveis / Glossário / Quizzes · Impacto: Médio*

### Changed
- **Migração de Afinidades de Serviço e Redesenho Progressivo em 3 Etapas de Dons Espirituais** (`src/components/ChristianFormationModule.tsx`, `src/components/GiftsModule.tsx`, `src/App.tsx`): `Afinidades de Serviço` (`GIFT_SELF_ASSESSMENT`) movido para a nova aba dedicada `Afinidades` dentro de `Formação Cristã` com explicação clara diferenciando afinidades humanas de dons concedidos pelo Espírito Santo e preservando 100% de `giftAssessmentAnswers` e conquistas `ach-dons-*`; `Dons Espirituais` (`GiftsModule.tsx`) redesenhado em `3` etapas progressivas (`Visão Geral + 5 categorias` → `Lista de estudos` → `Leitor em 6 passos` com progresso e `Aprofundamento` recolhido por padrão). — *Módulo: Formação Cristã / Dons Espirituais · Impacto: Alto*

### Security & Technical
- **Regras Firestore, Blueprint e Suite `v0.4.8`** (`firestore.rules`, `firebase-blueprint.json`, `firestore.rules.test.ts`, `src/utils/v048Refinement.test.ts`, `src/config/versioning.ts`, `DOSSIE_TECNICO_TEVOK.md`): allowlist atualizada para `achievementUnlockDates` no bucket `progress` e subcampos de `preferences.notificationSettings` e `dailyGoalConfig` no Firestore; regras validadas via ESLint e implantadas; versão oficial elevada de `0.4.7` para `0.4.8` (`+0.0.1`). — *Módulo: Segurança / Versionamento · Impacto: Alto*

---

## [0.4.7] — 27/12/2026

### Added
- **Novo módulo Formação Cristã (`formacao_crista`)** (`src/components/ChristianFormationModule.tsx`, `src/data/christianFormationTypes.ts`, `src/data/christianFormationData.ts`, `src/data/christianFormationDataA.ts`, `src/data/christianFormationDataB.ts`): 10 jornadas progressivas livremente exploráveis e 6 categorias com 49 temas biblicamente fundamentados (todas as referências validadas por `scriptureParser.ts`) em player de 5 etapas (Fundamento bíblico, Entendimento claro, Prática no dia a dia, Autoavaliação reflexiva não diagnóstica e Metas/Diário), com diário evolutivo estritamente privado (acesso exclusivo `isOwner(uid)`), metas pessoais, +6 conquistas (`320 → 326`) e recompensas XP idempotentes. — *Módulo: Formação Cristã · Impacto: Alto*
- **Novo módulo Colecionáveis (`colecionaveis`) & Migração Segura** (`src/components/CollectiblesModule.tsx`, `src/data/collectiblesRegistry.ts`, `src/utils/collectiblesMigration.ts`, `src/App.tsx`): centralização de todos os `203` flashcards existentes (`161` do Glossário `col:term:*` + `42` dos Quizzes `col:quiz:*`) via migração automática idempotente (`migrateLegacyFlashcardsToCollectibles`) preservando 100% os arrays legados (`collectedFlashcardIds`, `savedFlashcardIds`), descoberta discreta nos módulos de origem sem bloqueios ou modais intrusivos, revisão espaçada leve, +6 conquistas (`326 → 332`, teto Firestore `400`) e preparação estrutural para coleções futuras (`personagem_colecionavel`, `mapa_historico`, `marco_aprendizagem`, `item_jornada`). — *Módulo: Colecionáveis / Migração · Impacto: Alto*
- **Novo painel de Analytics Administrativo (`Analytics de Módulos`)** (`src/services/analyticsService.ts`, `src/utils/analyticsAggregation.ts`, `src/components/AdminModuleAnalyticsTab.tsx`, `src/components/AdminPanelModule.tsx`): rastreamento compacto com deduplicação em memória/sessão (`module_open`, `activity_start`, `activity_complete`, `activity_abandon`, `activity_return`, `feature_use`), armazenamento diário econômico por usuário em `/analytics_user_daily/{dateKey}_{uid}` (zero PII, sem diário privado e sem respostas pessoais), Visão Geral com KPIs, ranking ordenável por 6 métricas, drill-down por módulo e comparativos `7d`/`30d`/`90d`/`all`. — *Módulo: Central Administrativa / Analytics · Impacto: Alto*

### Improved
- **Expansão das Tarefas Diárias Personalizáveis (14 módulos)** (`src/engine/dailyGoals.ts`, `src/components/Dashboard.tsx`, `src/App.tsx`): suporte configurável para `14` módulos reais do Tevok (`biblia`, `escola_nt`, `escola_at`, `estudos_rapidos`, `quizzes`, `formacao_crista`, `colecionaveis`, `proverbios`, `oracao`, `termos`, `laboratorio`, `dons`, `mundo`, `livros`), ativação/desativação por módulo, metas quantitativas ajustáveis, atualização automática de progresso parcial e concluído, histórico de cumprimento de até `30` dias por perfil, recomendações adaptativas não invasivas (nunca sobrescrevendo configurações do usuário) e política estrita `DAILY_TASK_XP_POLICY = 'module_only'` (zero XP duplicado). — *Módulo: Tarefas Diárias / Página Inicial · Impacto: Alto*

### Security & Technical
- **Regras Cloud Firestore, Blueprint e Versionamento `0.4.7`** (`firestore.rules`, `firebase-blueprint.json`, `firestore.rules.test.ts`, `package.json`, `src/config/versioning.ts`, `DOSSIE_TECNICO_TEVOK.md`): allowlist dos campos `christianFormationProgress`, `dailyActivityCounts`, `dailyTaskHistory` e `collectiblesData` no bucket `progress`; `christianFormationDiary` estritamente protegido por `isOwner(uid)` no bucket `library`; nova coleção `/analytics_user_daily/{docId}` com `docId == dateKey + '_' + uid`, listagem exclusiva para `isAdmin()` (`limit <= 200`) e zero PII; regras validadas via ESLint + testes unitários e implantadas no Firebase; versão atualizada de `0.4.6` para `0.4.7` (`+0.0.1`). — *Módulo: Segurança / Documentação / Versionamento · Impacto: Alto*

---

## [0.4.6] — 27/12/2026

### Fixed
- **XP, conquistas e reconciliação automática de Estudos Rápidos** (`src/utils/quickStudyReconciliation.ts`, `src/App.tsx`): corrigida a contabilização de XP e conquistas ao concluir Estudos Rápidos e implementada reconciliação automática e idempotente para contas afetadas (em lotes seguros de até `+500 XP` por gravação no Firestore), restaurando apenas XP e conquistas faltantes sem duplicação nem reset de progresso. — *Módulo: Estudos Rápidos / Sincronização · Impacto: Alto*
- **Responsividade mobile e rigor histórico no Atlas Bíblico** (`src/components/AtlasModule.tsx`, `src/utils/atlasUtils.ts`, `src/data/atlasData.ts`, `src/data/atlasExtra.ts`): eliminados cortes e transbordamento horizontal em telas móveis (`0px` overflow em `390×844`) com controles inferiores dedicados, e padronizada a classificação explícita **Confirmada**, **Tradicional** e **Hipotética** com filtro dedicado. — *Módulo: Atlas Bíblico · Impacto: Alto*

### Added
- **100 Estudos Rápidos em 5 etapas guiadas** (`src/data/quickStudiesSteps.ts`, `src/components/QuickStudiesModal.tsx`): todos os `100` estudos (`50 AT + 50 NT`) estruturados em 5 etapas exibidas uma por vez (Contexto, Passagem, Explicação, Aplicação e Reflexão/Desafio), com retomada de etapa e botão `Salvar` integrado a `Meus Salvos`. — *Módulo: Estudos Rápidos AT / NT · Impacto: Alto*
- **Metas diárias personalizáveis e adaptativas** (`src/utils/dailyGoals.ts`, `src/components/Dashboard.tsx`): escolha de metas de leitura, estudos, quizzes e minutos com acompanhamento em tempo real e recomendações adaptativas na Página Inicial. — *Módulo: Página Inicial / Adaptativo · Impacto: Alto*
- **Conquistas por categoria, 3 destaques públicos e 10 badges verificados de comunidade (`310 → 320`)** (`src/data/achievementsData.ts`, `src/components/AchievementsModule.tsx`, `src/components/ProfileModule.tsx`, `src/components/LeaderboardSection.tsx`, `src/services/communityRecognitionService.ts`): organização clara por categoria, escolha de até 3 conquistas em destaque exibidas no Perfil e no Ranking, e 10 conquistas especiais de desenvolvimento/comunidade concedidas exclusivamente via auditoria administrativa em `/user_recognitions/{uid}`. — *Módulo: Gamificação / Conquistas · Impacto: Alto*
- **Laboratório Bíblico expandido para 102 estudos únicos** (`src/data/bibleLabV046.ts`, `src/data/bibleLabData.ts`, `src/components/BibleLabModule.tsx`): +60 novos estudos únicos (`42 → 102`, `102` IDs e `102` títulos únicos) acompanhados de interface simplificada e menos poluída. — *Módulo: Laboratório Bíblico · Impacto: Alto*
- **Flashcards colecionáveis de glossário na leitura** (`src/utils/glossaryFlashcards.ts`, `src/components/RichBibleText.tsx`, `src/components/TermsModule.tsx`): clicar em termos sublinhados na leitura coleciona o flashcard automaticamente com opção de salvar e filtrar (`Todos`, `Colecionados`, `Salvos`, `Ainda não descobertos`), mantendo todos os `161` termos 100% abertos sem bloqueio. — *Módulo: Glossário / Flashcards · Impacto: Médio*
- **Expansão cultural de Mundo Bíblico, reestruturação de Dons em 5 categorias e Provérbios em 93 perspectivas** (`src/data/worldExpansionV046.ts`, `src/components/WorldModule.tsx`, `src/data/giftsStructuredData.ts`, `src/components/GiftsModule.tsx`, `src/data/proverbsPerspectives.ts`, `src/components/ProverbsModule.tsx`): 12 dossiês cobrindo 10 domínios culturais com tags epistêmicas e links para `Personagens`; Dons reorganizado em 5 categorias distintas (`37` fichas × `7` seções obrigatórias) diferenciando explicitamente Fruto do Espírito e Mordomia de dons espirituais; Provérbios abrindo automaticamente no dia atual com seletor discreto `Outro dia` e 3 perspectivas distintas por capítulo (`93` no total) com salvamento. — *Módulo: Mundo Bíblico / Dons / Provérbios · Impacto: Alto*

### Security & Technical
- **Firestore Rules, Central Administrativa viva e versionamento `0.4.6`** (`firestore.rules`, `firebase-blueprint.json`, `src/utils/adminIntegrity.ts`, `src/components/AdminPanelModule.tsx`, `package.json`, `src/config/versioning.ts`): regras validadas via ESLint e implantadas incluindo os novos campos de progresso, destaques no ranking e `/user_recognitions/{uid}`; Central Administrativa com métricas 100% dinâmicas + gestor de reconhecimentos; versão oficial elevada de `0.4.2` para `0.4.6` (`+0.0.4`). — *Módulo: Segurança / Admin / Versionamento · Impacto: Alto*

---

## [0.4.2] — 27/12/2026

### Changed
- **Auditoria pedagógica real e reequilíbrio do Novo Testamento (`216 fixas → 170 orgânicas`)** (`src/data/ntExpandedLessonsC.ts`, `src/data/ntCurriculumData.ts`, `src/data/ntLessonMigration.ts`, `src/data/curriculumAudit/index.ts`, `src/engine/adaptiveEngine.ts`): eliminada a distribuição artificial fixa de 8 lições por livro no NT. Os 27 livros agora variam organicamente de `3` a `10` estudos conforme extensão e complexidade (livros de 1 capítulo — `Filemom`, `2 João`, `3 João` e `Judas` — consolidados em `3` sessões densas; livros extensos — `Mateus`, `Lucas`, `João`, `Atos`, `Romanos`, `1 Coríntios` e `Apocalipse` — expandidos para `10` estudos inéditos). Incluído mapeamento automático de migração (`ntLessonMigration.ts`, `74` IDs consolidados → canônicos no mesmo livro) em `storage.ts`, `conflictResolver.ts`, `schoolProgress.ts` e `achievementsData.ts` garantindo preservação integral de progresso, XP, conquistas e Ranks. Total curricular: `468` aulas (`298 AT + 170 NT`), `468/468` referências válidas, `0` duplicatas e `66/66` livros dentro da faixa recomendada. — *Módulo: Currículo NT / Pedagogia · Impacto: Alto*
- **Limpeza da Página Inicial** (`src/components/Dashboard.tsx`): removido completamente o card `"Mais ferramentas, ministério e prévias do AT"` e seus estados não utilizados, mantendo o espaçamento equilibrado sem substituição. — *Módulo: Página Inicial · Impacto: Médio*
- Versão oficial atualizada estritamente de `0.4.1` para `0.4.2` (`package.json`, `versioning.ts`, Dossiê Técnico e PDF), mantendo `XP_RULE_VERSION = '0.4.0'` e regras Firestore compatíveis (`468/500` estudos, `310/400` conquistas). — *Módulo: Versionamento · Impacto: Baixo*

### Added
- **100 Estudos Rápidos (50 AT + 50 NT) e modal discreto dedicado** (`src/data/quickStudiesTypes.ts`, `src/data/quickStudiesOT.ts`, `src/data/quickStudiesNT.ts`, `src/data/quickStudies.ts`, `src/components/QuickStudiesModal.tsx`): novo acesso discreto `"Estudos rápidos (X/50)"` integrado à entrada de ambas as escolas, exibindo 1 estudo objetivo por vez com navegação anterior/próximo, atalho `"Ir para pendente"`, indicador de status, referências clicáveis (`RichBibleText`) e recompensa única de `+10 XP` persistida sem farming. — *Módulo: Estudos Rápidos AT / NT · Impacto: Alto*
- **10 novas conquistas para Estudos Rápidos (`300 → 310`, limite Firestore 400)** (`src/data/achievementsData.ts`): marcos independentes para AT (`ach-qs-at-1/5/20/30/50`) e NT (`ach-qs-nt-1/5/20/30/50`) — *Primeiro passo*, *Explorador*, *Estudante dedicado*, *Conhecedor* e *Mestre dos estudos rápidos* — contabilizando apenas IDs únicos válidos de cada testamento. — *Módulo: Gamificação / Conquistas · Impacto: Médio*
- **Recomendações adaptativas unificadas nas Escolas AT e NT** (`src/utils/schoolRecommendations.ts`): seleção automática do próximo estudo recomendado considerando retomada pendente, continuidade do livro em andamento, áreas com revisão/erro no histórico e alinhamento de trilha/interesses do estudante. — *Módulo: Ensino Adaptativo / Escolas · Impacto: Alto*

### Improved
- **Alinhamento completo entre Escola Bíblica AT e Escola Bíblica NT** (`src/components/OTBibleSchoolModule.tsx`, `src/components/BibleSchoolModule.tsx`, `src/App.tsx`): ambas as escolas compartilham agora a mesma hierarquia de entrada: card de foco `"Próximo estudo recomendado"` seguido de 3 ações limpas (`Escolher outro livro`, `Informações sobre {Livro}` abrindo `Livros Bíblicos` diretamente no livro selecionado, e `Estudos rápidos (X/50)`), removendo o expansor `"Missões rápidas"` do NT e o resumo duplicado de livro no AT. — *Módulo: Escola Bíblica AT / NT · Impacto: Alto*
- **Auditoria de Conteúdo & Integridade ampliada ao vivo na Central Administrativa** (`src/utils/adminIntegrity.ts`, `src/components/AdminPanelModule.tsx`, `src/components/AdminPedagogyAuditTab.tsx`): exibe métricas dinâmicas em tempo real de ambas as escolas (AT e NT), distribuição por faixa, 100 Estudos Rápidos (concluídos/pendentes), 10 conquistas específicas, integridade de referências, mapa de migração do NT e limites do Firestore, sem números fixos. — *Módulo: Central Administrativa · Impacto: Alto*

### Fixed
- **Fluxo de conclusão claro e confiável nos players AT e NT** (`src/components/OTStudyReaderModal.tsx`, `src/components/StepLessonPlayer.tsx`, `src/App.tsx`): corrigido o reset indesejado de etapa no `OTStudyReaderModal` ao marcar o estudo como concluído e garantido o registro consistente de conclusão no NT (mantendo revisão espaçada quando a resposta for `"Não sei"` ou incorreta). Ambos exibem confirmação clara de conclusão, XP/revisão, progresso atualizado do livro e da escola e 3 ações explícitas: **Revisar estudo**, **Concluir estudo e voltar** e **Próximo estudo**. — *Módulo: Players de Estudo AT / NT · Impacto: Alto*
- **Cap de merge de conquistas no sincronizador** (`src/services/conflictResolver.ts`): elevado de `200` para `400` para acompanhar integralmente `firestore.rules` e `tevokRepository.ts` com o catálogo de `310` conquistas. — *Módulo: Sincronização · Impacto: Médio*

---

## [0.4.1] — 27/12/2026

### Improved
- **Padronização das Escolas Bíblicas AT e NT** (`src/components/pedagogy/LessonPlayerShell.tsx`, `src/components/OTBibleSchoolModule.tsx`, `src/components/OTStudyReaderModal.tsx`, `src/components/BibleSchoolModule.tsx`, `src/components/StepLessonPlayer.tsx`, `src/utils/lessonResume.ts`): unificação visual e pedagógica aplicando *"a profundidade do AT com a experiência de uso do NT"*. Novo player progressivo em tela cheia compartilhado (uma etapa por vez, atalho `Escape`, bloqueio de scroll, botão `"Não sei"` no quiz), gavetas de aprofundamento recolhidas por padrão nos dois testamentos (NT enriquecido com `BOOKS_INFO`, raízes AT, Cristo no livro, conexões cruzadas e reflexão), card de foco calmo Navy `#0C1829` no AT e retomada persistida de etapa isolada por `(uid, profileSlot)`. — *Módulo: Escola Bíblica AT / NT · Impacto: Alto*

### Added
- **Conclusão dos 6 livros do AT abaixo da faixa recomendada (`285 → 298` AT, `501 → 514` total)** (`src/data/otStudies/`): adicionados `+13` estudos autênticos sem alterar nenhum ID existente — Números (`8 → 10`), 1 Crônicas (`6 → 8`), 2 Crônicas (`8 → 10`), Jó (`8 → 10`), Eclesiastes (`5 → 6`) e Jeremias (`10 → 14`). Auditoria pedagógica confirmada: `514/514` referências válidas, `0` IDs duplicados, `0` títulos duplicados. Os `4` livros curtos do NT (`Filemom`, `2 João`, `3 João` e `Judas`) seguem honestamente sinalizados como `PARCIALMENTE_IMPLEMENTADO` para proteger IDs e progresso do estudante. — *Módulo: Currículo AT · Impacto: Alto*

### Changed
- **Identidade e desduplicação de módulos** (`src/components/BooksModule.tsx`, `src/components/WorldModule.tsx`, `src/App.tsx`): `Livros Bíblicos` refocado como visão panorâmica dos 66 livros (4 abas, remoção do catálogo/modal duplicado de estudos do AT e inclusão de pontes para Escola AT/NT); `Mundo Bíblico` sem a aba duplicada `'pessoas'` (4 abas distintas: `Povos`, `História`, `Linha`, `Arqueol.`) com card de ponte direta para `Personagens`. — *Módulo: Livros / Mundo Bíblico · Impacto: Médio*
- Versão oficial atualizada de `0.4.0` para `0.4.1` mantendo `XP_RULE_VERSION` em `'0.4.0'`, regras Firestore intactas e todo XP/histórico preservados. — *Módulo: Versionamento · Impacto: Baixo*

---

## [0.4.0] — 27/12/2026

### Added
- **Central de Quizzes expandida e 20 modalidades reais** (`src/data/quizExpandedV040.ts`, `src/engine/quizModalities.ts`, `src/components/QuizModule.tsx`): +18 questões curadas com fundamentação acadêmica nas áreas antes finas (Hermenêutica, Exegese, História da Igreja, Arqueologia, Cultura bíblica, Hebraico, Grego, Teologia bíblica/sistemática e Formação Ministerial), elevando o banco consolidado para `3.155` questões, `+4` Verdadeiro/Mito (`32`), `+6` Flashcards (`42`), **20 modalidades** reais selecionáveis e `22` áreas temáticas — mantendo `"Não sei"` em toda sessão. — *Módulo: Central de Quizzes · Impacto: Alto*
- **Laboratório Bíblico ampliado (`30 → 42` estudos únicos)** (`src/data/bibleLabV040.ts`, `src/data/bibleLabData.ts`): 12 novos estudos investigativos em capítulos estritamente inéditos (`gen-1`, `num-6`, `deu-6`, `2sa-7`, `psa-110`, `isa-61`, `dan-7`, `hab-2`, `jhn-1`, `act-17`, `1co-15`, `heb-11`), zero sobreposição de `chapterId` ou IDs. — *Módulo: Laboratório Bíblico · Impacto: Alto*
- **Perspectivas Teológicas ampliadas (`30 → 42` temas comparativos)** (`src/data/theologicalPerspectivesV040.ts`, `src/components/TheologyModule.tsx`): 12 novos temas aprofundados em 13 partes (definição, implicações pastorais, perguntas de reflexão, leituras complementares e verificação interativa de compreensão no modal). — *Módulo: Perspectivas Teológicas · Impacto: Alto*
- **Enciclopédia Epistêmica & Arqueologia no Mundo Bíblico** (`src/data/worldEncyclopediaV040.ts`, `src/components/WorldModule.tsx`): nova aba `Arqueol.` com 6 fichas separando explicitamente **Evidência**, **Interpretação** e **Hipótese aberta**, mais 3 comparações culturais (AOP × Greco-Romano). — *Módulo: Mundo Bíblico · Impacto: Alto*
- **Exercícios Progressivos de Formação Ministerial** (`src/data/ministryV040.ts`, `src/components/MinistryExercisesV040Panel.tsx`): painéis recolhíveis integrados a Pregação (3), Oratória (4), Idiomas Bíblicos (6) e Dons Espirituais (2 reflexões estritamente não diagnósticas). — *Módulo: Formação Ministerial · Impacto: Médio*
- **10 Trilhas de Formação Estruturada e Rede de Conhecimento Contextual** (`src/data/learningTrailsV040.ts`, `src/utils/knowledgeNetwork.ts`, `src/components/KnowledgeNetworkPanel.tsx`): 10 trilhas avaliadas ao vivo a partir do estado real do perfil na Trilha Adaptativa e painel clicável de conexões reais entre módulos em Personagens e Termos. — *Módulo: Ensino Adaptativo / Integração · Impacto: Alto*
- **28 novas conquistas (`272 → 300`, limite Firestore 400)** (`src/data/achievementsData.ts`) e **nova aba "Expansão v0.4.0" na Central Administrativa** (`src/components/AdminV040ExpansionTab.tsx`) com inventário ao vivo, auditoria de integridade do banco de quizzes e exportação JSON/cópia. — *Módulo: Gamificação / Administração · Impacto: Médio*

### Changed
- `XP_RULE_VERSION` elevado para `'0.4.0'` em `src/config/xpRewardMatrix.ts`, mantendo todo XP histórico, IDs de lição e regras do Firestore intactos. — *Módulo: XP · Impacto: Baixo*
- Versão oficial atualizada de `0.3.0` para `0.4.0` (`package.json`, `versioning.ts`, Dossiê Técnico e PDF). — *Módulo: Versionamento · Impacto: Baixo*

---

## [0.3.0] — 27/12/2026

### Added
- **Escola Bíblica — Antigo Testamento independente** (`src/components/OTBibleSchoolModule.tsx`, módulo `escola_at`): 39 livros organizados em 5 divisões (Pentateuco, Históricos, Poéticos e Sapienciais, Profetas Maiores e Profetas Menores) com 285 estudos estruturados em 12 seções, progresso independente e pontes canônicas com o NT. — *Módulo: Escola Bíblica AT · Impacto: Alto*
- **Matriz curricular auditada dos 66 livros e validador pedagógico** (`src/data/curriculumAudit/`, `src/utils/pedagogicalValidator.ts`): 21 campos por livro com honestidade editorial (teto de 96% pré-revisão humana; 10 livros do NT sinalizados como `PARCIALMENTE_IMPLEMENTADO` pela distribuição uniforme de 8 lições fixas). — *Módulo: Pedagogia / Auditoria · Impacto: Alto*
- **Aba "Pedagogia (66 livros)" na Central Administrativa** (`src/components/AdminPedagogyAuditTab.tsx`): KPIs reais, busca normalizada, filtros por testamento/atenção, alertas estruturais e exportação em texto, CSV e JSON (restrita a `isAdmin === true`). — *Módulo: Central Administrativa · Impacto: Alto*
- **Padrão pedagógico TEVOK em 6 etapas** (`src/components/pedagogy/LessonStandardBlocks.tsx`): `CONHECER → COMPREENDER → INTERPRETAR → RELACIONAR → APLICAR → ENSINAR`, integrado ao leitor de estudos do AT (`OTStudyReaderModal.tsx`). — *Módulo: Pedagogia · Impacto: Médio*
- **8 etapas verificáveis de formação e linha do tempo unificada** (`src/data/learningProgression.ts`, `src/utils/learningTimeline.ts`, `src/components/LearningTimelinePanel.tsx`): etapas `ETAPA 1` a `ETAPA 8` coexistindo com os 8 Ranks invertidos (`8 → 1`) e histórico unificado limitado (`<= 120` eventos) derivado sem alterar regras do Firestore. — *Módulo: Progressão / Perfil · Impacto: Alto*
- **Matriz central de recompensas XP** (`src/config/xpRewardMatrix.ts`): 18 fontes padronizadas com `XP_RULE_VERSION = '0.3.0'`, preservando intacto todo XP histórico já conquistado. — *Módulo: XP / Gamificação · Impacto: Alto*
- **Utilitários e componentes compartilhados**: `src/utils/textSearch.ts`, `src/components/ui/ModalShell.tsx`, `src/components/ui/FilterStrip.tsx`, `src/components/ui/TimeWindowSelector.tsx`, `src/hooks/useStudyRewards.ts` e `src/utils/ranksAndAchievementsAudit.ts`. — *Módulo: Arquitetura · Impacto: Médio*

### Changed
- **Separação definitiva AT/NT** (`src/components/BibleSchoolModule.tsx`, `src/components/Layout.tsx`, `src/components/SchoolHub.tsx`, `src/config/adminModules.ts`, `src/App.tsx`): `escola_at` e `escola_nt` passam a coexistir de forma independente (mantendo `escola` como alias de compatibilidade para `escola_nt`). Removido o bloco obsoleto "Antigo Testamento (em breve)". — *Módulo: Navegação / Escola Bíblica · Impacto: Alto*
- **Motor adaptativo aprimorado** (`src/engine/adaptiveEngine.ts`, `src/components/AdaptiveModule.tsx`): atualização das contagens reais no comentário técnico, nova avaliação de domínio em 6 dimensões pedagógicas e recomendações contextuais (revisão por esquecimento, equilíbrio AT/NT, reforço e aprofundamento). — *Módulo: Ensino Adaptativo · Impacto: Médio*
- Versão oficial atualizada de `0.2.1` para `0.3.0` (esquema interno de cache PWA mantido em `v8`). — *Módulo: Versionamento · Impacto: Baixo*

### Fixed
- **Parser bíblico completo para referências de currículo** (`src/engine/scriptureParser.ts`): adicionado suporte a intervalos entre capítulos (`Gênesis 1:26–2:25`) e livros de capítulo único (`Obadias 10–14`), elevando as referências válidas auditadas de `372/501` para `501/501` (`0` inválidas). — *Módulo: Bíblia / Parser · Impacto: Alto*
- **Título duplicado no NT corrigido** (`src/data/ntExpandedLessonsA.ts`): `nt-col-8` renomeado para "Vocação diária, oração vigilante e palavras com graça" preservando o ID e o progresso existente (`0` títulos duplicados em 501 aulas). — *Módulo: Escola Bíblica NT · Impacto: Médio*
- **Divergências documentais da v0.2.1 corrigidas**: `savedContent.ts` → `savedItems.ts`, `studyData.ts` → `booksData.ts` / `booksEnrichment.ts` / `booksAtEnrichment.ts`, e atualização das referências da Escola Bíblica em `DOSSIE_TECNICO_TEVOK.md`, `technicalDossierData.ts` e `adminModules.ts`. — *Módulo: Documentação · Impacto: Médio*

---

## [0.2.1] — 27/12/2026

### Added
- **Central Administrativa completa** (`src/components/AdminPanelModule.tsx`, `src/services/adminConfigService.ts`, `src/config/adminModules.ts`): 8 áreas integradas (Visão geral, Dossiê técnico expansível + PDF completo, Logs e diagnóstico reais, Gerenciamento de módulos, Controle de traduções, Configurações globais, Histórico administrativo e Diagnóstico de usuários sem PII). — *Módulo: Central Administrativa · Impacto: Alto*
- **Dossiê Técnico completo em Markdown e PDF** (`DOSSIE_TECNICO_TEVOK.md`, `src/config/technicalDossierData.ts`, `src/utils/auditPdfGenerator.ts`): inventário real de todos os módulos, arquitetura, variáveis de ambiente (apenas nomes), mapeamento de duplicações e oportunidades de reorganização (somente documentadas). — *Módulo: Documentação · Impacto: Médio*
- **Logger leve de sessão** (`src/services/runtimeLogger.ts`): captura erros reais de execução, Firestore e traduções em memória com saneamento de tokens, chaves e e-mails, separado do histórico persistido em `/admin_logs`. — *Módulo: Diagnóstico · Impacto: Médio*
- **Controle centralizado de configurações globais e traduções** (`/public_meta/app_config`): bloqueio/liberação real de novos downloads de traduções bíblicas (`src/engine/bibleLibrary.ts`), modo de manutenção, aviso global e ativação/desativação segura de módulos compatíveis. — *Módulo: Configuração Global / Traduções · Impacto: Alto*
- **Consolidação do conhecimento bíblico (Etapas 1 e 2)**: 285 estudos dos 39 livros do AT, 120 personagens, 161 termos teológicos, Atlas com 118 localidades e 28 rotas, 30 Perspectivas comparativas, 30 estudos únicos no Laboratório (4 ferramentas) e 272 conquistas com raridade e progresso real. — *Módulo: Conteúdo & Gamificação · Impacto: Alto*

### Changed
- **Posicionamento do acesso administrativo** (`src/components/Layout.tsx`, `src/components/SettingsModule.tsx`): removido o botão "Painel Admin" do menu lateral principal; criada seção discreta **"Administração do Tevok"** ao final de Configurações, visível apenas quando `isAdmin === true`. — *Módulo: Navegação / Configurações · Impacto: Médio*
- **Limite de conquistas sincronizado** (`firestore.rules`, `src/services/tevokRepository.ts`, `src/engine/storage.ts`): `unlockedAchievementIds` elevado de `200` para `400` para comportar as 272 conquistas sem truncamento. — *Módulo: Conquistas / Persistência · Impacto: Alto*
- Versão oficial atualizada de `0.2.0` para `0.2.1` (esquema interno de cache PWA mantido em `v8`). — *Módulo: Versionamento · Impacto: Baixo*

### Fixed
- **Reconhecimento prioritário de `isAdmin` em `/users/{uid}`** (`src/services/adminAccess.ts`, `firestore.rules`): corrigida a divergência onde a aplicação verificava apenas `Custom Claim` e `/admins/{uid}`, ignorando o campo booleano existente `/users/{uid}.isAdmin === true` (que já é protegido contra auto-promoção pelo cliente). Todas as 3 fontes passam a ser verificadas de forma independente. — *Módulo: Autenticação / RBAC · Impacto: Alto*
- **Duplicidades no Laboratório Bíblico** (`src/data/bibleLabExtra.ts`): substituídos os IDs duplicados `lab-gen-12-1` e `lab-psa-23-1` e a passagem redundante `Isaías 53` por 3 estudos inéditos (`lab-jos-1-8`, `lab-neh-8-8`, `lab-jer-31-31`), alcançando 30 estudos únicos e 25/25 testes aprovados. — *Módulo: Laboratório · Impacto: Médio*

### Security
- **Validação de `/public_meta/app_config` e `/admin_logs` imutável** (`firestore.rules`): regras estritas por campo/tipo para escrita administrativa em `app_config`, histórico `/admin_logs` append-only (`update, delete: if false`) e listagem `/users` restrita a administradores com `limit <= 50` sem exposição de e-mail ou PII. — *Módulo: Segurança Firestore · Impacto: Alto*

### Improved
- **Relatório de integridade administrativo** (`src/utils/adminIntegrity.ts`): verificação automática sem PII de contagens, duplicidades, referências cruzadas, limite do Firestore e chaves de XP. — *Módulo: Auditoria · Impacto: Médio*

### Technical
- **Metadados estruturados de changelog** (`src/config/versioning.ts`): adicionada lista tipada `STRUCTURED_CHANGELOG_ENTRIES` e `APP_VERSION_COMPATIBILITY` mantendo `CHANGELOG.md` e o Dossiê Técnico sincronizados. — *Módulo: Versionamento · Impacto: Baixo*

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
