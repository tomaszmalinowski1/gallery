import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/photos/photos-page').then((m) => m.PhotosPage),
    title: 'Photos',
  },
  {
    path: 'favorites',
    loadComponent: () => import('./features/favorites/favorites-page').then((m) => m.FavoritesPage),
    title: 'Favorites',
  },
  {
    path: 'photos/:id',
    loadComponent: () =>
      import('./features/photo-detail/photo-detail-page').then((m) => m.PhotoDetailPage),
    title: 'Photo',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
    title: 'Page not found',
  },
];
