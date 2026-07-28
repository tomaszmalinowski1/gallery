import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FavoritesService } from '../../core/services/favorites.service';
import { PhotoDetailPage } from './photo-detail-page';

/** Fires the img's load event — jsdom never loads images, so specs settle it by hand. */
function settleImage(fixture: { nativeElement: HTMLElement; detectChanges(): void }): void {
  fixture.nativeElement.querySelector('img')?.dispatchEvent(new Event('load'));
  fixture.detectChanges();
}

describe('PhotoDetailPage', () => {
  let navigate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    localStorage.clear();
    navigate = vi.fn().mockResolvedValue(true);

    TestBed.configureTestingModule({
      imports: [PhotoDetailPage],
      providers: [
        { provide: Router, useValue: { navigate } },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
  });

  it('renders the full-size image derived from the route id', () => {
    const fixture = TestBed.createComponent(PhotoDetailPage);
    fixture.componentRef.setInput('id', 'xyz');
    fixture.detectChanges();

    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.src).toBe('https://picsum.photos/id/xyz/900/1200.webp');
  });

  it("uses the favorited photo's own persisted url instead of rebuilding one from the id", () => {
    // Regression test: a photo favorited under an older PhotoApiService URL scheme (e.g. a
    // seed-based id) must keep rendering correctly even if the current scheme (e.g. real
    // numeric picsum ids) would build an invalid url from that same id string.
    const favorites = TestBed.inject(FavoritesService);
    favorites.add({
      id: 'legacy-seed-id',
      thumbnailUrl: 'https://picsum.photos/seed/legacy-seed-id/300/300',
      url: 'https://picsum.photos/seed/legacy-seed-id/900/1200',
    });

    const fixture = TestBed.createComponent(PhotoDetailPage);
    fixture.componentRef.setInput('id', 'legacy-seed-id');
    fixture.detectChanges();

    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.src).toBe('https://picsum.photos/seed/legacy-seed-id/900/1200');
  });

  it('shows only a spinner until the image loads, then image and button appear together', () => {
    // Guards against the button rendering first and jumping down once the image
    // arrives and finally gets its height (a visible layout shift).
    const fixture = TestBed.createComponent(PhotoDetailPage);
    fixture.componentRef.setInput('id', 'xyz');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();

    settleImage(fixture);

    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
    expect(fixture.nativeElement.querySelector('button')?.textContent).toContain('Remove from favorites');
  });

  it('still shows the "Remove from favorites" button when the image fails to load', () => {
    // A broken image (e.g. a stale favorite) must remain removable.
    const fixture = TestBed.createComponent(PhotoDetailPage);
    fixture.componentRef.setInput('id', 'xyz');
    fixture.detectChanges();

    fixture.nativeElement.querySelector('img').dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button')?.textContent).toContain('Remove from favorites');
  });

  it('removes the photo from favorites and navigates back to the list on click', () => {
    const favorites = TestBed.inject(FavoritesService);
    favorites.add({ id: 'xyz', thumbnailUrl: 't', url: 'u' });

    const fixture = TestBed.createComponent(PhotoDetailPage);
    fixture.componentRef.setInput('id', 'xyz');
    fixture.detectChanges();
    settleImage(fixture);

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

    expect(favorites.isFavorite('xyz')).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/favorites'], { replaceUrl: true });
  });
});
