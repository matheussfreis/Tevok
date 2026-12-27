import type {
  NotificationPreferences,
  SmartNotificationGroupCategory,
} from '../types/teolearn';

export interface NotificationCategoryMeta {
  id: SmartNotificationGroupCategory;
  label: string;
  description: string;
}

export const NOTIFICATION_CATEGORY_META: readonly NotificationCategoryMeta[] = [
  {
    id: 'tarefas_diarias',
    label: 'Tarefas Diárias',
    description: 'Lembretes gentis da sua rotina diária e próximos passos pendentes.',
  },
  {
    id: 'formacao',
    label: 'Formação Cristã',
    description: 'Jornadas em andamento, novos tópicos e exercícios práticos pendentes.',
  },
  {
    id: 'conquistas',
    label: 'Conquistas',
    description: 'Medalhas recém-desbloqueadas e metas próximas de conclusão.',
  },
  {
    id: 'colecionaveis',
    label: 'Colecionáveis',
    description: 'Novos flashcards descobertos na leitura e sugestões leves de revisão.',
  },
  {
    id: 'estudos',
    label: 'Estudos recomendados',
    description: 'Próximo Estudo Essencial e trilhas alinhadas aos seus interesses.',
  },
  {
    id: 'revisao',
    label: 'Revisão e fixação',
    description: 'Pontos de dúvida e revisões espaçadas aguardando retomada.',
  },
  {
    id: 'novidades',
    label: 'Novidades do aplicativo',
    description: 'Apresentação discreta de novos recursos disponíveis no Tevok.',
  },
] as const;

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  enabled: true,
  frequency: 'equilibrada',
  groupMode: 'grouped',
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  categories: {
    formacao: true,
    tarefas_diarias: true,
    conquistas: true,
    colecionaveis: true,
    estudos: true,
    revisao: true,
    novidades: true,
  },
};

function sanitizeTimeStr(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(trimmed) ? trimmed : fallback;
}

export function sanitizeNotificationPreferences(
  input?: Partial<NotificationPreferences> | null,
): NotificationPreferences {
  if (!input || typeof input !== 'object') {
    return {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      categories: { ...DEFAULT_NOTIFICATION_PREFERENCES.categories },
    };
  }

  const rawCats: Partial<Record<SmartNotificationGroupCategory, boolean>> =
    input.categories && typeof input.categories === 'object' ? input.categories : {};
  const categories = { ...DEFAULT_NOTIFICATION_PREFERENCES.categories };
  for (const meta of NOTIFICATION_CATEGORY_META) {
    const val = rawCats[meta.id];
    if (typeof val === 'boolean') {
      categories[meta.id] = val;
    }
  }

  return {
    enabled: typeof input.enabled === 'boolean' ? input.enabled : DEFAULT_NOTIFICATION_PREFERENCES.enabled,
    frequency:
      input.frequency === 'equilibrada' ||
      input.frequency === 'essencial' ||
      input.frequency === 'silenciosa'
        ? input.frequency
        : DEFAULT_NOTIFICATION_PREFERENCES.frequency,
    groupMode:
      input.groupMode === 'grouped' || input.groupMode === 'chronological'
        ? input.groupMode
        : DEFAULT_NOTIFICATION_PREFERENCES.groupMode,
    quietHoursEnabled:
      typeof input.quietHoursEnabled === 'boolean'
        ? input.quietHoursEnabled
        : DEFAULT_NOTIFICATION_PREFERENCES.quietHoursEnabled,
    quietHoursStart: sanitizeTimeStr(input.quietHoursStart, DEFAULT_NOTIFICATION_PREFERENCES.quietHoursStart),
    quietHoursEnd: sanitizeTimeStr(input.quietHoursEnd, DEFAULT_NOTIFICATION_PREFERENCES.quietHoursEnd),
    categories,
  };
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

/**
 * Checks if `now` falls inside the configured quiet-hours window `[start, end)`.
 * Properly handles windows that wrap across midnight (e.g. 22:00 → 07:00).
 */
export function isWithinQuietHours(
  prefs: NotificationPreferences | undefined,
  now: Date = new Date(),
): boolean {
  const safe = sanitizeNotificationPreferences(prefs);
  if (!safe.enabled) return true;
  if (!safe.quietHoursEnabled) return false;

  const start = parseMinutes(safe.quietHoursStart);
  const end = parseMinutes(safe.quietHoursEnd);
  if (start === end) return false;

  const current = now.getHours() * 60 + now.getMinutes();
  if (start < end) {
    return current >= start && current < end;
  }
  // Crosses midnight (e.g. 22:00 to 07:00)
  return current >= start || current < end;
}
