import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FavoritesService } from '../../core/services/favorites.service';
import { PhotoApiService } from '../../core/services/photo-api.service';

/** Full-screen single photo view, reached from the Favorites list. */
@Component({
  selector: 'app-photo-detail-page',
  standalone: true,
  imports: [MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './photo-detail-page.html',
  styleUrl: './photo-detail-page.scss',
})
export class PhotoDetailPage {
  private readonly router = inject(Router);
  private readonly photoApi = inject(PhotoApiService);
  protected readonly favorites = inject(FavoritesService);

  /** Bound automatically from the `:id` route param via withComponentInputBinding(). */
  readonly id = input.required<string>();

  // Prefer the persisted favorite's own URLs — they're what was actually valid when this
  // photo was favorited. Falling back to a freshly-built URL only covers ids that were
  // never favorited (e.g. a stale/bookmarked link), not stale data from an older URL scheme.
  protected readonly photo = computed(
    () => this.favorites.getById(this.id()) ?? this.photoApi.photoFromId(this.id()),
  );

  /**
   * True once the image has finished loading (or failed). Until then only a spinner shows,
   * so the image and the "Remove from favorites" button appear together instead of the
   * button rendering first and jumping down once the image gets its height. Errors also
   * settle it — a broken image must still be removable from favorites.
   */
  protected readonly imageSettled = signal(false);

  protected removeFromFavorites(): void {
    this.favorites.remove(this.id());
    // replaceUrl avoids leaving this now-stale detail page in browser history — otherwise
    // hitting "back" after removing would land you right back on a photo that's gone.
    void this.router.navigate(['/favorites'], { replaceUrl: true });
  }
}
