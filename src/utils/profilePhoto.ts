/**
 * Tevok — Profile Photo Domain, Security Validation & Client-Side Crop/Compression (v0.5.6)
 *
 * Replaces legacy emoji avatar icons with real profile photos:
 * - Reuse existing Google Account photo (validated https:// URL, zero duplication)
 * - Upload from device with interactive square crop/zoom/pan framing & WebP/JPEG compression
 * - Clean neutral default silhouette/initials when no photo is configured
 * - Independent `showPhotoInRanking` privacy toggle strictly enforced for leaderboard entries
 * - Zero temporary `blob:` URLs persisted; strict scheme allowlist prevents XSS/SVG injection
 */

export type ProfilePhotoSource = 'none' | 'google' | 'upload';

/**
 * Compact photo metadata stored directly on `/users/{uid}/profiles/{slot}` (< 300 bytes).
 * Heavy custom cropped image bytes are isolated in cold doc `/users/{uid}/profile_media/{slot}`
 * so frequent XP/study writes remain fast and tiny.
 */
export interface ProfilePhotoMeta {
  source: ProfilePhotoSource;
  /** Validated https:// photo URL from Google Auth when `source === 'google'`. */
  googlePhotoUrl?: string;
  /** Independent toggle controlling whether the user's photo appears in public rankings. */
  showPhotoInRanking: boolean;
  updatedAtIso?: string;
}

/** Cold document stored in `/users/{uid}/profile_media/{slot}` when `source === 'upload'`. */
export interface ProfilePhotoMediaDoc {
  profilePhotoDataUrl: string;
  rankingThumbDataUrl: string;
  updatedAtIso: string;
}

export interface ProfilePhotoDraft {
  source: ProfilePhotoSource;
  googlePhotoUrl?: string;
  customPhotoDataUrl?: string | null;
  rankingThumbDataUrl?: string | null;
  showPhotoInRanking: boolean;
}

export interface ResolvedProfilePhoto {
  url: string | null;
  source: ProfilePhotoSource;
  isNeutralDefault: boolean;
  initials: string;
}

export const MAX_PROFILE_PHOTO_DATA_URL_LEN = 64_000;
export const MAX_RANKING_THUMB_DATA_URL_LEN = 15_500;
export const MAX_GOOGLE_PHOTO_URL_LEN = 500;
export const MAX_RAW_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB before client-side crop/compression

const SAFE_RASTER_DATA_URL_RE = /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/;

export function isSafeHttpsPhotoUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (trimmed.length < 12 || trimmed.length > MAX_GOOGLE_PHOTO_URL_LEN) return false;
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function isSafeProfilePhotoDataUrl(
  raw: unknown,
  maxLen: number = MAX_PROFILE_PHOTO_DATA_URL_LEN,
): raw is string {
  if (typeof raw !== 'string') return false;
  if (raw.length < 40 || raw.length > maxLen) return false;
  return SAFE_RASTER_DATA_URL_RE.test(raw);
}

/**
 * Validates any rendered photo URL (either Google HTTPS or compressed raster Data URL).
 * Strictly blocks `blob:`, `javascript:`, `http://`, and `data:image/svg+xml`.
 */
export function isSafeProfilePhotoUrl(
  raw: unknown,
  maxDataUrlLen: number = MAX_PROFILE_PHOTO_DATA_URL_LEN,
): raw is string {
  return isSafeHttpsPhotoUrl(raw) || isSafeProfilePhotoDataUrl(raw, maxDataUrlLen);
}

export function getProfileInitials(displayName?: string | null): string {
  const clean = (displayName ?? '').trim();
  if (!clean) return 'TV';
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return `${words[0][0] ?? ''}${words[words.length - 1][0] ?? ''}`.toUpperCase() || 'TV';
}

export function createDefaultProfilePhotoMeta(
  overrides?: Partial<ProfilePhotoMeta>,
): ProfilePhotoMeta {
  const source: ProfilePhotoSource =
    overrides?.source === 'google' || overrides?.source === 'upload' ? overrides.source : 'none';
  const googlePhotoUrl =
    source === 'google' && isSafeHttpsPhotoUrl(overrides?.googlePhotoUrl)
      ? overrides!.googlePhotoUrl!.trim()
      : undefined;
  return {
    source: source === 'google' && !googlePhotoUrl ? 'none' : source,
    ...(googlePhotoUrl ? { googlePhotoUrl } : {}),
    showPhotoInRanking: Boolean(overrides?.showPhotoInRanking),
    ...(typeof overrides?.updatedAtIso === 'string' && overrides.updatedAtIso.length <= 40
      ? { updatedAtIso: overrides.updatedAtIso }
      : {}),
  };
}

export function normalizeProfilePhotoMeta(raw: unknown): ProfilePhotoMeta {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createDefaultProfilePhotoMeta();
  }
  const obj = raw as Record<string, unknown>;
  return createDefaultProfilePhotoMeta({
    source:
      obj.source === 'google' || obj.source === 'upload' || obj.source === 'none'
        ? obj.source
        : 'none',
    googlePhotoUrl: typeof obj.googlePhotoUrl === 'string' ? obj.googlePhotoUrl : undefined,
    showPhotoInRanking: obj.showPhotoInRanking === true,
    updatedAtIso: typeof obj.updatedAtIso === 'string' ? obj.updatedAtIso : undefined,
  });
}

/**
 * Resolves the effective profile photo for the profile owner (Profile page, Selector, Settings, Share Studio).
 * Falls back cleanly to a neutral default representation when no photo is configured.
 */
export function resolveEffectiveProfilePhoto(params: {
  photoMeta?: ProfilePhotoMeta | null;
  customPhotoDataUrl?: string | null;
  accountGooglePhotoUrl?: string | null;
  displayName?: string | null;
}): ResolvedProfilePhoto {
  const initials = getProfileInitials(params.displayName);
  const meta = normalizeProfilePhotoMeta(params.photoMeta);

  if (meta.source === 'upload' && isSafeProfilePhotoDataUrl(params.customPhotoDataUrl)) {
    return {
      url: params.customPhotoDataUrl,
      source: 'upload',
      isNeutralDefault: false,
      initials,
    };
  }

  if (meta.source === 'google') {
    const candidate = meta.googlePhotoUrl ?? params.accountGooglePhotoUrl;
    if (isSafeHttpsPhotoUrl(candidate)) {
      return {
        url: candidate.trim(),
        source: 'google',
        isNeutralDefault: false,
        initials,
      };
    }
  }

  return {
    url: null,
    source: 'none',
    isNeutralDefault: true,
    initials,
  };
}

/**
 * Resolves the photo URL permitted to be published in the public Leaderboard.
 * Strictly enforces:
 * - Anonymous ranking mode ALWAYS returns `null`.
 * - `showPhotoInRanking === false` ALWAYS returns `null` (private photo stays untouched!).
 * - Uploaded photos publish only the compact `<= 15.5 KB` square thumbnail.
 * - Google photos publish only the validated `https://` URL.
 */
export function resolveRankingPhotoUrl(params: {
  photoMeta?: ProfilePhotoMeta | null;
  rankingThumbDataUrl?: string | null;
  accountGooglePhotoUrl?: string | null;
  isAnonymous?: boolean;
}): string | null {
  if (params.isAnonymous) return null;
  const meta = normalizeProfilePhotoMeta(params.photoMeta);
  if (!meta.showPhotoInRanking) return null;

  if (meta.source === 'upload') {
    return isSafeProfilePhotoDataUrl(params.rankingThumbDataUrl, MAX_RANKING_THUMB_DATA_URL_LEN)
      ? params.rankingThumbDataUrl
      : null;
  }

  if (meta.source === 'google') {
    const candidate = meta.googlePhotoUrl ?? params.accountGooglePhotoUrl;
    return isSafeHttpsPhotoUrl(candidate) ? candidate.trim() : null;
  }

  return null;
}

export interface ProfilePhotoFileValidation {
  ok: boolean;
  error?: string;
}

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export function validateProfilePhotoFile(file: {
  type: string;
  size: number;
  name?: string;
}): ProfilePhotoFileValidation {
  const mime = (file.type || '').toLowerCase().trim();
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(mime)) {
    return {
      ok: false,
      error: 'Escolha uma imagem nos formatos JPG, PNG ou WebP.',
    };
  }
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return {
      ok: false,
      error: 'Arquivo de imagem vazio ou inválido.',
    };
  }
  if (file.size > MAX_RAW_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'A imagem selecionada excede 8 MB. Escolha uma foto menor.',
    };
  }
  return { ok: true };
}

export interface PhotoCropFrame {
  /** 1.0 (fit square) .. 3.0 (zoomed in) */
  zoom: number;
  /** Normalized pan offset -1 .. +1 along X */
  offsetX: number;
  /** Normalized pan offset -1 .. +1 along Y */
  offsetY: number;
}

export function clampCropFrame(frame: PhotoCropFrame): PhotoCropFrame {
  return {
    zoom: Math.max(1, Math.min(3, Number.isFinite(frame.zoom) ? frame.zoom : 1)),
    offsetX: Math.max(-1, Math.min(1, Number.isFinite(frame.offsetX) ? frame.offsetX : 0)),
    offsetY: Math.max(-1, Math.min(1, Number.isFinite(frame.offsetY) ? frame.offsetY : 0)),
  };
}

/**
 * Pure geometry helper computing the source draw rectangle for square cropping.
 * Unit-testable without DOM/Canvas.
 */
export function computeSquareCropDrawRect(
  naturalWidth: number,
  naturalHeight: number,
  targetSize: number,
  frame: PhotoCropFrame,
): { dx: number; dy: number; dw: number; dh: number } {
  const safeW = Math.max(1, naturalWidth);
  const safeH = Math.max(1, naturalHeight);
  const clamped = clampCropFrame(frame);
  const baseScale = Math.max(targetSize / safeW, targetSize / safeH);
  const scale = baseScale * clamped.zoom;
  const dw = safeW * scale;
  const dh = safeH * scale;
  const maxShiftX = Math.max(0, (dw - targetSize) / 2);
  const maxShiftY = Math.max(0, (dh - targetSize) / 2);
  const dx = (targetSize - dw) / 2 + clamped.offsetX * maxShiftX;
  const dy = (targetSize - dh) / 2 + clamped.offsetY * maxShiftY;
  return { dx, dy, dw, dh };
}

function encodeCanvasBounded(
  canvas: HTMLCanvasElement,
  maxChars: number,
): string {
  const formats: Array<'image/webp' | 'image/jpeg'> = ['image/webp', 'image/jpeg'];
  const qualities = [0.84, 0.74, 0.64, 0.54, 0.44, 0.34];

  for (const mime of formats) {
    for (const q of qualities) {
      const encoded = canvas.toDataURL(mime, q);
      if (isSafeProfilePhotoDataUrl(encoded, maxChars)) {
        return encoded;
      }
    }
  }
  // Last-resort jpeg fallback
  const fallback = canvas.toDataURL('image/jpeg', 0.28);
  if (!isSafeProfilePhotoDataUrl(fallback, maxChars)) {
    throw new Error('Não foi possível comprimir a foto dentro do limite seguro de armazenamento.');
  }
  return fallback;
}

/**
 * Renders a loaded browser image with user zoom/pan framing into two permanent compressed Data URLs:
 * - `profilePhotoDataUrl` (256×256, <= 64 KB) for Profile, Selector, Settings & Share Cards
 * - `rankingThumbDataUrl` (96×96, <= 15.5 KB) for Leaderboard when `showPhotoInRanking` is enabled
 */
export function renderCroppedProfilePhotoDataUrls(
  img: HTMLImageElement,
  frame: PhotoCropFrame,
): { profilePhotoDataUrl: string; rankingThumbDataUrl: string } {
  if (typeof document === 'undefined') {
    throw new Error('Editor de foto indisponível fora do navegador.');
  }
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (!natW || !natH) {
    throw new Error('Imagem inválida para recorte.');
  }

  const renderAt = (size: number, maxChars: number): string => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D indisponível neste dispositivo.');
    }
    ctx.fillStyle = '#0C1829';
    ctx.fillRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const { dx, dy, dw, dh } = computeSquareCropDrawRect(natW, natH, size, frame);
    ctx.drawImage(img, dx, dy, dw, dh);
    return encodeCanvasBounded(canvas, maxChars);
  };

  return {
    profilePhotoDataUrl: renderAt(256, MAX_PROFILE_PHOTO_DATA_URL_LEN),
    rankingThumbDataUrl: renderAt(96, MAX_RANKING_THUMB_DATA_URL_LEN),
  };
}

/**
 * Reads a user-selected File into an HTMLImageElement via FileReader (no persistent blob URLs).
 */
export function loadImageFileForCrop(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const validation = validateProfilePhotoFile(file);
    if (!validation.ok) {
      reject(new Error(validation.error));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo selecionado.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl.startsWith('data:image/')) {
        reject(new Error('Arquivo selecionado não é uma imagem válida.'));
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Não foi possível decodificar a imagem selecionada.'));
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
