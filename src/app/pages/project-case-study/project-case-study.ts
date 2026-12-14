import {
  AfterViewInit,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  ActivatedRoute,
  Router,
  RouterLink,
} from '@angular/router';
import { Subscription } from 'rxjs';
import { Navbar } from '../../components/navbar/navbar';
import { FooterMinimal } from '../../components/footer-minimal/footer-minimal';
import { PROJECTS, Project } from '../../components/projects/projects.data';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-project-case-study',
  standalone: true,
  imports: [CommonModule, RouterLink, Navbar, FooterMinimal],
  templateUrl: './project-case-study.html',
  styleUrl: './project-case-study.css',
})
export class ProjectCaseStudy implements OnInit, AfterViewInit, OnDestroy {
  project = signal<Project | null>(null);
  nextProject = signal<Project | null>(null);

  private routeSub: Subscription | null = null;
  private isBrowser: boolean;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private seo: SeoService,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      const found = PROJECTS.find((p) => p.slug === slug && !!p.caseStudy);

      if (!found) {
        this.router.navigate(['/'], { replaceUrl: true });
        return;
      }

      this.project.set(found);
      this.nextProject.set(this.pickNext(found));
      this.updateMeta(found);
    });
  }

  async ngAfterViewInit(): Promise<void> {
    if (!this.isBrowser) return;

    const AOS = (await import('aos')).default;
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
    });
    setTimeout(() => AOS.refresh(), 100);
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  private pickNext(current: Project): Project | null {
    const eligible = PROJECTS.filter((p) => !!p.caseStudy);
    const idx = eligible.findIndex((p) => p.slug === current.slug);
    if (idx === -1) return null;
    return eligible[(idx + 1) % eligible.length];
  }

  private updateMeta(p: Project): void {
    const title = `${p.title} — Case Study | Youssef Mohamed Abdelazim`;
    const description = p.caseStudy?.tagline ?? p.description;
    const path = `/projects/${p.slug}`;
    const image = p.images?.[0];

    this.seo.set({
      title,
      description,
      path,
      image,
      type: 'article',
      jsonLd: this.seo.buildArticleLd({
        title,
        description,
        path,
        image,
        datePublished: p.year ? `${p.year}-01-01` : undefined,
      }),
    });
  }

  getStampedIndex(p: Project | null): string {
    if (!p) return '00';
    const idx = PROJECTS.findIndex((x) => x.slug === p.slug);
    return idx < 9 ? '0' + (idx + 1) : String(idx + 1);
  }
}
