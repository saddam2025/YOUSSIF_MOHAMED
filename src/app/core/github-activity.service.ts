import {
  Inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** Same-origin proxy in src/api/github-activity.ts. Runs as part of the SSR
 * Express handler — token + parsing live server-side, the client just reads
 * a ready-to-render payload. */
const ACTIVITY_API = '/api/github-activity';

/** Top N commits we render. Server already enforces this, kept here as a
 * defensive cap in case the response shape changes. */
const COMMITS_TO_SHOW = 5;

/** "Fresh" — within this window we don't even ask the proxy. */
const CACHE_TTL_MS = 30 * 60 * 1000;
/** "Stale but usable" — past TTL, we show this while refreshing in the
 * background and fall back to it if the refresh fails. */
const STALE_MAX_MS = 24 * 60 * 60 * 1000;
/** localStorage key. Versioned so future schema changes invalidate cleanly. */
const STORAGE_KEY = 'cb_github_activity_v2';

export interface RecentCommit {
  /** e.g. "pms-frontend" (just the repo, not "owner/repo") */
  repo: string;
  /** Full owner/repo path for linking */
  repoFull: string;
  /** First non-merge line of the commit message, trimmed to ~80 chars */
  message: string;
  /** ISO timestamp of the event */
  createdAt: string;
  /** "2 hours ago" — re-computed on every read against current clock */
  timeAgo: string;
  /** Full commit SHA */
  sha: string;
  /** First 7 chars of the SHA (the `git log --oneline` form) */
  shortSha: string;
  /** Direct URL to the commit on GitHub */
  url: string;
}

export type LoadState = 'idle' | 'loading' | 'ready' | 'error';

interface CacheEntry {
  commits: RecentCommit[];
  fetchedAt: number;
}

interface ApiResponse {
  commits: RecentCommit[];
  fetchedAt: string;
  stale?: boolean;
  error?: string;
}

/**
 * Reads recent commits from the same-origin proxy at /api/github-activity.
 *
 * Layered cache:
 *  1. In-memory (this tab, < 30 min)
 *  2. localStorage (across reloads, < 30 min fresh, < 24h stale-tolerant)
 *  3. Proxy fetch
 *  4. Soft-fail to stale data when proxy errors (rate limit, network)
 */
@Injectable({ providedIn: 'root' })
export class GithubActivityService {
  readonly commits = signal<RecentCommit[]>([]);
  readonly state = signal<LoadState>('idle');

  private cache: CacheEntry | null = null;
  private readonly isBrowser: boolean;
  private inflight: Promise<void> | null = null;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  load(): Promise<void> {
    if (!this.isBrowser) return Promise.resolve();
    if (this.inflight) return this.inflight;

    // 1. In-memory cache
    if (
      this.cache &&
      Date.now() - this.cache.fetchedAt < CACHE_TTL_MS &&
      this.cache.commits.length > 0
    ) {
      this.commits.set(this.withFreshTimeAgo(this.cache.commits));
      this.state.set('ready');
      return Promise.resolve();
    }

    // 2. Persisted cache (survives reload)
    const persisted = this.readPersisted();
    if (
      persisted &&
      Date.now() - persisted.fetchedAt < CACHE_TTL_MS &&
      persisted.commits.length > 0
    ) {
      this.cache = persisted;
      this.commits.set(this.withFreshTimeAgo(persisted.commits));
      this.state.set('ready');
      return Promise.resolve();
    }

    // 3. Stale-but-usable — show now, refresh in background
    const haveStale =
      !!persisted &&
      persisted.commits.length > 0 &&
      Date.now() - persisted.fetchedAt < STALE_MAX_MS;

    if (haveStale) {
      this.commits.set(this.withFreshTimeAgo(persisted!.commits));
      this.state.set('ready');
    } else {
      this.state.set('loading');
    }

    // 4. Fresh fetch from our proxy
    this.inflight = this.fetchFromProxy()
      .then((commits) => {
        this.cache = { commits, fetchedAt: Date.now() };
        this.writePersisted(commits);
        this.commits.set(commits);
        this.state.set(commits.length > 0 ? 'ready' : 'error');
      })
      .catch(() => {
        if (haveStale) {
          this.commits.set(this.withFreshTimeAgo(persisted!.commits));
          this.state.set('ready');
        } else {
          this.state.set('error');
        }
      })
      .finally(() => {
        this.inflight = null;
      });

    return this.inflight;
  }

  private async fetchFromProxy(): Promise<RecentCommit[]> {
    const res = await fetch(ACTIVITY_API);
    if (!res.ok) throw new Error(`Proxy ${res.status}`);
    const data = (await res.json()) as ApiResponse;
    if (!Array.isArray(data.commits)) {
      throw new Error('Bad response shape');
    }
    return data.commits.slice(0, COMMITS_TO_SHOW).map((c) => ({
      ...c,
      timeAgo: this.timeAgo(c.createdAt),
    }));
  }

  private withFreshTimeAgo(commits: RecentCommit[]): RecentCommit[] {
    return commits.map((c) => ({ ...c, timeAgo: this.timeAgo(c.createdAt) }));
  }

  private readPersisted(): CacheEntry | null {
    if (!this.isBrowser) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as CacheEntry;
      if (
        !parsed ||
        typeof parsed.fetchedAt !== 'number' ||
        !Array.isArray(parsed.commits)
      ) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  private writePersisted(commits: RecentCommit[]): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ commits, fetchedAt: Date.now() } as CacheEntry),
      );
    } catch {
      // Quota / private-mode failures — silently skip.
    }
  }

  /** "just now" / "5m" / "2h" / "3d" / "1w" / "2mo" */
  private timeAgo(iso: string): string {
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));

    if (diffSec < 60) return 'just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 86400 * 7) return `${Math.floor(diffSec / 86400)}d ago`;
    if (diffSec < 86400 * 30)
      return `${Math.floor(diffSec / (86400 * 7))}w ago`;
    return `${Math.floor(diffSec / (86400 * 30))}mo ago`;
  }
}
