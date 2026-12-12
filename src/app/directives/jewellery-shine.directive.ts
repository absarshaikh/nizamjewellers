import {
  AfterViewInit,
  Directive,
  ElementRef,
  HostListener,
  OnDestroy,
  inject,
} from '@angular/core';

/** Glare sweep on product imagery (listing cards + detail carousel host). */
@Directive({
  selector: '[appJewelleryShine]',
  standalone: true,
})
export class JewelleryShineDirective implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private observer?: IntersectionObserver;
  private prefersReducedMotion = false;
  private lastShineAt = 0;
  private destroyed = false;

  ngAfterViewInit(): void {
    const el = this.host.nativeElement;
    el.classList.add('jewellery-shine-stage');
    if (typeof window === 'undefined') return;

    this.prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const img = el.querySelector('img');
    const onVisible = () => {
      if (!this.destroyed) this.triggerShine();
    };

    if (img && !img.complete) {
      img.addEventListener('load', onVisible, { once: true });
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            onVisible();
            this.observer?.unobserve(el);
            break;
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.25 },
    );
    this.observer.observe(el);
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (this.prefersReducedMotion) return;
    if (Date.now() - this.lastShineAt < 2800) return;
    this.triggerShine();
  }

  @HostListener('animationend', ['$event'])
  onAnimationEnd(event: AnimationEvent): void {
    if (event.animationName === 'nj-jewellery-glare') {
      this.host.nativeElement.classList.remove('is-shine');
    }
  }

  private triggerShine(): void {
    if (this.prefersReducedMotion || this.destroyed) return;
    const el = this.host.nativeElement;
    const img = el.querySelector('img');
    if (img && !img.complete) return;

    this.lastShineAt = Date.now();
    el.classList.remove('is-shine');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!this.destroyed) el.classList.add('is-shine');
      });
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.observer?.disconnect();
  }
}