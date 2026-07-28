import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { GALLERY_CONFIG } from '../config/gallery.config';
import { Photo } from '../models/photo.model';
import { PhotoApiService } from './photo-api.service';

/**
 * Holds the accumulated photostream outside the routed page component: navigating away
 * destroys the page, but this root service keeps every photo loaded so far, so switching
 * to Favorites and back restores the stream instead of starting a fresh one.
 */
@Injectable({ providedIn: 'root' })
export class PhotoStreamService {
  private readonly photoApi = inject(PhotoApiService);

  private readonly _photos = signal<Photo[]>([]);
  private readonly _loading = signal(false);
  private readonly _loadError = signal(false);

  readonly photos = this._photos.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly loadError = this._loadError.asReadonly();

  constructor() {
    // Root services are created lazily on first injection — i.e. the first visit to the
    // Photos page — so this kicks off the initial page exactly once per session.
    void this.loadMore();
  }

  async loadMore(): Promise<void> {
    if (this._loading()) {
      return;
    }
    this._loading.set(true);
    this._loadError.set(false);
    try {
      const nextPage = await firstValueFrom(this.photoApi.getRandomPhotos(GALLERY_CONFIG.pageSize));
      this._photos.update((existing) => [...existing, ...nextPage]);
    } catch {
      this._loadError.set(true);
    } finally {
      this._loading.set(false);
    }
  }
}
