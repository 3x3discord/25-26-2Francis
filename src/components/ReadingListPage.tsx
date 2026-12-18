import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  Heart,
  MapPin,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { compareChronicleEvents } from '../data/events';
import { ChronicleEvent, EventTheme } from '../types/chronicle';
import { ResilientImage } from './ResilientImage';

interface ReadingListPageProps {
  allEvents: ChronicleEvent[];
  bookmarkedIds: string[];
  appreciatedIds: string[];
  onToggleBookmark: (id: string) => void;
  onClearBookmarks: () => void;
  onToggleAppreciate: (id: string) => void;
  onOpenReader: (event: ChronicleEvent) => void;
  onBrowseChapters: () => void;
  onBackToOverview: () => void;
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

export function ReadingListPage({
  allEvents,
  bookmarkedIds,
  appreciatedIds,
  onToggleBookmark,
  onClearBookmarks,
  onToggleAppreciate,
  onOpenReader,
  onBrowseChapters,
  onBackToOverview,
}: ReadingListPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [themeFilter, setThemeFilter] = useState<'all' | EventTheme>('all');
  const [sortOrder, setSortOrder] = useState<'recent' | 'chronological'>('recent');
  const [confirmClear, setConfirmClear] = useState(false);

  const bookmarkedEvents = useMemo(() => {
    const byId = new Map(allEvents.map((evt) => [evt.id, evt]));
    const saved: ChronicleEvent[] = [];
    for (const id of bookmarkedIds) {
      const found = byId.get(id);
      if (found) saved.push(found);
    }
    return saved;
  }, [allEvents, bookmarkedIds]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = bookmarkedEvents.filter((evt) => {
      if (themeFilter !== 'all' && evt.theme !== themeFilter) return false;
      if (q) {
        const haystack = [
          evt.title,
          evt.subtitle,
          evt.location,
          evt.displayDate,
          evt.theme,
          evt.excerpt,
          evt.turningPoint,
          ...evt.people,
          ...evt.narrative,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortOrder === 'chronological') {
      return [...list].sort(compareChronicleEvents);
    }
    // 'recent': most recently bookmarked first
    return [...list].reverse();
  }, [bookmarkedEvents, searchQuery, themeFilter, sortOrder]);

  const totalPlates = useMemo(
    () => bookmarkedEvents.reduce((sum, evt) => sum + evt.photos.length, 0),
    [bookmarkedEvents]
  );

  return (
    <section
      aria-label="My Reading List"
      className="max-w-6xl mx-auto px-6 py-12 lg:py-16"
    >
      {/* Breadcrumb & Header */}
      <div className="pb-8 border-b border-hairline flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <button
            type="button"
            onClick={onBackToOverview}
            className="inline-flex items-center gap-2 text-xs font-medium text-azure hover:underline underline-offset-4 cursor-pointer mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Overview</span>
          </button>

          <p className="font-mono text-xs uppercase tracking-widest text-azure">
            Personal Curated Shelf · Saved Chapters
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-medium tracking-tight text-ink text-balance">
            My Reading List
          </h1>
          <p className="mt-2 text-sm text-ink-muted max-w-2xl leading-relaxed">
            Chapters you’ve bookmarked across the 2025–2026 Chronicle, kept ready on this browser whenever you want to revisit a favorite moment.
          </p>
        </div>

        {bookmarkedEvents.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {bookmarkedEvents.length}{' '}
              {bookmarkedEvents.length === 1 ? 'chapter' : 'chapters'} saved
              {totalPlates > 0 ? ` · ${totalPlates} plates` : ''}
            </span>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink border border-hairline hover:border-ink/40 rounded-sm transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Clear List</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearBookmarks();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-red-200 bg-red-950/80 border border-red-700/70 hover:bg-red-900/80 rounded-sm transition-colors cursor-pointer"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink border border-hairline rounded-sm transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {bookmarkedEvents.length === 0 ? (
        <div className="mt-12 py-16 px-6 bg-limestone/60 border border-hairline rounded-sm text-center max-w-xl mx-auto">
          <div className="w-11 h-11 mx-auto mb-4 flex items-center justify-center rounded-sm bg-parchment border border-hairline text-azure">
            <Bookmark className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-ink">
            Your reading list is empty
          </h2>
          <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
            Save favorite chapters from the Chapters directory, inside any Chapter Folder, or while reading a chapter to keep them gathered here.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBrowseChapters}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Browse All Chapters</span>
            </button>
            <button
              type="button"
              onClick={onBackToOverview}
              className="px-4 py-2.5 text-xs font-medium text-ink bg-paper hover:bg-parchment border border-hairline transition-colors rounded-md cursor-pointer"
            >
              Back to Overview
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Filter & Sort Bar */}
          <div className="mt-8 pb-6 border-b border-hairline space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Search */}
              <div className="relative w-full md:max-w-md">
                <Search
                  className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your saved chapters..."
                  aria-label="Search saved chapters"
                  className="w-full pl-10 pr-20 py-2.5 text-sm bg-limestone/80 border border-hairline rounded-md text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear saved chapters search"
                    className="inline-flex items-center gap-1 absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-mono text-ink-muted hover:text-ink bg-parchment/80 rounded-sm cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {/* Sort Order Toggle */}
              <div
                role="group"
                aria-label="Sort saved chapters"
                className="inline-flex items-center p-1 bg-parchment rounded-md border border-hairline self-start md:self-auto"
              >
                <button
                  type="button"
                  onClick={() => setSortOrder('recent')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                    sortOrder === 'recent'
                      ? 'bg-paper text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Recently Saved
                </button>
                <button
                  type="button"
                  onClick={() => setSortOrder('chronological')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                    sortOrder === 'chronological'
                      ? 'bg-paper text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Chronological
                </button>
              </div>
            </div>

            {/* Theme Filter Row */}
            <div
              role="group"
              aria-label="Filter saved chapters by theme"
              className="flex flex-wrap items-center gap-1.5"
            >
              {THEMES.map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => setThemeFilter(theme)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    themeFilter === theme
                      ? 'bg-lapis text-on-accent'
                      : 'text-ink-muted hover:text-ink hover:bg-parchment/80'
                  }`}
                >
                  {theme === 'all' ? 'All Themes' : theme}
                </button>
              ))}
            </div>
          </div>

          {/* Saved Chapters List */}
          {filteredEvents.length === 0 ? (
            <div className="py-16 text-center max-w-md mx-auto">
              <p className="font-serif text-2xl text-ink">
                No matching saved chapters
              </p>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                Try clearing your search query or switching back to all themes.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setThemeFilter('all');
                }}
                className="mt-6 px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover rounded-md cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <ol className="divide-y divide-hairline">
              {filteredEvents.map((event) => {
                const leadPhoto = event.photos[0];
                const isAppreciated = appreciatedIds.includes(event.id);
                const appreciationCount =
                  event.initialAppreciations + (isAppreciated ? 1 : 0);

                return (
                  <li key={event.id} className="py-8 sm:py-10">
                    <div className="flex flex-col md:flex-row gap-6 items-start">
                      {leadPhoto ? (
                        <button
                          type="button"
                          onClick={() => onOpenReader(event)}
                          aria-label={`Open ${event.title}`}
                          className="w-full md:w-56 aspect-[4/3] shrink-0 overflow-hidden rounded-sm border border-hairline bg-limestone cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                        >
                          <ResilientImage
                            src={leadPhoto.src}
                            alt={leadPhoto.alt}
                            mediaType={leadPhoto.mediaType}
                            fallbackTitle={event.title}
                            className="group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenReader(event)}
                          aria-label={`Open ${event.title}`}
                          className="w-full md:w-56 aspect-[4/3] shrink-0 p-4 flex flex-col justify-between text-left rounded-sm border border-hairline bg-limestone/70 hover:border-azure/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                        >
                          <span className="font-mono text-[10px] uppercase tracking-wider text-azure">
                            Chapter {event.chapterNumber}
                          </span>
                          <p className="font-serif italic text-sm text-ink/90 line-clamp-3 leading-snug">
                            “{event.pullQuote}”
                          </p>
                          <span className="font-mono text-[10px] text-ink-muted">
                            {event.readTime}
                          </span>
                        </button>
                      )}

                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                          <span className="inline-flex items-center gap-1.5 text-ink font-medium">
                            <Calendar
                              className="w-3.5 h-3.5 text-azure"
                              strokeWidth={1.75}
                            />
                            {event.displayDate}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{event.theme}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" strokeWidth={1.75} />
                            {event.location}
                          </span>
                        </div>

                        <h2 className="font-serif text-2xl sm:text-3xl font-medium leading-tight text-ink text-balance">
                          <button
                            type="button"
                            onClick={() => onOpenReader(event)}
                            className="text-left hover:text-azure transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
                          >
                            {event.title}
                          </button>
                        </h2>

                        <p className="text-sm sm:text-[15px] leading-relaxed text-ink-muted line-clamp-2 max-w-2xl">
                          {event.subtitle || event.excerpt}
                        </p>

                        {event.people.length > 0 && (
                          <p className="pt-0.5 text-xs text-ink-muted">
                            <span className="font-mono uppercase tracking-wider text-ink/80 mr-2">
                              Present:
                            </span>
                            {event.people.join(' · ')}
                          </p>
                        )}

                        <div className="pt-3 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => onOpenReader(event)}
                              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
                              <span>Open Chapter</span>
                              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                            </button>

                            <button
                              type="button"
                              onClick={() => onToggleBookmark(event.id)}
                              aria-pressed={true}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-azure bg-parchment/80 hover:bg-parchment border border-azure/40 transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Bookmark
                                className="w-3.5 h-3.5"
                                strokeWidth={1.75}
                                fill="currentColor"
                              />
                              <span>Remove</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onToggleAppreciate(event.id)}
                              aria-pressed={isAppreciated}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer tabular-nums ${
                                isAppreciated
                                  ? 'text-azure bg-parchment/70'
                                  : 'text-ink-muted hover:text-ink'
                              }`}
                            >
                              <Heart
                                className="w-3.5 h-3.5"
                                strokeWidth={1.75}
                                fill={isAppreciated ? 'currentColor' : 'none'}
                              />
                              <span>{appreciationCount}</span>
                            </button>
                          </div>

                          <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                            {event.photos.length}{' '}
                            {event.photos.length === 1 ? 'picture' : 'pictures'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
