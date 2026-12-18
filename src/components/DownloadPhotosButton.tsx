import { useState } from 'react';
import { Camera, Check, Download, Loader2 } from 'lucide-react';
import JSZip from 'jszip';
import { INITIAL_EVENTS } from '../data/events';
import { INITIAL_STUDENTS, INITIAL_TEACHERS } from '../data/members';

export function DownloadPhotosButton({ className = '' }: { className?: string }) {
  const [status, setStatus] = useState<'idle' | 'fetching' | 'zipping' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);

  const handleDownload = async () => {
    if (status === 'fetching' || status === 'zipping') return;

    try {
      setStatus('fetching');
      setProgress(0);

      // Collect all image URLs from INITIAL_EVENTS and INITIAL_STUDENTS / INITIAL_TEACHERS
      const imageExtRegex = /\.(jpe?g|png|webp|gif|svg)$/i;
      const urlSet = new Set<string>();

      INITIAL_EVENTS.forEach((event) => {
        event.photos?.forEach((photo) => {
          if (
            photo.src &&
            photo.src.includes('/assets/aistudio/') &&
            imageExtRegex.test(photo.src) &&
            photo.mediaType !== 'video'
          ) {
            urlSet.add(photo.src);
          }
        });
      });

      const allMembers = [...INITIAL_STUDENTS, ...INITIAL_TEACHERS];
      allMembers.forEach((member) => {
        const m = member as unknown as Record<string, unknown>;
        ['avatarUrl', 'photo', 'image', 'src', 'avatar'].forEach((key) => {
          const val = m[key];
          if (
            typeof val === 'string' &&
            val.includes('/assets/aistudio/') &&
            imageExtRegex.test(val)
          ) {
            urlSet.add(val);
          }
        });
      });

      const urls = Array.from(urlSet);
      setTotal(urls.length);

      if (urls.length === 0) {
        throw new Error('No image URLs found to download.');
      }

      const zip = new JSZip();
      let completedCount = 0;

      // Fetch in concurrent batches of 6 for fast, stable downloading
      const batchSize = 6;
      for (let i = 0; i < urls.length; i += batchSize) {
        const batch = urls.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (url) => {
            try {
              const response = await fetch(url);
              if (!response.ok) {
                throw new Error(`HTTP error ${response.status} fetching ${url}`);
              }
              const blob = await response.blob();
              // Extract exact filename (e.g. IMG_4061_7226048d.jpeg)
              const filename = url.split('/').pop() || `photo_${completedCount}.jpeg`;
              zip.file(filename, blob);
            } catch (fetchErr) {
              console.warn(`Failed to fetch photo from ${url}:`, fetchErr);
            } finally {
              completedCount++;
              setProgress(completedCount);
            }
          })
        );
      }

      setStatus('zipping');

      // Use STORE (no compression) because JPEG/PNG are already compressed;
      // this generates the 300MB+ zip in a couple seconds without freezing memory.
      const zipBlob = await zip.generateAsync({
        type: 'blob',
        compression: 'STORE',
      });

      const downloadUrl = URL.createObjectURL(zipBlob);
      const anchor = document.createElement('a');
      anchor.href = downloadUrl;
      anchor.download = 'photos.zip';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(downloadUrl);

      setStatus('done');
      setTimeout(() => {
        setStatus('idle');
        setProgress(0);
      }, 5000);
    } catch (err) {
      console.error('Error generating photos.zip:', err);
      setStatus('error');
      setTimeout(() => {
        setStatus('idle');
        setProgress(0);
      }, 5000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={status === 'fetching' || status === 'zipping'}
      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure ${
        status === 'done'
          ? 'bg-emerald-600 text-white border-emerald-600'
          : status === 'error'
          ? 'bg-red-600 text-white border-red-600'
          : status === 'fetching' || status === 'zipping'
          ? 'bg-azure/10 text-azure border-azure/40 cursor-wait'
          : 'bg-azure text-white border-azure hover:bg-azure-hover'
      } ${className}`}
      title="Fetch and bundle all event and member photos from /assets/aistudio/ into photos.zip"
    >
      {status === 'fetching' ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>
            Photos {progress}/{total}
          </span>
        </>
      ) : status === 'zipping' ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Zipping...</span>
        </>
      ) : status === 'done' ? (
        <>
          <Check className="w-3.5 h-3.5" />
          <span>Downloaded photos.zip</span>
        </>
      ) : status === 'error' ? (
        <>
          <span>Download Failed (Retry)</span>
        </>
      ) : (
        <>
          <Camera className="w-3.5 h-3.5" />
          <span>Download photos.zip</span>
        </>
      )}
    </button>
  );
}
