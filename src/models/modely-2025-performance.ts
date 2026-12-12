import { COLORS, sweep, wordmark, type Curve, type Point } from "../livery.ts";
import type { WrapModel, WrapStyle } from "./types.ts";

// In Tesla's template the car points up. Moving down a column takes us
// toward the tail, moving inward takes us up the side of the car.
function side(passenger: boolean, shape: WrapStyle["sweepShape"]): string {
  // Each panel was unwrapped separately. Mirroring the entire drawing
  // around a single axis would move the bands at the door seams.
  const front = (x: number, y: number): Point => (passenger ? [1019.9 - x - 0.009 * (y - 398), y + 2] : [x, y]);
  const rear = (x: number, y: number): Point => (passenger ? [1017.5 - x + 0.0012 * (y - 570), y + 3.25] : [x, y]);
  const quarter = (x: number, y: number): Point => (passenger ? [1019.1 - x + 0.021 * (y - 791), y + 4] : [x, y]);

  // Interpolate between corresponding control points on the two edges.
  const contour = (t: number): Curve[] => {
    const point = (panel: typeof front, [x1, y1]: Point, [x2, y2]: Point) =>
      panel(x1 + t * (x2 - x1), y1 + t * (y2 - y1));

    if (shape === "flared") {
      const bend = point(rear, [158.8, 676], [122, 676]);
      const crease = point(quarter, [207, 812.9], [207, 890.4]);
      const shoulder = point(quarter, [233, 830.4], [233, 920]);
      return [
        [
          front(120.7, 397.8),
          point(front, [115.9, 452], [110.7, 452]),
          point(front, [114.6, 510], [102.4, 509]),
          point(front, [128, 565.6], [103, 564.3]),
        ],
        [
          point(rear, [126.7, 568.3], [102, 567]),
          point(rear, [134.6, 606], [103, 603]),
          point(rear, [147, 644], [108, 638]),
          bend,
        ],
        [
          bend,
          point(rear, [171.9, 712], [136, 714]),
          point(rear, [180.2, 750], [149.4, 754]),
          point(rear, [196, 789], [159.9, 776.8]),
        ],
        // Each fold below the rear glass changes the slope in the flat template.
        [
          point(quarter, [196, 793], [160.5, 784]),
          point(quarter, [198, 799], [171.1, 819.5]),
          point(quarter, [202, 806], [186.9, 855]),
          crease,
        ],
        [
          crease,
          point(quarter, [214.7, 818.7], [215.9, 900.3]),
          point(quarter, [226.1, 824.5], [224.7, 910.2]),
          shoulder,
        ],
        // Run past the panel so the glass and hatch seam cut off the flare.
        [
          shoulder,
          point(quarter, [246, 842], [238, 925]),
          point(quarter, [258, 852], [242, 929]),
          point(quarter, [274, 866], [246, 935]),
        ],
      ];
    }

    const bend = point(rear, [151.4, 676], [134.85, 676]);
    const shoulder = point(quarter, [204.9, 875], [204.7, 888]);
    return [
      // Start under the wordmark, almost parallel to the sill.
      [
        front(120.7, 397.8),
        point(front, [115.4, 453.6], [112.1, 453.6]),
        point(front, [113, 509.4], [106, 509.4]),
        point(front, [121.4, 565.5], [110.7, 565]),
      ],
      // The rising S on the rear door passes below the handle and above the arch.
      [
        point(rear, [120.1, 567.5], [109.6, 567]),
        point(rear, [124.9, 603.5], [112.3, 603.5]),
        point(rear, [136.4, 639.8], [120.8, 639.8]),
        bend,
      ],
      [
        bend,
        point(rear, [166.8, 712.5], [149, 710.8]),
        point(rear, [178.2, 749], [162.6, 745.7]),
        point(rear, [186, 785.5], [172.6, 780.5]),
      ],
      // Ease over the shoulder crease, then meet just above the taillight.
      [
        point(quarter, [187, 791.5], [173.1, 787]),
        point(quarter, [192.6, 819.3], [183.6, 820.7]),
        point(quarter, [198.5, 847.2], [193.4, 854.3]),
        shoulder,
      ],
      [
        shoulder,
        point(quarter, [210, 891.9], [210, 900.6]),
        point(quarter, [217.6, 908.8], [217.6, 913.1]),
        quarter(223.6, 925.7),
      ],
    ];
  };

  return shape === "flared" ? sweep(contour, { trim: 0.039, goldEnd: 0.35, redStart: 0.416 }) : sweep(contour);
}

export const modelYPerformance2025: WrapModel = {
  id: "modely-2025-performance",
  name: "Model Y Performance (2025+)",
  width: 1024,
  height: 1024,
  design: ({ showWordmark, sweepShape }) =>
    `<rect width="1024" height="1024" fill="${COLORS.deepBlue}"/>` +
    side(false, sweepShape) +
    side(true, sweepShape) +
    // The two words read left to right, each within one front door.
    (showWordmark
      ? wordmark({ cx: 144, cy: 456, rotate: 96, length: 112 }) +
        wordmark({ cx: 875.4, cy: 457.8, rotate: -95.6, length: 112 })
      : ""),
};
