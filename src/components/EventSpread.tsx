import { ArrowUpRight, BookOpen, Heart, MessageSquare } from 'lucide-react';
import { ChronicleEvent, EventPhoto } from '../types/chronicle';
import { ResilientImage } from './ResilientImage';

interface EventSpreadProps {
  event: ChronicleEvent;
  index: number;
  isAppreciated: boolean;
  appreciationCount: number;
  notesCount: number;
  onToggleAppreciate: (id: string) => void;
  onOpenReader: (event: ChronicleEvent) => void;
  onOpenPhoto: (event: ChronicleEvent, photo: EventPhoto) => void;
}

export function EventSpread({
  event,
  index,
  isAppreciated,
  appreciationCount,
  notesCount,
  onToggleAppreciate,
  onOpenReader,
  onOpenPhoto,
}: EventSpreadProps) {
  const hasPhotos = event.photos.length > 0;
  const isAlternating = hasPhotos && index % 2 === 1;
  const leadPhoto = event.photos[0];
  const secondaryPhotos = event.photos.slice(1);

  return (
    <article
      id={`event-${event.id}`}
      data-month-index={event.monthIndex}
      className="py-14 lg:py-16 border-b border-hairline scroll-mt-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Narrative Column */}
        <div
          className={`${
            hasPhotos ? 'lg:col-span-5' : 'lg:col-span-8'
          } flex flex-col justify-between ${
            isAlternating ? 'lg:order-2' : 'lg:order-1'
          }`}
        >
          <div>
            {/* Clean Unboxed Metadata Line (Zero-Pill Discipline) */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-ink-muted tabular-nums">
              <span>{event.displayDate}</span>
              <span aria-hidden="true">·</span>
              <span>{event.theme}</span>
              {event.isUserCreated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {event.isMine
                      ? `Added by You${event.authorName ? ` (${event.authorName})` : ''}`
                      : `Added by ${event.authorName || 'Class Member'}`}
                  </span>
                </>
              )}
            </div>

            <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium leading-[1.12] tracking-tight text-ink text-balance">
              <button
                type="button"
                onClick={() => onOpenReader(event)}
                className="text-left hover:text-azure transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
              >
                {event.title}
              </button>
            </h2>

            <p className="mt-2 font-serif italic text-lg text-ink-muted leading-snug">
              {event.subtitle}
            </p>

            <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {event.location} · {event.readTime}
            </p>

            {/* Concise 2-line Preview (full narrative inside Open Chapter) */}
            <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-ink/90 line-clamp-2 max-w-prose">
              {event.subtitle || event.excerpt}
            </p>

            {/* People Present (Unboxed Text) */}
            {event.people.length > 0 && (
              <p className="mt-4 text-xs text-ink-muted leading-relaxed">
                <span className="font-mono uppercase tracking-wider text-ink/80 mr-2">
                  Present:
                </span>
                {event.people.join(' · ')}
              </p>
            )}
          </div>

          {/* Interactive Actions Row */}
          <div className="mt-6 pt-5 border-t border-hairline flex flex-wrap items-center justify-between gap-4 max-w-prose">
            <button
              type="button"
              onClick={() => onOpenReader(event)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Open Chapter</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onToggleAppreciate(event.id)}
                aria-pressed={isAppreciated}
                className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer py-1.5 px-2.5 rounded-sm tabular-nums ${
                  isAppreciated
                    ? 'text-azure bg-parchment'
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

              {!event.hideReflections && (
                <button
                  type="button"
                  onClick={() => onOpenReader(event)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer py-1.5 px-2 rounded-sm tabular-nums"
                >
                  <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>
                    {notesCount} {notesCount === 1 ? 'Note' : 'Notes'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Photos when present, or Editorial Turning Point Card when text-only */}
        {hasPhotos ? (
          <div
            className={`lg:col-span-7 space-y-4 ${
              isAlternating ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            {leadPhoto && (
              <figure className="group">
                <button
                  type="button"
                  onClick={() => onOpenPhoto(event, leadPhoto)}
                  className="block w-full text-left overflow-hidden rounded-sm border border-hairline bg-limestone cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <ResilientImage
                      src={leadPhoto.src}
                      alt={leadPhoto.alt}
                      mediaType={leadPhoto.mediaType}
                      className="group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                      fallbackTitle={event.title}
                      fallbackCaption={leadPhoto.caption}
                    />
                  </div>
                </button>
                <figcaption className="mt-2 flex items-baseline justify-between gap-4 text-xs text-ink-muted">
                  <span className="font-serif italic">{leadPhoto.caption}</span>
                  <span className="font-mono text-[11px] uppercase tracking-wider shrink-0 tabular-nums">
                    {leadPhoto.figureNumber}
                  </span>
                </figcaption>
              </figure>
            )}

            {secondaryPhotos.length > 0 && (
              <div
                className={`grid gap-4 ${
                  secondaryPhotos.length === 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'
                }`}
              >
                {secondaryPhotos.map((photo) => (
                  <figure key={photo.id} className="group">
                    <button
                      type="button"
                      onClick={() => onOpenPhoto(event, photo)}
                      className="block w-full text-left overflow-hidden rounded-sm border border-hairline bg-limestone cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <ResilientImage
                          src={photo.src}
                          alt={photo.alt}
                          mediaType={photo.mediaType}
                          className="group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                          fallbackTitle={event.title}
                          fallbackCaption={photo.caption}
                        />
                      </div>
                    </button>
                    <figcaption className="mt-1.5 text-xs font-serif italic text-ink-muted line-clamp-2">
                      {photo.caption}
                    </figcaption>
                  </figure>
                ))}
                {secondaryPhotos.length === 1 && (
                  <div className="hidden sm:flex flex-col justify-between p-5 bg-limestone/60 border border-hairline rounded-sm">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                        Turning Point
                      </p>
                      <p className="mt-2 font-serif text-lg text-ink leading-snug">
                        {event.turningPoint}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenReader(event)}
                      className="mt-4 self-start text-xs font-medium text-azure hover:underline underline-offset-4 cursor-pointer"
                    >
                      Read full chapter &amp; {event.photos.length} plates →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="lg:col-span-4 lg:order-2 flex flex-col justify-between p-6 bg-limestone/70 border border-hairline rounded-sm">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                {event.chapterNumber
                  ? `Turning Point · Chapter ${event.chapterNumber}`
                  : `Turning Point · ${event.year}`}
              </p>
              <p className="mt-3 font-serif text-xl text-ink leading-snug">
                {event.turningPoint}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between gap-2 text-xs text-ink-muted">
              <span>{event.displayDate}</span>
              <button
                type="button"
                onClick={() => onOpenReader(event)}
                className="font-medium text-azure hover:underline underline-offset-4 cursor-pointer"
              >
                Open Chapter →
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
