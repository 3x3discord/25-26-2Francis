import {
  useCallback,
  useEffect,
  useRef,
  useState,
  FormEvent,
  TouchEvent,
} from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutGrid,
  Maximize2,
  Send,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ChronicleEvent, EventNote, EventPhoto } from '../types/chronicle';
import { ResilientImage, isVideoPlate } from './ResilientImage';

interface ChapterReaderModalProps {
  event: ChronicleEvent | null;
  allEvents: ChronicleEvent[];
  isAppreciated: boolean;
  appreciationCount: number;
  isBookmarked: boolean;
  notes: EventNote[];
  onClose: () => void;
  onNavigateEvent: (event: ChronicleEvent) => void;
  onToggleAppreciate: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onAddNote: (eventId: string, author: string, message: string) => void;
  onOpenPhoto: (event: ChronicleEvent, photo: EventPhoto) => void;
}

export function ChapterReaderModal({
  event,
  allEvents,
  isAppreciated,
  appreciationCount,
  isBookmarked,
  notes,
  onClose,
  onNavigateEvent,
  onToggleAppreciate,
  onToggleBookmark,
  onAddNote,
  onOpenPhoto,
}: ChapterReaderModalProps) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [platesLayout, setPlatesLayout] = useState<'carousel' | 'grid'>('carousel');

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const thumbStripRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const photos = event?.photos ?? [];
  const totalPhotos = photos.length;
  const safeSlideIndex =
    totalPhotos > 0 ? Math.min(activeSlideIndex, totalPhotos - 1) : 0;
  const activePhoto = photos[safeSlideIndex] ?? null;

  const measureScrollProgress = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setScrollProgress(0);
      return;
    }
    const nextProgress = Math.min(1, Math.max(0, el.scrollTop / maxScroll));
    setScrollProgress(nextProgress);
  }, []);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      measureScrollProgress();
    });
  }, [measureScrollProgress]);

  const goToPrevSlide = useCallback(() => {
    if (totalPhotos <= 1) return;
    setActiveSlideIndex((prev) => (prev - 1 + totalPhotos) % totalPhotos);
  }, [totalPhotos]);

  const goToNextSlide = useCallback(() => {
    if (totalPhotos <= 1) return;
    setActiveSlideIndex((prev) => (prev + 1) % totalPhotos);
  }, [totalPhotos]);

  useEffect(() => {
    if (!event) return;
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    setScrollProgress(0);
    setActiveSlideIndex(0);
    setPlatesLayout('carousel');

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      const target = e.target as HTMLElement | null;
      const isFormField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isFormField) return;

      if (e.key === 'ArrowLeft' && totalPhotos > 1 && platesLayout === 'carousel') {
        e.preventDefault();
        goToPrevSlide();
      } else if (e.key === 'ArrowRight' && totalPhotos > 1 && platesLayout === 'carousel') {
        e.preventDefault();
        goToNextSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', measureScrollProgress);
    document.body.style.overflow = 'hidden';

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && contentRef.current) {
      resizeObserver = new ResizeObserver(() => {
        measureScrollProgress();
      });
      resizeObserver.observe(contentRef.current);
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', measureScrollProgress);
      resizeObserver?.disconnect();
      document.body.style.overflow = '';
    };
  }, [
    event?.id,
    onClose,
    measureScrollProgress,
    totalPhotos,
    platesLayout,
    goToPrevSlide,
    goToNextSlide,
  ]);

  // Keep active thumbnail centered inside the carousel filmstrip
  useEffect(() => {
    if (platesLayout !== 'carousel' || !thumbStripRef.current) return;
    const activeThumb = thumbStripRef.current.querySelector<HTMLElement>(
      `[data-thumb-index="${safeSlideIndex}"]`
    );
    if (activeThumb) {
      activeThumb.scrollIntoView({
        inline: 'center',
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [safeSlideIndex, platesLayout]);

  if (!event) return null;

  const currentIdx = allEvents.findIndex((e) => e.id === event.id);
  const prevEvent = currentIdx > 0 ? allEvents[currentIdx - 1] : null;
  const nextEvent =
    currentIdx >= 0 && currentIdx < allEvents.length - 1
      ? allEvents[currentIdx + 1]
      : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    onAddNote(event.id, author.trim() || 'A Friend', message.trim());
    setAuthor('');
    setMessage('');
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || totalPhotos <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = touchStartXRef.current - endX;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 45) {
      if (deltaX > 0) {
        goToNextSlide();
      } else {
        goToPrevSlide();
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop/85 backdrop-blur-xs p-0 sm:p-5 lg:p-8"
      onClick={onClose}
    >
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="relative w-full max-w-6xl h-full sm:h-auto sm:max-h-[92vh] bg-paper border border-hairline sm:rounded-sm overflow-y-auto timeline-scrollbar shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Monograph Top Bar */}
        <div className="sticky top-0 z-20 bg-paper/95 backdrop-blur-xs border-b border-hairline px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 font-mono text-xs text-ink-muted tabular-nums truncate">
            <span className="text-azure font-medium shrink-0">
              Ch. {event.chapterNumber}
            </span>
            <span aria-hidden="true">/</span>
            <span>{event.displayDate}</span>
            <span aria-hidden="true" className="hidden md:inline">/</span>
            <span className="hidden md:inline truncate">{event.location}</span>
            {event.visibility === 'private' && (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-azure font-medium shrink-0">Private Memory</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleBookmark(event.id)}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Remove from My Reading List' : 'Save to My Reading List'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isBookmarked
                  ? 'border-azure/60 bg-parchment text-azure'
                  : 'border-hairline bg-limestone text-ink hover:border-ink/40'
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                strokeWidth={1.75}
                fill={isBookmarked ? 'currentColor' : 'none'}
              />
              <span className="hidden sm:inline">
                {isBookmarked ? 'Saved' : 'Save'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleAppreciate(event.id)}
              aria-pressed={isAppreciated}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                isAppreciated
                  ? 'border-lapis bg-lapis text-on-accent'
                  : 'border-hairline bg-limestone text-ink hover:border-ink/40'
              }`}
            >
              <Heart
                className="w-3.5 h-3.5"
                strokeWidth={1.75}
                fill={isAppreciated ? 'currentColor' : 'none'}
              />
              <span>{appreciationCount}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close event modal"
              className="p-2 text-ink-muted hover:text-ink hover:bg-parchment rounded-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Reading Progress Track */}
          <div
            role="progressbar"
            aria-label="Event reading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(scrollProgress * 100)}
            className="absolute inset-x-0 bottom-0 h-[3px] bg-parchment/70 pointer-events-none"
          >
            <div
              className="h-full w-full bg-azure origin-left will-change-transform"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>
        </div>

        {/* Main Editorial Modal Canvas */}
        <div ref={contentRef} className="px-5 sm:px-10 py-7 sm:py-10">
          {/* Header Block */}
          <header className="max-w-4xl pb-7 border-b border-hairline">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted tabular-nums">
              {event.year} Archive · {event.theme} · {event.readTime}
              {totalPhotos > 0
                ? ` · ${totalPhotos} ${totalPhotos === 1 ? 'Plate' : 'Plates'}`
                : ''}
            </p>
            <h2
              id="reader-title"
              className="mt-3 font-serif text-3xl sm:text-5xl font-medium leading-[1.08] tracking-tight text-ink text-balance"
            >
              {event.title}
            </h2>
            {event.subtitle && (
              <p className="mt-3 font-serif italic text-xl sm:text-2xl text-ink-muted leading-snug">
                {event.subtitle}
              </p>
            )}
          </header>

          {/* 2-Column Asymmetric Layout (Media Carousel + Full Description | Metadata Dossier & Reflections) */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Primary Column: Carousel + Description Narrative + Pull Quote */}
            <div className="lg:col-span-8 space-y-8 min-w-0">
              {/* Interactive Multi-Image / Video Carousel */}
              {totalPhotos > 0 && activePhoto && (
                <section
                  aria-label="Event media gallery"
                  className="space-y-3"
                >
                  {/* Carousel Header Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                      <span>
                        {totalPhotos > 1
                          ? `Carousel · Slide ${safeSlideIndex + 1} of ${totalPhotos}`
                          : 'Archival Plate'}
                      </span>
                      <span className="mx-2">·</span>
                      <span className="text-azure">{activePhoto.figureNumber}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {totalPhotos > 1 && (
                        <div
                          role="group"
                          aria-label="Gallery layout mode"
                          className="inline-flex items-center p-0.5 bg-parchment border border-hairline rounded-sm"
                        >
                          <button
                            type="button"
                            onClick={() => setPlatesLayout('carousel')}
                            aria-pressed={platesLayout === 'carousel'}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              platesLayout === 'carousel'
                                ? 'bg-lapis text-on-accent'
                                : 'text-ink-muted hover:text-ink'
                            }`}
                          >
                            <SlidersHorizontal className="w-3 h-3" strokeWidth={1.75} />
                            <span>Carousel</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPlatesLayout('grid')}
                            aria-pressed={platesLayout === 'grid'}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              platesLayout === 'grid'
                                ? 'bg-lapis text-on-accent'
                                : 'text-ink-muted hover:text-ink'
                            }`}
                          >
                            <LayoutGrid className="w-3 h-3" strokeWidth={1.75} />
                            <span>All ({totalPhotos})</span>
                          </button>
                        </div>
                      )}

                      {platesLayout === 'carousel' && (
                        <button
                          type="button"
                          onClick={() => onOpenPhoto(event, activePhoto)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono text-ink-muted hover:text-ink bg-limestone border border-hairline hover:border-azure/60 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Maximize2 className="w-3 h-3" strokeWidth={1.75} />
                          <span>Fullscreen</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {platesLayout === 'carousel' ? (
                    <div className="space-y-3">
                      {/* Main Carousel Stage */}
                      <figure
                        className="relative overflow-hidden rounded-sm border border-hairline bg-[#040B18]"
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                      >
                        <div className="relative aspect-[16/10] w-full">
                          {isVideoPlate(activePhoto.src, activePhoto.mediaType) ? (
                            <ResilientImage
                              key={activePhoto.id}
                              src={activePhoto.src}
                              alt={activePhoto.alt}
                              mediaType={activePhoto.mediaType}
                              interactiveVideo
                              className="!object-contain bg-black"
                              fallbackTitle={event.title}
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenPhoto(event, activePhoto)}
                              aria-label={`Open ${activePhoto.figureNumber} fullscreen`}
                              className="block w-full h-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lapis"
                            >
                              <ResilientImage
                                key={activePhoto.id}
                                src={activePhoto.src}
                                alt={activePhoto.alt}
                                mediaType={activePhoto.mediaType}
                                priority
                                className="!object-contain bg-[#040B18]"
                                fallbackTitle={event.title}
                              />
                            </button>
                          )}

                          {/* Prev / Next Carousel Buttons */}
                          {totalPhotos > 1 && (
                            <>
                              <button
                                type="button"
                                onClick={goToPrevSlide}
                                aria-label="Previous image"
                                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-10 h-10 rounded-sm bg-paper/85 hover:bg-lapis text-ink hover:text-on-accent border border-hairline backdrop-blur-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                              >
                                <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                              </button>
                              <button
                                type="button"
                                onClick={goToNextSlide}
                                aria-label="Next image"
                                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-10 h-10 rounded-sm bg-paper/85 hover:bg-lapis text-ink hover:text-on-accent border border-hairline backdrop-blur-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                              >
                                <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
                              </button>
                            </>
                          )}
                        </div>

                        {/* Caption Bar */}
                        <figcaption className="px-4 py-3 bg-limestone/90 border-t border-hairline flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-xs text-ink-muted">
                          <span className="font-serif italic text-sm text-ink/90">
                            {activePhoto.caption}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums shrink-0 text-ink-muted">
                            {safeSlideIndex + 1} / {totalPhotos}
                          </span>
                        </figcaption>
                      </figure>

                      {/* Thumbnail Filmstrip Selector (Multiple Images) */}
                      {totalPhotos > 1 && (
                        <div
                          ref={thumbStripRef}
                          role="listbox"
                          aria-label="Choose event image"
                          className="timeline-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1.5"
                        >
                          {photos.map((photo, idx) => {
                            const isSelected = idx === safeSlideIndex;
                            const isVideo = isVideoPlate(photo.src, photo.mediaType);
                            return (
                              <button
                                key={photo.id}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                data-thumb-index={idx}
                                onClick={() => setActiveSlideIndex(idx)}
                                className={`relative shrink-0 w-24 h-16 overflow-hidden rounded-sm border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis ${
                                  isSelected
                                    ? 'border-azure ring-1 ring-azure opacity-100'
                                    : 'border-hairline opacity-65 hover:opacity-95 hover:border-azure/50'
                                }`}
                              >
                                <ResilientImage
                                  src={photo.src}
                                  alt={photo.alt}
                                  mediaType={photo.mediaType}
                                  compact
                                  fallbackTitle={photo.figureNumber}
                                />
                                <span className="absolute bottom-1 left-1 px-1 py-0.5 bg-paper/85 font-mono text-[9px] text-ink tabular-nums rounded-xs">
                                  {isVideo ? `VID ${idx + 1}` : idx + 1}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Optional All-Plates Grid View */
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {photos.map((photo, idx) => {
                        const videoPlate = isVideoPlate(photo.src, photo.mediaType);
                        return (
                          <figure key={photo.id} className="group">
                            {videoPlate ? (
                              <div className="block w-full overflow-hidden rounded-sm border border-hairline bg-black">
                                <div className="aspect-[4/3] w-full">
                                  <ResilientImage
                                    src={photo.src}
                                    alt={photo.alt}
                                    mediaType={photo.mediaType}
                                    interactiveVideo
                                    preloadVideo="none"
                                    fallbackTitle={event.title}
                                  />
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveSlideIndex(idx);
                                  onOpenPhoto(event, photo);
                                }}
                                className="block w-full overflow-hidden rounded-sm border border-hairline bg-limestone cursor-zoom-in"
                              >
                                <div className="aspect-[4/3] w-full">
                                  <ResilientImage
                                    src={photo.src}
                                    alt={photo.alt}
                                    mediaType={photo.mediaType}
                                    className="group-hover:scale-[1.02] transition-transform duration-300"
                                    fallbackTitle={event.title}
                                  />
                                </div>
                              </button>
                            )}
                            <figcaption className="mt-2 flex items-baseline justify-between gap-3 text-xs font-serif italic text-ink-muted">
                              <span>{photo.caption}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveSlideIndex(idx);
                                  setPlatesLayout('carousel');
                                }}
                                className="font-mono not-italic text-[11px] text-azure hover:underline underline-offset-4 shrink-0 cursor-pointer"
                              >
                                Focus
                              </button>
                            </figcaption>
                          </figure>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* Full Event Description Text (Optimized Reading Measure) */}
              <section aria-label="Full event narrative" className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-hairline/70">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-azure">
                    Event Narrative · Complete Record
                  </h3>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {event.narrative.length}{' '}
                    {event.narrative.length === 1 ? 'section' : 'paragraphs'}
                  </span>
                </div>

                <div className="max-w-[66ch] space-y-5 text-base sm:text-[17px] leading-[1.82] text-ink/90">
                  {event.narrative.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === 0
                          ? 'whitespace-pre-line first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-ink'
                          : 'whitespace-pre-line'
                      }
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>

              {/* Editorial Pull Quote */}
              {event.pullQuote && (
                <blockquote className="py-6 border-y border-hairline my-6">
                  <p className="font-serif italic text-2xl sm:text-3xl text-ink leading-snug">
                    “{event.pullQuote}”
                  </p>
                  {event.pullQuoteAttribution && (
                    <footer className="mt-2 font-mono text-xs uppercase tracking-wider text-ink-muted">
                      — {event.pullQuoteAttribution}
                    </footer>
                  )}
                </blockquote>
              )}
            </div>

            {/* Right Sidebar: Structured Event Dossier & Reflections (30%) */}
            <aside className="lg:col-span-4 space-y-8 lg:border-l lg:border-hairline lg:pl-8 lg:sticky lg:top-20">
              <dl className="space-y-5 text-sm bg-limestone/45 border border-hairline rounded-sm p-5">
                <div className="pb-4 border-b border-hairline">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Date &amp; Season
                  </dt>
                  <dd className="mt-1 font-medium text-ink tabular-nums">
                    {event.displayDate}
                  </dd>
                </div>

                <div className="pb-4 border-b border-hairline">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Location
                  </dt>
                  <dd className="mt-1 font-medium text-ink">{event.location}</dd>
                </div>

                <div className="pb-4 border-b border-hairline">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Theme
                  </dt>
                  <dd className="mt-1 font-medium text-azure">{event.theme}</dd>
                </div>

                <div className="pb-4 border-b border-hairline">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Turning Point
                  </dt>
                  <dd className="mt-1 text-ink/90 leading-relaxed">
                    {event.turningPoint}
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Who Was There
                  </dt>
                  <dd className="mt-1.5 text-ink/90 leading-relaxed">
                    {event.people.length > 0 ? event.people.join(' · ') : 'Shared gathering'}
                  </dd>
                </div>
              </dl>

              {/* Reflections / Notes Section */}
              {!event.hideReflections && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-ink">
                      Shared Reflections
                    </h3>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">
                      {notes.length}
                    </span>
                  </div>

                  {notes.length === 0 ? (
                    <p className="text-xs text-ink-muted italic leading-relaxed">
                      No reflections added yet. Leave a note below about what you remember from this moment.
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {notes.map((note) => (
                        <li
                          key={note.id}
                          className="p-3.5 bg-limestone/80 border border-hairline rounded-sm"
                        >
                          <p className="text-sm text-ink leading-relaxed">
                            {note.message}
                          </p>
                          <p className="mt-2 font-mono text-[11px] text-ink-muted">
                            {note.author} · {note.createdAt}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-2.5 pt-2">
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Your name (optional)"
                      aria-label="Your name"
                      className="w-full px-3 py-2 text-xs bg-paper border border-hairline rounded-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis"
                    />
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Add a memory or note of appreciation..."
                      aria-label="Reflection message"
                      required
                      className="w-full px-3 py-2 text-xs bg-paper border border-hairline rounded-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Leave Reflection</span>
                    </button>
                  </form>
                </div>
              )}
            </aside>
          </div>

          {/* Chapter-to-Chapter Footer Pagination */}
          <div className="mt-12 pt-6 border-t border-hairline flex items-center justify-between gap-4">
            {prevEvent ? (
              <button
                type="button"
                onClick={() => onNavigateEvent(prevEvent)}
                className="inline-flex items-center gap-2 text-left group cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-ink-muted group-hover:text-azure shrink-0" />
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Previous · {prevEvent.displayDate}
                  </span>
                  <span className="font-serif text-base font-medium text-ink group-hover:text-azure">
                    {prevEvent.title}
                  </span>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextEvent ? (
              <button
                type="button"
                onClick={() => onNavigateEvent(nextEvent)}
                className="inline-flex items-center gap-2 text-right group cursor-pointer ml-auto"
              >
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Next · {nextEvent.displayDate}
                  </span>
                  <span className="font-serif text-base font-medium text-ink group-hover:text-azure">
                    {nextEvent.title}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-ink-muted group-hover:text-azure shrink-0" />
              </button>
            ) : (
              <div />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
