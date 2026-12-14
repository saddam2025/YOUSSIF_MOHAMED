import {
  Inject,
  Injectable,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SmoothScrollService } from './smooth-scroll.service';

/**
 * Global open / close state for the ⌘K command palette.
 *
 * Owning the keybinding here (rather than inside the component) keeps the
 * shortcut alive even when the palette element isn't mounted yet on first
 * paint, and prevents duplicate listeners if the palette is ever rendered
 * more than once.
 */
@Injectable({ providedIn: 'root' })
export class CommandPaletteService implements OnDestroy {
  readonly isOpen = signal(false);

  private readonly isBrowser: boolean;
  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor(
    private zone: NgZone,
    private smoothScroll: SmoothScrollService,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  initShortcut(): void {
    if (!this.isBrowser || this.keydownHandler) return;

    this.zone.runOutsideAngular(() => {
      this.keydownHandler = (e: KeyboardEvent) => {
        const isShortcut =
          (e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey);

        if (isShortcut) {
          e.preventDefault();
          this.zone.run(() => this.toggle());
        }
      };

      window.addEventListener('keydown', this.keydownHandler);
    });
  }

  open(): void {
    if (this.isOpen()) return;
    this.isOpen.set(true);
    this.lockBodyScroll(true);
    this.smoothScroll.stop();
  }

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.lockBodyScroll(false);
    this.smoothScroll.start();
  }

  toggle(): void {
    this.isOpen() ? this.close() : this.open();
  }

  private lockBodyScroll(lock: boolean): void {
    if (!this.isBrowser) return;
    document.body.style.overflow = lock ? 'hidden' : '';
  }

  ngOnDestroy(): void {
    if (this.keydownHandler && this.isBrowser) {
      window.removeEventListener('keydown', this.keydownHandler);
      this.keydownHandler = null;
    }
    this.lockBodyScroll(false);
  }
}
