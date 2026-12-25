/** Widths photos are served at. A fixed set, so nobody can request endless variants. */
export const PHOTO_WIDTHS = [128, 256, 640, 1280] as const;
export const PHOTO_MAX_WIDTH = 1280;

/** The smallest served width that covers `width`. */
export function photoWidthFor(width: number): number {
  return PHOTO_WIDTHS.find((w) => w >= width) ?? PHOTO_MAX_WIDTH;
}
