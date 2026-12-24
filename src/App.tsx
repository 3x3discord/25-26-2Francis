import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { ChronologicalTimeline } from './components/ChronologicalTimeline';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GallerySection } from './components/GallerySection';
import { HallOfFameSection } from './components/HallOfFameSection';
import { Header, NavTabId } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LegacySection } from './components/LegacySection';
import type { LightboxItem } from './components/LightboxModal';
import { SharedMemoriesHomeSection } from './components/SharedMemoriesHomeSection';
import { TeachersSection } from './components/TeachersSection';
import { TimelineNav } from './components/TimelineNav';
import { DEFAULT_EDITORS, isEditorEmail, normalizeEmail } from './config/editors';
import { INITIAL_EVENTS, autoNumberChapters } from './data/events';
import { INITIAL_STUDENTS, INITIAL_TEACHERS } from './data/members';
import {
  ChronicleEvent,
  EventNote,
  EventPhoto,
  EventTheme,
  MemberCategory,
  TimelineScope,
} from './types/chronicle';

const AddMemoryModal = lazy(() =>
  import('./components/AddMemoryModal').then((m) => ({ default: m.AddMemoryModal }))
);
const ChapterReaderModal = lazy(() =>
  import('./components/ChapterReaderModal').then((m) => ({
    default: m.ChapterReaderModal,
  }))
);
const ChaptersDirectoryPage = lazy(() =>
  import('./components/ChaptersDirectoryPage').then((m) => ({
    default: m.ChaptersDirectoryPage,
  }))
);
const HallOfFamePage = lazy(() =>
  import('./components/HallOfFamePage').then((m) => ({ default: m.HallOfFamePage }))
);
const LightboxModal = lazy(() =>
  import('./components/LightboxModal').then((m) => ({ default: m.LightboxModal }))
);
const MembersPage = lazy(() =>
  import('./components/MembersPage').then((m) => ({ default: m.MembersPage }))
);
const PlatesPage = lazy(() =>
  import('./components/PlatesPage').then((m) => ({ default: m.PlatesPage }))
);
const ReadingListPage = lazy(() =>
  import('./components/ReadingListPage').then((m) => ({ default: m.ReadingListPage }))
);
const SharedMemoriesPage = lazy(() =>
  import('./components/SharedMemoriesPage').then((m) => ({
    default: m.SharedMemoriesPage,
  }))
);

const STORAGE_KEYS = {
  userEvents: 'chronicle_25_26_user_events_v1',
  appreciatedIds: 'chronicle_25_26_appreciated_v1',
  bookmarkedIds: 'chronicle_25_26_bookmarked_v1',
  notesMap: 'chronicle_25_26_notes_v2',
  customEditors: 'chronicle_25_26_custom_editors_v1',
  activeEmail: 'chronicle_25_26_active_email_v1',
  contributorId: 'chronicle_25_26_contributor_id_v1',
  contributorName: 'chronicle_25_26_contributor_name_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getOrCreateContributorId(): string {
  const existing = readStorage<string>(STORAGE_KEYS.contributorId, '');
  if (existing && /^[a-zA-Z0-9_-]{4,80}$/.test(existing)) {
    return existing;
  }
  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `contrib-${crypto.randomUUID()}`
      : `contrib-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.contributorId,
      JSON.stringify(generated)
    );
  } catch {
    // Ignore storage errors
  }
  return generated;
}

export default function App() {
  const [contributorId] = useState<string>(() => getOrCreateContributorId());
  const [contributorName, setContributorName] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.contributorName, '')
  );
  const [userEvents, setUserEvents] = useState<ChronicleEvent[]>(() =>
    readStorage<ChronicleEvent[]>(STORAGE_KEYS.userEvents, [])
  );
  const [isLoadingMemories, setIsLoadingMemories] = useState<boolean>(true);
  const [memoriesLoadError, setMemoriesLoadError] = useState<string>('');

  const [appreciatedIds, setAppreciatedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.appreciatedIds, [])
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.bookmarkedIds, [])
  );
  const [notesMap, setNotesMap] = useState<Record<string, EventNote[]>>(() =>
    readStorage<Record<string, EventNote[]>>(STORAGE_KEYS.notesMap, {})
  );

  const [viewMode, setViewMode] = useState<
    | 'home'
    | 'chapters'
    | 'reading-list'
    | 'plates'
    | 'hall-of-fame'
    | 'members'
    | 'memories'
  >('home');
  const [activeNav, setActiveNav] = useState<NavTabId>('home');
  const [membersInitialCategory, setMembersInitialCategory] = useState<
    'all' | MemberCategory
  >('all');
  const [platesInitialMonthIndex, setPlatesInitialMonthIndex] = useState<number | null>(
    null
  );
  const [memoriesScope, setMemoriesScope] = useState<TimelineScope>('full');
  const [chapterYearFilter, setChapterYearFilter] = useState<'all' | 2025 | 2026>('all');
  const [chapterThemeFilter, setChapterThemeFilter] = useState<'all' | EventTheme>('all');
  const [chapterSearchQuery, setChapterSearchQuery] = useState('');
  const [chapterMonthIndex, setChapterMonthIndex] = useState<number | null>(null);
  const [timelineScrollTrigger, setTimelineScrollTrigger] = useState(0);

  const [readerEventId, setReaderEventId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [customEditors, setCustomEditors] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.customEditors, [])
  );
  const [activeEmail, setActiveEmail] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.activeEmail, '')
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.customEditors,
        JSON.stringify(customEditors)
      );
    } catch {
      // Ignore quota errors
    }
  }, [customEditors]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.activeEmail,
        JSON.stringify(activeEmail)
      );
    } catch {
      // Ignore quota errors
    }
  }, [activeEmail]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.contributorName,
        JSON.stringify(contributorName)
      );
    } catch {
      // Ignore quota errors
    }
  }, [contributorName]);

  const editorsList = useMemo(() => {
    const combined = [...DEFAULT_EDITORS, ...customEditors].map(normalizeEmail);
    return Array.from(new Set(combined));
  }, [customEditors]);

  const currentUserIsEditor = useMemo(
    () => isEditorEmail(activeEmail, editorsList),
    [activeEmail, editorsList]
  );

  const fetchSharedMemories = useCallback(async () => {
    setIsLoadingMemories(true);
    setMemoriesLoadError('');
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);
    try {
      const response = await fetch('/api/memories', {
        signal: controller.signal,
        headers: {
          'x-contributor-id': contributorId,
          'x-contributor-email': normalizeEmail(activeEmail),
        },
      });
      if (!response.ok) {
        throw new Error('Could not load shared memories from server.');
      }
      const data = (await response.json()) as { memories?: ChronicleEvent[] };
      if (Array.isArray(data.memories)) {
        setUserEvents(data.memories);
        try {
          window.localStorage.setItem(
            STORAGE_KEYS.userEvents,
            JSON.stringify(data.memories)
          );
        } catch {
          // Ignore quota errors
        }
      }
    } catch {
      // Fall back gracefully to localStorage cache if backend isn't running or times out
      setMemoriesLoadError('');
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoadingMemories(false);
    }
  }, [contributorId, activeEmail]);

  useEffect(() => {
    void fetchSharedMemories();
  }, [fetchSharedMemories]);

  const normalizedUserEvents = useMemo(() => {
    const normalizedActive = normalizeEmail(activeEmail);
    return userEvents.map((evt) => {
      const matchesClient =
        evt.isMine === true ||
        evt.authorId === contributorId ||
        (Boolean(normalizedActive) &&
          normalizeEmail(evt.authorEmail ?? '') === normalizedActive);
      return {
        ...evt,
        isMine: matchesClient,
      };
    });
  }, [userEvents, contributorId, activeEmail]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.appreciatedIds,
        JSON.stringify(appreciatedIds)
      );
    } catch {
      // Ignore quota errors
    }
  }, [appreciatedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.bookmarkedIds,
        JSON.stringify(bookmarkedIds)
      );
    } catch {
      // Ignore quota errors
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.notesMap, JSON.stringify(notesMap));
    } catch {
      // Ignore quota errors
    }
  }, [notesMap]);

  const publicUserEvents = useMemo(
    () => normalizedUserEvents.filter((evt) => evt.visibility !== 'private'),
    [normalizedUserEvents]
  );

  const allEvents = useMemo(() => {
    return autoNumberChapters([...INITIAL_EVENTS, ...publicUserEvents]);
  }, [publicUserEvents]);

  const allLightboxItems: LightboxItem[] = useMemo(() => {
    return allEvents.flatMap((event) =>
      event.photos.map((photo) => ({ event, photo }))
    );
  }, [allEvents]);

  const readerEvent = useMemo(() => {
    const inPublic = allEvents.find((e) => e.id === readerEventId);
    if (inPublic) return inPublic;
    return (
      normalizedUserEvents.find((e) => e.id === readerEventId && e.isMine) ?? null
    );
  }, [allEvents, normalizedUserEvents, readerEventId]);

  const totalPhotos = useMemo(
    () => allEvents.reduce((acc, evt) => acc + evt.photos.length, 0),
    [allEvents]
  );

  const totalAppreciations = useMemo(
    () =>
      allEvents.reduce(
        (acc, evt) =>
          acc +
          evt.initialAppreciations +
          (appreciatedIds.includes(evt.id) ? 1 : 0),
        0
      ),
    [allEvents, appreciatedIds]
  );

  const myMemoriesCount = useMemo(
    () => normalizedUserEvents.filter((evt) => evt.isMine).length,
    [normalizedUserEvents]
  );

  const recentUserEvents = useMemo(
    () =>
      [...publicUserEvents].sort((a, b) =>
        (b.createdAtISO ?? b.dateISO).localeCompare(a.createdAtISO ?? a.dateISO)
      ),
    [publicUserEvents]
  );

  const bookmarkCount = useMemo(() => {
    const validIds = new Set(allEvents.map((e) => e.id));
    return bookmarkedIds.filter((id) => validIds.has(id)).length;
  }, [allEvents, bookmarkedIds]);

  const handleToggleAppreciate = (id: string) => {
    setAppreciatedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearBookmarks = () => {
    setBookmarkedIds([]);
  };

  const handleAddNote = (eventId: string, author: string, message: string) => {
    const nowLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
    const newNote: EventNote = {
      id: `note-${Date.now()}`,
      author,
      message,
      createdAt: nowLabel,
    };
    setNotesMap((prev) => ({
      ...prev,
      [eventId]: [...(prev[eventId] ?? []), newNote],
    }));
  };

  const handleOpenPhoto = (event: ChronicleEvent, photo: EventPhoto) => {
    const foundIdx = allLightboxItems.findIndex(
      (item) => item.event.id === event.id && item.photo.id === photo.id
    );
    if (foundIdx >= 0) {
      setLightboxIndex(foundIdx);
    }
  };

  const handleNavigateHome = (sectionId?: string) => {
    const needsSwitch = viewMode !== 'home';
    setViewMode('home');

    const scrollToTarget = () => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (needsSwitch) {
      setTimeout(scrollToTarget, 60);
    } else {
      requestAnimationFrame(scrollToTarget);
    }
  };

  const handleSelectMonth = (monthIndex: number) => {
    setChapterMonthIndex(monthIndex);
    const targetYear: 2025 | 2026 = monthIndex < 12 ? 2025 : 2026;
    if (chapterYearFilter !== 'all' && chapterYearFilter !== targetYear) {
      setChapterYearFilter('all');
    }

    if (viewMode === 'home') {
      if (chapterThemeFilter !== 'all') {
        setChapterThemeFilter('all');
      }
      if (chapterSearchQuery) {
        setChapterSearchQuery('');
      }
      setTimelineScrollTrigger((c) => c + 1);
      return;
    }

    if (chapterThemeFilter !== 'all') {
      setChapterThemeFilter('all');
    }
    if (chapterSearchQuery) {
      setChapterSearchQuery('');
    }
    setViewMode('chapters');

    setTimeout(() => {
      const target = document.querySelector<HTMLElement>(
        `[data-month-index="${monthIndex}"]`
      );
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  };

  const handleOpenChaptersPage = () => {
    setActiveNav('chapters');
    setViewMode('chapters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReadingListPage = () => {
    setActiveNav('reading-list');
    setViewMode('reading-list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPlatesPage = (monthIndex: number | null = null) => {
    setPlatesInitialMonthIndex(monthIndex);
    setActiveNav('pictures');
    setViewMode('plates');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenHallOfFamePage = () => {
    setActiveNav('hall-of-fame');
    setViewMode('hall-of-fame');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMembersPage = (initialCategory: 'all' | MemberCategory = 'all') => {
    setMembersInitialCategory(initialCategory);
    setActiveNav('members');
    setViewMode('members');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMemoriesPage = (scope: TimelineScope = 'full') => {
    setMemoriesScope(scope);
    setViewMode('memories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNav = (tab: NavTabId) => {
    setActiveNav(tab);
    switch (tab) {
      case 'home':
        handleNavigateHome('overview');
        break;
      case 'our-story':
        handleNavigateHome('overview-manifesto');
        break;
      case 'chapters':
        handleOpenChaptersPage();
        break;
      case 'reading-list':
        handleOpenReadingListPage();
        break;
      case 'house-spirit':
        handleNavigateHome('legacy');
        break;
      case 'members':
        handleOpenMembersPage('all');
        break;
      case 'teachers':
        handleNavigateHome('teachers');
        break;
      case 'hall-of-fame':
        handleOpenHallOfFamePage();
        break;
      case 'pictures':
        handleOpenPlatesPage(null);
        break;
    }
  };

  const handleUpdateContributor = (name: string, email: string) => {
    setContributorName(name);
    setActiveEmail(normalizeEmail(email));
  };

  const handleAddEvent = async (
    newEvent: ChronicleEvent,
    contributorProfile: { name: string; email: string }
  ) => {
    if (contributorProfile.name) {
      setContributorName(contributorProfile.name);
    }
    if (contributorProfile.email) {
      setActiveEmail(normalizeEmail(contributorProfile.email));
    }

    let savedEvent: ChronicleEvent = newEvent;

    try {
      const response = await fetch('/api/memories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-contributor-id': contributorId,
          'x-contributor-email': normalizeEmail(
            contributorProfile.email || activeEmail
          ),
        },
        body: JSON.stringify(newEvent),
      });

      if (response.status >= 400 && response.status < 500) {
        const errBody = (await response.json()) as { error?: string };
        throw new Error(errBody.error || 'Could not save memory.');
      }

      if (response.ok) {
        const data = (await response.json()) as { memory?: ChronicleEvent };
        if (data.memory) {
          savedEvent = data.memory;
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.message !== 'Failed to fetch') {
        throw err;
      }
      // Network fallback when backend is absent: save locally
    }

    setUserEvents((prev) => {
      const next = [...prev, savedEvent];
      try {
        window.localStorage.setItem(
          STORAGE_KEYS.userEvents,
          JSON.stringify(next)
        );
      } catch {
        // Ignore quota errors
      }
      return next;
    });

    setViewMode('memories');
    if (savedEvent.visibility === 'private') {
      setMemoriesScope('mine');
    } else if (memoriesScope === 'community') {
      setMemoriesScope('community');
    } else {
      setMemoriesScope('full');
    }

    setTimeout(() => {
      const el = document.getElementById(`shared-event-${savedEvent.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  };

  const handleDeleteMemory = async (id: string) => {
    try {
      const response = await fetch(`/api/memories/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          'x-contributor-id': contributorId,
          'x-contributor-email': normalizeEmail(activeEmail),
        },
      });
      if (!response.ok && response.status !== 404) {
        const errBody = (await response.json()) as { error?: string };
        throw new Error(errBody.error || 'Unable to remove this memory.');
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.message !== 'Failed to fetch') {
        throw err;
      }
    }

    setUserEvents((prev) => {
      const next = prev.filter((item) => item.id !== id);
      try {
        window.localStorage.setItem(
          STORAGE_KEYS.userEvents,
          JSON.stringify(next)
        );
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const nextChapterNumber = String(allEvents.length + 1).padStart(2, '0');

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <Header
        activeNav={activeNav}
        bookmarkCount={bookmarkCount}
        onSelectNav={handleSelectNav}
        onOpenAddMemory={() => setIsAddModalOpen(true)}
      />

      <main className="flex-1">
        <ErrorBoundary>
        <Suspense
          fallback={
            <div className="max-w-6xl mx-auto px-6 py-24 text-center font-mono text-xs uppercase tracking-widest text-ink-muted">
              Loading view…
            </div>
          }
        >
        {viewMode === 'chapters' ? (
          <ChaptersDirectoryPage
            events={allEvents}
            bookmarkedIds={bookmarkedIds}
            yearFilter={chapterYearFilter}
            onYearFilterChange={setChapterYearFilter}
            themeFilter={chapterThemeFilter}
            onThemeFilterChange={setChapterThemeFilter}
            searchQuery={chapterSearchQuery}
            onSearchChange={setChapterSearchQuery}
            activeMonthIndex={chapterMonthIndex}
            onSelectMonth={handleSelectMonth}
            onBackToOverview={() => handleSelectNav('home')}
            onOpenReader={(evt) => setReaderEventId(evt.id)}
            onToggleBookmark={handleToggleBookmark}
            isReaderOpen={Boolean(readerEventId)}
          />
        ) : viewMode === 'reading-list' ? (
          <ReadingListPage
            allEvents={allEvents}
            bookmarkedIds={bookmarkedIds}
            appreciatedIds={appreciatedIds}
            onToggleBookmark={handleToggleBookmark}
            onClearBookmarks={handleClearBookmarks}
            onToggleAppreciate={handleToggleAppreciate}
            onOpenReader={(evt) => setReaderEventId(evt.id)}
            onBrowseChapters={handleOpenChaptersPage}
            onBackToOverview={() => handleSelectNav('home')}
          />
        ) : viewMode === 'plates' ? (
          <PlatesPage
            key={platesInitialMonthIndex ?? 'all'}
            events={allEvents}
            initialMonthIndex={platesInitialMonthIndex}
            onBackToOverview={() => handleSelectNav('home')}
            onOpenPhoto={handleOpenPhoto}
            onOpenChapter={(evt) => setReaderEventId(evt.id)}
          />
        ) : viewMode === 'hall-of-fame' ? (
          <HallOfFamePage
            students={INITIAL_STUDENTS}
            events={allEvents}
            onBackToOverview={() => handleSelectNav('home')}
            onOpenChapterById={(id) => setReaderEventId(id)}
            onOpenMembers={() => handleOpenMembersPage('Students')}
          />
        ) : viewMode === 'members' ? (
          <MembersPage
            teachers={INITIAL_TEACHERS}
            students={INITIAL_STUDENTS}
            initialCategory={membersInitialCategory}
            onBackToOverview={() => handleSelectNav('home')}
          />
        ) : viewMode === 'memories' ? (
          <SharedMemoriesPage
            allEvents={allEvents}
            userEvents={normalizedUserEvents}
            bookmarkedIds={bookmarkedIds}
            scope={memoriesScope}
            onScopeChange={setMemoriesScope}
            contributorName={contributorName}
            activeEmail={activeEmail}
            isEditor={currentUserIsEditor}
            isLoading={isLoadingMemories}
            loadError={memoriesLoadError}
            onUpdateContributor={handleUpdateContributor}
            onOpenAddMemory={() => setIsAddModalOpen(true)}
            onOpenReader={(evt) => setReaderEventId(evt.id)}
            onToggleBookmark={handleToggleBookmark}
            onDeleteMemory={handleDeleteMemory}
            onBackToOverview={() => handleSelectNav('home')}
          />
        ) : (
          <>
            <HeroSection
              totalChapters={allEvents.length}
              totalPhotos={totalPhotos}
              totalAppreciations={totalAppreciations}
              onStartReading={handleOpenChaptersPage}
              onOpenMembers={() => handleOpenMembersPage('all')}
            />

            <LegacySection />

            <TimelineNav
              events={allEvents}
              yearFilter={chapterYearFilter}
              onYearFilterChange={setChapterYearFilter}
              themeFilter={chapterThemeFilter}
              onThemeFilterChange={setChapterThemeFilter}
              searchQuery={chapterSearchQuery}
              onSearchChange={setChapterSearchQuery}
              activeMonthIndex={chapterMonthIndex}
              onSelectMonth={handleSelectMonth}
            />

            <ChronologicalTimeline
              events={allEvents}
              bookmarkedIds={bookmarkedIds}
              yearFilter={chapterYearFilter}
              themeFilter={chapterThemeFilter}
              searchQuery={chapterSearchQuery}
              activeMonthIndex={chapterMonthIndex}
              monthScrollTrigger={timelineScrollTrigger}
              onSelectMonth={handleSelectMonth}
              onResetFilters={() => {
                setChapterYearFilter('all');
                setChapterThemeFilter('all');
                setChapterSearchQuery('');
                setChapterMonthIndex(null);
              }}
              onOpenReader={(evt) => setReaderEventId(evt.id)}
              onToggleBookmark={handleToggleBookmark}
              onOpenChaptersDirectory={handleOpenChaptersPage}
            />

            <TeachersSection
              onOpenTeachersDirectory={() => handleOpenMembersPage('Teachers')}
            />

            <HallOfFameSection
              students={INITIAL_STUDENTS}
              onOpenHallOfFame={handleOpenHallOfFamePage}
            />

            <SharedMemoriesHomeSection
              totalAllCount={allEvents.length}
              communityCount={publicUserEvents.length}
              myCount={myMemoriesCount}
              recentUserEvents={recentUserEvents}
              onOpenMemories={handleOpenMemoriesPage}
              onOpenAddMemory={() => setIsAddModalOpen(true)}
              onOpenReader={(e) => setReaderEventId(e.id)}
            />

            <GallerySection
              events={allEvents}
              onOpenPlates={(monthIndex) => handleOpenPlatesPage(monthIndex ?? null)}
            />
          </>
        )}
        </Suspense>
        </ErrorBoundary>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-paper border-t border-hairline py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ink-muted">
          <div>
            <p className="font-serif text-base font-medium text-ink">
              Chronicle 25–26
            </p>
            <p className="mt-1">
              2 Francis 2026 · January 2025 through December 2026
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigateHome('overview')}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              Back to Top
            </button>
            <button
              type="button"
              onClick={handleOpenChaptersPage}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              View All Chapters
            </button>
            <button
              type="button"
              onClick={handleOpenReadingListPage}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              My Reading List
            </button>
            <button
              type="button"
              onClick={() => handleOpenPlatesPage(null)}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              View Plates
            </button>
            <button
              type="button"
              onClick={handleOpenHallOfFamePage}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              Hall Of Fame
            </button>
            <button
              type="button"
              onClick={() => handleOpenMemoriesPage('full')}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              Shared Memories
            </button>
            <button
              type="button"
              onClick={() => handleOpenMembersPage('all')}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              View Members
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              Add a Memory
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 mt-8 pt-6 border-t border-hairline/70 text-[11px] text-ink-muted/85 leading-relaxed">
          <p>© 2026 2 Francis. All rights reserved.</p>
          <p>Official 2026 2 Francis Archive</p>
        </div>
      </footer>

      {readerEvent && (
        <Suspense fallback={null}>
          <ChapterReaderModal
            event={readerEvent}
            allEvents={allEvents}
            isAppreciated={appreciatedIds.includes(readerEvent.id)}
            appreciationCount={
              readerEvent.initialAppreciations +
              (appreciatedIds.includes(readerEvent.id) ? 1 : 0)
            }
            isBookmarked={bookmarkedIds.includes(readerEvent.id)}
            notes={notesMap[readerEvent.id] ?? []}
            onClose={() => setReaderEventId(null)}
            onNavigateEvent={(evt) => setReaderEventId(evt.id)}
            onToggleAppreciate={handleToggleAppreciate}
            onToggleBookmark={handleToggleBookmark}
            onAddNote={handleAddNote}
            onOpenPhoto={handleOpenPhoto}
          />
        </Suspense>
      )}

      {lightboxIndex !== null && (
        <Suspense fallback={null}>
          <LightboxModal
            items={allLightboxItems}
            activeIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onChangeIndex={setLightboxIndex}
            onOpenChapter={(evt) => setReaderEventId(evt.id)}
          />
        </Suspense>
      )}

      {isAddModalOpen && (
        <Suspense fallback={null}>
          <AddMemoryModal
            isOpen={isAddModalOpen}
            nextChapterNumber={nextChapterNumber}
            contributorId={contributorId}
            defaultAuthorName={contributorName}
            defaultAuthorEmail={activeEmail}
            onClose={() => setIsAddModalOpen(false)}
            onAddEvent={handleAddEvent}
          />
        </Suspense>
      )}

    </div>
  );
}
