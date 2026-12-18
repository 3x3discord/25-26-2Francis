import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Film, ImageOff, Play, RotateCw } from 'lucide-react';

const MAX_AUTO_RETRIES = 2;
const RETRY_DELAYS_MS = [700, 1800];

export function isVideoPlate(
  src: string,
  mediaType?: 'image' | 'video'
): boolean {
  if (mediaType === 'video') return true;
  if (mediaType === 'image') return false;
  if (!src) return false;
  if (src.startsWith('data:video/')) return true;
  return /\.(mp4|mov|webm|m4v|ogv|ogg)(\?|#|$)/i.test(src);
}

export function getVideoPosterSrc(src: string): string | undefined {
  if (!src) return undefined;
  const match = src.match(
    /^(\/assets\/aistudio\/)([^/?#]+)\.(mp4|mov|webm|m4v)(\?|#|$)/i
  );
  if (!match) return undefined;
  return `${match[1]}posters/${match[2]}.jpg`;
}

function appendRetryParam(url: string, attempt: number): string {
  if (attempt <= 0 || !url || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}r=${attempt}`;
}

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackCaption?: string;
  mediaType?: 'image' | 'video';
  interactiveVideo?: boolean;
  autoPlayVideo?: boolean;
  preloadVideo?: 'none' | 'metadata' | 'auto';
  priority?: boolean;
  compact?: boolean;
  showVideoBadge?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Archival Plate',
  fallbackCaption,
  mediaType,
  interactiveVideo = false,
  autoPlayVideo = false,
  preloadVideo,
  priority = false,
  compact = false,
  showVideoBadge = true,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [posterFailed, setPosterFailed] = useState(false);

  const imgRef = useRef<HTMLImageElement>(null);
  const prevSrcRef = useRef(src);
  const retryTimerRef = useRef<number | null>(null);

  const isVideo = isVideoPlate(src, mediaType);
  const posterSrc = isVideo ? getVideoPosterSrc(src) : undefined;
  const usePosterPreview = isVideo && !interactiveVideo && Boolean(posterSrc) && !posterFailed;

  const baseImgSrc = usePosterPreview ? posterSrc! : src;
  const resolvedImgSrc = appendRetryParam(baseImgSrc, retryCount);
  const resolvedVideoSrc = appendRetryParam(src, retryCount);

  useEffect(() => {
    return () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (prevSrcRef.current !== src) {
      prevSrcRef.current = src;
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
      setHasError(false);
      setIsLoaded(false);
      setRetryCount(0);
      setPosterFailed(false);
    }
  }, [src]);

  // If the image already resolved from memory/disk cache before React attached onLoad,
  // immediately mark it loaded so it never remains stuck behind the opacity-0 placeholder.
  useLayoutEffect(() => {
    if (isVideo && !usePosterPreview) return;
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setIsLoaded(true);
      setHasError(false);
    }
  }, [resolvedImgSrc, isVideo, usePosterPreview]);

  const scheduleRetryOrFail = (onFinalFail: () => void) => {
    if (
      retryCount < MAX_AUTO_RETRIES &&
      src &&
      !src.startsWith('data:') &&
      !src.startsWith('blob:')
    ) {
      const delay = RETRY_DELAYS_MS[retryCount] ?? 1800;
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
      retryTimerRef.current = window.setTimeout(() => {
        retryTimerRef.current = null;
        setRetryCount((prev) => prev + 1);
      }, delay);
      return;
    }
    onFinalFail();
  };

  const handleImageError = () => {
    if (usePosterPreview) {
      setPosterFailed(true);
      setRetryCount(0);
      return;
    }
    scheduleRetryOrFail(() => setHasError(true));
  };

  const handleVideoError = () => {
    scheduleRetryOrFail(() => setHasError(true));
  };

  const handleManualRetry = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setHasError(false);
    setIsLoaded(false);
    setPosterFailed(false);
    setRetryCount((prev) => prev + 1);
  };

  if (hasError || !src) {
    if (compact) {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`flex items-center justify-center bg-parchment border border-hairline text-ink-muted w-full h-full ${className}`}
        >
          {isVideo ? (
            <Film className="w-4 h-4 opacity-60" strokeWidth={1.5} />
          ) : (
            <ImageOff className="w-4 h-4 opacity-60" strokeWidth={1.5} />
          )}
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-parchment border border-hairline text-ink-muted p-6 text-center w-full h-full ${className}`}
      >
        {isVideo ? (
          <Film className="w-6 h-6 mb-2 opacity-60" strokeWidth={1.5} />
        ) : (
          <ImageOff className="w-6 h-6 mb-2 opacity-60" strokeWidth={1.5} />
        )}
        <p className="font-serif text-base font-medium text-ink">{fallbackTitle}</p>
        {fallbackCaption && (
          <p className="text-xs text-ink-muted mt-1 max-w-xs">{fallbackCaption}</p>
        )}
        {src && (
          <span
            role="button"
            tabIndex={0}
            onClick={handleManualRetry}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleManualRetry(e);
            }}
            className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-ink bg-paper hover:bg-limestone border border-hairline rounded-sm cursor-pointer transition-colors"
          >
            <RotateCw className="w-3 h-3" strokeWidth={1.75} />
            <span>Retry</span>
          </span>
        )}
      </div>
    );
  }

  if (usePosterPreview) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-black">
        {!isLoaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#061124] animate-pulse"
          />
        )}
        <img
          ref={imgRef}
          src={resolvedImgSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onLoad={() => setIsLoaded(true)}
          onError={handleImageError}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
        {showVideoBadge && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20"
          >
            {compact ? (
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#061124]/85 border border-[#6DB5FF]/60 text-[#F4F8FD] shadow-md">
                <Play className="w-3 h-3 fill-current text-[#6DB5FF] ml-0.5" />
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#061124]/85 border border-[#6DB5FF]/50 text-[#F4F8FD] font-mono text-[11px] uppercase tracking-wider shadow-lg">
                <Play className="w-3.5 h-3.5 fill-current text-[#6DB5FF]" />
                <span>Video Plate</span>
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  if (isVideo) {
    return (
      <div className="relative w-full h-full overflow-hidden bg-black">
        <video
          src={resolvedVideoSrc}
          poster={posterFailed ? undefined : posterSrc}
          aria-label={alt}
          controls={interactiveVideo}
          autoPlay={autoPlayVideo}
          muted={!interactiveVideo}
          playsInline
          preload={preloadVideo ?? (autoPlayVideo ? 'auto' : 'metadata')}
          onLoadedData={() => setIsLoaded(true)}
          onError={handleVideoError}
          className={`w-full h-full object-cover ${className}`}
        />
        {!interactiveVideo && showVideoBadge && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20"
          >
            {compact ? (
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#061124]/85 border border-[#6DB5FF]/60 text-[#F4F8FD] shadow-md">
                <Play className="w-3 h-3 fill-current text-[#6DB5FF] ml-0.5" />
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#061124]/85 border border-[#6DB5FF]/50 text-[#F4F8FD] font-mono text-[11px] uppercase tracking-wider shadow-lg">
                <Play className="w-3.5 h-3.5 fill-current text-[#6DB5FF]" />
                <span>Video Plate</span>
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-parchment">
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-parchment animate-pulse"
        />
      )}
      <img
        ref={imgRef}
        src={resolvedImgSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={handleImageError}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
}
