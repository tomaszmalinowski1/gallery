import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Photo } from '../../../core/models/photo.model';

/** A single clickable photo thumbnail, reused in both the Photos grid and Favorites list. */
@Component({
  selector: 'app-photo-card',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './photo-card.html',
  styleUrl: './photo-card.scss',
})
export class PhotoCard {
  readonly photo = input.required<Photo>();
  readonly favorited = input(false);
  /** Above-the-fold cards should load eagerly at high priority; all others stay lazy. */
  readonly priority = input(false);

  /** Screen-reader label describing what clicking this card does — it differs per page. */
  readonly ariaLabel = input.required<string>();
  /**
   * Set only where the card acts as a toggle (the Photos grid) so aria-pressed is rendered;
   * leave unset where clicking navigates instead (the Favorites grid).
   */
  readonly pressed = input<boolean | undefined>(undefined);

  readonly cardClick = output<void>();
}
