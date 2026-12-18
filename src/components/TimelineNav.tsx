import { Search, X } from 'lucide-react';
import { MONTHS_2025_2026 } from '../data/events';
import { ChronicleEvent, EventTheme } from '../types/chronicle';

interface TimelineNavProps {
  events: ChronicleEvent[];
  yearFilter: 'all' | 2025 | 2026;
  onYearFilterChange: (year: 'all' | 2025 | 2026) => void;
  themeFilter: 'all' | EventTheme;
  onThemeFilterChange: (theme: 'all' | EventTheme) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeMonthIndex: number | null;
  onSelectMonth: (monthIndex: number) => void;
  showSearch?: boolean;
}

const THEMES: Array<'all' | EventTheme> = [
  'all',
  'Beginnings',
  'Group Projects',
  'Class Events',
  'Competitions',
  'House-Related Events',
  'The Eventual End',
];

export function TimelineNav({
  events,
  yearFilter,
  onYearFilterChange,
  themeFilter,
  onThemeFilterChange,
  searchQuery,
  onSearchChange,
  activeMonthIndex,
  onSelectMonth,
  showSearch = true,
}: TimelineNavProps) {
  const monthEventMap = new Map<number, ChronicleEvent[]>();
  for (const evt of events) {
    const existing = monthEventMap.get(evt.monthIndex) ?? [];
    existing.push(evt);
    monthEventMap.set(evt.monthIndex, existing);
  }

  return (
    <section
      id="timeline"
      aria-label="Timeline Controls and Month Scrubber"
      className="bg-limestone/70 border-b border-hairline"
    >
      <div className="max-w-6xl mx-auto px-6 py-7 space-y-6">
        {/* Top Row: Segmented Year Tabs, Theme Filter, Search */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Year Segmented Control */}
            <div
              role="group"
              aria-label="Filter by year"
              className="inline-flex items-center p-1 bg-parchment rounded-md border border-hairline"
            >
              {(['all', 2025, 2026] as const).map((yr) => {
                const isActive = yearFilter === yr;
                return (
                  <button
                    key={String(yr)}
                    type="button"
                    onClick={() => onYearFilterChange(yr)}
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

            {/* Theme Segmented Buttons */}
            <div
              role="group"
              aria-label="Filter by chapter theme"
              className="flex flex-wrap items-center gap-1"
            >
              {THEMES.map((theme) => {
                const isActive = themeFilter === theme;
                return (
                  <button
                    key={theme}
                    type="button"
                    onClick={() => onThemeFilterChange(theme)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis ${
                      isActive
                        ? 'bg-lapis text-on-accent'
                        : 'text-ink-muted hover:text-ink hover:bg-parchment/80'
                    }`}
                  >
                    {theme === 'all' ? 'All Themes' : theme}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Input */}
          {showSearch && (
            <div className="relative w-full lg:w-72">
              <Search
                className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search titles, places, people..."
                aria-label="Search chronicle chapters"
                className="w-full pl-9 pr-8 py-2 text-sm bg-paper border border-hairline rounded-md text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis focus:border-lapis"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Bottom Row: 24-Month Chronological Scrubber (Jan 2025 – Dec 2026) */}
        <div className="pt-4 border-t border-hairline">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              24-Month Chronology · Jan 2025 — Dec 2026
            </span>
            <span className="font-mono text-[11px] text-ink-muted tabular-nums">
              Select a marked month to jump directly to its timeline milestone
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[2025, 2026].map((yearGroup) => {
              const yearMonths = MONTHS_2025_2026.filter((m) => m.year === yearGroup);
              return (
                <div
                  key={yearGroup}
                  className="bg-paper border border-hairline rounded-sm p-3"
                >
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="font-serif text-base font-semibold text-ink tabular-nums">
                      {yearGroup}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                      {events.filter((e) => e.year === yearGroup).length} chapters
                    </span>
                  </div>
                  <div className="grid grid-cols-6 sm:grid-cols-12 gap-1">
                    {yearMonths.map((month) => {
                      const monthEvents = monthEventMap.get(month.index) ?? [];
                      const hasEvents = monthEvents.length > 0;
                      const isSelected = activeMonthIndex === month.index;
                      return (
                        <button
                          key={month.index}
                          type="button"
                          disabled={!hasEvents}
                          onClick={() => hasEvents && onSelectMonth(month.index)}
                          title={
                            hasEvents
                              ? `${month.label}: ${monthEvents.map((e) => e.title).join(', ')}`
                              : `${month.label} (No recorded event)`
                          }
                          className={`py-2 px-1 text-center rounded-sm transition-colors tabular-nums text-[11px] font-mono whitespace-nowrap ${
                            hasEvents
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
  );
}
