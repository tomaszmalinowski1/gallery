import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { GALLERY_CONFIG } from './core/config/gallery.config';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the header with Photos and Favorites links', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll('a')).map((a: Element) => a.textContent?.trim());
    expect(links).toContain('Photos');
    expect(links).toContain('Favorites');
  });

  it('publishes the configured gallery columns as CSS custom properties on the root element', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const style = (fixture.nativeElement as HTMLElement).style;

    expect(style.getPropertyValue('--gallery-columns-mobile')).toBe(String(GALLERY_CONFIG.columns.mobile));
    expect(style.getPropertyValue('--gallery-columns-tablet')).toBe(String(GALLERY_CONFIG.columns.tablet));
    expect(style.getPropertyValue('--gallery-columns-desktop')).toBe(String(GALLERY_CONFIG.columns.desktop));
  });
});
