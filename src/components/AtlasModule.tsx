import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  HelpCircle,
  Info,
  Layers,
  MapPin,
  Maximize2,
  Move,
  Route,
  Search,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ATLAS_LOCATION_BY_ID,
  ATLAS_LOCATIONS,
  ATLAS_ROUTES,
  AtlasCategory,
  AtlasCertainty,
  AtlasLocation,
  AtlasMacroRegion,
  AtlasPeriod,
} from '../data/atlasData';
import { ATLAS_CATEGORY_LABELS } from '../data/atlasExtra';
import {
  ATLAS_CATEGORY_OPTIONS,
  ATLAS_CERTAINTY_OPTIONS,
  ATLAS_MACRO_REGION_OPTIONS,
  ATLAS_PERIOD_OPTIONS,
  filterAtlasLocations,
  getCertaintyLabel,
  getCertaintyShortLabel,
  getLocationCategory,
  getLocationCertainty,
} from '../utils/atlasUtils';
import {
  getRelatedStudiesForAtlasPlace,
  resolveRelatedCharacters,
} from '../utils/bibleCrossRefs';
import { SavedContentItem, TranslationId } from '../types/teolearn';
import { type SaveContentInput } from '../utils/savedItems';
import {
  buildAtlasStudyCheck,
  classifyAtlasLocationCategory,
  makeStudyActionKey,
  STUDY_XP_RULES,
  type StudyRewardRequest,
} from '../utils/studyXp';
import { RichBibleText } from './RichBibleText';
import { StudyVerificationBar } from './StudyVerificationBar';

type MapViewPreset = 'completo' | 'mediterraneo' | 'terra_santa' | 'oriente';
type AtlasHeaderPanel = 'filters' | 'routes' | 'layers' | 'search' | 'info' | null;

const VIEW_BOXES: Record<MapViewPreset, { x: number; y: number; w: number; h: number; label: string }> = {
  completo: { x: 0, y: 0, w: 1000, h: 620, label: 'Mundo Bíblico' },
  terra_santa: { x: 516, y: 266, w: 124, h: 192, label: 'Terra Santa' },
  mediterraneo: { x: 20, y: 50, w: 620, h: 385, label: 'Mediterrâneo NT' },
  oriente: { x: 370, y: 110, w: 615, h: 470, label: 'Oriente e Egito AT' },
};

const HOLY_LAND_IDS = new Set([
  'tiro', 'sidom', 'damasco', 'cesareia_filipe', 'cafarnaum', 'magdala', 'galileia',
  'tiberiades', 'cana', 'nazare', 'cesareia_maritima', 'siquem', 'samaria', 'silo',
  'jope', 'jordao', 'emaus', 'jerico', 'jerusalem', 'betania', 'belem', 'qumran',
  'mar_morto', 'hebrom', 'berseba', 'moabe', 'edom', 'cades',
  'betel', 'da', 'megido', 'en_gedi', 'gaza', 'massada',
  'lida', 'betsaida', 'monte_carmelo', 'monte_nebo', 'petra', 'deserto_judeia',
  'monte_oliveiras', 'monte_moria', 'monte_gerizim', 'monte_ebal', 'monte_tabor',
  'monte_hermom', 'gibeao', 'laquis', 'jezreel', 'rama', 'asdode', 'gate',
  'sodoma', 'deserto_para',
]);

interface AtlasModuleProps {
  onBack: () => void;
  initialPlaceId?: string | null;
  visitedPlaceIds?: string[];
  rewardedActionIds?: string[];
  savedItems?: SavedContentItem[];
  translation?: TranslationId;
  scripturePopovers?: boolean;
  onVisitPlace?: (placeId: string) => void;
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
  onOpenCharacter?: (characterId: string) => void;
  onOpenBookStudies?: (bookId: string, studyId?: string) => void;
}

export const AtlasModule: React.FC<AtlasModuleProps> = ({
  onBack,
  initialPlaceId,
  visitedPlaceIds = [],
  rewardedActionIds = [],
  savedItems = [],
  translation = 'kja',
  scripturePopovers = true,
  onVisitPlace,
  onCompleteStudyReward,
  onOpenBibleChapter,
  onToggleSaveContent,
  onOpenCharacter,
  onOpenBookStudies,
}) => {
  const [selectedLocId, setSelectedLocId] = useState<string>(
    initialPlaceId && ATLAS_LOCATION_BY_ID[initialPlaceId] ? initialPlaceId : 'jerusalem'
  );
  const [activeRouteId, setActiveRouteId] = useState<string>('');
  const [viewPreset, setViewPreset] = useState<MapViewPreset>(
    initialPlaceId && HOLY_LAND_IDS.has(initialPlaceId) ? 'terra_santa' : 'completo'
  );
  const [zoomScale, setZoomScale] = useState<number>(initialPlaceId ? 1.25 : 1.1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
    moved: boolean;
  } | null>(null);
  const suppressPinClickRef = useRef(false);

  // Filters: period, macro-region, category, certainty, route testament, search
  const [periodFilter, setPeriodFilter] = useState<'all' | AtlasPeriod>('all');
  const [macroRegionFilter, setMacroRegionFilter] = useState<'all' | AtlasMacroRegion>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | AtlasCategory>('all');
  const [certaintyFilter, setCertaintyFilter] = useState<'all' | AtlasCertainty>('all');
  const [routeFilter, setRouteFilter] = useState<'ALL' | 'NT' | 'AT'>('ALL');
  const [query, setQuery] = useState('');
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const headerAreaRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Collapsible panels (at most one header panel open at a time)
  const [activeHeaderPanel, setActiveHeaderPanel] = useState<AtlasHeaderPanel>(null);
  const [showLocationsList, setShowLocationsList] = useState(false);

  // Cartographic layers
  const [showCitiesAT, setShowCitiesAT] = useState(true);
  const [showCitiesNT, setShowCitiesNT] = useState(true);
  const [showBorders, setShowBorders] = useState(true);
  const [showRoutes, setShowRoutes] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showRivers, setShowRivers] = useState(true);
  const [showRelief, setShowRelief] = useState(true);
  const [showUncertainOnly, setShowUncertainOnly] = useState(false);

  const visitedSet = useMemo(() => new Set(visitedPlaceIds), [visitedPlaceIds]);

  const toggleHeaderPanel = (panel: Exclude<AtlasHeaderPanel, null>) => {
    setActiveHeaderPanel((prev) => (prev === panel ? null : panel));
  };

  useEffect(() => {
    if (!activeHeaderPanel && !mobileDetailOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileDetailOpen) {
          setMobileDetailOpen(false);
        } else {
          setActiveHeaderPanel(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeHeaderPanel, mobileDetailOpen]);

  useEffect(() => {
    if (!activeHeaderPanel) return;
    const handlePointerDownOutside = (e: MouseEvent) => {
      if (headerAreaRef.current && !headerAreaRef.current.contains(e.target as Node)) {
        setActiveHeaderPanel(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDownOutside);
    return () => document.removeEventListener('mousedown', handlePointerDownOutside);
  }, [activeHeaderPanel]);

  useEffect(() => {
    if (activeHeaderPanel === 'search') {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
  }, [activeHeaderPanel]);

  useEffect(() => {
    if (initialPlaceId && ATLAS_LOCATION_BY_ID[initialPlaceId]) {
      setSelectedLocId(initialPlaceId);
      setViewPreset(HOLY_LAND_IDS.has(initialPlaceId) ? 'terra_santa' : 'completo');
      setZoomScale(1.25);
      setPanOffset({ x: 0, y: 0 });
      onVisitPlace?.(initialPlaceId);
    }
  }, [initialPlaceId]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedLoc = ATLAS_LOCATION_BY_ID[selectedLocId] ?? ATLAS_LOCATIONS[0];
  const activeRoute = activeRouteId ? ATLAS_ROUTES.find((r) => r.id === activeRouteId) ?? null : null;

  const selectPlace = (loc: AtlasLocation, openMobileSheet = false) => {
    if (suppressPinClickRef.current) return;
    setSelectedLocId(loc.id);
    onVisitPlace?.(loc.id);
    if (openMobileSheet && typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileDetailOpen(true);
    }
  };

  const centerOnSelected = () => {
    if (HOLY_LAND_IDS.has(selectedLoc.id)) {
      setViewPreset('terra_santa');
      setZoomScale(1.35);
    } else if (selectedLoc.x < 560) {
      setViewPreset('mediterraneo');
      setZoomScale(1.4);
    } else {
      setViewPreset('oriente');
      setZoomScale(1.4);
    }
    setPanOffset({ x: 0, y: 0 });
  };

  const filteredRoutes = useMemo(
    () => ATLAS_ROUTES.filter((r) => routeFilter === 'ALL' || r.testament === routeFilter),
    [routeFilter]
  );

  // Filtered locations honoring period, macro-region, category, certainty, AT/NT layers, uncertainty filter, and search
  const filteredPool = useMemo(
    () =>
      filterAtlasLocations(ATLAS_LOCATIONS, {
        period: periodFilter,
        macroRegion: macroRegionFilter,
        category: categoryFilter,
        certainty: certaintyFilter,
        showCitiesAT,
        showCitiesNT,
        showUncertainOnly,
        query,
      }),
    [periodFilter, macroRegionFilter, categoryFilter, certaintyFilter, showCitiesAT, showCitiesNT, showUncertainOnly, query]
  );

  // Dynamic viewBox with zoom & pan
  const vb = useMemo(() => {
    const base = VIEW_BOXES[viewPreset];
    const w = zoomScale === 1 ? base.w : base.w / zoomScale;
    const h = zoomScale === 1 ? base.h : base.h / zoomScale;
    const inBase =
      selectedLoc.x >= base.x &&
      selectedLoc.x <= base.x + base.w &&
      selectedLoc.y >= base.y &&
      selectedLoc.y <= base.y + base.h;
    const cx = zoomScale === 1 || !inBase ? base.x + base.w / 2 : selectedLoc.x;
    const cy = zoomScale === 1 || !inBase ? base.y + base.h / 2 : selectedLoc.y;
    const x = Math.max(0, Math.min(1000 - w, cx - w / 2 + panOffset.x));
    const y = Math.max(0, Math.min(620 - h, cy - h / 2 + panOffset.y));
    return { x, y, w, h, label: base.label };
  }, [viewPreset, zoomScale, selectedLoc.x, selectedLoc.y, panOffset.x, panOffset.y]);

  const handleWheelMap = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 4) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoomScale((z) => Math.max(1, Math.min(4, Number((z + delta).toFixed(2)))));
  };

  const handlePointerDownMap = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    suppressPinClickRef.current = false;
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: panOffset.x,
      startPanY: panOffset.y,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMoveMap = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const rect = mapContainerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const dxPx = e.clientX - drag.startClientX;
    const dyPx = e.clientY - drag.startClientY;
    if (!drag.moved && Math.hypot(dxPx, dyPx) > 6) {
      drag.moved = true;
      suppressPinClickRef.current = true;
    }
    if (!drag.moved) return;
    const svgDx = -(dxPx / rect.width) * vb.w;
    const svgDy = -(dyPx / rect.height) * vb.h;
    const maxPanX = Math.max(40, (1000 - vb.w) * 0.75);
    const maxPanY = Math.max(30, (620 - vb.h) * 0.75);
    setPanOffset({
      x: Math.max(-maxPanX, Math.min(maxPanX, drag.startPanX + svgDx)),
      y: Math.max(-maxPanY, Math.min(maxPanY, drag.startPanY + svgDy)),
    });
  };

  const handlePointerUpMap = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    const wasMoved = drag.moved;
    dragStateRef.current = null;
    setIsDragging(false);
    if (wasMoved) {
      window.setTimeout(() => {
        suppressPinClickRef.current = false;
      }, 60);
    }
  };

  const isClose = viewPreset === 'terra_santa' || vb.w < 260;

  // Smart pin visibility avoiding clutter in world view while preserving selected & filtered locations
  const visibleLocations = useMemo(() => {
    const hasSpecificFilter =
      periodFilter !== 'all' ||
      macroRegionFilter !== 'all' ||
      categoryFilter !== 'all' ||
      certaintyFilter !== 'all' ||
      showUncertainOnly ||
      query.trim().length > 0;
    const base = filteredPool.some((l) => l.id === selectedLoc.id)
      ? filteredPool
      : [selectedLoc, ...filteredPool];

    if (viewPreset === 'terra_santa') {
      return base.filter((l) => HOLY_LAND_IDS.has(l.id));
    }
    if (hasSpecificFilter || isClose) return base;

    return base.filter((l) => {
      if (l.id === selectedLoc.id) return true;
      if (showRoutes && activeRoute?.stops.includes(l.id)) return true;
      if (HOLY_LAND_IDS.has(l.id)) {
        return ['jerusalem', 'cafarnaum', 'samaria', 'siquem', 'belem', 'damasco', 'tiro', 'mar_morto', 'hebrom', 'berseba'].includes(l.id);
      }
      return true;
    });
  }, [filteredPool, selectedLoc, viewPreset, isClose, showRoutes, activeRoute, periodFilter, macroRegionFilter, categoryFilter, certaintyFilter, showUncertainOnly, query]);

  // Curved path segments for active route
  const routeSegments = useMemo(() => {
    if (!activeRoute) return [];
    const pts = activeRoute.stops
      .map((id) => ATLAS_LOCATION_BY_ID[id])
      .filter((l): l is AtlasLocation => Boolean(l));
    const segs: Array<{ d: string; key: string }> = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const curveOffset = Math.min(24, len * 0.12) * (i % 2 === 0 ? 1 : -1);
      const cx = mx - (dy / len) * curveOffset;
      const cy = my + (dx / len) * curveOffset;
      segs.push({
        key: `${a.id}-${b.id}-${i}`,
        d: `M ${a.x} ${a.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`,
      });
    }
    return segs;
  }, [activeRoute]);

  const stopIndex = activeRoute ? activeRoute.stops.indexOf(selectedLoc.id) : -1;
  const scaleFactor = vb.w / 1000;
  const pinR = (isSelected: boolean, inRoute: boolean, isMajor: boolean) =>
    (isSelected ? 9.5 : inRoute ? 6.6 : isMajor ? 5.2 : 3.9) * Math.max(0.24, scaleFactor * 1.02);
  const labelSize = Math.max(3.1, 10.6 * Math.max(0.28, scaleFactor));
  const strokeW = Math.max(0.45, 1.8 * scaleFactor);

  // Collision-free label visibility
  const labeledPinIds = useMemo(() => {
    const sorted = [...visibleLocations].sort((a, b) => {
      const score = (loc: AtlasLocation) =>
        (loc.id === selectedLoc.id ? 1000 : 0) +
        (activeRoute?.stops.includes(loc.id) ? 200 : 0) +
        (loc.importance === 'major' ? 50 : 0);
      return score(b) - score(a);
    });
    const minDx = vb.w * 0.082;
    const minDy = vb.h * 0.044;
    const placed: AtlasLocation[] = [];
    const ids = new Set<string>();
    for (const loc of sorted) {
      const inBounds =
        loc.x >= vb.x + vb.w * 0.025 &&
        loc.x <= vb.x + vb.w * 0.97 &&
        loc.y >= vb.y + vb.h * 0.035 &&
        loc.y <= vb.y + vb.h * 0.965;
      if (!inBounds) continue;
      const collides = placed.some(
        (p) => Math.abs(p.x - loc.x) < minDx && Math.abs(p.y - loc.y) < minDy
      );
      if (!collides || loc.id === selectedLoc.id) {
        placed.push(loc);
        ids.add(loc.id);
      }
    }
    return ids;
  }, [visibleLocations, selectedLoc.id, activeRoute, vb]);

  const renderLabelOffset = (loc: AtlasLocation) => {
    const d = Math.max(4.4, 11.8 * Math.max(0.34, scaleFactor));
    let align = loc.labelAlign ?? 'top';
    if (loc.x < vb.x + vb.w * 0.12 && align === 'left') align = 'right';
    if (loc.x > vb.x + vb.w * 0.88 && align === 'right') align = 'left';
    if (loc.y < vb.y + vb.h * 0.1 && align === 'top') align = 'bottom';
    if (loc.y > vb.y + vb.h * 0.9 && align === 'bottom') align = 'top';
    switch (align) {
      case 'left':
        return { dx: -d, dy: labelSize * 0.32, anchor: 'end' as const };
      case 'right':
        return { dx: d, dy: labelSize * 0.32, anchor: 'start' as const };
      case 'bottom':
        return { dx: 0, dy: d + labelSize * 0.72, anchor: 'middle' as const };
      case 'top':
      default:
        return { dx: 0, dy: -d * 0.85, anchor: 'middle' as const };
    }
  };

  const selectedCertainty = getLocationCertainty(selectedLoc);
  const selectedCategory = getLocationCategory(selectedLoc);
  const relatedCharacters = useMemo(
    () => resolveRelatedCharacters(selectedLoc.relatedCharacterIds),
    [selectedLoc.relatedCharacterIds]
  );
  const connectedLocations = useMemo(
    () =>
      (selectedLoc.connectedLocationIds ?? [])
        .map((id) => ATLAS_LOCATION_BY_ID[id])
        .filter((l): l is AtlasLocation => Boolean(l)),
    [selectedLoc.connectedLocationIds]
  );
  const relatedStudies = useMemo(
    () => getRelatedStudiesForAtlasPlace(selectedLoc.id).slice(0, 5),
    [selectedLoc.id]
  );

  const renderDetailContent = () => (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-gold-700 dark:text-gold-300">
        <MapPin className="w-3.5 h-3.5" />
        <span className="px-1.5 py-0.5 rounded bg-gold-50 dark:bg-gold-500/15 border border-gold-200/80 dark:border-gold-500/30 text-[10px] font-semibold">
          {ATLAS_CATEGORY_LABELS[selectedCategory]}
        </span>
        <span>·</span>
        <span>{selectedLoc.region}</span>
        <span>·</span>
        <span>{selectedLoc.testament}</span>
        {selectedLoc.modernHint && (
          <>
            <span>·</span>
            <span className="text-slate-500 dark:text-slate-400">{selectedLoc.modernHint}</span>
          </>
        )}
      </div>

      {selectedLoc.coordinates && (
        <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-slate-800 rounded-xl px-3 py-1.5 flex flex-wrap items-center justify-between gap-1">
          <span>
            {Math.abs(selectedLoc.coordinates.lat).toFixed(3)}°{selectedLoc.coordinates.lat >= 0 ? 'N' : 'S'},{' '}
            {Math.abs(selectedLoc.coordinates.lon).toFixed(3)}°{selectedLoc.coordinates.lon >= 0 ? 'E' : 'O'}
          </span>
          {selectedLoc.coordinates.note && (
            <span className="font-sans text-[10px] text-slate-500 dark:text-slate-400">
              {selectedLoc.coordinates.note}
            </span>
          )}
        </div>
      )}

      {/* Archaeological / Historical Certainty Banner */}
      <div
        className={`rounded-xl px-3 py-2 text-[11px] border flex items-start gap-2 ${
          selectedCertainty === 'debated'
            ? 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-300/80 dark:border-amber-700/60 text-amber-900 dark:text-amber-200'
            : selectedCertainty === 'probable'
            ? 'bg-sky-50/80 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/60 text-sky-900 dark:text-sky-200'
            : 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
        }`}
      >
        {selectedCertainty === 'debated' ? (
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
        ) : selectedCertainty === 'probable' ? (
          <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
        ) : (
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
        )}
        <div className="space-y-0.5">
          <div className="font-semibold">{getCertaintyLabel(selectedCertainty)}</div>
          {selectedLoc.certaintyNote && (
            <p className="opacity-90 leading-relaxed">{selectedLoc.certaintyNote}</p>
          )}
        </div>
      </div>

      {/* Historical Names */}
      {selectedLoc.historicalNames && selectedLoc.historicalNames.length > 0 && (
        <div className="text-xs text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-slate-800 rounded-xl px-3 py-2">
          <span className="font-semibold text-navy-900 dark:text-gold-300 mr-1.5">Nomes históricos:</span>
          <span>{selectedLoc.historicalNames.join(' · ')}</span>
        </div>
      )}

      {/* Disambiguation Note */}
      {selectedLoc.disambiguation && (
        <div className="text-xs text-slate-700 dark:text-slate-200 bg-navy-900/[0.04] dark:bg-gold-500/10 border border-navy-900/10 dark:border-gold-500/25 rounded-xl px-3 py-2 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-gold-700 dark:text-gold-300" />
          <p className="leading-relaxed">{selectedLoc.disambiguation}</p>
        </div>
      )}

      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
        {selectedLoc.description}
      </p>

      <div className="text-xs text-slate-700 dark:text-slate-200 bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/25 rounded-xl px-3 py-2">
        <strong className="text-gold-800 dark:text-gold-300 mr-1.5">Referências:</strong>
        <RichBibleText
          text={selectedLoc.refs}
          translation={translation}
          enableGlossary={false}
          enableScripture={scripturePopovers}
          onOpenBibleChapter={onOpenBibleChapter}
        />
      </div>

      {selectedLoc.biblicalImportance && (
        <div className="text-xs text-slate-700 dark:text-slate-200 bg-navy-50/70 dark:bg-white/[0.03] border border-navy-200/60 dark:border-slate-800 rounded-xl px-3 py-2">
          <div className="text-[11px] font-semibold text-navy-900 dark:text-gold-300 mb-0.5">
            Importância bíblica
          </div>
          <p className="leading-relaxed">{selectedLoc.biblicalImportance}</p>
        </div>
      )}

      {selectedLoc.archaeologyNote && (
        <div className="text-xs text-slate-700 dark:text-slate-200 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40 rounded-xl px-3 py-2">
          <div className="text-[11px] font-semibold text-amber-900 dark:text-amber-300 mb-0.5">
            Nota arqueológica documentada
          </div>
          <p className="leading-relaxed">{selectedLoc.archaeologyNote}</p>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Acontecimentos bíblicos
        </div>
        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
          {selectedLoc.events.map((ev) => (
            <li key={ev} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-500 mt-1.5 shrink-0" />
              <span>{ev}</span>
            </li>
          ))}
        </ul>
      </div>

      {relatedCharacters.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Users className="w-3 h-3" />
            Personagens associados
          </div>
          <div className="flex flex-wrap gap-1.5">
            {relatedCharacters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setMobileDetailOpen(false);
                  onOpenCharacter?.(ch.id);
                }}
                disabled={!onOpenCharacter}
                className="px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400 disabled:cursor-default cursor-pointer"
              >
                {ch.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {connectedLocations.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Lugares conectados
          </div>
          <div className="flex flex-wrap gap-1.5">
            {connectedLocations.map((cl) => (
              <button
                key={cl.id}
                type="button"
                onClick={() => selectPlace(cl, false)}
                className="px-2 py-1 rounded-lg text-[11px] font-medium bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/30 text-gold-900 dark:text-gold-200 hover:border-gold-500 cursor-pointer"
              >
                {cl.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {relatedStudies.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Estudos relacionados
          </div>
          <div className="space-y-1">
            {relatedStudies.map((st) => (
              <button
                key={st.id}
                type="button"
                disabled={!onOpenBookStudies}
                onClick={() => {
                  setMobileDetailOpen(false);
                  onOpenBookStudies?.(st.bookId, st.id);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950/60 hover:border-gold-400 text-[11px] flex items-center justify-between gap-2 disabled:cursor-default cursor-pointer"
              >
                <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                  {st.bookName}: {st.title}
                </span>
                <span className="text-[10px] text-gold-700 dark:text-gold-300 shrink-0">{st.keyRef}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {onCompleteStudyReward && (() => {
        const atlasCategory = classifyAtlasLocationCategory(selectedLoc);
        const actionKey = makeStudyActionKey(atlasCategory, selectedLoc.id);
        const isCompleted = rewardedActionIds.includes(actionKey);
        return (
          <StudyVerificationBar
            compact
            category={atlasCategory}
            itemId={selectedLoc.id}
            title={selectedLoc.name}
            xpAmount={STUDY_XP_RULES[atlasCategory].defaultXp}
            isCompleted={isCompleted}
            check={buildAtlasStudyCheck(selectedLoc)}
            onConfirmStudy={() =>
              onCompleteStudyReward({
                category: atlasCategory,
                itemId: selectedLoc.id,
                title: selectedLoc.name,
                subtitle: `${selectedLoc.region} · ${selectedLoc.testament}`,
                verified: true,
              })
            }
          />
        );
      })()}

      <div className="flex flex-wrap gap-2 pt-1">
        {onToggleSaveContent && (() => {
          const isSavedPlace = savedItems.some(
            (i) => i.category === 'lugar' && i.sourceId === selectedLoc.id
          );
          return (
            <button
              type="button"
              onClick={() =>
                onToggleSaveContent({
                  category: 'lugar',
                  sourceId: selectedLoc.id,
                  title: selectedLoc.name,
                  subtitle: `${selectedLoc.region} · ${selectedLoc.testament}`,
                  reference: selectedLoc.refs,
                  excerpt: selectedLoc.description,
                  moduleId: 'atlas',
                  targetId: selectedLoc.id,
                  chapterId: selectedLoc.chapterId,
                })
              }
              aria-pressed={isSavedPlace}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                isSavedPlace
                  ? 'bg-gold-50 dark:bg-gold-500/15 border-gold-400 text-gold-800 dark:text-gold-200'
                  : 'border-slate-200 dark:border-slate-700 hover:border-gold-400 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSavedPlace ? 'fill-current' : ''}`} />
              {isSavedPlace ? 'Salvo' : 'Salvar'}
            </button>
          );
        })()}
        <button
          type="button"
          onClick={() => {
            setMobileDetailOpen(false);
            centerOnSelected();
          }}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 cursor-pointer"
        >
          <Crosshair className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
          Centralizar
        </button>
        {selectedLoc.chapterId && onOpenBibleChapter && (
          <button
            type="button"
            onClick={() => {
              setMobileDetailOpen(false);
              onOpenBibleChapter(selectedLoc.chapterId!);
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Ler capítulo relacionado
          </button>
        )}
      </div>
    </div>
  );

  // Adaptive scale bar text
  const approxKm = Math.max(15, Math.round((vb.w / 1000) * 320));

  const hasActiveFilters =
    viewPreset !== 'completo' ||
    periodFilter !== 'all' ||
    macroRegionFilter !== 'all' ||
    categoryFilter !== 'all' ||
    certaintyFilter !== 'all';
  const hasActiveLayerFilter = showUncertainOnly || !showCitiesAT || !showCitiesNT;
  const hasSearchQuery = query.trim().length > 0;

  return (
    <div className="space-y-3 min-w-0 max-w-full overflow-x-clip">
      {/* Slim Single-Row Header + Contextual Icon Panels */}
      <div ref={headerAreaRef} className="relative space-y-2 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar"
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="font-editorial text-lg sm:text-2xl font-semibold leading-tight truncate">
              Atlas Bíblico
            </h1>
          </div>

          {/* Compact Icon Toolbar (5 accessible groups) */}
          <div
            role="toolbar"
            aria-label="Controles do Atlas Bíblico"
            className="flex items-center gap-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => toggleHeaderPanel('filters')}
              aria-label="Enquadramento e filtros"
              aria-expanded={activeHeaderPanel === 'filters'}
              title="Enquadramento e filtros"
              data-testid="atlas-btn-filters"
              className={`relative w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                activeHeaderPanel === 'filters'
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'bg-white dark:bg-[#132036] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
              }`}
            >
              <Compass className="w-4 h-4" />
              {hasActiveFilters && activeHeaderPanel !== 'filters' && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gold-500 dark:bg-gold-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleHeaderPanel('routes')}
              aria-label="Rotas históricas"
              aria-expanded={activeHeaderPanel === 'routes'}
              title="Rotas históricas"
              data-testid="atlas-btn-routes"
              className={`relative w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                activeHeaderPanel === 'routes' || Boolean(activeRoute)
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'bg-white dark:bg-[#132036] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
              }`}
            >
              <Route className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => toggleHeaderPanel('layers')}
              aria-label="Camadas do mapa"
              aria-expanded={activeHeaderPanel === 'layers'}
              title="Camadas do mapa"
              data-testid="atlas-btn-layers"
              className={`relative w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                activeHeaderPanel === 'layers'
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'bg-white dark:bg-[#132036] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
              }`}
            >
              <Layers className="w-4 h-4" />
              {hasActiveLayerFilter && activeHeaderPanel !== 'layers' && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gold-500 dark:bg-gold-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleHeaderPanel('search')}
              aria-label="Pesquisar local"
              aria-expanded={activeHeaderPanel === 'search'}
              title="Pesquisar local"
              data-testid="atlas-btn-search"
              className={`relative w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                activeHeaderPanel === 'search'
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'bg-white dark:bg-[#132036] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
              }`}
            >
              <Search className="w-4 h-4" />
              {hasSearchQuery && activeHeaderPanel !== 'search' && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gold-500 dark:bg-gold-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleHeaderPanel('info')}
              aria-label="Legenda e progresso"
              aria-expanded={activeHeaderPanel === 'info'}
              title="Legenda e progresso"
              data-testid="atlas-btn-info"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                activeHeaderPanel === 'info'
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'bg-white dark:bg-[#132036] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
              }`}
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Panel 1: Enquadramento e filtros */}
        {activeHeaderPanel === 'filters' && (
          <div
            role="dialog"
            aria-label="Enquadramento e filtros do Atlas"
            data-testid="atlas-panel-filters"
            className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 sm:p-4 shadow-lg space-y-3 animate-teolearn-fade"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Enquadramento e filtros
              </span>
              <button
                type="button"
                onClick={() => setActiveHeaderPanel(null)}
                aria-label="Fechar filtros"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(Object.keys(VIEW_BOXES) as MapViewPreset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setViewPreset(key);
                    setZoomScale(1);
                    setPanOffset({ x: 0, y: 0 });
                  }}
                  className={`px-2.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer leading-snug ${
                    viewPreset === key
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                      : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                  }`}
                >
                  {VIEW_BOXES[key].label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <label className="space-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <span>Categoria</span>
                <select
                  aria-label="Filtrar Atlas por categoria"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as 'all' | AtlasCategory)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs font-medium text-slate-800 dark:text-slate-100"
                >
                  {ATLAS_CATEGORY_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <span>Período bíblico</span>
                <select
                  aria-label="Filtrar Atlas por período bíblico"
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value as 'all' | AtlasPeriod)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs font-medium text-slate-800 dark:text-slate-100"
                >
                  {ATLAS_PERIOD_OPTIONS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <span>Região</span>
                <select
                  aria-label="Filtrar Atlas por região"
                  value={macroRegionFilter}
                  onChange={(e) => {
                    const next = e.target.value as 'all' | AtlasMacroRegion;
                    setMacroRegionFilter(next);
                    if (next === 'terra_santa') {
                      setViewPreset('terra_santa');
                      setZoomScale(1);
                      setPanOffset({ x: 0, y: 0 });
                    } else if (next === 'grecia_italia' || next === 'asia_menor') {
                      setViewPreset('mediterraneo');
                      setZoomScale(1);
                      setPanOffset({ x: 0, y: 0 });
                    } else if (next === 'egito_sinai' || next === 'mesopotamia_persia') {
                      setViewPreset('oriente');
                      setZoomScale(1);
                      setPanOffset({ x: 0, y: 0 });
                    }
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs font-medium text-slate-800 dark:text-slate-100"
                >
                  {ATLAS_MACRO_REGION_OPTIONS.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <span>Precisão geográfica</span>
                <select
                  aria-label="Filtrar Atlas por precisão geográfica"
                  value={certaintyFilter}
                  onChange={(e) => setCertaintyFilter(e.target.value as 'all' | AtlasCertainty)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs font-medium text-slate-800 dark:text-slate-100"
                >
                  {ATLAS_CERTAINTY_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {hasActiveFilters && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setViewPreset('completo');
                    setPeriodFilter('all');
                    setMacroRegionFilter('all');
                    setCategoryFilter('all');
                    setCertaintyFilter('all');
                    setZoomScale(1.1);
                    setPanOffset({ x: 0, y: 0 });
                  }}
                  className="text-xs font-medium text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                >
                  Redefinir enquadramento e filtros
                </button>
              </div>
            )}
          </div>
        )}

        {/* Panel 2: Rotas históricas */}
        {activeHeaderPanel === 'routes' && (
          <div
            role="dialog"
            aria-label="Rotas históricas do Atlas"
            data-testid="atlas-panel-routes"
            className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 sm:p-4 shadow-lg space-y-2.5 animate-teolearn-fade"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 rounded-lg">
                {(['ALL', 'NT', 'AT'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setRouteFilter(t)}
                    className={`px-2.5 py-1.5 min-h-[32px] rounded-md text-[11px] font-semibold cursor-pointer ${
                      routeFilter === t
                        ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t === 'ALL' ? `Todas (${ATLAS_ROUTES.length})` : t}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveHeaderPanel(null)}
                aria-label="Fechar rotas"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 max-h-56 overflow-y-auto pr-1">
              {filteredRoutes.map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => {
                    setActiveRouteId(rt.id);
                    setShowRoutes(true);
                    const first = rt.stops[0] ? ATLAS_LOCATION_BY_ID[rt.stops[0]] : null;
                    if (first) selectPlace(first);
                    if (['rt-conquista', 'rt-reinos', 'rt-jesus', 'rt-rute', 'rt-davi', 'rt-filipe', 'rt-pedro'].includes(rt.id)) {
                      setViewPreset('terra_santa');
                    } else if (['rt-paulo-2', 'rt-paulo-3', 'rt-paulo-roma', 'rt-paulo-1', 'rt-sete-igrejas', 'rt-paulo-galacia', 'rt-macedonia', 'rt-vale-licos'].includes(rt.id)) {
                      setViewPreset('mediterraneo');
                    } else {
                      setViewPreset('oriente');
                    }
                    setZoomScale(1);
                    setPanOffset({ x: 0, y: 0 });
                    setActiveHeaderPanel(null);
                  }}
                  className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-medium border transition-colors text-left cursor-pointer flex items-center gap-2 ${
                    activeRouteId === rt.id
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                      : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 hover:border-gold-400'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: rt.color }} />
                  <span className="leading-snug">{rt.name}</span>
                </button>
              ))}
            </div>
            {activeRoute && (
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setActiveRouteId('');
                    setShowRoutes(false);
                    setActiveHeaderPanel(null);
                  }}
                  className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  Ocultar rota ativa
                </button>
              </div>
            )}
          </div>
        )}

        {/* Panel 3: Camadas cartográficas */}
        {activeHeaderPanel === 'layers' && (
          <div
            role="dialog"
            aria-label="Camadas cartográficas do Atlas"
            data-testid="atlas-panel-layers"
            className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 sm:p-4 shadow-lg space-y-2.5 animate-teolearn-fade"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Camadas cartográficas do Atlas
              </span>
              <button
                type="button"
                onClick={() => setActiveHeaderPanel(null)}
                aria-label="Fechar camadas"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: 'Cidades AT', checked: showCitiesAT, toggle: () => setShowCitiesAT((v) => !v) },
                { label: 'Cidades NT', checked: showCitiesNT, toggle: () => setShowCitiesNT((v) => !v) },
                { label: 'Fronteiras regionais', checked: showBorders, toggle: () => setShowBorders((v) => !v) },
                { label: 'Relevo e desertos', checked: showRelief, toggle: () => setShowRelief((v) => !v) },
                { label: 'Rios e mares', checked: showRivers, toggle: () => setShowRivers((v) => !v) },
                { label: 'Rotas históricas', checked: showRoutes, toggle: () => setShowRoutes((v) => !v) },
                { label: 'Nomes no mapa', checked: showLabels, toggle: () => setShowLabels((v) => !v) },
                { label: 'Só sítios debatidos', checked: showUncertainOnly, toggle: () => setShowUncertainOnly((v) => !v) },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role="switch"
                  aria-checked={item.checked}
                  onClick={item.toggle}
                  className={`px-3 py-2 min-h-[42px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-between gap-2 text-left ${
                    item.checked
                      ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                      : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span className="leading-snug">{item.label}</span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      item.checked ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Panel 4: Pesquisar local */}
        {activeHeaderPanel === 'search' && (
          <div
            role="dialog"
            aria-label="Pesquisar locais bíblicos"
            data-testid="atlas-panel-search"
            className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 sm:p-4 shadow-lg space-y-2.5 animate-teolearn-fade"
          >
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar nome atual, histórico ou região..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs sm:text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => setActiveHeaderPanel(null)}
                aria-label="Fechar pesquisa"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
              {filteredPool.map((loc) => {
                const active = loc.id === selectedLoc.id;
                const cert = getLocationCertainty(loc);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      selectPlace(loc, true);
                      if (HOLY_LAND_IDS.has(loc.id)) {
                        setViewPreset('terra_santa');
                      } else if (loc.x < 560) {
                        setViewPreset('mediterraneo');
                      } else {
                        setViewPreset('oriente');
                      }
                      setZoomScale(1.2);
                      setPanOffset({ x: 0, y: 0 });
                      setActiveHeaderPanel(null);
                    }}
                    className={`w-full text-left px-3 py-2 min-h-[38px] rounded-xl text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950 font-semibold'
                        : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span className="leading-snug">
                      {loc.name}
                      {cert === 'debated' ? ' (?)' : ''}
                    </span>
                    <span className={`text-[11px] shrink-0 ${active ? 'opacity-85' : 'text-slate-400'}`}>
                      {loc.region}
                    </span>
                  </button>
                );
              })}
              {filteredPool.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-4">
                  Nenhum local corresponde aos filtros atuais.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Panel 5: Legenda e progresso */}
        {activeHeaderPanel === 'info' && (
          <div
            role="dialog"
            aria-label="Legenda e progresso do Atlas"
            data-testid="atlas-panel-info"
            className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 sm:p-4 shadow-lg space-y-3 animate-teolearn-fade"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-navy-900 dark:text-slate-100">
                  Cartografia Histórica Interativa
                </div>
                <div className="text-xs font-mono tabular-nums text-gold-700 dark:text-gold-300">
                  {visitedSet.size}/{ATLAS_LOCATIONS.length} locais explorados
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveHeaderPanel(null)}
                aria-label="Fechar legenda"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {ATLAS_LOCATIONS.length} locais e {ATLAS_ROUTES.length} rotas entre Antigo e Novo Testamento, com diferenciação explícita entre sítios de localização <strong>Confirmada</strong>, <strong>Tradicional</strong> e <strong>Hipotética</strong>.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px] text-slate-700 dark:text-slate-200">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-700 shrink-0" />
                <span>Antigo Testamento</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-navy-800 dark:bg-sky-500 shrink-0" />
                <span>Novo Testamento</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-gold-400 ring-2 ring-navy-900/30 dark:ring-white/40 shrink-0" />
                <span>Local selecionado</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Confirmada</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full border border-dashed border-sky-600 bg-sky-400/30 shrink-0" />
                <span>Tradicional</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full border border-dashed border-amber-600 bg-amber-400/30 shrink-0" />
                <span>Hipotética</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Layout */}
      <div className="grid lg:grid-cols-12 gap-4 sm:gap-5 items-start min-w-0">
        {/* Historical Cartographic SVG Frame */}
        <div className="lg:col-span-8 space-y-2.5 min-w-0">
          <div
            ref={mapContainerRef}
            onWheel={handleWheelMap}
            onPointerDown={handlePointerDownMap}
            onPointerMove={handlePointerMoveMap}
            onPointerUp={handlePointerUpMap}
            onPointerCancel={handlePointerUpMap}
            className={`relative w-full max-w-full aspect-[4/3] sm:aspect-[1000/620] min-h-[260px] sm:min-h-0 max-h-[560px] bg-[#BFD6E9] dark:bg-[#081322] border-2 border-[#0C1829]/20 dark:border-gold-400/25 rounded-2xl overflow-hidden shadow-md touch-none select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Desktop/tablet floating overlays (hidden on narrow mobile to prevent pin occlusion) */}
            <div className="hidden sm:inline-flex absolute top-2.5 left-2.5 z-10 items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-[#0C1829]/90 backdrop-blur-sm border border-slate-200/80 dark:border-slate-700/80 text-[10px] font-medium text-slate-700 dark:text-slate-200 pointer-events-none">
              <Move className="w-3 h-3 text-gold-600 dark:text-gold-300" />
              <span>Arraste · Zoom {Math.round(zoomScale * 100)}%</span>
            </div>

            <div className="hidden sm:flex absolute top-2.5 right-2.5 z-10 items-center gap-0.5 bg-white/92 dark:bg-[#0C1829]/92 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-xl p-1 shadow-sm">
              <button
                type="button"
                aria-label="Aumentar zoom do mapa"
                onClick={() => setZoomScale((z) => Math.min(4, Number((z + 0.35).toFixed(2))))}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Reduzir zoom do mapa"
                onClick={() => setZoomScale((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Centralizar no local selecionado"
                title="Centralizar no local selecionado"
                onClick={centerOnSelected}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-gold-700 dark:text-gold-300 cursor-pointer"
              >
                <Crosshair className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Reiniciar enquadramento do mapa"
                title="Visão completa"
                onClick={() => {
                  setViewPreset('completo');
                  setZoomScale(1);
                  setPanOffset({ x: 0, y: 0 });
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            <div className="absolute bottom-2.5 right-2.5 z-10 hidden sm:flex items-center gap-3 px-2.5 py-1.5 rounded-lg bg-white/90 dark:bg-[#0C1829]/90 backdrop-blur-sm border border-slate-200/80 dark:border-slate-700/80 text-[10px] text-slate-700 dark:text-slate-200 pointer-events-none">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7C5826] border border-white" /> AT
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1E3A5F] border border-white" /> NT
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full border border-dashed border-sky-600 bg-sky-400/30" /> Tradicional
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full border border-dashed border-amber-600 bg-amber-400/30" /> Hipotética
              </span>
            </div>

            <div className="hidden sm:flex absolute bottom-2.5 left-2.5 z-10 items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-white/90 dark:bg-[#0C1829]/90 backdrop-blur-sm border border-slate-200/80 dark:border-slate-700/80 text-[10px] text-slate-700 dark:text-slate-200 pointer-events-none">
              <span className="font-bold text-navy-900 dark:text-gold-300 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5" /> N
              </span>
              <span className="h-3 w-px bg-slate-300 dark:bg-slate-600" />
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <span className="inline-block w-10 h-1 border-b-2 border-x border-navy-900 dark:border-gold-300" />
                ~{approxKm} km
              </span>
            </div>

            <svg
              viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-full block select-none"
              role="img"
              aria-label="Mapa cartográfico histórico interativo do mundo bíblico"
            >
              <defs>
                <linearGradient id="atlasParchment" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F4EEDF" />
                  <stop offset="55%" stopColor="#ECE3CE" />
                  <stop offset="100%" stopColor="#E4D7BC" />
                </linearGradient>
                <linearGradient id="desertTint" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#DEC89A" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#CFAF73" stopOpacity="0.22" />
                </linearGradient>
                <pattern id="atlasGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#4D789D" strokeWidth="0.4" opacity="0.22" />
                </pattern>
                <filter id="coastGlow" x="-5%" y="-5%" width="110%" height="110%">
                  <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#5C8BB2" floodOpacity="0.32" />
                </filter>
                <marker
                  id="routeArrow"
                  markerWidth="6"
                  markerHeight="6"
                  refX="4.5"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0.5 L5,3 L0,5.5 Z" fill={activeRoute?.color ?? '#1E40AF'} />
                </marker>
              </defs>

              {/* Ocean & Cartographic Graticule */}
              <rect width="1000" height="620" className="fill-[#BFD6E9] dark:fill-[#081322]" />
              <rect width="1000" height="620" fill="url(#atlasGrid)" />

              {/* === LANDMASSES WITH COASTAL BATHYMETRY HALO === */}
              <g
                filter="url(#coastGlow)"
                className="fill-[#F1EADB] dark:fill-[#1A2940] stroke-[#9C8D70] dark:stroke-[#385378]"
                strokeWidth={Math.max(0.42, 1.35 * scaleFactor)}
                strokeLinejoin="round"
              >
                {/* Continental Europe, Italy, Balkans & Greece */}
                <path d="M 0,0 L 420,0 L 420,58 L 368,72 L 348,108 L 320,122 L 298,142 L 292,162 L 280,185 L 286,216 L 268,228 L 254,232 L 242,256 L 222,254 L 222,232 L 238,220 L 228,195 L 210,162 L 180,130 L 146,105 L 128,124 L 148,158 L 166,184 L 154,210 L 140,222 L 128,200 L 118,176 L 96,154 L 74,122 L 46,102 L 20,118 L 0,104 Z" />
                {/* Sicily */}
                <path d="M 116,220 L 152,218 L 146,240 L 122,236 Z" />
                {/* Crete */}
                <path d="M 294,290 Q 324,284 356,292 Q 350,304 322,302 Q 298,300 294,290 Z" />
                {/* Malta */}
                <circle cx="138" cy="256" r="3.4" />
                {/* Asia Minor, Syria, Levant, Mesopotamia, Persia & Arabia */}
                <path d="M 380,68 L 430,86 L 490,94 L 580,82 L 660,72 L 735,78 L 810,55 L 920,62 L 1000,72 L 1000,620 L 535,620 L 520,575 L 495,552 L 466,512 L 456,478 L 472,494 L 492,528 L 516,490 L 528,452 L 538,402 L 541,366 L 545,332 L 556,294 L 560,264 L 550,236 L 542,208 L 510,204 L 484,218 L 462,210 L 424,228 L 392,232 L 370,226 L 362,196 L 366,162 L 372,130 Z" />
                {/* Cyprus */}
                <path d="M 476,268 Q 498,256 522,258 Q 528,266 510,275 Q 486,278 476,268 Z" />
                {/* Patmos */}
                <circle cx="344" cy="224" r="3.1" />
                {/* North Africa & Egypt */}
                <path d="M 0,342 L 88,336 L 160,368 L 245,392 L 315,382 L 368,386 L 402,380 L 432,394 L 454,424 L 444,458 L 458,506 L 480,558 L 502,620 L 0,620 Z" />
              </g>

              {/* Topographic Relief, Mountain Ridges & Deserts */}
              {showRelief && (
                <g className="pointer-events-none">
                  {/* Arabian & Libyan Deserts */}
                  <path d="M 605,365 Q 720,380 860,460 L 970,580 L 590,580 L 595,430 Z" fill="url(#desertTint)" />
                  <path d="M 55,410 L 350,410 L 380,600 L 55,600 Z" fill="url(#desertTint)" opacity="0.55" />
                  {/* Fertile Crescent Green Tint */}
                  <path
                    d="M 550,270 Q 625,180 735,195 Q 815,245 865,395 Q 830,385 775,280 Q 675,205 585,295 Z"
                    className="fill-[#B7C99E]/30 dark:fill-[#223B36]/35"
                  />
                  {/* Mountain Ridges (Taurus, Zagros, Lebanon/Hermon, Judean Hills, Sinai) */}
                  <g
                    fill="none"
                    className="stroke-[#9E8762]/55 dark:stroke-[#476487]/60"
                    strokeWidth={Math.max(0.4, 1.15 * scaleFactor)}
                    strokeLinecap="round"
                  >
                    {/* Taurus Mountains */}
                    <path d="M 435,205 L 443,197 L 451,205 M 462,202 L 470,194 L 478,202 M 495,198 L 503,190 L 511,198" />
                    {/* Armenian / Ararat Highlands */}
                    <path d="M 708,118 L 718,106 L 728,118 M 724,116 L 733,107 L 742,116" />
                    {/* Zagros Mountains */}
                    <path d="M 885,220 L 896,208 L 907,220 M 905,260 L 916,248 L 927,260 M 922,300 L 933,288 L 944,300" />
                    {/* Mount Hermon & Lebanon */}
                    <path d="M 578,284 L 584,277 L 590,284 M 586,288 L 591,282 L 596,288" />
                    {/* Central Spine (Samaria / Judea Ridge) */}
                    <path d="M 560,364 L 563,359 L 566,364 M 559,388 L 562,383 L 565,388 M 556,412 L 559,407 L 562,412" />
                    {/* Sinai Massif */}
                    <path d="M 484,548 L 492,538 L 500,548" />
                  </g>
                </g>
              )}

              {/* Historical Regional & Provincial Dashed Borders */}
              {showBorders && (
                <g
                  fill="none"
                  className="stroke-[#8B6B35]/55 dark:stroke-[#C7A757]/35 pointer-events-none"
                  strokeWidth={Math.max(0.35, 1.0 * scaleFactor)}
                  strokeDasharray={`${Math.max(1.5, 4 * scaleFactor)} ${Math.max(1.2, 3 * scaleFactor)}`}
                >
                  {/* Galilee / Samaria border */}
                  <path d="M 544,344 Q 566,343 586,344" />
                  {/* Samaria / Judea border */}
                  <path d="M 538,379 Q 564,378 588,379" />
                  {/* Judea / Negev border */}
                  <path d="M 532,428 Q 558,430 582,428" />
                  {/* Asia Minor provincial hints */}
                  {!isClose && (
                    <>
                      <path d="M 426,115 Q 432,168 430,225" />
                      <path d="M 518,108 Q 524,158 514,205" />
                    </>
                  )}
                </g>
              )}

              {/* Black Sea & Persian Gulf */}
              <path
                d="M 420,0 L 660,0 L 640,56 Q 550,82 470,78 L 415,44 Z"
                className="fill-[#B4CFE6] dark:fill-[#0B192B] stroke-[#8EAFC9] dark:stroke-[#233955]"
                strokeWidth="1"
              />
              <path
                d="M 885,430 Q 925,445 965,485 L 1000,505 L 1000,580 L 945,560 Q 905,495 885,430 Z"
                className="fill-[#B4CFE6] dark:fill-[#0B192B] stroke-[#8EAFC9] dark:stroke-[#233955]"
                strokeWidth="0.9"
              />

              {/* Rivers & Lakes (Nile Delta with shared bifurcation, Jordan behind lakes, Euphrates/Tigris confluence) */}
              {showRivers && (
                <>
                  {/* Subtle fertile Nile Delta fill anchored directly to the 3 branches */}
                  <path
                    d="M 399,434 Q 386,412 371,385 L 402,380 L 429,392 Q 416,416 399,434 Z"
                    className="fill-[#B7C99E]/35 dark:fill-[#223B36]/40 pointer-events-none"
                  />

                  {/* Jordan River drawn BEFORE lakes so endpoints seat cleanly beneath Sea of Galilee & Dead Sea */}
                  <g
                    fill="none"
                    stroke="#4D8AB8"
                    className="dark:stroke-[#3D7BA8]"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.92"
                  >
                    {/* Jordan River: Hermon -> Sea of Galilee (585,325) -> Dead Sea (589,416) */}
                    <path
                      d="M 584,294 Q 586,309 585,325 Q 586,356 588,378 Q 587,397 589,416"
                      strokeWidth={Math.max(0.45, 1.75 * scaleFactor)}
                    />
                  </g>

                  {/* Sea of Galilee & Dead Sea */}
                  <ellipse
                    cx="585"
                    cy="325"
                    rx={isClose ? 4.2 : 4.0}
                    ry={isClose ? 7.4 : 6.2}
                    className="fill-[#4E8CB8] dark:fill-[#2B6490]"
                  />
                  <ellipse
                    cx="589"
                    cy="416"
                    rx={isClose ? 4.9 : 4.4}
                    ry={isClose ? 15.0 : 10.5}
                    className="fill-[#3E7299] dark:fill-[#234F73]"
                  />

                  {/* Connected river networks with shared mathematical vertices and proportional zoom strokes */}
                  <g
                    fill="none"
                    stroke="#4D8AB8"
                    className="dark:stroke-[#3D7BA8]"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.92"
                  >
                    {/* Nile trunk (south up to exact Delta bifurcation vertex 399,434) */}
                    <path
                      d="M 415,620 Q 404,548 398,496 Q 396,464 399,434"
                      strokeWidth={Math.max(0.7, 2.8 * scaleFactor)}
                    />
                    {/* Nile Delta branches — all anchored mathematically at (399,434) */}
                    <path
                      d="M 399,434 Q 404,408 402,380"
                      strokeWidth={Math.max(0.42, 1.65 * scaleFactor)}
                    />
                    <path
                      d="M 399,434 Q 386,412 371,385"
                      strokeWidth={Math.max(0.36, 1.45 * scaleFactor)}
                    />
                    <path
                      d="M 399,434 Q 416,416 429,392"
                      strokeWidth={Math.max(0.36, 1.45 * scaleFactor)}
                    />

                    {/* Euphrates & Tigris — meeting at exact confluence vertex (880,424) */}
                    <path
                      d="M 655,142 Q 675,205 726,276 Q 778,332 816,356 Q 848,392 880,424"
                      strokeWidth={Math.max(0.52, 2.1 * scaleFactor)}
                    />
                    <path
                      d="M 692,130 Q 752,162 786,198 Q 828,278 848,348 Q 864,390 880,424"
                      strokeWidth={Math.max(0.52, 2.1 * scaleFactor)}
                    />
                    {/* Shatt al-Arab continuing smoothly from (880,424) into the Persian Gulf */}
                    <path
                      d="M 880,424 Q 890,435 900,446"
                      strokeWidth={Math.max(0.62, 2.5 * scaleFactor)}
                    />
                  </g>
                </>
              )}

              {/* Regional Cartographic Typography */}
              {showRelief && !isClose && (
                <g
                  className="pointer-events-none select-none fill-[#3B5E7D] dark:fill-[#5E7FA0] font-semibold"
                  style={{ letterSpacing: '0.18em', fontSize: `${Math.max(7.5, 11.5 * scaleFactor)}px` }}
                >
                  <text x="195" y="330">MAR MEDITERRÂNEO</text>
                  <text x="488" y="42" style={{ fontSize: `${Math.max(6.5, 9 * scaleFactor)}px` }}>MAR NEGRO</text>
                  <text x="645" y="510" className="fill-[#88704A] dark:fill-[#687A90]" style={{ fontSize: `${Math.max(7, 9.5 * scaleFactor)}px` }}>DESERTO DA ARÁBIA</text>
                  <text x="400" y="156" className="fill-[#7D6A49] dark:fill-[#6C8098]" style={{ fontSize: `${Math.max(7, 9 * scaleFactor)}px` }}>ÁSIA MENOR</text>
                  <text x="720" y="290" className="fill-[#7D6A49] dark:fill-[#6C8098]" style={{ fontSize: `${Math.max(7, 9 * scaleFactor)}px` }}>MESOPOTÂMIA</text>
                  <text x="295" y="515" className="fill-[#7D6A49] dark:fill-[#6C8098]" style={{ fontSize: `${Math.max(7, 9.5 * scaleFactor)}px` }}>EGITO</text>
                  {showRivers && (
                    <>
                      <text x="738" y="328" className="fill-[#386E96] dark:fill-[#5B94BD] italic" style={{ letterSpacing: '0.06em', fontSize: `${Math.max(6, 7.5 * scaleFactor)}px` }}>Eufrates</text>
                      <text x="822" y="274" className="fill-[#386E96] dark:fill-[#5B94BD] italic" style={{ letterSpacing: '0.06em', fontSize: `${Math.max(6, 7.5 * scaleFactor)}px` }}>Tigre</text>
                      <text x="372" y="512" className="fill-[#386E96] dark:fill-[#5B94BD] italic" style={{ letterSpacing: '0.06em', fontSize: `${Math.max(6, 7.5 * scaleFactor)}px` }}>Rio Nilo</text>
                    </>
                  )}
                </g>
              )}

              {showRelief && isClose && (
                <g
                  className="pointer-events-none select-none fill-[#3B5E7D] dark:fill-[#6D8FAD] font-semibold"
                  style={{ letterSpacing: '0.16em', fontSize: '3.6px' }}
                >
                  <text x="522" y="336">MAR MEDITERRÂNEO</text>
                  <text x="598" y="326" className="fill-[#7D6A49] dark:fill-[#8DA0B8]">GALILEIA</text>
                  <text x="597" y="357" className="fill-[#7D6A49] dark:fill-[#8DA0B8]">SAMARIA</text>
                  <text x="597" y="393" className="fill-[#7D6A49] dark:fill-[#8DA0B8]">JUDEIA</text>
                  <text x="598" y="422">MAR MORTO</text>
                  <text x="544" y="452" className="fill-[#88704A] dark:fill-[#687A90]">NEGUEBE</text>
                </g>
              )}

              {/* Active Route Curved Arrows */}
              {showRoutes &&
                activeRoute &&
                routeSegments.map((seg) => (
                  <path
                    key={seg.key}
                    d={seg.d}
                    fill="none"
                    stroke={activeRoute.color}
                    strokeWidth={Math.max(1.1, 2.6 * scaleFactor)}
                    strokeDasharray={`${Math.max(2.0, 5.5 * scaleFactor)} ${Math.max(1.4, 3.6 * scaleFactor)}`}
                    strokeLinecap="round"
                    markerEnd="url(#routeArrow)"
                    opacity="0.92"
                  />
                ))}

              {/* Location Pins */}
              {visibleLocations.map((loc) => {
                const isSelected = loc.id === selectedLoc.id;
                const inRoute = Boolean(activeRoute?.stops.includes(loc.id));
                const certainty = getLocationCertainty(loc);
                const r = pinR(isSelected, inRoute, loc.importance === 'major');
                const off = renderLabelOffset(loc);
                const haloR = r * 1.95;
                const showLabel = showLabels && (labeledPinIds.has(loc.id) || isSelected);
                return (
                  <g
                    key={loc.id}
                    transform={`translate(${loc.x}, ${loc.y})`}
                    onClick={() => selectPlace(loc, true)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${loc.name} (${loc.region})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectPlace(loc, true);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <title>{`${loc.name} — ${loc.region} (${getCertaintyLabel(certainty)})`}</title>
                    {isSelected && <circle r={haloR} fill="#D4AF37" opacity="0.32" />}
                    {certainty !== 'confirmed' && (
                      <circle
                        r={r * 1.55}
                        fill="none"
                        stroke={certainty === 'debated' ? '#D97706' : '#0284C7'}
                        strokeWidth={Math.max(0.4, 1.1 * scaleFactor)}
                        strokeDasharray={`${Math.max(1, 2.2 * scaleFactor)} ${Math.max(0.8, 1.6 * scaleFactor)}`}
                      />
                    )}
                    <circle
                      r={r}
                      fill={
                        isSelected
                          ? '#C59A2B'
                          : inRoute
                          ? activeRoute?.color ?? '#1E40AF'
                          : loc.testament === 'AT'
                          ? '#7C5826'
                          : '#1E3A5F'
                      }
                      stroke="#FFFFFF"
                      strokeWidth={Math.max(0.45, (isSelected ? 2.1 : 1.2) * scaleFactor)}
                    />
                    {showLabel && (
                      <text
                        x={off.dx}
                        y={off.dy}
                        textAnchor={off.anchor}
                        style={{
                          fontSize: `${labelSize}px`,
                          paintOrder: 'stroke',
                          strokeWidth: `${strokeW * 1.9}px`,
                        }}
                        className={`font-semibold stroke-white/95 dark:stroke-[#081322]/95 ${
                          isSelected
                            ? 'fill-[#0C1829] dark:fill-[#F3E9C9]'
                            : 'fill-[#1E293B] dark:fill-[#E2E8F0]'
                        }`}
                      >
                        {loc.name}
                        {certainty === 'debated' ? ' (?)' : ''}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Mobile Docked Controls + Quick Location Bar (zero occlusion on 390px screens) */}
          <div className="sm:hidden flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
              <Compass className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300 shrink-0" />
              <span>{Math.round(zoomScale * 100)}%</span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span>~{approxKm} km</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Aumentar zoom"
                onClick={() => setZoomScale((z) => Math.min(4, Number((z + 0.35).toFixed(2))))}
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Reduzir zoom"
                onClick={() => setZoomScale((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Centralizar local"
                onClick={centerOnSelected}
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-gold-700 dark:text-gold-300"
              >
                <Crosshair className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Reiniciar mapa"
                onClick={() => {
                  setViewPreset('completo');
                  setZoomScale(1);
                  setPanOffset({ x: 0, y: 0 });
                }}
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:hidden flex items-center justify-between gap-2 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-semibold text-sm text-navy-900 dark:text-white truncate">
                  {selectedLoc.name}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                    selectedCertainty === 'debated'
                      ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                      : selectedCertainty === 'probable'
                      ? 'bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300'
                      : 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                  }`}
                >
                  {getCertaintyShortLabel(selectedCertainty)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {selectedLoc.region} · {selectedLoc.testament}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileDetailOpen(true)}
              className="px-3 py-2 min-h-[36px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold shrink-0 cursor-pointer"
            >
              Ver ficha
            </button>
          </div>

          {/* Route Stepper Card below map */}
          {activeRoute && (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-gold-700 dark:text-gold-300 min-w-0">
                  <Route className="w-4 h-4 shrink-0" style={{ color: activeRoute.color }} />
                  <span className="truncate">{activeRoute.name}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">{activeRoute.distanceApprox}</span>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{activeRoute.period}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{activeRoute.summary}</p>
              <div className="flex items-center gap-2 pt-1 min-w-0">
                <button
                  type="button"
                  disabled={activeRoute.stops.length === 0}
                  onClick={() => {
                    const prevIdx = stopIndex <= 0 ? activeRoute.stops.length - 1 : stopIndex - 1;
                    const loc = ATLAS_LOCATION_BY_ID[activeRoute.stops[prevIdx]];
                    if (loc) selectPlace(loc);
                  }}
                  aria-label="Parada anterior da rota"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex-1 min-w-0 flex gap-1.5 overflow-x-auto py-0.5">
                  {activeRoute.stops.map((id, idx) => {
                    const loc = ATLAS_LOCATION_BY_ID[id];
                    if (!loc) return null;
                    const active = id === selectedLoc.id;
                    return (
                      <button
                        key={`${id}-${idx}`}
                        type="button"
                        onClick={() => selectPlace(loc)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                            : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {idx + 1}. {loc.name}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={activeRoute.stops.length === 0}
                  onClick={() => {
                    const nextIdx = stopIndex < 0 || stopIndex >= activeRoute.stops.length - 1 ? 0 : stopIndex + 1;
                    const loc = ATLAS_LOCATION_BY_ID[activeRoute.stops[nextIdx]];
                    if (loc) selectPlace(loc);
                  }}
                  aria-label="Próxima parada da rota"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Detail Panel + Searchable Locations */}
        <aside className="lg:col-span-4 space-y-4 min-w-0">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold leading-tight">
                {selectedLoc.name}
              </h2>
              <Compass className="w-5 h-5 text-gold-600 dark:text-gold-300 shrink-0 mt-0.5" />
            </div>
            {renderDetailContent()}
          </div>

          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowLocationsList((v) => !v)}
              aria-expanded={showLocationsList}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-xs font-semibold text-navy-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                Explorar locais filtrados ({filteredPool.length})
              </span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showLocationsList ? 'rotate-180' : ''}`} />
            </button>

            {showLocationsList && (
              <div className="px-4 pb-4 space-y-2.5 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar nome atual, histórico ou região..."
                    className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs"
                  />
                </div>
                <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
                  {filteredPool.map((loc) => {
                    const active = loc.id === selectedLoc.id;
                    const cert = getLocationCertainty(loc);
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => {
                          selectPlace(loc, false);
                          if (HOLY_LAND_IDS.has(loc.id)) {
                            setViewPreset('terra_santa');
                          } else if (loc.x < 560) {
                            setViewPreset('mediterraneo');
                          } else {
                            setViewPreset('oriente');
                          }
                          setZoomScale(1.2);
                          setPanOffset({ x: 0, y: 0 });
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          active
                            ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950 font-semibold'
                            : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <span className="truncate">
                          {loc.name}
                          {cert === 'debated' ? ' (?)' : ''}
                        </span>
                        <span className={`text-[10px] shrink-0 ${active ? 'opacity-85' : 'text-slate-400'}`}>
                          {loc.region}
                        </span>
                      </button>
                    );
                  })}
                  {filteredPool.length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-4">
                      Nenhum local corresponde aos filtros atuais.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Sheet for Pin Tap */}
      {mobileDetailOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-50 bg-navy-950/55 backdrop-blur-[1px] lg:hidden"
              onClick={() => setMobileDetailOpen(false)}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={selectedLoc.name}
              className="fixed inset-x-3 bottom-3 z-50 lg:hidden rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 shadow-2xl max-h-[78vh] flex flex-col overflow-hidden"
            >
              <div className="shrink-0 px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <h2 className="font-editorial text-xl font-semibold truncate">{selectedLoc.name}</h2>
                <button
                  type="button"
                  onClick={() => setMobileDetailOpen(false)}
                  aria-label="Fechar detalhes"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-4">{renderDetailContent()}</div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
};
