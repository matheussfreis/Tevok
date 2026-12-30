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
export const PREVIOUS_APP_VERSION = '0.6.8';
export const APP_VERSION = '0.6.9';
export const APP_RELEASE_DATE = '30/12/2026';
export const APP_VERSION_COMPATIBILITY =
  'Compatível retroativamente com 100% dos perfis, contas, doutrina Batista Pentecostal, XP, ranks de 38 faixas, conquistas (385/400), colecionáveis, molduras ornamentais em card completo (86 molduras), medalhão esculpido da foto (PhotoBezelSvg com 0% de tingimento), identificação progressiva Top 100, sistema Doador I–X sem checkout, logo TVK, reportes, suporte e 23 áreas administrativas: eleva os ornamentos de Líder I, Mestre III–I, Assinantes (Ouro Editorial e Safira Imperial bloqueados sem cobrança), Alpha Test e Beta Test ao nível de acabamento do Doador X com simplificação hierárquica dos graus Comum; adiciona 7 conquistas + 7 molduras de Dias Ativos (Atividade I–VII: 3 a 365 dias civis distintos de estudo real, nunca abertura passiva ou ofensiva) e 12 conquistas + 12 molduras de Tempo de Conta (História I–XII: 3 dias a 10 anos civis exatos desde createdLocalDate/joinedAt imutável, nunca birthDate), todas com xpReward: 0, ícones vetoriais próprios e desbloqueio automático sem duplicidade.';

/**
 * Versão interna de esquema de cache do PWA (Workbox/Cache Storage).
 * Mantida separada de APP_VERSION para nunca confundir a versão oficial do aplicativo
 * com a versão interna do armazenamento de cache.
 */
export const PWA_CACHE_SCHEMA_VERSION = 'v29';

/**
 * Histórico estruturado recente (categorias padronizadas) para consulta no Painel Admin.
 */
export const STRUCTURED_CHANGELOG_ENTRIES: readonly StructuredChangelogEntry[] = [
  {
    version: '0.6.9',
    date: '30/12/2026',
    category: 'Improved',
    module: 'Evolução de Ornamentos — Líder I, Mestre III–I, Assinantes, Alpha/Beta & Hierarquia Visual',
    description:
      'Criado src/components/PrestigeFrameGeometry.tsx e atualizados ProfileFrameCard.tsx, ProfileAvatar.tsx e frameCanvasRenderer.ts com padrão de acabamento inspirado no Doador X: identidades distintas e ascendentes para Líder I (lider_sovereign), Mestre III (celestial_crown elevado), Mestre II (mestre_grand_2), Mestre I (mestre_supreme_1), Assinantes futuros (Edição Ouro Editorial e Safira Imperial distintos sem cobrança/checkout), Alpha Test (α pioneiro) e Beta Test (β sentinela), além da simplificação das categorias Comum (Ferro, Bronze V–II, marcos iniciais) e 0% de tingimento sobre a foto.',
    impact: 'Alto',
  },
  {
    version: '0.6.9',
    date: '30/12/2026',
    category: 'Added',
    module: 'Dias Ativos (Atividade I–VII) & Tempo de Conta (História I–XII): 19 Molduras & 19 Conquistas 0 XP',
    description:
      'Criado motor puro src/config/prestigeOrnaments.ts e expandido profileFrames.ts (86 molduras) e achievementsData.ts (385/400, todas novas com xpReward: 0 e ícones vetoriais próprios em UnifiedAchievementIconSvg): 7 marcos de Dias Ativos (3, 7, 15, 30, 60, 180 e 365 dias civis distintos com estudo/leitura/prática real em activeStudyDates, filtrando eventos passivos de sistema e mantendo independência da ofensiva) e 12 marcos de Tempo de Conta (3d, 7d, 15d, 30d, 60d, 180d, 1–5 e 10 anos civis exatos a partir de createdLocalDate/joinedAt imutável no banco, tratando anos bissextos/29 de fev e rejeitando birthDate ou datas futuras).',
    impact: 'Alto',
  },
  {
    version: '0.6.9',
    date: '30/12/2026',
    category: 'Security',
    module: 'Persistência & Regras Firestore (activeStudyDates <= 500, createdLocalDate imutável)',
    description:
      'Expandido o teto de activeStudyDates para 500 em firestore.rules (validado via ESLint e implantado no projeto), firebase-blueprint.json, storage.ts, tevokRepository.ts, conflictResolver.ts e App.tsx, com reconciliação retroativa honesta a partir de datas reais gravadas no perfil (sem inventar dias passados) e novas abas Dias Ativos, História e Assinante no Estúdio de Molduras.',
    impact: 'Alto',
  },
  {
    version: '0.6.8',
    date: '30/12/2026',
    category: 'Improved',
    module: 'Estúdio de Molduras — Pré-visualização Segura & Botão APLICAR MUDANÇA',
    description:
      'Refatorado ProfileFramesStudioModal.tsx e handleSaveProfileFrame em App.tsx para que selecionar uma moldura altere apenas a pré-visualização ao vivo ("Pré-visualização — não aplicada"), exibindo o botão em destaque APLICAR MUDANÇA ao lado de CONCLUIR estritamente quando houver mudança selecionada. Ao confirmar, salva diretamente no Firestore, atualiza imediatamente Perfil/Início/Ranking e exibe feedback inline preservando a moldura anterior em caso de erro.',
    impact: 'Alto',
  },
  {
    version: '0.6.8',
    date: '30/12/2026',
    category: 'Added',
    module: 'Sistema Progressivo Doador I–X (10 Molduras, 10 Conquistas 0 XP & Centavos BRL)',
    description:
      'Criada fonte única src/config/donorTiers.ts com 10 níveis progressivos acumulados em centavos inteiros BRL (Doador I R$ 1 a Doador X R$ 10.000), 10 molduras ornamentais evolutivas em DonorFrameGeometry.tsx / ProfileFrameCard.tsx / ProfileAvatar.tsx / frameCanvasRenderer.ts (67 molduras no catálogo sem tingimento da foto) e 10 conquistas individuais sem XP (xpReward: 0, 366/400) com ícones vetoriais exclusivos e desbloqueio em cascata 1..N.',
    impact: 'Alto',
  },
  {
    version: '0.6.8',
    date: '30/12/2026',
    category: 'Security',
    module: 'Auditoria, Deduplicação, Estornos e Regras Firestore /donations',
    description:
      'Endurecidos donorRecognitionService.ts, AdminGamificationTab.tsx e firestore.rules (validados com ESLint 0 erros e implantados) para ledger verificado por admin/futuro webhook em centavos BRL, ID determinístico por providerRef contra duplicidade, reconciliação automática de upgrades e estornos/revogações preservando reconhecimentos comunitários, e limite ampliado para 30 em awardIds/specialRecognitionIds.',
    impact: 'Alto',
  },
  {
    version: '0.6.7',
    date: '30/12/2026',
    category: 'Improved',
    module: 'Fotografia de Perfil & Remoção do Ícone de Câmera',
    description:
      'Removido o ícone permanente de câmera flutuando sobre a fotografia de perfil em ProfileModule.tsx, valorizando o retrato e a moldura ornamental. A edição da foto permanece 100% acessível ao tocar na própria fotografia e nos fluxos de edição existentes.',
    impact: 'Médio',
  },
  {
    version: '0.6.7',
    date: '30/12/2026',
    category: 'Added',
    module: 'Identificação Visual Progressiva Top 100 (TOP 1..TOP 100)',
    description:
      'Criada hierarquia visual de 13 níveis distintos em formatRankingPositionBadge (TOP 1 ouro soberano com coroa, TOP 2 platina com diamantes duplos, TOP 3 bronze com diamante, TOP 4–9 em pedras preciosas próprias, TOP 10 cobalto-ouro, TOP 30, TOP 50 e TOP 100; ocultado automaticamente para posições >= 101 ou anônimos). Renderizado diretamente abaixo da fotografia em ProfileAvatar (Perfil, Início, Pódio e Lista do Ranking, Modal do Ranking, Estúdio de Molduras, Menu Lateral e Configurações via cache local sem leituras extras no Firestore) e nos cartões compartilháveis PNG (drawCanvasTop100Badge sem duplicação na borda externa e com 0% de filtro sobre a foto).',
    impact: 'Alto',
  },
  {
    version: '0.6.6',
    date: '30/12/2026',
    category: 'Improved',
    module: 'Moldura Esculpida de Foto de Perfil (PhotoBezelSvg)',
    description:
      'Substituído o aro plano CSS ao redor da fotografia (modo subtleRingOnly dentro de ProfileFrameCard) por um medalhão concêntrico multicamadas dedicado (PhotoBezelSvg em src/components/ProfileAvatar.tsx): bisel metálico chanfrado, canal interno escuro rebaixado, filete fino gravado, brilho especular e fechos em miniatura específicos por material/raridade (Platina titânio com chevrons e rebites hexagonais, Diamante prismático cristalino, DOADOR ouro champagne e âmbar rosado com cabochões, Mestre soberano dourado, Ouro louros, Prata, Bronze e Ferro). Preserva 100% das cores originais da fotografia (zero filtro, tinta ou sombra sobre o rosto) nos formatos circular e arredondado.',
    impact: 'Alto',
  },
  {
    version: '0.6.6',
    date: '30/12/2026',
    category: 'Fixed',
    module: 'Compartilhamento de Perfil & Ranking — Camadas e Moldura no Card Completo',
    description:
      'Corrigida a ordem de renderização em src/utils/shareCardCanvas.ts e src/utils/frameCanvasRenderer.ts: removido o gradiente radial que lavava/tingia a foto do usuário sobre o avatar, criado drawCanvasPhotoBezel (desenhado estritamente fora do raio r da foto, 0% de alteração de pixels internos) e criado drawCanvasCardOrnamentalFrame aplicado como camada final (Camada 5) ao redor da borda completa do cartão PNG exportado (1:1, 9:16 e 4:5), reproduzindo fielmente o visual aprovado de ProfileFrameCard para todas as 58 molduras, raridades, cristas de topo, cantos, selo DOADOR DO TEVOK e badge de posição #N.',
    impact: 'Alto',
  },
  {
    version: '0.6.6',
    date: '30/12/2026',
    category: 'Changed',
    module: 'Reconstrução Profissional do Monograma Integrado TVK & 6 Variantes Oficiais',
    description:
      'Criada a fonte única matemática src/config/tvkBrandGeometry.ts (contorno único contínuo de 17 vértices sem emendas na matriz 1024×1024, X 147..876 / Y 147..876) unindo T (barra superior e haste central), V (diagonais simétricas e vértice inferior nítido) e K (integrado à direita compartilhando haste central e diagonal superior). Atualizados TevokBrandMark.tsx, drawTevokEmblem em shareCardCanvas.ts, public/icon.svg e ícones PWA (180/192/512/maskable com área segura adaptativa). Geradas todas as 6 variantes oficiais em SVG vetorial + PNG 1024×1024 em public/brand/ (gold-on-navy, gold-transparent, black-transparent, white-transparent, black-on-white e white-on-black) nas cores oficiais #D4AC33, #0A192E, #FFFFFF e #000000. Nota: repositório Vite/PWA web sem pasta nativa android/.',
    impact: 'Alto',
  },
  {
    version: '0.6.5',
    date: '30/12/2026',
    category: 'Improved',
    module: 'Ornamentos Evoluídos & Moldura em Card Completo (ProfileFrameCard)',
    description:
      'Criado src/components/ProfileFrameCard.tsx e evoluídos profileFrames.ts, ProfileAvatar.tsx, frameCanvasRenderer.ts e index.css: moldura ornamental agora envolve todo o card de perfil no Início (Dashboard), Perfil (ProfileModule), pré-visualização em tempo real do Estúdio de Molduras (ProfileFramesStudioModal) e Modal de Perfil no Ranking (LeaderboardProfileModal), com avatar harmonizado via subtleRingOnly sem empilhar coroas duplicadas. Platina (platinum_chevron: titânio escovado, chevrons arquitetônicos e rebites hexagonais) e Diamante (diamond_crystal: facetas prismáticas cristalinas, raios e cintilações acessíveis com prefers-reduced-motion) agora possuem identidades visuais inconfundíveis, com escalonamento progressivo V→I (Mestre III→I) e margens seguras contra clipping em 320px–1440px.',
    impact: 'Alto',
  },
  {
    version: '0.6.5',
    date: '30/12/2026',
    category: 'Added',
    module: 'Categoria Exclusiva DOADOR (Reconhecimento Verificado sem Checkout)',
    description:
      'Adicionada a 6ª categoria de molduras doador (58 molduras no catálogo total) com "Santuário do Doador" (frame:donor:patron, estilo donor_sanctuary em ouro champagne e âmbar rosado com selo discreto "Doador do Tevok") e conquista exclusiva ach-dev-donor-supporter, desbloqueadas estritamente após confirmação verificada em /donations/{donationId} + /user_recognitions/{uid} via AdminGamificationTab (recordVerifiedDonationAdmin) ou futuro backend confiável. Regras Firestore (/donations) endurecidas com isOwner (e-mail verificado), validadas com ESLint (0 erros/avisos) e implantadas. Zero checkout, cobrança ou simulação no lado do usuário.',
    impact: 'Alto',
  },
  {
    version: '0.6.5',
    date: '30/12/2026',
    category: 'Fixed',
    module: 'Persistência Definitiva & Sincronização de Molduras',
    description:
      'Corrigida a limpeza prematura de molduras dinâmicas de ranking durante carregamento assíncrono via guarda rankingStatusResolved em resolveEffectiveProfileFrame (ProfileModule.tsx só desativa moldura dinâmica após snapshot real do ranking). Propagados persistedUnlockedFrameIds, posição em cache (0 leituras extras no Firestore) e rankingStatusResolved de forma consistente entre ProfileModule, Dashboard (com activeAccountUid/activeProfileSlot), Layout, SettingsModule e shareBuilders, preservando equippedFrameId, fallbackPermanentFrameId (incluindo null explícito) e unlockedFrameIds na nuvem e em resolução de conflitos.',
    impact: 'Alto',
  },
  {
    version: '0.6.5',
    date: '30/12/2026',
    category: 'Changed',
    module: 'Nova Logo Geométrica TVK & Ícones PWA Regenerados',
    description:
      'Substituição exclusiva da identidade da marca (sem redesign de paleta, tipografia ou layout) pelo novo monograma geométrico TVK em Midnight Navy (#0C1829) e Dourado (#DFB858/#F8E7B4/#B6801B): regenerados public/pwa-192x192.png, public/pwa-512x512.png, public/pwa-maskable-512x512.png (área segura full-bleed) e public/apple-touch-icon.png diretamente a partir do novo public/icon.svg, adicionado TevokBrandMark em ConnectionFailureScreen.tsx e atualizados comentários em shareCardCanvas.ts. Observação: este repositório é Vite/PWA web e não possui pasta nativa android/.',
    impact: 'Médio',
  },
  {
    version: '0.6.4',
    date: '30/12/2026',
    category: 'Improved',
    module: 'Interface Global — Ícones Interativos com Tooltip por Toque Longo & Perfil Limpo',
    description:
      'Criados src/components/ui/InteractiveIconButton.tsx e src/utils/interactiveIconTooltip.ts: substitui rótulos permanentes nos botões de ação do card principal do Perfil (Molduras com badge numérico, Compartilhar, Editar perfil, Trocar perfil e câmera do avatar) e controles de barra/fechamento de modais por ícones interativos limpos e acessíveis. Toque rápido executa a ação imediatamente; pressionar e segurar (>= 460ms, cancelado ao arrastar > 10px) exibe tooltip flutuante explicativo em portal sem disparar a ação ao soltar; hover no desktop e foco de teclado (:focus-visible) exibem o mesmo tooltip com acessibilidade ARIA completa, sem tornar ícones decorativos clicáveis.',
    impact: 'Alto',
  },
  {
    version: '0.6.4',
    date: '30/12/2026',
    category: 'Fixed',
    module: 'Auditoria Global & Centralização de Modais (ModalShell + modalStack)',
    description:
      'Criado src/utils/modalStack.ts e evoluído src/components/ui/ModalShell.tsx (portal direto em document.body + useModalViewportLock + .teolearn-modal-viewport + z-index ascendente automático + Escape exclusivo do modal superior + cabeçalho/botão fechar fixos e rolagem interna segura). Corrigidos os deslocamentos laterais/verticais dos modais da v0.6.3 (Estúdio de Molduras, Reporte de Bugs, Central de Suporte, Avaliação do App e Compartilhamento) e migrados todos os demais modais do aplicativo (Perfil, Ranking, Bíblia, Conquistas, Personagens, Teologia, Glossário, RichBibleText, Legal, Cookies, Sincronização, Guias, Tutorial, Estudos Rápidos, Recompensas, Seletor de Perfis e Busca/Simulação Admin).',
    impact: 'Alto',
  },
  {
    version: '0.6.4',
    date: '30/12/2026',
    category: 'Improved',
    module: 'Redesenho Artístico das Molduras Ornamentais & Aplicação Consistente em Todo o App',
    description:
      'Redesenho completo em SVG de alta fidelidade (ProfileAvatar.tsx com React.memo e níveis de detalhe adaptativos por escala) e novo motor Canvas 2D (src/utils/frameCanvasRenderer.ts): biséis metálicos multicamadas, brilho especular, filigranas, louros clássicos, prismas octagonais, cristas heráldicas e coroas soberanas de 5 pontas estritamente fora da máscara interna (r >= 43.6) sem jamais obstruir o rosto. Propagação global consistente para Início (Dashboard), Barra Lateral Desktop (Layout), Cartões Compartilháveis PNG (Perfil e Ranking em shareCardCanvas.ts), Ranking Global e modal de perfil, Configurações, Seletor de Perfis, Editor de Foto e Estúdio de Molduras.',
    impact: 'Alto',
  },
  {
    version: '0.6.3',
    date: '30/12/2026',
    category: 'Added',
    module: 'Personalização Visual — Sistema de Molduras Ornamentais (Ranks, Conquistas, Comunidade & Ranking Dinâmico)',
    description:
      'Novo motor src/utils/profileFrames.ts + ProfileAvatar.tsx + ProfileFramesStudioModal.tsx integrados ao Perfil, Configurações e Ranking Global: 38 molduras ornamentais permanentes para todas as divisões de rank (Ferro V–Mestre I), 7 molduras de conquistas raras/épicas/lendárias, 5 molduras de reconhecimento verificado de comunidade (Alpha, Beta, Colaborador, Apoiador de Fase Especial e Pioneiro via /user_recognitions, nunca auto-concedidas e sem vantagem em XP/ranking), estrutura preparada para futuras molduras de assinante (bloqueadas no cliente sem cobrança/checkout) e 5 molduras dinâmicas de Ranking Global (Top 100, Top 50, Top 10, Top 3 e #1) com selo proporcional discreto e desativação automática com retorno limpo à moldura permanente ao perder a posição.',
    impact: 'Alto',
  },
  {
    version: '0.6.3',
    date: '30/12/2026',
    category: 'Added',
    module: 'Reporte de Bugs, Central de Suporte Assíncrono & Avaliação Geral do Aplicativo',
    description:
      'Adicionados em Configurações (SettingsModule.tsx) e App.tsx: BugReportModal.tsx (envio de falhas por módulo/categoria, metadados técnicos seguros automáticos e acompanhamento pelo próprio usuário sem acesso a notas internas), SupportCenterModal.tsx (atendimento estritamente assíncrono sem chatbot nem promessa de resposta imediata, histórico de mensagens, status em tempo real e avaliação do atendimento 0–5 liberada exclusivamente após resposta da equipe e conclusão do chamado) e AppReviewModal.tsx (convite discreto em contexto calmo na tela inicial respeitando "Avaliar depois", "Não perguntar novamente" e já avaliados, com nota 0–5, até 3 motivos equilibrados positivos e críticos e zero recompensas).',
    impact: 'Alto',
  },
  {
    version: '0.6.3',
    date: '30/12/2026',
    category: 'Added',
    module: 'Central Administrativa (23 Áreas) — Qualidade & Suporte + RBAC Atendente de Suporte',
    description:
      'Nova seção "Qualidade & Suporte" na Central Administrativa (AdminQualityBugsTab, AdminQualitySupportTab e AdminQualityReviewsTab) com contadores pendentes na barra lateral, filtros, exportação CSV/JSON, métricas reais honestas (INDISPONÍVEL quando sem amostra), notas internas estritamente restritas em subcoleções /internal_notes e novo papel RBAC "Atendente de Suporte" (support_attendant — 7 papéis / 29 permissões) com registro de autoria por atendente.',
    impact: 'Alto',
  },
  {
    version: '0.6.3',
    date: '30/12/2026',
    category: 'Security',
    module: 'Firestore Rules Implantadas, Isolamento de Notas Internas & Anti-Fraude de Molduras',
    description:
      'Novas regras endurecidas em firestore.rules (validadas via ESLint com 0 erros/avisos e implantadas) para /bug_reports, /support_tickets, subcoleções /internal_notes (exclusivas de admin/suporte), /app_reviews e /app_review_prompts; bloqueio de avaliação de suporte antes de status concluido + staffReplyCount >= 1; bloqueio de frame:subscriber:* no cliente; e preservação integral da doutrina e dos dados existentes.',
    impact: 'Alto',
  },
  {
    version: '0.6.2',
    date: '30/12/2026',
    category: 'Fixed',
    module: 'Telemetria Canônica v2, Integridade Analítica & Retenção com Guarda de Amostra',
    description:
      'Correção definitiva da distorção de funil (ex.: 8 inícios vs 52 conclusões exibidos como 100%): adoção de eventos canônicos v2 (activity_started, activity_completed, activity_abandoned, module_opened, session_started, session_ended, user_returned, feature_use) com pareamento determinístico por activityId e deduplicação; fim do clamp artificial em 100% (sinalização explícita de INCONSISTENTE quando conclusões excedem inícios); preservação sem mutação silenciosa dos documentos legados v1 com alerta de não comparabilidade; e retenção D1/D7/D30 com elegibilidade temporal + guarda estatística (MIN_SIGNIFICANT_COHORT_SAMPLE = 5), exibindo "Dados insuficientes" ou amostra reduzida sem mascarar 1 usuário como "100%" maduro.',
    impact: 'Alto',
  },
  {
    version: '0.6.2',
    date: '30/12/2026',
    category: 'Added',
    module: 'Central Administrativa (20 Áreas) — Confiabilidade de Dados, Auditoria 7 Colunas & App Check Gratuito',
    description:
      'Nova 20ª área administrativa "Confiabilidade" (adminDataReliability.ts + AdminDataReliabilityTab.tsx) avaliando 7 dimensões objetivas (integridade de eventos, consistência de métricas, cobertura histórica, atualidade, disponibilidade de integrações, registros inconsistentes e indicadores sem amostra suficiente) com estados confiavel/limitado/inconsistente/indisponivel, causa objetiva e correção sugerida; e tabela completa de Auditoria de Infraestrutura & Segurança em 7 colunas + guia gratuito de 4 etapas para ativação do Firebase App Check Web (reCAPTCHA v3) sem antecipar plano Blaze.',
    impact: 'Alto',
  },
  {
    version: '0.6.2',
    date: '30/12/2026',
    category: 'Changed',
    module: 'Financeiro de Planejamento (7 Categorias), Simuladores & Roadmap P0–P4 com Evidência Obrigatória',
    description:
      'Reformulação estrita do painel financeiro (exclusivo para planejamento interno, sem pagamentos/checkout) em 7 categorias independentes (despesas pagas, despesas pendentes, recorrentes confirmadas, orçamento disponível, investimentos planejados, projeções hipotéticas e receitas recebidas), proibindo exibir R$ 0 como REAL sem confirmação explícita (noExpensesConfirmed / noRevenueConfirmed); simuladores padronizados em Conservador, Moderado e Otimista (+ Personalizado) com ponto de equilíbrio e capital necessário estimado; Roadmap reorganizado em prioridades P0–P4 com justificativa, critérios e bloqueio duro impedindo status "concluida" sem validationEvidence (UI, serviço e firestore.rules implantadas).',
    impact: 'Alto',
  },
  {
    version: '0.6.2',
    date: '30/12/2026',
    category: 'Added',
    module: '24 Relatórios Auditáveis, Pacote ChatGPT v0.6.2 & Documentação Completa',
    description:
      'Catálogo ampliado de 22 para 24 relatórios (adicionados Confiabilidade de Dados #23 e Segurança/Governança #24), aba Auditoria_Calculos nos exports XLSX, novas planilhas no Pacote ChatGPT (.zip) — Confiabilidade_Dados, Infra_Auditoria_7Col e Financeiro_7_Categorias — com classificação explícita REAL/ESTIMADO/SIMULADO/INDISPONÍVEL/INCONSISTENTE, criação do DOSSIE_FUNCIONAL_TEVOK.md e DOCUMENTACAO_ADMINISTRATIVA_TEVOK.md, e atualização completa do DOSSIE_TECNICO_TEVOK.md, CHANGELOG.md e firebase-blueprint.json.',
    impact: 'Alto',
  },
  {
    version: '0.6.1',
    date: '30/12/2026',
    category: 'Added',
    module: 'Central Administrativa — Inteligência Executiva, Saúde Técnica, Finanças, Simuladores & Roadmap',
    description:
      'Expansão da Central Administrativa de 14 para 19 áreas (preservando integralmente todas as 14 anteriores, 6 papéis RBAC e Dry-Run): Dashboard Executivo com DAU/WAU/MAU, coortes D1/D7/D30, reativação 14d e períodos 12m/custom com selos explícitos REAL/ESTIMADO/SIMULADO/INDISPONÍVEL; aba Saúde & Firebase separando telemetria real de sessão de lacunas Cloud Billing/Monitoring; Central Financeira persistida em /admin_expenses e /admin_finance_config (BRL/USD, orçamento vs realizado, custo/MAU); Simuladores 100% isolados em /admin_simulations (Crescimento/Infra 3/6/12/24m, 4 Cenários Financeiros, Monetização & Break-Even); e Roadmap Estratégico em 9 frentes (/admin_roadmap) sem auto-conclusão.',
    impact: 'Alto',
  },
  {
    version: '0.6.1',
    date: '30/12/2026',
    category: 'Added',
    module: '22 Relatórios Oficiais & Pacote Sincronizado para Análise com ChatGPT (.zip)',
    description:
      'Central de Relatórios ampliada de 15 para 22 relatórios em PDF, XLSX, CSV e JSON (+7: Saúde Firebase, Custos/Despesas, Projeções/Simulações, Monetização, Escalabilidade, Roadmap/Pendências e Auditoria de Dados). Adicionado fluxo "Exportar Pacote para Análise com ChatGPT (.zip)" + download individual de 14 arquivos gerados do mesmo snapshot sincronizado (Prompt .md, Dossiê Executivo PDF, Excel multi-abas, JSON estruturado, 6 CSVs, Metodologia, Fontes/Limitações, Simulações selecionadas e Infra/Roadmap) com garantia estrita LGPD e registro em /admin_reports.',
    impact: 'Alto',
  },
  {
    version: '0.6.1',
    date: '30/12/2026',
    category: 'Security',
    module: 'RBAC (24 Permissões), Regras Firestore Endurecidas & Carregamento Sob Demanda',
    description:
      'Adicionadas 6 permissões granulares ao RBAC de 6 papéis (health:view, finance:view, finance:manage, simulators:use, roadmap:view, roadmap:manage) e regras endurecidas no Cloud Firestore para /admin_expenses, /admin_finance_config, /admin_simulations, /admin_roadmap e formato zip em /admin_reports (validadas via ESLint com 0 erros/avisos e implantadas). Consultas administrativas permanecem limitadas (limit <= 150) e sob demanda (lazy-load sem polling), preservando bloqueio absoluto de /private/* e study_data/library.',
    impact: 'Alto',
  },
  {
    version: '0.6.0',
    date: '30/12/2026',
    category: 'Changed',
    module: 'Sistema de Ranks — Mestre em 3 Divisões (38 Faixas)',
    description:
      'Categoria Mestre ajustada exclusivamente para 3 divisões: Mestre III (145.000 XP), Mestre II (170.000 XP) e Mestre I (195.000+ XP, rank máximo sem divisão inexistente). As outras 7 categorias (Ferro a Líder) preservam 5 divisões (V → I). Total oficial atualizado para 38 degraus. Conquista ach-rank-mestre atualizada para Mestre III e rótulos residuais Mestre IV/V normalizados silenciosamente sem reexibir o aviso de migração da v0.5.9.',
    impact: 'Alto',
  },
  {
    version: '0.6.0',
    date: '30/12/2026',
    category: 'Fixed',
    module: 'Painel de Categorias & Cálculo de XP por Divisão',
    description:
      'Fonte única de verdade getDivisionsForCategory() em rankSystem.ts integrada ao painel "Todas as 8 Categorias" (AdaptiveModule.tsx): exibe XP acumulado do usuário, XP necessário por divisão (com "0 XP (inicial)" em Ferro V, eliminando "/0"), XP restante não negativo, barras de progresso por categoria e divisão, destaque da divisão atual, metas recomendadas inclusive para Mestre e estado explícito de "Rank máximo alcançado · Mestre I".',
    impact: 'Alto',
  },
  {
    version: '0.6.0',
    date: '30/12/2026',
    category: 'Improved',
    module: 'Cartão Compartilhável de Ranking & Modal de Perfil',
    description:
      'renderRankingBody em shareCardCanvas.ts redesenhado com layouts Navy & Gold dedicados para 1:1 (1080×1080), 9:16 (1080×1920) e 4:5 (1080×1350), eliminando estouros, sobreposição de texto e proporção exagerada no 1º lugar. Hierarquia clara para 1º (ouro/coroa), 2º (prata) e 3º (bronze), avatar com foto real respeitando privacidade ou monograma Navy & Gold. LeaderboardProfileModal.tsx agora memoiza o input e usa key={entry.entryId} para garantir que o compartilhamento reflita exclusivamente o perfil aberto.',
    impact: 'Alto',
  },
  {
    version: '0.5.9',
    date: '30/12/2026',
    category: 'Changed',
    module: 'Sistema de Ranks (8 Categorias × 5 Divisões = 40 Faixas)',
    description:
      'Substituída a antiga escada invertida (Rank 8 → Rank 1) pela nova hierarquia ascendente em src/utils/rankSystem.ts: Ferro (0–2.500), Bronze (2.500–7.500), Prata (7.500–16.500), Ouro (16.500–32.000), Platina (32.000–56.000), Diamante (56.000–92.000), Líder (92.000–145.000) e Mestre (145.000–220.000+), cada uma com divisões V → IV → III → II → I e intervalos progressivamente maiores. O XP acumulado passa a ser a referência oficial de classificação, mantendo metas de domínio como marcos pedagógicos recomendados.',
    impact: 'Alto',
  },
  {
    version: '0.5.9',
    date: '30/12/2026',
    category: 'Added',
    module: 'Migração Idempotente, Aviso Único no Firestore & Conquistas de Rank',
    description:
      'Criado src/utils/rankMigration.ts (rankMigrationVersion = 2) para migrar perfis legados de forma preguiçosa e idempotente preservando 100% do XP, xpHistory, rankHistory, conquistas, datas e destaques sem concessões duplicadas. Adicionado RankMigrationNoticeModal persistido no perfil no Firestore (users/{uid}/profiles/{slot}), exibindo uma única vez para usuários antigos migrados e nunca para novos usuários. Conquistas ach-rank-discipulo..ach-rank-pastor substituídas por ach-rank-bronze..ach-rank-mestre (+ ach-estudante-dedicado alinhada a Ferro IV), totalizando 14 conquistas na categoria Ranks.',
    impact: 'Alto',
  },
  {
    version: '0.5.9',
    date: '30/12/2026',
    category: 'Improved',
    module: 'Identidade Visual do Rank, Correção do Pódio & Performance do Ranking',
    description:
      'Criado src/components/RankEmblem.tsx (RankEmblem, RankPill e RankIndividualCard) com estética progressiva Navy & Gold separando claramente Rank individual de Ranking geral em Perfil, Revisão Adaptativa e modais. Corrigida a inversão do pódio em LeaderboardSection.tsx: ordem real no DOM e no mobile (< sm) passa a ser estritamente 1º → 2º → 3º, enquanto no desktop (sm+) permanece 2º | 1º (elevado ao centro) | 3º. Mantida a arquitetura leve com fila sincronizada em IndexedDB (zero polling/timers), normalização de rótulos legados do ranking em leitura sem escritas extras e regras Firestore atualizadas e implantadas.',
    impact: 'Alto',
  },
  {
    version: '0.5.8',
    date: '29/12/2026',
    category: 'Fixed',
    module: 'Persistência da Tradição Cristã & Denominação (Bucket library)',
    description:
      'Corrigida a causa raiz em src/services/tevokRepository.ts (buildStudyBucketPayload, caso library): religiousPreference e religiousPromptState não eram incluídos no payload gravado no Firestore, sendo descartados silenciosamente em toda gravação mesmo com detecção de alteração e regras Firestore já habilitadas. Ambos os campos agora são normalizados, persistidos explicitamente (incluindo null na remoção intencional) e devolvidos no bundle de atualização/cache.',
    impact: 'Alto',
  },
  {
    version: '0.5.8',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Carregamento, Igualdade Semântica & Convites sem Falso Positivo',
    description:
      'Adicionados areReligiousPreferencesEqual e resolveEffectiveReligiousPromptState (religiousTraditionsData.ts), eliminando falsos conflitos entre undefined/null/timestamps em EditProfileModal e conflictResolver e reconhecendo perfis legados com tradição já preenchida como concluídos em storage.ts. Convite (notif-profile-religious-tradition-v056) e banners em Dashboard e ProfileModule agora aguardam profileLoaded === true (nunca disparam durante loading/erro) e respeitam salvar, editar, remover, adiar, dispensar e "Prefiro não informar".',
    impact: 'Alto',
  },
  {
    version: '0.5.8',
    date: '29/12/2026',
    category: 'Technical',
    module: 'Blueprint Firestore, Suíte v0.5.8 (9 Cenários) & Documentação',
    description:
      'Documentados religiousPreference e religiousPromptState no bucket owner-only library em firebase-blueprint.json (firestore.rules validado com ESLint: 0 erros/avisos); criada a suíte v058ReligiousPersistence.test.ts cobrindo todos os 9 cenários obrigatórios; atualizados CHANGELOG, Dossiê Técnico e versão oficial de 0.5.7 para 0.5.8 (esquema PWA v18).',
    impact: 'Médio',
  },
  {
    version: '0.5.7',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Conquistas em Destaque (Limite 3 → 4)',
    description:
      'Aumentado o limite de conquistas em destaque por perfil de 3 para 4 (MAX_FEATURED_ACHIEVEMENTS = 4) em achievementsData, storage, tevokRepository, conflictResolver, leaderboardService, utils/leaderboard, App, AchievementsModule, ProfileModule, LeaderboardProfileModal, firestore.rules e firebase-blueprint.json. Seleções existentes são integralmente preservadas na migração; conquistas bloqueadas continuam impedidas.',
    impact: 'Alto',
  },
  {
    version: '0.5.7',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Cartão Compartilhável de Perfil — Novo Design Navy & Gold',
    description:
      'Reformulado renderProfileBody (shareCardCanvas.ts) e enriquecido buildProfileShareInput (shareBuilders.ts) com hierarquia visual clara em 1:1, 9:16 e 4:5: foto real ou monograma Navy & Gold com iniciais, nível/rank em destaque como peça central, XP acumulado + barra de progresso limpa + XP restante (ou status honesto em patamar máximo / domínio pendente), bloco separado de posição e faixa no Ranking Global (omitido quando indisponível, anônimo ou ocultado — nunca inventado) e grade equilibrada 2×2 para até 4 conquistas em destaque com ícones vetoriais.',
    impact: 'Alto',
  },
  {
    version: '0.5.7',
    date: '29/12/2026',
    category: 'Added',
    module: 'Personalização Não Destrutiva da Prévia & Suíte v0.5.7',
    description:
      'Adicionados controles discretos no Passo 1 do ShareStudyModal para cartões de perfil (Exibir foto, Exibir XP e barra de progresso, Exibir posição no ranking e seleção individual das até 4 conquistas exibidas no cartão), sem jamais alterar os dados reais do perfil; nova suíte v057ProfileShareAndHighlights.test.ts e atualização do CHANGELOG e Dossiê Técnico para 0.5.7 (esquema PWA v17).',
    impact: 'Médio',
  },
  {
    version: '0.5.6',
    date: '29/12/2026',
    category: 'Added',
    module: 'Preferência Religiosa Opcional (2 Níveis) & Contextualização Doutrinária',
    description:
      'Adicionado seletor opcional, editável e removível de tradição cristã/denominação em dois níveis no cadastro e edição do perfil (Católico, Evangélico com denominações Batista, Assembleia de Deus, Presbiteriano, Metodista, Pentecostal, Luterano, Adventista, sem denominação e outra; Outra tradição; Prefiro não informar), com visibilidade privada por padrão e isolamento LGPD no bucket library (acessível apenas ao titular). Integrado TraditionContextPanel recolhível em Teologia e Dons Espirituais para 7 temas de divergência, mantendo integralmente a doutrina central Batista Pentecostal do Tevok.',
    impact: 'Alto',
  },
  {
    version: '0.5.6',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Fotos Reais de Perfil, Recorte Quadrado & Privacidade Independente no Ranking',
    description:
      'Substituídos os antigos ícones emoji por fotos reais de perfil (ProfileAvatar e ProfilePhotoEditor): reaproveitamento seguro da foto da conta Google, upload do dispositivo com recorte quadrado/zoom/enquadramento e compressão client-side (256×256 <= 64 KB + miniatura 96×96 <= 15.5 KB em /users/{uid}/profile_media/{slot}), prévia antes de salvar, substituição/remoção e padrão neutro Navy & Gold com iniciais. Adicionado controle independente "Exibir minha foto no ranking" (validado também em firestore.rules) e suporte opcional a foto real nos cartões de Perfil e Ranking (sem jamais incluir tradição religiosa automaticamente).',
    impact: 'Alto',
  },
  {
    version: '0.5.6',
    date: '29/12/2026',
    category: 'Security',
    module: 'LGPD, Firestore Rules, Convite Não Bloqueante & Suíte v0.5.6',
    description:
      'Adicionado convite discreto, adiável (14 dias) e dispensável para perfis existentes (notif-profile-religious-tradition-v056 + banners em Dashboard e Perfil). Regras Firestore atualizadas para photoMeta, /profile_media/{slot} isOwner-only e verificação de showPhotoInRanking/!isAnonymous em leaderboard_entries; validação estrita de URLs (https:// e Data URLs raster apenas, bloqueando blob:, svg+xml e javascript:); nova suíte de testes v056ProfilePhotoAndTradition.test.ts e atualização do CHANGELOG e Dossiê Técnico para 0.5.6 (esquema PWA v16).',
    impact: 'Alto',
  },
  {
    version: '0.5.5',
    date: '29/12/2026',
    category: 'Added',
    module: 'Domínio Público Centralizado (publicUrls.ts) & Expansão Unificada do Compartilhamento',
    description:
      'Centralização única do domínio oficial público (https://tevok.vercel.app / tevok.vercel.app) em src/config/publicUrls.ts desacoplada de window.location.origin e preparada para troca instantânea de domínio futuro; expansão do Editor Inteligente de Compartilhamento (ShareStudyModal.tsx, shareCardModel.ts, shareBuilders.ts, shareCardCanvas.ts) sem criar sistemas paralelos nem usar IA/APIs externas, adicionando 5 layouts visuais locais em Canvas 2D (Bíblico, Conquista individual ou coleção curada de 1–6 desbloqueadas, Cartão Visual de Perfil, Posição no Ranking Global e Progresso/Jornadas/Marcos), seleção de métricas públicas no cartão e ações Copiar Imagem e Copiar Link.',
    impact: 'Alto',
  },
  {
    version: '0.5.5',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Pontos de Compartilhamento Contextuais em Conquistas, Perfil, Ranking, Cursos e Marcos',
    description:
      'Integração discreta e contextual do compartilhamento em Conquistas (individual desbloqueada, modal detalhado e modo seleção múltipla 1–6 bloqueando itens não obtidos), Perfil (Cartão de Identidade visual sem PII e resumo de progresso geral, com aviso honesto sobre ausência de página pública direta sem login), Ranking Global (minha posição e modal de perfil público respeitando anonimato), Escolas Bíblicas AT/NT, Formação Cristã, Dons Espirituais (visão geral, temas e estudos individuais), Pregador, Oratória, Idiomas Originais, QuizResultModal e RewardModal.',
    impact: 'Alto',
  },
  {
    version: '0.5.5',
    date: '29/12/2026',
    category: 'Technical',
    module: 'Privacidade no Compartilhamento, Suíte de Testes v0.5.5 & Documentação',
    description:
      'Garantia automatizada de privacidade (zero e-mail, UID, data de nascimento, diário privado, histórico interno ou conquistas bloqueadas) e auditoria estática impedindo domínio hardcoded fora de src/config/publicUrls.ts (v055ShareExpansion.test.ts), com atualização do CHANGELOG, Dossiê Técnico e versão oficial para 0.5.5 (esquema PWA v15).',
    impact: 'Médio',
  },
  {
    version: '0.5.4',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Dons Espirituais — Reconstrução em 4 Jornadas Temáticas & 24 Páginas em 7 Etapas',
    description:
      'Reconstrução integral do módulo Dons Espirituais (GiftsModule.tsx, GiftsStepQuiz.tsx, giftsThemesData.ts, giftsFullCatalog.ts, giftsThemesTypes.ts): abandono da lista extensa em tela única em favor de 4 jornadas bíblicas temáticas (Manifestação do Espírito em 1 Co 12:4–11 · 9 dons; Serviço, Liderança e Edificação em Rm 12:3–8 · 6 dons; Dons Ministeriais em Ef 4:11–16 · 5 dons; Outros Dons nas Escrituras em 1 Co 12:28 / 1 Pe 4:9–11 · 4 dons), página de apresentação por tema com quadro comparativo, exercícios de discernimento e quiz temático, e 24 páginas individuais de estudo em 7 etapas progressivas (1 etapa por vez com indicador discreto, volta/avanço sem perda de estado, 84 questões contextuais com explicação e botão "Não sei" separado de erros). Separação clara em 5 conceitos (Dons Espirituais × Dons Ministeriais × Habilidades Naturais × Fruto do Espírito × Virtudes Cristãs), Fruto/Mordomia/Cenários preservados em gavetas recolhíveis, sem diagnóstico automático e com salvaguarda teológica explícita. Persistência em giftsProgress (bucket ministry), reconciliação de progresso, XP idempotente (gift_study +12 XP, gift_theme +20 XP), integração com Revisão Adaptativa e +6 conquistas (356/400).',
    impact: 'Alto',
  },
  {
    version: '0.5.4',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Auditoria & Correção Geral de Responsividade em Todo o Aplicativo',
    description:
      'Revisão completa de layout, grades, modais, barras de navegação e campos de formulário em todo o Tevok (index.css, AuthScreen, Layout, ModalShell, LessonPlayerShell, BibleModule, Onboarding, SchoolHub, AppTutorialModal, LegalModal, QuickStudiesModal, RewardModal, ShareStudyModal, NotificationsCenter, QuizResultModal, InfoPopover, EditProfileModal, ProfileSelectorScreen, InlineDomainQuiz, BibleLabModule, TheologyModule, OratoryModule, PrayersModule e AdminAnalyticsFullTab): proteção global contra overflow horizontal (overflow-x: clip), substituição de w-screen e max-h-[9xvh] por w-full e dvh dinâmico, safe-area insets na barra inferior mobile, modo compacto para celular horizontal (max-height: 460px), grades responsivas para telas compactas de 320px/360px, alvos de toque >= 40–44px e scroll-margin para teclado virtual.',
    impact: 'Alto',
  },
  {
    version: '0.5.4',
    date: '29/12/2026',
    category: 'Security',
    module: 'Firestore Rules (giftsProgress), Testes Unitários & Dossiê Atualizado',
    description:
      'Inclusão de validação estrita e limitada para giftsProgress no bucket ministry em firestore.rules e firebase-blueprint.json (byGiftId <= 40, completedThemeIds <= 12, completedThemeQuizIds <= 12), validação ESLint sem avisos, implantação ao vivo no Firebase, nova suíte de testes automatizados (v054GiftsAndResponsive.test.ts) e atualização do Dossiê Técnico e CHANGELOG para a versão 0.5.4 (esquema PWA v14).',
    impact: 'Médio',
  },
  {
    version: '0.5.3',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Central de Revisão Adaptativa & Colecionáveis',
    description:
      'Reestruturação da página Revisão (AdaptiveModule.tsx + adaptiveReviewEngine.ts) em uma verdadeira Central de Revisão Adaptativa alimentada exclusivamente por conteúdos já estudados/respondidos (Recomendados, Pendentes, Revisados) com sessão rápida inline e área separada "Sugestões de aprendizado" para conteúdos inéditos; e correção integral da ação "Estudar sobre isso" em Colecionáveis (CollectiblesModule.tsx + collectiblesRegistry.ts), abrindo o conteúdo de origem exato para itens desbloqueados com retorno preservado e orientando o desbloqueio sem vazar o conteúdo para itens bloqueados.',
    impact: 'Alto',
  },
  {
    version: '0.5.3',
    date: '29/12/2026',
    category: 'Added',
    module: 'Cursos Progressivos: Idiomas Originais, Pregador, Oratória e Dons Espirituais',
    description:
      'Aprofundamento completo de Idiomas Originais (Hebraico 22 letras + sofit, Aramaico bíblico e Grego Koiné 24 letras, metodologia sem falsas etimologias, comparações entre traduções e 12 etapas Iniciante/Avançado); novo curso de Pregação Bíblica em 10 etapas com rubrica ao vivo no Construtor de Sermões e ponte contextual com Oratória; novo curso prático de Oratória em 8 etapas com painel de evolução comunicativa e ponte com Pregador; e nova Jornada Progressiva em 6 etapas de Dons Espirituais (1 Co 12–14, Rm 12, Ef 4, 1 Pe 4) com quadro comparativo em 5 dimensões (Dons, Fruto, Virtudes, Habilidades Naturais e Interesses), sem diagnóstico automático e preservando a biblioteca de 37 estudos.',
    impact: 'Alto',
  },
  {
    version: '0.5.3',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Bibliomancia, Ranking (Top 3), Conquistas (350/400) & Dossiê Geral',
    description:
      'Adicionada orientação responsável discreta na Bibliomancia esclarecendo o uso estritamente reflexivo (oração, contexto bíblico, sabedoria e conselho maduro); aprimorado o Ranking com Pódio visual Top 3, botão "Minha posição" e filtro local recolhível com zero leituras extras no Firestore; refinada a página Conquistas com filtros/destaques recolhíveis por ícone e +10 novas conquistas dos cursos progressivos e revisão (350/400); e expandido o Dossiê Geral Educacional e Técnico completo (DOSSIE_TECNICO_TEVOK.md + technicalDossierData.ts).',
    impact: 'Alto',
  },
  {
    version: '0.5.2',
    date: '29/12/2026',
    category: 'Improved',
    module: 'Provérbios do Dia (93 Perspectivas Realmente Distintas)',
    description:
      'Revisão e aprofundamento editorial completo de todos os 31 capítulos × 3 perspectivas (93 no total) com ângulos complementares e sem sobreposição de versículos em nenhum capítulo (0/31 repetições; 24 capítulos corrigidos): Espiritual e Teológica (Deus, sabedoria, caráter e princípios de fé), Humana e Comportamental (caráter, decisões, emoções, relacionamentos e contrastes) e Prática e Aplicação Pessoal (hábitos concretos e exercícios diários). Adicionadas notas de contexto do capítulo (contextNote) e referências bíblicas complementares clicáveis (crossRef), preservando todos os IDs, leitura completa, XP, salvos e compartilhamento.',
    impact: 'Alto',
  },
  {
    version: '0.5.2',
    date: '29/12/2026',
    category: 'Added',
    module: 'Bibliomancia — Expansão para Exatamente 400 Versículos (66 Livros)',
    description:
      'Expansão do catálogo unificado BIBLIOMANCY_LIBRARY de 242 para exatamente 400 versículos distintos (+158 novos: 65 AT + 93 NT; total 204 AT + 196 NT) preservando 100% os IDs existentes (bib-1..bib-242), cobrindo todos os 66 livros da Bíblia e 20 temas, com zero duplicidades, Contexto da passagem para todos os 400 registros, correção de reflexões frequentemente citadas fora de contexto, exibição na tradução bíblica ativa do usuário, sorteio não repetitivo com aba "Recentes" e enquadramento estritamente reflexivo (sem caráter divinatório).',
    impact: 'Alto',
  },
  {
    version: '0.5.2',
    date: '29/12/2026',
    category: 'Security',
    module: 'Firestore Rules & Integridade Administrativa (Limite 400)',
    description:
      'Elevação do teto de bibliomancySavedIds e bibliomancyAppliedIds de 300 para 400 em firestore.rules, tevokRepository.ts e storage.ts, com validação ESLint (0 erros/avisos), implantação ao vivo no Firebase e nova verificação automatizada na auditoria de integridade administrativa (adminIntegrity.ts) garantindo exatamente 400 versículos únicos e 0 sobreposições.',
    impact: 'Médio',
  },
  {
    version: '0.5.1',
    date: '28/12/2026',
    category: 'Added',
    module: 'Editor Inteligente de Compartilhamento (3 Formatos × 4 Modelos)',
    description:
      'Evolução do compartilhamento para um Editor Inteligente 100% local (zero IA e zero APIs externas) em 3 etapas progressivas (Conteúdo, Formato & Modelo, Compartilhar) otimizado para Android/mobile: 3 formatos reais (Quadrado 1:1 1080×1080, Stories 9:16 1080×1920 e Feed 4:5 1080×1350), 4 modelos oficiais Tevok (Clássico Navy & Gold, Minimalista, Destaque Versículo e Contemplativo), pré-ajustes contextuais, edição não destrutiva com "Restaurar original", tipografia adaptativa anti-cortes e integração em 13 módulos usando apenas campos reais — sem expor diário privado, XP, rank, e-mail ou UID.',
    impact: 'Alto',
  },
  {
    version: '0.5.1',
    date: '28/12/2026',
    category: 'Improved',
    module: 'Compartilhamento (Imagem vs Texto & Descrição Opcional)',
    description:
      'Separação explícita entre compartilhamento como Imagem pronta (PNG) e Texto copiável limpo sem marcações; opção "Incluir descrição junto com a imagem" desmarcada por padrão (enviando somente { files } no Web Share nativo quando desmarcada), fallback honesto copiando a legenda quando o sistema/app não suportar arquivo+texto juntos e aviso claro sobre limites de WhatsApp Status e Instagram Stories.',
    impact: 'Alto',
  },
  {
    version: '0.5.1',
    date: '28/12/2026',
    category: 'Security',
    module: 'Auditoria & Endurecimento das Regras Cloud Firestore',
    description:
      'Revisão completa, endurecimento, validação ESLint (0 erros/avisos) e implantação de firestore.rules: validação estrita de IDs de documento (isValidId), remoção de permissões genéricas em /admin_reports (append-only validado) e /admin_data (restrito a Super Admin com schema), travamento de /public_meta estritamente para app_config, validação de tipos e limites de tamanho em todos os campos de progress/quizzes/library/ministry, verificação de e-mail e redução de leituras redundantes no ranking (/leaderboard_entries) e manutenção do isolamento isOwner(uid) para /private e diário privado.',
    impact: 'Alto',
  },
  {
    version: '0.5.0',
    date: '28/12/2026',
    category: 'Fixed',
    module: 'Formação Cristã & Continuidade entre Módulos',
    description:
      'Preservação automática da etapa e do progresso real (topicStates) em Formação Cristã, navegação de ida e volta multi-salto com retorno exato ao estudo de origem (StudyReturnOrigin + SuspendedActivityDock), destaque "Continue sua formação", bloqueio de conclusão prematura sem completar etapas e validação de XP/conquistas sem duplicação.',
    impact: 'Alto',
  },
  {
    version: '0.5.0',
    date: '28/12/2026',
    category: 'Fixed',
    module: 'Personagens Bíblicos (120 Personagens & Maria, mãe de Jesus)',
    description:
      'Correção definitiva do botão "Concluir estudo" em Maria, mãe de Jesus (ch-maria-mae vs chave legada maria-mae-de-jesus) e padronização de todos os 120 personagens bíblicos (characterProgress.ts) com ID canônico, recompensa uniforme (+8 XP), idempotência estrita, reparo automático de aliases/recompensas órfãs e registro consistente no Histórico de Atividades.',
    impact: 'Alto',
  },
  {
    version: '0.5.0',
    date: '28/12/2026',
    category: 'Improved',
    module: 'Histórico Unificado de Atividades',
    description:
      'Unificação do Histórico de Atividades em todos os módulos do Tevok distinguindo claramente iniciado, em andamento, interrompido, retomado, concluído, colecionável e recompensa; garantia de que abrir outro módulo ou desbloquear um flashcard nunca conclui indevidamente o estudo de origem.',
    impact: 'Alto',
  },
  {
    version: '0.5.0',
    date: '28/12/2026',
    category: 'Improved',
    module: 'Provérbios do Dia (Apresentação & Ergonomia Mobile)',
    description:
      'Refinamento editorial de Provérbios preservando integralmente os 31 capítulos, 93 perspectivas e texto bíblico completo, com hierarquia progressiva (Capítulo → Título → Versículo → Perspectiva única por vez → Painéis), destaque sutil de "Provérbio de Hoje", seletor limpo de capítulos e áreas de toque confortáveis (>= 44px) no Android.',
    impact: 'Médio',
  },
  {
    version: '0.5.0',
    date: '28/12/2026',
    category: 'Added',
    module: 'Compartilhamento Visual Navy & Gold (PNG + Web Share)',
    description:
      'Novo recurso discreto de compartilhamento visual (ShareStudyButton + ShareStudyModal + shareCardCanvas.ts) integrado a 8 módulos (Provérbios, Bibliomancia, Bíblia, Personagens, Colecionáveis, Termos, Formação Cristã e Orações), gerando cartões PNG Navy & Gold em alta resolução (1:1 e 4:5) com emblema oficial Tevok, Web Share nativo e fallback para baixar PNG ou copiar texto — sem nunca expor dados privados.',
    impact: 'Alto',
  },
  {
    version: '0.4.9',
    date: '27/12/2026',
    category: 'Added',
    module: 'Central Administrativa (14 Áreas)',
    description:
      'Expansão da Central Administrativa para um centro de comando visual completo em 14 áreas (Visão Geral, Usuários, Analytics Completo, Módulos, Conquistas & XP, Tarefas & Jornadas, Colecionáveis, Traduções, Conteúdos & Pedagogia, Notificações & Comunicados, Diagnósticos & Integridade, Logs & Auditoria, Configurações & RBAC e Exportações), com busca global Ctrl+K, modo simulação (dry-run), reversão auditada de ações e layout responsivo Desktop + Mobile.',
    impact: 'Alto',
  },
  {
    version: '0.4.9',
    date: '27/12/2026',
    category: 'Added',
    module: 'Exportação Profissional (PDF / XLSX / CSV / JSON)',
    description:
      'Central de Relatórios com 15 relatórios especializados, filtros de período/módulos/nível de detalhamento/campos, pré-visualização antes do download e exportação em 4 formatos reais client-side (PDF Navy & Gold com gráficos, XLSX OOXML multi-abas real com acentuação UTF-8, CSV com BOM e JSON estruturado) mais histórico em /admin_reports.',
    impact: 'Alto',
  },
  {
    version: '0.4.9',
    date: '27/12/2026',
    category: 'Added',
    module: 'RBAC, Intervenções em Usuários & Reparo de Integridade',
    description:
      'Controle de acesso em 6 papéis (Super Admin, Gestor de Usuários, Conteúdo, Analista de Dados, Suporte/Diagnóstico e Operações) gerenciado visualmente sem digitar UIDs; intervenções auditadas e idempotentes em /admin_interventions/{uid} (conceder/revogar conquistas, ajustar XP com teto, suspender/reativar conta); e reparo guiado de integridade com simulação prévia.',
    impact: 'Alto',
  },
  {
    version: '0.4.9',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Analytics (24h/Timeline/Categorias) & Bloqueios Reais',
    description:
      'Ampliação de analyticsAggregation.ts com recorte 24h, série temporal diária, distribuição por categoria e comparativos reais; integração real no app de estados de módulo (ativo/desativado/oculto/manutenção), bloqueio independente de traduções por escopo (bíblicas, termos, módulos) preservando cache local e manutenção global com acesso admin preservado.',
    impact: 'Alto',
  },
  {
    version: '0.4.9',
    date: '27/12/2026',
    category: 'Security',
    module: 'Firestore Rules, LGPD & Logs Persistentes',
    description:
      'Regras Firestore endurecidas, validadas com ESLint e implantadas para /admins/{uid} (RBAC), /admin_interventions/{uid}, /admin_error_logs/{errorId} (logs sanitizados sem tokens/e-mails), /admin_reports/{reportId} e /admin_logs append-only; isolamento estrito LGPD mantendo diário privado (christianFormationDiary) e /private/* inacessíveis à Central Admin.',
    impact: 'Alto',
  },
  {
    version: '0.4.8',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Notificações Internas & Preferências',
    description:
      'Alinhamento completo das notificações aos novos módulos (Formação Cristã, Colecionáveis, Conquistas desbloqueadas hoje/próximas, Tarefas Diárias, Estudos e Novidades), com painel de preferências configurável (ativar/desativar, modos Equilibrada/Essenciais/Sem popups, agrupamento por área ou prioridade, horário silencioso inclusive atravessando meia-noite e filtros por categoria) sem repetição e sem prometer Web Push inexistente.',
    impact: 'Alto',
  },
  {
    version: '0.4.8',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Conquistas (340/400) & Modal Individual',
    description:
      'Ampliação das conquistas de Formação Cristã (+8 → 340 no catálogo, dentro do limite 400 do Firestore), reorganização hierárquica com categorias colapsáveis e novo modal individual exibindo data real de desbloqueio (achievementUnlockDates), critério detalhado, progresso e controle de destaques públicos.',
    impact: 'Alto',
  },
  {
    version: '0.4.8',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Tarefas Diárias, Interesses & Ensino Adaptativo',
    description:
      'Perfis iniciam com rotina calma e limpa de exatamente 3 tarefas diárias (Oração do Dia, Provérbios do Dia e Pergunta do Dia), assistente opcional em 3 passos com foco de interesses (focusInterests), adaptação real de Estudo Essencial e Trilha da História preservando continuidade pedagógica.',
    impact: 'Alto',
  },
  {
    version: '0.4.8',
    date: '27/12/2026',
    category: 'Changed',
    module: 'Formação Cristã (Afinidades) & Dons em 3 Etapas',
    description:
      'Migração de Afinidades de Serviço para nova aba dedicada dentro de Formação Cristã com ressalva doutrinária explícita (preservando giftAssessmentAnswers e ach-dons-*); redesenho progressivo do módulo Dons Espirituais em 3 etapas guiadas (Visão Geral + 5 categorias → Lista → Leitor passo a passo em 6 estágios com Aprofundamento recolhido).',
    impact: 'Alto',
  },
  {
    version: '0.4.8',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Centralização Definitiva de Colecionáveis & Toast',
    description:
      'Remoção da gestão duplicada de flashcards em Glossário e Quizzes, mantendo gatilhos naturais de descoberta, atalho direto para Colecionáveis e toast discreto não bloqueante com ícone, mensagem e abertura direta ao desbloquear um item.',
    impact: 'Médio',
  },
  {
    version: '0.4.7',
    date: '27/12/2026',
    category: 'Added',
    module: 'Formação Cristã (formacao_crista)',
    description:
      'Novo módulo Formação Cristã com 10 jornadas progressivas livremente exploráveis e 6 categorias totalizando 49 temas biblicamente fundamentados em 5 etapas (Fundamento, Entendimento, Prática no dia a dia, Autoavaliação reflexiva não diagnóstica e Metas/Diário), incluindo diário evolutivo estritamente privado (isOwner apenas), metas pessoais, +6 conquistas e XP idempotente.',
    impact: 'Alto',
  },
  {
    version: '0.4.7',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Tarefas Diárias Personalizáveis (14 Módulos)',
    description:
      'Expansão completa das Tarefas Diárias para cobrir 14 módulos (Bíblia, Escola NT/AT, Estudos Rápidos, Quizzes, Formação Cristã, Colecionáveis, Provérbios, Orações, Termos, Laboratório, Dons, Mundo Bíblico e Livros), com ativação/desativação, quantidades configuráveis, registro automático parcial/concluído, histórico de 30 dias, recomendações não invasivas e política estrita module_only (zero XP duplicado).',
    impact: 'Alto',
  },
  {
    version: '0.4.7',
    date: '27/12/2026',
    category: 'Added',
    module: 'Colecionáveis (colecionaveis) & Migração Segura',
    description:
      'Novo módulo Colecionáveis centralizando os 203 flashcards existentes (161 do Glossário col:term:* + 42 dos Quizzes col:quiz:*), com migração automática e idempotente (migrateLegacyFlashcardsToCollectibles) preservando campos legados, descoberta progressiva nas telas de origem sem popup intrusivo, revisão espaçada leve, +6 conquistas (332/400) e categorias futuras preparadas.',
    impact: 'Alto',
  },
  {
    version: '0.4.7',
    date: '27/12/2026',
    category: 'Added',
    module: 'Analytics Administrativo (Analytics de Módulos)',
    description:
      'Nova aba Analytics de Módulos na Central Administrativa com Visão Geral, ranking ordenável por 6 métricas, drill-down por módulo e filtros 7d/30d/90d/tudo com comparativo de período, alimentada por resumo diário compacto (/analytics_user_daily/{dateKey}_{uid}) com deduplicação de eventos, custo mínimo de cota e zero PII ou dados de diário privado.',
    impact: 'Alto',
  },
  {
    version: '0.4.7',
    date: '27/12/2026',
    category: 'Security',
    module: 'Firestore Rules & Privacidade',
    description:
      'Regras Firestore atualizadas, validadas via ESLint e implantadas: christianFormationDiary isolado exclusivamente para isOwner(uid) no bucket library; /analytics_user_daily/{docId} com docId YYYY-MM-DD_{uid}, zero PII, listagem restrita a isAdmin() (limit <= 200) e novos campos limitados no bucket progress.',
    impact: 'Alto',
  },
  {
    version: '0.4.6',
    date: '27/12/2026',
    category: 'Fixed',
    module: 'Estudos Rápidos (XP & Reconciliação)',
    description:
      'Corrigida a concessão de XP e conquistas na conclusão dos Estudos Rápidos e implementada reconciliação automática idempotente (quickStudyReconciliation.ts) respeitando o teto de +500 XP por gravação no Firestore, aplicando apenas recompensas faltantes sem duplicação nem reset de progresso.',
    impact: 'Alto',
  },
  {
    version: '0.4.6',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Estudos Rápidos (5 Etapas) & Metas Diárias',
    description:
      'Todos os 100 Estudos Rápidos (50 AT + 50 NT) reestruturados em 5 etapas guiadas (uma por vez, com retomada e botão Salvar); novas metas diárias personalizáveis com recomendações adaptativas ao vivo na Página Inicial (dailyGoals.ts).',
    impact: 'Alto',
  },
  {
    version: '0.4.6',
    date: '27/12/2026',
    category: 'Added',
    module: 'Conquistas, Laboratório Bíblico & Flashcards Colecionáveis',
    description:
      'Conquistas reorganizadas por categoria com até 3 destaques públicos (Perfil e Ranking) e +10 conquistas especiais de desenvolvimento/comunidade verificadas via /user_recognitions/{uid} (320/400); Laboratório Bíblico ampliado para 102 estudos únicos; flashcards de glossário colecionáveis automaticamente na leitura sem bloqueio aos 161 termos.',
    impact: 'Alto',
  },
  {
    version: '0.4.6',
    date: '27/12/2026',
    category: 'Improved',
    module: 'Atlas Mobile, Mundo Bíblico, Dons (5 Categorias) & Provérbios',
    description:
      'Atlas Bíblico responsivo no mobile (0px overflow) com classificação explícita Confirmada, Tradicional e Hipotética + filtro; Mundo Bíblico expandido com 10 domínios culturais (12 dossiês epistêmicos) integrados a Personagens; Dons reestruturado em 5 categorias distintas (37 fichas × 7 seções) distinguindo Fruto e Mordomia de dons espirituais; Provérbios abrindo no dia atual com seletor discreto e 93 perspectivas únicas (3 por capítulo).',
    impact: 'Alto',
  },
  {
    version: '0.4.6',
    date: '27/12/2026',
    category: 'Security',
    module: 'Firestore Rules & Central Administrativa',
    description:
      'Allowlist dos novos campos de progresso e destaques públicos no ranking, nova coleção /user_recognitions/{uid} com governança administrativa auditada em /admin_logs e métricas 100% dinâmicas na Central Administrativa.',
    impact: 'Alto',
  },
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
    version: '0.6.9',
    date: '30/12/2026',
    summary:
      'Evolução do Sistema de Ornamentos, Dias Ativos (Atividade I–VII) & Tempo de Conta (História I–XII) (+0.0.1, esquema PWA v29): elevação visual completa de Líder I, Mestre III–I, Assinantes futuros (Edição Ouro Editorial e Safira Imperial bloqueados sem cobrança), Alpha Test e Beta Test inspirada no padrão Doador X com simplificação dos graus Comum; criação do motor src/config/prestigeOrnaments.ts com 7 marcos de Dias Ativos reais (3 a 365 dias civis distintos de atividade verificada, filtrando eventos passivos de sistema e preservando a ofensiva separada) e 12 marcos de Tempo de Conta (3 dias a 10 anos exatos a partir de createdLocalDate/joinedAt imutável, nunca birthDate), somando 19 novas molduras (86 no catálogo) e 19 conquistas individuais sem XP (385/400) com ícones vetoriais exclusivos em SVG e Canvas 2D PNG, 0% de alteração sobre fotografias e regras Firestore validadas e implantadas.',
  },
  {
    version: '0.6.8',
    date: '30/12/2026',
    summary:
      'Modal de Molduras com Confirmação Explícita & Sistema Progressivo Doador I–X (+0.0.1, esquema PWA v28): fluxo seguro de troca de molduras em ProfileFramesStudioModal.tsx onde a seleção atua somente como pré-visualização e exibe o botão dedicado APLICAR MUDANÇA ao lado de CONCLUIR apenas quando há alteração pendente, persistindo diretamente no Firestore com tratamento de falhas sem perda da moldura ativa; expansão completa da categoria DOADOR para 10 níveis progressivos acumulados em centavos BRL (Doador I R$ 1 a Doador X R$ 10.000), cada qual com moldura evolutiva própria (67 molduras no total, 0% de tingimento na foto em cards, avatares e Share Cards PNG), conquista individual sem XP (366/400) com ícone próprio e desbloqueio em cascata, deduplicação por referência de transação e reconciliação de estornos/revogações em /donations + /user_recognitions (regras Firestore validadas e implantadas).',
  },
  {
    version: '0.6.7',
    date: '30/12/2026',
    summary:
      'Ajuste Visual — Fotografia de Perfil Limpa & Identificação Progressiva Top 100 (+0.0.1, esquema PWA v27): removido o ícone permanente de câmera sobre a fotografia de perfil (mantendo a edição funcional ao tocar na foto); implementada a identificação progressiva Top 100 (TOP 1 a TOP 100 em 13 níveis visuais distintos com ornamentos próprios e ocultamento automático acima de #100 ou em perfis anônimos) posicionada diretamente abaixo do medalhão da foto em todas as telas (Perfil, Início, Pódio e Lista do Ranking, Modal do Ranking, Estúdio de Molduras, Menu Lateral e Configurações via cache local) e nos cartões compartilháveis PNG (drawCanvasTop100Badge sem duplicação na borda externa).',
  },
  {
    version: '0.6.6',
    date: '30/12/2026',
    summary:
      'Correção Definitiva — Moldura Esculpida de Foto, Compartilhamento em Card Completo & Monograma Integrado TVK (+0.0.1, esquema PWA v26): preservado o ProfileFrameCard aprovado e substituído o aro simples ao redor da foto por PhotoBezelSvg multicamadas (canal rebaixado, filete gravado, brilho especular e fechos por material/raridade sem tocar pixels da foto); corrigida a composição de camadas nos cartões compartilháveis PNG (0% de tinta/aura sobre a foto via drawCanvasPhotoBezel e moldura ornamental completa na borda externa via drawCanvasCardOrnamentalFrame nos formatos 1:1, 9:16 e 4:5); reconstruído o monograma geométrico integrado TVK (contorno único de 17 vértices em tvkBrandGeometry.ts na matriz 1024×1024) com 6 variantes oficiais em SVG + PNG 1024×1024 (public/brand/) e ícones de app dedicados nas cores oficiais #D4AC33, #0A192E, #FFFFFF e #000000.',
  },
  {
    version: '0.6.5',
    date: '30/12/2026',
    summary:
      'Ornamentos Evoluídos em Card Completo, Categoria Exclusiva DOADOR, Persistência Blindada & Nova Logo TVK (+0.0.1, esquema PWA v25): novo componente ProfileFrameCard envolvendo todo o card de perfil (Início, Perfil, Estúdio de Molduras e Modal do Ranking) com avatar harmonizado sem ornamentos duplicados e espaço seguro de 320px a 1440px; distinção visual real entre Platina (platinum_chevron) e Diamante (diamond_crystal) e progressão V→I (Mestre III→I); nova 6ª categoria exclusiva DOADOR (58 molduras no catálogo) com "Santuário do Doador" e conquista ach-dev-donor-supporter desbloqueadas exclusivamente via /donations + /user_recognitions verificados (zero checkout/simulação no app; regras Firestore implantadas); guarda rankingStatusResolved eliminando limpeza prematura de molduras dinâmicas durante carregamento assíncrono; e substituição exclusiva da logo/ícones PWA pelo novo monograma geométrico TVK em Navy & Gold.',
  },
  {
    version: '0.6.4',
    date: '30/12/2026',
    summary:
      'Atualização Global de Interface & Experiência — Ícones Interativos com Toque Longo, Auditoria Total de Modais & Molduras Ornamentais Artísticas (+0.0.1, esquema PWA v24): substituição de textos de ação no card principal do Perfil e controles de cabeçalho por ícones interativos padronizados (InteractiveIconButton + tooltip explicativo em portal via toque longo >= 460ms sem disparo acidental, hover desktop e foco de teclado); correção definitiva de centralização e empilhamento de todos os modais do aplicativo (ModalShell com portal em document.body, bloqueio de viewport seguro, z-index ascendente em modalStack e Escape exclusivo do topo); redesenho artístico multicamadas das 57 molduras ornamentais em SVG e Canvas 2D (biséis metálicos, filigranas, louros, prismas e coroas fora da área do rosto) com aplicação consistente em Perfil, Início, Barra Lateral, Cartões Compartilháveis PNG, Ranking, Configurações, Seletor e Editor de Foto.',
  },
  {
    version: '0.6.3',
    date: '30/12/2026',
    summary:
      'Personalização Visual de Perfis (Molduras Ornamentais), Reconhecimento de Comunidade, Reporte de Bugs, Central de Suporte Assíncrono & Avaliações (+0.0.1, esquema PWA v23): catálogo completo de molduras ornamentais permanentes (38 divisões de rank Ferro V–Mestre I, 7 conquistas raras/épicas/lendárias e 5 reconhecimentos verificados de comunidade Alpha/Beta/Colaborador/Apoiador/Pioneiro via /user_recognitions sem vantagem em XP/ranking), estrutura preparada para futuras molduras de assinante (bloqueadas no cliente sem cobranças) e 5 molduras dinâmicas de Ranking Global (Top 100/50/10/3/#1) com selo proporcional discreto e desativação automática limpa; Reporte de Bugs em Configurações com metadados técnicos seguros; Central de Suporte estritamente assíncrona (sem chatbot) com avaliação 0–5 liberada somente após resposta da equipe e conclusão; Avaliação Geral do Aplicativo discreta e equilibrada (0–5 estrelas, até 3 motivos positivos/críticos, sem recompensas); expansão da Central Administrativa para 23 áreas (novo grupo Qualidade & Suporte com notas internas isoladas e papel RBAC Atendente de Suporte — 7 papéis / 29 permissões); e regras Firestore validadas e implantadas.',
  },
  {
    version: '0.6.2',
    date: '30/12/2026',
    summary:
      'Atualização Estratégica da Central Administrativa — Confiabilidade, Telemetria v2, Auditoria 7 Colunas, Financeiro 7 Categorias & Roadmap P0–P4 (+0.0.1, esquema PWA v22): correção definitiva da inconsistência de funil (8 inícios vs 52 conclusões) via eventos canônicos v2 com pareamento determinístico sem truncar taxa em 100% e preservação sem mutação do legado v1; retenção D1/D7/D30 com guarda estatística de amostra (MIN = 5, nunca mascarando 1 usuário como 100% maduro); nova 20ª área "Confiabilidade de Dados" avaliando 7 dimensões objetivas; auditoria de infraestrutura e segurança em 7 colunas + guia gratuito App Check Web (reCAPTCHA v3) sem antecipar Blaze; painel financeiro de planejamento reformulado em 7 categorias sem zeros falsos e simuladores Conservador/Moderado/Otimista com break-even e capital necessário (zero cobranças/pagamentos); Roadmap P0–P4 com bloqueio duro de conclusão sem validationEvidence (UI, serviço e firestore.rules implantadas); 24 relatórios auditáveis com aba Auditoria_Calculos + Pacote ChatGPT atualizado; e documentação técnica, funcional e administrativa completa.',
  },
  {
    version: '0.6.1',
    date: '30/12/2026',
    summary:
      'Expansão da Central Administrativa — Inteligência, Analytics, Finanças, Simuladores, Roadmap & Pacote ChatGPT (+0.0.1, esquema PWA v21): preservação integral das 14 áreas anteriores, RBAC de 6 papéis e Dry-Run, somando 5 novas áreas (Saúde & Firebase, Central Financeira, Simuladores, Monetização e Roadmap Estratégico em 9 frentes); Analytics Executivo com DAU/WAU/MAU, retenção D1/D7/D30, reativação 14d, períodos 12m/personalizado e classificação explícita REAL/ESTIMADO/SIMULADO/INDISPONÍVEL; 22 relatórios oficiais (PDF/XLSX/CSV/JSON) + exportação sincronizada "Pacote para Análise com ChatGPT (.zip)" com 14 arquivos e download individual; persistência sob demanda em /admin_expenses, /admin_finance_config, /admin_simulations e /admin_roadmap com regras Firestore validadas via ESLint e implantadas; e isolamento LGPD absoluto.',
  },
  {
    version: '0.6.0',
    date: '30/12/2026',
    summary:
      'Correções e Aprimoramentos do Sistema de Ranking (+0.0.1 rollover, esquema PWA v20): Mestre ajustado exclusivamente para 3 divisões (Mestre III: 145k, Mestre II: 170k, Mestre I: 195k+ = rank máximo), mantendo 5 divisões de Ferro a Líder (38 faixas totais); normalização silenciosa de Mestre IV/V; ach-rank-mestre atualizada para Mestre III; painel "Todas as 8 Categorias" corrigido com detalhamento por divisão, XP acumulado/necessário/restante, barras de progresso e eliminação de "/0"; redesenho completo do cartão compartilhável de Ranking em 1:1, 9:16 e 4:5 com hierarquia equilibrada para 1º, 2º e 3º colocados e avatar com monograma/foto privada; e memoização/key por entryId no modal de perfil do ranking garantindo fidelidade do compartilhamento.',
  },
  {
    version: '0.5.9',
    date: '30/12/2026',
    summary:
      'Reformulação Completa do Sistema de Ranks, Balanceamento de XP, Migração Idempotente & Pódio (+0.0.1, esquema PWA v19): nova escada ascendente de 8 categorias × 5 divisões (Ferro V → Mestre I, 40 faixas, 0 a 220.000+ XP) com XP como referência oficial; migração preguiçosa e idempotente (rankMigrationVersion = 2) preservando 100% do XP, histórico, conquistas, datas e destaques sem duplicação; aviso único persistido no Firestore apenas para usuários antigos migrados; atualização das conquistas de rank (ach-rank-bronze..ach-rank-mestre e ach-estudante-dedicado em Ferro IV); novo visual progressivo Navy & Gold do Rank individual separado do Ranking geral; correção da ordem do pódio (1º → 2º → 3º no mobile, 2º | 1º | 3º no desktop); normalização em leitura no ranking preservando a fila IndexedDB sem polling; e atualização/implantação de firestore.rules.',
  },
  {
    version: '0.5.8',
    date: '29/12/2026',
    summary:
      'Correção Definitiva da Persistência da Tradição Cristã & Denominação (+0.0.1, esquema PWA v18): corrigida a omissão de religiousPreference e religiousPromptState em buildStudyBucketPayload (bucket owner-only library) em tevokRepository.ts; padronizada a igualdade semântica e o reconhecimento automático de perfis legados já preenchidos (storage.ts, conflictResolver.ts, EditProfileModal.tsx, App.tsx); travados a notificação notif-profile-religious-tradition-v056 e os banners de Dashboard/Perfil para avaliar somente após carregamento real do perfil; sincronizado firebase-blueprint.json; adicionada a suíte de testes v058ReligiousPersistence.test.ts (9 cenários) e atualizados CHANGELOG e Dossiê Técnico.',
  },
  {
    version: '0.5.7',
    date: '29/12/2026',
    summary:
      'Reformulação do Compartilhamento de Perfil & 4 Conquistas em Destaque (+0.0.1, esquema PWA v17): limite de conquistas em destaque elevado de 3 para 4 em armazenamento, ranking, UI e regras Firestore; novo cartão compartilhável de perfil Navy & Gold em 1:1, 9:16 e 4:5 com nível/rank em destaque, XP acumulado + barra + restante, posição de ranking separada sem inventar posições e grade 2×2 para até 4 conquistas; controles não destrutivos de prévia no ShareStudyModal.',
  },
  {
    version: '0.5.6',
    date: '29/12/2026',
    summary:
      'Preferência Religiosa Opcional, Contextualização Cristã & Fotos Reais de Perfil (+0.0.1, esquema PWA v16): adição de seletor opcional, editável e removível de tradição cristã/denominação em dois níveis (privado por padrão e isolado pela LGPD no bucket library apenas para o titular) sem jamais alterar a doutrina central Batista Pentecostal do Tevok; painel recolhível de contextualização cristã (TraditionContextPanel) em 7 temas de divergência em Teologia e Dons Espirituais; convite não bloqueante, adiável e dispensável para perfis existentes; substituição dos emojis por fotos reais de perfil (foto da conta Google ou upload com recorte quadrado/compressão WebP-JPEG em profile_media/{slot} e padrão neutro Navy & Gold com iniciais); controle independente "Exibir minha foto no ranking" validado em cliente e firestore.rules; e integração opcional da foto real nos cartões de Perfil e Ranking do Editor de Compartilhamento.',
  },
  {
    version: '0.5.5',
    date: '29/12/2026',
    summary:
      'Expansão e Centralização do Sistema de Compartilhamento & Domínio Público Único (+0.0.1, esquema PWA v15): centralização definitiva do domínio oficial (https://tevok.vercel.app) em src/config/publicUrls.ts desacoplada de localhost/preview; ampliação unificada do Editor Inteligente de Compartilhamento (100% local, sem IA nem APIs externas) para 5 arquiteturas visuais oficiais (Bíblico, Conquista individual ou coleção curada de 1–6 desbloqueadas, Cartão de Perfil público sem PII, Ranking Global e Progresso/Jornadas/Marcos) nos 3 formatos (1:1, 9:16, 4:5) e 4 modelos Tevok, com métricas selecionáveis, Copiar Imagem e Copiar Link; integração discreta em Conquistas, Perfil, Ranking, Escolas Bíblicas AT/NT, Formação Cristã, Dons Espirituais, Pregador, Oratória, Idiomas Originais, Resultados de Quiz e Marcos de Recompensa, preservando integralmente os 13 pontos bíblicos anteriores e a privacidade LGPD.',
  },
  {
    version: '0.5.4',
    date: '29/12/2026',
    summary:
      'Reconstrução do Módulo Dons Espirituais (4 Jornadas × 24 Dons em 7 Etapas) & Auditoria Geral de Responsividade (+0.0.1, esquema PWA v14): reconstrução completa da experiência de Dons Espirituais com 4 jornadas bíblicas temáticas (1 Co 12:4–11, Rm 12:3–8, Ef 4:11–16 e Outros Dons), páginas de tema com comparações e exercícios de discernimento, 24 páginas individuais em 7 etapas progressivas (1 etapa por vez), 84 questões contextuais com feedback explicativo e botão "Não sei" separado de erros, distinção clara em 5 dimensões sem diagnóstico automático, Fruto/Mordomia/Cenários preservados separadamente, persistência em giftsProgress (bucket ministry validado em firestore.rules), XP idempotente, Revisão Adaptativa e +6 conquistas (356/400); acompanhada de auditoria e correção geral de responsividade em todo o aplicativo (Desktop, Tablet, Mobile 390px, Android 360px, compacto 320px e Mobile horizontal 800×360), eliminando riscos de overflow horizontal, atualizando modais para dvh dinâmico, aplicando safe-area insets e ajustando grades/campos/botões.',
  },
  {
    version: '0.5.3',
    date: '29/12/2026',
    summary:
      'Auditoria Geral, Central de Revisão Adaptativa, Correção de Colecionáveis, Cursos Progressivos & Dossiê Geral (+0.0.1, esquema PWA v13): reestruturação da página Revisão para revisão adaptativa ancorada exclusivamente em conteúdos já estudados (Recomendados, Pendentes e Revisados) com sessão inline e área separada de Sugestões de aprendizado; correção integral da navegação "Estudar sobre isso" em Colecionáveis (desbloqueados abrem a origem exata com retorno preservado; bloqueados orientam o desbloqueio sem vazar conteúdo); aprofundamento de Idiomas Originais (alfabetos completos de Hebraico, Aramaico e Grego Koiné, metodologia sem falsas etimologias, comparações de tradução e 12 etapas Iniciante/Avançado); novo curso de Pregação Bíblica em 10 etapas com rubrica ao vivo no Construtor de Sermões; novo curso prático de Oratória em 8 etapas com painel de evolução e integração contextual com Pregador; nova Jornada de Dons Espirituais em 6 etapas com quadro comparativo em 5 dimensões sem diagnóstico automático; orientação responsável discreta na Bibliomancia; Pódio Top 3, "Minha posição" e filtro local recolhível no Ranking sem leituras extras no Firestore; Conquistas mais limpas com painéis recolhíveis e +10 novas conquistas (350/400); e expansão do Dossiê Geral Educacional e Técnico.',
  },
  {
    version: '0.5.2',
    date: '29/12/2026',
    summary:
      'Aprofundamento Editorial de Provérbios (93 Perspectivas Distintas) & Expansão da Bibliomancia para Exatamente 400 Versículos (+0.0.1, esquema PWA v12): reescrita aprofundada de todos os 31 capítulos de Provérbios em 3 perspectivas genuinamente complementares (Espiritual e Teológica, Humana e Comportamental e Prática e Aplicação Pessoal) com 0 sobreposições de versículos em todos os 31 capítulos (24 capítulos antes sobrepostos corrigidos), 93 títulos únicos, notas de contexto no capítulo e referências bíblicas complementares clicáveis preservando IDs, XP e salvos; expansão do catálogo único da Bibliomancia de 242 para exatamente 400 versículos distintos (+158: 65 AT + 93 NT; 204 AT + 196 NT) cobrindo todos os 66 livros da Bíblia e 20 temas sem duplicidades, com Contexto da passagem em todos os 400 registros, correção de passagens citadas fora de contexto, exibição fiel na tradução bíblica ativa, sorteio não repetitivo com aba "Recentes", enquadramento estritamente reflexivo (sem adivinhação) e elevação do limite Firestore de bibliomancySavedIds/bibliomancyAppliedIds para 400 validada e implantada.',
  },
  {
    version: '0.5.1',
    date: '28/12/2026',
    summary:
      'Editor Inteligente de Compartilhamento & Auditoria/Endurecimento de Regras Firestore (+0.0.1, esquema PWA v11): novo estúdio nativo 100% local (sem IA nem APIs externas) organizado em 3 etapas progressivas otimizadas para Android/mobile com 3 formatos exatos (1:1 1080×1080, Stories 9:16 1080×1920 e Feed 4:5 1080×1350), 4 modelos oficiais Tevok (Clássico Navy & Gold, Minimalista, Destaque Versículo e Contemplativo) com emblema oficial, tipografia adaptativa anti-cortes, personalização contextual apenas com campos reais do módulo, edição não destrutiva com "Restaurar original", integração em 13 módulos sem expor dados privados, separação Imagem vs Texto limpo e opção "Incluir descrição junto com a imagem" desmarcada por padrão; além de auditoria completa, endurecimento, validação ESLint (0 erros/avisos) e implantação das regras do Cloud Firestore (validação de IDs, schema estrito em /admin_reports, /admin_data e /public_meta/app_config, limites em todos os campos dos 4 buckets de estudo e ranking otimizado com e-mail verificado).',
  },
  {
    version: '0.5.0',
    date: '28/12/2026',
    summary:
      'Continuidade de Estudos, Padronização dos 120 Personagens, Histórico Unificado, Provérbios & Compartilhamento Visual (+0.0.1 rollover 0.4.9 → 0.5.0, esquema PWA v10): preservação automática de etapa e status em Formação Cristã (topicStates), retorno multi-salto ao estudo de origem mesmo após visitar Flashcards/Colecionáveis e outros módulos (StudyReturnOrigin + SuspendedActivityDock), destaque "Continue sua formação" e bloqueio de conclusão prematura sem completar etapas; correção definitiva de Maria, mãe de Jesus (ch-maria-mae) e padronização de todos os 120 Personagens Bíblicos com ID canônico, +8 XP uniforme, idempotência estrita e reconciliação de aliases legados/órfãos; Histórico Unificado de Atividades distinguindo iniciado, em andamento, interrompido, retomado, concluído, colecionável e recompensa; refinamento visual e ergonômico de Provérbios preservando os 31 capítulos e 93 perspectivas; e novo sistema de Compartilhamento Visual Navy & Gold (PNG 1:1 / 4:5 com emblema oficial Tevok + Web Share nativo + Download/Cópia, zero dados privados) integrado a 8 módulos.',
  },
  {
    version: '0.4.9',
    date: '27/12/2026',
    summary:
      'Central Administrativa Completa (+0.0.1): transformação do painel administrativo em centro de comando visual com 14 áreas integradas (Visão Geral, Usuários, Analytics Completo com 24h/gráficos/funil, Módulos com estados Ativo/Desativado/Oculto/Manutenção, Conquistas & XP, Tarefas & Jornadas, Colecionáveis, Traduções por escopo independente preservando cache local, Conteúdos & Pedagogia 66 livros, Notificações & Comunicados com notas honestas sem Web Push falso, Diagnósticos & Reparo de Integridade, Logs & Auditoria com diff e reversão justificada, Configurações & RBAC de 6 papéis sem UID manual, e Central de Exportações com 15 relatórios em 4 formatos reais: PDF, XLSX OOXML multi-abas, CSV e JSON), além de Busca Global Ctrl+K, Modo Simulação (Dry-Run), isolamento estrito LGPD (zero acesso a diários privados ou e-mails) e atualização/implantação das regras Firestore.',
  },
  {
    version: '0.4.8',
    date: '27/12/2026',
    summary:
      'Conclusão e Refinamento Integrado (+0.0.1): alinhamento completo das notificações internas aos novos módulos (Formação Cristã, Colecionáveis, Conquistas, Tarefas Diárias e Novidades) com preferências configuráveis (frequência Equilibrada/Essenciais/Sem popups, agrupamento, horário silencioso inclusive após meia-noite e filtros por categoria) sem repetição; +8 conquistas em Formação Cristã (340/400) com categorias recolhíveis e modal individual exibindo data real de desbloqueio (achievementUnlockDates); Tarefas Diárias simplificadas começando estritamente com 3 itens (Oração do Dia, Provérbios do Dia e Pergunta do Dia) + assistente em 3 passos com interesses que adaptam Estudo Essencial e Trilha da História sem quebrar continuidade; migração de Afinidades de Serviço para Formação Cristã (com distinção doutrinária e 100% dos dados preservados); redesenho progressivo em 3 etapas de Dons Espirituais; centralização definitiva de Colecionáveis removendo UI duplicada de flashcards em Termos e Quizzes + toast não bloqueante de desbloqueio; e atualização/implantação de firestore.rules.',
  },
  {
    version: '0.4.7',
    date: '27/12/2026',
    summary:
      'Expansão e Evolução (+0.0.1): novo módulo Formação Cristã (10 jornadas livremente exploráveis, 6 categorias e 49 temas em 5 etapas com diário evolutivo estritamente privado isOwner-only, metas pessoais e +6 conquistas); expansão das Tarefas Diárias para 14 módulos configuráveis (ativar/desativar, metas ajustáveis, registro automático parcial/concluído, histórico de 30 dias, recomendações não invasivas e política module_only sem XP duplicado); novo módulo Colecionáveis centralizando os 203 flashcards existentes (161 do Glossário col:term:* + 42 dos Quizzes col:quiz:*) via migração automática idempotente preservando campos legados, +6 conquistas (332/400) e categorias futuras preparadas; novo painel Analytics de Módulos na Central Administrativa (/analytics_user_daily/{dateKey}_{uid} compacto sem PII, deduplicação de eventos, ranking ordenável por 6 métricas, drill-down e comparativo 7d/30d/90d/tudo); e regras Firestore atualizadas e implantadas.',
  },
  {
    version: '0.4.6',
    date: '27/12/2026',
    summary:
      'Correções críticas, expansão educacional e evolução dos módulos (+0.0.4): correção da concessão de XP/conquistas nos Estudos Rápidos com reconciliação automática idempotente (respeitando o teto de +500 XP por escrita no Firestore); reestruturação dos 100 Estudos Rápidos (50 AT + 50 NT) em 5 etapas guiadas uma por vez com retomada e salvamento; metas diárias personalizáveis e adaptativas no Dashboard; Conquistas reorganizadas por categoria com até 3 destaques públicos (Perfil e Ranking) e 10 novas conquistas de desenvolvimento/comunidade verificadas via /user_recognitions/{uid} (320/400); Laboratório Bíblico ampliado de 42 para 102 estudos únicos com interface mais limpa; Atlas Bíblico corrigido para mobile (0px overflow) e auditado com classificações explícitas Confirmada, Tradicional e Hipotética; flashcards de glossário colecionáveis na leitura com salvamento e filtros preservando acesso aberto aos 161 termos; Mundo Bíblico expandido em 10 domínios culturais (12 dossiês epistêmicos ligados a Personagens); Dons reestruturado em 5 categorias distintas (37 fichas em 7 seções) distinguindo Fruto e Mordomia de dons espirituais; Provérbios abrindo no dia atual com seletor discreto "Outro dia" e 93 perspectivas únicas (3 por capítulo); regras Firestore atualizadas e implantadas e Central Administrativa com métricas 100% vivas + gestor de reconhecimentos.',
  },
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
