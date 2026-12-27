import React, { useMemo } from 'react';
import { ArrowUpRight, Network } from 'lucide-react';
import type { ModuleId } from '../types/teolearn';
import { buildContextualKnowledgeLinks } from '../utils/knowledgeNetwork';

interface KnowledgeNetworkPanelProps {
  entityName: string;
  refsText?: string;
  title?: string;
  onNavigate?: (targetModule: ModuleId, targetId: string) => void;
}

/**
 * Reusable contextual knowledge graph panel connecting any Character, Term,
 * Atlas Location, or World entity to real destination modules with zero duplication.
 */
export const KnowledgeNetworkPanel: React.FC<KnowledgeNetworkPanelProps> = ({
  entityName,
  refsText,
  title = 'Rede de Conhecimento Contextual',
  onNavigate,
}) => {
  const links = useMemo(
    () => buildContextualKnowledgeLinks({ entityName, refsText, maxPerModule: 2 }),
    [entityName, refsText],
  );

  if (links.length === 0) return null;

  return (
    <section className="p-4 rounded-2xl bg-[#0C1829]/80 border border-gold-500/25 space-y-3 overflow-hidden">
      <div className="flex flex-wrap items-center gap-2">
        <Network className="w-4 h-4 text-gold-400 shrink-0" />
        <h3 className="font-editorial text-sm font-semibold text-white">{title}</h3>
        <span className="ml-auto font-mono text-[11px] text-slate-400">{links.length} conexões reais</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {links.map((link) => (
          <button
            key={link.id}
            type="button"
            disabled={!onNavigate}
            onClick={() => onNavigate?.(link.targetModule, link.targetId)}
            className="w-full min-w-0 overflow-hidden text-left p-2.5 rounded-xl bg-navy-900/90 border border-white/10 hover:border-gold-400/50 transition flex items-start justify-between gap-2 disabled:cursor-default cursor-pointer"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-gold-300">
                {link.kindLabel}
              </div>
              <div className="text-xs font-semibold text-white truncate">{link.title}</div>
              <div className="text-[11px] text-slate-400 truncate">{link.subtitle}</div>
            </div>
            {onNavigate && <ArrowUpRight className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />}
          </button>
        ))}
      </div>
    </section>
  );
};
