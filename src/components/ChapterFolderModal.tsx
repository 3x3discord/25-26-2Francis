import { useEffect } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  FolderOpen,
  MapPin,
  X,
} from 'lucide-react';
import { ChapterFolder } from '../data/chapterFolders';
import { ChronicleEvent } from '../types/chronicle';
import { ResilientImage } from './ResilientImage';

interface FolderWithChapters {
  folder: ChapterFolder;
  chapters: ChronicleEvent[];
}

interface ChapterFolderModalProps {
  activeFolder: ChapterFolder | null;
  chapters: ChronicleEvent[];
  allFolders: FolderWithChapters[];
  bookmarkedIds: string[];
  isReaderOpen?: boolean;
  onClose: () => void;
  onSwitchFolder: (folderId: string) => void;
  onOpenChapter: (event: ChronicleEvent) => void;
  onToggleBookmark: (id: string) => void;
}

export function ChapterFolderModal({
  activeFolder,
  chapters,
  allFolders,
  bookmarkedIds,
  isReaderOpen = false,
  onClose,
  onSwitchFolder,
  onOpenChapter,
  onToggleBookmark,
}: ChapterFolderModalProps) {
  useEffect(() => {
    if (!activeFolder) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isReaderOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeFolder, isReaderOpen, onClose]);

  if (!activeFolder) return null;

  const folderVideos = activeFolder.videos ?? [];
  const totalPlates = chapters.reduce((sum, evt) => sum + evt.photos.length, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="folder-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-backdrop/80 backdrop-blur-xs p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl h-full sm:h-auto sm:max-h-[90vh] bg-paper border border-hairline sm:rounded-sm overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Folder Bar */}
        <div className="sticky top-0 z-10 bg-paper/95 backdrop-blur-xs border-b border-hairline px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 font-mono text-xs text-ink-muted tabular-nums min-w-0">
            <FolderOpen className="w-4 h-4 text-azure shrink-0" strokeWidth={1.75} />
            <span className="text-ink font-medium shrink-0">
              Folder {activeFolder.folderNumber}
            </span>
            <span aria-hidden="true">/</span>
            <span className="truncate">{activeFolder.name}</span>
            <span aria-hidden="true" className="hidden sm:inline">/</span>
            <span className="hidden sm:inline shrink-0">
              {folderVideos.length > 0 && chapters.length === 0
                ? `${folderVideos.length} ${folderVideos.length === 1 ? 'Video' : 'Videos'}`
                : `${chapters.length} ${chapters.length === 1 ? 'Chapter' : 'Chapters'}`}
            </span>
            {totalPlates > 0 && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline shrink-0">
                  {totalPlates} {totalPlates === 1 ? 'Plate' : 'Plates'}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close folder"
            className="p-2 text-ink-muted hover:text-ink hover:bg-parchment rounded-sm transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Folder Header & Quick Folder Switcher */}
        <div className="px-6 sm:px-8 pt-7 pb-6 bg-limestone/50 border-b border-hairline space-y-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-azure">
              {activeFolder.kicker}
            </p>
            <h2
              id="folder-modal-title"
              className="mt-1.5 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance"
            >
              {activeFolder.name}
            </h2>
            <p className="mt-2 text-sm text-ink-muted max-w-2xl leading-relaxed">
              {activeFolder.description}
            </p>
          </div>

          {/* Quick-Switch Folder Tabs */}
          <div
            role="tablist"
            aria-label="Switch chapter folder"
            className="flex flex-wrap items-center gap-1.5 pt-1"
          >
            {allFolders.map(({ folder, chapters: folderChapters }) => {
              const isSelected = folder.id === activeFolder.id;
              return (
                <button
                  key={folder.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSwitchFolder(folder.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis ${
                    isSelected
                      ? 'bg-lapis border-lapis text-on-accent'
                      : 'bg-paper/70 border-hairline text-ink-muted hover:text-ink hover:border-azure/50'
                  }`}
                >
                  <span>{folder.name}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isSelected ? 'text-on-accent/80' : 'text-ink-muted/75'
                    }`}
                  >
                    ({folderChapters.length === 0 && (folder.videos?.length ?? 0) > 0
                      ? folder.videos!.length
                      : folderChapters.length})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Standalone Folder Videos & Matching Chapters List */}
        <div className="px-6 sm:px-8 py-6 space-y-8">
          {folderVideos.length > 0 && (
            <div className="space-y-6">
              {folderVideos.map((video, idx) => (
                <article
                  key={video.id}
                  className="bg-limestone/60 border border-hairline rounded-sm overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-hairline/80 flex items-center justify-between gap-3">
                    <h3 className="font-serif text-lg sm:text-xl font-medium text-ink">
                      {video.title}
                    </h3>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums shrink-0">
                      Video {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="bg-black">
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      src={video.src}
                      className="w-full max-h-[65vh] object-contain"
                    >
                      Your browser does not support embedded video playback.
                    </video>
                  </div>
                  {video.caption && (
                    <p className="px-5 py-3 text-xs text-ink-muted leading-relaxed">
                      {video.caption}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}

          {chapters.length === 0 && folderVideos.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-serif text-2xl text-ink">
                No chapters filed in this folder yet
              </p>
              <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto">
                Shared memories mentioning {activeFolder.name} will automatically appear inside this folder.
              </p>
            </div>
          ) : chapters.length > 0 ? (
            <ol className="divide-y divide-hairline">
              {chapters.map((event) => {
                const leadPhoto = event.photos[0];
                const isBookmarked = bookmarkedIds.includes(event.id);
                return (
                  <li key={event.id} className="py-6 first:pt-1 last:pb-2">
                    <div className="flex flex-col md:flex-row gap-5 items-start">
                      {leadPhoto && (
                        <button
                          type="button"
                          onClick={() => onOpenChapter(event)}
                          className="w-full md:w-48 aspect-[4/3] shrink-0 overflow-hidden rounded-sm border border-hairline bg-parchment cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                          aria-label={`Open ${event.title}`}
                        >
                          <ResilientImage
                            src={leadPhoto.src}
                            alt={leadPhoto.alt}
                            mediaType={leadPhoto.mediaType}
                            fallbackTitle={event.title}
                            className="group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        </button>
                      )}

                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                          <span className="inline-flex items-center gap-1.5 text-ink/90">
                            <Calendar className="w-3 h-3 text-azure" strokeWidth={1.75} />
                            {event.displayDate}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-ink-muted" strokeWidth={1.75} />
                            {event.location}
                          </span>
                        </div>

                        <h3 className="font-serif text-xl sm:text-2xl font-medium leading-snug text-ink text-balance">
                          <button
                            type="button"
                            onClick={() => onOpenChapter(event)}
                            className="text-left hover:text-azure transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis rounded-sm"
                          >
                            {event.title}
                          </button>
                        </h3>

                        <p className="text-sm text-ink-muted leading-relaxed line-clamp-2">
                          {event.subtitle || event.excerpt}
                        </p>

                        <div className="pt-2 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onOpenChapter(event)}
                            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lapis"
                          >
                            <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Open Chapter</span>
                            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleBookmark(event.id)}
                            aria-pressed={isBookmarked}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isBookmarked
                                ? 'border-azure/60 bg-parchment/80 text-azure'
                                : 'border-hairline bg-limestone/70 text-ink-muted hover:text-ink hover:border-ink/40'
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
                            {event.photos.length === 1 ? 'plate' : 'plates'}
                            {event.people.length > 0 && ` · ${event.people.join(', ')}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : null}
        </div>
      </div>
    </div>
  );
}
