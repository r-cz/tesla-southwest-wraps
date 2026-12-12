import { WORDMARK_BOX, WORDMARK_PATH } from "./southwest-logo.ts";

export const COLORS = {
  deepBlue: "#1D3884",
  warmRed: "#E61C23",
  sunriseYellow: "#FFBF27",
  silver: "#CED4DE",
  pearl: "#E8EFFB",
} as const;

interface Placement {
  cx: number;
  cy: number;
  rotate: number;
  length: number;
}

/** Center the wordmark on the door. Preserve the letterforms at small scales. */
export function wordmark({ cx, cy, rotate, length }: Placement): string {
  const scale = length / WORDMARK_BOX.width;
  const ox = WORDMARK_BOX.x + WORDMARK_BOX.width / 2;
  const oy = WORDMARK_BOX.y + WORDMARK_BOX.height / 2;
  return `<path fill="${COLORS.pearl}" d="${WORDMARK_PATH}" transform="translate(${cx} ${cy}) rotate(${rotate}) scale(${scale}) translate(${-ox} ${-oy})"/>`;
}

export type Point = readonly [x: number, y: number];
export type Curve = readonly [Point, Point, Point, Point];

/** Join cubic segments across the unused strips between template panels. */
function edge(curves: Curve[]): string {
  return curves.map(([a, b, c, d]) => `${a} C${b} ${c} ${d}`).join(" L");
}

/**
 * Each contour runs from the rocker to the tail. Interpolating the Bézier
 * controls keeps the silver divider and outer trim proportional to the sweep.
 */
export function sweep(
  contour: (fraction: number) => Curve[],
  { trim = 0, goldEnd = 0.39, redStart = 0.5 } = {},
): string {
  const band = (color: string, top: number, bottom: number) => {
    const back = contour(bottom)
      .reverse()
      .map(([a, b, c, d]): Curve => [d, c, b, a]);
    return `<path fill="${color}" d="M${edge(contour(top))} L${edge(back)} Z"/>`;
  };
  return (
    band(COLORS.silver, 0, 1) + band(COLORS.sunriseYellow, trim, goldEnd) + band(COLORS.warmRed, redStart, 1 - trim)
  );
}
