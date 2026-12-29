import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Bell,
  BellOff,
  BookMarked,
  CheckCheck,
  Clock,
  Compass,
  GraduationCap,
  Heart,
  HelpCircle,
  Layers,
  MapPin,
  Mic,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import {
  isWithinQuietHours,
  NOTIFICATION_CATEGORY_META,
  sanitizeNotificationPreferences,
} from '../engine/notificationPrefs';
import {
  SmartNotification,
  SmartNotificationCategory,
} from '../engine/notificationsEngine';
import type {
  NotificationFrequencyMode,
  NotificationGroupMode,
  NotificationPreferences,
  SmartNotificationGroupCategory,
} from '../types/teolearn';

interface NotificationsCenterProps {
  notifications: SmartNotification[];
  notificationSettings?: NotificationPreferences;
  onUpdateNotificationSettings?: (next: NotificationPreferences) => void;
  onOpenNotification: (n: SmartNotification) => void;
  onMarkAllRead: () => void;
}

const CATEGORY_ICON: Record<SmartNotificationCategory, React.FC<{ className?: string }>> = {
  evolution: Sparkles,
  next_lesson: GraduationCap,
  incomplete: Compass,
  review: Target,
  daily: HelpCircle,
  prayer: Heart,
  achievement: Trophy,
  perspectives: Compass,
  books: BookMarked,
  atlas: MapPin,
  ministry: Mic,
  formation: Heart,
  collectible: Layers,
  release: Sparkles,
};

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  notifications,
  notificationSettings,
  onUpdateNotificationSettings,
  onOpenNotification,
  onMarkAllRead,
}) => {
  const [open, setOpen] = useState(false);
  const [panelView, setPanelView] = useState<'list' | 'prefs'>('list');

  const prefs = useMemo(
    () => sanitizeNotificationPreferences(notificationSettings),
    [notificationSettings],
  );
  const quietNow = useMemo(() => isWithinQuietHours(prefs), [prefs]);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const groupedSections = useMemo(() => {
    if (prefs.groupMode !== 'grouped') return null;
    const map = new Map<SmartNotificationGroupCategory, { label: string; items: SmartNotification[] }>();
    for (const item of notifications) {
      const entry = map.get(item.groupCategory);
      if (entry) {
        entry.items.push(item);
      } else {
        map.set(item.groupCategory, { label: item.groupLabel, items: [item] });
      }
    }
    return Array.from(map.entries()).map(([id, data]) => ({ id, ...data }));
  }, [notifications, prefs.groupMode]);

  const patchPrefs = (partial: Partial<NotificationPreferences>) => {
    if (!onUpdateNotificationSettings) return;
    onUpdateNotificationSettings(
      sanitizeNotificationPreferences({
        ...prefs,
        ...partial,
      }),
    );
  };

  const toggleCategory = (catId: SmartNotificationGroupCategory) => {
    patchPrefs({
      categories: {
        ...prefs.categories,
        [catId]: !prefs.categories[catId],
      },
    });
  };

  const renderItem = (n: SmartNotification) => {
    const Icon = CATEGORY_ICON[n.category] ?? Sparkles;
    return (
      <button
        key={n.id}
        type="button"
        data-testid={`notification-item-${n.groupCategory}`}
        onClick={() => {
          onOpenNotification(n);
          setOpen(false);
        }}
        className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04] cursor-pointer ${
          !n.read ? 'bg-gold-50/40 dark:bg-gold-500/[0.06]' : ''
        }`}
      >
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
            !n.read
              ? 'bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300'
              : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400'
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-navy-950 dark:text-white leading-snug break-words">
              {n.title}
            </span>
            {!n.read && (
              <span className="w-2 h-2 rounded-full bg-gold-500 shrink-0" />
            )}
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {n.message}
          </p>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-700 dark:text-gold-300">
            {n.actionLabel}
            <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </button>
    );
  };

  return (
    <>
      <button
        type="button"
        data-testid="notifications-bell-button"
        onClick={() => {
          setPanelView('list');
          setOpen((v) => !v);
        }}
        aria-label={`Notificações (${unreadCount} não lidas)`}
        className="relative w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
      >
        {prefs.enabled ? (
          <Bell className="w-[18px] h-[18px]" />
        ) : (
          <BellOff className="w-[18px] h-[18px] opacity-60" />
        )}
        {prefs.enabled && unreadCount > 0 && (
          <span className="absolute top-0 right-0 min-w-[15px] h-[15px] px-1 rounded-full bg-gold-500 text-navy-950 text-[9px] font-bold flex items-center justify-center leading-none tabular-nums shadow-sm ring-2 ring-white dark:ring-[#0C1829]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-50 bg-navy-950/45 sm:bg-navy-950/20 backdrop-blur-[1px] animate-teolearn-backdrop"
              onClick={() => setOpen(false)}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Central de notificações"
              data-testid="notifications-dialog"
              className="fixed z-50 inset-x-2.5 bottom-2.5 sm:inset-x-auto sm:bottom-auto sm:top-16 sm:right-6 sm:w-[410px] max-h-[84dvh] flex flex-col rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-teolearn-dropdown pb-safe"
            >
              <header className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-navy-950 dark:text-white flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-gold-500 shrink-0" />
                    <span>{panelView === 'prefs' ? 'Preferências de avisos' : 'Notificações'}</span>
                    {panelView === 'list' && prefs.enabled && unreadCount > 0 && (
                      <span className="text-[11px] font-mono text-gold-700 dark:text-gold-300 tabular-nums">
                        ({unreadCount})
                      </span>
                    )}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {quietNow && prefs.quietHoursEnabled
                      ? `Horário silencioso ativo (${prefs.quietHoursStart}–${prefs.quietHoursEnd})`
                      : 'Avisos internos ligados à sua jornada'}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {panelView === 'list' && unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      title="Marcar todas como lidas"
                      aria-label="Marcar todas como lidas"
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-navy-900 dark:hover:text-white cursor-pointer"
                    >
                      <CheckCheck className="w-4 h-4" />
                    </button>
                  )}
                  {onUpdateNotificationSettings && (
                    <button
                      type="button"
                      data-testid="notifications-toggle-prefs"
                      onClick={() => setPanelView((v) => (v === 'list' ? 'prefs' : 'list'))}
                      title={panelView === 'list' ? 'Configurar notificações' : 'Voltar à lista'}
                      aria-label={panelView === 'list' ? 'Configurar notificações' : 'Voltar à lista'}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        panelView === 'prefs'
                          ? 'bg-gold-500/20 text-gold-700 dark:text-gold-300'
                          : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-navy-900 dark:hover:text-white'
                      }`}
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Fechar notificações"
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </header>

              {panelView === 'prefs' ? (
                <div className="overflow-y-auto p-4 space-y-4 text-xs" data-testid="notifications-prefs-panel">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="font-semibold text-navy-950 dark:text-white">
                        Ativar notificações internas
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Exibidas na central de notificações e lembretes durante o uso.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      aria-label="Ativar notificações internas"
                      checked={prefs.enabled}
                      onChange={(e) => patchPrefs({ enabled: e.target.checked })}
                      className="w-5 h-5 accent-[#C89E3C] cursor-pointer shrink-0"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-slate-700 dark:text-slate-200">
                      Frequência dos avisos
                    </div>
                    <div className="grid grid-cols-1 min-[360px]:grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'equilibrada', label: 'Equilibrada' },
                          { id: 'essencial', label: 'Essenciais' },
                          { id: 'silenciosa', label: 'Sem popups' },
                        ] as Array<{ id: NotificationFrequencyMode; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => patchPrefs({ frequency: opt.id })}
                          className={`min-h-[40px] px-2 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                            prefs.frequency === opt.id
                              ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-slate-700 dark:text-slate-200">
                      Organização da lista
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'grouped', label: 'Agrupadas por área' },
                          { id: 'chronological', label: 'Lista por prioridade' },
                        ] as Array<{ id: NotificationGroupMode; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => patchPrefs({ groupMode: opt.id })}
                          className={`min-h-[36px] px-2 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                            prefs.groupMode === opt.id
                              ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-white/[0.02] space-y-2.5">
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                        <Clock className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                        Horário silencioso
                      </span>
                      <input
                        type="checkbox"
                        checked={prefs.quietHoursEnabled}
                        onChange={(e) => patchPrefs({ quietHoursEnabled: e.target.checked })}
                        className="w-4 h-4 accent-[#C89E3C] cursor-pointer"
                      />
                    </label>
                    {prefs.quietHoursEnabled && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <label className="space-y-1">
                          <span className="text-[11px] text-slate-500 block">Início</span>
                          <input
                            type="time"
                            value={prefs.quietHoursStart}
                            onChange={(e) => patchPrefs({ quietHoursStart: e.target.value })}
                            className="w-full h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#091220] text-xs"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] text-slate-500 block">Término</span>
                          <input
                            type="time"
                            value={prefs.quietHoursEnd}
                            onChange={(e) => patchPrefs({ quietHoursEnd: e.target.value })}
                            className="w-full h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#091220] text-xs"
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="font-semibold text-slate-700 dark:text-slate-200">
                      Categorias exibidas
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                      {NOTIFICATION_CATEGORY_META.map((cat) => (
                        <label
                          key={cat.id}
                          className="flex items-center justify-between gap-2.5 px-3 py-2.5 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-navy-950 dark:text-white">
                              {cat.label}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                              {cat.description}
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={prefs.categories[cat.id]}
                            onChange={() => toggleCategory(cat.id)}
                            className="w-4 h-4 accent-[#C89E3C] cursor-pointer shrink-0"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                  {!prefs.enabled ? (
                    <div className="p-6 text-center space-y-2.5">
                      <BellOff className="w-6 h-6 mx-auto text-slate-400" />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        As notificações internas estão pausadas nas suas preferências.
                      </p>
                      {onUpdateNotificationSettings && (
                        <button
                          type="button"
                          onClick={() => patchPrefs({ enabled: true })}
                          className="px-3 py-1.5 rounded-lg bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                        >
                          Reativar avisos
                        </button>
                      )}
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      Tudo em dia por aqui! Continue aproveitando sua jornada na Palavra.
                    </div>
                  ) : groupedSections ? (
                    groupedSections.map((group) => (
                      <div key={group.id} className="divide-y divide-slate-100 dark:divide-slate-800/60">
                        <div className="px-4 py-1.5 bg-slate-50/90 dark:bg-white/[0.03] text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          {group.label} ({group.items.length})
                        </div>
                        {group.items.map(renderItem)}
                      </div>
                    ))
                  ) : (
                    notifications.map(renderItem)
                  )}
                </div>
              )}
            </div>
          </>,
          document.body,
        )}
    </>
  );
};
