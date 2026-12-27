import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Compass,
  Download,
  Moon,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import { computeRetentionProfile } from '../engine/adaptiveEngine';
import { playSoundCue } from '../engine/soundEffects';
import {
  APP_COPYRIGHT_FULL,
  APP_VERSION_LABEL,
} from '../config/appMeta';
import { UsePwaResult } from '../hooks/usePWA';
import { InfoPopover } from './InfoPopover';
import { PWAInstallButton } from './PWAInstallButton';
import { createDefaultPwaSnapshot } from '../utils/pwaManager';
import { LegalTabId } from './LegalModal';
import {
  AppPreferences,
  DensityMode,
  FontFamilyMode,
  LessonPaceMode,
  LineHeightMode,
  NotificationIntervalMinutes,
  PaperTone,
  TeolearnState,
  TranslationId,
  VersesPerSlide,
} from '../types/teolearn';

const POPULAR_TRANSLATION_IDS: TranslationId[] = ['kja', 'nvi', 'arc', 'ara', 'acf', 'naa', 'ntlh'];

interface SettingsModuleProps {
  state: TeolearnState;
  pwa?: UsePwaResult;
  isAdmin?: boolean;
  onOpenAdminPanel?: () => void;
  onBack: () => void;
  onUpdatePreferences: (partial: Partial<AppPreferences>) => void;
  onUpdateProfile: (partial: Partial<TeolearnState['profile']>) => void;
  onResetAll: () => void;
  onOpenTutorial?: () => void;
  onSwitchProfile?: () => void;
  onSignOut?: () => void;
  onOpenLegal?: (tab: LegalTabId) => void;
  onOpenCookieSettings?: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  state,
  pwa,
  isAdmin = false,
  onOpenAdminPanel,
  onBack,
  onUpdatePreferences,
  onUpdateProfile,
  onResetAll,
  onOpenTutorial,
  onSwitchProfile,
  onSignOut,
  onOpenLegal,
  onOpenCookieSettings,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const pwaSnapshot = pwa?.snapshot ?? createDefaultPwaSnapshot();

  const { preferences, profile } = state;
  const retention = computeRetentionProfile(state.attempts, state.reviews, preferences.lessonPace);

  const notify = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(''), 2200);
  };

  const handleToggle = (
    key:
      | 'glossaryPopovers'
      | 'scripturePopovers'
      | 'entityPopovers'
      | 'originalWordPopovers'
      | 'soundEffects'
      | 'periodicReminders'
      | 'quietDuringReading'
      | 'autoShowRewardModal'
  ) => {
    const current = Boolean(preferences[key] ?? true);
    const nextVal = !current;
    onUpdatePreferences({ [key]: nextVal });
    if (key === 'soundEffects' && nextVal) {
      playSoundCue('achievement', true);
    } else if (key === 'periodicReminders' && nextVal) {
      playSoundCue('notification', preferences.soundEffects);
    } else {
      playSoundCue('tap', preferences.soundEffects);
    }
    notify('Preferência salva');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-8">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
            Configurações
          </h1>
          <InfoPopover
            title="Preferências do Aplicativo"
            body="Ajuste fontes, tradução bíblica, popovers clicáveis, ritmo das lições e efeitos sonoros."
            align="left"
          />
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-medium shrink-0">
            <Check className="w-3.5 h-3.5" />
            {savedNotice}
          </span>
        )}
      </div>

      {/* 0. Apresentações das seções */}
      {onOpenTutorial && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h2 className="font-editorial text-lg font-semibold flex items-center gap-2">
              <Compass className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
              <span>Apresentações das seções</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cada seção exibe uma apresentação curta apenas na primeira visita. Você pode reexibi-las quando quiser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenTutorial();
              notify('Apresentações reativadas para a próxima visita');
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer shrink-0"
          >
            Reexibir apresentações
          </button>
        </section>
      )}

      {/* 1. Tradução preferida */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-300" />
          <h2 className="font-editorial text-xl font-semibold">Tradução preferida (base externa)</h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Carregada de base bíblica externa (jsDelivr / GitHub) e salva permanentemente no aparelho após o primeiro acesso.
          Padrão: <strong>KJA</strong>.
        </p>
        <div className="space-y-2">
          <select
            value={preferences.defaultTranslation}
            onChange={(e) => {
              onUpdatePreferences({ defaultTranslation: e.target.value as TranslationId });
              playSoundCue('tap', preferences.soundEffects);
              notify('Tradução atualizada');
            }}
            aria-label="Selecionar tradução preferida da Bíblia"
            className="w-full px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm font-medium"
          >
            {ALL_TRANSLATIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.short} — {t.label}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
            {POPULAR_TRANSLATION_IDS.map((pid) => {
              const t = ALL_TRANSLATIONS.find((item) => item.id === pid);
              if (!t) return null;
              const active = preferences.defaultTranslation === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onUpdatePreferences({ defaultTranslation: t.id });
                    playSoundCue('tap', preferences.soundEffects);
                    notify(`Tradução: ${t.short}`);
                  }}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors min-h-[42px] cursor-pointer ${
                    active
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                      : 'border-slate-200 dark:border-slate-700 hover:border-gold-400'
                  }`}
                >
                  {t.short}
                  {t.id === 'kja' ? ' ★' : ''}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400 inline-flex items-center gap-1 pt-0.5">
            <Download className="w-3 h-3" />
            Todas as 21 traduções vêm de bases externas e ficam em cache no IndexedDB do aparelho.
          </p>
        </div>
      </section>

      {/* 1b. Tipografia e Fontes */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-editorial text-xl font-semibold">Fonte e Tipografia</h2>
          <span className="text-xs font-mono tabular-nums text-gold-700 dark:text-gold-300">
            {Math.round((preferences.fontScale ?? 1) * 100)}%
          </span>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Estilo de fonte</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'editorial', label: 'Editorial', sample: 'Aa' },
                  { id: 'sans', label: 'Moderna', sample: 'Aa' },
                  { id: 'serif_classica', label: 'Clássica', sample: 'Aa' },
                  { id: 'mono', label: 'Mono', sample: 'Aa' },
                ] as Array<{ id: FontFamilyMode; label: string; sample: string }>
              ).map((f) => {
                const active = (preferences.fontFamily ?? 'editorial') === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onUpdatePreferences({ fontFamily: f.id });
                      notify(`Fonte: ${f.label}`);
                    }}
                    className={`p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                      active
                        ? 'border-gold-500 bg-gold-50 dark:bg-gold-500/15'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <div
                      className={`text-lg font-semibold ${
                        f.id === 'mono'
                          ? 'font-mono'
                          : f.id === 'sans'
                          ? 'font-sans'
                          : f.id === 'serif_classica'
                          ? 'font-serif'
                          : 'font-editorial'
                      }`}
                    >
                      {f.sample}
                    </div>
                    <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{f.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="font-scale-range" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Tamanho global do texto
              </label>
              <input
                id="font-scale-range"
                type="range"
                min={0.9}
                max={1.25}
                step={0.05}
                value={preferences.fontScale ?? 1}
                onChange={(e) => {
                  onUpdatePreferences({ fontScale: Number(e.target.value) });
                }}
                className="w-full accent-gold-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>90%</span>
                <span>100%</span>
                <span>115%</span>
                <span>125%</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Espaçamento entre linhas</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['compacta', 'normal', 'ampla'] as LineHeightMode[]).map((lh) => (
                  <button
                    key={lh}
                    type="button"
                    onClick={() => {
                      onUpdatePreferences({ lineHeight: lh });
                      notify('Espaçamento salvo');
                    }}
                    className={`py-2 rounded-xl border text-xs font-medium capitalize cursor-pointer ${
                      (preferences.lineHeight ?? 'normal') === lh
                        ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {lh}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 p-3">
            <p className="text-[11px] text-slate-400 mb-0.5">Prévia ao vivo</p>
            <p className="font-editorial text-sm">
              “Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho.” — Salmo 119:105
            </p>
          </div>
        </div>
      </section>

      {/* 2. Popovers e Aprendizado Inteligente */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold-600 dark:text-gold-300" />
          <h2 className="font-editorial text-xl font-semibold">Estudo, popovers e som</h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Versículos clicáveis (popover)</div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Toque em qualquer referência bíblica para abrir o texto na sua tradução preferida.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.scripturePopovers}
              aria-label="Ativar ou desativar popovers de versículos"
              onClick={() => handleToggle('scripturePopovers')}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                preferences.scripturePopovers ? 'bg-navy-900 dark:bg-gold-400' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  preferences.scripturePopovers ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Explicação de termos e palavras difíceis</div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Destaca palavras menos comuns (ex.: graça, exegese, koinonia) com popover explicativo.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.glossaryPopovers}
              aria-label="Ativar ou desativar popovers de termos difíceis"
              onClick={() => handleToggle('glossaryPopovers')}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                preferences.glossaryPopovers ? 'bg-navy-900 dark:bg-gold-400' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  preferences.glossaryPopovers ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium inline-flex items-center gap-1.5">
                {preferences.soundEffects ? <Volume2 className="w-4 h-4 text-gold-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                Efeitos sonoros de feedback e conquistas
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sons suaves ao acertar, concluir lições, usar “Não sei” e ganhar conquistas.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.soundEffects}
              aria-label="Ativar ou desativar efeitos sonoros"
              onClick={() => handleToggle('soundEffects')}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                preferences.soundEffects ? 'bg-navy-900 dark:bg-gold-400' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  preferences.soundEffects ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Cidades e personagens clicáveis</div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Toque em cidades (ex.: Jerusalém, Éfeso) ou personagens para abrir detalhes e ir direto ao Atlas ou Enciclopédia.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.entityPopovers ?? true}
              aria-label="Ativar ou desativar popovers de cidades e personagens"
              onClick={() => handleToggle('entityPopovers')}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                (preferences.entityPopovers ?? true) ? 'bg-navy-900 dark:bg-gold-400' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  (preferences.entityPopovers ?? true) ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Palavras originais (grego e hebraico) clicáveis</div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Destaca termos como Ágape, Logos, Charis, Shalom e Ruach com grafia original e pronúncia ao clicar.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.originalWordPopovers ?? true}
              aria-label="Ativar ou desativar popovers de palavras originais"
              onClick={() => handleToggle('originalWordPopovers')}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                (preferences.originalWordPopovers ?? true) ? 'bg-navy-900 dark:bg-gold-400' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  (preferences.originalWordPopovers ?? true) ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Mostrar tela de recompensa automaticamente</div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Se desativado, as conquistas e XP conquistados ficam guardados no botão Recompensas na barra superior para você abrir quando quiser.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.autoShowRewardModal ?? true}
              aria-label="Ativar ou desativar exibição automática do modal de recompensa"
              onClick={() => handleToggle('autoShowRewardModal')}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                (preferences.autoShowRewardModal ?? true) ? 'bg-navy-900 dark:bg-gold-400' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  (preferences.autoShowRewardModal ?? true) ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>

          <div className="py-3 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium">Lembretes periódicos com som suave</div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Controle o intervalo ou desative durante leituras, lições e quizzes.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.periodicReminders ?? true}
                aria-label="Ativar ou desativar lembretes periódicos"
                onClick={() => handleToggle('periodicReminders')}
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                  (preferences.periodicReminders ?? true) ? 'bg-navy-900 dark:bg-gold-400' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                    (preferences.periodicReminders ?? true) ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            {(preferences.periodicReminders ?? true) && (
              <div className="pl-2 space-y-2.5 border-l-2 border-gold-300 dark:border-gold-500/40">
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Intervalo entre lembretes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {([0, 5, 10, 20, 30, 60] as NotificationIntervalMinutes[]).map((mins) => {
                      const active = (preferences.reminderIntervalMinutes ?? 20) === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => {
                            onUpdatePreferences({ reminderIntervalMinutes: mins });
                            notify(mins === 0 ? 'Lembretes flutuantes pausados' : `Intervalo: ${mins} min`);
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                            active
                              ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {mins === 0 ? 'Desativado' : `${mins} min`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <div>
                    <div className="text-xs font-semibold">Modo silencioso em estudo focado</div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Não exibir notificações flutuantes enquanto lê a Bíblia, faz lições passo a passo ou responde quizzes.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={preferences.quietDuringReading ?? true}
                    aria-label="Ativar ou desativar modo silencioso em leitura"
                    onClick={() => handleToggle('quietDuringReading')}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                      (preferences.quietDuringReading ?? true) ? 'bg-navy-900 dark:bg-gold-400' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                        (preferences.quietDuringReading ?? true) ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Test Sound Buttons */}
        {preferences.soundEffects && (
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['page_turn', 'Virar página'],
                ['bookmark', 'Marcador'],
                ['draw', 'Sorteio'],
                ['prayer', 'Oração'],
                ['sparkle', 'Brilho'],
                ['lesson_complete', 'Recompensa'],
                ['notification', 'Lembrete'],
              ] as const
            ).map(([cue, label]) => (
              <button
                key={cue}
                type="button"
                onClick={() => playSoundCue(cue, true)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-navy-800 dark:text-gold-300 hover:border-gold-400 cursor-pointer transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 3. Ritmo Adaptativo das Lições */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gold-600 dark:text-gold-300" />
          <h2 className="font-editorial text-xl font-semibold">Ritmo das lições passo a passo</h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Status atual do algoritmo: <strong>{retention.label}</strong> ({retention.rate}% de retenção recente). {retention.reason}
        </p>

        <div className="grid sm:grid-cols-3 gap-2.5">
          {(
            [
              { id: 'auto', label: 'Automático', desc: 'Algoritmo adapta pelo seu desempenho' },
              { id: 'micro', label: 'Sempre Micro', desc: 'Lições bem curtas (2 min · 4 passos)' },
              { id: 'completa', label: 'Completas', desc: 'Inclui contexto e perspectiva (5 min)' },
            ] as Array<{ id: LessonPaceMode; label: string; desc: string }>
          ).map((opt) => {
            const active = preferences.lessonPace === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onUpdatePreferences({ lessonPace: opt.id });
                  playSoundCue('tap', preferences.soundEffects);
                  notify('Ritmo atualizado');
                }}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  active
                    ? 'border-gold-500 bg-gold-50 dark:bg-gold-500/15'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <div className="text-sm font-semibold">{opt.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Aparência e Leitura */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <h2 className="font-editorial text-xl font-semibold">Aparência e conforto visual</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Tema</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdatePreferences({ theme: 'light' })}
                className={`inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold ${
                  preferences.theme === 'light'
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <Sun className="w-3.5 h-3.5" /> Claro
              </button>
              <button
                type="button"
                onClick={() => onUpdatePreferences({ theme: 'dark' })}
                className={`inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold ${
                  preferences.theme === 'dark'
                    ? 'bg-gold-400 text-navy-950 border-gold-400'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <Moon className="w-3.5 h-3.5" /> Escuro
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Tom de papel (leitura)</label>
            <div className="grid grid-cols-2 gap-2">
              {(['padrao', 'sepia'] as PaperTone[]).map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => onUpdatePreferences({ paperTone: tone })}
                  className={`py-2.5 rounded-xl border text-xs font-semibold ${
                    preferences.paperTone === tone
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {tone === 'padrao' ? 'Padrão' : 'Sépia suave'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Densidade da interface</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['compacta', 'equilibrada', 'ampla'] as DensityMode[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onUpdatePreferences({ density: d })}
                  className={`py-2 rounded-xl border text-xs font-medium capitalize ${
                    preferences.density === d
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Meta diária (minutos)</label>
            <select
              value={profile.dailyMinutes}
              onChange={(e) => {
                onUpdateProfile({ dailyMinutes: Number(e.target.value) });
                notify('Meta diária salva');
              }}
              aria-label="Meta diária de estudo em minutos"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs font-medium"
            >
              <option value={5}>5 min / dia (leve)</option>
              <option value={10}>10 min / dia (constante)</option>
              <option value={15}>15 min / dia (recomendada)</option>
              <option value={25}>25 min / dia (dedicada)</option>
              <option value={40}>40 min / dia (intensa)</option>
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Versículos por slide no modo Carrossel da Bíblia
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {(
                [
                  { v: 1, label: '1' },
                  { v: 2, label: '2' },
                  { v: 3, label: '3' },
                  { v: 5, label: '5' },
                  { v: 0, label: 'Cap.' },
                ] as Array<{ v: VersesPerSlide; label: string }>
              ).map((opt) => {
                const active = (preferences.versesPerSlide ?? 1) === opt.v;
                return (
                  <button
                    key={opt.v}
                    type="button"
                    onClick={() => {
                      onUpdatePreferences({ versesPerSlide: opt.v });
                      playSoundCue('tap', preferences.soundEffects);
                      notify(opt.v === 0 ? 'Slide: capítulo inteiro' : `Slide: ${opt.v} versículo(s)`);
                    }}
                    className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      active
                        ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              Padrão recomendado: 1 versículo por vez, para ler com calma sem poluir a tela.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Dados locais */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 className="font-editorial text-lg font-semibold">Dados do dispositivo</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Todo o seu progresso, anotações e histórico ficam salvos apenas localmente neste aparelho.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Reiniciar progresso local
          </button>
        ) : (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800 space-y-2.5">
            <p className="text-xs text-rose-800 dark:text-rose-200 font-medium">
              Tem certeza? Isso apagará seu XP, conquistas e histórico local para começar do zero.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetAll();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Sim, apagar e reiniciar
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 5. Aplicativo, Conectividade e Conta */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-navy-900 dark:bg-gold-500/20 text-gold-300 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-lg sm:text-xl font-semibold leading-tight">
                Aplicativo, Conectividade e Conta
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Instalação na tela inicial, verificação de conexão e gerenciamento dos seus perfis
              </span>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold shrink-0 ${
              pwaSnapshot.isOnline
                ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
            }`}
          >
            {pwaSnapshot.isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{pwaSnapshot.isOnline ? 'Conectado' : 'Sem conexão'}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Versão Atual</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 block">
              {APP_VERSION_LABEL}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Modo de Uso</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
              {pwaSnapshot.isInstalled ? 'Aplicativo Instalado' : 'Navegador'}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Seu progresso e suas preferências ficam sincronizados com segurança na sua conta para que você continue de onde parou em qualquer dispositivo.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {onSwitchProfile && (
            <button
              type="button"
              onClick={onSwitchProfile}
              className="px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
            >
              Gerenciar / Trocar Perfil
            </button>
          )}
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
            >
              Sair da conta Google
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-slate-100 dark:border-slate-800">
          {pwa && (
            <PWAInstallButton
              snapshot={pwa.snapshot}
              isDismissedInCooldown={false}
              onInstall={pwa.promptInstall}
              variant="settings"
            />
          )}

          {pwa && pwa.snapshot.needRefresh && (
            <button
              type="button"
              onClick={() => void pwa.applyUpdate()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Aplicar nova atualização</span>
            </button>
          )}

          {pwa && (
            <button
              type="button"
              disabled={pwa.isCheckingConnectivity}
              onClick={async () => {
                const ok = await pwa.recheckConnectivity();
                notify(ok ? 'Conexão confirmada' : 'Sem conexão ativa');
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Wifi className={`w-3.5 h-3.5 text-gold-600 dark:text-gold-300 ${pwa.isCheckingConnectivity ? 'animate-pulse' : ''}`} />
              <span>{pwa.isCheckingConnectivity ? 'Verificando...' : 'Testar conexão'}</span>
            </button>
          )}

          {pwa && (
            <button
              type="button"
              onClick={() => void pwa.checkForUpdates()}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
              <span>Verificar atualizações</span>
            </button>
          )}
        </div>

        {pwa?.updateFeedback && (
          <p className="text-xs font-medium text-navy-800 dark:text-gold-300">
            {pwa.updateFeedback}
          </p>
        )}
      </section>

      {/* Atalho estritamente condicional para Administradores verificados */}
      {isAdmin && onOpenAdminPanel && (
        <section
          data-testid="settings-admin-entry"
          className="bg-white dark:bg-[#111C30] border border-gold-300/80 dark:border-gold-500/40 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-lg font-semibold leading-tight">
                Área Administrativa
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Dossiê técnico, arquitetura na nuvem e diagnóstico operacional restrito.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAdminPanel}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Abrir Painel Admin</span>
          </button>
        </section>
      )}

      {/* 6. Privacidade, Documentos Legais (LGPD) e Sobre */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-lg font-semibold">Sobre o Tevok &amp; Privacidade (LGPD)</h2>
          <span className="text-xs font-mono text-gold-700 dark:text-gold-300">
            Versão {APP_VERSION_LABEL}
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Tevok é o seu espaço de ensino teológico, estudo bíblico, oração e comunhão. Um nome nascido da união entre teologia, voz e foco — feito para quem busca aprofundar a fé com clareza, profundidade e conexão real todos os dias.
        </p>
        {(onOpenLegal || onOpenCookieSettings) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {onOpenLegal && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenLegal('termos')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
                >
                  Termos de Uso
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacidade')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
                >
                  Política de Privacidade
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('exclusao')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
                >
                  Exclusão de Conta e Dados
                </button>
              </>
            )}
            {onOpenCookieSettings && (
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
              >
                Preferências de Cookies
              </button>
            )}
          </div>
        )}
        <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
          {APP_COPYRIGHT_FULL}
        </p>
      </section>
    </div>
  );
};
