import crypto from 'crypto';
import fs from 'fs';
import fsp from 'fs/promises';
import http from 'http';
import path from 'path';
import express from 'express';
import type { Request, Response } from 'express';

interface StoredPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  figureNumber: string;
  aspect?: '16:9' | '4:3';
  mediaType?: 'image' | 'video';
}

interface StoredMemory {
  id: string;
  chapterNumber: string;
  title: string;
  subtitle: string;
  dateISO: string;
  displayDate: string;
  year: 2025 | 2026;
  monthIndex: number;
  location: string;
  theme: 'Beginnings' | 'Group Projects' | 'House-Related Events' | 'The Eventual End';
  readTime: string;
  excerpt: string;
  narrative: string[];
  pullQuote: string;
  pullQuoteAttribution?: string;
  people: string[];
  turningPoint: string;
  photos: StoredPhoto[];
  initialAppreciations: number;
  isUserCreated: true;
  visibility?: 'public' | 'private';
  authorId: string;
  authorName: string;
  authorEmail: string;
  createdAtISO: string;
}

const DEFAULT_EDITORS = ['glazingfootball@gmail.com', '3x3discord@gmail.com'];
const ALLOWED_THEMES = new Set([
  'Beginnings',
  'Group Projects',
  'House-Related Events',
  'The Eventual End',
]);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const MEMORIES_FILE = path.resolve(DATA_DIR, 'shared-memories.json');
const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const SAFE_DATA_VIDEO_RE = /^data:video\/(mp4|webm|quicktime|x-m4v|ogg);base64,[A-Za-z0-9+/=]+$/;
const SAFE_UPLOAD_PATH_RE = /^\/uploads\/[a-zA-Z0-9._-]+$/;

const ALLOWED_UPLOAD_MIME_TYPES: Record<
  string,
  { ext: string; mediaType: 'image' | 'video'; maxBytes: number }
> = {
  'image/png': { ext: '.png', mediaType: 'image', maxBytes: 5_000_000 },
  'image/jpeg': { ext: '.jpg', mediaType: 'image', maxBytes: 5_000_000 },
  'image/jpg': { ext: '.jpg', mediaType: 'image', maxBytes: 5_000_000 },
  'image/webp': { ext: '.webp', mediaType: 'image', maxBytes: 5_000_000 },
  'image/gif': { ext: '.gif', mediaType: 'image', maxBytes: 5_000_000 },
  'video/mp4': { ext: '.mp4', mediaType: 'video', maxBytes: 25_000_000 },
  'video/webm': { ext: '.webm', mediaType: 'video', maxBytes: 25_000_000 },
  'video/quicktime': { ext: '.mov', mediaType: 'video', maxBytes: 25_000_000 },
  'video/x-m4v': { ext: '.m4v', mediaType: 'video', maxBytes: 25_000_000 },
  'video/ogg': { ext: '.ogv', mediaType: 'video', maxBytes: 25_000_000 },
};

function normalizeEmail(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function getRequesterIdentity(req: Request): { contributorId: string; email: string } {
  const rawId = req.header('x-contributor-id') ?? '';
  const contributorId = /^[a-zA-Z0-9_-]{4,80}$/.test(rawId.trim()) ? rawId.trim() : '';
  const email = normalizeEmail(req.header('x-contributor-email'));
  return { contributorId, email };
}

function isOwnedByRequester(
  memory: StoredMemory,
  requester: { contributorId: string; email: string }
): boolean {
  if (requester.contributorId && memory.authorId === requester.contributorId) {
    return true;
  }
  if (requester.email && memory.authorEmail && memory.authorEmail === requester.email) {
    return true;
  }
  return false;
}

function toPublicMemory(
  memory: StoredMemory,
  requester: { contributorId: string; email: string }
) {
  const { authorEmail: _omittedEmail, ...publicFields } = memory;
  return {
    ...publicFields,
    isMine: isOwnedByRequester(memory, requester),
  };
}

async function ensureDataDir(): Promise<void> {
  await fsp.mkdir(DATA_DIR, { recursive: true });
}

async function readMemories(): Promise<StoredMemory[]> {
  try {
    await ensureDataDir();
    const raw = await fsp.readFile(MEMORIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredMemory[]) : [];
  } catch (err: unknown) {
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code?: string }).code === 'ENOENT'
    ) {
      return [];
    }
    return [];
  }
}

async function writeMemories(memories: StoredMemory[]): Promise<void> {
  await ensureDataDir();
  const tempFile = path.resolve(DATA_DIR, `shared-memories.${crypto.randomUUID()}.tmp`);
  await fsp.writeFile(tempFile, JSON.stringify(memories, null, 2), 'utf8');
  await fsp.rename(tempFile, MEMORIES_FILE);
}

function resolvePort(): number {
  const portFlagIndex = process.argv.indexOf('--port');
  if (portFlagIndex !== -1 && process.argv[portFlagIndex + 1]) {
    const cliPort = Number(process.argv[portFlagIndex + 1]);
    if (Number.isFinite(cliPort) && cliPort > 0) return cliPort;
  }
  return Number(process.env.PORT) || 3000;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const port = resolvePort();
  const isProduction = process.env.NODE_ENV === 'production';

  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      maxAge: '7d',
      etag: true,
      lastModified: true,
      acceptRanges: true,
    })
  );

  app.post(
    '/api/uploads',
    express.raw({ type: ['image/*', 'video/*'], limit: '25mb' }),
    async (req: Request, res: Response) => {
      try {
        const rawContentType = (req.header('content-type') ?? '').split(';')[0].trim().toLowerCase();
        const meta = ALLOWED_UPLOAD_MIME_TYPES[rawContentType];
        if (!meta) {
          res.status(400).json({
            error: 'Unsupported file type. Please upload an image (PNG, JPG, WebP, GIF) or video (MP4, WebM, MOV).',
          });
          return;
        }
        if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
          res.status(400).json({ error: 'Uploaded file is empty.' });
          return;
        }
        if (req.body.length > meta.maxBytes) {
          res.status(413).json({
            error:
              meta.mediaType === 'video'
                ? 'Video file exceeds 25 MB limit.'
                : 'Image file exceeds 5 MB limit.',
          });
          return;
        }

        await fsp.mkdir(UPLOADS_DIR, { recursive: true });
        const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${meta.ext}`;
        const destPath = path.resolve(UPLOADS_DIR, filename);
        await fsp.writeFile(destPath, req.body);

        res.status(201).json({
          url: `/uploads/${filename}`,
          mediaType: meta.mediaType,
        });
      } catch {
        res.status(500).json({ error: 'Unable to store uploaded media file.' });
      }
    }
  );

  app.use(express.json({ limit: '10mb' }));

  app.get('/api/memories', async (req: Request, res: Response) => {
    try {
      const requester = getRequesterIdentity(req);
      const memories = await readMemories();
      const visible = memories.filter(
        (m) => m.visibility !== 'private' || isOwnedByRequester(m, requester)
      );
      const sorted = [...visible].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        memories: sorted.map((m) => toPublicMemory(m, requester)),
      });
    } catch {
      res.status(500).json({ error: 'Unable to load shared memories.' });
    }
  });

  app.post('/api/memories', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const requester = getRequesterIdentity(req);

      const title = cleanText(body.title, 160);
      if (!title) {
        res.status(400).json({ error: 'Event title is required.' });
        return;
      }

      const dateISO = cleanText(body.dateISO, 16);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) {
        res.status(400).json({ error: 'A valid date in YYYY-MM-DD format is required.' });
        return;
      }

      const parsedDate = new Date(`${dateISO}T12:00:00`);
      const year = parsedDate.getFullYear();
      if (Number.isNaN(parsedDate.getTime()) || (year !== 2025 && year !== 2026)) {
        res.status(400).json({ error: 'Date must be between January 2025 and December 2026.' });
        return;
      }

      const theme = cleanText(body.theme, 40);
      if (!ALLOWED_THEMES.has(theme)) {
        res.status(400).json({ error: 'Invalid chapter theme.' });
        return;
      }

      const rawNarrative = Array.isArray(body.narrative) ? body.narrative : [];
      const narrative = rawNarrative
        .map((p) => cleanText(p, 3000))
        .filter(Boolean)
        .slice(0, 20);
      if (narrative.length === 0) {
        res.status(400).json({ error: 'Please provide at least one story paragraph.' });
        return;
      }

      const rawAuthorId = cleanText(body.authorId, 80) || requester.contributorId;
      const authorId = /^[a-zA-Z0-9_-]{4,80}$/.test(rawAuthorId)
        ? rawAuthorId
        : `contrib-${crypto.randomUUID()}`;
      const authorName = cleanText(body.authorName, 80) || 'Class Member';
      const authorEmail = normalizeEmail(body.authorEmail || requester.email).slice(0, 120);

      const rawPeople = Array.isArray(body.people) ? body.people : [];
      const people = rawPeople
        .map((p) => cleanText(p, 80))
        .filter(Boolean)
        .slice(0, 40);

      const rawPhotos = Array.isArray(body.photos) ? body.photos.slice(0, 6) : [];
      const existing = await readMemories();
      const nextChapterNumber = cleanText(
        body.chapterNumber,
        8
      ) || String(existing.length + 10).padStart(2, '0');

      const photos: StoredPhoto[] = [];
      for (let idx = 0; idx < rawPhotos.length; idx += 1) {
        const item = rawPhotos[idx] as Record<string, unknown>;
        const src = typeof item?.src === 'string' ? item.src.trim() : '';
        const isSafeUpload = SAFE_UPLOAD_PATH_RE.test(src);
        const isSafeDataImg = SAFE_DATA_IMAGE_RE.test(src) && src.length <= 2_500_000;
        const isSafeDataVid = SAFE_DATA_VIDEO_RE.test(src) && src.length <= 8_000_000;
        if (!isSafeUpload && !isSafeDataImg && !isSafeDataVid) {
          res.status(400).json({ error: 'One or more uploaded plates are invalid or too large.' });
          return;
        }
        const inferredMediaType: 'image' | 'video' =
          item?.mediaType === 'video' ||
          isSafeDataVid ||
          /\.(mp4|mov|webm|m4v|ogv)$/i.test(src)
            ? 'video'
            : 'image';

        photos.push({
          id: `user-photo-${Date.now()}-${idx}`,
          src,
          alt:
            cleanText(item.alt, 180) ||
            `${title} ${inferredMediaType === 'video' ? 'video plate' : 'photograph'} ${idx + 1}`,
          caption:
            cleanText(item.caption, 200) ||
            `Fig. ${nextChapterNumber}.${idx + 1} — Shared memory ${
              inferredMediaType === 'video' ? 'video plate' : 'photograph'
            }`,
          figureNumber: `FIG. ${nextChapterNumber}.${idx + 1}`,
          aspect: idx === 0 ? '16:9' : '4:3',
          mediaType: inferredMediaType,
        });
      }

      const monthIndex = (year - 2025) * 12 + parsedDate.getMonth();
      const displayDate = parsedDate.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
      const wordCount = narrative.join(' ').split(/\s+/).length;
      const readMinutes = Math.max(2, Math.ceil(wordCount / 160));

      const visibility: 'public' | 'private' =
        body.visibility === 'private' ? 'private' : 'public';

      const memory: StoredMemory = {
        id: `evt-user-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`,
        chapterNumber: nextChapterNumber,
        title,
        subtitle:
          cleanText(body.subtitle, 240) ||
          (visibility === 'private'
            ? 'A personal memory saved in your private chronicle'
            : 'A shared chapter added to the 2025–2026 chronicle'),
        dateISO,
        displayDate,
        year: year as 2025 | 2026,
        monthIndex,
        location: cleanText(body.location, 120) || 'Shared Gathering',
        theme: theme as StoredMemory['theme'],
        readTime: `${readMinutes} min read`,
        excerpt: narrative[0],
        narrative,
        pullQuote:
          cleanText(body.pullQuote, 400) ||
          'Every shared milestone adds another thread to what we carried together.',
        pullQuoteAttribution: authorName,
        people,
        turningPoint:
          cleanText(body.turningPoint, 400) ||
          'Recorded as a lasting moment in our two-year chronicle.',
        photos,
        initialAppreciations: 1,
        isUserCreated: true,
        visibility,
        authorId,
        authorName,
        authorEmail,
        createdAtISO: new Date().toISOString(),
      };

      const updated = [...existing, memory];
      await writeMemories(updated);

      res.status(201).json({
        memory: toPublicMemory(memory, { contributorId: authorId, email: authorEmail }),
      });
    } catch {
      res.status(500).json({ error: 'Unable to save memory right now.' });
    }
  });

  app.delete('/api/memories/:id', async (req: Request, res: Response) => {
    try {
      const id = cleanText(req.params.id, 100);
      if (!/^evt-user-[a-zA-Z0-9_-]+$/.test(id)) {
        res.status(400).json({ error: 'Invalid memory identifier.' });
        return;
      }

      const requester = getRequesterIdentity(req);
      const memories = await readMemories();
      const target = memories.find((m) => m.id === id);

      if (!target) {
        res.status(404).json({ error: 'Memory not found.' });
        return;
      }

      const isEditor = requester.email && DEFAULT_EDITORS.includes(requester.email);
      if (!isOwnedByRequester(target, requester) && !isEditor) {
        res.status(403).json({ error: 'You can only remove memories that you added.' });
        return;
      }

      const remaining = memories.filter((m) => m.id !== id);
      await writeMemories(remaining);
      res.json({ deletedId: id });
    } catch {
      res.status(500).json({ error: 'Unable to delete memory right now.' });
    }
  });

  if (!isProduction) {
    const publicMediaDir = path.resolve(process.cwd(), 'public', 'assets', 'aistudio');
    if (fs.existsSync(publicMediaDir)) {
      app.use(
        '/assets/aistudio',
        express.static(publicMediaDir, {
          maxAge: '7d',
          etag: true,
          lastModified: true,
          acceptRanges: true,
          setHeaders: (res) => {
            res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
          },
        })
      );
      app.use('/assets/aistudio', (_req: Request, res: Response) => {
        res.status(404).end();
      });
    }

    const srcAssetsDir = path.resolve(process.cwd(), 'src', 'assets');
    if (fs.existsSync(srcAssetsDir)) {
      app.use(
        '/src/assets',
        express.static(srcAssetsDir, {
          maxAge: '1h',
          etag: true,
          lastModified: true,
        })
      );
    }

    const disableHmr = process.env.DISABLE_HMR === 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: { server: httpServer },
        host: true,
        port,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: !disableHmr,
        watch: disableHmr ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    httpServer.once('close', () => {
      void vite.close();
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(
        '/assets/aistudio',
        express.static(path.resolve(distDir, 'assets', 'aistudio'), {
          maxAge: '7d',
          etag: true,
          lastModified: true,
          acceptRanges: true,
          setHeaders: (res) => {
            res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
          },
        })
      );
      app.use('/assets/aistudio', (_req: Request, res: Response) => {
        res.status(404).end();
      });
      app.use(
        '/assets',
        express.static(path.resolve(distDir, 'assets'), {
          maxAge: '30d',
          immutable: true,
          etag: true,
        })
      );
      app.use(
        '/src/assets',
        express.static(path.resolve(distDir, 'src', 'assets'), {
          maxAge: '7d',
          etag: true,
          lastModified: true,
        })
      );
      app.use(
        express.static(distDir, {
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('.html')) {
              res.setHeader('Cache-Control', 'no-cache');
            }
          },
        })
      );
      app.get('*', (_req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(path.resolve(distDir, 'index.html'));
      });
    }
  }

  // Align Node keep-alive timeouts above nginx's default 65s to prevent intermittent dropped proxy connections.
  httpServer.keepAliveTimeout = 65000;
  httpServer.headersTimeout = 66000;

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Chronicle 25-26 server running on http://0.0.0.0:${port}`);
  });
}

startServer();
