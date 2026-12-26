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

/**
 * Fonte central oficial de versionamento do Tevok.
 * Padrão obrigatório: MAJOR.MINOR.PATCH, onde cada posição assume valores de 0 a 9.
 * Incremento único por ciclo de atualização concluído.
 */
export const PREVIOUS_APP_VERSION = '0.1.6';
export const APP_VERSION = '0.1.7';
export const APP_RELEASE_DATE = '26/12/2026';

/**
 * Versão interna de esquema de cache do PWA (Workbox/Cache Storage).
 * Mantida separada de APP_VERSION para nunca confundir a versão oficial do aplicativo
 * com a versão interna do armazenamento de cache.
 */
export const PWA_CACHE_SCHEMA_VERSION = 'v5';

/**
 * Histórico resumido das versões oficiais concluídas (mais recente primeiro).
 */
export const OFFICIAL_RELEASE_HISTORY: readonly VersionReleaseMeta[] = [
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
