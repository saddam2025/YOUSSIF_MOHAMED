import type { Request, Response } from 'express';

/* ─────────────────────────────────────────────────────────────────────────
   GitHub activity API — server-side proxy

   Why this exists:
   The browser can't hold a GitHub token without exposing it. So we proxy:
   browser  →  /api/github-activity (this handler, server-side)  →  GitHub
   The token stays in process.env, never in the bundle.

   Auth lifts the rate cap from 60 → 5000 requests/hour.

   Env var (set in Vercel project settings, .env.local for dev):
     GITHUB_TOKEN=<personal-access-token>  (scope: public_repo, read-only)
   If GITHUB_TOKEN isn't set, we still fall back to unauthenticated calls —
   this keeps dev usable without forcing token setup.
   ───────────────────────────────────────────────────────────────────────── */

const GH_USER = 'vishwa-limbani07';
const GH_EVENTS = `https://api.github.com/users/${GH_USER}/events/public`;
const PER_PAGE = 30;
const COMMITS_TO_SHOW = 5;

/** In-memory cache survives across warm Vercel invocations (typically minutes).
 * Means a burst of visitors share a single upstream call. */
const CACHE_TTL_MS = 5 * 60 * 1000;

interface Commit {
  repo: string;
  repoFull: string;
  message: string;
  createdAt: string;
  sha: string;
  shortSha: string;
  url: string;
}

interface ApiPayload {
  commits: Commit[];
  fetchedAt: string;
  stale?: boolean;
}

let serverCache: { data: ApiPayload; fetchedAt: number } | null = null;

export async function handleGithubActivity(
  _req: Request,
  res: Response,
): Promise<void> {
  // 1. Serve fresh from cache when possible.
  if (serverCache && Date.now() - serverCache.fetchedAt < CACHE_TTL_MS) {
    setCacheHeaders(res);
    res.status(200).json(serverCache.data);
    return;
  }

  // 2. Try a fresh fetch.
  try {
    const commits = await fetchAndParse();
    const payload: ApiPayload = {
      commits,
      fetchedAt: new Date().toISOString(),
    };
    serverCache = { data: payload, fetchedAt: Date.now() };
    setCacheHeaders(res);
    res.status(200).json(payload);
  } catch (err) {
    // 3. Upstream failed (rate limit, network, etc.). Serve last known good
    //    response with a `stale: true` flag instead of erroring out.
    if (serverCache) {
      res.status(200).json({ ...serverCache.data, stale: true });
      return;
    }
    res.status(502).json({
      commits: [],
      fetchedAt: new Date().toISOString(),
      error: 'github_unreachable',
    });
  }
}

/** CDN + browser cache hint. Vercel honors these. */
function setCacheHeaders(res: Response): void {
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=300, stale-while-revalidate=86400',
  );
}

async function fetchAndParse(): Promise<Commit[]> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'vishwa-limbani-portfolio',
  };
  const token = process.env['GITHUB_TOKEN'];
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const eventsRes = await fetch(`${GH_EVENTS}?per_page=${PER_PAGE}`, {
    headers,
  });
  if (!eventsRes.ok) {
    throw new Error(`GitHub events ${eventsRes.status}`);
  }

  const events = (await eventsRes.json()) as Array<{
    type: string;
    repo: { name: string };
    created_at: string;
    payload?: {
      head?: string;
      commits?: Array<{ sha: string; message: string }>;
    };
  }>;

  interface Candidate {
    repoFull: string;
    sha: string;
    createdAt: string;
    inlineMessage?: string;
  }
  const candidates: Candidate[] = [];
  const seen = new Set<string>();

  for (const ev of events) {
    if (ev.type !== 'PushEvent') continue;

    const inline = ev.payload?.commits;
    if (inline && inline.length > 0) {
      const latest = inline[inline.length - 1];
      if (latest?.sha && !seen.has(latest.sha)) {
        seen.add(latest.sha);
        candidates.push({
          repoFull: ev.repo.name,
          sha: latest.sha,
          createdAt: ev.created_at,
          inlineMessage: latest.message,
        });
      }
    } else if (ev.payload?.head) {
      const sha = ev.payload.head;
      if (!seen.has(sha)) {
        seen.add(sha);
        candidates.push({
          repoFull: ev.repo.name,
          sha,
          createdAt: ev.created_at,
        });
      }
    }
    if (candidates.length >= COMMITS_TO_SHOW + 2) break;
  }

  const enriched = await Promise.all(
    candidates.map((c) => enrichCommit(c, headers)),
  );

  return enriched
    .filter((c): c is Commit => c !== null)
    .slice(0, COMMITS_TO_SHOW);
}

async function enrichCommit(
  c: {
    repoFull: string;
    sha: string;
    createdAt: string;
    inlineMessage?: string;
  },
  headers: Record<string, string>,
): Promise<Commit | null> {
  let raw = c.inlineMessage;

  if (!raw) {
    try {
      const r = await fetch(
        `https://api.github.com/repos/${c.repoFull}/commits/${c.sha}`,
        { headers },
      );
      if (!r.ok) return null;
      const data = (await r.json()) as { commit?: { message?: string } };
      raw = data.commit?.message;
    } catch {
      return null;
    }
  }

  const message = cleanMessage(raw ?? '');
  if (!message) return null;

  const [, repo] = c.repoFull.split('/');
  return {
    repo,
    repoFull: c.repoFull,
    message,
    createdAt: c.createdAt,
    sha: c.sha,
    shortSha: c.sha.slice(0, 7),
    url: `https://github.com/${c.repoFull}/commit/${c.sha}`,
  };
}

function cleanMessage(raw: string): string {
  const first = raw.split('\n')[0].trim();
  if (!first) return '';
  if (/^merge /i.test(first)) return '';
  if (/^v?\d+\.\d+\.\d+$/.test(first)) return '';
  return first.length > 80 ? first.slice(0, 77).trimEnd() + '…' : first;
}
