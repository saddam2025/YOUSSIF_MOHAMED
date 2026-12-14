import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  NgZone,
  PLATFORM_ID,
  Inject,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { SmoothScrollService } from '../../core/smooth-scroll.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './about.html',
  styleUrls: ['./about.css'],
})
export class About implements AfterViewInit, OnDestroy {
  profileImage = 'assets/images/youssef-profile.png';
  timelineProgress = 0;
  orbTop = 0;
  activeExpIndex = 0;
  carouselIndex = 0;

  setActiveExp(i: number) {
    this.activeExpIndex = i;
  }
  nextCarousel() {
    this.carouselIndex = (this.carouselIndex + 1) % this.experiences.length;
  }
  prevCarousel() {
    this.carouselIndex =
      (this.carouselIndex - 1 + this.experiences.length) %
      this.experiences.length;
  }
  goCarousel(i: number) {
    this.carouselIndex = i;
  }

  private detachScroll: (() => void) | null = null;
  private readonly isBrowser: boolean;

  @ViewChild('timelineTrack') timelineTrack!: ElementRef;

  experiences = [
    {
      period: '2026 – PRESENT',
      company: 'Cairo University',
      role: 'BSc Computer Science · Information Systems',
      location: 'Cairo, Egypt',
      type: 'Expected graduation 2028',
      points: [
        { text: 'Studying Information Systems with a focus on <strong>databases, database management, and systems analysis and design</strong>.' },
        { text: 'Coursework includes <strong>file management, data structures, algorithms, and programming</strong>.' },
        { text: 'Building practical data analysis and business intelligence projects alongside university studies.' }
      ],
      skills: ['Information Systems', 'Databases', 'SQL', 'Systems Analysis', 'Data Structures']
    },
    {
      period: '2026',
      company: 'Independent Data Projects',
      role: 'Data Analysis & Business Intelligence',
      location: 'Egypt',
      type: 'Project-based',
      points: [
        { text: 'Cleaned, transformed, and modeled <strong>AdventureWorks sales data</strong> with Power Query, then built interactive Power BI dashboards.' },
        { text: 'Queried and aggregated <strong>Wide World sales data</strong> in SQL to surface business metrics and operational trends.' },
        { text: 'Used <strong>Python in Google Colab</strong> to clean and explore Google Play Store data, examining app categories, ratings, and market distribution.' }
      ],
      skills: ['Power BI', 'Power Query', 'SQL', 'Python', 'Google Colab', 'Excel']
    },
    {
      period: '2025 – 2026',
      company: 'Training & Certifications',
      role: 'Data Analysis · Business Intelligence · Artificial Intelligence',
      location: 'Online & Cairo, Egypt',
      type: 'Professional development',
      points: [
        { text: '<strong>Data Analysis</strong> and <strong>Data Analysis for Finance</strong> — Eraasoft (October and December 2026).' },
        { text: '<strong>Data Analysis for Marketing</strong> — iCareer; <strong>AI Camp for Data Analysis</strong> — EraaPro (September 2026).' },
        { text: '<strong>HCIA-AI</strong> — Huawei (July 2025); Labor Market Skills and Artificial Intelligence — Cairo University (December 2026).' }
      ],
      skills: ['Data Analysis', 'Finance', 'Marketing', 'Artificial Intelligence', 'Huawei HCIA-AI']
    }
  ];

  constructor(
    private ngZone: NgZone,
    private smoothScroll: SmoothScrollService,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;

    // Subscribe to the global smooth-scroll loop instead of spinning up our
    // own Lenis instance — multiple Lenis owners produce jitter and duplicate
    // RAF loops.
    this.ngZone.runOutsideAngular(() => {
      this.detachScroll = this.smoothScroll.onScroll(() =>
        this.updateTimeline(),
      );
      this.updateTimeline();
    });
  }

  ngOnDestroy() {
    this.detachScroll?.();
  }

  scrollTo(section: string, event?: Event) {
    if (event) event.preventDefault();
    this.smoothScroll.scrollTo(section);
  }

  private updateTimeline() {
    if (!this.timelineTrack) return;

    const track = this.timelineTrack.nativeElement as HTMLElement;
    const rect = track.getBoundingClientRect();
    const trackHeight = rect.height;
    const viewportCenter = window.innerHeight / 2;
    const progressPx = viewportCenter - rect.top;
    const progress = Math.min(
      100,
      Math.max(0, (progressPx / trackHeight) * 100),
    );

    this.ngZone.run(() => {
      this.timelineProgress = progress;
      this.orbTop = Math.min(trackHeight, Math.max(0, progressPx));
    });
  }
}
