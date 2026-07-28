import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Photo } from '../../core/models/photo.model';
import { FavoritesService } from '../../core/services/favorites.service';
import { PhotoApiService } from '../../core/services/photo-api.service';
import { PhotoStreamService } from '../../core/services/photo-stream.service';
import { PhotosPage } from './photos-page';

function makePhotos(count: number, prefix: string): Photo[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}${i}`,
    thumbnailUrl: `https://picsum.photos/seed/${prefix}${i}/300/300`,
    url: `https://picsum.photos/seed/${prefix}${i}/900/1200`,
  }));
}

class StubIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly thresholds: ReadonlyArray<number> = [];
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
}

describe('PhotosPage', () => {
  let getRandomPhotos: ReturnType<typeof vi.fn>;
  let callCount: number;

  beforeEach(() => {
    // jsdom doesn't implement IntersectionObserver; the sentinel just needs a no-op stub here
    // since these tests exercise pagination directly rather than real scroll intersection.
    vi.stubGlobal('IntersectionObserver', StubIntersectionObserver);
    localStorage.clear();
    callCount = 0;
    getRandomPhotos = vi.fn((count: number) => {
      callCount++;
      return of(makePhotos(count, `page${callCount}-`));
    });

    TestBed.configureTestingModule({
      imports: [PhotosPage],
      providers: [{ provide: PhotoApiService, useValue: { getRandomPhotos } }],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads and renders an initial page of photos', async () => {
    const fixture = TestBed.createComponent(PhotosPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(getRandomPhotos).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelectorAll('app-photo-card')).toHaveLength(12);
  });

  it('appends another page of photos when loadMore runs again', async () => {
    const fixture = TestBed.createComponent(PhotosPage);
    fixture.detectChanges();
    await fixture.whenStable();

    await TestBed.inject(PhotoStreamService).loadMore();
    fixture.detectChanges();

    expect(getRandomPhotos).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.querySelectorAll('app-photo-card')).toHaveLength(24);
  });

  it('restores the already-loaded stream when the page is destroyed and recreated', async () => {
    // Switching to Favorites destroys the routed page; coming back must show the same
    // stream (held by the root PhotoStreamService), not start a fresh one.
    const first = TestBed.createComponent(PhotosPage);
    first.detectChanges();
    await first.whenStable();
    first.destroy();

    const second = TestBed.createComponent(PhotosPage);
    second.detectChanges();
    await second.whenStable();
    second.detectChanges();

    expect(getRandomPhotos).toHaveBeenCalledTimes(1); // no reload on return
    expect(second.nativeElement.querySelectorAll('app-photo-card')).toHaveLength(12);
  });

  it('toggles a photo in and out of favorites when its card is clicked', async () => {
    const fixture = TestBed.createComponent(PhotosPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const favorites = TestBed.inject(FavoritesService);
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('app-photo-card button');

    button.click();
    expect(favorites.count()).toBe(1);

    button.click();
    expect(favorites.count()).toBe(0);
  });
});
