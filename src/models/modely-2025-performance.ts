import { COLORS, sweep, wordmark, type Curve, type Point } from "../livery.ts";
import type { WrapModel } from "./types.ts";

// In Tesla's template the car points up. Moving down a column takes us
// toward the tail, moving inward takes us up the side of the car.
function side(passenger: boolean, sweepWidthScale: number): string {
  // Each panel was unwrapped separately. Mirroring the entire drawing
  // around a single axis would move the bands at the door seams.
  const front = (x: number, y: number): Point => (passenger ? [1019.9 - x - 0.009 * (y - 398), y + 2] : [x, y]);
  const rear = (x: number, y: number): Point => (passenger ? [1017.5 - x + 0.0012 * (y - 570), y + 3.25] : [x, y]);
  const quarter = (x: number, y: number): Point => (passenger ? [1019.1 - x + 0.021 * (y - 791), y + 4] : [x, y]);

  return sweep((fraction) => {
    // Widen evenly around the centerline, keeping both tapered tips fixed.
    const t = 0.5 + (fraction - 0.5) * sweepWidthScale;
    const between = (upper: number, lower: number) => upper + t * (lower - upper);
    const bend = rear(between(151.4, 134.85), 676);
    const shoulder = quarter(between(204.9, 204.7), between(875, 888));
    const curves: Curve[] = [
      // Start under the wordmark, almost parallel to the sill.
      [
        front(120.7, 397.8),
        front(between(115.4, 112.1), 453.6),
        front(between(113, 106), 509.4),
        front(between(121.4, 110.7), between(565.5, 565)),
      ],
      // The rising S on the rear door passes below the handle and above the arch.
      [
        rear(between(120.1, 109.6), between(567.5, 567)),
        rear(between(124.9, 112.3), 603.5),
        rear(between(136.4, 120.8), 639.8),
        bend,
      ],
      [
        bend,
        rear(between(166.8, 149), between(712.5, 710.8)),
        rear(between(178.2, 162.6), between(749, 745.7)),
        rear(between(186, 172.6), between(785.5, 780.5)),
      ],
      // Ease over the shoulder crease, then meet just above the taillight.
      [
        quarter(between(187, 173.1), between(791.5, 787)),
        quarter(between(192.6, 183.6), between(819.3, 820.7)),
        quarter(between(198.5, 193.4), between(847.2, 854.3)),
        shoulder,
      ],
      [shoulder, quarter(210, between(891.9, 900.6)), quarter(217.6, between(908.8, 913.1)), quarter(223.6, 925.7)],
    ];
    return curves;
  });
}

export const modelYPerformance2025: WrapModel = {
  id: "modely-2025-performance",
  name: "Model Y Performance (2025+)",
  width: 1024,
  height: 1024,
  design: ({ showWordmark, sweepWidthScale }) =>
    `<rect width="1024" height="1024" fill="${COLORS.deepBlue}"/>` +
    side(false, sweepWidthScale) +
    side(true, sweepWidthScale) +
    // The two words read left to right, each within one front door.
    (showWordmark
      ? wordmark({ cx: 144, cy: 456, rotate: 96, length: 112 }) +
        wordmark({ cx: 875.4, cy: 457.8, rotate: -95.6, length: 112 })
      : ""),
};
