import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  signal,
  ViewChild,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { CommandPaletteService } from '../../core/command-palette.service';
import { SmoothScrollService } from '../../core/smooth-scroll.service';
import {
  buildCommands,
  Command,
  CommandGroup,
  filterCommands,
} from './commands.data';

const EMAIL = 'programming20062024@gmail.com';
const RESUME_URL = 'assets/resume/resume.pdf';
const RESUME_FILENAME = 'Youssef-Mohamed-Abdelazim-CV.pdf';

interface CommandGroupView {
  group: CommandGroup;
  items: Command[];
}

@Component({
  selector: 'app-command-palette',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './command-palette.html',
  styleUrl: './command-palette.css',
})
export class CommandPalette implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;

  readonly query = signal('');
  readonly selectedIndex = signal(0);
  readonly toast = signal<string | null>(null);

  readonly isMac = signal(false);

  private readonly isBrowser: boolean;
  private readonly allCommands: Command[];
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  readonly filtered = computed<Command[]>(() =>
    filterCommands(this.allCommands, this.query()),
  );

  readonly grouped = computed<CommandGroupView[]>(() => {
    const order: CommandGroup[] = [
      'Navigate',
      'Case Studies',
      'Actions',
      'Social',
    ];
    const map = new Map<CommandGroup, Command[]>();
    for (const cmd of this.filtered()) {
      const list = map.get(cmd.group) ?? [];
      list.push(cmd);
      map.set(cmd.group, list);
    }
    return order
      .filter((g) => map.has(g))
      .map((group) => ({ group, items: map.get(group)! }));
  });

  constructor(
    public palette: CommandPaletteService,
    private smoothScroll: SmoothScrollService,
    private router: Router,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);

    this.allCommands = buildCommands({
      email: EMAIL,
      resumeUrl: RESUME_URL,
      resumeFilename: RESUME_FILENAME,
    });

    effect(() => {
      this.query();
      this.selectedIndex.set(0);
    });

    effect(() => {
      if (this.palette.isOpen() && this.isBrowser) {
        queueMicrotask(() => {
          this.searchInput?.nativeElement.focus();
          this.searchInput?.nativeElement.select();
        });
      } else {
        this.query.set('');
        this.selectedIndex.set(0);
      }
    });
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.isMac.set(/Mac|iPhone|iPad/i.test(navigator.platform));
    }
  }

  ngAfterViewInit(): void {
    // No-op — focus is wired through the open-state effect.
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  onBackdropClick(e: MouseEvent): void {
    if (e.target === e.currentTarget) {
      this.palette.close();
    }
  }

  onKeydown(e: KeyboardEvent): void {
    const flat = this.filtered();
    const max = flat.length - 1;

    if (e.key === 'Escape') {
      e.preventDefault();
      this.palette.close();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.selectedIndex.set(Math.min(this.selectedIndex() + 1, max));
      this.scrollSelectedIntoView();
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.selectedIndex.set(Math.max(this.selectedIndex() - 1, 0));
      this.scrollSelectedIntoView();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = flat[this.selectedIndex()];
      if (cmd) this.run(cmd);
      return;
    }
  }

  flatIndexOf(group: CommandGroup, indexInGroup: number): number {
    const flat = this.filtered();
    const groups = this.grouped();
    let offset = 0;
    for (const g of groups) {
      if (g.group === group) {
        return offset + indexInGroup;
      }
      offset += g.items.length;
    }
    return -1;
  }

  isSelected(group: CommandGroup, indexInGroup: number): boolean {
    return this.flatIndexOf(group, indexInGroup) === this.selectedIndex();
  }

  hoverSelect(group: CommandGroup, indexInGroup: number): void {
    const idx = this.flatIndexOf(group, indexInGroup);
    if (idx >= 0) this.selectedIndex.set(idx);
  }

  run(cmd: Command): void {
    switch (cmd.kind) {
      case 'section':
        this.runSection(cmd.target);
        break;
      case 'route':
        this.router.navigate([cmd.target]);
        break;
      case 'external':
        if (this.isBrowser) window.open(cmd.target, '_blank', 'noopener');
        break;
      case 'copy':
        this.copyToClipboard(cmd.target);
        break;
      case 'download':
        this.downloadFile(cmd.target, cmd.downloadAs ?? 'download');
        break;
    }

    if (cmd.kind !== 'copy' && cmd.kind !== 'download') {
      this.palette.close();
    }
  }

  private runSection(sectionId: string): void {
    const onHome =
      this.router.url === '/' || this.router.url.startsWith('/?');
    if (onHome) {
      this.smoothScroll.scrollTo(sectionId);
      this.palette.close();
    } else {
      this.router.navigate(['/']).then(() => {
        if (!this.isBrowser) return;
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            this.smoothScroll.scrollTo(sectionId);
            this.palette.close();
          }),
        );
      });
    }
  }

  private copyToClipboard(value: string): void {
    if (!this.isBrowser) return;
    navigator.clipboard
      .writeText(value)
      .then(() => this.showToast('Copied to clipboard'))
      .catch(() => this.showToast('Could not copy'));
  }

  private async downloadFile(url: string, filename: string): Promise<void> {
    if (!this.isBrowser) return;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      this.showToast('Resume downloaded');
    } catch {
      this.showToast('Download failed');
    }
  }

  private showToast(text: string): void {
    this.toast.set(text);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 1800);
  }

  private scrollSelectedIntoView(): void {
    if (!this.isBrowser) return;
    queueMicrotask(() => {
      const el = document.querySelector<HTMLElement>(
        '.cmdp-row[data-selected="true"]',
      );
      el?.scrollIntoView({ block: 'nearest' });
    });
  }
}
