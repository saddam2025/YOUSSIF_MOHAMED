import { PROJECTS } from '../projects/projects.data';

export type CommandGroup = 'Navigate' | 'Case Studies' | 'Actions' | 'Social' | 'Contact' | 'Portfolio';

export type CommandKind =
  | 'section' // smooth-scroll to a section on the home page (route home first if needed)
  | 'route' // angular router navigation
  | 'external' // window.open(url, _blank)
  | 'copy' // clipboard.writeText(value)
  | 'download'; // fetch + blob + download

export interface Command {
  id: string;
  label: string;
  group: CommandGroup;
  kind: CommandKind;
  /** Section id, route segments, url, or value to copy / download. */
  target: string;
  /** Optional second line shown below the label. */
  hint?: string;
  /** Optional keywords to expand fuzzy-match coverage. */
  keywords?: string[];
  /** Optional inline-svg path (24x24 viewbox) for the leading icon. */
  iconPath?: string;
  /** Optional brand color tint applied to the icon. */
  iconColor?: string;
  /** Filename for download kind. */
  downloadAs?: string;
}

const ICONS = {
  home: 'M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z',
  user: 'M20 21a8 8 0 1 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  stack: 'm12 2 9 5-9 5-9-5zM3 12l9 5 9-5M3 17l9 5 9-5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  mail: 'm4 7 8 5 8-5M4 7v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7M4 7l8-5 8 5',
  book: 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z',
  copy: 'M9 2h9a2 2 0 0 1 2 2v13M6 6h9a2 2 0 0 1 2 2v13H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',
  download: 'M12 3v12m0 0 5-5m-5 5-5-5M3 17v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3',
  activity:
    'M22 12h-4l-3 9L9 3l-3 9H2',
  linkedin:
    'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  github:
    'M9 22V18m0 0c-4.5 2-5-2-7-2.5 0 0 .5 0 1 .5 1 1 2.5 1 3 0M9 18c0-1 .1-1.7-.4-2.4 3.1-.4 6.4-1.6 6.4-7 0-1.4-.5-2.6-1.3-3.5.1-.4.5-1.7-.1-3.5 0 0-1-.3-3.5 1.3a12 12 0 0 0-6.2 0C2 1.3 1 1.6 1 1.6c-.6 1.8-.2 3.1-.1 3.5C0 6 -.5 7.2-.5 8.6c0 5.4 3.3 6.6 6.4 7-.4.4-.7 1-.8 1.8',
};

/**
 * Build the full command list. Returns commands sourced from the projects data
 * (so case studies stay in sync) plus a hand-curated set of sections + actions.
 */
export function buildCommands(opts: {
  email: string;
  resumeUrl: string;
  resumeFilename: string;
}): Command[] {
  const caseStudyCommands: Command[] = PROJECTS.filter((p) => !!p.caseStudy).map(
    (p) => ({
      id: `case-${p.slug}`,
      label: p.title,
      group: 'Case Studies',
      kind: 'route',
      target: `/projects/${p.slug}`,
      hint: p.caseStudy?.tagline,
      keywords: ['case study', 'project', p.role ?? '', ...p.tech],
      iconPath: ICONS.book,
      iconColor: p.color,
    }),
  );

  return [
    // Navigate — home sections
    {
      id: 'nav-home',
      label: 'Home',
      group: 'Navigate',
      kind: 'section',
      target: 'home',
      hint: 'Jump to the top',
      keywords: ['top', 'hero', 'landing'],
      iconPath: ICONS.home,
    },
    {
      id: 'nav-about',
      label: 'About',
      group: 'Navigate',
      kind: 'section',
      target: 'about',
      hint: 'My story and experience',
      keywords: ['bio', 'story', 'experience'],
      iconPath: ICONS.user,
    },
    {
      id: 'nav-skills',
      label: 'Skills',
      group: 'Navigate',
      kind: 'section',
      target: 'skills',
      hint: 'Tech stack & tools',
      keywords: ['stack', 'tech', 'tools'],
      iconPath: ICONS.stack,
    },
    {
      id: 'nav-now',
      label: 'Currently Building',
      group: 'Navigate',
      kind: 'section',
      target: 'now',
      hint: 'Live GitHub activity',
      keywords: ['live', 'github', 'commits', 'recent', 'activity'],
      iconPath: ICONS.activity,
    },
    {
      id: 'nav-projects',
      label: 'Projects',
      group: 'Navigate',
      kind: 'section',
      target: 'projects',
      hint: 'Featured work',
      keywords: ['work', 'portfolio'],
      iconPath: ICONS.grid,
    },
    {
      id: 'nav-contact',
      label: 'Contact',
      group: 'Navigate',
      kind: 'section',
      target: 'contact',
      hint: 'Send a message',
      keywords: ['message', 'email', 'reach out', 'hire'],
      iconPath: ICONS.mail,
    },

    // Case studies (dynamic from projects.data.ts)
    ...caseStudyCommands,

    // Actions
    {
      id: 'action-copy-email',
      label: 'Copy email address',
      group: 'Actions',
      kind: 'copy',
      target: opts.email,
      hint: opts.email,
      keywords: ['mail', 'address', 'contact', 'clipboard'],
      iconPath: ICONS.copy,
    },
    {
      id: 'action-download-resume',
      label: 'Download resume',
      group: 'Actions',
      kind: 'download',
      target: opts.resumeUrl,
      downloadAs: opts.resumeFilename,
      hint: 'PDF, latest version',
      keywords: ['cv', 'pdf', 'curriculum'],
      iconPath: ICONS.download,
    },

    // Social
    {
      id: 'contact-email',
      label: 'Email Youssef',
      group: 'Contact',
      kind: 'external',
      target: `mailto:${opts.email}`,
      hint: opts.email,
      keywords: ['profile', 'network', 'work', 'email'],
      iconPath: ICONS.linkedin,
    },
    {
      id: 'view-projects',
      label: 'View data projects',
      group: 'Portfolio',
      kind: 'external',
      target: '/#projects',
      hint: 'Python · SQL · Power BI',
      keywords: ['projects', 'analysis', 'portfolio', 'source'],
      iconPath: ICONS.book,
    },
  ];
}

/**
 * Subsequence-based fuzzy match. Returns a score in [0, ∞), or -1 if the query
 * is not a subsequence of the haystack. Lower scores rank earlier in results.
 *
 * The score rewards consecutive char hits (typing "vz" should rank "Vizora"
 * above "Visualize" even though both contain v + z).
 */
function fuzzyScore(query: string, target: string): number {
  if (!query) return 0;
  const q = query.toLowerCase();
  const t = target.toLowerCase();

  let qi = 0;
  let lastHit = -2;
  let score = 0;

  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) {
      const gap = i - lastHit;
      score += gap === 1 ? 0 : gap;
      lastHit = i;
      qi++;
    }
  }

  if (qi < q.length) return -1;

  if (t.startsWith(q)) score -= 100;
  else if (t.includes(q)) score -= 50;

  return score;
}

export function filterCommands(commands: Command[], query: string): Command[] {
  const trimmed = query.trim();
  if (!trimmed) return commands;

  const scored = commands
    .map((cmd) => {
      const haystacks = [cmd.label, cmd.hint ?? '', ...(cmd.keywords ?? [])];
      let best = Infinity;
      for (const h of haystacks) {
        const s = fuzzyScore(trimmed, h);
        if (s !== -1 && s < best) best = s;
      }
      return { cmd, score: best };
    })
    .filter((x) => x.score !== Infinity)
    .sort((a, b) => a.score - b.score);

  return scored.map((x) => x.cmd);
}
