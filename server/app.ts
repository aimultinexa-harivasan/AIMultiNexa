import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import {
  CORE_MODULES,
  LEARNING_PATHS,
  getPathBySlug,
} from '../shared/curriculum.ts';
import { ReposQuerySchema } from '../shared/schema.ts';
import { HttpError, sendApiError } from './errors.ts';
import {
  fetchGitHubRepos,
  filterGitHubRepos,
  normalizeGitHubUsername,
} from './github.ts';
import { log } from './logger.ts';

const RAW_GITHUB_USERNAME = process.env.GITHUB_USERNAME?.trim() || 'harivasan1';
const GITHUB_USERNAME = (() => {
  try {
    return normalizeGitHubUsername(RAW_GITHUB_USERNAME);
  } catch {
    return RAW_GITHUB_USERNAME;
  }
})();
const GITHUB_TOKEN = process.env.GITHUB_TOKEN?.trim() || undefined;
const GITHUB_CACHE_TTL_MS = Number(process.env.GITHUB_CACHE_TTL_MS ?? 600000);

function buildAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);
  for (const rawUrl of [process.env.APP_URL, process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '']) {
    if (!rawUrl) continue;
    try {
      origins.add(new URL(rawUrl).origin);
    } catch {
      log('warn', 'Invalid origin URL ignored in CORS allowlist');
    }
  }
  if (process.env.CORS_ORIGINS) {
    for (const raw of process.env.CORS_ORIGINS.split(',')) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      try {
        origins.add(new URL(trimmed).origin);
      } catch {
        log('warn', 'Invalid CORS_ORIGINS entry ignored');
      }
    }
  }
  return origins;
}

const allowedOrigins = buildAllowedOrigins();

export function createApiApp(options?: { enableCsp?: boolean }) {
  const enableCsp = options?.enableCsp ?? process.env.NODE_ENV === 'production';
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      // Allow iframe preview rendering inside AI Studio
      frameguard: false,
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: enableCsp
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'", "'unsafe-inline'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
              imgSrc: ["'self'", 'data:', 'https:'],
              connectSrc: ["'self'", 'https:'],
              frameSrc: [
                "'self'",
                'https://www.youtube-nocookie.com',
                'https://www.youtube.com',
              ],
              objectSrc: ["'none'"],
              baseUri: ["'self'"],
              formAction: ["'self'"],
            },
          }
        : false,
    }),
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.has(origin) || origin.endsWith('.vercel.app')) {
          callback(null, true);
          return;
        }
        callback(new HttpError(403, 'CORS_FORBIDDEN', 'Origin not allowed.'));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '100kb' }));

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    handler(_req, res) {
      sendApiError(res, 429, 'RATE_LIMITED', 'Too many requests. Please try again shortly.');
    },
  });

  app.use('/api', apiLimiter);

  app.use('/api', (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      log('info', 'API request', {
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Date.now() - start,
      });
    });
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'aimultinexa-api',
      phase: 1,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/paths', (req, res) => {
    const moduleSlug = typeof req.query.module === 'string' ? req.query.module.trim() : '';
    const level = typeof req.query.level === 'string' ? req.query.level.trim() : '';

    let paths = LEARNING_PATHS;
    if (moduleSlug && moduleSlug !== 'all') {
      paths = paths.filter((p) => p.moduleSlug === moduleSlug);
    }
    if (level && level !== 'All') {
      paths = paths.filter((p) => p.level === level);
    }

    res.json({
      modules: CORE_MODULES,
      paths,
    });
  });

  app.get('/api/paths/:slug', (req, res) => {
    const pathItem = getPathBySlug(req.params.slug);
    if (!pathItem) {
      sendApiError(res, 404, 'PATH_NOT_FOUND', 'Learning path not found.');
      return;
    }
    res.json({ path: pathItem });
  });

  app.get('/api/repos', async (req, res) => {
    const parsedQuery = ReposQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      sendApiError(
        res,
        400,
        'INVALID_QUERY',
        'Invalid repository filter parameters.',
        parsedQuery.error.flatten(),
      );
      return;
    }

    try {
      const result = await fetchGitHubRepos(GITHUB_USERNAME, {
        token: GITHUB_TOKEN,
        cacheTtlMs: GITHUB_CACHE_TTL_MS,
      });
      const filtered = filterGitHubRepos(result.repos, parsedQuery.data);
      res.json({
        username: result.username,
        repos: filtered,
        cached: result.cached,
        stale: result.stale,
        fetchedAt: result.fetchedAt,
      });
    } catch (err) {
      log('error', 'Failed to fetch GitHub repositories', {
        username: GITHUB_USERNAME,
        reason: err instanceof Error ? err.message : 'unknown error',
      });
      sendApiError(
        res,
        502,
        'GITHUB_UPSTREAM_ERROR',
        'Unable to reach GitHub right now. Please check back shortly.',
      );
    }
  });

  app.use('/api/*', (_req, res) => {
    sendApiError(res, 404, 'NOT_FOUND', 'API route not found.');
  });

  return app;
}

export function registerErrorHandler(app: express.Express) {
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      sendApiError(res, err.statusCode, err.code, err.message, err.details);
      return;
    }
    log('error', 'Unhandled server error', {
      reason: err instanceof Error ? err.message : 'unknown error',
    });
    sendApiError(res, 500, 'INTERNAL_ERROR', 'An unexpected server error occurred.');
  });
}
