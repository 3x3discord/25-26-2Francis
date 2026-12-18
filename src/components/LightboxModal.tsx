import { useEffect } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ChronicleEvent, EventPhoto } from '../types/chronicle';
import { ResilientImage } from './ResilientImage';

export interface LightboxItem {
  event: ChronicleEvent;
  photo: EventPhoto;
}

interface LightboxModalProps {
  items: LightboxItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  onOpenChapter: (event: ChronicleEvent) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
  onOpenChapter,
}: LightboxModalProps) {
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex]);

  if (!isOpen || activeIndex === null) return null;

  const current = items[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full photograph viewer"
      className="fixed inset-0 z-[60] bg-[#0A0A0A]/95 text-on-accent flex flex-col justify-between p-4 sm:p-8"
      onClick={onClose}
    >
      {/* Top Controls */}
      <div
        className="flex items-center justify-between gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="font-mono text-xs text-on-accent/75 tabular-nums truncate">
          <span>{current.photo.figureNumber}</span>
          <span className="mx-2">·</span>
          <span>{current.event.displayDate}</span>
          <span className="mx-2 hidden sm:inline">·</span>
          <span className="hidden sm:inline">{current.event.title}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenChapter(current.event);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-on-accent border border-white/25 hover:bg-white/10 rounded-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Read Chapter</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close photograph viewer"
            className="p-2 text-on-accent/80 hover:text-on-accent hover:bg-white/10 rounded-sm transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Frame */}
      <div
        className="relative flex-1 flex items-center justify-center my-4 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
          aria-label="Previous photograph"
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-on-accent transition-colors mr-4 shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="relative max-w-5xl max-h-full w-full h-full flex items-center justify-center">
          <div className="max-h-[72vh] w-full aspect-[16/10] overflow-hidden rounded-sm border border-white/15 bg-black">
            <ResilientImage
              key={`${current.event.id}-${current.photo.id}`}
              src={current.photo.src}
              alt={current.photo.alt}
              mediaType={current.photo.mediaType}
              interactiveVideo
              autoPlayVideo
              preloadVideo="auto"
              priority
              className="object-contain bg-black"
              fallbackTitle={current.event.title}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
          aria-label="Next photograph"
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-on-accent transition-colors ml-4 shrink-0 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Caption & Index */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/15 pt-4"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-serif italic text-base text-on-accent/90">
          {current.photo.caption}
        </p>

        <div className="flex items-center justify-between sm:justify-end gap-4">
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
              aria-label="Previous photograph"
              className="px-3 py-1.5 text-xs bg-white/10 rounded-sm"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
              aria-label="Next photograph"
              className="px-3 py-1.5 text-xs bg-white/10 rounded-sm"
            >
              Next
            </button>
          </div>
          <span className="font-mono text-xs text-on-accent/70 tabular-nums shrink-0">
            Plate {activeIndex + 1} of {items.length}
          </span>
        </div>
      </div>
    </div>
  );
}
