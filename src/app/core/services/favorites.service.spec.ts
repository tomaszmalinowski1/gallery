import { TestBed } from '@angular/core/testing';
import { Photo } from '../models/photo.model';
import { FavoritesService } from './favorites.service';

const STORAGE_KEY = 'photo-library.favorites';

function makePhoto(id: string): Photo {
  return { id, thumbnailUrl: `https://picsum.photos/seed/${id}/300/300`, url: `https://picsum.photos/seed/${id}/900/1200` };
}

describe('FavoritesService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('starts empty when localStorage has nothing stored', () => {
    const service = TestBed.inject(FavoritesService);
    expect(service.favorites()).toEqual([]);
    expect(service.count()).toBe(0);
  });

  it('starts empty when localStorage holds valid JSON that is not an array', () => {
    localStorage.setItem(STORAGE_KEY, '{}');
    const service = TestBed.inject(FavoritesService);
    expect(service.favorites()).toEqual([]);
    expect(service.isFavorite('a')).toBe(false);
  });

  it('restores previously persisted favorites on construction', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([makePhoto('a')]));
    const service = TestBed.inject(FavoritesService);
    expect(service.count()).toBe(1);
    expect(service.isFavorite('a')).toBe(true);
  });

  it('adds a photo and reports it as favorited', () => {
    const service = TestBed.inject(FavoritesService);
    service.add(makePhoto('a'));
    expect(service.isFavorite('a')).toBe(true);
    expect(service.count()).toBe(1);
  });

  it('does not add the same photo twice', () => {
    const service = TestBed.inject(FavoritesService);
    service.add(makePhoto('a'));
    service.add(makePhoto('a'));
    expect(service.count()).toBe(1);
  });

  it('removes a favorited photo by id', () => {
    const service = TestBed.inject(FavoritesService);
    service.add(makePhoto('a'));
    service.remove('a');
    expect(service.isFavorite('a')).toBe(false);
    expect(service.count()).toBe(0);
  });

  it('toggle adds when not favorited and removes when favorited', () => {
    const service = TestBed.inject(FavoritesService);
    const photo = makePhoto('a');
    service.toggle(photo);
    expect(service.isFavorite('a')).toBe(true);
    service.toggle(photo);
    expect(service.isFavorite('a')).toBe(false);
  });

  it('getById returns the stored photo or undefined', () => {
    const service = TestBed.inject(FavoritesService);
    const photo = makePhoto('a');
    service.add(photo);
    expect(service.getById('a')).toEqual(photo);
    expect(service.getById('missing')).toBeUndefined();
  });

  it('persists changes to localStorage so they survive a refresh', () => {
    const service = TestBed.inject(FavoritesService);
    service.add(makePhoto('a'));
    service.add(makePhoto('b'));
    TestBed.flushEffects();

    const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Photo[];
    expect(persisted.map((p) => p.id)).toEqual(['a', 'b']);
  });
});
