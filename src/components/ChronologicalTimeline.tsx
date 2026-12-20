import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Film,
  MapPin,
  Rows3,
} from 'lucide-react';
import { MONTHS_2025_2026, compareChronicleEvents } from '../data/events';
import { ChronicleEvent, EventTheme } from '../types/chronicle';
import { ResilientImage, isVideoPlate } from './ResilientImage';

type TimelineOrientation = 'horizontal' | 'vertical';

interface DeferredCardImageProps {
  src: string;
  alt: string;
  mediaType?: 'image' | 'video';
  fallbackTitle: string;
  rootRef: React.RefObject<HTMLDivElement | null> | null;
}

function DeferredCardImage({
  src,
  alt,
  mediaType,
  fallbackTitle,
  rootRef,
}: DeferredCardImageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(
    () => typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (shouldLoad) return;
    const node = hostRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      {
        root: rootRef?.current ?? null,
        rootMargin: '220px 220px',
      }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoad, rootRef]);

  return (
    <div ref={hostRef} className="w-full h-full bg-parchment/60">
      {shouldLoad && (
        <ResilientImage
          src={src}
          alt={alt}
          mediaType={mediaType}
          showVideoBadge={false}
          fallbackTitle={fallbackTitle}
          className="transition-transform duration-300 group-hover:scale-[1.02]"
        />
      )}
    </div>
  );
}

interface ChronologicalTimelineProps {
  events: ChronicleEvent[];
  bookmarkedIds: string[];
  yearFilter: 'all' | 2025 | 2026;
  themeFilter: 'all' | EventTheme;
  searchQuery: string;
  activeMonthIndex: number | null;
  monthScrollTrigger: number;
  onSelectMonth: (monthIndex: number) => void;
  onResetFilters: () => void;
  onOpenReader: (event: ChronicleEvent) => void;
  onToggleBookmark: (id: string) => void;
  onOpenChaptersDirectory: () => void;
}

interface MonthBucket {
  index: number;
  short: string;
  year: 2025 | 2026;
  label: string;
  events: ChronicleEvent[];
}

export function ChronologicalTimeline({
  events,
  bookmarkedIds,
  yearFilter,
  themeFilter,
  searchQuery,
  activeMonthIndex,
  monthScrollTrigger,
  onSelectMonth,
  onResetFilters,
  onOpenReader,
  onToggleBookmark,
  onOpenChaptersDirectory,
}: ChronologicalTimelineProps) {
  const [orientation, setOrientation] = useState<TimelineOrientation>('horizontal');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const horizontalTrackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const hasActiveFilter =
    yearFilter !== 'all' ||
    themeFilter !== 'all' ||
    searchQuery.trim() !== '';

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...events]
      .sort(compareChronicleEvents)
      .filter((evt) => {
        if (yearFilter !== 'all' && evt.year !== yearFilter) return false;
        if (themeFilter !== 'all' && evt.theme !== themeFilter) return false;
        if (q) {
          const haystack = [
            evt.title,
            evt.subtitle,
            evt.location,
            evt.displayDate,
            evt.theme,
            evt.excerpt,
            evt.authorName ?? '',
            ...evt.people,
            ...evt.narrative,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });
  }, [events, yearFilter, themeFilter, searchQuery]);

  const monthBuckets: MonthBucket[] = useMemo(() => {
    const byMonth = new Map<number, ChronicleEvent[]>();
    for (const evt of filteredEvents) {
      const list = byMonth.get(evt.monthIndex) ?? [];
      list.push(evt);
      byMonth.set(evt.monthIndex, list);
    }

    const showEmptyMonths = themeFilter === 'all' && searchQuery.trim() === '';

    return MONTHS_2025_2026.filter((m) => yearFilter === 'all' || m.year === yearFilter)
      .map((m) => ({
        index: m.index,
        short: m.short,
        year: m.year,
        label: m.label,
        events: byMonth.get(m.index) ?? [],
      }))
      .filter((bucket) => showEmptyMonths || bucket.events.length > 0);
  }, [filteredEvents, yearFilter, themeFilter, searchQuery]);

  const updateScrollState = () => {
    const el = horizontalTrackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 1) {
      setScrollProgress(0);
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    const progress = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    setScrollProgress(progress);
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft < maxScroll - 8);
  };

  useEffect(() => {
    if (orientation !== 'horizontal') return;
    const frame = requestAnimationFrame(updateScrollState);
    window.addEventListener('resize', updateScrollState);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [orientation, monthBuckets.length, filteredEvents.length]);

  useEffect(() => {
    if (monthScrollTrigger === 0 || activeMonthIndex === null) return;

    const root = sectionRef.current;
    if (!root) return;

    const target = root.querySelector<HTMLElement>(
      `[data-timeline-month="${activeMonthIndex}"]`
    );

    if (orientation === 'horizontal' && horizontalTrackRef.current && target) {
      const container = horizontalTrackRef.current;
      const targetLeft = target.offsetLeft - 24;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
      root.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (orientation === 'vertical' && target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeMonthIndex, monthScrollTrigger, orientation]);

  const handleHorizontalStep = (direction: 'prev' | 'next') => {
    const el = horizontalTrackRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const handleJumpYear = (year: 2025 | 2026) => {
    const firstMonthOfYear = monthBuckets.find((b) => b.year === year);
    if (!firstMonthOfYear) return;
    onSelectMonth(firstMonthOfYear.index);
  };

  const renderEventMedia = (evt: ChronicleEvent, compact = false) => {
    const lead = evt.photos[0];
    if (!lead) return null;

    const isVideo = isVideoPlate(lead.src, lead.mediaType);

    return (
      <button
        type="button"
        onClick={() => onOpenReader(evt)}
        aria-label={`Open ${evt.title}`}
        className={`relative block w-full overflow-hidden bg-paper border-b border-hairline cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lapis ${
          compact ? 'h-36' : 'h-44 sm:h-48'
        }`}
      >
        <DeferredCardImage
          src={lead.src}
          alt={lead.alt}
          mediaType={lead.mediaType}
          fallbackTitle={evt.title}
          rootRef={orientation === 'horizontal' ? horizontalTrackRef : null}
        />
        {isVideo && (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 bg-paper/85 border border-hairline font-mono text-[10px] uppercase tracking-wider text-ink">
            <Film className="w-3 h-3 text-azure" />
            <span>Video</span>
          </span>
        )}
        {evt.photos.length > 1 && (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 bg-paper/85 border border-hairline font-mono text-[10px] uppercase tracking-wider text-ink tabular-nums">
            {evt.photos.length} Plates
          </span>
        )}
      </button>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="chronological-timeline"
      aria-label="Chronological Timeline from January 2025 to December 2026"
      className="bg-paper border-b border-hairline py-10 sm:py-14 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Timeline Header & Orientation Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-hairline">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-azure tabular-nums">
              Chronological Explorer · Jan 2025 — Dec 2026
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink">
              Two Years in Sequence
            </h2>
            <p className="text-sm text-ink-muted max-w-2xl">
              Explore every recorded milestone across Secondary 1 and Secondary 2 in chronological order. Switch freely between horizontal track scrolling and a vertical reading spine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick Year Jump Buttons */}
            {yearFilter === 'all' && monthBuckets.length > 0 && (
              <div
                role="group"
                aria-label="Jump to year on timeline"
                className="inline-flex items-center border border-hairline rounded-md bg-limestone/70 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => handleJumpYear(2025)}
                  className="px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Jump 2025
                </button>
                <span aria-hidden="true" className="h-3.5 w-px bg-hairline" />
                <button
                  type="button"
                  onClick={() => handleJumpYear(2026)}
                  className="px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Jump 2026
                </button>
              </div>
            )}

            {/* Orientation Switcher: Horizontal vs Vertical */}
            <div
              role="group"
              aria-label="Timeline scroll layout"
              className="inline-flex items-center p-1 bg-parchment border border-hairline rounded-md"
            >
              <button
                type="button"
                onClick={() => setOrientation('horizontal')}
                aria-pressed={orientation === 'horizontal'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis ${
                  orientation === 'horizontal'
                    ? 'bg-lapis text-on-accent'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Columns3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Horizontal</span>
              </button>
              <button
                type="button"
                onClick={() => setOrientation('vertical')}
                aria-pressed={orientation === 'vertical'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis ${
                  orientation === 'vertical'
                    ? 'bg-lapis text-on-accent'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Rows3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Vertical</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Status Bar */}
        <div className="pt-4 pb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted tabular-nums">
            {filteredEvents.length}{' '}
            {filteredEvents.length === 1 ? 'chapter' : 'chapters'} displayed
            {hasActiveFilter ? ' matching current filter' : ' across 24 months'}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-xs text-ink-muted hover:text-ink underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
            <button
              type="button"
              onClick={onOpenChaptersDirectory}
              className="text-xs font-medium text-azure hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Full Chapter Directory →
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filteredEvents.length === 0 ? (
          <div className="py-14 px-6 text-center border border-hairline rounded-sm bg-limestone/40">
            <p className="font-serif text-2xl text-ink">
              No timeline events match this filter
            </p>
            <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto">
              Clear your search query or reset year and theme filters to view the full January 2025 – December 2026 archive.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset Timeline Filters
            </button>
          </div>
        ) : orientation === 'horizontal' ? (
          /* ================= HORIZONTAL SCROLL TIMELINE ================= */
          <div className="space-y-4">
            {/* Horizontal Track Controls + Scroll Progress */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <span className="font-mono text-[11px] text-ink-muted tabular-nums whitespace-nowrap">
                  {yearFilter === 2026 ? 'Jan 2026' : 'Jan 2025'}
                </span>
                <div
                  aria-hidden="true"
                  className="flex-1 h-1 bg-parchment rounded-full overflow-hidden"
                >
                  <div
                    className="h-full bg-lapis transition-[width] duration-150"
                    style={{ width: `${Math.max(8, Math.round(scrollProgress * 100))}%` }}
                  />
                </div>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums whitespace-nowrap">
                  {yearFilter === 2025 ? 'Dec 2025' : 'Dec 2026'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleHorizontalStep('prev')}
                  disabled={!canScrollLeft}
                  aria-label="Scroll timeline earlier"
                  className="inline-flex items-center justify-center w-9 h-9 border border-hairline rounded-md bg-limestone text-ink hover:border-azure/60 disabled:opacity-35 disabled:cursor-default transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => handleHorizontalStep('next')}
                  disabled={!canScrollRight}
                  aria-label="Scroll timeline later"
                  className="inline-flex items-center justify-center w-9 h-9 border border-hairline rounded-md bg-limestone text-ink hover:border-azure/60 disabled:opacity-35 disabled:cursor-default transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Scrollable Horizontal Rail + Cards */}
            <div
              ref={horizontalTrackRef}
              onScroll={updateScrollState}
              tabIndex={0}
              aria-label="Horizontal chronological timeline track"
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  handleHorizontalStep('next');
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  handleHorizontalStep('prev');
                }
              }}
              className="timeline-scrollbar overflow-x-auto pb-5 pt-2 snap-x snap-mandatory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
            >
              <div className="relative inline-flex items-stretch gap-5 min-w-full px-1">
                {/* Continuous Horizontal Chronology Rail */}
                <div
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-[21px] h-px bg-hairline pointer-events-none"
                />

                {monthBuckets.map((bucket) => {
                  const isMonthActive = activeMonthIndex === bucket.index;

                  if (bucket.events.length === 0) {
                    return (
                      <div
                        key={`month-empty-${bucket.index}`}
                        data-timeline-month={bucket.index}
                        className="relative shrink-0 w-36 sm:w-44 snap-start flex flex-col"
                      >
                        {/* Month Axis Marker */}
                        <div className="relative z-10 flex items-center gap-2 pb-4">
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rotate-45 bg-paper border border-hairline shrink-0"
                          />
                          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted/75 tabular-nums whitespace-nowrap bg-paper pr-2">
                            {bucket.label}
                          </span>
                        </div>

                        <div className="flex-1 border border-dashed border-hairline/70 rounded-sm bg-limestone/20 p-4 flex flex-col justify-between min-h-[220px]">
                          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted/70">
                            {bucket.year === 2025 ? 'Sec 1 Interval' : 'Sec 2 Interval'}
                          </p>
                          <p className="text-xs text-ink-muted/75 leading-relaxed">
                            No recorded class chapter in {bucket.label}.
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={`month-${bucket.index}`}
                      data-timeline-month={bucket.index}
                      className="relative shrink-0 snap-start flex items-stretch gap-4"
                    >
                      {bucket.events.map((evt, evtIdx) => {
                        const isBookmarked = bookmarkedIds.includes(evt.id);
                        return (
                          <article
                            key={evt.id}
                            className="group relative shrink-0 w-[82vw] sm:w-[350px] lg:w-[375px] flex flex-col"
                          >
                            {/* Axis Node Header */}
                            <div className="relative z-10 flex items-center justify-between gap-2 pb-4">
                              <button
                                type="button"
                                onClick={() => onSelectMonth(bucket.index)}
                                className="inline-flex items-center gap-2 bg-paper pr-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
                              >
                                <span
                                  aria-hidden="true"
                                  className={`w-3 h-3 rotate-45 border transition-colors shrink-0 ${
                                    isMonthActive
                                      ? 'bg-azure border-on-accent'
                                      : 'bg-lapis border-azure/80'
                                  }`}
                                />
                                <span className="font-mono text-[11px] uppercase tracking-wider text-azure tabular-nums whitespace-nowrap">
                                  {evtIdx === 0 ? bucket.label : evt.displayDate}
                                </span>
                              </button>

                              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted bg-paper pl-2 tabular-nums whitespace-nowrap">
                                Ch. {evt.chapterNumber}
                              </span>
                            </div>

                            {/* Event Card */}
                            <div
                              className={`flex-1 flex flex-col bg-limestone/85 border rounded-sm overflow-hidden transition-colors ${
                                isMonthActive
                                  ? 'border-azure/70'
                                  : 'border-hairline hover:border-azure/55'
                              }`}
                            >
                              {renderEventMedia(evt, true)}

                              <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                                <div className="space-y-2.5">
                                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                                    {evt.displayDate} · {evt.theme}
                                  </p>

                                  <h3 className="font-serif text-xl sm:text-2xl font-medium leading-snug text-ink text-balance">
                                    <button
                                      type="button"
                                      onClick={() => onOpenReader(evt)}
                                      className="text-left hover:text-azure transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
                                    >
                                      {evt.title}
                                    </button>
                                  </h3>

                                  <p className="text-sm text-ink-muted leading-relaxed line-clamp-2">
                                    {evt.subtitle || evt.excerpt}
                                  </p>
                                </div>

                                <div className="space-y-3 pt-3 border-t border-hairline/80">
                                  <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                                    <MapPin
                                      className="w-3.5 h-3.5 text-azure shrink-0"
                                      strokeWidth={1.75}
                                    />
                                    <span className="truncate">{evt.location}</span>
                                  </div>

                                  <div className="flex items-center justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() => onOpenReader(evt)}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
                                      <span>Read Chapter</span>
                                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => onToggleBookmark(evt.id)}
                                      aria-pressed={isBookmarked}
                                      aria-label={
                                        isBookmarked
                                          ? `Remove ${evt.title} from My Reading List`
                                          : `Save ${evt.title} to My Reading List`
                                      }
                                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                        isBookmarked
                                          ? 'border-azure/60 bg-parchment text-azure'
                                          : 'border-hairline bg-paper text-ink-muted hover:text-ink hover:border-ink/40'
                                      }`}
                                    >
                                      <Bookmark
                                        className="w-3.5 h-3.5"
                                        strokeWidth={1.75}
                                        fill={isBookmarked ? 'currentColor' : 'none'}
                                      />
                                      <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ================= VERTICAL SCROLL TIMELINE ================= */
          <div className="relative pl-7 sm:pl-12 space-y-8">
            {/* Continuous Vertical Timeline Spine */}
            <div
              aria-hidden="true"
              className="absolute left-[10px] sm:left-[18px] top-3 bottom-3 w-px bg-gradient-to-b from-azure via-lapis/60 to-hairline"
            />

            {monthBuckets.map((bucket, idx) => {
              const prevBucket = idx > 0 ? monthBuckets[idx - 1] : null;
              const isNewYear = !prevBucket || prevBucket.year !== bucket.year;
              const isMonthActive = activeMonthIndex === bucket.index;

              return (
                <div
                  key={`v-month-${bucket.index}`}
                  data-timeline-month={bucket.index}
                  className="scroll-mt-24 space-y-4"
                >
                  {isNewYear && (
                    <div className="relative pt-2 pb-1">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[22px] sm:-left-[35px] top-3.5 w-3.5 h-3.5 rotate-45 bg-azure border border-on-accent"
                      />
                      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-hairline">
                        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
                          {bucket.year}{' '}
                          <span className="font-sans text-sm font-normal text-ink-muted ml-2">
                            {bucket.year === 2025 ? 'Secondary 1 · 1 Francis' : 'Secondary 2 · 2 Francis'}
                          </span>
                        </h3>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                          {
                            filteredEvents.filter((e) => e.year === bucket.year)
                              .length
                          }{' '}
                          chapters
                        </span>
                      </div>
                    </div>
                  )}

                  {bucket.events.length === 0 ? (
                    <div className="relative py-2 flex items-center justify-between gap-4 text-xs text-ink-muted/75">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[21px] sm:-left-[34px] top-3 w-2 h-2 rotate-45 bg-paper border border-hairline"
                      />
                      <span className="font-mono uppercase tracking-wider tabular-nums">
                        {bucket.label}
                      </span>
                      <span className="h-px flex-1 bg-hairline/50" />
                      <span className="italic">No recorded chapter</span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="relative flex items-center justify-between gap-3">
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[22px] sm:-left-[35px] top-1 w-3 h-3 rotate-45 border ${
                            isMonthActive
                              ? 'bg-azure border-on-accent'
                              : 'bg-lapis border-azure/80'
                          }`}
                        />
                        <span className="font-mono text-xs uppercase tracking-[0.18em] text-azure tabular-nums">
                          {bucket.label}
                        </span>
                        <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                          {bucket.events.length}{' '}
                          {bucket.events.length === 1 ? 'milestone' : 'milestones'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {bucket.events.map((evt) => {
                          const isBookmarked = bookmarkedIds.includes(evt.id);
                          return (
                            <article
                              key={evt.id}
                              className={`group flex flex-col bg-limestone/85 border rounded-sm overflow-hidden transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_360px] ${
                                isMonthActive
                                  ? 'border-azure/70'
                                  : 'border-hairline hover:border-azure/55'
                              }`}
                            >
                              {renderEventMedia(evt)}

                              <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                                <div className="space-y-2">
                                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                                    Ch. {evt.chapterNumber} · {evt.displayDate} · {evt.theme}
                                  </p>

                                  <h4 className="font-serif text-xl sm:text-2xl font-medium leading-snug text-ink text-balance">
                                    <button
                                      type="button"
                                      onClick={() => onOpenReader(evt)}
                                      className="text-left hover:text-azure transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
                                    >
                                      {evt.title}
                                    </button>
                                  </h4>

                                  <p className="text-sm text-ink-muted leading-relaxed line-clamp-2">
                                    {evt.subtitle || evt.excerpt}
                                  </p>
                                </div>

                                <div className="space-y-3 pt-3 border-t border-hairline/80">
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                                    <span className="inline-flex items-center gap-1.5 min-w-0">
                                      <MapPin
                                        className="w-3.5 h-3.5 text-azure shrink-0"
                                        strokeWidth={1.75}
                                      />
                                      <span className="truncate">{evt.location}</span>
                                    </span>
                                    <span className="font-mono text-[11px] tabular-nums shrink-0">
                                      {evt.photos.length}{' '}
                                      {evt.photos.length === 1 ? 'plate' : 'plates'}
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() => onOpenReader(evt)}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
                                      <span>Read Chapter</span>
                                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => onToggleBookmark(evt.id)}
                                      aria-pressed={isBookmarked}
                                      aria-label={
                                        isBookmarked
                                          ? `Remove ${evt.title} from My Reading List`
                                          : `Save ${evt.title} to My Reading List`
                                      }
                                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                        isBookmarked
                                          ? 'border-azure/60 bg-parchment text-azure'
                                          : 'border-hairline bg-paper text-ink-muted hover:text-ink hover:border-ink/40'
                                      }`}
                                    >
                                      <Bookmark
                                        className="w-3.5 h-3.5"
                                        strokeWidth={1.75}
                                        fill={isBookmarked ? 'currentColor' : 'none'}
                                      />
                                      <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
