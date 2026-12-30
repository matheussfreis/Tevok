import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { MANAGED_MODULES } from '../../config/adminModules';
import { ALL_ACHIEVEMENTS } from '../../data/achievementsData';
import { ALL_COLLECTIBLES } from '../../data/collectiblesRegistry';
import { ALL_FORMATION_TOPICS } from '../../data/christianFormationData';
import { BOOKS_INFO } from '../../data/booksData';
import { ADMIN_REPORT_CATALOG } from '../../utils/adminExports';
import type { AdminAuditLogEntry, AdminUserDiagnosticRow } from '../../services/adminConfigService';

export interface AdminSearchTarget {
  tabId: string;
  label: string;
  subtitle: string;
  kind: string;
  selectUserUid?: string;
}

interface AdminGlobalSearchModalProps {
  open: boolean;
  users: AdminUserDiagnosticRow[];
  auditLogs: AdminAuditLogEntry[];
  onClose: () => void;
  onSelectTarget: (target: AdminSearchTarget) => void;
}

export const AdminGlobalSearchModal: React.FC<AdminGlobalSearchModalProps> = ({
  open,
  users,
  auditLogs,
  onClose,
  onSelectTarget,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo<AdminSearchTarget[]>(() => {
    const q = query.trim().toLowerCase();
    const out: AdminSearchTarget[] = [];

    const STRATEGIC_AREAS: AdminSearchTarget[] = [
      {
        tabId: 'confiabilidade',
        label: 'Confiabilidade de Dados (7 Dimensões)',
        subtitle: 'Integridade de eventos v2, consistência, cobertura histórica, frescor e amostras',
        kind: 'Auditoria',
      },
      {
        tabId: 'saude_firebase',
        label: 'Saúde Técnica & Firebase (Auditoria 7 Colunas)',
        subtitle: 'Telemetria de sessão, tabela 7 colunas P0-P4, guia App Check gratuito e Android',
        kind: 'Inteligência',
      },
      {
        tabId: 'financeiro',
        label: 'Central Financeira & Despesas',
        subtitle: 'Despesas manuais (BRL/USD), orçamento mensal/anual e custo por MAU',
        kind: 'Financeiro',
      },
      {
        tabId: 'simuladores',
        label: 'Simuladores (Crescimento, Infra & Cenários)',
        subtitle: 'Projeções isoladas de 3/6/12/24 meses sem impacto em produção',
        kind: 'Simulador',
      },
      {
        tabId: 'monetizacao',
        label: 'Simulador de Monetização & Break-Even',
        subtitle: 'Planos mensal/anual, taxas de loja, receita líquida e ponto de equilíbrio',
        kind: 'Simulador',
      },
      {
        tabId: 'roadmap',
        label: 'Roadmap Estratégico (9 Frentes)',
        subtitle: 'Infraestrutura, Firebase, Android, Segurança, LGPD, Monetização e Lançamento',
        kind: 'Planejamento',
      },
      {
        tabId: 'gestao_bugs',
        label: 'Reportes de Bugs & Triagem Técnica',
        subtitle: 'Fila de problemas reportados, status, prioridades, notas internas e tempo médio de resolução',
        kind: 'Qualidade',
      },
      {
        tabId: 'central_suporte',
        label: 'Central de Suporte Assíncrono',
        subtitle: 'Chamados de usuários, atendimento multi-atendente, avaliação pós-conclusão e notas internas',
        kind: 'Suporte',
      },
      {
        tabId: 'avaliacoes_app',
        label: 'Avaliações Gerais do Aplicativo (0–5)',
        subtitle: 'Nota média, distribuição, motivos positivos/críticos, comentários e taxa de participação',
        kind: 'Qualidade',
      },
      {
        tabId: 'relatorios_exportacoes',
        label: 'Exportar Pacote para Análise com ChatGPT (.zip)',
        subtitle: 'Dossiê executivo PDF + XLSX + JSON + CSVs + metodologia + prompt pronto',
        kind: 'Exportação',
      },
    ];

    if (!q) {
      for (const area of STRATEGIC_AREAS.slice(0, 4)) {
        out.push(area);
      }
      for (const r of ADMIN_REPORT_CATALOG.slice(0, 3)) {
        out.push({
          tabId: 'relatorios_exportacoes',
          label: r.title,
          subtitle: r.description,
          kind: 'Relatório',
        });
      }
      for (const m of MANAGED_MODULES.slice(0, 3)) {
        out.push({
          tabId: 'modulos',
          label: m.name,
          subtitle: m.description,
          kind: 'Módulo',
        });
      }
      return out;
    }

    for (const area of STRATEGIC_AREAS) {
      if (
        area.label.toLowerCase().includes(q) ||
        area.subtitle.toLowerCase().includes(q) ||
        area.tabId.toLowerCase().includes(q)
      ) {
        out.push(area);
      }
    }

    for (const u of users) {
      if (
        u.displayName.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
      ) {
        out.push({
          tabId: 'usuarios',
          label: u.displayName,
          subtitle: `Handle TVK-${u.uid.slice(0, 6).toUpperCase()} · ${u.accountStatus === 'suspended' ? 'Suspenso' : 'Ativo'}`,
          kind: 'Usuário',
          selectUserUid: u.uid,
        });
      }
      if (out.length >= 24) break;
    }

    for (const m of MANAGED_MODULES) {
      if (m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)) {
        out.push({
          tabId: 'modulos',
          label: m.name,
          subtitle: `${m.category} · ${m.essential ? 'Essencial' : 'Gerenciável'}`,
          kind: 'Módulo',
        });
      }
    }

    for (const a of ALL_ACHIEVEMENTS) {
      if (a.title.toLowerCase().includes(q) || a.id.toLowerCase().includes(q)) {
        out.push({
          tabId: 'conquistas_xp',
          label: a.title,
          subtitle: `${a.category} · +${a.xpReward} XP`,
          kind: 'Conquista',
        });
      }
      if (out.length >= 30) break;
    }

    for (const b of BOOKS_INFO) {
      if (b.name.toLowerCase().includes(q)) {
        out.push({
          tabId: 'conteudos',
          label: b.name,
          subtitle: `${b.testament} · ${b.group} · ${b.chaptersCount} caps`,
          kind: 'Livro',
        });
      }
    }

    for (const t of ALL_FORMATION_TOPICS) {
      if (t.title.toLowerCase().includes(q)) {
        out.push({
          tabId: 'tarefas_jornadas',
          label: t.title,
          subtitle: `Formação Cristã · ${t.categoryId}`,
          kind: 'Formação',
        });
      }
    }

    for (const c of ALL_COLLECTIBLES) {
      if (c.title.toLowerCase().includes(q)) {
        out.push({
          tabId: 'colecionaveis',
          label: c.title,
          subtitle: c.categoryId,
          kind: 'Colecionável',
        });
      }
      if (out.length >= 36) break;
    }

    for (const r of ADMIN_REPORT_CATALOG) {
      if (r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)) {
        out.push({
          tabId: 'relatorios_exportacoes',
          label: r.title,
          subtitle: r.description,
          kind: 'Relatório',
        });
      }
    }

    for (const l of auditLogs) {
      if (l.summary.toLowerCase().includes(q) || l.action.toLowerCase().includes(q)) {
        out.push({
          tabId: 'logs_auditoria',
          label: l.action,
          subtitle: l.summary,
          kind: 'Auditoria',
        });
      }
      if (out.length >= 40) break;
    }

    return out.slice(0, 20);
  }, [query, users, auditLogs]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-[#08101C]/75 backdrop-blur-xs flex items-start justify-center pt-14 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Busca Global Administrativa"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0E1D33] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0C1829]">
          <Search className="w-4 h-4 text-[#C89E3C] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar usuários, módulos, 340 conquistas, 66 livros, colecionáveis, logs ou relatórios..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar busca"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[62dvh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {results.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Nenhum item encontrado para “{query}”.
            </div>
          ) : (
            results.map((item, i) => (
              <button
                key={`${item.kind}-${item.label}-${i}`}
                type="button"
                onClick={() => {
                  onSelectTarget(item);
                  onClose();
                }}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#C89E3C]/15 text-[#8E6A18] dark:text-[#DFB858] text-[10px] font-semibold">
                      {item.kind}
                    </span>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {item.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};
