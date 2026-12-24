import { useEffect, useState, FormEvent, ChangeEvent } from 'react';
import { Film, Globe, ImagePlus, Lock, X } from 'lucide-react';
import { ChronicleEvent, EventPhoto, EventTheme } from '../types/chronicle';

interface AddMemoryModalProps {
  isOpen: boolean;
  nextChapterNumber: string;
  contributorId: string;
  defaultAuthorName: string;
  defaultAuthorEmail: string;
  onClose: () => void;
  onAddEvent: (
    event: ChronicleEvent,
    contributorProfile: { name: string; email: string }
  ) => Promise<void>;
}

const MAX_PHOTO_FILE_BYTES = 5_000_000;
const MAX_VIDEO_FILE_BYTES = 25_000_000;
const MAX_LOCAL_FALLBACK_BYTES = 2_000_000;

export function AddMemoryModal({
  isOpen,
  nextChapterNumber,
  contributorId,
  defaultAuthorName,
  defaultAuthorEmail,
  onClose,
  onAddEvent,
}: AddMemoryModalProps) {
  const [authorName, setAuthorName] = useState(defaultAuthorName);
  const [authorEmail, setAuthorEmail] = useState(defaultAuthorEmail);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [dateISO, setDateISO] = useState('2026-09-14');
  const [location, setLocation] = useState('');
  const [theme, setTheme] = useState<EventTheme>('Beginnings');
  const [peopleInput, setPeopleInput] = useState('');
  const [turningPoint, setTurningPoint] = useState('');
  const [pullQuote, setPullQuote] = useState('');
  const [storyText, setStoryText] = useState('');
  const [uploadedPlates, setUploadedPlates] = useState<
    Array<{ src: string; caption: string; mediaType: 'image' | 'video' }>
  >([]);
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [errorMessage, setErrorMessage] = useState('');
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setAuthorName(defaultAuthorName);
    setAuthorEmail(defaultAuthorEmail);
    setVisibility('public');
    setErrorMessage('');
  }, [isOpen, defaultAuthorName, defaultAuthorEmail]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read file.'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setErrorMessage('');
    setIsUploadingMedia(true);

    try {
      const selected = Array.from(files);
      for (const file of selected) {
        const isVideo = file.type.startsWith('video/');
        const isImage = file.type.startsWith('image/');
        if (!isVideo && !isImage) {
          setErrorMessage(`"${file.name}" is not a supported image or video file.`);
          continue;
        }

        if (isImage && file.size > MAX_PHOTO_FILE_BYTES) {
          setErrorMessage(
            `"${file.name}" exceeds 5 MB. Please choose a smaller image file.`
          );
          continue;
        }
        if (isVideo && file.size > MAX_VIDEO_FILE_BYTES) {
          setErrorMessage(
            `"${file.name}" exceeds 25 MB. Please choose a shorter or compressed video.`
          );
          continue;
        }

        let uploadedUrl = '';
        let resolvedType: 'image' | 'video' = isVideo ? 'video' : 'image';

        try {
          const uploadRes = await fetch('/api/uploads', {
            method: 'POST',
            headers: {
              'Content-Type': file.type,
            },
            body: file,
          });
          if (uploadRes.ok) {
            const payload = (await uploadRes.json()) as {
              url?: string;
              mediaType?: 'image' | 'video';
            };
            if (payload.url) {
              uploadedUrl = payload.url;
              resolvedType = payload.mediaType ?? resolvedType;
            }
          } else if (uploadRes.status >= 400 && uploadRes.status < 500) {
            const errBody = (await uploadRes.json()) as { error?: string };
            setErrorMessage(errBody.error || `Could not upload "${file.name}".`);
            continue;
          }
        } catch {
          // Network fallback when server isn't running
        }

        if (!uploadedUrl) {
          if (file.size > MAX_LOCAL_FALLBACK_BYTES) {
            setErrorMessage(
              `Could not upload "${file.name}" to the server, and it exceeds 2 MB for local browser storage.`
            );
            continue;
          }
          uploadedUrl = await readFileAsDataUrl(file);
        }

        const baseName = file.name.replace(/\.[^.]+$/, '');
        setUploadedPlates((prev) => [
          ...prev.slice(0, 5),
          {
            src: uploadedUrl,
            caption:
              resolvedType === 'video'
                ? `Video plate — ${baseName}`
                : `Memory photograph — ${baseName}`,
            mediaType: resolvedType,
          },
        ]);
      }
    } finally {
      e.target.value = '';
      setIsUploadingMedia(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage('');

    const parsedDate = new Date(`${dateISO}T12:00:00`);
    const yr = parsedDate.getFullYear();
    if (Number.isNaN(parsedDate.getTime()) || (yr !== 2025 && yr !== 2026)) {
      setErrorMessage('Please choose a date between January 2025 and December 2026.');
      return;
    }

    const paragraphs = storyText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paragraphs.length === 0) {
      setErrorMessage('Please write at least one paragraph describing this event.');
      return;
    }

    const cleanAuthorName = authorName.trim() || 'Class Member';
    const cleanAuthorEmail = authorEmail.trim().toLowerCase();

    const monthIndex = (yr - 2025) * 12 + parsedDate.getMonth();
    const displayDate = parsedDate.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    const wordCount = paragraphs.join(' ').split(/\s+/).length;
    const readMinutes = Math.max(2, Math.ceil(wordCount / 160));

    const photos: EventPhoto[] = uploadedPlates.map((item, idx) => ({
      id: `user-plate-${Date.now()}-${idx}`,
      src: item.src,
      alt: `${title.trim()} ${item.mediaType === 'video' ? 'video plate' : 'photograph'} ${idx + 1}`,
      caption: `Fig. ${nextChapterNumber}.${idx + 1} — ${item.caption}`,
      figureNumber: `FIG. ${nextChapterNumber}.${idx + 1}`,
      aspect: idx === 0 ? '16:9' : '4:3',
      mediaType: item.mediaType,
    }));

    const people = peopleInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newEvent: ChronicleEvent = {
      id: `evt-user-${Date.now()}`,
      chapterNumber: nextChapterNumber,
      title: title.trim(),
      subtitle:
        subtitle.trim() ||
        (visibility === 'private'
          ? 'A personal memory saved in your private chronicle'
          : 'A shared chapter added to the 2025–2026 chronicle'),
      dateISO,
      displayDate,
      year: yr as 2025 | 2026,
      monthIndex,
      location: location.trim() || 'Shared Gathering',
      theme,
      readTime: `${readMinutes} min read`,
      excerpt: paragraphs[0],
      narrative: paragraphs,
      pullQuote:
        pullQuote.trim() ||
        'Every shared milestone adds another thread to what we carried together.',
      pullQuoteAttribution: cleanAuthorName,
      people,
      turningPoint:
        turningPoint.trim() || 'Recorded as a lasting moment in our two-year chronicle.',
      photos,
      initialAppreciations: 1,
      isUserCreated: true,
      visibility,
      authorId: contributorId,
      authorName: cleanAuthorName,
      authorEmail: cleanAuthorEmail,
      isMine: true,
      createdAtISO: new Date().toISOString(),
    };

    try {
      setIsSubmitting(true);
      await onAddEvent(newEvent, {
        name: cleanAuthorName,
        email: cleanAuthorEmail,
      });
      setTitle('');
      setSubtitle('');
      setLocation('');
      setPeopleInput('');
      setTurningPoint('');
      setPullQuote('');
      setStoryText('');
      setUploadedPlates([]);
      setVisibility('public');
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to publish memory right now.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-memory-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop/80 backdrop-blur-xs p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full sm:h-auto sm:max-h-[90vh] bg-paper border border-hairline sm:rounded-sm overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-paper/95 backdrop-blur-xs border-b border-hairline px-6 py-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Shared Memories Archive · Jan 2025 — Dec 2026
            </p>
            <h2
              id="add-memory-title"
              className="font-serif text-2xl font-medium text-ink"
            >
              Add a Memory to the Timeline
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-ink-muted hover:text-ink hover:bg-parchment rounded-sm cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMessage && (
            <p
              role="alert"
              className="p-3 text-xs font-medium text-red-200 bg-red-950/75 border border-red-700/60 rounded-sm"
            >
              {errorMessage}
            </p>
          )}

          {/* Visibility Choice: Public (Adds to Timeline) vs Private */}
          <div className="p-4 bg-limestone/60 border border-hairline rounded-sm space-y-2.5">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Memory Visibility
            </span>
            <div
              role="group"
              aria-label="Choose whether this memory is public or private"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <button
                type="button"
                onClick={() => setVisibility('public')}
                aria-pressed={visibility === 'public'}
                className={`p-3 text-left rounded-sm border transition-colors cursor-pointer ${
                  visibility === 'public'
                    ? 'bg-paper border-lapis ring-1 ring-lapis'
                    : 'bg-paper/60 border-hairline hover:bg-paper'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <Globe className="w-3.5 h-3.5 text-azure shrink-0" />
                  <span>Public · Add to Timeline</span>
                </div>
                <p className="mt-1 text-[11px] text-ink-muted leading-relaxed">
                  Published to the shared 2025–2026 timeline for the entire class to view.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setVisibility('private')}
                aria-pressed={visibility === 'private'}
                className={`p-3 text-left rounded-sm border transition-colors cursor-pointer ${
                  visibility === 'private'
                    ? 'bg-paper border-lapis ring-1 ring-lapis'
                    : 'bg-paper/60 border-hairline hover:bg-paper'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <Lock className="w-3.5 h-3.5 text-azure shrink-0" />
                  <span>Private · Personal Only</span>
                </div>
                <p className="mt-1 text-[11px] text-ink-muted leading-relaxed">
                  Saved privately in your My Memories view and omitted from the public timeline.
                </p>
              </button>
            </div>
          </div>

          {/* Contributor Identity */}
          <div className="p-4 bg-limestone/60 border border-hairline rounded-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Added By (Your Name)
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g., Keng Hsiong"
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink focus:outline-none focus:ring-2 focus:ring-lapis"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Your Email (optional, links to My Memories)
              </label>
              <input
                type="email"
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                placeholder="name@students.edu.sg"
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink focus:outline-none focus:ring-2 focus:ring-lapis"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Event Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., After-School Study Circle at Library"
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink focus:outline-none focus:ring-2 focus:ring-lapis"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Subtitle / Deck
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="One-line summary of the mood or occasion"
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink focus:outline-none focus:ring-2 focus:ring-lapis"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Date (Jan 2025 – Dec 2026)
              </label>
              <input
                type="date"
                required
                min="2025-01-01"
                max="2026-12-31"
                value={dateISO}
                onChange={(e) => setDateISO(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-lapis"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Theme
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as EventTheme)}
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink focus:outline-none focus:ring-2 focus:ring-lapis"
              >
                <option value="Beginnings">Beginnings</option>
                <option value="Group Projects">Group Projects</option>
                <option value="Class Events">Class Events</option>
                <option value="Competitions">Competitions</option>
                <option value="House-Related Events">House-Related Events</option>
                <option value="The Eventual End">The Eventual End</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Classroom, court, or hall"
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink focus:outline-none focus:ring-2 focus:ring-lapis"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                People Present (comma separated)
              </label>
              <input
                type="text"
                value={peopleInput}
                onChange={(e) => setPeopleInput(e.target.value)}
                placeholder="1 Francis 2025, Group 3"
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink focus:outline-none focus:ring-2 focus:ring-lapis"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
              Full Story (separate paragraphs with a blank line)
            </label>
            <textarea
              required
              rows={5}
              value={storyText}
              onChange={(e) => setStoryText(e.target.value)}
              placeholder="Write about what happened, what made it memorable, and why it mattered to everyone involved..."
              className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink leading-relaxed focus:outline-none focus:ring-2 focus:ring-lapis"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Memorable Quote (optional)
              </label>
              <input
                type="text"
                value={pullQuote}
                onChange={(e) => setPullQuote(e.target.value)}
                placeholder="A line worth keeping from that day"
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink focus:outline-none focus:ring-2 focus:ring-lapis"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Key Turning Point (optional)
              </label>
              <input
                type="text"
                value={turningPoint}
                onChange={(e) => setTurningPoint(e.target.value)}
                placeholder="What shifted after this event?"
                className="w-full px-3 py-2 text-sm bg-paper border border-hairline rounded-sm text-ink focus:outline-none focus:ring-2 focus:ring-lapis"
              />
            </div>
          </div>

          {/* Photo & Video Plate Upload */}
          <div className="pt-2 border-t border-hairline space-y-3">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                Plates for this Event · Photos &amp; Videos (optional)
              </span>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-azure hover:underline cursor-pointer shrink-0">
                <ImagePlus className="w-4 h-4" />
                <span>{isUploadingMedia ? 'Uploading...' : 'Upload Photo or Video'}</span>
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm,video/quicktime,video/*"
                  multiple
                  disabled={isUploadingMedia}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {uploadedPlates.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {uploadedPlates.map((item, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-[4/3] rounded-sm overflow-hidden border border-hairline bg-black"
                  >
                    {item.mediaType === 'video' ? (
                      <>
                        <video
                          src={item.src}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-backdrop/85 text-on-accent font-mono text-[10px] uppercase tracking-wider">
                          <Film className="w-3 h-3 text-azure" />
                          <span>Video</span>
                        </span>
                      </>
                    ) : (
                      <img
                        src={item.src}
                        alt={item.caption}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setUploadedPlates((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label="Remove uploaded plate"
                      className="absolute top-1.5 right-1.5 p-1 bg-backdrop/85 text-on-accent rounded-full cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                Upload photos (up to 5 MB) or videos (MP4, WebM, MOV up to 25 MB) as archival plates, or publish this memory as text first.
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-hairline flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploadingMedia}
              className="px-5 py-2 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover disabled:opacity-60 rounded-md cursor-pointer"
            >
              {isSubmitting
                ? visibility === 'private'
                  ? 'Saving...'
                  : 'Publishing...'
                : visibility === 'private'
                ? 'Save Private Memory'
                : 'Publish to Timeline'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
