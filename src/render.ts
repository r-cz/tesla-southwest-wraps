import { join } from "node:path";
import sharp from "sharp";
import type { WrapModel, WrapStyle } from "./models/types.ts";

export const ROOT = join(import.meta.dir, "..");

export const STYLES = [
  { filename: "Southwest_Heart.png", showWordmark: true, sweepShape: "flared" },
  { filename: "Southwest_Stripes.png", showWordmark: false, sweepShape: "tapered" },
] as const satisfies readonly WrapStyle[];

/** Paint Shop rejects wraps over 1 MB. */
export const MAX_BYTES = 1024 * 1024;

/**
 * The template's panel shapes as a single-channel mask, grown outward by
 * roughly `pixels` (blurred, then anything the blur touched is kept).
 */
export async function panelMask(model: WrapModel, pixels: number): Promise<Buffer> {
  // Separate pipelines, because sharp applies chained operations in its own
  // fixed order rather than the order they are called in.
  const raw = { width: model.width, height: model.height, channels: 1 } as const;
  const alpha = await sharp(templatePath(model)).extractChannel("alpha").raw().toBuffer();
  const mask = await sharp(alpha, { raw })
    .blur({ sigma: pixels / 1.3, minAmplitude: 0.001 })
    .toColourspace("b-w")
    .raw()
    .toBuffer();
  if (mask.length !== alpha.length) throw new Error("expected a single-channel mask");
  for (let i = 0; i < mask.length; i++) mask[i] = mask[i]! >= 10 ? 255 : 0;
  return mask;
}

/**
 * How far paint bleeds past each panel outline, in pixels, so texture
 * filtering never samples the transparent gaps at panel edges.
 */
const BLEED = 1;

export function templatePath(model: WrapModel): string {
  return join(ROOT, "templates", model.id, "template.png");
}

export function toSvg(model: WrapModel, style: WrapStyle = STYLES[0]): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${model.width}" height="${model.height}" viewBox="0 0 ${model.width} ${model.height}">` +
    model.design(style) +
    `</svg>`
  );
}

/** Renders the design and cuts it to the template's panel shapes. */
export async function renderWrap(model: WrapModel, style: WrapStyle = STYLES[0]): Promise<Buffer> {
  const { width, height } = model;
  // Rasterize before resizing so sharp doesn't render the SVG directly at
  // 1x and skip supersampling the fine divider and tapered ends.
  const { data, info } = await sharp(Buffer.from(toSvg(model, style)), { density: 72 * 3 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return sharp(data, { raw: info })
    .resize(width, height, { kernel: "lanczos2" })
    .joinChannel(await panelMask(model, BLEED), { raw: { width, height, channels: 1 } })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
}
