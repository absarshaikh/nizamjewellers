import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  RING_ASSEMBLY_FILM,
  RING_ASSEMBLY_STAGE_THRESHOLDS,
  RING_ASSEMBLY_STEPS,
} from '../../data/ring-assembly.data';
import { catalogAssetUrl } from '../../utils/catalog-asset-url';

@Component({
  selector: 'app-ring-assembly',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './ring-assembly.component.html',
  styleUrls: ['./ring-assembly.component.scss'],
})
export class RingAssemblyComponent implements AfterViewInit, OnDestroy {
  @ViewChild('scrollTrack') scrollTrack?: ElementRef<HTMLElement>;
  @ViewChild('filmCanvas') filmCanvas?: ElementRef<HTMLCanvasElement>;

  readonly steps = RING_ASSEMBLY_STEPS;
  activeStep = 0;
  /** Smoothed 0–1 progress for the progress bar. */
  displayProgress = 0;
  isComplete = false;
  staticLayout = false;
  showReplay = false;
  isPlaying = false;

  private readonly film = RING_ASSEMBLY_FILM;
  private sheets: (HTMLImageElement & { loaded?: boolean })[] = [];
  private ctx: CanvasRenderingContext2D | null = null;
  private started = false;
  private inView = false;
  private rafId = 0;
  private resizeObserver?: ResizeObserver;
  private scrollObserver?: IntersectionObserver;
  private startObserver?: IntersectionObserver;

  private targetProgress = 0;
  private visualProgress = 0;
  private lastFrame = -1;
  private prefersReducedMotion = false;

  private readonly host = inject(ElementRef<HTMLElement>);

  ngAfterViewInit(): void {
    this.prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const canvas = this.filmCanvas?.nativeElement;
    if (!canvas) return;

    this.ctx = canvas.getContext('2d');
    if (!this.ctx) {
      canvas.remove();
      this.staticLayout = true;
      return;
    }

    canvas.width = this.film.frameSizePx;
    canvas.height = this.film.frameSizePx;

    if (this.prefersReducedMotion) {
      this.enableStaticLayout();
      this.ensureSheets();
      this.loadSheet(this.film.sheetCount - 1);
      const lastSheet = this.film.sheetCount - 1;
      const img = this.sheets[lastSheet];
      if (img?.complete) {
        this.visualProgress = 1;
        this.paintFrame();
      } else if (img) {
        img.addEventListener('load', () => {
          this.visualProgress = 1;
          this.paintFrame();
        });
      }
      return;
    }

    this.scrollObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        this.inView = entry?.isIntersecting ?? false;
        if (this.inView) {
          this.startLoop();
        } else if (!this.isPlaying) {
          cancelAnimationFrame(this.rafId);
          this.rafId = 0;
        }
      },
      { rootMargin: '25% 0px' },
    );
    this.scrollObserver.observe(this.host.nativeElement);

    this.startObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.ensureSheets();
        }
      },
      { rootMargin: '150% 0px' },
    );
    this.startObserver.observe(this.host.nativeElement);

    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll, { passive: true });

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onScroll());
      const stage = this.host.nativeElement.querySelector('.ring-assembly__stage');
      if (stage) this.resizeObserver.observe(stage);
    }

    this.onScroll();
    this.startLoop();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.rafId);
    this.scrollObserver?.disconnect();
    this.startObserver?.disconnect();
    this.resizeObserver?.disconnect();
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
  }

  replay(): void {
    if (this.isPlaying) return;
    this.ensureSheets();
    this.isPlaying = true;
    this.showReplay = false;
    this.isComplete = false;
    this.visualProgress = 0;
    this.targetProgress = 0;
    this.lastFrame = -1;

    const start = performance.now();
    const durationMs = 11_000;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // Ease in-out for a film-like feel
      const eased =
        t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      this.targetProgress = eased;
      this.visualProgress = eased;
      this.syncStepFromProgress(eased);
      this.paintFrame();
      if (t < 1) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.isPlaying = false;
        this.isComplete = true;
        this.showReplay = true;
        this.activeStep = this.steps.length - 1;
        this.displayProgress = 1;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private enableStaticLayout(): void {
    this.staticLayout = true;
    this.showReplay = true;
    this.activeStep = this.steps.length - 1;
    this.isComplete = true;
    this.displayProgress = 1;
  }

  private onScroll = (): void => {
    if (this.staticLayout || this.isPlaying) return;
    const track = this.scrollTrack?.nativeElement;
    if (!track) return;

    const rect = track.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
    this.targetProgress = raw;
  };

  private startLoop(): void {
    if (this.rafId) return;

    const loop = () => {
      if (!this.inView && !this.isPlaying) {
        this.rafId = 0;
        return;
      }

      if (!this.isPlaying) {
        const delta = this.targetProgress - this.visualProgress;
        // Smooth follow: higher = snappier, lower = silkier
        this.visualProgress += delta * 0.11;
        if (Math.abs(delta) < 0.0004) {
          this.visualProgress = this.targetProgress;
        }
      }

      this.displayProgress = this.visualProgress;
      this.syncStepFromProgress(this.visualProgress);
      this.paintFrame();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  };

  private syncStepFromProgress(p: number): void {
    let step = 0;
    for (let i = 0; i < RING_ASSEMBLY_STAGE_THRESHOLDS.length; i++) {
      if (p >= RING_ASSEMBLY_STAGE_THRESHOLDS[i]) {
        step = i;
      }
    }
    this.activeStep = step;
    this.isComplete = p >= 0.98;
  }

  private ensureSheets(): void {
    if (this.started) return;
    this.started = true;
    for (let k = 0; k < this.film.sheetCount; k++) {
      this.loadSheet(k);
    }
  }

  private loadSheet(index: number): void {
    if (this.sheets[index]) return;
    const img = new Image() as HTMLImageElement & { loaded?: boolean };
    img.decoding = 'async';
    img.onload = () => {
      img.loaded = true;
      this.lastFrame = -1;
      this.paintFrame();
    };
    img.src = catalogAssetUrl(this.film.sheetPath(index));
    this.sheets[index] = img;
  }

  private frameReady(frameIndex: number): boolean {
    const sheet = this.sheets[Math.floor(frameIndex / this.film.framesPerSheet)];
    return Boolean(sheet?.loaded);
  }

  private paintFrame(): void {
    const ctx = this.ctx;
    const canvas = this.filmCanvas?.nativeElement;
    if (!ctx || !canvas) return;

    const p = this.visualProgress;
    const frameIndex = Math.round(p * (this.film.frameCount - 1));
    if (frameIndex === this.lastFrame) return;

    if (!this.frameReady(frameIndex)) {
      if (this.staticLayout) {
        const last = this.film.frameCount - 1;
        if (this.frameReady(last)) {
          this.drawFrame(last);
        }
      }
      return;
    }

    this.drawFrame(frameIndex);
  }

  private drawFrame(frameIndex: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const sheetIndex = Math.floor(frameIndex / this.film.framesPerSheet);
    const sheet = this.sheets[sheetIndex];
    if (!sheet?.loaded) return;

    const cell = frameIndex % this.film.framesPerSheet;
    const sx = (cell % this.film.sheetCols) * this.film.frameSizePx;
    const sy =
      Math.floor(cell / this.film.sheetCols) * this.film.frameSizePx;

    ctx.clearRect(0, 0, this.film.frameSizePx, this.film.frameSizePx);
    ctx.drawImage(
      sheet,
      sx,
      sy,
      this.film.frameSizePx,
      this.film.frameSizePx,
      0,
      0,
      this.film.frameSizePx,
      this.film.frameSizePx,
    );
    this.lastFrame = frameIndex;
  }

  stepActive(index: number): boolean {
    return (
      this.staticLayout || this.isComplete || index === this.activeStep
    );
  }

  stepDimmed(index: number): boolean {
    return (
      !this.staticLayout &&
      !this.isComplete &&
      !this.isPlaying &&
      index !== this.activeStep
    );
  }
}