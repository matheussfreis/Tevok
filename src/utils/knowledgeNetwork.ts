import { ATLAS_LOCATIONS } from '../data/atlasData';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import { BIBLICAL_CIVILIZATIONS } from '../data/civilizationsData';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { LAB_STUDIES } from '../data/bibleLabData';
import { ALL_OT_STUDIES } from '../data/otStudies';
import { ALL_COMPARATIVE_PERSPECTIVES } from '../data/theologicalPerspectivesExtra';
import type { ModuleId } from '../types/teolearn';
import { normalizeSearchText } from './textSearch';

export interface KnowledgeLink {
  id: string;
  targetModule: ModuleId;
  targetId: string;
  kindLabel: string;
  title: string;
  subtitle: string;
}

/**
 * Tevok v0.4.0 — Unified Contextual Knowledge Network.
 * Resolves REAL cross-module connections directly from central repositories
 * (Characters, Terms, Atlas, World Civilizations, OT Studies, Lab, Perspectives)
 * with zero duplicated entities and zero decorative dead links.
 */
export function buildContextualKnowledgeLinks(query: {
  entityName: string;
  refsText?: string;
  maxPerModule?: number;
}): KnowledgeLink[] {
  const norm = normalizeSearchText(query.entityName);
  if (!norm || norm.length < 3) return [];
  const normRefs = normalizeSearchText(query.refsText ?? '');
  const limit = query.maxPerModule ?? 2;
  const links: KnowledgeLink[] = [];
  const seen = new Set<string>();

  const push = (link: KnowledgeLink) => {
    const key = `${link.targetModule}:${link.targetId}`;
    if (seen.has(key)) return;
    seen.add(key);
    links.push(link);
  };

  let count = 0;
  for (const ch of BIBLICAL_CHARACTERS) {
    if (count >= limit) break;
    const hay = normalizeSearchText(`${ch.name} ${ch.epithet} ${ch.keyRefs} ${ch.summary}`);
    if (hay.includes(norm)) {
      push({
        id: `kn-ch-${ch.id}`,
        targetModule: 'personagens',
        targetId: ch.id,
        kindLabel: 'Personagem',
        title: ch.name,
        subtitle: ch.epithet,
      });
      count++;
    }
  }

  count = 0;
  for (const term of GLOSSARY_TERMS) {
    if (count >= limit) break;
    const hay = normalizeSearchText(`${term.term} ${term.shortDef} ${term.biblicalExample ?? ''}`);
    if (hay.includes(norm)) {
      const termId = term.id ?? term.term;
      push({
        id: `kn-term-${termId}`,
        targetModule: 'termos',
        targetId: termId,
        kindLabel: 'Glossário',
        title: term.term,
        subtitle: term.category ?? 'Glossário bíblico',
      });
      count++;
    }
  }

  count = 0;
  for (const place of ATLAS_LOCATIONS) {
    if (count >= limit) break;
    const hay = normalizeSearchText(`${place.name} ${place.refs} ${place.events.join(' ')}`);
    if (hay.includes(norm) || (normRefs && normRefs.includes(normalizeSearchText(place.name)))) {
      push({
        id: `kn-atlas-${place.id}`,
        targetModule: 'atlas',
        targetId: place.id,
        kindLabel: 'Atlas',
        title: place.name,
        subtitle: place.region,
      });
      count++;
    }
  }

  count = 0;
  for (const civ of BIBLICAL_CIVILIZATIONS) {
    if (count >= 1) break;
    const hay = normalizeSearchText(`${civ.name} ${civ.bibleConnection} ${civ.summary}`);
    if (hay.includes(norm)) {
      push({
        id: `kn-civ-${civ.id}`,
        targetModule: 'mundo',
        targetId: civ.id,
        kindLabel: 'Mundo Bíblico',
        title: civ.name,
        subtitle: civ.period,
      });
      count++;
    }
  }

  count = 0;
  for (const study of ALL_OT_STUDIES) {
    if (count >= limit) break;
    const hay = normalizeSearchText(`${study.title} ${study.bookName} ${study.keyRef} ${study.description}`);
    if (hay.includes(norm)) {
      push({
        id: `kn-ot-${study.id}`,
        targetModule: 'escola_at',
        targetId: study.bookId,
        kindLabel: 'Escola AT',
        title: `${study.bookName}: ${study.title}`,
        subtitle: study.keyRef,
      });
      count++;
    }
  }

  count = 0;
  for (const lab of LAB_STUDIES) {
    if (count >= limit) break;
    const hay = normalizeSearchText(`${lab.title} ${lab.reference} ${lab.summary}`);
    if (hay.includes(norm)) {
      push({
        id: `kn-lab-${lab.id}`,
        targetModule: 'laboratorio',
        targetId: lab.id,
        kindLabel: 'Laboratório',
        title: lab.title,
        subtitle: lab.reference,
      });
      count++;
    }
  }

  count = 0;
  for (const p of ALL_COMPARATIVE_PERSPECTIVES) {
    if (count >= limit) break;
    const hay = normalizeSearchText(`${p.topic} ${p.introduction} ${p.refs}`);
    if (hay.includes(norm)) {
      push({
        id: `kn-persp-${p.id}`,
        targetModule: 'teologia',
        targetId: p.id,
        kindLabel: 'Perspectivas',
        title: p.topic,
        subtitle: p.category,
      });
      count++;
    }
  }

  return links;
}

export function getKnowledgeNetworkStats() {
  return {
    characters: BIBLICAL_CHARACTERS.length,
    glossaryTerms: GLOSSARY_TERMS.length,
    atlasLocations: ATLAS_LOCATIONS.length,
    civilizations: BIBLICAL_CIVILIZATIONS.length,
    otStudies: ALL_OT_STUDIES.length,
    labStudies: LAB_STUDIES.length,
    perspectives: ALL_COMPARATIVE_PERSPECTIVES.length,
  };
}
