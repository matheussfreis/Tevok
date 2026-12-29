import React, { useEffect, useState } from 'react';
import {
  Cookie,
  Database,
  FileText,
  Scale,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { APP_COPYRIGHT_FULL, APP_INSTITUTIONAL_DESCRIPTION, APP_NAME } from '../config/appMeta';
import { CONSENT_VERSION, SERVICE_CONSENT_CLASSIFICATION } from '../services/cookieConsent';

export type LegalTabId = 'termos' | 'privacidade' | 'cookies' | 'exclusao' | 'transparencia';

interface LegalModalProps {
  open: boolean;
  initialTab?: LegalTabId;
  onClose: () => void;
  onOpenCookieSettings?: () => void;
}

const LEGAL_TABS: Array<{
  id: LegalTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'termos', label: 'Termos de Uso', icon: FileText },
  { id: 'privacidade', label: 'Privacidade (LGPD)', icon: ShieldCheck },
  { id: 'cookies', label: 'Cookies', icon: Cookie },
  { id: 'exclusao', label: 'Exclusão de Dados', icon: Trash2 },
  { id: 'transparencia', label: 'Transparência', icon: Database },
];

export const LegalModal: React.FC<LegalModalProps> = ({
  open,
  initialTab = 'privacidade',
  onClose,
  onOpenCookieSettings,
}) => {
  const [activeTab, setActiveTab] = useState<LegalTabId>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('teolearn-modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('teolearn-modal-open');
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      data-testid="legal-modal"
      className="fixed inset-0 z-[120] bg-navy-950/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
    >
      <div className="bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[92dvh] flex flex-col shadow-2xl overflow-hidden animate-teolearn-modal">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2.5 bg-white/95 dark:bg-[#111C30]/95 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0C1829] text-amber-400 flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 id="legal-modal-title" className="font-editorial text-base sm:text-lg font-bold truncate">
                Central Jurídica e Privacidade · {APP_NAME}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Versão documental {CONSENT_VERSION} · Referência LGPD (Lei nº 13.709/2018) e Marco Civil
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar documentos legais"
            className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1627] flex items-center gap-1.5 overflow-x-auto shrink-0">
          {LEGAL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`legal-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0C1829] text-amber-300 dark:bg-amber-400 dark:text-[#0C1829]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 sm:px-6 py-5 space-y-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {/* Honest Legal Disclaimer Banner */}
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-600/40 p-3.5 text-xs text-amber-950 dark:text-amber-200">
            <strong>Aviso de Transparência Jurídica:</strong> Os textos abaixo foram elaborados com rigor técnico e alinhamento estrutural à LGPD (Lei nº 13.709/2018), ao Marco Civil da Internet (Lei nº 12.965/2014) e ao Código de Defesa do Consumidor (quando aplicável), mas <strong>não substituem revisão e aprovação por profissional jurídico habilitado</strong> antes de operação comercial pública em larga escala.
          </div>

          {activeTab === 'termos' && (
            <section className="space-y-3.5">
              <h3 className="font-editorial text-lg font-bold text-slate-900 dark:text-white">
                Termos de Uso do {APP_NAME}
              </h3>
              <p>{APP_INSTITUTIONAL_DESCRIPTION}</p>
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">1. Acesso e Conta Google</h4>
                <p>
                  O uso do {APP_NAME} ocorre em ambiente online mediante autenticação obrigatória via Google (Firebase Authentication) com endereço de e-mail verificado. Cada conta Google pode manter até <strong>3 (três) perfis independentes</strong>, destinados exclusivamente ao uso pessoal ou familiar autorizado pelo titular da conta.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">2. Uso Adequado e Conduta</h4>
                <p>
                  O usuário compromete-se a utilizar a plataforma de forma lícita, ética e respeitosa, sendo vedado tentar burlar regras de segurança, automatizar acessos abusivos, acessar contas ou perfis de terceiros, manipular indevidamente pontuações ou comprometer a disponibilidade do serviço.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">3. Propriedade Intelectual e Traduções Bíblicas</h4>
                <p>
                  A marca {APP_NAME}, sua interface Navy &amp; Gold, código-fonte, lições pedagógicas, quizzes, estudos e materiais autorais pertencem ao projeto {APP_NAME}. Os textos bíblicos carregados sob demanda pertencem aos seus respectivos detentores e licenças públicas/editoriais de origem.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">4. Disponibilidade e Alterações</h4>
                <p>
                  O {APP_NAME} é um aplicativo conectado em evolução contínua (estágio Alpha). Recursos, currículos e estes Termos podem ser atualizados com registro de versão e aviso ao usuário.
                </p>
              </div>
            </section>
          )}

          {activeTab === 'privacidade' && (
            <section className="space-y-3.5">
              <h3 className="font-editorial text-lg font-bold text-slate-900 dark:text-white">
                Política de Privacidade e Proteção de Dados (LGPD)
              </h3>
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">1. Dados Coletados e Minimização</h4>
                <p>
                  Seguindo o princípio da necessidade (Art. 6º, III da LGPD), coletamos apenas o estritamente indispensável para oferecer sua experiência personalizada de ensino bíblico:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Identificação Google:</strong> UID único do Firebase Auth, nome exibido, foto de perfil (opcional) e e-mail verificado (isolado em subcoleção privada de acesso exclusivo ao titular).</li>
                  <li><strong>Dados dos Perfis (até 3 por conta):</strong> nome escolhido para cada perfil, avatar, preferências de leitura/acessibilidade, tradução preferida, progresso de estudo, histórico de quizzes, revisões, conquistas, anotações bíblicas, diário espiritual e esboços de sermão.</li>
                  <li><strong>Registros Técnicos de Segurança:</strong> data/hora de último acesso, status de migração local→nuvem e eventos mínimos de segurança (criação/exclusão de perfil e consentimento).</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">
                  2. Dados Pessoais Sensíveis — Convicção Religiosa (Art. 5º, II e Art. 11 da LGPD)
                </h4>
                <p>
                  Por ser uma plataforma cristã de ensino teológico, estudo bíblico e oração, o uso do {APP_NAME} e os registros voluntários inseridos pelo usuário (como orações registradas, diário espiritual e esboços de estudo) podem revelar <strong>convicção religiosa</strong>, classificada como dado pessoal sensível pela LGPD.
                </p>
                <p>
                  O tratamento desses dados ocorre <strong>exclusivamente com o consentimento específico e destacado do titular</strong> ao criar sua conta e seus perfis, estritamente para viabilizar as funcionalidades educacionais solicitadas. <strong>Não vendemos, não compartilhamos com anunciantes e não utilizamos dados religiosos para perfilamento publicitário.</strong>
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">3. Crianças e Adolescentes (Art. 14 da LGPD)</h4>
                <p>
                  A criação de conta Google no {APP_NAME} destina-se a maiores de 18 anos ou adolescentes/crianças devidamente assistidos e autorizados por pais ou responsáveis legais, que podem gerenciar os perfis familiares (até 3 perfis) sob sua conta principal e excluí-los a qualquer momento.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">4. Armazenamento, Segurança e Transferência Internacional</h4>
                <p>
                  Os dados são armazenados no <strong>Google Firebase (Authentication e Cloud Firestore)</strong> com criptografia em trânsito (HTTPS/TLS) e em repouso fornecida pela infraestrutura Google Cloud, protegidos por Regras de Segurança restritivas por UID (`request.auth.uid`) e isolamento de subcoleções. A hospedagem da interface web ocorre na <strong>Vercel</strong>.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">5. Direitos do Titular (Art. 18 da LGPD)</h4>
                <p>
                  Você pode, a qualquer momento: confirmar a existência de tratamento, acessar e exportar seus dados (JSON de backup no Perfil), corrigir informações cadastrais, revogar consentimentos de cookies opcionais, excluir perfis individuais ou excluir integralmente sua conta e todos os dados vinculados.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Canal do Encarregado de Proteção de Dados (DPO) / Suporte de Privacidade: <strong>privacidade@tevok.app</strong> (substituir pelo canal oficial definitivo antes da publicação comercial).
                </p>
              </div>
            </section>
          )}

          {activeTab === 'cookies' && (
            <section className="space-y-3.5">
              <h3 className="font-editorial text-lg font-bold text-slate-900 dark:text-white">
                Política de Cookies e Armazenamento Técnico
              </h3>
              <p>
                O {APP_NAME} adota uma abordagem minimalista e transparente para cookies e armazenamento do navegador:
              </p>
              <div className="space-y-2.5">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    1. Essenciais (sempre ativos)
                  </div>
                  <p className="mt-1">
                    Necessários ao funcionamento e à segurança: autenticação Google (Firebase Auth), persistência no Cloud Firestore, proteção contra abuso (Firebase App Check quando ativado), fila temporária criptografada em IndexedDB, cache público das Bíblias e registro da sua escolha de consentimento.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    2. Analíticos (opcional · desativado por padrão)
                  </div>
                  <p className="mt-1">
                    Não utilizado atualmente. Nenhuma ferramenta de análise ou telemetria de uso é carregada antes da sua autorização explícita.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    3. Marketing (opcional · desativado por padrão)
                  </div>
                  <p className="mt-1">
                    Não utilizado. O {APP_NAME} não exibe anúncios, não usa pixels de rastreamento nem compartilha dados para perfilamento publicitário.
                  </p>
                </div>
              </div>
              <div className="space-y-1.5 pt-1">
                <h4 className="font-semibold text-slate-900 dark:text-white text-xs">
                  Classificação dos serviços Google, Firebase e navegador
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  {SERVICE_CONSENT_CLASSIFICATION.map((entry) => (
                    <div
                      key={entry.service}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800"
                    >
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {entry.service}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">
                        Categoria:{' '}
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {entry.category === 'essential'
                            ? 'Essencial'
                            : entry.category === 'analytics'
                            ? 'Analítico (opcional)'
                            : 'Marketing (opcional)'}
                        </span>{' '}
                        · {entry.activeNow ? 'Ativo' : 'Não carregado'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {onOpenCookieSettings && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCookieSettings();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C1829] dark:bg-amber-400 text-white dark:text-[#0C1829] text-xs font-semibold cursor-pointer"
                >
                  <Cookie className="w-4 h-4" />
                  <span>Gerenciar minhas preferências de cookies</span>
                </button>
              )}
            </section>
          )}

          {activeTab === 'exclusao' && (
            <section className="space-y-3.5">
              <h3 className="font-editorial text-lg font-bold text-slate-900 dark:text-white">
                Política de Exclusão de Perfis, Conta e Dados
              </h3>
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">1. Exclusão de Perfil Individual</h4>
                <p>
                  Na tela de seleção e gerenciamento de perfis, você pode excluir qualquer um dos seus perfis (até 3 por conta) de forma independente. O processo exige confirmação explícita (ciência de irreversibilidade + digitação do nome do perfil). Todos os dados daquele perfil (progresso, quizzes, biblioteca pessoal, anotações e sermões) são removidos em cascata do Cloud Firestore sem afetar os demais perfis da conta.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">2. Exclusão Completa da Conta Google no {APP_NAME}</h4>
                <p>
                  Você pode excluir integralmente sua conta no {APP_NAME} pela tela de Gerenciamento de Perfis ou em Configurações. Por segurança, o sistema solicita reautenticação recente com sua conta Google, remove todos os perfis, subcoleções de estudo, registros privados (PII, log de migração e eventos de segurança) e o documento principal da conta no Cloud Firestore, encerrando em seguida o registro de autenticação no Firebase Authentication.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-slate-900 dark:text-white">3. Prazo e Irreversibilidade</h4>
                <p>
                  A exclusão no Cloud Firestore e no Firebase Authentication ocorre de forma imediata e definitiva após a confirmação. Recomendamos exportar um backup JSON no módulo de Perfil caso deseje manter cópia pessoal antes de excluir seus dados.
                </p>
              </div>
            </section>
          )}

          {activeTab === 'transparencia' && (
            <section className="space-y-3.5">
              <h3 className="font-editorial text-lg font-bold text-slate-900 dark:text-white">
                Transparência sobre Tratamento e Armazenamento de Dados
              </h3>
              <ul className="space-y-2.5">
                <li className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800">
                  <strong>Fonte oficial de verdade (Cloud Firestore):</strong> contas, até 3 perfis independentes, XP, ranks, conquistas, histórico de leituras, quizzes, revisões, anotações, marcadores, favoritos, diário espiritual, sermões e preferências de estudo são armazenados exclusivamente na nuvem, sob regras de acesso restritas ao seu UID autenticado.
                </li>
                <li className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800">
                  <strong>Fim do localStorage para dados do usuário:</strong> o {APP_NAME} não utiliza mais <code>localStorage</code> para armazenar perfil, progresso ou anotações. Dados legados encontrados em dispositivos anteriores passam por migração assistida com verificação de integridade na nuvem antes de serem removidos do navegador.
                </li>
                <li className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800">
                  <strong>Uso seguro de IndexedDB:</strong> utilizado exclusivamente para (1) cache técnico de textos bíblicos públicos baixados sob demanda e (2) fila temporária de proteção de dados pendentes de sincronização durante falhas de conexão, criptografada com Web Crypto API (AES-GCM 256 bits), vinculada à sua conta e perfil, sem nunca armazenar credenciais ou tokens.
                </li>
              </ul>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1627] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">{APP_COPYRIGHT_FULL}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0C1829] dark:bg-amber-400 text-white dark:text-[#0C1829] text-xs font-semibold cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
