import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, defer, firstValueFrom } from 'rxjs';
import { delay } from 'rxjs/operators';
import { GALLERY_CONFIG } from '../config/gallery.config';
import { Photo } from '../models/photo.model';

/** picsum.photos caps this endpoint's page size at 100 regardless of what's requested. */
const LIST_PAGE_SIZE = 100;

interface PicsumListItem {
  id: string;
}

/**
 * Fetches random photos from picsum.photos and emulates real-world API latency.
 *
 * picsum's id space is finite (~1085 photos) and has gaps, and its seed-based endpoint hashes
 * arbitrary seeds down into that same finite pool — so two different random seeds can easily
 * resolve to the same underlying photo. To guarantee every photo shown in the stream is visually
 * unique, this service draws ids from picsum's real catalog (/v2/list) without repeats.
 *
 * Catalog pages are fetched lazily: one page of ids covers several gallery pages, so the next
 * catalog request is made only once every previously fetched id has been shown. When picsum
 * finally returns an empty page the catalog is complete, and the draw cycle restarts from the
 * full known id list without any further catalog requests.
 */
@Injectable({ providedIn: 'root' })
export class PhotoApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://picsum.photos';

  /** Every catalog id fetched so far. */
  private ids: string[] = [];
  /** Ids not yet shown in the current draw cycle. */
  private remainingIds: string[] = [];
  private nextListPage = 1;
  private catalogComplete = false;

  /** Returns a page of freshly drawn, never-before-seen random photos after a simulated delay. */
  getRandomPhotos(count: number): Observable<Photo[]> {
    return defer(() => this.pickRandomPhotos(count)).pipe(delay(this.randomDelay()));
  }

  /** Deterministically rebuilds a photo's image URLs from its id. */
  photoFromId(id: string): Photo {
    return {
      id,
      thumbnailUrl: this.buildUrl(
        id,
        GALLERY_CONFIG.thumbnailSize.width,
        GALLERY_CONFIG.thumbnailSize.height,
      ),
      url: this.buildUrl(id, GALLERY_CONFIG.fullSize.width, GALLERY_CONFIG.fullSize.height),
    };
  }

  private async pickRandomPhotos(count: number): Promise<Photo[]> {
    const photos: Photo[] = [];
    while (photos.length < count) {
      if (this.remainingIds.length === 0) {
        await this.refillBag();
      }
      const index = Math.floor(Math.random() * this.remainingIds.length);
      photos.push(this.photoFromId(this.remainingIds.splice(index, 1)[0]));
    }
    return photos;
  }

  /**
   * Refills the draw bag with the next unfetched catalog page — a single request, made only
   * when every known id has been shown. Once the catalog is complete (picsum returned an
   * empty page), refills from the full known id list instead, starting a repeat cycle.
   */
  private async refillBag(): Promise<void> {
    if (!this.catalogComplete) {
      const batch = await firstValueFrom(
        this.http.get<PicsumListItem[]>(
          `${this.baseUrl}/v2/list?page=${this.nextListPage}&limit=${LIST_PAGE_SIZE}`,
        ),
      );
      if (batch.length > 0) {
        this.nextListPage++;
        const newIds = batch.map((item) => item.id);
        this.ids.push(...newIds);
        this.remainingIds = newIds;
        return;
      }
      this.catalogComplete = true;
    }
    if (this.ids.length === 0) {
      throw new Error('picsum.photos returned an empty photo catalog');
    }
    this.remainingIds = [...this.ids];
  }

  private buildUrl(id: string, width: number, height: number): string {
    // The .webp extension asks picsum for WebP — noticeably smaller than its default JPEG.
    return `${this.baseUrl}/id/${id}/${width}/${height}.webp`;
  }

  private randomDelay(): number {
    const { minDelayMs, maxDelayMs } = GALLERY_CONFIG;
    return Math.floor(Math.random() * (maxDelayMs - minDelayMs + 1)) + minDelayMs;
  }
}
