import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FavoritesService } from '../../core/services/favorites.service';
import { FavoritesPage } from './favorites-page';

describe('FavoritesPage', () => {
  let navigate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    localStorage.clear();
    navigate = vi.fn().mockResolvedValue(true);

    TestBed.configureTestingModule({
      imports: [FavoritesPage],
      providers: [{ provide: Router, useValue: { navigate } }],
    });
  });

  it('shows an empty state message when there are no favorites', () => {
    const fixture = TestBed.createComponent(FavoritesPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No favorites yet');
    expect(fixture.nativeElement.querySelectorAll('app-photo-card')).toHaveLength(0);
  });

  it('renders a card for every favorited photo', () => {
    const favorites = TestBed.inject(FavoritesService);
    favorites.add({ id: 'a', thumbnailUrl: 'ta', url: 'ua' });
    favorites.add({ id: 'b', thumbnailUrl: 'tb', url: 'ub' });

    const fixture = TestBed.createComponent(FavoritesPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-photo-card')).toHaveLength(2);
  });

  it('navigates to the single photo page when a card is clicked', () => {
    const favorites = TestBed.inject(FavoritesService);
    favorites.add({ id: 'abc', thumbnailUrl: 't', url: 'u' });

    const fixture = TestBed.createComponent(FavoritesPage);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('app-photo-card button') as HTMLButtonElement).click();

    expect(navigate).toHaveBeenCalledWith(['/photos', 'abc']);
  });
});
