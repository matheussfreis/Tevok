import React from 'react';
import { Check, Eye, EyeOff, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import {
  EVANGELICAL_DENOMINATIONS,
  MAX_CUSTOM_RELIGIOUS_LABEL_LEN,
  RELIGIOUS_TRADITIONS,
  formatReligiousPreferenceLabel,
  type ReligiousDenominationId,
  type ReligiousPreference,
  type ReligiousTraditionId,
} from '../data/religiousTraditionsData';

interface ReligiousPreferenceSelectorProps {
  value: ReligiousPreference | null;
  onChange: (next: ReligiousPreference | null) => void;
  showVisibilityControl?: boolean;
  compact?: boolean;
}

/**
 * Optional, clean, non-redundant Christian tradition & denomination selector (v0.5.6).
 *
 * - Strictly optional (never blocks creation or navigation)
 * - Hierarchical: Primary Tradition -> Specific Evangelical Denomination when applicable
 * - Sensitive personal data notice (LGPD Art. 5º, II): private by default, editable & removable
 * - Never alters Tevok's central doctrine
 */
export const ReligiousPreferenceSelector: React.FC<ReligiousPreferenceSelectorProps> = ({
  value,
  onChange,
  showVisibilityControl = true,
  compact = false,
}) => {
  const activeTradition: ReligiousTraditionId | null = value?.traditionId ?? null;
  const activeDenomination: ReligiousDenominationId | null = value?.denominationId ?? null;
  const currentVisibility = value?.visibility ?? 'private';

  const selectTradition = (traditionId: ReligiousTraditionId) => {
    const nowIso = new Date().toISOString();
    if (traditionId === 'nao_informar') {
      onChange({
        traditionId: 'nao_informar',
        denominationId: null,
        visibility: 'private',
        updatedAtIso: nowIso,
      });
      return;
    }
    if (traditionId === 'evangelico') {
      onChange({
        traditionId: 'evangelico',
        denominationId: value?.traditionId === 'evangelico' ? value.denominationId ?? null : null,
        customLabel:
          value?.traditionId === 'evangelico' && value.denominationId === 'outra_denominacao'
            ? value.customLabel
            : undefined,
        visibility: currentVisibility,
        updatedAtIso: nowIso,
      });
      return;
    }
    onChange({
      traditionId,
      denominationId: null,
      customLabel: traditionId === 'outra' ? value?.customLabel : undefined,
      visibility: currentVisibility,
      updatedAtIso: nowIso,
    });
  };

  const selectDenomination = (denominationId: ReligiousDenominationId) => {
    onChange({
      traditionId: 'evangelico',
      denominationId,
      customLabel: denominationId === 'outra_denominacao' ? value?.customLabel : undefined,
      visibility: currentVisibility,
      updatedAtIso: new Date().toISOString(),
    });
  };

  const updateCustomLabel = (text: string) => {
    if (!value) return;
    onChange({
      ...value,
      customLabel: text.slice(0, MAX_CUSTOM_RELIGIOUS_LABEL_LEN),
      updatedAtIso: new Date().toISOString(),
    });
  };

  const toggleVisibility = (vis: 'private' | 'public') => {
    if (!value || value.traditionId === 'nao_informar') return;
    onChange({
      ...value,
      visibility: vis,
      updatedAtIso: new Date().toISOString(),
    });
  };

  const showCustomInput =
    activeTradition === 'outra' ||
    (activeTradition === 'evangelico' && activeDenomination === 'outra_denominacao');

  const summaryLabel = formatReligiousPreferenceLabel(value, { includeNotInformed: true });

  return (
    <div className="space-y-4" data-testid="religious-preference-selector">
      {/* Primary Tradition Tier */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-navy-950 dark:text-white">
            Tradição cristã <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span>
          </p>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              data-testid="clear-religious-preference-btn"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Remover escolha
            </button>
          )}
        </div>

        <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2'} gap-2`}>
          {RELIGIOUS_TRADITIONS.map((trad) => {
            const selected = activeTradition === trad.id;
            return (
              <button
                key={trad.id}
                type="button"
                data-testid={`tradition-option-${trad.id}`}
                onClick={() => selectTradition(trad.id)}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  selected
                    ? 'border-gold-500 bg-gold-500/12 dark:bg-gold-500/15 shadow-sm'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-gold-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-navy-950 dark:text-white">
                    {trad.label}
                  </span>
                  {selected && (
                    <span className="w-5 h-5 rounded-full bg-gold-500 text-navy-950 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {trad.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Specific Evangelical Denomination Tier (shown cleanly only when Evangélico is selected) */}
      {activeTradition === 'evangelico' && (
        <div className="space-y-2 rounded-2xl border border-gold-400/30 bg-gold-50/40 dark:bg-gold-500/[0.05] p-3.5">
          <div>
            <p className="text-xs font-semibold text-navy-950 dark:text-gold-200">
              Denominação específica <span className="font-normal text-slate-500 dark:text-slate-400">(opcional)</span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Escolha sua denominação para receber notas históricas e comparativas mais contextualizadas.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {EVANGELICAL_DENOMINATIONS.map((denom) => {
              const selected = activeDenomination === denom.id;
              return (
                <button
                  key={denom.id}
                  type="button"
                  data-testid={`denomination-option-${denom.id}`}
                  onClick={() => selectDenomination(denom.id)}
                  className={`text-left px-3 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                    selected
                      ? 'border-gold-500 bg-gold-500 text-navy-950 font-semibold shadow-sm'
                      : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1A2D] text-slate-700 dark:text-slate-200 hover:border-gold-400/50'
                  }`}
                >
                  <span className="truncate">{denom.shortLabel}</span>
                  {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional custom denomination/tradition text */}
      {showCustomInput && (
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-200">
            Qual denominação ou tradição? <span className="text-slate-400 font-normal">(opcional)</span>
          </label>
          <input
            type="text"
            value={value?.customLabel ?? ''}
            onChange={(e) => updateCustomLabel(e.target.value)}
            maxLength={MAX_CUSTOM_RELIGIOUS_LABEL_LEN}
            placeholder="Ex.: Congregacional, Anglicana, Igreja Bíblica..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0C1829] text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-gold-400/60"
          />
        </div>
      )}

      {/* Privacy & Visibility Control (LGPD Art. 5º, II) */}
      {showVisibilityControl && value && value.traditionId !== 'nao_informar' && (
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-navy-950 dark:text-white flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
              Privacidade desta informação
            </span>
            {summaryLabel && (
              <span className="text-[11px] font-medium text-gold-700 dark:text-gold-300 truncate max-w-[180px]">
                {summaryLabel}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => toggleVisibility('private')}
              className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                currentVisibility === 'private'
                  ? 'border-gold-500 bg-gold-500/12 text-navy-950 dark:text-white'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/5'
              }`}
            >
              <EyeOff className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold">Privada (padrão)</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Visível somente para você no seu perfil e estudos.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => toggleVisibility('public')}
              className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                currentVisibility === 'public'
                  ? 'border-gold-500 bg-gold-500/12 text-navy-950 dark:text-white'
                  : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/5'
              }`}
            >
              <Eye className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold">Pública no perfil</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Nunca entra automaticamente no ranking ou cartões compartilhados.
                </p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Doctrinal + LGPD reassurance footer */}
      <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] px-3.5 py-2.5 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0 mt-0.5" />
        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong className="font-semibold text-navy-950 dark:text-white">
            Privacidade e fidelidade bíblica:
          </strong>{' '}
          dado sensível protegido (LGPD), privado por padrão e editável a qualquer momento. A
          doutrina bíblica central do Tevok permanece inalterada; sua tradição apenas contextualiza
          perspectivas cristãs históricas quando houver divergências relevantes.
        </p>
      </div>
    </div>
  );
};
