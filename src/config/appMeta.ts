import {
  APP_RELEASE_DATE,
  APP_VERSION,
  PREVIOUS_APP_VERSION,
  PWA_CACHE_SCHEMA_VERSION,
} from './versioning';

export const APP_NAME = 'Tevok';
export const APP_SHORT_NAME = 'Tevok';
export const APP_STAGE = 'Alpha';
export const APP_TAGLINE = 'Ensino Teológico, Estudo Bíblico, Oração e Comunhão';
export const APP_INSTITUTIONAL_DESCRIPTION =
  'Tevok é o seu espaço de ensino teológico, estudo bíblico, oração e comunhão. Um nome nascido da união entre teologia, voz e foco — feito para quem busca aprofundar a fé com clareza, profundidade e conexão real todos os dias.';
export const APP_BRAND_PILLARS = [
  {
    syllable: 'Te',
    title: 'Teologia',
    meaning: 'Estudo de Deus e profundidade fiel nas Escrituras.',
  },
  {
    syllable: 'Vo',
    title: 'Voz e Vida',
    meaning: 'A Palavra comunicada, compartilhada e vivida na prática.',
  },
  {
    syllable: 'K',
    title: 'Foco e Rocha',
    meaning: 'Firmeza, clareza e estabilidade na caminhada cristã.',
  },
] as const;

export const APP_VERSION_LABEL = APP_VERSION;
export const APP_SEMVER = APP_VERSION;
export const APP_DEV_START_YEAR = 2026;
export const APP_COPYRIGHT = '© 2026 Tevok · Em desenvolvimento desde 2026';
export const APP_COPYRIGHT_FULL =
  '© 2026 Tevok. Todos os direitos reservados · Em desenvolvimento desde 2026.';

export {
  APP_VERSION,
  APP_RELEASE_DATE,
  PREVIOUS_APP_VERSION,
  PWA_CACHE_SCHEMA_VERSION,
};
