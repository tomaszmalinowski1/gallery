import { Component, inject } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GALLERY_CONFIG } from '../../core/config/gallery.config';
import { Photo } from '../../core/models/photo.model';
import { FavoritesService } from '../../core/services/favorites.service';
import { PhotoStreamService } from '../../core/services/photo-stream.service';
import { PhotoCard } from '../../shared/components/photo-card/photo-card';
import { InfiniteScrollDirective } from '../../shared/directives/infinite-scroll.directive';

/** Infinite, randomly generated photostream. Clicking a photo adds/removes it from favorites. */
@Component({
  selector: 'app-photos-page',
  standalone: true,
  imports: [PhotoCard, InfiniteScrollDirective, MatProgressSpinnerModule],
  templateUrl: './photos-page.html',
  styleUrl: './photos-page.scss',
})
export class PhotosPage {
  // The stream lives in a root service so it survives switching to Favorites and back;
  // injecting it here (first visit) is what starts the initial page load.
  protected readonly stream = inject(PhotoStreamService);
  protected readonly favorites = inject(FavoritesService);

  /** Roughly the first two visible rows — loaded eagerly so first paint isn't lazy-delayed. */
  protected readonly priorityCount = GALLERY_CONFIG.columns.desktop * 2;

  protected onPhotoClick(photo: Photo): void {
    this.favorites.toggle(photo);
  }
}
