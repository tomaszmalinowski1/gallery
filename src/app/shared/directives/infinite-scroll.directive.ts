import { Directive, ElementRef, effect, inject, input, output } from '@angular/core';

/**
 * Emits `scrolled` when the host element enters the viewport (plus `rootMargin`),
 * e.g. a sentinel element placed at the bottom of a list. Built on the native
 * IntersectionObserver API — no third-party scroll library involved.
 */
@Directive({
  selector: '[appInfiniteScroll]',
  standalone: true,
})
export class InfiniteScrollDirective {
  /**
   * How far (in CSS-margin syntax) before the sentinel reaches the viewport to trigger.
   * Defaults to 0 so the sentinel — and its loading spinner — is actually visible on screen
   * when a load starts, instead of prefetching while still off-screen below the fold.
   */
  readonly rootMargin = input('0px');
  /** Suppresses new triggers, e.g. while a previous page is still loading. */
  readonly disabled = input(false);
  readonly scrolled = output<void>();

  private readonly elementRef = inject(ElementRef<HTMLElement>);

  constructor() {
    // While disabled there is no observer at all; when re-enabled the effect builds a fresh
    // one, and IntersectionObserver always delivers an initial observation on observe().
    // That matters because the observer only fires on intersection *changes*: if a page
    // finishes loading with the sentinel still on screen, it's this rebuild's initial
    // observation that keeps the stream going instead of stalling until the next scroll.
    // onCleanup disconnects on toggle/destroy — no ngOnInit/ngOnDestroy needed.
    effect((onCleanup) => {
      if (this.disabled()) {
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            this.scrolled.emit();
          }
        },
        { rootMargin: this.rootMargin() },
      );
      observer.observe(this.elementRef.nativeElement);
      onCleanup(() => observer.disconnect());
    });
  }
}
