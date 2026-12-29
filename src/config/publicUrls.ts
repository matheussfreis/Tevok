/**
 * Tevok — Centralized Public Domain & URL Configuration
 *
 * SINGLE SOURCE OF TRUTH for every public URL, display host, and shareable link
 * generated across the entire Tevok application.
 *
 * Design principles:
 * - Never scatter hardcoded domain strings across components or renderers.
 * - Updating `PUBLIC_APP_ORIGIN` here automatically updates every share card footer,
 *   copyable message, link button, and future public route across the app.
 * - Strictly decoupled from `window.location.origin` so local development servers
 *   (e.g., localhost:3000) or preview URLs never leak into public shared cards/texts.
 * - Honest routing guarantee: never generates URLs for routes that do not exist yet.
 *   `PUBLIC_PROFILE_ROUTE_ENABLED` stays `false` until a real unauthenticated public
 *   profile view is implemented and backed by Firestore rules.
 */

export const PUBLIC_APP_ORIGIN = 'https://tevok.vercel.app';

export const PUBLIC_APP_DISPLAY_HOST = 'tevok.vercel.app';

/**
 * Explicit capability flag for unauthenticated public profile links.
 * Currently `false` because Tevok profiles require Firebase Auth sign-in;
 * therefore profile sharing generates only the visual identity card + official
 * platform link (`https://tevok.vercel.app`) without simulating a non-existent page.
 */
export const PUBLIC_PROFILE_ROUTE_ENABLED = false;

export const PUBLIC_ROUTES = {
  home: '/',
  // Reserved for future public unauthenticated views — only activated when implemented
  publicProfileTemplate: null as string | null,
} as const;

export type PublicLinkContext =
  | 'home'
  | 'profile'
  | 'achievement'
  | 'ranking'
  | 'progress'
  | 'biblical';

/**
 * Builds an absolute public URL from the single centralized domain origin.
 * Normalizes leading/trailing slashes and strips any accidental duplicate origin.
 */
export function buildPublicUrl(path: string = '/'): string {
  const base = PUBLIC_APP_ORIGIN.replace(/\/+$/, '');
  const trimmed = path.trim();
  if (!trimmed || trimmed === '/') {
    return base;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${base}${normalizedPath}`;
}

/**
 * Returns the clean display host (without protocol or trailing slash) for visual cards.
 */
export function getPublicShareHostLabel(): string {
  return PUBLIC_APP_DISPLAY_HOST;
}

/**
 * Resolves the real, verified public URL for a given share context.
 * Guarantees we never fabricate broken URLs for unimplemented public routes.
 */
export function getPublicShareUrl(
  context: PublicLinkContext = 'home',
  _params?: { profileSlug?: string; achievementId?: string },
): string {
  if (context === 'profile' && PUBLIC_PROFILE_ROUTE_ENABLED && PUBLIC_ROUTES.publicProfileTemplate) {
    return buildPublicUrl(PUBLIC_ROUTES.publicProfileTemplate);
  }
  return buildPublicUrl(PUBLIC_ROUTES.home);
}
