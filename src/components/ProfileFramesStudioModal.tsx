import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Crown,
  Info,
  Lock,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  getProfileFrameById,
  type ProfileFrameCategory,
  type ProfileFrameInventoryItem,
  type ResolvedProfileFrameInventory,
} from '../utils/profileFrames';
import { ProfileAvatar } from './ProfileAvatar';

interface ProfileFramesStudioModalProps {
  open: boolean;
  displayName: string;
  photoUrl?: string | null;
  inventory: ResolvedProfileFrameInventory;
  equippedFrameId: string | null;
  currentRankingPosition?: number | null;
  hideRankingBadgeOnProfile?: boolean;
  onApplyFrame: (frameId: string | null) => void;
  onClose: () => void;
}

const CATEGORY_TABS: ReadonlyArray<{
  id: 'all' | ProfileFrameCategory;
  label: string;
}> = [
  { id: 'all', label: 'Todas' },
  { id: 'rank', label: 'Ranks (38)' },
  { id: 'conquista', label: 'Conquistas' },
  { id: 'comunidade', label: 'Comunidade' },
  { id: 'ranking', label: 'Ranking' },
  { id: 'assinante', label: 'Futuro Assinante' },
];

const RARITY_BADGE_CLASS: Record<string, string> = {
  Comum: 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300',
  Incomum: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  Rara: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300',
  Épica: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  Lendária: 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200',
  Mítica: 'bg-amber-100 dark:bg-[#C89E3C]/25 text-[#8A6512] dark:text-[#F5DC8E]',
};

export const ProfileFramesStudioModal: React.FC<ProfileFramesStudioModalProps> = ({
  open,
  displayName,
  photoUrl,
  inventory,
  equippedFrameId,
  currentRankingPosition = null,
  hideRankingBadgeOnProfile = false,
  onApplyFrame,
  onClose,
}) => {
  const [category, setCategory] = useState<'all' | ProfileFrameCategory>('all');
  const [onlyUnlocked, setOnlyUnlocked] = useState(false);
  const [previewFrameId, setPreviewFrameId] = useState<string | null>(equippedFrameId);

  const visibleItems = useMemo(() => {
    return inventory.items.filter((item) => {
      if (category !== 'all' && item.frame.category !== category) return false;
      if (onlyUnlocked && !item.unlocked) return false;
      return true;
    });
  }, [inventory.items, category, onlyUnlocked]);

  const previewItem: ProfileFrameInventoryItem | null = useMemo(() => {
    if (!previewFrameId) return null;
    return inventory.items.find((it) => it.frame.id === previewFrameId) ?? null;
  }, [inventory.items, previewFrameId]);

  const activeFrameObj = useMemo(() => getProfileFrameById(equippedFrameId), [equippedFrameId]);

  if (!open) return null;

  const canEquipPreview = previewFrameId === null || Boolean(previewItem?.unlocked);
  const isAlreadyEquipped = previewFrameId === equippedFrameId;

  return (
    <div
      data-testid="profile-frames-studio-modal"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="frames-studio-title"
    >
      <div className="w-full max-w-4xl bg-white dark:bg-[#0D1A2E] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="frames-studio-title"
              className="font-editorial text-lg sm:text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5 text-[#C89E3C] dark:text-[#DFB858] shrink-0" />
              <span>Estúdio de Molduras Ornamentais</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Personalize sua foto de perfil com molduras de ranks, conquistas raras, comunidade e posição no ranking.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar estúdio de molduras"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Live Preview Banner */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0F1E36] via-[#0B1628] to-[#08101E] border border-[#C89E3C]/25 p-4 sm:p-5 text-white flex flex-col sm:flex-row items-center gap-5">
            <div className="flex flex-col items-center gap-2 shrink-0">
              <ProfileAvatar
                photoUrl={photoUrl}
                displayName={displayName}
                size="2xl"
                shape="circle"
                frameId={previewFrameId}
                rankingPosition={currentRankingPosition}
                showRankingBadge={
                  !hideRankingBadgeOnProfile &&
                  typeof currentRankingPosition === 'number' &&
                  currentRankingPosition >= 1 &&
                  currentRankingPosition <= 100
                }
              />
              <span className="text-[11px] text-slate-300 mt-1">
                Pré-visualização em tempo real
              </span>
            </div>

            <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h3 className="font-editorial text-lg font-semibold text-white">
                  {previewItem ? previewItem.frame.name : 'Sem moldura aplicada'}
                </h3>
                {previewItem && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/10 text-[#F5DC8E]">
                    {previewItem.frame.rarity}
                  </span>
                )}
                {previewItem?.frame.isDynamic && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-500/20 text-sky-200">
                    Dinâmica (Ranking)
                  </span>
                )}
                {previewItem?.frame.isFutureSubscriber && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/20 text-amber-200">
                    Futuro benefício
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {previewItem
                  ? previewItem.frame.description
                  : 'Exibe apenas sua foto ou monograma oficial do Tevok sem ornamento ao redor.'}
              </p>

              {previewItem && (
                <div className="text-[11px] text-slate-300/90 flex items-start justify-center sm:justify-start gap-1.5">
                  {previewItem.unlocked ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  )}
                  <span>
                    <strong className="text-white">{previewItem.statusLabel}:</strong>{' '}
                    {previewItem.reason}
                  </span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  data-testid="frames-studio-apply-btn"
                  disabled={!canEquipPreview || isAlreadyEquipped}
                  onClick={() => {
                    onApplyFrame(previewFrameId);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C89E3C] text-[#0B1628] text-xs font-semibold hover:bg-[#DFB858] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {isAlreadyEquipped
                      ? 'Moldura já ativa'
                      : previewFrameId === null
                        ? 'Remover moldura'
                        : 'Aplicar moldura'}
                  </span>
                </button>
                {equippedFrameId && (
                  <button
                    type="button"
                    data-testid="frames-studio-clear-btn"
                    onClick={() => {
                      setPreviewFrameId(null);
                      onApplyFrame(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/15 bg-white/5 text-xs font-medium text-slate-200 hover:bg-white/10 cursor-pointer"
                  >
                    <span>Usar sem moldura</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Inventory Summary & Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const countInfo =
                  tab.id === 'all'
                    ? { unlocked: inventory.totalUnlocked, total: inventory.totalCatalog }
                    : inventory.countsByCategory[tab.id];
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-navy-900 dark:bg-[#C89E3C] text-white dark:text-[#0B1628] border-navy-900 dark:border-[#C89E3C]'
                        : 'bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-[#C89E3C]/50'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="ml-1.5 text-[10px] opacity-75 tabular-nums">
                      {countInfo.unlocked}/{countInfo.total}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyUnlocked}
                onChange={(e) => setOnlyUnlocked(e.target.checked)}
                className="rounded border-slate-300 dark:border-white/20"
              />
              <span>Somente desbloqueadas</span>
            </label>
          </div>

          {/* Rules Info Strip */}
          <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            <Info className="w-4 h-4 text-[#C89E3C] shrink-0 mt-0.5" />
            <span>
              Molduras de <strong>Ranks</strong>, <strong>Conquistas</strong> e{' '}
              <strong>Reconhecimentos da Comunidade</strong> são permanentes após o desbloqueio.
              Molduras de <strong>Ranking Global</strong> ficam ativas exclusivamente enquanto você
              mantiver a posição real correspondente e desativam automaticamente caso a posição mude.
            </span>
          </div>

          {/* Catalog Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {/* Option: No frame */}
            {category === 'all' && (
              <button
                type="button"
                onClick={() => setPreviewFrameId(null)}
                className={`p-3 rounded-2xl border text-left flex flex-col items-center gap-2 transition-all cursor-pointer ${
                  previewFrameId === null
                    ? 'border-[#C89E3C] bg-[#C89E3C]/10 ring-1 ring-[#C89E3C]/40'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A1424] hover:border-slate-300 dark:hover:border-white/20'
                }`}
              >
                <ProfileAvatar photoUrl={photoUrl} displayName={displayName} size="lg" />
                <div className="text-center w-full">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    Sem moldura
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Visual clássico
                  </div>
                </div>
                {equippedFrameId === null && (
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                    Ativa
                  </span>
                )}
              </button>
            )}

            {visibleItems.map((item) => {
              const isSelected = previewFrameId === item.frame.id;
              const isEquipped = equippedFrameId === item.frame.id;
              return (
                <button
                  key={item.frame.id}
                  type="button"
                  data-testid={`frame-card-${item.frame.id}`}
                  onClick={() => setPreviewFrameId(item.frame.id)}
                  className={`relative p-3 rounded-2xl border text-left flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#C89E3C] bg-[#C89E3C]/10 ring-1 ring-[#C89E3C]/40'
                      : item.unlocked
                        ? 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A1424] hover:border-[#C89E3C]/50'
                        : 'border-slate-200/80 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#091220]/70 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                        RARITY_BADGE_CLASS[item.frame.rarity] ?? RARITY_BADGE_CLASS.Comum
                      }`}
                    >
                      {item.frame.rarity}
                    </span>
                    {!item.unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400" aria-label="Bloqueada" />
                    ) : isEquipped ? (
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                        Ativa
                      </span>
                    ) : item.frame.isDynamic ? (
                      <Trophy className="w-3.5 h-3.5 text-sky-400" aria-label="Dinâmica" />
                    ) : item.frame.category === 'comunidade' ? (
                      <Crown className="w-3.5 h-3.5 text-[#DFB858]" aria-label="Comunidade" />
                    ) : (
                      <Award className="w-3.5 h-3.5 text-emerald-500" aria-label="Desbloqueada" />
                    )}
                  </div>

                  <ProfileAvatar
                    photoUrl={photoUrl}
                    displayName={displayName}
                    size="lg"
                    shape="circle"
                    frameId={item.frame.id}
                  />

                  <div className="text-center w-full space-y-0.5">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {item.frame.shortLabel}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-snug">
                      {item.unlocked ? item.statusLabel : item.frame.unlockRequirement}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#091221] flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate">
            Moldura atual:{' '}
            <strong className="text-slate-900 dark:text-white">
              {activeFrameObj ? activeFrameObj.name : 'Nenhuma'}
            </strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-800 dark:text-white font-medium hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
