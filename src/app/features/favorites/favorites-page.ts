import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { GALLERY_CONFIG } from '../../core/config/gallery.config';
import { Photo } from '../../core/models/photo.model';
import { FavoritesService } from '../../core/services/favorites.service';
import { PhotoCard } from '../../shared/components/photo-card/photo-card';

/** Full list of favorited photos. Clicking one opens the single photo page. */
@Component({
  selector: 'app-favorites-page',
  standalone: true,
  imports: [PhotoCard],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.scss',
})
export class FavoritesPage {
  private readonly router = inject(Router);
  protected readonly favorites = inject(FavoritesService);

  /** Roughly the first two visible rows — loaded eagerly so first paint isn't lazy-delayed. */
  protected readonly priorityCount = GALLERY_CONFIG.columns.desktop * 2;

  protected open(photo: Photo): void {
    void this.router.navigate(['/photos', photo.id]);
  }
}
