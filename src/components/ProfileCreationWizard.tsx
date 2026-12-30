import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Loader2,
  UserPlus,
  X,
} from 'lucide-react';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import { TranslationId } from '../types/teolearn';
import { CreateProfileInput, PROFILE_AVATARS } from '../services/tevokRepository';
import { LegacyLocalSummary } from '../services/legacyMigration';
import {
  formatReligiousPreferenceLabel,
  type ReligiousPreference,
} from '../data/religiousTraditionsData';
import { isSafeHttpsPhotoUrl, type ProfilePhotoDraft } from '../utils/profilePhoto';
import { ProfileAvatar } from './ProfileAvatar';
import { ProfilePhotoEditor } from './ProfilePhotoEditor';
import { ReligiousPreferenceSelector } from './ReligiousPreferenceSelector';
import { TranslationDescriptionExpander } from './TranslationDescriptionExpander';
import { ModalShell } from './ui/ModalShell';
import { InteractiveIconButton } from './ui/InteractiveIconButton';

interface ProfileCreationWizardProps {
  initialName?: string;
  initialTranslation?: TranslationId;
  accountGooglePhotoUrl?: string | null;
  migrateMode?: boolean;
  legacyData?: LegacyLocalSummary | null;
  busy?: boolean;
  canClose?: boolean;
  onClose: () => void;
  onSubmit: (input: CreateProfileInput, useLegacyMigration?: boolean) => Promise<void>;
}

const FEATURED_TRANSLATION_IDS: TranslationId[] = ['kja', 'nvi', 'ntlh', 'arc', 'ara', 'nvt'];
const TOTAL_STEPS = 5;

const STEP_META = [
  {
    step: 1,
    title: 'Identidade e foto do perfil',
    subtitle: 'Informe seu nome e, se desejar, escolha uma foto de perfil ou mantenha o padrão neutro.',
  },
  {
    step: 2,
    title: 'Tradição cristã (opcional)',
    subtitle:
      'Ajuda a contextualizar perspectivas cristãs históricas em temas específicos, sem alterar a doutrina do Tevok.',
  },
  {
    step: 3,
    title: 'Seu ritmo diário',
    subtitle: 'Defina uma meta leve que caiba na sua rotina — você pode mudar depois.',
  },
  {
    step: 4,
    title: 'Tradução bíblica padrão',
    subtitle: 'A KJA já vem pronta como padrão. Escolha a leitura mais confortável para você.',
  },
  {
    step: 5,
    title: 'Tudo pronto para começar',
    subtitle: 'Revise suas escolhas e finalize a criação do seu perfil na nuvem.',
  },
] as const;

export const ProfileCreationWizard: React.FC<ProfileCreationWizardProps> = ({
  initialName = '',
  initialTranslation = 'kja',
  accountGooglePhotoUrl = null,
  migrateMode = false,
  legacyData = null,
  busy = false,
  canClose = true,
  onClose,
  onSubmit,
}) => {
  const validGooglePhoto = isSafeHttpsPhotoUrl(accountGooglePhotoUrl)
    ? accountGooglePhotoUrl.trim()
    : null;

  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState(initialName);
  const [photoDraft, setPhotoDraft] = useState<ProfilePhotoDraft>({
    source: validGooglePhoto ? 'google' : 'none',
    googlePhotoUrl: validGooglePhoto ?? undefined,
    customPhotoDataUrl: null,
    rankingThumbDataUrl: null,
    showPhotoInRanking: false,
  });
  const [religiousPreference, setReligiousPreference] = useState<ReligiousPreference | null>(null);
  const [dailyMinutes, setDailyMinutes] = useState<number>(15);
  const [translation, setTranslation] = useState<TranslationId>(initialTranslation);
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  const [expandedTranslations, setExpandedTranslations] = useState<Record<string, boolean>>({});

  const toggleTranslationDescription = (id: TranslationId) => {
    setExpandedTranslations((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const featuredTranslations = useMemo(
    () =>
      FEATURED_TRANSLATION_IDS.map((id) => ALL_TRANSLATIONS.find((t) => t.id === id)).filter(
        (t): t is (typeof ALL_TRANSLATIONS)[number] => Boolean(t),
      ),
    [],
  );

  const otherTranslations = useMemo(
    () => ALL_TRANSLATIONS.filter((t) => !FEATURED_TRANSLATION_IDS.includes(t.id)),
    [],
  );

  const activeTranslationMeta = useMemo(
    () => ALL_TRANSLATIONS.find((t) => t.id === translation) ?? ALL_TRANSLATIONS[0],
    [translation],
  );

  const previewPhotoUrl =
    photoDraft.source === 'upload'
      ? photoDraft.customPhotoDataUrl ?? null
      : photoDraft.source === 'google'
      ? photoDraft.googlePhotoUrl ?? validGooglePhoto
      : null;

  const traditionSummary = formatReligiousPreferenceLabel(religiousPreference, {
    includeNotInformed: true,
  });

  const trimmedName = name.trim();
  const canAdvance = step === 1 ? trimmedName.length >= 2 : true;
  const currentMeta = STEP_META[step - 1] ?? STEP_META[0];

  const handleConfirm = async () => {
    if (!trimmedName || busy) return;
    await onSubmit(
      {
        displayName: trimmedName,
        avatarId: PROFILE_AVATARS[0].id,
        defaultTranslation: translation,
        dailyMinutes,
        photoDraft,
        religiousPreference,
      },
      migrateMode,
    );
  };

  return (
    <ModalShell
      open
      onClose={canClose ? onClose : () => {}}
      bare
      tone="navy"
      maxWidthClass="max-w-lg"
      minZIndex={115}
      dismissDisabled={!canClose || busy}
      closeOnBackdrop={canClose && !busy}
      testId="create-profile-wizard"
      ariaLabel={migrateMode ? 'Migrar perfil' : 'Novo perfil'}
    >
      {/* Top Progress Bar & Header */}
      <div className="px-5 pt-4 pb-3 border-b border-white/10 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <UserPlus className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium tabular-nums">
              {migrateMode ? 'Migrar perfil' : 'Novo perfil'} · Etapa {step} de {TOTAL_STEPS}
            </span>
          </div>
          {canClose && (
            <InteractiveIconButton
              label="Fechar criação de perfil"
              tooltipPlacement="bottom"
              onClick={onClose}
              disabled={busy}
              className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </InteractiveIconButton>
          )}
        </div>

        {/* Discreet 5-step segmented indicator */}
        <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
          {STEP_META.map((item) => (
            <div
              key={item.step}
              className={`h-1 rounded-full transition-all duration-300 ${
                item.step <= step ? 'bg-amber-400' : 'bg-white/12'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Focused Step Body */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5">
          <div key={step} className="space-y-4 animate-teolearn-fade">
            <div className="space-y-1">
              <h2
                id="wizard-step-title"
                className="font-editorial text-xl font-bold text-white leading-tight"
              >
                {currentMeta.title}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {currentMeta.subtitle}
              </p>
            </div>

            {/* STEP 1: Name & Real Profile Photo */}
            {step === 1 && (
              <div className="space-y-4 pt-1">
                <div className="space-y-1.5">
                  <label
                    htmlFor="wizard-profile-name"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Nome do perfil
                  </label>
                  <input
                    id="wizard-profile-name"
                    data-testid="wizard-name-input"
                    type="text"
                    required
                    maxLength={60}
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && canAdvance) {
                        e.preventDefault();
                        setStep(2);
                      }
                    }}
                    placeholder="Ex.: Matheus, Ana ou Estudo Familiar"
                    className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#0B1424] border border-white/15 focus:border-amber-400 outline-none text-sm text-white placeholder:text-slate-500 transition-colors"
                  />
                  {name.length > 0 && trimmedName.length < 2 && (
                    <p className="text-[11px] text-amber-300">
                      Digite pelo menos 2 caracteres para continuar.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-200">
                    Foto de perfil <span className="font-normal text-slate-400">(opcional)</span>
                  </span>
                  <div className="dark">
                    <ProfilePhotoEditor
                      draft={photoDraft}
                      displayName={trimmedName}
                      accountGooglePhotoUrl={validGooglePhoto}
                      onChange={setPhotoDraft}
                      showRankingToggle
                      compact
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Optional Christian Tradition / Denomination */}
            {step === 2 && (
              <div className="pt-1 dark">
                <ReligiousPreferenceSelector
                  value={religiousPreference}
                  onChange={setReligiousPreference}
                  showVisibilityControl
                  compact
                />
              </div>
            )}

            {/* STEP 3: Daily Pace */}
            {step === 3 && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { mins: 10, desc: 'Leitura leve e prática' },
                    { mins: 15, desc: 'Equilíbrio ideal diário' },
                    { mins: 20, desc: 'Estudo e quiz consistentes' },
                    { mins: 30, desc: 'Aprofundamento contínuo' },
                  ].map((opt) => {
                    const selected = dailyMinutes === opt.mins;
                    return (
                      <button
                        key={opt.mins}
                        type="button"
                        onClick={() => setDailyMinutes(opt.mins)}
                        aria-pressed={selected}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer space-y-0.5 ${
                          selected
                            ? 'bg-amber-400/15 border-amber-400 text-white'
                            : 'bg-[#0B1424] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-base font-bold font-mono tabular-nums text-white">
                            {opt.mins} min
                          </span>
                          {selected && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-slate-400 leading-snug">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 4: Bible Translation */}
            {step === 4 && (
              <div className="space-y-3 pt-1">
                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {(showAllTranslations
                    ? [...featuredTranslations, ...otherTranslations]
                    : featuredTranslations
                  ).map((tr) => {
                    const selected = translation === tr.id;
                    const isExpanded = Boolean(expandedTranslations[tr.id]);
                    return (
                      <div
                        key={tr.id}
                        role="radio"
                        aria-checked={selected}
                        tabIndex={0}
                        onClick={() => setTranslation(tr.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setTranslation(tr.id);
                          }
                        }}
                        className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                          selected
                            ? 'bg-amber-400/12 border-amber-400 text-white'
                            : 'bg-[#0B1424] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs leading-snug">
                            <span className="font-bold text-white">{tr.short}</span>
                            <span className="text-slate-300 font-medium">{tr.label}</span>
                            {tr.id === 'kja' && (
                              <span className="text-amber-300 font-semibold">· Padrão</span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 leading-snug">
                            {tr.style}
                          </div>
                          <TranslationDescriptionExpander
                            text={tr.description}
                            expanded={isExpanded}
                            onToggle={() => toggleTranslationDescription(tr.id)}
                            className="text-xs text-slate-300 leading-relaxed"
                            buttonClassName="text-[11px] font-medium text-amber-300 hover:text-amber-200"
                          />
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full shrink-0 mt-0.5 border flex items-center justify-center ${
                            selected
                              ? 'bg-amber-400 border-amber-400 text-[#0C1829]'
                              : 'border-slate-500'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllTranslations((v) => !v)}
                  className="w-full py-2 text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>
                    {showAllTranslations
                      ? 'Mostrar apenas as 6 principais'
                      : `Ver todas as ${ALL_TRANSLATIONS.length} traduções`}
                  </span>
                </button>
              </div>
            )}

            {/* STEP 5: Summary */}
            {step === 5 && (
              <div className="space-y-3 pt-1">
                <div className="rounded-xl bg-[#0B1424] border border-white/10 p-4 flex items-center gap-3.5">
                  <ProfileAvatar
                    photoUrl={previewPhotoUrl}
                    displayName={trimmedName}
                    size="lg"
                    ring
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="font-editorial text-lg font-bold text-white leading-snug break-words">
                      {trimmedName}
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed">
                      {dailyMinutes} min/dia · {activeTranslationMeta.short} ({activeTranslationMeta.style})
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Tradição cristã: {traditionSummary ?? 'Não informada (opcional)'} · Foto no ranking:{' '}
                      {photoDraft.showPhotoInRanking ? 'Ativada' : 'Oculta'}
                    </div>
                  </div>
                </div>

                {migrateMode && legacyData?.hasLegacyData && (
                  <div className="rounded-xl bg-emerald-950/45 border border-emerald-500/35 p-3 text-xs text-emerald-200 flex items-start gap-2 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      Serão migrados <strong>{legacyData.xp} XP</strong> e{' '}
                      <strong>{legacyData.totalRecords} registros</strong> do dispositivo com
                      verificação automática na nuvem.
                    </span>
                  </div>
                )}

                <p className="text-xs text-slate-400 leading-relaxed">
                  Seu histórico, anotações e desafios ficarão isolados neste perfil e sincronizados com sua conta Google.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Step Controls */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-[#0D1729] flex items-center justify-between gap-3 shrink-0">
          {step > 1 ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
          ) : canClose ? (
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-40"
            >
              Cancelar
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            {step === 2 && !religiousPreference && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setStep(3)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                Pular por agora
              </button>
            )}

            {step < TOTAL_STEPS ? (
              <button
                type="button"
                data-testid="wizard-next-btn"
                disabled={!canAdvance || busy}
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>Continuar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                data-testid="submit-create-profile-btn"
                disabled={busy || !trimmedName}
                onClick={() => void handleConfirm()}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                {busy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <>
                    <span>{migrateMode ? 'Migrar e entrar' : 'Criar e começar'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
    </ModalShell>
  );
};
