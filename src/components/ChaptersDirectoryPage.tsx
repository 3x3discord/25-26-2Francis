import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  Folder,
  Search,
  X,
} from 'lucide-react';
import { CHAPTER_FOLDERS, getChaptersForFolder } from '../data/chapterFolders';
import { compareChronicleEvents } from '../data/events';
import { ChronicleEvent, EventTheme } from '../types/chronicle';
import { ChapterFolderModal } from './ChapterFolderModal';
import { TimelineNav } from './TimelineNav';

interface ChaptersDirectoryPageProps {
  events: ChronicleEvent[];
  bookmarkedIds: string[];
  yearFilter: 'all' | 2025 | 2026;
  onYearFilterChange: (year: 'all' | 2025 | 2026) => void;
  themeFilter: 'all' | EventTheme;
  onThemeFilterChange: (theme: 'all' | EventTheme) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeMonthIndex: number | null;
  onSelectMonth: (monthIndex: number) => void;
  onBackToOverview: () => void;
  onOpenReader: (event: ChronicleEvent) => void;
  onToggleBookmark: (id: string) => void;
  isReaderOpen?: boolean;
}

export function ChaptersDirectoryPage({
  events,
  bookmarkedIds,
  yearFilter,
  onYearFilterChange,
  themeFilter,
  onThemeFilterChange,
  searchQuery,
  onSearchChange,
  activeMonthIndex,
  onSelectMonth,
  onBackToOverview,
  onOpenReader,
  onToggleBookmark,
  isReaderOpen = false,
}: ChaptersDirectoryPageProps) {
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const sortedEvents = useMemo(
    () => [...events].sort(compareChronicleEvents),
    [events]
  );

  const foldersWithChapters = useMemo(
    () =>
      CHAPTER_FOLDERS.map((folder) => ({
        folder,
        chapters: getChaptersForFolder(folder, sortedEvents),
      })),
    [sortedEvents]
  );

  const activeFolderEntry = useMemo(
    () => foldersWithChapters.find((entry) => entry.folder.id === activeFolderId) ?? null,
    [foldersWithChapters, activeFolderId]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedEvents.filter((evt) => {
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
          evt.turningPoint,
          evt.pullQuote,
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
  }, [sortedEvents, yearFilter, themeFilter, searchQuery]);

  return (
    <div aria-label="All Chapters Directory">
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
              Chronological Index · Earliest to Latest
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-medium tracking-tight text-ink text-balance">
              All Chapters (2025 – 2026)
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Every recorded milestone for 2 Francis 2026, ordered from earliest to latest.
            </p>
          </div>

          <span className="font-mono text-xs text-ink-muted tabular-nums">
            Showing {filteredEvents.length} of {sortedEvents.length}{' '}
            {sortedEvents.length === 1 ? 'chapter' : 'chapters'}
          </span>
        </div>
      </div>

      {/* Editorial Chapters Introduction Band */}
      <div className="relative overflow-hidden bg-[#0E131A] border-y border-hairline">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,_rgba(30,58,138,0.28)_0%,_rgba(14,19,26,0.88)_60%,_#090C11_100%)]"
        >
          <img
            src="/assets/aistudio/IMG_3122_6a069e42.jpeg"
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[center_42%] select-none"
          />
        </div>

        {/* Measured Contrast Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070D17]/92 via-[#091221]/78 to-[#070D17]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#070D17]/40 via-transparent to-[#070D17]/60"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-12 sm:py-16">
          <div className="max-w-2xl space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C8D8EC]">
              Introduction · 2 Francis Chronicle
            </p>

            <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#E9EFF7]">
              <p>
                Our Class didn’t become what it is overnight. It grew through the people, the moments we made, the friendships that developed, and the fun times that brought everyone together.
              </p>
              <p>
                From The Start of 2025 to The End of 2026, each day has left its mark on our journey.
              </p>
              <p className="pt-1 font-serif text-xl sm:text-2xl italic text-[#F8FAFC] text-balance">
                This is our story, told one chapter at a time.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Top Real-Time Chapter Search Bar */}
      <div className="max-w-6xl mx-auto px-6 pt-8 pb-8">
        <div>
          <div className="relative w-full">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search chapters by title, location, or keywords (e.g. Orientation, Sports Hall, EYE)..."
              aria-label="Filter chapters by title, location, or keywords"
              className="w-full pl-10 pr-24 py-3 text-sm bg-limestone/80 border border-hairline rounded-md text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis focus:border-lapis transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear chapter search"
                className="inline-flex items-center gap-1 absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-mono text-ink-muted hover:text-ink bg-parchment/80 hover:bg-parchment rounded-sm transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chapter Folders Shelf */}
      <section
        aria-label="Chapter Folders"
        className="max-w-6xl mx-auto px-6 pb-10"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-hairline">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-azure">
              Curated Collections · {foldersWithChapters.length} Folders
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-ink">
              Chapter Folders
            </h2>
          </div>
          <p className="text-xs text-ink-muted">
            Select any folder to view all related chapters together.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {foldersWithChapters.map(({ folder, chapters }) => {
            const videoCount = folder.videos?.length ?? 0;
            const plateCount = chapters.reduce(
              (sum, evt) => sum + evt.photos.length,
              0
            );
            const chapterPreview = chapters
              .slice(0, 2)
              .map((evt) =>
                evt.chapterNumber ? `Ch. ${evt.chapterNumber}` : evt.title
              )
              .join(' · ');
            const hasMore = chapters.length > 2;
            const videoPreview = (folder.videos ?? [])
              .slice(0, 2)
              .map((v) => v.title)
              .join(' · ');
            const hasMoreVideos = videoCount > 2;

            return (
              <div key={folder.id} className="group flex flex-col">
                <div
                  aria-hidden="true"
                  className="w-24 h-2 ml-3 bg-parchment/90 border-x border-t border-hairline rounded-t-sm group-hover:border-azure/60 group-hover:bg-lapis/25 transition-colors duration-150"
                />
                <button
                  type="button"
                  onClick={() => setActiveFolderId(folder.id)}
                  className="flex-1 flex flex-col justify-between gap-4 p-5 text-left bg-limestone/85 hover:bg-parchment/75 border border-hairline group-hover:border-azure/60 rounded-sm rounded-tl-none transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                        <Folder
                          className="w-3.5 h-3.5 text-azure shrink-0"
                          strokeWidth={1.75}
                        />
                        <span>Folder {folder.folderNumber}</span>
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                        {videoCount > 0 && chapters.length === 0
                          ? `${videoCount} ${videoCount === 1 ? 'video' : 'videos'}`
                          : `${chapters.length} ${chapters.length === 1 ? 'chapter' : 'chapters'}${plateCount > 0 ? ` · ${plateCount} plates` : ''}`}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl sm:text-2xl font-medium text-ink group-hover:text-azure transition-colors">
                      {folder.name}
                    </h3>

                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed line-clamp-2">
                      {folder.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-hairline/70 flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-ink-muted/85 truncate tabular-nums">
                      {chapters.length > 0
                        ? `${chapterPreview}${hasMore ? ` +${chapters.length - 2} more` : ''}`
                        : videoCount > 0
                          ? `${videoPreview}${hasMoreVideos ? ` +${videoCount - 2} more` : ''}`
                          : 'Ready for memories'}
                    </span>
                    <span className="font-mono text-[11px] text-azure group-hover:underline underline-offset-4 whitespace-nowrap shrink-0">
                      Open Folder →
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Full 24-Month Chronology & Year/Theme Filters */}
      <div className="border-t border-hairline">
        <TimelineNav
          events={sortedEvents}
          yearFilter={yearFilter}
          onYearFilterChange={onYearFilterChange}
          themeFilter={themeFilter}
          onThemeFilterChange={onThemeFilterChange}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          activeMonthIndex={activeMonthIndex}
          onSelectMonth={onSelectMonth}
          showSearch={false}
        />
      </div>

      {/* Earliest-to-Latest Chapter List */}
      <section className="max-w-6xl mx-auto px-6 py-8 lg:py-12">
        {filteredEvents.length === 0 ? (
          <div className="py-16 text-center max-w-md mx-auto">
            <p className="font-serif text-2xl text-ink">
              No matching chapters found
            </p>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Try clearing your search query or switching back to all twenty-four months and themes.
            </p>
            <button
              type="button"
              onClick={() => {
                onYearFilterChange('all');
                onThemeFilterChange('all');
                onSearchChange('');
              }}
              className="mt-6 px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover rounded-md cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <ol className="divide-y divide-hairline">
            {filteredEvents.map((event) => {
              const isBookmarked = bookmarkedIds.includes(event.id);
              return (
              <li
                key={event.id}
                id={`chapter-${event.id}`}
                data-month-index={event.monthIndex}
                className="py-8 sm:py-10 scroll-mt-24"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Date & Chapter Index Column */}
                  <div className="md:col-span-3 space-y-1.5">
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-ink font-medium tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-azure" strokeWidth={1.75} />
                      <span>{event.displayDate}</span>
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                      {event.theme}
                    </p>
                    <p className="text-xs text-ink-muted">{event.location}</p>
                    {event.isUserCreated && (
                      <p className="text-xs font-mono text-ink-muted">
                        {event.isMine
                          ? `Added by You${event.authorName ? ` (${event.authorName})` : ''}`
                          : `Added by ${event.authorName || 'Class Member'}`}
                      </p>
                    )}
                  </div>

                  {/* Story Content Column */}
                  <div className="md:col-span-9 space-y-3">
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
                      <p className="pt-1 text-xs text-ink-muted">
                        <span className="font-mono uppercase tracking-wider text-ink/80 mr-2">
                          Present:
                        </span>
                        {event.people.join(' · ')}
                      </p>
                    )}

                    <div className="pt-3 flex flex-wrap items-center gap-4">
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
                        aria-pressed={isBookmarked}
                        aria-label={
                          isBookmarked
                            ? `Remove ${event.title} from My Reading List`
                            : `Save ${event.title} to My Reading List`
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isBookmarked
                            ? 'border-azure/60 bg-parchment/80 text-azure'
                            : 'border-hairline bg-limestone/60 text-ink-muted hover:text-ink hover:border-ink/40'
                        }`}
                      >
                        <Bookmark
                          className="w-3.5 h-3.5"
                          strokeWidth={1.75}
                          fill={isBookmarked ? 'currentColor' : 'none'}
                        />
                        <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                      </button>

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
      </section>

      <ChapterFolderModal
        activeFolder={activeFolderEntry?.folder ?? null}
        chapters={activeFolderEntry?.chapters ?? []}
        allFolders={foldersWithChapters}
        bookmarkedIds={bookmarkedIds}
        isReaderOpen={isReaderOpen}
        onClose={() => setActiveFolderId(null)}
        onSwitchFolder={(folderId) => setActiveFolderId(folderId)}
        onOpenChapter={onOpenReader}
        onToggleBookmark={onToggleBookmark}
      />
    </div>
  );
}
