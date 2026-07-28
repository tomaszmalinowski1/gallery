/** A single photo in the stream. */
export interface Photo {
  /** Stable identifier — a real id from the picsum.photos catalog. */
  id: string;
  /** Small image used in grid/list views. */
  thumbnailUrl: string;
  /** Larger image used on the single photo page. */
  url: string;
}
