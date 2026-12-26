import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Cloud,
  Compass,
  Download,
  Eye,
  FileText,
  Loader2,
  Moon,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import { computeRetentionProfile } from '../engine/adaptiveEngine';
import { playSoundCue } from '../engine/soundEffects';
import {
  APP_COPYRIGHT_FULL,
  APP_VERSION_LABEL,
  PWA_CACHE_SCHEMA_VERSION,
} from '../config/appMeta';
import { UsePwaResult } from '../hooks/usePWA';
import { InfoPopover } from './InfoPopover';
import { PWAInstallButton } from './PWAInstallButton';
import {
  buildTechnicalDossier,
  downloadAuditPdf,
} from '../utils/auditPdfGenerator';
import {
  createDefaultPwaSnapshot,
  getSwStatusLabel,
} from '../utils/pwaManager';
import { getCloudArchitectureSummary } from '../services/cloudArchitecture';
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
  const cloudSummary = getCloudArchitectureSummary();
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccessMessage, setPdfSuccessMessage] = useState('');
  const [showDossierModal, setShowDossierModal] = useState(false);

  const pwaSnapshot = pwa?.snapshot ?? createDefaultPwaSnapshot();
  const dossier = buildTechnicalDossier(state, pwaSnapshot);
  const { metrics } = dossier;

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      playSoundCue('tap', preferences.soundEffects);
      await new Promise((resolve) => setTimeout(resolve, 160));
      const fileName = downloadAuditPdf(state, pwaSnapshot);
      playSoundCue('lesson_complete', preferences.soundEffects);
      setPdfSuccessMessage(`PDF baixado: ${fileName}`);
      window.setTimeout(() => setPdfSuccessMessage(''), 4500);
    } catch (err) {
      console.error('Falha ao gerar PDF da auditoria:', err);
      notify('Erro ao gerar PDF');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  React.useEffect(() => {
    if (!showDossierModal) return;
    document.body.classList.add('teolearn-modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowDossierModal(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('teolearn-modal-open');
      document.removeEventListener('keydown', onKey);
    };
  }, [showDossierModal]);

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

      {/* 0. Tutorial rápido */}
      {onOpenTutorial && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h2 className="font-editorial text-lg font-semibold flex items-center gap-2">
              <Compass className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
              <span>Tutorial rápido do aplicativo</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Veja onde clicar e o que fazer em cada tela do Tevok.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTutorial}
            className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer shrink-0"
          >
            Abrir tutorial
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

      {/* 5a. Aplicativo Instalável (PWA), Conectividade e Preparação para Nuvem */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-navy-900 dark:bg-gold-500/20 text-gold-300 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-lg sm:text-xl font-semibold leading-tight">
                Aplicativo Instalável (PWA) e Conectividade
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Instalação em tela inicial, verificação real de conexão e preservação dos dados locais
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

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Versão Oficial</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 block">
              {pwaSnapshot.appVersion}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Esquema de Cache</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 block">
              {PWA_CACHE_SCHEMA_VERSION}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Modo de Execução</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
              {pwaSnapshot.isInstalled ? 'App Instalado' : 'Navegador'}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Bíblias em Cache (IDB)</span>
            <span className="font-mono font-semibold text-gold-700 dark:text-gold-300 block">
              {typeof pwaSnapshot.cachedTranslationsCount === 'number'
                ? `${pwaSnapshot.cachedTranslationsCount} / ${ALL_TRANSLATIONS.length}`
                : `Sob demanda (${ALL_TRANSLATIONS.length})`}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Service Worker: <strong>{getSwStatusLabel(pwaSnapshot.swStatus)}</strong>. O Tevok é uma aplicação online
          com autenticação Google e armazenamento centralizado no Cloud Firestore, mantendo instalação PWA,
          cache técnico sob demanda das 21 traduções bíblicas e fila criptografada (AES-GCM) para proteção de alterações durante falhas temporárias de conexão.
        </p>

        {/* Arquitetura Firebase ativa */}
        <div className="rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 dark:text-gold-300">
              <Cloud className="w-3.5 h-3.5" />
              <span>Firebase Authentication &amp; Cloud Firestore ativos</span>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              Sincronizado na nuvem
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Persistência oficial: <strong>{cloudSummary.activePersistence}</strong>. Cache público de textos bíblicos:{' '}
            <strong>{cloudSummary.publicBibleCache}</strong>.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {onSwitchProfile && (
              <button
                type="button"
                onClick={onSwitchProfile}
                className="px-3 py-1.5 rounded-lg bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
              >
                Gerenciar / Trocar Perfil
              </button>
            )}
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                Sair da conta Google
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
              <span>{pwa.isCheckingConnectivity ? 'Verificando...' : 'Testar conexão real'}</span>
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

      {/* 5b. Dossiê Técnico e Auditoria Completa em PDF */}
      <section className="bg-white dark:bg-[#111C30] border border-gold-300/80 dark:border-gold-500/40 rounded-2xl p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-lg sm:text-xl font-semibold leading-tight">
                Dossiê Técnico & Auditoria do Projeto
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Documentação dinâmica sincronizada com a versão {dossier.appVersion} · Emissão: {metrics.dateGenerated}
              </span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-gold-50 dark:bg-gold-500/15 border border-gold-200 dark:border-gold-500/30 text-gold-800 dark:text-gold-300 text-xs font-semibold shrink-0">
            PDF Oficial · v{dossier.appVersion}
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Baixe o Dossiê Técnico Oficial atualizado do <strong>{dossier.appName}</strong> em PDF (identidade Navy &amp; Gold).
          O documento é gerado dinamicamente a partir do estado real do código-fonte e do dispositivo, contemplando
          versionamento oficial (0–9), stack verificada, persistência local/IndexedDB, biblioteca bíblica, PWA,
          preparação para Vercel, testes automatizados e matriz transparente de conclusão dos módulos.
        </p>

        {/* Live snapshot preview chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Estudante</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
              {metrics.userName}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Rank Vigente</span>
            <span className="font-semibold text-gold-700 dark:text-gold-300 truncate block">
              Rank {metrics.rankNumber} · {metrics.rankTitle}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Pontos de XP</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 block">
              {metrics.xp.toLocaleString('pt-BR')} XP
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Versão Auditada</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 block">
              {APP_VERSION_LABEL}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={isGeneratingPdf}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-gold-400 dark:hover:bg-gold-500 text-white dark:text-navy-950 text-xs sm:text-sm font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Gerando PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>Baixar Dossiê Completo em PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowDossierModal(true)}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 dark:hover:border-gold-400 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
            <span>Visualizar Dossiê na Tela</span>
          </button>
        </div>

        {pdfSuccessMessage && (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-xl animate-teolearn-fade">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{pdfSuccessMessage}</span>
          </div>
        )}
      </section>

      {/* Modal de Prévia Dinâmica do Dossiê Técnico Oficial */}
      {showDossierModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-modal-title"
          className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div className="bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-teolearn-modal">
            {/* Header com botões fixos */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111C30]/95 backdrop-blur-sm shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 id="dossier-modal-title" className="font-editorial text-lg sm:text-xl font-semibold truncate">
                    Dossiê Técnico Oficial
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
                    {dossier.appName} · Versão {dossier.appVersion} · Emitido em {metrics.dateGenerated}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isGeneratingPdf}
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold shadow-xs cursor-pointer"
                >
                  {isGeneratingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">Baixar PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDossierModal(false)}
                  aria-label="Fechar prévia do dossiê"
                  className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Corpo dinâmico sincronizado com o gerador de PDF */}
            <div className="overflow-y-auto px-5 py-5 space-y-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {/* Card de Métricas do Dispositivo */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider block">
                  Métricas Reais do Aplicativo &amp; Dispositivo
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div><strong>Versão:</strong> {metrics.appVersion}</div>
                  <div><strong>Cache PWA:</strong> {metrics.cacheSchemaVersion}</div>
                  <div><strong>Conectividade:</strong> {metrics.isOnline ? 'Conectado' : 'Sem conexão'}</div>
                  <div><strong>Estudante:</strong> {metrics.userName}</div>
                  <div><strong>Rank Atual:</strong> Rank {metrics.rankNumber} ({metrics.rankTitle})</div>
                  <div><strong>XP Acumulado:</strong> {metrics.xp.toLocaleString('pt-BR')} XP</div>
                  <div><strong>Tradução Padrão:</strong> {metrics.defaultTranslationShort}</div>
                  <div><strong>Lições/Missões:</strong> {metrics.completedLessonsCount}</div>
                  <div><strong>Modo PWA:</strong> {metrics.isInstalledPwa ? 'Instalado' : 'Navegador'}</div>
                </div>
              </div>

              {/* Seções Dinâmicas */}
              <div className="space-y-3.5">
                {dossier.sections.map((section) => (
                  <article
                    key={section.number}
                    className="space-y-2 p-3.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800"
                  >
                    <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-gold-500 text-white text-[10px] flex items-center justify-center font-bold shrink-0">
                        {section.number}
                      </span>
                      <span>{section.title}</span>
                    </h3>
                    <ul className="space-y-1.5 text-xs">
                      {section.bullets.map((b) => (
                        <li key={b.label}>
                          <strong className="text-navy-900 dark:text-gold-200">{b.label}:</strong>{' '}
                          <span>{b.value}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}

                {/* Matriz Honesta de Conclusão por Módulo */}
                <article className="space-y-2.5 p-3.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800">
                  <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-gold-500 text-white text-[10px] flex items-center justify-center font-bold shrink-0">
                      {dossier.sections.length + 1}
                    </span>
                    <span>Estado de Conclusão por Módulo</span>
                  </h3>
                  <div className="space-y-2 text-xs">
                    {dossier.moduleMatrix.map((item) => (
                      <div
                        key={item.moduleName}
                        className="p-2.5 rounded-lg bg-white dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-slate-900 dark:text-white">{item.moduleName}</strong>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                              item.status === 'Implementado'
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                                : item.status === 'Em desenvolvimento'
                                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                                : item.status === 'Pendente' || item.status === 'Parcialmente implementado'
                                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.notes}</p>
                      </div>
                    ))}
                  </div>
                </article>

                {/* Histórico Resumido e Parecer */}
                <article className="space-y-2 p-3.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800">
                  <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-gold-500 text-white text-[10px] flex items-center justify-center font-bold shrink-0">
                      {dossier.sections.length + 2}
                    </span>
                    <span>Histórico Resumido e Parecer Técnico</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs">
                    {dossier.recentHistory.map((rel) => (
                      <li key={rel.version}>
                        <strong className="font-mono text-navy-900 dark:text-gold-200">
                          v{rel.version} ({rel.date}):
                        </strong>{' '}
                        <span>{rel.summary}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs pt-1 text-slate-600 dark:text-slate-300">{dossier.closingOpinion}</p>
                </article>
              </div>
            </div>

            {/* Footer do Modal */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1626] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {APP_COPYRIGHT_FULL}
              </span>
              <button
                type="button"
                disabled={isGeneratingPdf}
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer shadow-xs"
              >
                {isGeneratingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>Baixar Documento em PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Privacidade, Documentos Legais (LGPD) e Sobre */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-lg font-semibold">Sobre o Tevok &amp; Privacidade (LGPD)</h2>
          <span className="text-xs font-mono text-gold-700 dark:text-gold-300">
            Versão {APP_VERSION_LABEL} · Cache {PWA_CACHE_SCHEMA_VERSION}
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
