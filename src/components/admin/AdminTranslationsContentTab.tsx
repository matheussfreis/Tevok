import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Languages,
  Network,
  PauseCircle,
  PlayCircle,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { ALL_TRANSLATIONS } from '../../engine/bibleLibrary';
import { BOOKS_INFO } from '../../data/booksData';
import {
  ContentEditorialStatus,
  PublicAppConfig,
  savePublicAppConfig,
  TranslationMode,
} from '../../services/adminConfigService';
import { RuntimeLogEntry } from '../../services/runtimeLogger';
import { AdminPedagogyAuditTab } from '../AdminPedagogyAuditTab';
import { AdminV040ExpansionTab } from '../AdminV040ExpansionTab';

interface AdminTranslationsContentTabProps {
  mode: 'traducoes' | 'conteudos';
  actorUid: string | null;
  appConfig: PublicAppConfig;
  sessionLogs: RuntimeLogEntry[];
  canManageTranslations: boolean;
  canManageContent: boolean;
  onConfigSaved: (next: PublicAppConfig) => void;
  onAuditChanged: () => void;
}

const EDITORIAL_STATUS_OPTIONS: Array<{ id: ContentEditorialStatus; label: string; style: string }> = [
  { id: 'published', label: 'Publicado', style: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  { id: 'review', label: 'Em revisão', style: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' },
  { id: 'incomplete', label: 'Incompleto', style: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
  { id: 'disabled', label: 'Desativado', style: 'bg-rose-500/15 text-rose-700 dark:text-rose-300' },
];

const MANAGED_CONTENT_UNITS = [
  { key: 'escola_at_curriculo', label: 'Escola Bíblica — Antigo Testamento (39 livros · 298 estudos)' },
  { key: 'escola_nt_curriculo', label: 'Escola Bíblica — Novo Testamento (27 livros · 170 estudos)' },
  { key: 'estudos_rapidos', label: 'Estudos Rápidos (100 estudos · 50 AT + 50 NT)' },
  { key: 'formacao_crista_conteudo', label: 'Formação Cristã (10 jornadas · 49 temas)' },
  { key: 'laboratorio_biblico', label: 'Laboratório Bíblico (102 estudos únicos)' },
  { key: 'perspectivas_teologicas', label: 'Perspectivas Teológicas Comparativas' },
  { key: 'atlas_biblico', label: 'Atlas Bíblico (118 locais · 28 rotas)' },
  { key: 'mundo_biblico', label: 'Mundo Bíblico & Civilizações' },
  { key: 'dons_espirituais', label: 'Dons Espirituais & Mordomia (5 categorias)' },
  { key: 'proverbios_diarios', label: 'Provérbios do Dia (31 capítulos · 93 perspectivas)' },
  { key: 'glossario_termos', label: 'Glossário Teológico (161 termos)' },
  { key: 'personagens_biblicos', label: 'Personagens Bíblicos (120 perfis)' },
];

export const AdminTranslationsContentTab: React.FC<AdminTranslationsContentTabProps> = ({
  mode,
  actorUid,
  appConfig,
  sessionLogs,
  canManageTranslations,
  canManageContent,
  onConfigSaved,
  onAuditChanged,
}) => {
  const [reasonDraft, setReasonDraft] = useState(appConfig.translationBlockReason);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [contentSubTab, setContentSubTab] = useState<'governanca' | 'pedagogia' | 'expansao'>('governanca');
  const [contentNoteDraft, setContentNoteDraft] = useState('');

  const translationLogs = useMemo(
    () => sessionLogs.filter((l) => l.category === 'translation'),
    [sessionLogs],
  );

  const applyTranslationMode = async (nextMode: TranslationMode) => {
    if (!actorUid || !canManageTranslations) return;
    setSaving(true);
    setFeedback(null);
    const res = await savePublicAppConfig({
      actorUid,
      nextPartial: {
        translationMode: nextMode,
        translationsEnabled: nextMode === 'active',
        translationBlockReason: reasonDraft.trim() || appConfig.translationBlockReason,
      },
      auditMeta: {
        action: 'update_translation_mode',
        settingKey: 'translationMode',
        previousValue: appConfig.translationMode,
        nextValue: nextMode,
        category: 'translations',
        module: 'traducoes',
        summary: `Alterou governança de traduções de "${appConfig.translationMode}" para "${nextMode}".`,
      },
    });
    setSaving(false);
    if (res.ok) {
      onConfigSaved(res.config);
      onAuditChanged();
      setFeedback(`Modo de traduções atualizado para "${nextMode}".`);
    } else {
      setFeedback(`Erro ao salvar: ${res.error ?? 'permissão insuficiente'}`);
    }
  };

  const toggleScope = async (scopeKey: keyof PublicAppConfig['translationScopes'], label: string) => {
    if (!actorUid || !canManageTranslations) return;
    const prevVal = appConfig.translationScopes[scopeKey];
    const nextScopes = { ...appConfig.translationScopes, [scopeKey]: !prevVal };
    setSaving(true);
    const res = await savePublicAppConfig({
      actorUid,
      nextPartial: { translationScopes: nextScopes },
      auditMeta: {
        action: 'toggle_translation_scope',
        settingKey: `translationScopes.${scopeKey}`,
        previousValue: String(prevVal),
        nextValue: String(!prevVal),
        category: 'translations',
        module: 'traducoes',
        summary: `${!prevVal ? 'Liberou' : 'Pausou'} escopo remoto de traduções: ${label}.`,
      },
    });
    setSaving(false);
    if (res.ok) {
      onConfigSaved(res.config);
      onAuditChanged();
    }
  };

  const updateContentOverride = async (contentKey: string, label: string, status: ContentEditorialStatus) => {
    if (!actorUid || !canManageContent) return;
    setSaving(true);
    const nextOverrides = {
      ...(appConfig.contentStatusOverrides ?? {}),
      [contentKey]: {
        status,
        note: contentNoteDraft.trim().slice(0, 200) || undefined,
        reviewedByUid: actorUid,
        updatedAtIso: new Date().toISOString(),
      },
    };
    const res = await savePublicAppConfig({
      actorUid,
      nextPartial: { contentStatusOverrides: nextOverrides },
      auditMeta: {
        action: 'update_content_editorial_status',
        settingKey: `contentStatusOverrides.${contentKey}`,
        previousValue: appConfig.contentStatusOverrides?.[contentKey]?.status ?? 'published',
        nextValue: status,
        category: 'content',
        module: 'conteudos',
        summary: `Marcou "${label}" como "${status}".`,
      },
    });
    setSaving(false);
    if (res.ok) {
      onConfigSaved(res.config);
      onAuditChanged();
      setFeedback(`Status editorial de "${label}" salvo como "${status}".`);
    }
  };

  if (mode === 'traducoes') {
    const modeOptions: Array<{
      id: TranslationMode;
      label: string;
      desc: string;
      icon: React.ComponentType<{ className?: string }>;
    }> = [
      { id: 'active', label: 'Ativo', desc: 'Downloads remotos liberados normalmente.', icon: PlayCircle },
      { id: 'paused', label: 'Pausado', desc: 'Pausa temporária; traduções já em cache permanecem.', icon: PauseCircle },
      { id: 'blocked', label: 'Bloqueado', desc: 'Bloqueio estrito para novos downloads externos.', icon: ShieldAlert },
    ];

    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Languages className="w-5 h-5 text-[#C89E3C]" />
            Governança Independente de Traduções ({ALL_TRANSLATIONS.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Controle downloads remotos de traduções bíblicas de forma totalmente independente do modo de manutenção global. Textos já baixados no IndexedDB do estudante permanecem acessíveis.
          </p>
        </div>

        {feedback && (
          <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-3">
          {modeOptions.map((opt) => {
            const Icon = opt.icon;
            const selected = appConfig.translationMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={!canManageTranslations || saving}
                onClick={() => void applyTranslationMode(opt.id)}
                className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer disabled:opacity-60 ${
                  selected
                    ? 'border-[#C89E3C] bg-[#0C1829] text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] hover:border-[#C89E3C]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-bold flex items-center gap-1.5">
                    <Icon className={`w-4 h-4 ${selected ? 'text-[#DFB858]' : 'text-slate-500'}`} />
                    {opt.label}
                  </span>
                  {selected && (
                    <span className="px-2 py-0.5 rounded bg-[#C89E3C] text-[#08101C] text-[10px] font-bold">
                      Atual
                    </span>
                  )}
                </div>
                <p className={`text-xs ${selected ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Granular scopes */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Escopos Remotos de Tradução
          </h3>
          <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
            {[
              { key: 'bibleTexts' as const, label: 'Textos Bíblicos (Leitura)' },
              { key: 'terms' as const, label: 'Glossário & Referências' },
              { key: 'specificModules' as const, label: 'Módulos (Lab, Atlas, Escolas)' },
            ].map((sc) => {
              const on = appConfig.translationScopes[sc.key];
              return (
                <button
                  key={sc.key}
                  type="button"
                  disabled={!canManageTranslations || saving}
                  onClick={() => void toggleScope(sc.key, sc.label)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl border flex items-center justify-between gap-2 cursor-pointer ${
                    on
                      ? 'border-emerald-300 dark:border-emerald-700/60 bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-200'
                      : 'border-rose-300 dark:border-rose-700/60 bg-rose-50/70 dark:bg-rose-950/20 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  <span className="font-medium text-left">{sc.label}</span>
                  <span className="font-bold text-[10px] uppercase">{on ? 'Ativo' : 'Bloqueado'}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
              Mensagem exibida quando novos downloads estiverem pausados/bloqueados
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={reasonDraft}
                onChange={(e) => setReasonDraft(e.target.value)}
                maxLength={300}
                className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] text-xs"
              />
              <button
                type="button"
                disabled={!canManageTranslations || saving}
                onClick={() => void applyTranslationMode(appConfig.translationMode)}
                className="min-h-[40px] px-4 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Salvar mensagem
              </button>
            </div>
          </div>
        </section>

        {/* Catalog table */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Catálogo das 21 Traduções em Português
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
            {ALL_TRANSLATIONS.map((t) => (
              <div key={t.id} className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {t.short} · <span className="font-normal">{t.label}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">{t.style}</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                  appConfig.translationsEnabled
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}>
                  {appConfig.translationsEnabled ? 'Remoto OK' : 'Pausado'}
                </span>
              </div>
            ))}
          </div>
          {translationLogs.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Eventos de tradução nesta sessão ({translationLogs.length})
              </div>
              {translationLogs.slice(0, 6).map((l) => (
                <div key={l.id} className="text-[11px] font-mono text-slate-500 truncate">
                  [{l.severity}] {l.message}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ==================== CONTEÚDOS ====================
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#C89E3C]" />
            Gestão Editorial de Conteúdos ({BOOKS_INFO.length} Livros &amp; Expansões)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Controle editorial de status (Publicado, Em revisão, Incompleto, Desativado), auditoria curricular dos 66 livros e validação da base bíblica.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-1 gap-1">
          {[
            { id: 'governanca' as const, label: 'Status Editorial', icon: SlidersHorizontal },
            { id: 'pedagogia' as const, label: '66 Livros (Pedagogia)', icon: BookOpen },
            { id: 'expansao' as const, label: 'Expansão Educacional', icon: Network },
          ].map((st) => {
            const Icon = st.icon;
            const active = contentSubTab === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setContentSubTab(st.id)}
                className={`min-h-[34px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  active
                    ? 'bg-[#0C1829] text-[#DFB858]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {contentSubTab === 'governanca' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
              Observação editorial opcional (registrada ao alterar o status abaixo)
            </label>
            <input
              type="text"
              value={contentNoteDraft}
              onChange={(e) => setContentNoteDraft(e.target.value)}
              maxLength={200}
              placeholder="Ex.: Revisão de referências cruzadas concluída pela equipe editorial..."
              className="w-full min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] text-xs"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-3 text-xs">
            {MANAGED_CONTENT_UNITS.map((unit) => {
              const current = appConfig.contentStatusOverrides?.[unit.key]?.status ?? 'published';
              const note = appConfig.contentStatusOverrides?.[unit.key]?.note;
              const badge =
                EDITORIAL_STATUS_OPTIONS.find((o) => o.id === current) ?? EDITORIAL_STATUS_OPTIONS[0];
              return (
                <div
                  key={unit.key}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424] flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{unit.label}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${badge.style}`}>
                        {badge.label}
                      </span>
                    </div>
                    {note && (
                      <p className="text-[11px] text-slate-500 mt-1 italic">Nota: {note}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {EDITORIAL_STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!canManageContent || saving}
                        onClick={() => void updateContentOverride(unit.key, unit.label, opt.id)}
                        className={`min-h-[30px] px-2.5 rounded-lg border text-[11px] font-medium cursor-pointer disabled:opacity-50 ${
                          current === opt.id
                            ? 'border-[#C89E3C] bg-[#C89E3C]/15 text-[#8E6A18] dark:text-[#DFB858] font-semibold'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {contentSubTab === 'pedagogia' && <AdminPedagogyAuditTab />}
      {contentSubTab === 'expansao' && <AdminV040ExpansionTab />}
    </div>
  );
};
