import { Injectable, computed, effect, signal } from '@angular/core';
import { Photo } from '../models/photo.model';

const STORAGE_KEY = 'photo-library.favorites';

/** Manages the favorited photos list, persisted to localStorage so it survives a refresh. */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly _favorites = signal<Photo[]>(this.loadFromStorage());

  readonly favorites = this._favorites.asReadonly();
  readonly count = computed(() => this._favorites().length);

  // Memoized id lookup: isFavorite() is called from templates for every card on every
  // change-detection pass, so an O(1) Set beats rescanning the array each time.
  private readonly favoriteIds = computed(() => new Set(this._favorites().map((photo) => photo.id)));

  constructor() {
    effect(() => {
      this.saveToStorage(this._favorites());
    });
  }

  isFavorite(id: string): boolean {
    return this.favoriteIds().has(id);
  }

  getById(id: string): Photo | undefined {
    return this._favorites().find((photo) => photo.id === id);
  }

  add(photo: Photo): void {
    if (this.isFavorite(photo.id)) {
      return;
    }
    this._favorites.update((list) => [...list, photo]);
  }

  remove(id: string): void {
    this._favorites.update((list) => list.filter((photo) => photo.id !== id));
  }

  toggle(photo: Photo): void {
    if (this.isFavorite(photo.id)) {
      this.remove(photo.id);
    } else {
      this.add(photo);
    }
  }

  private loadFromStorage(): Photo[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      // Guard against corrupted-but-valid JSON (e.g. "{}" written by something else) —
      // trusting the cast would crash every array operation downstream.
      return Array.isArray(parsed) ? (parsed as Photo[]) : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(favorites: Photo[]): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Storage unavailable (private browsing, quota exceeded, etc.) — ignore.
    }
  }
}
