import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { compareChronicleEvents } from '../data/events';
import { ChronicleEvent, EventTheme, TimelineScope } from '../types/chronicle';

interface SharedMemoriesPageProps {
  allEvents: ChronicleEvent[];
  userEvents: ChronicleEvent[];
  bookmarkedIds: string[];
  scope: TimelineScope;
  onScopeChange: (scope: TimelineScope) => void;
  contributorName: string;
  activeEmail: string;
  isEditor: boolean;
  isLoading: boolean;
  loadError: string;
  onUpdateContributor: (name: string, email: string) => void;
  onOpenAddMemory: () => void;
  onOpenReader: (event: ChronicleEvent) => void;
  onToggleBookmark: (id: string) => void;
  onDeleteMemory: (id: string) => Promise<void>;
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

export function SharedMemoriesPage({
  allEvents,
  userEvents,
  bookmarkedIds,
  scope,
  onScopeChange,
  contributorName,
  activeEmail,
  isEditor,
  isLoading,
  loadError,
  onUpdateContributor,
  onOpenAddMemory,
  onOpenReader,
  onToggleBookmark,
  onDeleteMemory,
  onBackToOverview,
}: SharedMemoriesPageProps) {
  const [yearFilter, setYearFilter] = useState<'all' | 2025 | 2026>('all');
  const [themeFilter, setThemeFilter] = useState<'all' | EventTheme>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [nameInput, setNameInput] = useState(contributorName);
  const [emailInput, setEmailInput] = useState(activeEmail);
  const [identitySaved, setIdentitySaved] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    setNameInput(contributorName);
    setEmailInput(activeEmail);
  }, [contributorName, activeEmail]);

  const publicUserEvents = useMemo(
    () => userEvents.filter((evt) => evt.visibility !== 'private'),
    [userEvents]
  );

  const myMemories = useMemo(
    () => userEvents.filter((evt) => evt.isMine),
    [userEvents]
  );

  const scopedEvents = useMemo(() => {
    if (scope === 'mine') return myMemories;
    if (scope === 'community') return publicUserEvents;
    return allEvents;
  }, [scope, allEvents, publicUserEvents, myMemories]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...scopedEvents]
      .sort(compareChronicleEvents)
      .filter((evt) => {
        if (yearFilter !== 'all' && evt.year !== yearFilter) return false;
        if (themeFilter !== 'all' && evt.theme !== themeFilter) return false;
        if (q) {
          const text = [
            evt.title,
            evt.subtitle,
            evt.location,
            evt.displayDate,
            evt.theme,
            evt.authorName ?? '',
            ...evt.people,
            ...evt.narrative,
          ]
            .join(' ')
            .toLowerCase();
          if (!text.includes(q)) return false;
        }
        return true;
      });
  }, [scopedEvents, yearFilter, themeFilter, searchQuery]);

  const handleSaveIdentity = (e: FormEvent) => {
    e.preventDefault();
    onUpdateContributor(nameInput.trim(), emailInput.trim().toLowerCase());
    setIdentitySaved(true);
    setTimeout(() => setIdentitySaved(false), 2500);
  };

  const handleDelete = async (id: string) => {
    setActionError('');
    try {
      setDeletingId(id);
      await onDeleteMemory(id);
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : 'Could not remove that memory.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-label="Shared Memories and Personal Timeline"
      className="max-w-6xl mx-auto px-6 py-12 lg:py-16"
    >
      {/* Breadcrumb & Section Header */}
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

          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            2 Francis 2026 · Shared &amp; Personal Timelines
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-medium tracking-tight text-ink text-balance">
            Shared Memories &amp; Timelines
          </h1>
          <p className="mt-2 text-sm text-ink-muted max-w-2xl leading-relaxed">
            Add your own chapters to the chronicle. View the full timeline including memories added by everyone, or switch to see only the memories you added yourself.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddMemory}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-lapis"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span>Add a Memory</span>
        </button>
      </div>

      {/* Contributor Identity Strip */}
      <div className="mt-8 p-5 bg-limestone/70 border border-hairline rounded-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1 max-w-md">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink">
              <UserCheck className="w-4 h-4 text-azure" strokeWidth={1.75} />
              <span>Your Contributor Profile</span>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Memories added from this browser are automatically linked to you. Adding your email also connects your entries across sessions.
            </p>
          </div>

          <form
            onSubmit={handleSaveIdentity}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-xl"
          >
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your name (e.g., Keng Hsiong)"
              aria-label="Contributor name"
              className="flex-1 px-3 py-2 text-xs sm:text-sm bg-paper border border-hairline rounded-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis"
            />
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Email (optional)"
              aria-label="Contributor email"
              className="flex-1 px-3 py-2 text-xs sm:text-sm bg-paper border border-hairline rounded-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-ink bg-parchment border border-hairline hover:bg-lapis hover:text-on-accent hover:border-lapis transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              {identitySaved ? 'Saved' : 'Update Profile'}
            </button>
          </form>
        </div>
      </div>

      {/* Timeline Scope Switcher & Filters */}
      <div className="mt-8 pb-6 border-b border-hairline space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Scope Segmented Control */}
          <div
            role="group"
            aria-label="Timeline view scope"
            className="inline-flex flex-wrap items-center p-1 bg-parchment rounded-md border border-hairline self-start"
          >
            <button
              type="button"
              onClick={() => onScopeChange('full')}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                scope === 'full'
                  ? 'bg-paper text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Full Timeline · Everyone ({allEvents.length})
            </button>
            <button
              type="button"
              onClick={() => onScopeChange('community')}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                scope === 'community'
                  ? 'bg-paper text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              All Added Memories ({publicUserEvents.length})
            </button>
            <button
              type="button"
              onClick={() => onScopeChange('mine')}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                scope === 'mine'
                  ? 'bg-paper text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              My Memories Only ({myMemories.length})
            </button>
          </div>

          {/* Search */}
          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memories, contributors..."
              aria-label="Search shared memories"
              className="w-full pl-9 pr-8 py-2 text-sm bg-paper border border-hairline rounded-md text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Secondary Year & Theme Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter shared timeline by year"
            className="inline-flex items-center p-1 bg-parchment rounded-md border border-hairline"
          >
            {(['all', 2025, 2026] as const).map((yr) => (
              <button
                key={String(yr)}
                type="button"
                onClick={() => setYearFilter(yr)}
                className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  yearFilter === yr
                    ? 'bg-paper text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {yr === 'all' ? 'All 24 Months' : String(yr)}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Filter shared timeline by theme"
            className="flex flex-wrap items-center gap-1"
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
      </div>

      {/* Feedback & Errors */}
      {(loadError || actionError) && (
        <p
          role="alert"
          className="mt-6 p-3.5 text-xs font-medium text-red-200 bg-red-950/75 border border-red-700/60 rounded-sm"
        >
          {actionError || loadError}
        </p>
      )}

      {/* Timeline Content */}
      {isLoading ? (
        <div className="py-16 text-center text-sm text-ink-muted">
          Loading shared memories timeline...
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="mt-10 py-14 px-6 bg-limestone/60 border border-hairline rounded-sm text-center max-w-xl mx-auto">
          <p className="font-serif text-2xl text-ink">
            {scope === 'mine' && myMemories.length === 0
              ? 'You haven’t added any memories yet'
              : scope === 'community' && publicUserEvents.length === 0
              ? 'No public memories added yet'
              : 'No matching memories found'}
          </p>
          <p className="mt-2 text-sm text-ink-muted leading-relaxed">
            {scope === 'mine' && myMemories.length === 0
              ? 'Add your first milestone—choose Public to place it on the shared timeline or Private to keep it only in your personal view.'
              : scope === 'community' && publicUserEvents.length === 0
              ? 'Be the first member of 2 Francis 2026 to publish a public memory to the shared timeline.'
              : 'Try adjusting your year, theme, or search filter.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAddMemory}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add a Memory</span>
            </button>
            {(yearFilter !== 'all' || themeFilter !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setYearFilter('all');
                  setThemeFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-medium text-ink bg-paper border border-hairline hover:bg-parchment rounded-md cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <ol className="divide-y divide-hairline">
          {filteredEvents.map((event) => {
            const canDelete =
              Boolean(event.isUserCreated) && (Boolean(event.isMine) || isEditor);
            const isBookmarked = bookmarkedIds.includes(event.id);
            return (
              <li
                key={event.id}
                id={`shared-event-${event.id}`}
                className="py-8 sm:py-10 scroll-mt-24"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Left Chronological Metadata Column */}
                  <div className="md:col-span-3 space-y-1.5">
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-ink font-medium tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-azure" strokeWidth={1.75} />
                      <span>{event.displayDate}</span>
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                      {event.theme}
                    </p>
                    <p className="text-xs text-ink-muted">{event.location}</p>
                    <p className="pt-1 font-mono text-[11px] text-ink-muted">
                      {event.isUserCreated
                        ? event.isMine
                          ? `Added by You${event.authorName ? ` (${event.authorName})` : ''}`
                          : `Added by ${event.authorName || 'Class Member'}`
                        : 'Class Chronicle Entry'}
                    </p>
                    {event.isUserCreated && (
                      <p className="font-mono text-[11px] text-azure/90">
                        {event.visibility === 'private'
                          ? 'Private · Only Visible to You'
                          : 'Public · On Timeline'}
                      </p>
                    )}
                  </div>

                  {/* Right Story Preview Column */}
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

                    <div className="pt-3 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-4">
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

                      {canDelete && (
                        <button
                          type="button"
                          disabled={deletingId === event.id}
                          onClick={() => handleDelete(event.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-red-300 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>
                            {deletingId === event.id ? 'Removing...' : 'Remove'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

interface SharedMemoriesHomeSectionProps {
  totalAllCount: number;
  communityCount: number;
  myCount: number;
  recentUserEvents: ChronicleEvent[];
  onOpenMemories: (scope: TimelineScope) => void;
  onOpenAddMemory: () => void;
  onOpenReader: (event: ChronicleEvent) => void;
}

export function SharedMemoriesHomeSection({
  totalAllCount,
  communityCount,
  myCount,
  recentUserEvents,
  onOpenMemories,
  onOpenAddMemory,
  onOpenReader,
}: SharedMemoriesHomeSectionProps) {
  return (
    <section
      id="shared-memories"
      aria-label="Shared Memories and Personal Timeline"
      className="bg-limestone/60 border-t border-hairline py-16 lg:py-20"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Collaborative Archive · Community &amp; Personal Timelines
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance">
              Add Your Own Memory to the Timeline
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl">
              Every chapter doesn’t have to come from one notebook. Contribute your own moments from 2025 and 2026, explore the complete timeline with memories added by every classmate, or switch anytime to view only the memories you added yourself.
            </p>

            <div className="pt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenAddMemory}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Add a Memory</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenMemories('full')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-ink bg-paper hover:bg-parchment border border-hairline transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              >
                <span>View Full Timeline ({totalAllCount})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onOpenMemories('mine')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-ink bg-paper hover:bg-parchment border border-hairline transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              >
                <span>Only My Memories ({myCount})</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-paper border border-hairline rounded-sm p-6 space-y-5">
            <dl className="grid grid-cols-3 gap-4 pb-5 border-b border-hairline">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Full Span
                </dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">
                  {totalAllCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Added by All
                </dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">
                  {communityCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Yours
                </dt>
                <dd className="mt-1 font-serif text-2xl font-medium text-ink tabular-nums">
                  {myCount}
                </dd>
              </div>
            </dl>

            {recentUserEvents.length === 0 ? (
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Latest Additions
                </p>
                <p className="text-sm text-ink-muted leading-relaxed">
                  No user memories have been added yet. Use “Add a Memory” to contribute the first classmate milestone.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Recent Community Additions
                </p>
                <ul className="divide-y divide-hairline">
                  {recentUserEvents.slice(0, 3).map((evt) => (
                    <li key={evt.id} className="py-2.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => onOpenReader(evt)}
                        className="w-full text-left group cursor-pointer"
                      >
                        <p className="font-serif text-base font-medium text-ink group-hover:text-azure truncate">
                          {evt.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-muted tabular-nums">
                          {evt.displayDate} ·{' '}
                          {evt.isMine
                            ? 'Added by You'
                            : `Added by ${evt.authorName || 'Class Member'}`}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
