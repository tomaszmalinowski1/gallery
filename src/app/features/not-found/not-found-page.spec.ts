import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotFoundPage } from './not-found-page';

describe('NotFoundPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NotFoundPage],
      providers: [provideRouter([])],
    });
  });

  it('explains the page was not found', () => {
    const fixture = TestBed.createComponent(NotFoundPage);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Page not found');
  });

  it('links back to the Photos page', () => {
    const fixture = TestBed.createComponent(NotFoundPage);
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/');
    expect(link.textContent).toContain('Back to Photos');
  });
});
