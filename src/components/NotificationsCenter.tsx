import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Bell,
  BookMarked,
  CheckCheck,
  Compass,
  GraduationCap,
  Heart,
  HelpCircle,
  MapPin,
  Mic,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { SmartNotification, SmartNotificationCategory } from '../engine/notificationsEngine';

interface NotificationsCenterProps {
  notifications: SmartNotification[];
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
};

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  notifications,
  onOpenNotification,
  onMarkAllRead,
}) => {
  const [open, setOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notificações (${unreadCount} não lidas)`}
        className="relative w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
      >
        <Bell className="w-[18px] h-[18px]" />
        {unreadCount > 0 && (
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
              className="fixed z-50 inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-auto sm:top-16 sm:right-6 sm:w-[390px] max-h-[82vh] flex flex-col rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-teolearn-dropdown"
            >
              <header className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
                <div>
                  <h2 className="text-sm font-semibold text-navy-950 dark:text-white flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-gold-500" />
                    Notificações
                    {unreadCount > 0 && (
                      <span className="text-[11px] font-mono text-gold-700 dark:text-gold-300">
                        ({unreadCount})
                      </span>
                    )}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Seu guia inteligente de evolução e próximos passos
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      title="Marcar todas como lidas"
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-navy-900 dark:hover:text-white cursor-pointer"
                    >
                      <CheckCheck className="w-4 h-4" />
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

              <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    Tudo em dia por aqui! Continue aproveitando sua jornada na Palavra.
                  </div>
                ) : (
                  notifications.map((n) => {
                    const Icon = CATEGORY_ICON[n.category] ?? Sparkles;
                    return (
                      <button
                        key={n.id}
                        type="button"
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
                  })
                )}
              </div>
            </div>
          </>,
          document.body
        )}
    </>
  );
};
