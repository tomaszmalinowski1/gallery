import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GALLERY_CONFIG } from './core/config/gallery.config';
import { Header } from './core/layout/header/header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  // Publish the configured images-per-row as CSS custom properties on the root element,
  // where every gallery grid inherits them — the single bridge from GALLERY_CONFIG to CSS.
  host: {
    '[style.--gallery-columns-mobile]': 'columns.mobile',
    '[style.--gallery-columns-tablet]': 'columns.tablet',
    '[style.--gallery-columns-desktop]': 'columns.desktop',
  },
})
export class App {
  protected readonly columns = GALLERY_CONFIG.columns;
}
