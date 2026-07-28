import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs/operators';

/** App header: toggles between the Photos and Favorites views, highlighting the active one. */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  // The single photo page (/photos/:id) is only reachable from Favorites, so the Favorites
  // link should stay highlighted there too — routerLinkActive alone can't express that,
  // since it only matches against its own link's URL.
  protected readonly favoritesActive = computed(() => {
    const url = this.currentUrl();
    return url.startsWith('/favorites') || url.startsWith('/photos/');
  });
}
