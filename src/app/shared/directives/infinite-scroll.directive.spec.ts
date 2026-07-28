import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { InfiniteScrollDirective } from './infinite-scroll.directive';

class MockIntersectionObserver implements IntersectionObserver {
  static instances: MockIntersectionObserver[] = [];

  readonly root = null;
  readonly rootMargin = '';
  readonly thresholds: ReadonlyArray<number> = [];

  constructor(
    public readonly callback: IntersectionObserverCallback,
    public readonly options?: IntersectionObserverInit,
  ) {
    MockIntersectionObserver.instances.push(this);
  }

  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);

  trigger(isIntersecting: boolean): void {
    this.callback([{ isIntersecting } as IntersectionObserverEntry], this);
  }
}

@Component({
  standalone: true,
  imports: [InfiniteScrollDirective],
  template: `<div appInfiniteScroll [disabled]="disabled()" (scrolled)="scrolledCount = scrolledCount + 1"></div>`,
})
class TestHostComponent {
  // A signal, like real consumers bind (the photos page binds loading()) — a plain property
  // mutated after the first render wouldn't mark the view dirty and would trip NG0100.
  readonly disabled = signal(false);
  scrolledCount = 0;
}

describe('InfiniteScrollDirective', () => {
  beforeEach(() => {
    MockIntersectionObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('observes its host element on init', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    expect(MockIntersectionObserver.instances).toHaveLength(1);
    expect(MockIntersectionObserver.instances[0].observe).toHaveBeenCalledTimes(1);
  });

  it('emits scrolled when the sentinel intersects the viewport', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    MockIntersectionObserver.instances[0].trigger(true);

    expect(fixture.componentInstance.scrolledCount).toBe(1);
  });

  it('creates no observer while disabled, so nothing can emit', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(MockIntersectionObserver.instances).toHaveLength(0);
    expect(fixture.componentInstance.scrolledCount).toBe(0);
  });

  it('disconnects the active observer when disabled mid-flight', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const observer = MockIntersectionObserver.instances[0];

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(observer.disconnect).toHaveBeenCalledTimes(1);
  });

  it('does not emit when not intersecting', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    MockIntersectionObserver.instances[0].trigger(false);

    expect(fixture.componentInstance.scrolledCount).toBe(0);
  });

  it('re-observes when re-enabled, so a still-visible sentinel re-triggers', () => {
    // Regression test: IntersectionObserver only fires on intersection *changes*, so if a
    // page load finishes (disabled -> false) with the sentinel still on screen, no event would
    // ever come from the old observer. The directive must build a fresh observer, whose initial
    // observation (fired automatically by the browser on observe(); simulated by trigger here)
    // keeps the stream going instead of stalling until the user scrolls it out and back.
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(MockIntersectionObserver.instances).toHaveLength(0);

    fixture.componentInstance.disabled.set(false);
    fixture.detectChanges();

    expect(MockIntersectionObserver.instances).toHaveLength(1);
    MockIntersectionObserver.instances[0].trigger(true);
    expect(fixture.componentInstance.scrolledCount).toBe(1);
  });

  it('disconnects the observer on destroy', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const observer = MockIntersectionObserver.instances[0];

    fixture.destroy();

    expect(observer.disconnect).toHaveBeenCalledTimes(1);
  });
});
