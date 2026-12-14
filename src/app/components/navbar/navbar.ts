import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, HostListener, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { SmoothScrollService } from '../../core/smooth-scroll.service';
import { CommandPaletteService } from '../../core/command-palette.service';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  activeSection: string = 'home';
  private _isMenuOpen = false;

  sections = ['home', 'about', 'skills', 'projects', 'contact'];

  isScrolled = false;
  lastScrollY = 0;
  isMac = false;
  private isBrowser: boolean;

  constructor(
    private smoothScroll: SmoothScrollService,
    private router: Router,
    public palette: CommandPaletteService,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.isMac = /Mac|iPhone|iPad/i.test(navigator.platform);
    }
  }

  openPalette(): void {
    this.palette.open();
    this.isMenuOpen = false;
  }

  get isMenuOpen(): boolean {
    return this._isMenuOpen;
  }

  set isMenuOpen(value: boolean) {
    this._isMenuOpen = value;
    if (this.isBrowser) {
      document.body.style.overflow = value ? 'hidden' : '';
    }
  }

  scrollTo(section: string) {
    const onHome = this.router.url === '/' || this.router.url.startsWith('/?');

    if (onHome) {
      this.smoothScroll.scrollTo(section);
    } else {
      // Navigate home, then scroll once the home view is in the DOM.
      this.router.navigate(['/']).then(() => {
        if (!this.isBrowser) return;
        // Two RAFs: first lets Angular flush the view, second lets layout settle.
        requestAnimationFrame(() =>
          requestAnimationFrame(() => this.smoothScroll.scrollTo(section)),
        );
      });
    }
    this.isMenuOpen = false;
  }

  @HostListener('window:scroll', [])
  onScroll() {
    if (!this.isBrowser) return;

    const currentScrollY = window.scrollY;
    this.isScrolled = currentScrollY > 60;
    this.lastScrollY = currentScrollY;

    this.sections.forEach((section) => {
      const el = document.getElementById(section);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 100 && rect.bottom >= 100) {
          this.activeSection = section;
        }
      }
    });
  }
}
