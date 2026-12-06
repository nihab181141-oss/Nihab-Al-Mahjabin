import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  ExternalLink,
  Layers,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  CORPORATE_VENTURES,
  PARENT_COMPANY,
  type CorporateFocusLeaf,
  type CorporateVentureNode,
} from '../data/corporateNetwork';

interface CorporateStructureTreeProps {
  onNavigateFloraxenBuilds?: () => void;
}

const EASE_CURVE = [0.22, 1, 0.36, 1] as const;
const TREE_HEIGHT = 550;
const ROOT_Y_CENTER = 275;
const NODE_Y_CENTERS = [40, 134, 228, 322, 416, 510] as const;
const DOSSIER_Y_CENTER = 112;
const FOCUS_TRUNK_Y_CENTER = 286;

export function CorporateStructureTree({
  onNavigateFloraxenBuilds,
}: CorporateStructureTreeProps) {
  const prefersReducedMotion = useReducedMotion();
  const treeRef = useRef<HTMLDivElement>(null);
  const treeInView = useInView(treeRef, { once: true, amount: 0.14 });

  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [expandedLeafIds, setExpandedLeafIds] = useState<Record<string, boolean>>({
    'floraxen-labs-0': true,
  });
  const [hasRevealed, setHasRevealed] = useState(false);

  useEffect(() => {
    if (!treeInView || hasRevealed) return;
    const timer = window.setTimeout(() => setHasRevealed(true), 850);
    return () => window.clearTimeout(timer);
  }, [treeInView, hasRevealed]);

  const activeVenture = activeIndex !== null ? CORPORATE_VENTURES[activeIndex] : null;
  const stage1HighlightedIdx = hoveredIndex ?? activeIndex;
  const scrollShow = Boolean(prefersReducedMotion || treeInView);

  const handleSelectVenture = (index: number) => {
    setActiveIndex((prev) => {
      if (prev === index) return null;
      const nextVenture = CORPORATE_VENTURES[index];
      const firstLeafId = nextVenture.focusAreas[0]?.id;
      if (firstLeafId) {
        setExpandedLeafIds((curr) => ({ ...curr, [firstLeafId]: true }));
      }
      return index;
    });
  };

  const handleToggleLeaf = (leafId: string) => {
    setExpandedLeafIds((prev) => ({
      ...prev,
      [leafId]: !prev[leafId],
    }));
  };

  const handleToggleAllLeaves = (venture: CorporateVentureNode) => {
    const allOpen = venture.focusAreas.every((leaf) => Boolean(expandedLeafIds[leaf.id]));
    const nextState: Record<string, boolean> = { ...expandedLeafIds };
    for (const leaf of venture.focusAreas) {
      nextState[leaf.id] = !allOpen;
    }
    setExpandedLeafIds(nextState);
  };

  const handleExploreAllVentures = () => {
    document.getElementById('projects')?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleOpenVenturePage = (venture: CorporateVentureNode) => {
    if (venture.internalRoute === '/floraxen-labs' && onNavigateFloraxenBuilds) {
      onNavigateFloraxenBuilds();
      return;
    }
    const target =
      document.getElementById(venture.projectAnchorId) ?? document.getElementById('projects');
    target?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id="corporate-network"
      aria-labelledby="corporate-network-heading"
      className="mx-auto max-w-[1200px] px-4 py-16 sm:px-7 sm:py-22 lg:px-10 lg:py-28"
    >
      <div
        className="glass-card-sheen rounded-[24px] sm:rounded-[28px] border border-white/30 bg-white/15 backdrop-blur-md p-4 sm:p-7 lg:p-10 shadow-[0_22px_54px_-24px_rgba(12,45,72,0.28)]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(12, 45, 72, 0.085) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      >
        {/* SECTION HEADER */}
        <div className="flex flex-col gap-5 border-b border-white/35 pb-6 sm:pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-[11px] tracking-[0.16em] sm:text-[12.5px] sm:tracking-[0.2em] font-bold uppercase text-[#0c2d48]">
              <span className="h-[2px] w-6 rounded-full bg-[#0c2d48]" aria-hidden="true" />
              <span>Our Corporate Structure</span>
            </div>
            <h2
              id="corporate-network-heading"
              className="mt-3.5 font-[family-name:var(--font-heading)] text-[26px] min-[380px]:text-[30px] leading-[1.15] font-extrabold tracking-[-0.025em] text-[#111318] sm:text-[40px] sm:leading-[1.1] sm:tracking-[-0.03em] lg:text-[46px] [text-wrap:balance]"
            >
              One Vision.{' '}
              <span className="font-[family-name:var(--font-accent)] italic font-semibold text-[#0c2d48]">
                Six Ventures.
              </span>
            </h2>
            <p className="mt-3 text-[14.5px] leading-[1.68] font-medium text-[#111318]/80 sm:text-[16px]">
              Explore how Al Jabin Corporation branches from one parent group into six independent ventures—and expand any focus leaf to inspect real deliverables, architecture, and live work.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExploreAllVentures}
              className="inline-flex h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#111318] px-6 text-[13.5px] font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_12px_28px_-12px_rgba(17,19,24,0.45)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1f242d] cursor-pointer"
            >
              <span>Explore All Ventures</span>
              <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ================================================================
            DESKTOP: 3-STAGE ORGANIC EXPANDING TREE (lg and up: >= 1024px)
           ================================================================ */}
        <div ref={treeRef} className="hidden lg:block pt-7">
          {/* Stage Header Bar */}
          <div className="mb-7 flex items-center border-b border-white/30 pb-3 font-mono text-[10.5px] xl:text-[11px] font-bold uppercase tracking-[0.13em] text-[#0c2d48]/80">
            <div className="w-[186px] xl:w-[228px] shrink-0">
              Root · Parent Group
            </div>
            <div className="w-[42px] xl:w-[80px] shrink-0" aria-hidden="true" />
            <div className="w-[216px] xl:w-[266px] shrink-0 text-[#0c2d48]">
              Stage 01 · Six Branches
            </div>
            <div className="w-[42px] xl:w-[80px] shrink-0" aria-hidden="true" />
            <div className="flex-1 min-w-0 truncate">
              {activeVenture
                ? `Stage 02 · ${activeVenture.name} Deep Tree`
                : 'Stage 02 · Venture Dossier & Expandable Leaves'}
            </div>
          </div>

          <div className="flex items-start">
            {/* LEVEL 0: Parent Root Card (y center = 275) */}
            <div
              className="w-[186px] xl:w-[228px] shrink-0 flex items-center"
              style={{ height: `${TREE_HEIGHT}px` }}
            >
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
                animate={scrollShow ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: EASE_CURVE }}
                className="relative w-full rounded-[20px] border-2 border-[#0c2d48]/75 bg-white/95 p-4 xl:p-5 text-[#111318] shadow-[0_16px_38px_-16px_rgba(12,45,72,0.28)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] xl:text-[10.5px] font-bold uppercase tracking-[0.11em] text-[#2587B8]">
                    {PARENT_COMPANY.eyebrow}
                  </span>
                  <a
                    href={PARENT_COMPANY.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit Al Jabin Corporation website"
                    className="flex h-8 w-8 xl:h-9 xl:w-9 shrink-0 items-center justify-center rounded-xl border border-[#0c2d48]/15 bg-[#EDF4F7] p-1.5 transition-transform hover:scale-105"
                  >
                    <img
                      src={PARENT_COMPANY.logoSrc}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </a>
                </div>

                <h3 className="mt-2.5 font-[family-name:var(--font-heading)] text-[19px] xl:text-[23px] font-extrabold leading-[1.14] tracking-tight text-[#111318]">
                  {PARENT_COMPANY.name}
                </h3>

                <p className="mt-1.5 text-[12.5px] xl:text-[13px] font-medium leading-snug text-[#475569]">
                  {PARENT_COMPANY.tagline}
                </p>

                <p className="mt-3 border-t border-[#0c2d48]/10 pt-2.5 font-mono text-[10px] xl:text-[10.5px] font-bold text-[#0c2d48] tabular-nums">
                  {PARENT_COMPANY.summary}
                </p>

                <a
                  href={PARENT_COMPANY.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1 font-mono text-[10.5px] xl:text-[11px] font-bold text-[#2587B8] hover:text-[#0c2d48] hover:underline underline-offset-4"
                >
                  <span>aljabincorporation</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>

                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -right-[8px] z-10 h-[14px] w-[14px] -translate-y-1/2 rounded-full border-2 border-white bg-[#0c2d48] shadow-sm"
                />
              </motion.div>
            </div>

            {/* STAGE 1 SVG TREE BOUGHS */}
            <div
              className="w-[42px] xl:w-[80px] shrink-0"
              style={{ height: `${TREE_HEIGHT}px` }}
              aria-hidden="true"
            >
              <svg
                viewBox={`0 0 100 ${TREE_HEIGHT}`}
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
              >
                {CORPORATE_VENTURES.map((venture, idx) => {
                  const targetY = NODE_Y_CENTERS[idx];
                  const pathD = `M 0 ${ROOT_Y_CENTER} C 48 ${ROOT_Y_CENTER}, 52 ${targetY}, 100 ${targetY}`;
                  const isHighlighted = stage1HighlightedIdx === idx;
                  const isDimmed = stage1HighlightedIdx !== null && !isHighlighted;

                  return (
                    <g key={venture.id}>
                      <motion.path
                        d={pathD}
                        fill="none"
                        vectorEffect="non-scaling-stroke"
                        stroke="#0c2d48"
                        strokeLinecap="round"
                        initial={
                          prefersReducedMotion
                            ? { pathLength: 1, opacity: 1 }
                            : { pathLength: 0, opacity: 0 }
                        }
                        animate={{
                          pathLength: scrollShow ? 1 : 0,
                          opacity: scrollShow ? 1 : 0,
                          strokeWidth: isHighlighted ? 2.75 : 1.5,
                          strokeOpacity: isHighlighted ? 0.95 : isDimmed ? 0.16 : 0.32,
                        }}
                        transition={{
                          pathLength: {
                            duration: prefersReducedMotion ? 0 : 0.55,
                            delay: prefersReducedMotion ? 0 : 0.08 + idx * 0.055,
                            ease: EASE_CURVE,
                          },
                          strokeOpacity: {
                            duration: prefersReducedMotion ? 0 : 0.38,
                            ease: EASE_CURVE,
                          },
                          strokeWidth: {
                            duration: prefersReducedMotion ? 0 : 0.25,
                            ease: EASE_CURVE,
                          },
                        }}
                      />

                      {isHighlighted && !prefersReducedMotion && (
                        <motion.path
                          key={`s1-pulse-${idx}`}
                          d={pathD}
                          fill="none"
                          vectorEffect="non-scaling-stroke"
                          stroke="#FFFFFF"
                          strokeWidth={3}
                          strokeLinecap="round"
                          initial={{ pathLength: 0.18, pathOffset: 0, opacity: 0.95 }}
                          animate={{ pathOffset: 0.85, opacity: 0 }}
                          transition={{ duration: 0.72, ease: EASE_CURVE }}
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* LEVEL 1: 6 Venture Nodes */}
            <div
              className="w-[216px] xl:w-[266px] shrink-0 flex flex-col gap-[14px]"
              style={{ height: `${TREE_HEIGHT}px` }}
              role="group"
              aria-label="Venture branches"
            >
              {CORPORATE_VENTURES.map((venture, idx) => {
                const isActive = activeIndex === idx;
                const isDimmed = activeIndex !== null && !isActive;

                return (
                  <motion.div
                    key={venture.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
                    animate={
                      scrollShow
                        ? { opacity: isDimmed ? 0.65 : 1, x: isActive ? 5 : 0 }
                        : { opacity: 0, x: -10 }
                    }
                    transition={{
                      opacity: {
                        duration: prefersReducedMotion ? 0 : 0.32,
                        delay: prefersReducedMotion || hasRevealed ? 0 : 0.15 + idx * 0.055,
                        ease: EASE_CURVE,
                      },
                      x: {
                        duration: prefersReducedMotion ? 0 : 0.3,
                        ease: EASE_CURVE,
                      },
                    }}
                    className="h-[80px] shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectVenture(idx)}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      aria-pressed={isActive}
                      className={`group relative flex h-full w-full items-center gap-2.5 xl:gap-3 rounded-[16px] border px-2.5 xl:px-3 text-left transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'border-[#0c2d48] bg-[#0c2d48] text-white shadow-[0_14px_30px_-14px_rgba(12,45,72,0.5)]'
                          : 'border-white/60 bg-white/80 text-[#111318] hover:border-[#0c2d48]/40 hover:bg-white'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute top-1/2 -left-[6px] h-[10px] w-[10px] -translate-y-1/2 rounded-full border-2 border-white transition-colors ${
                          isActive || hoveredIndex === idx ? 'bg-[#0c2d48]' : 'bg-[#39A9D5]'
                        }`}
                      />

                      <span className="flex h-10 w-10 xl:h-11 xl:w-11 shrink-0 items-center justify-center rounded-xl border border-[#0c2d48]/10 bg-white p-1.5 shadow-xs">
                        <img
                          src={venture.logoSrc}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span
                            className={`font-mono text-[10px] xl:text-[10.5px] font-bold tabular-nums ${
                              isActive ? 'text-[#7fd3f2]' : 'text-[#2587B8]'
                            }`}
                          >
                            {venture.number}
                          </span>
                          <span className="font-[family-name:var(--font-heading)] text-[13.5px] xl:text-[15.5px] font-bold tracking-tight truncate">
                            {venture.name}
                          </span>
                        </span>
                        <span
                          className={`mt-0.5 block text-[11px] xl:text-[12px] font-medium truncate ${
                            isActive ? 'text-white/80' : 'text-[#475569]'
                          }`}
                        >
                          {venture.industry}
                        </span>
                        <span
                          className={`mt-0.5 block font-mono text-[9.5px] xl:text-[10px] font-semibold truncate ${
                            isActive ? 'text-[#7fd3f2]/90' : 'text-[#0c2d48]/70'
                          }`}
                        >
                          {venture.focusAreas.length} focus leaves
                        </span>
                      </span>

                      <ChevronRight
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                          isActive
                            ? 'text-white translate-x-0.5'
                            : 'text-[#475569] group-hover:text-[#0c2d48]'
                        }`}
                      />

                      <span
                        aria-hidden="true"
                        className={`absolute top-1/2 -right-[6px] h-[10px] w-[10px] -translate-y-1/2 rounded-full border-2 border-white transition-colors ${
                          isActive || hoveredIndex === idx ? 'bg-[#0c2d48]' : 'bg-[#39A9D5]'
                        }`}
                      />
                    </button>
                  </motion.div>
                );
              })}
            </div>

            {/* STAGE 2 SVG TREE BOUGHS */}
            <div
              className="w-[42px] xl:w-[80px] shrink-0"
              style={{ height: `${TREE_HEIGHT}px` }}
              aria-hidden="true"
            >
              <svg
                viewBox={`0 0 100 ${TREE_HEIGHT}`}
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
              >
                {activeIndex === null ? (
                  CORPORATE_VENTURES.map((venture, idx) => {
                    const nodeY = NODE_Y_CENTERS[idx];
                    const isHovered = hoveredIndex === idx;
                    return (
                      <motion.path
                        key={`stem-${venture.id}`}
                        d={`M 0 ${nodeY} C 48 ${nodeY}, 52 ${ROOT_Y_CENTER}, 100 ${ROOT_Y_CENTER}`}
                        fill="none"
                        vectorEffect="non-scaling-stroke"
                        strokeDasharray="4 4"
                        stroke="#0c2d48"
                        animate={{
                          strokeWidth: isHovered ? 2.25 : 1.25,
                          strokeOpacity: isHovered ? 0.85 : 0.22,
                        }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: EASE_CURVE }}
                      />
                    );
                  })
                ) : (
                  <g key={`active-stage2-${activeIndex}`}>
                    {(() => {
                      const originY = NODE_Y_CENTERS[activeIndex];
                      const topPathD = `M 0 ${originY} C 48 ${originY}, 52 ${DOSSIER_Y_CENTER}, 100 ${DOSSIER_Y_CENTER}`;
                      const treePathD = `M 0 ${originY} C 48 ${originY}, 52 ${FOCUS_TRUNK_Y_CENTER}, 100 ${FOCUS_TRUNK_Y_CENTER}`;
                      return (
                        <>
                          <motion.path
                            d={topPathD}
                            fill="none"
                            vectorEffect="non-scaling-stroke"
                            stroke="#0c2d48"
                            strokeWidth={2.5}
                            strokeLinecap="round"
                            initial={
                              prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }
                            }
                            animate={{ pathLength: 1 }}
                            transition={{
                              duration: prefersReducedMotion ? 0 : 0.42,
                              ease: EASE_CURVE,
                            }}
                          />
                          {!prefersReducedMotion && (
                            <motion.path
                              d={topPathD}
                              fill="none"
                              vectorEffect="non-scaling-stroke"
                              stroke="#FFFFFF"
                              strokeWidth={3}
                              strokeLinecap="round"
                              initial={{ pathLength: 0.18, pathOffset: 0, opacity: 0.95 }}
                              animate={{ pathOffset: 0.85, opacity: 0 }}
                              transition={{
                                duration: 0.72,
                                delay: 0.1,
                                ease: EASE_CURVE,
                              }}
                            />
                          )}

                          <motion.path
                            d={treePathD}
                            fill="none"
                            vectorEffect="non-scaling-stroke"
                            stroke="#2587B8"
                            strokeWidth={2.25}
                            strokeLinecap="round"
                            initial={
                              prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }
                            }
                            animate={{ pathLength: 1 }}
                            transition={{
                              duration: prefersReducedMotion ? 0 : 0.46,
                              delay: prefersReducedMotion ? 0 : 0.08,
                              ease: EASE_CURVE,
                            }}
                          />
                        </>
                      );
                    })()}
                  </g>
                )}
              </svg>
            </div>

            {/* LEVEL 2 & 3: Right Expanding Venture Dossier + Nested Focus Leaf Tree */}
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                {activeVenture === null ? (
                  <motion.div
                    key="collapsed"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: EASE_CURVE }}
                    className="flex items-center"
                    style={{ height: `${TREE_HEIGHT}px` }}
                  >
                    <div className="w-full rounded-[22px] border border-dashed border-[#0c2d48]/30 bg-white/70 p-8 text-center shadow-[0_12px_32px_-18px_rgba(12,45,72,0.18)]">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#2587B8]">
                        Stage 02 · Branch Deep-Dive
                      </p>
                      <h3 className="mt-3 font-[family-name:var(--font-heading)] text-[26px] font-extrabold tracking-tight text-[#111318]">
                        Select Any Venture Branch
                      </h3>
                      <p className="mx-auto mt-2.5 max-w-sm text-[14.5px] leading-[1.6] font-medium text-[#475569]">
                        Click any venture node on the left to trace its problem statement, product architecture, and expandable focus areas.
                      </p>
                      <p className="mt-5 font-mono text-[11.5px] font-bold text-[#0c2d48] tabular-nums">
                        1 Parent Group · 6 Ventures · 25 Focus Leaves
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeVenture.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: EASE_CURVE }}
                    className="flex flex-col gap-4"
                  >
                    <VentureDossierCard
                      venture={activeVenture}
                      showDesktopVertex
                      prefersReducedMotion={Boolean(prefersReducedMotion)}
                      onCollapse={() => setActiveIndex(null)}
                      onOpenVenturePage={() => handleOpenVenturePage(activeVenture)}
                    />

                    <FocusSubTreeCard
                      venture={activeVenture}
                      expandedLeafIds={expandedLeafIds}
                      showDesktopVertex
                      prefersReducedMotion={Boolean(prefersReducedMotion)}
                      onToggleLeaf={handleToggleLeaf}
                      onToggleAll={() => handleToggleAllLeaves(activeVenture)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ================================================================
            TABLET: 2-COLUMN SPLIT TREE (md to < lg: 768px - 1023px)
           ================================================================ */}
        <div className="hidden md:block lg:hidden pt-6">
          {/* Top Parent Root Banner */}
          <div className="relative rounded-[20px] border-2 border-[#0c2d48]/75 bg-white/95 p-5 text-[#111318] shadow-[0_14px_32px_-16px_rgba(12,45,72,0.24)]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <a
                  href={PARENT_COMPANY.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Al Jabin Corporation website"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#0c2d48]/15 bg-[#EDF4F7] p-2"
                >
                  <img
                    src={PARENT_COMPANY.logoSrc}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </a>
                <div className="min-w-0">
                  <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#2587B8]">
                    {PARENT_COMPANY.eyebrow}
                  </span>
                  <h3 className="font-[family-name:var(--font-heading)] text-[22px] font-extrabold leading-tight text-[#111318]">
                    {PARENT_COMPANY.name}
                  </h3>
                  <p className="text-[13px] font-medium text-[#475569]">
                    {PARENT_COMPANY.tagline} ·{' '}
                    <span className="font-mono text-[11.5px] font-bold text-[#0c2d48]">
                      {PARENT_COMPANY.summary}
                    </span>
                  </p>
                </div>
              </div>

              <a
                href={PARENT_COMPANY.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#0c2d48]/20 bg-[#EDF4F7] px-4 font-mono text-[11.5px] font-bold text-[#0c2d48] hover:bg-white transition-colors whitespace-nowrap"
              >
                <span>Parent Site</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <span
              aria-hidden="true"
              className="absolute -bottom-[8px] left-[28px] h-[14px] w-[14px] rounded-full border-2 border-white bg-[#0c2d48]"
            />
          </div>

          {/* 2-Column Split: Venture Branches (Left 5 cols) + Dossier & Leaves (Right 7 cols) */}
          <div className="grid grid-cols-12 gap-5 pt-5 items-start">
            <div className="col-span-5 ml-[34px] border-l-2 border-[#0c2d48]/30 pl-5 flex flex-col gap-3">
              {CORPORATE_VENTURES.map((venture, idx) => {
                const isSelected = activeIndex === idx;
                return (
                  <div key={`tab-${venture.id}`} className="relative">
                    <span
                      aria-hidden="true"
                      className={`absolute top-[30px] -left-[22px] h-[2px] w-[22px] transition-colors ${
                        isSelected ? 'bg-[#0c2d48]' : 'bg-[#0c2d48]/30'
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute top-[25px] -left-[5px] z-10 h-[10px] w-[10px] rounded-full border-2 border-white transition-colors ${
                        isSelected ? 'bg-[#0c2d48]' : 'bg-[#39A9D5]'
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-pressed={isSelected}
                      className={`flex min-h-[64px] w-full items-center gap-2.5 rounded-[16px] border px-3 py-2 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0c2d48] bg-[#0c2d48] text-white shadow-[0_12px_26px_-14px_rgba(12,45,72,0.45)]'
                          : 'border-white/65 bg-white/85 text-[#111318] hover:bg-white'
                      }`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0c2d48]/10 bg-white p-1.5">
                        <img
                          src={venture.logoSrc}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span
                            className={`font-mono text-[10px] font-bold tabular-nums ${
                              isSelected ? 'text-[#7fd3f2]' : 'text-[#2587B8]'
                            }`}
                          >
                            {venture.number}
                          </span>
                          <span className="font-[family-name:var(--font-heading)] text-[14px] font-bold truncate">
                            {venture.name}
                          </span>
                        </span>
                        <span
                          className={`block text-[11.5px] truncate ${
                            isSelected ? 'text-white/80' : 'text-[#475569]'
                          }`}
                        >
                          {venture.industry}
                        </span>
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-white' : 'text-[#475569]'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="col-span-7 min-w-0">
              {activeVenture ? (
                <div className="flex flex-col gap-4">
                  <VentureDossierCard
                    venture={activeVenture}
                    showDesktopVertex={false}
                    prefersReducedMotion={Boolean(prefersReducedMotion)}
                    onCollapse={() => setActiveIndex(0)}
                    hideCollapseButton
                    onOpenVenturePage={() => handleOpenVenturePage(activeVenture)}
                  />
                  <FocusSubTreeCard
                    venture={activeVenture}
                    expandedLeafIds={expandedLeafIds}
                    showDesktopVertex={false}
                    prefersReducedMotion={Boolean(prefersReducedMotion)}
                    onToggleLeaf={handleToggleLeaf}
                    onToggleAll={() => handleToggleAllLeaves(activeVenture)}
                  />
                </div>
              ) : (
                <div className="rounded-[20px] border border-dashed border-[#0c2d48]/30 bg-white/75 p-7 text-center">
                  <p className="font-[family-name:var(--font-heading)] text-[20px] font-extrabold text-[#111318]">
                    Select a Venture Branch
                  </p>
                  <p className="mt-2 text-[14px] text-[#475569]">
                    Choose any of the six ventures on the left to inspect its dossier and expandable focus leaves.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================================================================
            MOBILE: VERTICAL EXPANDING TREE (< md: < 768px)
           ================================================================ */}
        <div className="md:hidden pt-5">
          {/* Root Card */}
          <div className="relative rounded-[18px] border-2 border-[#0c2d48]/75 bg-white/95 p-4 text-[#111318] shadow-[0_14px_32px_-16px_rgba(12,45,72,0.25)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#2587B8]">
                  {PARENT_COMPANY.eyebrow}
                </span>
                <h3 className="mt-1 font-[family-name:var(--font-heading)] text-[20px] font-extrabold leading-tight text-[#111318]">
                  {PARENT_COMPANY.name}
                </h3>
                <p className="mt-1 text-[13px] font-medium text-[#475569]">
                  {PARENT_COMPANY.tagline}
                </p>
                <p className="mt-2 font-mono text-[10.5px] font-bold text-[#0c2d48] tabular-nums">
                  {PARENT_COMPANY.summary}
                </p>
              </div>
              <a
                href={PARENT_COMPANY.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Al Jabin Corporation website"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0c2d48]/15 bg-[#EDF4F7] p-1.5"
              >
                <img
                  src={PARENT_COMPANY.logoSrc}
                  alt=""
                  className="h-full w-full object-contain"
                />
              </a>
            </div>

            <span
              aria-hidden="true"
              className="absolute -bottom-[8px] left-[14px] h-[14px] w-[14px] rounded-full border-2 border-white bg-[#0c2d48]"
            />
          </div>

          {/* Left Vertical Trunk & Venture Branches (tight mobile indentation for maximum text space) */}
          <div className="ml-[20px] border-l-2 border-[#0c2d48]/35 pl-3.5 sm:ml-[26px] sm:pl-5 pt-4 flex flex-col gap-3">
            {CORPORATE_VENTURES.map((venture, idx) => {
              const isExpanded = activeIndex === idx;

              return (
                <div key={venture.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute top-[28px] -left-[16px] sm:-left-[22px] h-[2px] w-[16px] sm:w-[22px] transition-colors ${
                      isExpanded ? 'bg-[#0c2d48]' : 'bg-[#0c2d48]/35'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute top-[23px] -left-[5px] z-10 h-[10px] w-[10px] rounded-full border-2 border-white transition-colors ${
                      isExpanded ? 'bg-[#0c2d48]' : 'bg-[#39A9D5]'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => handleSelectVenture(idx)}
                    aria-expanded={isExpanded}
                    className={`flex min-h-[60px] w-full items-center justify-between gap-2.5 rounded-[16px] border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isExpanded
                        ? 'border-[#0c2d48] bg-[#0c2d48] text-white shadow-[0_12px_26px_-14px_rgba(12,45,72,0.45)]'
                        : 'border-white/60 bg-white/85 text-[#111318] hover:bg-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0c2d48]/10 bg-white p-1.5">
                        <img
                          src={venture.logoSrc}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-mono text-[10px] font-bold tabular-nums shrink-0 ${
                              isExpanded ? 'text-[#7fd3f2]' : 'text-[#2587B8]'
                            }`}
                          >
                            {venture.number}
                          </span>
                          <span className="font-[family-name:var(--font-heading)] text-[14.5px] font-bold leading-snug">
                            {venture.name}
                          </span>
                        </div>
                        <span
                          className={`block text-[11.5px] leading-snug ${
                            isExpanded ? 'text-white/80' : 'text-[#475569]'
                          }`}
                        >
                          {venture.industry}
                        </span>
                      </div>
                    </div>

                    <ChevronDown
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-white' : 'text-[#475569]'
                      }`}
                    />
                  </button>

                  {/* Nested Expanding Sub-Tree */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: EASE_CURVE }}
                        className="ml-2.5 sm:ml-4 mt-2.5 border-l-2 border-[#2587B8] pl-3 sm:pl-4 flex flex-col gap-3"
                      >
                        <div className="rounded-[16px] border border-white/60 bg-white/95 p-3.5 sm:p-4 text-[#111318]">
                          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#2587B8]">
                            Branch {venture.number} · {venture.role}
                          </p>
                          <h4 className="mt-1 font-[family-name:var(--font-heading)] text-[18px] font-extrabold text-[#111318]">
                            {venture.name}
                          </h4>

                          <div className="mt-2 space-y-1.5 text-[13.5px] leading-[1.55] text-[#111318]/85">
                            <p>
                              <strong className="font-bold text-[#111318]">Problem:</strong>{' '}
                              {venture.problem}
                            </p>
                            <p>
                              <strong className="font-bold text-[#0c2d48]">Solution:</strong>{' '}
                              {venture.solution}
                            </p>
                          </div>

                          <p className="mt-2.5 font-mono text-[11px] font-semibold text-[#475569]">
                            {venture.techStack.join(' · ')}
                          </p>

                          <div className="mt-3.5 flex flex-col gap-2">
                            <a
                              href={venture.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#111318] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#1f242d]"
                            >
                              <span>Visit {venture.name}</span>
                              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                            </a>

                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenVenturePage(venture)}
                                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1 rounded-full border border-[#0c2d48]/20 bg-[#EDF4F7] px-2.5 text-[12px] font-semibold text-[#0c2d48] cursor-pointer"
                              >
                                <span className="truncate">
                                  {venture.internalRoute === '/floraxen-labs'
                                    ? '13 Builds'
                                    : 'Details'}
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setActiveIndex(null)}
                                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1 rounded-full border border-[#0c2d48]/15 bg-white px-2.5 text-[12px] font-semibold text-[#475569] cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>Collapse</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Expandable Focus Leaves on Mobile */}
                        <div className="ml-1.5 border-l-2 border-[#0c2d48]/25 pl-3 flex flex-col gap-2">
                          {venture.focusAreas.map((leaf, leafIdx) => (
                            <ExpandableFocusLeafRow
                              key={`mob-${leaf.id}`}
                              ventureNumber={venture.number}
                              leaf={leaf}
                              leafIdx={leafIdx}
                              isExpanded={Boolean(expandedLeafIds[leaf.id])}
                              onToggle={() => handleToggleLeaf(leaf.id)}
                              prefersReducedMotion={Boolean(prefersReducedMotion)}
                            />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

interface VentureDossierCardProps {
  venture: CorporateVentureNode;
  showDesktopVertex: boolean;
  hideCollapseButton?: boolean;
  prefersReducedMotion: boolean;
  onCollapse: () => void;
  onOpenVenturePage: () => void;
}

function VentureDossierCard({
  venture,
  showDesktopVertex,
  hideCollapseButton = false,
  prefersReducedMotion,
  onCollapse,
  onOpenVenturePage,
}: VentureDossierCardProps) {
  return (
    <div className="relative flex min-h-[224px] flex-col justify-between rounded-[20px] border-2 border-[#0c2d48]/75 bg-white/95 p-4 xl:p-5 text-[#111318] shadow-[0_16px_38px_-16px_rgba(12,45,72,0.28)]">
      {showDesktopVertex && (
        <motion.span
          aria-hidden="true"
          initial={prefersReducedMotion ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: EASE_CURVE }}
          className="absolute top-[112px] -left-[8px] z-10 h-[14px] w-[14px] -translate-y-1/2 rounded-full border-2 border-white bg-[#0c2d48]"
        />
      )}

      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href={venture.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit ${venture.name}`}
            className="flex h-10 w-10 xl:h-11 xl:w-11 shrink-0 items-center justify-center rounded-xl border border-[#0c2d48]/12 bg-[#EDF4F7] p-1.5 transition-transform hover:scale-105"
          >
            <img src={venture.logoSrc} alt="" className="h-full w-full object-contain" />
          </a>
          <div className="min-w-0">
            <p className="font-mono text-[10px] xl:text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#2587B8] truncate">
              Branch {venture.number} · {venture.industry}
            </p>
            <h3 className="mt-0.5 font-[family-name:var(--font-heading)] text-[20px] xl:text-[22px] font-extrabold leading-tight tracking-tight text-[#111318] truncate">
              {venture.name}
            </h3>
          </div>
        </div>

        {!hideCollapseButton && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse branch details"
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-[#0c2d48]/15 bg-[#EDF4F7]/80 px-2.5 xl:px-3 text-[11px] font-semibold text-[#0c2d48] transition-colors hover:bg-[#EDF4F7] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Collapse</span>
          </button>
        )}
      </div>

      <div className="mt-2.5 space-y-1.5 text-[13px] xl:text-[13.5px] leading-[1.48] text-[#111318]/85">
        <p className="line-clamp-2">
          <strong className="font-bold text-[#111318]">Problem:</strong> {venture.problem}
        </p>
        <p className="line-clamp-2">
          <strong className="font-bold text-[#0c2d48]">Solution:</strong> {venture.solution}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#0c2d48]/10 pt-3">
        <span className="font-mono text-[10.5px] xl:text-[11px] font-semibold text-[#475569] truncate max-w-full">
          {venture.role} · {venture.techStack.slice(0, 3).join(' · ')}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenVenturePage}
            className="inline-flex h-9 items-center justify-center gap-1 rounded-full border border-[#0c2d48]/20 bg-white px-3 xl:px-3.5 text-[11.5px] xl:text-[12px] font-semibold text-[#0c2d48] whitespace-nowrap transition-colors hover:bg-[#EDF4F7] cursor-pointer"
          >
            <span>
              {venture.internalRoute === '/floraxen-labs' ? '13 Live Builds' : 'View Details'}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <a
            href={venture.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center justify-center gap-1 rounded-full bg-[#111318] px-3.5 xl:px-4 text-[11.5px] xl:text-[12px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#1f242d]"
          >
            <span>Visit Live</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

interface FocusSubTreeCardProps {
  venture: CorporateVentureNode;
  expandedLeafIds: Record<string, boolean>;
  showDesktopVertex: boolean;
  prefersReducedMotion: boolean;
  onToggleLeaf: (leafId: string) => void;
  onToggleAll: () => void;
}

function FocusSubTreeCard({
  venture,
  expandedLeafIds,
  showDesktopVertex,
  prefersReducedMotion,
  onToggleLeaf,
  onToggleAll,
}: FocusSubTreeCardProps) {
  const allOpen = venture.focusAreas.every((l) => Boolean(expandedLeafIds[l.id]));

  return (
    <div className="relative rounded-[20px] border border-white/55 bg-white/85 p-4 xl:p-5 shadow-[0_14px_34px_-18px_rgba(12,45,72,0.22)]">
      {showDesktopVertex && (
        <motion.span
          aria-hidden="true"
          initial={prefersReducedMotion ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: EASE_CURVE }}
          className="absolute top-[46px] -left-[7px] z-10 h-[12px] w-[12px] -translate-y-1/2 rounded-full border-2 border-white bg-[#2587B8]"
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0c2d48]/10 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="h-4 w-4 shrink-0 text-[#2587B8]" aria-hidden="true" />
          <span className="font-mono text-[10.5px] xl:text-[11px] font-bold uppercase tracking-[0.11em] text-[#0c2d48] truncate">
            Focus Sub-Tree · {venture.focusAreas.length} Branches
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleAll}
          className="inline-flex items-center gap-1 font-mono text-[10.5px] xl:text-[11px] font-bold text-[#2587B8] hover:text-[#0c2d48] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{allOpen ? 'Collapse Leaves' : 'Expand All'}</span>
        </button>
      </div>

      <div className="ml-2 mt-3 border-l-2 border-[#0c2d48]/25 pl-3.5 xl:pl-4 flex flex-col gap-2.5">
        {venture.focusAreas.map((leaf, leafIdx) => (
          <ExpandableFocusLeafRow
            key={leaf.id}
            ventureNumber={venture.number}
            leaf={leaf}
            leafIdx={leafIdx}
            isExpanded={Boolean(expandedLeafIds[leaf.id])}
            onToggle={() => onToggleLeaf(leaf.id)}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>
    </div>
  );
}

interface ExpandableFocusLeafRowProps {
  ventureNumber: string;
  leaf: CorporateFocusLeaf;
  leafIdx: number;
  isExpanded: boolean;
  onToggle: () => void;
  prefersReducedMotion: boolean;
}

function ExpandableFocusLeafRow({
  ventureNumber,
  leaf,
  leafIdx,
  isExpanded,
  onToggle,
  prefersReducedMotion,
}: ExpandableFocusLeafRowProps) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className={`absolute top-[22px] -left-[16px] xl:-left-[18px] h-[2px] w-[16px] xl:w-[18px] transition-colors ${
          isExpanded ? 'bg-[#0c2d48]' : 'bg-[#0c2d48]/30'
        }`}
      />
      <span
        aria-hidden="true"
        className={`absolute top-[18px] -left-[5px] z-10 h-[9px] w-[9px] rounded-full border border-white transition-colors ${
          isExpanded ? 'bg-[#0c2d48]' : 'bg-[#39A9D5]'
        }`}
      />

      <div
        className={`rounded-xl border transition-colors ${
          isExpanded
            ? 'border-[#0c2d48]/30 bg-white shadow-[0_10px_24px_-14px_rgba(12,45,72,0.22)]'
            : 'border-white/70 bg-[#EDF4F7]/85 hover:bg-white'
        }`}
      >
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          className="flex min-h-[44px] w-full items-center justify-between gap-2.5 px-3 sm:px-3.5 py-2.5 text-left cursor-pointer"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors ${
                isExpanded ? 'bg-[#0c2d48] text-white' : 'bg-[#0c2d48]/10 text-[#0c2d48]'
              }`}
            >
              <Check className="h-3 w-3 stroke-[2.75]" />
            </span>
            <span className="font-[family-name:var(--font-heading)] text-[13.5px] sm:text-[14px] font-bold leading-snug text-[#111318]">
              {leaf.title}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-[10.5px] sm:text-[11px] font-bold text-[#2587B8] tabular-nums">
              {ventureNumber}.{leafIdx + 1}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 text-[#475569] transition-transform duration-200 ${
                isExpanded ? 'rotate-180 text-[#0c2d48]' : ''
              }`}
            />
          </div>
        </button>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: EASE_CURVE }}
              className="overflow-hidden"
            >
              <div className="border-t border-[#0c2d48]/10 px-3 sm:px-3.5 pb-3.5 pt-2.5 text-[13px] leading-[1.58] text-[#111318]/80">
                <p>{leaf.summary}</p>
                <ul className="mt-2 space-y-1">
                  {leaf.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[12.5px] text-[#475569]">
                      <span
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#39A9D5]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {leaf.proofLinks && leaf.proofLinks.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#0c2d48]/10 pt-2">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#0c2d48]">
                      Shipped Proof:
                    </span>
                    {leaf.proofLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11.5px] font-bold text-[#2587B8] hover:text-[#0c2d48] hover:underline underline-offset-4"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
