import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  signal,
  ViewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { SmoothScrollService } from './core/smooth-scroll.service';
import { CommandPaletteService } from './core/command-palette.service';
import { CommandPalette } from './components/command-palette/command-palette';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommandPalette],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  protected readonly title = signal('vishwa-limbani-portfolio');

  @ViewChild('progressBar', { static: true })
  progressBar!: ElementRef<HTMLDivElement>;

  private readonly isBrowser: boolean;
  private detachScroll: (() => void) | null = null;
  private routerSub: Subscription | null = null;

  constructor(
    private smoothScroll: SmoothScrollService,
    private commandPalette: CommandPaletteService,
    private router: Router,
    private zone: NgZone,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.smoothScroll.init();
    this.commandPalette.initShortcut();

    if (this.isBrowser) {
      this.routerSub = this.router.events
        .pipe(filter((e) => e instanceof NavigationEnd))
        .subscribe((event) => {
          const nav = event as NavigationEnd;
          if (!nav.urlAfterRedirects.includes('#')) {
            this.smoothScroll.scrollToTop();
          }
        });
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    this.zone.runOutsideAngular(() => {
      const bar = this.progressBar?.nativeElement;

      const update = () => {
        if (!bar) return;
        const max =
          document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? window.scrollY / max : 0;
        bar.style.transform = `scaleX(${ratio})`;
      };

      this.detachScroll = this.smoothScroll.onScroll(update);
      update();
    });
  }

  ngOnDestroy(): void {
    this.detachScroll?.();
    this.routerSub?.unsubscribe();
  }
}
