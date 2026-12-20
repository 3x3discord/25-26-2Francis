import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Calendar, Film, Images, X } from 'lucide-react';
import { MONTHS_2025_2026, compareChronicleEvents } from '../data/events';
import { ChronicleEvent, EventPhoto } from '../types/chronicle';
import { ResilientImage, isVideoPlate } from './ResilientImage';

interface PlateFrame {
  event: ChronicleEvent;
  photo: EventPhoto;
}

interface PlatesPageProps {
  events: ChronicleEvent[];
  initialMonthIndex?: number | null;
  onBackToOverview: () => void;
  onOpenPhoto: (event: ChronicleEvent, photo: EventPhoto) => void;
  onOpenChapter: (event: ChronicleEvent) => void;
}

export function PlatesPage({
  events,
  initialMonthIndex = null,
  onBackToOverview,
  onOpenPhoto,
  onOpenChapter,
}: PlatesPageProps) {
  const [yearFilter, setYearFilter] = useState<'all' | 2025 | 2026>(() => {
    if (initialMonthIndex === null || initialMonthIndex === undefined) return 'all';
    return initialMonthIndex < 12 ? 2025 : 2026;
  });
  const [activeMonthIndex, setActiveMonthIndex] = useState<number | null>(
    initialMonthIndex ?? null
  );
  const [visibleCount, setVisibleCount] = useState(30);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const sortedEvents = useMemo(
    () => [...events].sort(compareChronicleEvents),
    [events]
  );

  const allFrames: PlateFrame[] = useMemo(
    () =>
      sortedEvents.flatMap((event) =>
        event.photos.map((photo) => ({ event, photo }))
      ),
    [sortedEvents]
  );

  const monthFrameMap = useMemo(() => {
    const map = new Map<number, PlateFrame[]>();
    for (const frame of allFrames) {
      const existing = map.get(frame.event.monthIndex) ?? [];
      existing.push(frame);
      map.set(frame.event.monthIndex, existing);
    }
    return map;
  }, [allFrames]);

  const filteredFrames = useMemo(() => {
    return allFrames.filter(({ event }) => {
      if (activeMonthIndex !== null && event.monthIndex !== activeMonthIndex) {
        return false;
      }
      if (yearFilter !== 'all' && event.year !== yearFilter) {
        return false;
      }
      return true;
    });
  }, [allFrames, yearFilter, activeMonthIndex]);

  const activeMonthMeta = useMemo(
    () =>
      activeMonthIndex !== null
        ? MONTHS_2025_2026.find((m) => m.index === activeMonthIndex) ?? null
        : null,
    [activeMonthIndex]
  );

  useEffect(() => {
    setVisibleCount(30);
  }, [yearFilter, activeMonthIndex]);

  const visibleFrames = useMemo(
    () => filteredFrames.slice(0, visibleCount),
    [filteredFrames, visibleCount]
  );
  const hasMoreFrames = visibleCount < filteredFrames.length;

  useEffect(() => {
    if (!hasMoreFrames) return;
    const node = loadMoreRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(prev + 30, filteredFrames.length));
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMoreFrames, filteredFrames.length]);

  const handleSelectYear = (yr: 'all' | 2025 | 2026) => {
    setYearFilter(yr);
    if (yr === 'all') {
      setActiveMonthIndex(null);
    } else if (
      activeMonthIndex !== null &&
      ((yr === 2025 && activeMonthIndex >= 12) ||
        (yr === 2026 && activeMonthIndex < 12))
    ) {
      setActiveMonthIndex(null);
    }
  };

  const handleSelectMonth = (monthIndex: number) => {
    if (activeMonthIndex === monthIndex) {
      setActiveMonthIndex(null);
      return;
    }
    const monthYear: 2025 | 2026 = monthIndex < 12 ? 2025 : 2026;
    if (yearFilter !== 'all' && yearFilter !== monthYear) {
      setYearFilter(monthYear);
    }
    setActiveMonthIndex(monthIndex);
  };

  const handleResetFilters = () => {
    setYearFilter('all');
    setActiveMonthIndex(null);
  };

  return (
    <div aria-label="Archival Plates Gallery">
      {/* Top Breadcrumb & Directory Heading */}
      <div className="max-w-6xl mx-auto px-6 pt-12 pb-8 lg:pt-14">
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-2 text-xs font-medium text-azure hover:underline underline-offset-4 cursor-pointer mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Overview</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Archival Contact Sheet · 2025 — 2026
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-medium tracking-tight text-ink text-balance">
              All Plates (2025 – 2026)
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Every photograph and video plate preserved from our chapters—select a year or month below to explore.
            </p>
          </div>

          <span className="font-mono text-xs text-ink-muted tabular-nums">
            Showing {filteredFrames.length} of {allFrames.length}{' '}
            {allFrames.length === 1 ? 'plate' : 'plates'}
          </span>
        </div>
      </div>

      {/* 24-Month Plates Timeline Scrubber */}
      <section
        aria-label="Plates Timeline Controls and Month Scrubber"
        className="bg-limestone/70 border-y border-hairline"
      >
        <div className="max-w-6xl mx-auto px-6 py-7 space-y-6">
          {/* Top Row: Year Segmented Control & Active Month Readout */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Filter plates by year"
                className="inline-flex items-center p-1 bg-parchment rounded-md border border-hairline"
              >
                {(['all', 2025, 2026] as const).map((yr) => {
                  const isActive = yearFilter === yr;
                  return (
                    <button
                      key={String(yr)}
                      type="button"
                      onClick={() => handleSelectYear(yr)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis ${
                        isActive
                          ? 'bg-paper text-ink shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {yr === 'all' ? 'All 24 Months' : String(yr)}
                    </button>
                  );
                })}
              </div>

              {activeMonthMeta && (
                <button
                  type="button"
                  onClick={() => setActiveMonthIndex(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-lapis text-on-accent hover:bg-lapis-hover rounded-sm transition-colors cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{activeMonthMeta.label}</span>
                  <X className="w-3.5 h-3.5 ml-0.5" strokeWidth={1.75} />
                </button>
              )}
            </div>

            {(yearFilter !== 'all' || activeMonthIndex !== null) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="self-start sm:self-auto text-xs text-ink-muted hover:text-ink underline underline-offset-4 cursor-pointer"
              >
                Show All Plates
              </button>
            )}
          </div>

          {/* Bottom Row: 24-Month Chronological Scrubber (Jan 2025 – Dec 2026) */}
          <div className="pt-4 border-t border-hairline">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                24-Month Plate Chronology · Jan 2025 — Dec 2026
              </span>
              <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                {activeMonthMeta
                  ? `Showing ${activeMonthMeta.label} (${filteredFrames.length} ${
                      filteredFrames.length === 1 ? 'plate' : 'plates'
                    })`
                  : 'Select a highlighted month to view its plates'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {([2025, 2026] as const).map((yearGroup) => {
                const yearMonths = MONTHS_2025_2026.filter(
                  (m) => m.year === yearGroup
                );
                const yearPlateCount = allFrames.filter(
                  (f) => f.event.year === yearGroup
                ).length;

                return (
                  <div
                    key={yearGroup}
                    className={`bg-paper border rounded-sm p-3 transition-colors ${
                      yearFilter === yearGroup
                        ? 'border-azure/60'
                        : 'border-hairline'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2 px-1">
                      <button
                        type="button"
                        onClick={() => handleSelectYear(yearGroup)}
                        className="font-serif text-base font-semibold text-ink hover:text-azure transition-colors tabular-nums cursor-pointer"
                      >
                        {yearGroup}
                      </button>
                      <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                        {yearPlateCount}{' '}
                        {yearPlateCount === 1 ? 'plate' : 'plates'}
                      </span>
                    </div>

                    <div className="grid grid-cols-6 sm:grid-cols-12 gap-1">
                      {yearMonths.map((month) => {
                        const monthFrames = monthFrameMap.get(month.index) ?? [];
                        const hasPlates = monthFrames.length > 0;
                        const isSelected = activeMonthIndex === month.index;
                        return (
                          <button
                            key={month.index}
                            type="button"
                            disabled={!hasPlates}
                            onClick={() =>
                              hasPlates && handleSelectMonth(month.index)
                            }
                            title={
                              hasPlates
                                ? `${month.label}: ${monthFrames.length} ${
                                    monthFrames.length === 1 ? 'plate' : 'plates'
                                  }`
                                : `${month.label} (No plates recorded)`
                            }
                            aria-pressed={isSelected}
                            className={`py-2 px-1 text-center rounded-sm transition-colors tabular-nums text-[11px] font-mono whitespace-nowrap ${
                              hasPlates
                                ? isSelected
                                  ? 'bg-lapis text-on-accent font-medium cursor-pointer'
                                  : 'bg-parchment text-ink font-medium hover:bg-lapis hover:text-on-accent cursor-pointer'
                                : 'text-ink-muted/45 cursor-default'
                            }`}
                          >
                            {month.short}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Filtered Plates Grid */}
      <section className="max-w-6xl mx-auto px-6 py-10 lg:py-14">
        {activeMonthMeta && filteredFrames.length > 0 && (
          <div className="mb-8 pb-4 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Images className="w-4 h-4 text-azure" strokeWidth={1.75} />
              <h2 className="font-serif text-2xl font-medium text-ink">
                {activeMonthMeta.label} Plates
              </h2>
              <span className="font-mono text-xs text-ink-muted tabular-nums">
                ({filteredFrames.length})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveMonthIndex(null)}
              className="text-xs font-medium text-azure hover:underline underline-offset-4 cursor-pointer"
            >
              View All Months →
            </button>
          </div>
        )}

        {filteredFrames.length === 0 ? (
          <div className="py-14 px-6 border border-hairline bg-limestone/50 rounded-sm text-center max-w-xl mx-auto">
            <p className="font-serif text-2xl text-ink">
              No plates recorded for{' '}
              {activeMonthMeta
                ? activeMonthMeta.label
                : yearFilter === 'all'
                  ? 'this period'
                  : yearFilter}
            </p>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Try selecting another highlighted month on the timeline above or view all recorded plates from 2025 and 2026.
            </p>
            {(yearFilter !== 'all' || activeMonthIndex !== null) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-6 px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover rounded-md cursor-pointer"
              >
                Show All Plates
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleFrames.map(({ event, photo }, idx) => {
                const isWide = filteredFrames.length >= 4 && idx % 5 === 0;
                const isVideo = isVideoPlate(photo.src, photo.mediaType);
                return (
                  <figure
                    key={`${event.id}-${photo.id}-${idx}`}
                    className={`group flex flex-col [content-visibility:auto] [contain-intrinsic-size:auto_320px] ${
                      isWide ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenPhoto(event, photo)}
                      className="block w-full overflow-hidden rounded-sm border border-hairline bg-limestone cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                    >
                      <div
                        className={`w-full overflow-hidden ${
                          isWide ? 'aspect-[16/9]' : 'aspect-[4/3]'
                        }`}
                      >
                        <ResilientImage
                          src={photo.src}
                          alt={photo.alt}
                          mediaType={photo.mediaType}
                          priority={idx < 3}
                          className="group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                          fallbackTitle={event.title}
                        />
                      </div>
                    </button>
                    <figcaption className="mt-2.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-serif italic text-sm text-ink line-clamp-1">
                          {photo.caption}
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenChapter(event)}
                          className="mt-0.5 text-xs text-ink-muted hover:text-azure hover:underline underline-offset-4 cursor-pointer text-left truncate max-w-full"
                        >
                          {event.chapterNumber
                            ? `Chapter ${event.chapterNumber} · ${event.title}`
                            : event.title}
                        </button>
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted shrink-0 tabular-nums">
                        {isVideo && (
                          <Film className="w-3 h-3 text-azure" strokeWidth={1.75} />
                        )}
                        <span>{event.displayDate}</span>
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
            {hasMoreFrames && (
              <div ref={loadMoreRef} className="mt-10 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) => Math.min(prev + 30, filteredFrames.length))
                  }
                  className="px-5 py-2.5 text-xs font-medium text-ink bg-limestone hover:bg-parchment border border-hairline rounded-md transition-colors cursor-pointer"
                >
                  Load More Plates ({filteredFrames.length - visibleFrames.length} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
