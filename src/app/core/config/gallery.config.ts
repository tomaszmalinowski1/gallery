/**
 * Central tuning knobs for the photo gallery — everything you'd want to tweak
 * when adjusting how the stream looks and feels lives here, in one place.
 */
export const GALLERY_CONFIG = {
  /** Photos fetched per infinite-scroll page. */
  pageSize: 12,
  /** Random simulated network delay bounds (ms), per the "emulate a real API" requirement. */
  minDelayMs: 200,
  maxDelayMs: 300,
  /**
   * Images per row in the gallery grids at each viewport width. The breakpoints
   * themselves (600px / 900px) live in the pages' SCSS — CSS can't read custom
   * properties inside media queries.
   */
  columns: {
    /** Below 600px. */
    mobile: 1,
    /** 600px and up. */
    tablet: 2,
    /** 900px and up. */
    desktop: 4,
  },
  /** Small image used in grid/list views. */
  thumbnailSize: { width: 400, height: 400 },
  /** Larger image used on the single photo page. */
  fullSize: { width: 900, height: 1200 },
} as const;
