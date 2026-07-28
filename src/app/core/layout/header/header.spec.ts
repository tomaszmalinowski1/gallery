import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, RouterOutlet, provideRouter } from '@angular/router';
import { Header } from './header';

@Component({ standalone: true, template: '' })
class DummyPage {}

@Component({
  standalone: true,
  imports: [Header, RouterOutlet],
  template: `<app-header /><router-outlet />`,
})
class HostComponent {}

function activeLinkLabels(fixture: { nativeElement: HTMLElement }): string[] {
  return Array.from(fixture.nativeElement.querySelectorAll('a.app-header__link--active')).map(
    (el) => el.textContent?.trim() ?? '',
  );
}

describe('Header', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideRouter([
          { path: '', component: DummyPage },
          { path: 'favorites', component: DummyPage },
          { path: 'photos/:id', component: DummyPage },
        ]),
      ],
    });
  });

  it('renders both nav links', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const nativeElement = fixture.nativeElement as HTMLElement;
    const labels = Array.from(nativeElement.querySelectorAll('a')).map((a) => a.textContent?.trim());
    expect(labels).toEqual(['Photos', 'Favorites']);
  });

  async function navigate(fixture: { detectChanges(): void; whenStable(): Promise<boolean> }, url: string): Promise<void> {
    fixture.detectChanges(); // mount first so RouterLinkActive is subscribed before navigating
    await TestBed.inject(Router).navigateByUrl(url);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('highlights Photos as active on the root route', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await navigate(fixture, '/');

    expect(activeLinkLabels(fixture)).toEqual(['Photos']);
  });

  it('highlights Favorites as active on the /favorites route', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await navigate(fixture, '/favorites');

    expect(activeLinkLabels(fixture)).toEqual(['Favorites']);
  });

  it('marks the active link with aria-current="page" for assistive technology', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    await navigate(fixture, '/favorites');

    const current = fixture.nativeElement.querySelector('a[aria-current="page"]') as HTMLElement | null;
    expect(current?.textContent?.trim()).toBe('Favorites');
  });

  it('keeps Favorites highlighted on the photo detail route', async () => {
    // The single photo page is only reachable from Favorites, so the user is still
    // "in" the Favorites section even though the URL is /photos/:id.
    const fixture = TestBed.createComponent(HostComponent);
    await navigate(fixture, '/photos/abc');

    expect(activeLinkLabels(fixture)).toEqual(['Favorites']);
  });
});
