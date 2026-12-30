import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  Award,
  BookA,
  BookMarked,
  BookOpen,
  Compass,
  Flame,
  FlaskConical,
  Gift,
  Globe,
  GraduationCap,
  Heart,
  HelpCircle,
  Home,
  Languages,
  Lightbulb,
  LogOut,
  Map,
  Maximize2,
  Mic,
  Minimize2,
  Moon,
  Scale,
  ScrollText,
  Settings,
  Sparkles,
  Sun,
  Target,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { evaluateRankProgress } from '../engine/adaptiveEngine';
import { SmartNotification } from '../engine/notificationsEngine';
import { APP_COPYRIGHT, APP_NAME, APP_VERSION_LABEL } from '../config/appMeta';
import { UsePwaResult } from '../hooks/usePWA';
import { MainTab, ModuleId, NotificationPreferences, TeolearnState } from '../types/teolearn';
import { LegalTabId } from './LegalModal';
import { NotificationsCenter } from './NotificationsCenter';
import { PWAInstallButton } from './PWAInstallButton';
import { SyncStatusIndicator } from './SyncStatusIndicator';
import { SyncUiSnapshot } from '../services/syncEngine';
import { ConnectivityState } from '../services/connectivityMonitor';
import {
  getModuleGovernanceState,
  isModuleHidden,
  type PublicAppConfig,
} from '../services/adminConfigService';

import type { StudyReturnOrigin } from '../services/studyReturnContext';
import { ProfileAvatar } from './ProfileAvatar';
import { TevokBrandMark } from './TevokBrandMark';
import { InteractiveIconButton } from './ui/InteractiveIconButton';
import {
  normalizeProfilePhotoMeta,
  resolveEffectiveProfilePhoto,
} from '../utils/profilePhoto';
import { globalLeaderboardLoader } from '../services/leaderboardService';
import type { ProfileSlot } from '../services/tevokRepository';
import { makeLeaderboardEntryId } from '../utils/leaderboard';
import {
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
} from '../utils/profileFrames';

interface LayoutProps {
  state: TeolearnState;
  activeAccountUid?: string | null;
  activeProfileSlot?: ProfileSlot | null;
  activeProfilePhotoUrl?: string | null;
  accountGooglePhotoUrl?: string | null;
  activeTab: MainTab;
  activeModule: ModuleId;
  notifications: SmartNotification[];
  publicAppConfig?: PublicAppConfig;
  pwa?: UsePwaResult;
  syncSnapshot?: SyncUiSnapshot;
  connectivityState?: ConnectivityState;
  onManualSync?: () => void;
  backOriginLabel?: string | null;
  onGoBackOrigin?: () => void;
  studyReturnOrigin?: StudyReturnOrigin | null;
  onReturnToStudyOrigin?: () => void;
  onDismissStudyReturnOrigin?: () => void;
  pendingRewardsCount?: number;
  onOpenPendingRewards?: () => void;
  onUpdateNotificationSettings?: (next: NotificationPreferences) => void;
  onOpenNotification: (n: SmartNotification) => void;
  onMarkAllNotificationsRead: () => void;
  onNavigateTab: (tab: MainTab) => void;
  onOpenModule: (mod: ModuleId) => void;
  onToggleTheme: () => void;
  onToggleConcentration: () => void;
  onSwitchProfile?: () => void;
  onSignOut?: () => void;
  onOpenLegal?: (tab: LegalTabId) => void;
  onOpenCookieSettings?: () => void;
  children: React.ReactNode;
}

const MAIN_TABS: Array<{ id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'biblia', label: 'Bíblia', icon: BookOpen },
  { id: 'aprender', label: 'Aprender', icon: GraduationCap },
  { id: 'desafios', label: 'Desafios', icon: HelpCircle },
  { id: 'perfil', label: 'Perfil', icon: User },
];

const JOURNEY_MODULES: Array<{ id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'revisao', label: 'Pontos Fracos', icon: Target },
  { id: 'trilha', label: 'Trilha e Indicadores', icon: Compass },
  { id: 'conquistas', label: 'Conquistas (200+)', icon: Trophy },
  { id: 'gamificacao', label: 'Ranks', icon: Award },
  { id: 'configuracoes', label: 'Configurações', icon: Settings },
];

const SCHOOL_MODULES: Array<{ id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'proverbios', label: 'Provérbios do Dia', icon: Lightbulb },
  { id: 'oracao', label: 'Central de Orações', icon: Heart },
  { id: 'escola_at', label: 'Escola Bíblica AT', icon: BookOpen },
  { id: 'escola_nt', label: 'Escola Bíblica NT', icon: GraduationCap },
  { id: 'livros', label: 'Livros da Bíblia', icon: BookMarked },
  { id: 'personagens', label: 'Personagens', icon: Users },
  { id: 'termos', label: 'Termos Difíceis', icon: BookA },
  { id: 'teologia', label: 'Perspectivas', icon: Scale },
  { id: 'pregador', label: 'Escola do Pregador', icon: ScrollText },
  { id: 'oratoria', label: 'Oratória e Aulas', icon: Mic },
  { id: 'laboratorio', label: 'Laboratório Bíblico', icon: FlaskConical },
  { id: 'atlas', label: 'Atlas Bíblico', icon: Map },
  { id: 'mundo', label: 'Mundo Bíblico', icon: Globe },
  { id: 'idiomas', label: 'Idiomas Originais', icon: Languages },
  { id: 'dons', label: 'Escola dos Dons', icon: Sparkles },
];

export const Layout: React.FC<LayoutProps> = ({
  state,
  activeAccountUid = null,
  activeProfileSlot = null,
  activeProfilePhotoUrl = null,
  accountGooglePhotoUrl = null,
  activeTab,
  activeModule,
  notifications,
  publicAppConfig,
  pwa,
  syncSnapshot,
  connectivityState = 'connected',
  onManualSync,
  backOriginLabel,
  onGoBackOrigin,
  studyReturnOrigin,
  onReturnToStudyOrigin,
  onDismissStudyReturnOrigin,
  pendingRewardsCount = 0,
  onOpenPendingRewards,
  onUpdateNotificationSettings,
  onOpenNotification,
  onMarkAllNotificationsRead,
  onNavigateTab,
  onOpenModule,
  onToggleTheme,
  onToggleConcentration,
  onSwitchProfile,
  onSignOut,
  onOpenLegal,
  onOpenCookieSettings,
  children,
}) => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const isConcentration =
    state.preferences.concentrationMode &&
    (activeTab === 'biblia' ||
      (activeTab === 'aprender' &&
        (activeModule === 'escola' || activeModule === 'escola_at' || activeModule === 'escola_nt')));

  const levelInfo = evaluateRankProgress(state);
  const pendingWeakCount = state.reviews.filter((r) => !r.mastered && r.itemType === 'question').length;
  const effectivePhoto = resolveEffectiveProfilePhoto({
    photoMeta: normalizeProfilePhotoMeta(state.profile.photoMeta),
    customPhotoDataUrl: activeProfilePhotoUrl,
    accountGooglePhotoUrl,
  });
  // Cached-only global ranking position (0 Firestore reads)
  const [cachedRankingPos, setCachedRankingPos] = useState<number | null>(null);
  const [rankingResolved, setRankingResolved] = useState(false);
  useEffect(() => {
    let active = true;
    if (!activeAccountUid || !activeProfileSlot) {
      setCachedRankingPos(null);
      setRankingResolved(false);
      return;
    }
    const viewerEntryId = makeLeaderboardEntryId(activeAccountUid, activeProfileSlot);
    const refresh = () => {
      void globalLeaderboardLoader.getCachedOnly(viewerEntryId).then((res) => {
        if (!active) return;
        setCachedRankingPos(res?.currentUserEntry?.position ?? null);
        setRankingResolved(res?.fetchedAtMs != null);
      });
    };
    refresh();
    const unsub = globalLeaderboardLoader.subscribe(refresh);
    return () => {
      active = false;
      unsub();
    };
  }, [activeAccountUid, activeProfileSlot]);

  const effectiveFrame = resolveEffectiveProfileFrame({
    equippedFrameId: state.profile.equippedFrameId,
    fallbackPermanentFrameId: state.profile.fallbackPermanentFrameId,
    inventory: resolveProfileFrameInventory({
      xp: state.xp,
      unlockedAchievementIds: state.unlockedAchievementIds,
      specialRecognitionIds: state.specialRecognitionIds,
      persistedUnlockedFrameIds: state.unlockedFrameIds,
      currentRankingPosition: cachedRankingPos,
      activityState: state,
      accountProfile: state.profile,
    }),
    currentRankingPosition: cachedRankingPos,
    hideRankingBadge: Boolean(state.profile.hideRankingBadgeOnProfile),
    rankingStatusResolved: rankingResolved,
  });
  const densityPadding =
    state.preferences.density === 'compacta'
      ? 'px-3 sm:px-5 lg:px-7 py-4 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:py-5 lg:pb-10'
      : state.preferences.density === 'ampla'
      ? 'px-3.5 sm:px-8 lg:px-12 py-6 sm:py-8 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] lg:py-10 lg:pb-14'
      : 'px-3 sm:px-6 lg:px-10 py-5 sm:py-6 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:py-8 lg:pb-12';

  return (
    <div className="min-h-[100dvh] flex overflow-x-clip bg-[#F7F8FA] text-[#111827] dark:bg-[#0B1220] dark:text-[#EEF2F6]">
      {/* Desktop Sidebar */}
      {!isConcentration && (
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[#0C1829] text-slate-100 border-r border-white/10 z-30">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <button
              type="button"
              onClick={() => onNavigateTab('inicio')}
              className="flex items-center gap-3 text-left focus-ring rounded-lg group cursor-pointer"
              aria-label="Ir para a tela inicial do Tevok"
            >
              <TevokBrandMark
                withContainer
                className="w-9 h-9 shrink-0 rounded-xl shadow-sm ring-1 ring-[#DFB858]/25 group-hover:scale-[1.03] transition-transform"
                title={APP_NAME}
              />
              <span className="flex flex-col items-start min-w-0">
                <span className="font-editorial text-xl font-semibold tracking-tight text-white block leading-none">
                  Te<span className="text-gold-300">vok</span>
                </span>
                <span className="text-[11px] text-gold-300/90 tracking-wide mt-1 block">
                  Teologia · Voz · Foco
                </span>
              </span>
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Navegação principal">
            <div className="space-y-0.5">
              {MAIN_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id && (tab.id !== 'aprender' || activeModule === 'hub');
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onNavigateTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-gold-500/20 text-gold-200'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <div className="px-3 mb-1.5 text-[11px] font-medium text-slate-400">
                Jornada e Revisão
              </div>
              <div className="space-y-0.5">
                {JOURNEY_MODULES.filter((mod) => !isModuleHidden(mod.id, publicAppConfig)).map((mod) => {
                  const Icon = mod.icon;
                  const isActive = activeTab === 'aprender' && activeModule === mod.id;
                  const showCount = mod.id === 'revisao' && pendingWeakCount > 0;
                  const gov = getModuleGovernanceState(mod.id, publicAppConfig);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => onOpenModule(mod.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13px] transition-colors text-left ${
                        isActive
                          ? 'bg-white/10 text-gold-200 font-medium'
                          : 'text-slate-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="leading-snug">{mod.label}</span>
                      </span>
                      {gov !== 'active' ? (
                        <span className="text-[10px] font-semibold text-amber-300 shrink-0">
                          {gov === 'maintenance' ? 'Manut.' : 'Pausa'}
                        </span>
                      ) : showCount ? (
                        <span className="font-mono text-[11px] tabular-nums text-gold-300 shrink-0">
                          {pendingWeakCount}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="px-3 mb-1.5 text-[11px] font-medium text-slate-400">
                Minha Escola
              </div>
              <div className="space-y-0.5">
                {SCHOOL_MODULES.filter((mod) => !isModuleHidden(mod.id, publicAppConfig)).map((mod) => {
                  const Icon = mod.icon;
                  const isActive = activeTab === 'aprender' && activeModule === mod.id;
                  const gov = getModuleGovernanceState(mod.id, publicAppConfig);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => onOpenModule(mod.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13px] transition-colors text-left ${
                        isActive
                          ? 'bg-white/10 text-gold-200 font-medium'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="leading-snug">{mod.label}</span>
                      </span>
                      {gov !== 'active' && (
                        <span className="text-[10px] font-semibold text-amber-300 shrink-0">
                          {gov === 'maintenance' ? 'Manut.' : 'Pausa'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>

          {/* Footer: Profile Mini + Rank + Sub-level + XP Bar + Streak + Theme */}
          <div className="p-4 border-t border-white/10 space-y-3">
            <button
              type="button"
              onClick={() => onNavigateTab('perfil')}
              className="w-full flex items-center gap-2.5 p-1.5 -m-1.5 rounded-xl hover:bg-white/[0.06] transition-colors text-left cursor-pointer"
              aria-label={`Abrir perfil de ${state.profile.name || 'Estudante'}`}
            >
              <ProfileAvatar
                photoUrl={effectivePhoto.url}
                displayName={state.profile.name || 'Estudante'}
                size="sm"
                shape="circle"
                frameId={effectiveFrame.activeFrameId}
                rankingPosition={cachedRankingPos}
                showRankingBadge={
                  !state.profile.hideRankingBadgeOnProfile &&
                  typeof cachedRankingPos === 'number' &&
                  cachedRankingPos >= 1 &&
                  cachedRankingPos <= 100
                }
                ring
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">
                  {state.profile.name?.trim() || 'Estudante'}
                </div>
                <div className="text-[11px] text-gold-300 font-medium truncate">
                  {levelInfo.fullTitle}
                </div>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-slate-300 shrink-0">
                {state.xp} XP
              </span>
            </button>
            <div className="space-y-1.5">
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gold-400 transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${Math.max(0.05, levelInfo.progressPercent / 100)})` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1 tabular-nums">
                  <Flame className="w-3 h-3 text-gold-300 shrink-0" />
                  {state.streakDays} {state.streakDays === 1 ? 'dia seguido' : 'dias seguidos'}
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  {levelInfo.badgeLabel}
                </span>
              </div>
            </div>

            {pwa && (
              <PWAInstallButton
                snapshot={pwa.snapshot}
                isDismissedInCooldown={pwa.isDismissedInCooldown || pwa.neverShowAgain}
                onInstall={pwa.promptInstall}
                variant="sidebar"
              />
            )}

            {(onSwitchProfile || onSignOut) && (
              <div className="grid grid-cols-2 gap-1.5">
                {onSwitchProfile && (
                  <button
                    type="button"
                    onClick={onSwitchProfile}
                    className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-medium text-gold-200 transition-colors cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span>Perfis</span>
                  </button>
                )}
                {onSignOut && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/5 hover:bg-rose-500/20 text-[11px] font-medium text-slate-300 hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span>Sair</span>
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
              aria-label={state.preferences.theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            >
              {state.preferences.theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Modo claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Modo escuro</span>
                </>
              )}
            </button>
            <div className="pt-1 text-center text-[10px] text-slate-500">
              Versão {APP_VERSION_LABEL} · © 2026 {APP_NAME}
            </div>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 ${!isConcentration ? 'lg:pl-64' : ''}`}>
        {/* Mobile Compact Top Header (48px) */}
        <header className="tevok-mobile-topbar lg:hidden sticky top-0 z-20 h-12 px-2.5 sm:px-3 flex items-center justify-between gap-1.5 bg-white/95 dark:bg-[#0C1829]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-1.5 min-w-0 shrink">
            <button
              type="button"
              onClick={() => onNavigateTab('inicio')}
              className="inline-flex items-center gap-2 font-editorial text-base min-[360px]:text-lg font-semibold text-navy-900 dark:text-white tracking-tight whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              aria-label="Ir para a tela inicial do Tevok"
            >
              <TevokBrandMark
                withContainer
                className="w-7 h-7 shrink-0 rounded-lg shadow-sm"
                title={APP_NAME}
              />
              <span>{APP_NAME}</span>
            </button>
            {syncSnapshot && (
              <div className="min-w-0 overflow-hidden">
                <SyncStatusIndicator
                  syncSnapshot={syncSnapshot}
                  connectivityState={connectivityState}
                  onManualSync={onManualSync}
                />
              </div>
            )}
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            {pwa && (
              <PWAInstallButton
                snapshot={pwa.snapshot}
                isDismissedInCooldown={pwa.isDismissedInCooldown || pwa.neverShowAgain}
                onInstall={pwa.promptInstall}
                variant="compact"
              />
            )}
            {pendingRewardsCount > 0 && onOpenPendingRewards && (
              <button
                type="button"
                onClick={onOpenPendingRewards}
                className="min-h-[38px] px-1.5 sm:px-2 flex items-center gap-1 rounded-lg text-xs font-semibold bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300 cursor-pointer"
                aria-label={`Ver recompensas pendentes (${pendingRewardsCount})`}
              >
                <Gift className="w-4 h-4 shrink-0" />
                <span className="font-mono tabular-nums">{pendingRewardsCount}</span>
              </button>
            )}
            {pendingWeakCount > 0 && (
              <button
                type="button"
                onClick={() => onOpenModule('revisao')}
                className="min-h-[38px] px-1.5 sm:px-2 flex items-center gap-1 rounded-lg text-xs font-medium text-gold-700 dark:text-gold-300"
                aria-label={`Abrir Pontos Fracos (${pendingWeakCount})`}
              >
                <Target className="w-4 h-4 shrink-0" />
                <span className="font-mono tabular-nums">{pendingWeakCount}</span>
              </button>
            )}
            <NotificationsCenter
              notifications={notifications}
              notificationSettings={state.preferences.notificationSettings}
              onUpdateNotificationSettings={onUpdateNotificationSettings}
              onOpenNotification={onOpenNotification}
              onMarkAllRead={onMarkAllNotificationsRead}
            />
            {(activeTab === 'biblia' ||
              (activeTab === 'aprender' &&
                (activeModule === 'escola' || activeModule === 'escola_at' || activeModule === 'escola_nt'))) && (
              <InteractiveIconButton
                label={isConcentration ? 'Sair do modo concentração' : 'Modo concentração'}
                description="Oculta distrações durante a leitura"
                tooltipPlacement="bottom"
                onClick={onToggleConcentration}
                className="min-h-[38px] min-w-[36px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                {isConcentration ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </InteractiveIconButton>
            )}
            <InteractiveIconButton
              label="Configurações"
              description="Preferências, tradução, suporte e privacidade"
              tooltipPlacement="bottom"
              onClick={() => onOpenModule('configuracoes')}
              className="min-h-[38px] min-w-[36px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </InteractiveIconButton>
            <InteractiveIconButton
              label={state.preferences.theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              description="Alternar aparência visual"
              tooltipPlacement="bottom"
              onClick={onToggleTheme}
              className="min-h-[38px] min-w-[36px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              {state.preferences.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </InteractiveIconButton>
          </div>
        </header>

        {/* Desktop Slim Top Bar */}
        {!isConcentration && (
          <header className="hidden lg:flex sticky top-0 z-20 h-12 px-8 items-center justify-between bg-white/90 dark:bg-[#0C1829]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10">
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-navy-900 dark:text-gold-300">
                {levelInfo.fullTitle}
              </span>
              <span className="text-slate-300 dark:text-white/20">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Flame className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                {state.streakDays}d
              </span>
              <span className="font-mono tabular-nums">{state.xp} XP</span>
              {syncSnapshot && (
                <SyncStatusIndicator
                  syncSnapshot={syncSnapshot}
                  connectivityState={connectivityState}
                  onManualSync={onManualSync}
                />
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {pwa && (
                <PWAInstallButton
                  snapshot={pwa.snapshot}
                  isDismissedInCooldown={pwa.isDismissedInCooldown || pwa.neverShowAgain}
                  onInstall={pwa.promptInstall}
                  variant="compact"
                />
              )}
              {pendingRewardsCount > 0 && onOpenPendingRewards && (
                <button
                  type="button"
                  onClick={onOpenPendingRewards}
                  className="h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold bg-gold-50 dark:bg-gold-500/15 text-gold-800 dark:text-gold-300 hover:bg-gold-100 dark:hover:bg-gold-500/25 cursor-pointer"
                  aria-label={`Ver recompensas acumuladas (${pendingRewardsCount})`}
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span className="font-mono tabular-nums">Recompensas ({pendingRewardsCount})</span>
                </button>
              )}
              {pendingWeakCount > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenModule('revisao')}
                  className="h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-gold-700 dark:text-gold-300 hover:bg-gold-50 dark:hover:bg-gold-500/10 cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span className="font-mono tabular-nums">{pendingWeakCount} revisão</span>
                </button>
              )}
              <NotificationsCenter
                notifications={notifications}
                notificationSettings={state.preferences.notificationSettings}
                onUpdateNotificationSettings={onUpdateNotificationSettings}
                onOpenNotification={onOpenNotification}
                onMarkAllRead={onMarkAllNotificationsRead}
              />
              <InteractiveIconButton
                label="Conquistas"
                description="Ver troféus desbloqueados e destaques"
                tooltipPlacement="bottom"
                onClick={() => onOpenModule('conquistas')}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
              </InteractiveIconButton>
              <InteractiveIconButton
                label="Configurações"
                description="Preferências, tradução, suporte e privacidade"
                tooltipPlacement="bottom"
                onClick={() => onOpenModule('configuracoes')}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </InteractiveIconButton>
            </div>
          </header>
        )}

        {/* Desktop concentration exit bar */}
        {isConcentration && (
          <div className="hidden lg:flex items-center justify-between px-8 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1829]">
            <span className="text-sm text-slate-600 dark:text-slate-300">Modo concentração ativo</span>
            <button
              type="button"
              onClick={onToggleConcentration}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-navy-900 text-white dark:bg-gold-500 dark:text-navy-950 hover:opacity-90 transition-opacity"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              Sair do modo foco
            </button>
          </div>
        )}

        <main className={`flex-1 w-full mx-auto ${isConcentration ? 'max-w-3xl px-4 sm:px-8 py-8 pb-24 lg:pb-12' : `max-w-7xl ${densityPadding}`}`}>
          {studyReturnOrigin &&
            onReturnToStudyOrigin &&
            !(
              activeTab === studyReturnOrigin.sourceTab &&
              activeModule === studyReturnOrigin.sourceModule
            ) &&
            !(activeTab === 'aprender' && activeModule === 'colecionaveis') && (
              <div
                data-testid="study-return-banner"
                className="mb-4 flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0C1829] text-white border border-[#DFB858]/40 text-xs"
              >
                <button
                  type="button"
                  data-testid="study-return-banner-btn"
                  onClick={onReturnToStudyOrigin}
                  className="inline-flex items-center gap-2 font-semibold text-[#DFB858] hover:text-[#f0cf77] cursor-pointer text-left"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>
                    Retomar estudo de origem: {studyReturnOrigin.sourceTitle}
                    {typeof studyReturnOrigin.sourceStep === 'number'
                      ? ` (Etapa ${studyReturnOrigin.sourceStep + 1})`
                      : ''}
                  </span>
                </button>
                {onDismissStudyReturnOrigin && (
                  <button
                    type="button"
                    onClick={onDismissStudyReturnOrigin}
                    className="text-[11px] text-slate-300 hover:text-white cursor-pointer"
                  >
                    Ocultar
                  </button>
                )}
              </div>
            )}
          {backOriginLabel &&
            onGoBackOrigin &&
            (!studyReturnOrigin ||
              (activeTab === studyReturnOrigin.sourceTab &&
                activeModule === studyReturnOrigin.sourceModule)) && (
              <div className="mb-4 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-navy-900 text-white dark:bg-gold-400/15 dark:border dark:border-gold-400/35 text-xs">
                <button
                  type="button"
                  onClick={onGoBackOrigin}
                  className="inline-flex items-center gap-2 font-semibold text-gold-300 hover:text-gold-200 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>Voltar para {backOriginLabel}</span>
                </button>
                <span className="text-[11px] text-slate-300 hidden sm:inline">Retomar ponto anterior</span>
              </div>
            )}
          {children}
          {!isConcentration && (
            <footer className="mt-10 pt-4 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-slate-500">
              <span>{APP_NAME} · Versão {APP_VERSION_LABEL} · {APP_COPYRIGHT}</span>
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                {onOpenLegal && (
                  <>
                    <button type="button" onClick={() => onOpenLegal('termos')} className="hover:text-navy-900 dark:hover:text-gold-300 cursor-pointer">
                      Termos
                    </button>
                    <button type="button" onClick={() => onOpenLegal('privacidade')} className="hover:text-navy-900 dark:hover:text-gold-300 cursor-pointer">
                      Privacidade
                    </button>
                    <button type="button" onClick={() => onOpenLegal('exclusao')} className="hover:text-navy-900 dark:hover:text-gold-300 cursor-pointer">
                      Exclusão de Dados
                    </button>
                  </>
                )}
                {onOpenCookieSettings && (
                  <button type="button" onClick={onOpenCookieSettings} className="hover:text-navy-900 dark:hover:text-gold-300 cursor-pointer">
                    Cookies
                  </button>
                )}
              </div>
            </footer>
          )}
        </main>

        {/* Mobile Bottom Tab Bar (64px + safe area) */}
        {!isConcentration && (
          <nav
            className="tevok-mobile-bottomnav lg:hidden fixed bottom-0 inset-x-0 z-30 min-h-[60px] pb-safe bg-white/95 dark:bg-[#0C1829]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/10 grid grid-cols-5"
            aria-label="Barra de navegação inferior"
          >
            {MAIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigateTab(tab.id)}
                  className={`flex flex-col items-center justify-center min-h-[48px] min-w-0 px-0.5 py-1.5 transition-colors ${
                    isActive
                      ? 'text-navy-900 dark:text-gold-300 font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-[10px] min-[360px]:text-[11px] leading-tight mt-0.5 truncate max-w-full">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Subtle Floating Back-to-Top Button for long pages */}
        {showScrollTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Voltar ao topo da página"
            className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-6 right-3 sm:right-4 lg:right-6 z-30 inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/90 dark:bg-[#111C30]/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-gold-300 hover:border-gold-400/70 shadow-md text-[11px] font-medium transition-all animate-teolearn-fade cursor-pointer min-h-[38px]"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Topo</span>
          </button>
        )}
      </div>
    </div>
  );
};
