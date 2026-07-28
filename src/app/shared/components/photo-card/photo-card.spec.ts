import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Photo } from '../../../core/models/photo.model';
import { PhotoCard } from './photo-card';

const photo: Photo = {
  id: 'abc',
  thumbnailUrl: 'https://picsum.photos/seed/abc/300/300',
  url: 'https://picsum.photos/seed/abc/900/1200',
};

function createCard(inputs: Record<string, unknown> = {}): ComponentFixture<PhotoCard> {
  const fixture = TestBed.createComponent(PhotoCard);
  fixture.componentRef.setInput('photo', photo);
  fixture.componentRef.setInput('ariaLabel', 'Add photo abc to favorites');
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return fixture;
}

describe('PhotoCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [PhotoCard] });
  });

  it('renders the thumbnail image for the given photo', () => {
    const fixture = createCard();

    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.src).toBe(photo.thumbnailUrl);
  });

  it('lazy-loads by default but loads eagerly at high priority when marked above-the-fold', () => {
    const fixture = createCard();

    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('fetchpriority')).toBeNull();

    fixture.componentRef.setInput('priority', true);
    fixture.detectChanges();

    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority')).toBe('high');
  });

  it('exposes the given label and renders aria-pressed only when acting as a toggle', () => {
    // On the Favorites page clicking a card navigates rather than toggles, so a hardcoded
    // "Remove from favorites" label with aria-pressed would mislead screen-reader users.
    const fixture = createCard();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    expect(button.getAttribute('aria-label')).toBe('Add photo abc to favorites');
    expect(button.getAttribute('aria-pressed')).toBeNull();

    fixture.componentRef.setInput('pressed', true);
    fixture.detectChanges();

    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('does not show the favorite badge by default', () => {
    const fixture = createCard();

    expect(fixture.nativeElement.querySelector('mat-icon')).toBeNull();
  });

  it('shows the favorite badge when favorited is true', () => {
    const fixture = createCard({ favorited: true });

    expect(fixture.nativeElement.querySelector('mat-icon')?.textContent).toBe('favorite');
  });

  it('emits cardClick when clicked', () => {
    const fixture = createCard();

    let emitted = 0;
    fixture.componentInstance.cardClick.subscribe(() => emitted++);
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

    expect(emitted).toBe(1);
  });
});
