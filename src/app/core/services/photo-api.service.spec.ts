import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { GALLERY_CONFIG } from '../config/gallery.config';
import { Photo } from '../models/photo.model';
import { PhotoApiService } from './photo-api.service';

const LIST_URL = 'https://picsum.photos/v2/list';

/**
 * Flushes a mocked /v2/list page, yielding to the microtask queue afterwards so the
 * service's `await`-driven refill logic can continue before the test looks further.
 */
async function flushIdPage(
  httpMock: HttpTestingController,
  page: number,
  ids: string[],
): Promise<void> {
  httpMock.expectOne(`${LIST_URL}?page=${page}&limit=100`).flush(ids.map((id) => ({ id })));
  await Promise.resolve();
  await Promise.resolve();
}

describe('PhotoApiService', () => {
  let service: PhotoApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PhotoApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Also guards the laziness itself: any catalog page fetched eagerly would fail here.
    httpMock.verify();
    vi.useRealTimers();
  });

  it("returns the requested number of photos, each with a unique id, sourced from picsum's real id list", async () => {
    const resultPromise = new Promise<Photo[]>((resolve) => {
      service.getRandomPhotos(5).subscribe(resolve);
    });

    await flushIdPage(httpMock, 1, ['1', '2', '3', '4', '5', '6', '7']);

    const photos = await resultPromise;
    expect(photos).toHaveLength(5);
    expect(new Set(photos.map((p) => p.id)).size).toBe(5);
    photos.forEach((photo) => expect(['1', '2', '3', '4', '5', '6', '7']).toContain(photo.id));
  });

  it('never repeats an id across separate calls until the whole pool has been used', async () => {
    const firstBatch = new Promise<Photo[]>((resolve) => service.getRandomPhotos(2).subscribe(resolve));
    await flushIdPage(httpMock, 1, ['a', 'b', 'c']);
    const first = await firstBatch;

    const secondBatch = new Promise<Photo[]>((resolve) => service.getRandomPhotos(1).subscribe(resolve));
    const second = await secondBatch; // one id still undrawn — no further HTTP calls

    const allIds = [...first.map((p) => p.id), ...second.map((p) => p.id)];
    expect(new Set(allIds).size).toBe(3); // all three ids from the pool, no repeats yet
  });

  it('fetches the next catalog page only once every fetched id has been shown, then recycles', async () => {
    // Page 1 has two ids; the first call uses them both up.
    const first = new Promise<Photo[]>((resolve) => service.getRandomPhotos(2).subscribe(resolve));
    await flushIdPage(httpMock, 1, ['a', 'b']);
    await first;

    // The bag is empty, so the next call triggers exactly one request — for page 2.
    const second = new Promise<Photo[]>((resolve) => service.getRandomPhotos(1).subscribe(resolve));
    await flushIdPage(httpMock, 2, ['c']);
    const [photo] = await second;
    expect(photo.id).toBe('c');

    // Page 3 comes back empty: the catalog is complete, and the draw cycle restarts
    // from the full known id list without any further catalog requests.
    const third = new Promise<Photo[]>((resolve) => service.getRandomPhotos(3).subscribe(resolve));
    await flushIdPage(httpMock, 3, []);
    const recycled = await third;
    expect(new Set(recycled.map((p) => p.id))).toEqual(new Set(['a', 'b', 'c']));
  });

  it('builds thumbnail and full urls from the /id/ path, seeded by each photo id', async () => {
    const resultPromise = new Promise<Photo[]>((resolve) => service.getRandomPhotos(1).subscribe(resolve));
    await flushIdPage(httpMock, 1, ['42']);

    const { thumbnailSize, fullSize } = GALLERY_CONFIG;
    const [photo] = await resultPromise;
    expect(photo.thumbnailUrl).toBe(
      `https://picsum.photos/id/${photo.id}/${thumbnailSize.width}/${thumbnailSize.height}.webp`,
    );
    expect(photo.url).toBe(
      `https://picsum.photos/id/${photo.id}/${fullSize.width}/${fullSize.height}.webp`,
    );
  });

  it('resolves only after a simulated delay of 200-300ms', async () => {
    vi.useFakeTimers();
    let resolved = false;
    service.getRandomPhotos(1).subscribe(() => (resolved = true));

    await flushIdPage(httpMock, 1, ['1']);
    // advanceTimersByTimeAsync interleaves draining microtasks with each timer tick, which the
    // promise chain (HTTP -> refill -> delay()'s setTimeout) needs before the delay timer
    // even gets scheduled.
    await vi.advanceTimersByTimeAsync(0);
    expect(resolved).toBe(false);

    await vi.advanceTimersByTimeAsync(199);
    expect(resolved).toBe(false);

    await vi.advanceTimersByTimeAsync(101); // total elapsed: 300ms, the max possible delay
    expect(resolved).toBe(true);
  });

  it('retries the catalog fetch on the next call after a failed one', async () => {
    const firstAttempt = new Promise<unknown>((_, reject) => {
      service.getRandomPhotos(1).subscribe({ error: reject });
    });
    httpMock.expectOne(`${LIST_URL}?page=1&limit=100`).error(new ProgressEvent('error'));
    await expect(firstAttempt).rejects.toBeTruthy();

    // The retry must issue a fresh request for the same page rather than replay the failure.
    const secondAttempt = new Promise<Photo[]>((resolve) => {
      service.getRandomPhotos(1).subscribe(resolve);
    });
    await flushIdPage(httpMock, 1, ['1', '2']);

    const photos = await secondAttempt;
    expect(photos).toHaveLength(1);
  });

  it('photoFromId deterministically rebuilds the same photo for the same id', () => {
    const first = service.photoFromId('7');
    const second = service.photoFromId('7');
    expect(first).toEqual(second);

    const different = service.photoFromId('8');
    expect(different.url).not.toBe(first.url);
  });
});
