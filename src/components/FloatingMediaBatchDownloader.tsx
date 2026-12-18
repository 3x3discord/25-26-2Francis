import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FolderArchive,
  Loader2,
  X,
} from 'lucide-react';
import { CHAPTER_FOLDERS } from '../data/chapterFolders';
import { INITIAL_EVENTS, MONTHS_2025_2026 } from '../data/events';
import { INITIAL_STUDENTS, INITIAL_TEACHERS } from '../data/members';

const BATCH_SIZE = 25;
const ASSET_PREFIX = '/assets/aistudio/';

function extractAiStudioPath(raw: string): string | null {
  const trimmed = raw.trim();
  const idx = trimmed.indexOf(ASSET_PREFIX);
  if (idx === -1) return null;

  const assetPath = trimmed.slice(idx).split(/[?#]/)[0];
  if (assetPath.length <= ASSET_PREFIX.length) return null;
  return assetPath;
}

function collectMediaUrlsFromData(): string[] {
  const urlSet = new Set<string>();
  const visited = new WeakSet<object>();

  const walk = (value: unknown): void => {
    if (typeof value === 'string') {
      const normalized = extractAiStudioPath(value);
      if (normalized) {
        urlSet.add(normalized);
      }
      return;
    }

    if (!value || typeof value !== 'object') return;
    if (value instanceof RegExp) return;
    if (visited.has(value)) return;
    visited.add(value);

    if (Array.isArray(value)) {
      for (const item of value) {
        walk(item);
      }
      return;
    }

    for (const val of Object.values(value as Record<string, unknown>)) {
      walk(val);
    }
  };

  walk([
    INITIAL_EVENTS,
    INITIAL_STUDENTS,
    INITIAL_TEACHERS,
    CHAPTER_FOLDERS,
    MONTHS_2025_2026,
  ]);

  return Array.from(urlSet);
}

interface MediaBatch {
  batchNumber: number;
  start: number;
  end: number;
  label: string;
  zipFilename: string;
  urls: string[];
}

export function FloatingMediaBatchDownloader() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeBatch, setActiveBatch] = useState<number | null>(null);
  const [batchPhase, setBatchPhase] = useState<'fetching' | 'zipping' | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [completedBatches, setCompletedBatches] = useState<number[]>([]);
  const [batchError, setBatchError] = useState<string>('');

  const mediaUrls = useMemo(() => collectMediaUrlsFromData(), []);

  const batches: MediaBatch[] = useMemo(() => {
    const result: MediaBatch[] = [];
    for (let i = 0; i < mediaUrls.length; i += BATCH_SIZE) {
      const slice = mediaUrls.slice(i, i + BATCH_SIZE);
      const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
      const start = i + 1;
      const end = i + slice.length;
      result.push({
        batchNumber,
        start,
        end,
        label: `Download Batch ${batchNumber} (${start}-${end})`,
        zipFilename: `media-batch-${batchNumber}.zip`,
        urls: slice,
      });
    }
    return result;
  }, [mediaUrls]);

  const handleDownloadBatch = async (batch: MediaBatch) => {
    if (activeBatch !== null) return;

    setActiveBatch(batch.batchNumber);
    setBatchPhase('fetching');
    setBatchError('');
    setProgress({ done: 0, total: batch.urls.length });

    try {
      const zip = new JSZip();
      let completedCount = 0;
      let addedCount = 0;
      const failedFiles: string[] = [];

      const concurrency = 5;
      for (let i = 0; i < batch.urls.length; i += concurrency) {
        const chunk = batch.urls.slice(i, i + concurrency);
        await Promise.all(
          chunk.map(async (url) => {
            const rawFilename = url.split('/').pop()?.split(/[?#]/)[0] || '';
            let filename = rawFilename || `media_${completedCount + 1}`;
            try {
              filename = decodeURIComponent(filename);
            } catch {
              // Keep raw filename if malformed URI sequence
            }

            try {
              const response = await fetch(url);
              if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
              }
              const contentType = response.headers.get('content-type') || '';
              if (contentType.includes('text/html')) {
                throw new Error('Asset unavailable');
              }
              const blob = await response.blob();
              zip.file(filename, blob);
              addedCount += 1;
            } catch {
              failedFiles.push(filename);
            } finally {
              completedCount += 1;
              setProgress({ done: completedCount, total: batch.urls.length });
            }
          })
        );
      }

      if (addedCount === 0) {
        throw new Error(
          `None of the ${batch.urls.length} files in Batch ${batch.batchNumber} could be fetched.`
        );
      }

      setBatchPhase('zipping');

      const zipBlob = await zip.generateAsync({
        type: 'blob',
        compression: 'STORE',
      });

      const downloadUrl = URL.createObjectURL(zipBlob);
      const anchor = document.createElement('a');
      anchor.href = downloadUrl;
      anchor.download = batch.zipFilename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(downloadUrl);

      setCompletedBatches((prev) =>
        prev.includes(batch.batchNumber) ? prev : [...prev, batch.batchNumber]
      );

      if (failedFiles.length > 0) {
        setBatchError(
          `Downloaded ${addedCount}/${batch.urls.length} files (${failedFiles.length} unavailable on server).`
        );
      }
    } catch (err) {
      setBatchError(
        err instanceof Error
          ? err.message
          : `Failed to download ${batch.zipFilename}.`
      );
    } finally {
      setActiveBatch(null);
      setBatchPhase(null);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Download archive media in batches"
          className="w-80 sm:w-96 max-h-[70vh] flex flex-col bg-paper border border-hairline rounded-md shadow-2xl overflow-hidden"
        >
          <div className="px-4 py-3 bg-limestone/80 border-b border-hairline flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-serif text-sm font-semibold text-ink truncate">
                Archive Media Batches
              </p>
              <p className="font-mono text-[11px] text-ink-muted tabular-nums">
                {mediaUrls.length} unique /assets/aistudio/ files · 25/batch
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close batch media downloader"
              className="p-1.5 text-ink-muted hover:text-ink bg-paper border border-hairline rounded-sm transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3 overflow-y-auto space-y-2">
            {batches.map((batch) => {
              const isRunning = activeBatch === batch.batchNumber;
              const isDisabled = activeBatch !== null;
              const isDone = completedBatches.includes(batch.batchNumber);

              return (
                <button
                  key={batch.batchNumber}
                  type="button"
                  onClick={() => void handleDownloadBatch(batch)}
                  disabled={isDisabled}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left text-xs font-medium rounded-sm border transition-colors ${
                    isRunning
                      ? 'bg-azure/10 border-azure text-azure cursor-wait'
                      : isDone
                      ? 'bg-emerald-50/70 border-emerald-600/40 text-emerald-900 hover:bg-emerald-50 cursor-pointer'
                      : 'bg-limestone/40 border-hairline text-ink hover:bg-limestone cursor-pointer'
                  } disabled:opacity-60`}
                >
                  <span className="truncate font-semibold">{batch.label}</span>
                  <span className="inline-flex items-center gap-1.5 shrink-0 font-mono text-[11px] tabular-nums">
                    {isRunning ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>
                          {batchPhase === 'zipping'
                            ? 'Zipping...'
                            : `${progress.done}/${progress.total}`}
                        </span>
                      </>
                    ) : isDone ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{batch.zipFilename}</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5 text-azure" />
                        <span className="text-ink-muted">{batch.zipFilename}</span>
                      </>
                    )}
                  </span>
                </button>
              );
            })}

            {batchError && (
              <p className="px-3 py-2 text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-sm">
                {batchError}
              </p>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-on-accent bg-lapis hover:bg-lapis-hover border border-lapis rounded-md shadow-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-lapis"
      >
        <FolderArchive className="w-4 h-4 shrink-0" />
        <span>Media Batches ({mediaUrls.length})</span>
        {isOpen ? (
          <ChevronDown className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <ChevronUp className="w-3.5 h-3.5 shrink-0" />
        )}
      </button>
    </div>
  );
}
