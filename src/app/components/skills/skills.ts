import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  ElementRef
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

interface Skill {
  name: string;
  category: string;
  level: number;
}

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './skills.html',
  styleUrls: ['./skills.css']
})
export class Skills implements OnInit, AfterViewInit, OnDestroy {

  private isBrowser: boolean;
  private dkObserver?: IntersectionObserver;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private host: ElementRef<HTMLElement>
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  skills: Skill[] = [
    { name: 'Power BI', category: 'BI & Visualization', level: 80 },
    { name: 'Excel', category: 'BI & Visualization', level: 80 },
    { name: 'Power Query', category: 'BI & Visualization', level: 80 },
    { name: 'Python', category: 'Programming', level: 80 },
    { name: 'SQL', category: 'Programming & Databases', level: 80 },
    { name: 'SQL Server', category: 'Programming & Databases', level: 70 },
    { name: 'C++', category: 'Programming', level: 65 },
    { name: 'Java', category: 'Programming', level: 60 },
    { name: 'Google Colab', category: 'Tools', level: 80 },
    { name: 'Git', category: 'Tools', level: 65 },
    { name: 'GitHub', category: 'Tools', level: 70 },
    { name: 'Machine Learning', category: 'AI & Machine Learning', level: 55 },
    { name: 'CNN', category: 'AI & Machine Learning', level: 45 },
  ];

  /** Skills grouped by category, in first-seen order. */
  get skillCategories(): { name: string; skills: Skill[] }[] {
    const map = new Map<string, Skill[]>();
    for (const s of this.skills) {
      if (!map.has(s.category)) map.set(s.category, []);
      map.get(s.category)!.push(s);
    }
    return Array.from(map.entries()).map(([name, skills]) => ({ name, skills }));
  }

  // ── Devicon SVGs (used as mask-image so we can recolour via background) ──
  private readonly iconBase = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/';
  private readonly iconMap: Record<string, string> = {
    'Angular':      'angularjs/angularjs-plain.svg',
    'TypeScript':   'typescript/typescript-plain.svg',
    'JavaScript':   'javascript/javascript-plain.svg',
    'Node.js':      'nodejs/nodejs-plain.svg',
    'HTML':         'html5/html5-plain.svg',
    'CSS':          'css3/css3-plain.svg',
    'Tailwind CSS': 'tailwindcss/tailwindcss-original.svg',
    'React':        'react/react-original.svg',
    'C#':           'csharp/csharp-plain.svg',
    '.NET':         'dotnetcore/dotnetcore-plain.svg',
    'Express.js':   'express/express-original.svg',
    'MongoDB':      'mongodb/mongodb-plain.svg',
    'SQL':          'mysql/mysql-original.svg',
  };

  skillIcon(name: string): string {
    return this.iconMap[name] ? this.iconBase + this.iconMap[name] : '';
  }

  iconMaskUrl(name: string): string {
    const url = this.skillIcon(name);
    return url ? `url("${url}")` : '';
  }

  /** Letter badge shown when no Devicon exists. */
  iconFallback(name: string): string {
    const map: Record<string, string> = { 'Power BI': 'BI', 'Power Query': 'PQ', 'SQL Server': 'SQL', 'Google Colab': 'GC', 'Machine Learning': 'ML', 'GitHub': 'GH' };
    return map[name] ?? name.slice(0, 2).toUpperCase();
  }

  /** Per-skill brand colour shown on hover. */
  brandColor(name: string): string {
    const map: Record<string, string> = {
    'Power BI': '#F2C811',
    'Excel': '#217346',
    'Power Query': '#5C2D91',
    'Python': '#3776AB',
    'SQL Server': '#CC2927',
    'C++': '#00599C',
    'Java': '#ED8B00',
    'Google Colab': '#F9AB00',
    'Git': '#F05032',
    'GitHub': '#E5E5E5',
    'Machine Learning': '#0D9488',
    'CNN': '#8B5CF6',
      'TypeScript':   '#3178C6',
      'JavaScript':   '#F7DF1E',
      'Node.js':      '#5FA04E',
      'HTML':         '#E34F26',
      'CSS':          '#1572B6',
      'Tailwind CSS': '#06B6D4',
      'React':        '#61DAFB',
      'C#':           '#9B4F96',
      '.NET':         '#512BD4',
      'Express.js':   '#E5E5E5',
      'MongoDB':      '#47A248',
      'SQL':          '#00758F',
      'RxJS':         '#E91E63',
      'NgRx':         '#BA2BD2',
    };
    return map[name] ?? '#FFFFFF';
  }

  async ngOnInit(): Promise<void> {
    if (this.isBrowser) {
      const AOS = (await import('aos')).default;
      AOS.init({ duration: 800, once: true, easing: 'ease-in-out' });
    }
  }

  async ngAfterViewInit(): Promise<void> {
    if (this.isBrowser) {
      const AOS = (await import('aos')).default;
      setTimeout(() => AOS.refresh(), 100);
      this.observeDarkGrid();
    }
  }

  /**
   * One-time entrance trigger for the dark grid.
   * Adds `.dk-animated` to the wrap exactly once when it first enters the
   * viewport, then disconnects. The class is added via raw classList (not
   * Angular binding) so change detection can never strip it, and we never
   * call .remove() — so the items can never disappear once they've appeared.
   */
  private observeDarkGrid(): void {
    const wrap = this.host.nativeElement.querySelector('.dk-wrap');
    if (!wrap) return;

    if (typeof IntersectionObserver === 'undefined') {
      wrap.classList.add('dk-animated');
      return;
    }

    this.dkObserver = new IntersectionObserver((entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('dk-animated');
          obs.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0 });

    this.dkObserver.observe(wrap);
  }

  ngOnDestroy(): void {
    this.dkObserver?.disconnect();
  }
}
