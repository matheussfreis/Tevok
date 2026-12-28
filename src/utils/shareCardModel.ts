/**
 * Tevok — Contextual Visual Sharing Model & Privacy Sanitizer
 *
 * Builds clean, balanced, module-adapted sharing payloads for Navy & Gold visual cards
 * and plain-text sharing fallbacks.
 *
 * Privacy guarantee:
 * - NEVER includes private diary notes, user XP, rank, completion stats, email, or UID.
 * - Strictly quotes or adapts the curated biblical/educational content currently on screen.
 */

export type ShareCardOrigin =
  | 'proverbios'
  | 'bibliomancia'
  | 'biblia'
  | 'personagens'
  | 'flashcards'
  | 'termos'
  | 'formacao_crista'
  | 'oracao'
  | 'estudos'
  | 'teologia'
  | 'atlas'
  | 'idiomas'
  | 'laboratorio';

export interface ShareCardInput {
  origin: ShareCardOrigin;
  /** Displayed module label on the card header (e.g. "Provérbios do Dia") */
  moduleLabel?: string;
  /** Optional subtitle / theme / lens (e.g. "Sabedoria Prática") */
  kicker?: string;
  /** Primary title or heading when appropriate (e.g. character name, term, formation topic) */
  title?: string;
  /** Biblical verse, passage excerpt, or primary quote */
  quote?: string;
  /** Exact biblical reference (e.g. "Provérbios 3:5–6", "Lucas 1:26–55") */
  reference?: string;
  /** Short contextual reflection, explanation, or practical application */
  reflection?: string;
  /** Optional secondary label for the reflection section (e.g. "Aplicação prática", "Reflexão") */
  reflectionLabel?: string;
}

export interface NormalizedShareCardPayload {
  origin: ShareCardOrigin;
  moduleLabel: string;
  kicker: string;
  title: string;
  quote: string;
  reference: string;
  reflection: string;
  reflectionLabel: string;
  /** Suggested visual format adapted to content length */
  aspect: 'square' | 'portrait';
  /** Clean, human-readable text ready for native share / clipboard fallback */
  shareText: string;
  /** Safe filename for PNG download */
  fileName: string;
}

export const SHARE_MODULE_LABELS: Record<ShareCardOrigin, string> = {
  proverbios: 'Provérbios do Dia',
  bibliomancia: 'Bibliomancia',
  biblia: 'Bíblia Sagrada',
  personagens: 'Personagens Bíblicos',
  flashcards: 'Flashcards & Colecionáveis',
  termos: 'Termos Bíblicos',
  formacao_crista: 'Formação Cristã',
  oracao: 'Vida de Oração',
  estudos: 'Escola Bíblica',
  teologia: 'Perspectivas Teológicas',
  atlas: 'Atlas Bíblico',
  idiomas: 'Idiomas Originais',
  laboratorio: 'Laboratório Bíblico',
};

const DEFAULT_REFLECTION_LABEL: Record<ShareCardOrigin, string> = {
  proverbios: 'Reflexão de sabedoria',
  bibliomancia: 'Reflexão pastoral',
  biblia: 'Para meditar',
  personagens: 'Lição de sua história',
  flashcards: 'Explicação',
  termos: 'Compreensão bíblica',
  formacao_crista: 'Aplicação prática',
  oracao: 'Direção espiritual',
  estudos: 'Síntese do estudo',
  teologia: 'Perspectiva bíblica',
  atlas: 'Contexto histórico',
  idiomas: 'Sentido no original',
  laboratorio: 'Observação bíblica',
};

function cleanText(raw: string | undefined, maxLen: number): string {
  if (!raw) return '';
  const collapsed = raw
    .replace(/\r?\n+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[“"'\s]+|[”"'\s]+$/g, '')
    .trim();
  if (collapsed.length <= maxLen) return collapsed;
  const sliced = collapsed.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > maxLen * 0.65 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,;:\-–—]+$/, '').trim()}…`;
}

function slugifyFilePart(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
}

/**
 * Normalizes, clamps, and formats any study item into an elegant, legible share card payload.
 */
export function buildShareCardPayload(input: ShareCardInput): NormalizedShareCardPayload {
  const moduleLabel = cleanText(input.moduleLabel || SHARE_MODULE_LABELS[input.origin], 44) || 'Tevok';
  const kicker = cleanText(input.kicker, 56);
  const title = cleanText(input.title, 76);
  const quote = cleanText(input.quote, 260);
  const reference = cleanText(input.reference, 72);
  const reflection = cleanText(input.reflection, 260);
  const reflectionLabel =
    cleanText(input.reflectionLabel || DEFAULT_REFLECTION_LABEL[input.origin], 36) || 'Reflexão';

  const totalChars = title.length + quote.length + reflection.length;
  const aspect: 'square' | 'portrait' = totalChars > 260 ? 'portrait' : 'square';

  const textParts: string[] = [];
  textParts.push(`${moduleLabel}${kicker ? ` · ${kicker}` : ''}`);
  if (title) textParts.push(title);
  if (quote) textParts.push(`“${quote}”`);
  if (reference) textParts.push(`— ${reference}`);
  if (reflection) textParts.push(`${reflectionLabel}: ${reflection}`);
  textParts.push('Tevok · Formação Bíblica');

  const slug = slugifyFilePart(reference || title || moduleLabel) || 'estudo';

  return {
    origin: input.origin,
    moduleLabel,
    kicker,
    title,
    quote,
    reference,
    reflection,
    reflectionLabel,
    aspect,
    shareText: textParts.join('\n\n'),
    fileName: `tevok-${input.origin}-${slug}.png`,
  };
}
