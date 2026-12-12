import { beforeAll, describe, expect, test } from "bun:test";
import sharp from "sharp";
import { COLORS } from "../src/livery.ts";
import { MODELS } from "../src/models/index.ts";
import { modelYPerformance2025 } from "../src/models/modely-2025-performance.ts";
import { MAX_BYTES, panelMask, renderWrap, STYLES, templatePath } from "../src/render.ts";

// Paint Shop requirements: https://github.com/teslamotors/custom-wraps#image-requirements
test("wrap filenames are distinct and Paint Shop compatible", () => {
  expect(new Set(STYLES.map((s) => s.filename)).size).toBe(STYLES.length);
  for (const { filename } of STYLES) expect(filename).toMatch(/^[A-Za-z0-9_\- ]{1,26}\.png$/);
});

describe.each(MODELS)("$name", (model) => {
  describe.each([...STYLES])("$filename", (style) => {
    let png: Buffer;
    beforeAll(async () => {
      png = await renderWrap(model, style);
    });

    test("meets the PNG size and resolution limits", async () => {
      const meta = await sharp(png).metadata();
      expect(meta.format).toBe("png");
      expect(meta.width).toBe(model.width);
      expect(meta.height).toBe(model.height);
      expect(meta.width).toBeGreaterThanOrEqual(512);
      expect(meta.width).toBeLessThanOrEqual(1024);
      expect(png.length).toBeLessThanOrEqual(MAX_BYTES);
    });

    test("paints every panel of the template and nothing far outside it", async () => {
      const [wrapAlpha, templateAlpha, outside] = await Promise.all([
        sharp(png).extractChannel("alpha").raw().toBuffer(),
        sharp(templatePath(model)).extractChannel("alpha").raw().toBuffer(),
        panelMask(model, 5),
      ]);
      let unpainted = 0;
      let stray = 0;
      for (let i = 0; i < templateAlpha.length; i++) {
        if (templateAlpha[i]! > 0 && wrapAlpha[i] !== 255) unpainted++;
        if (outside[i] === 0 && wrapAlpha[i] !== 0) stray++;
      }
      expect(unpainted).toBe(0);
      expect(stray).toBe(0);
    });

    if (model === modelYPerformance2025) {
      test("keeps the accents on the sides and lettering on the front doors", async () => {
        const pixels = await sharp(png).raw().toBuffer();
        const rgb = (hex: string) => parseInt(hex.slice(1), 16);
        const blue = rgb(COLORS.deepBlue);
        const pearl = rgb(COLORS.pearl);
        const accents = [new Set<number>(), new Set<number>()];
        let misplaced = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          if (!pixels[i + 3]) continue;
          const color = pixels.readUIntBE(i, 3);
          if (color === blue) continue;
          const x = (i / 4) % model.width;
          const y = Math.floor(i / 4 / model.width);
          // Only the rear quarters extend inward toward the glass.
          const onDoors = y >= 390 && y < 780 && (x <= 240 || x >= 780);
          const onQuarter = y >= 780 && y <= 935 && (x <= 268 || x >= 752);
          if (!onDoors && !onQuarter) misplaced++;
          if (color === pearl && y > 550) misplaced++;
          accents[x < model.width / 2 ? 0 : 1]!.add(color);
        }
        expect(misplaced).toBe(0);
        for (const colors of accents) {
          expect(colors.has(rgb(COLORS.warmRed))).toBe(true);
          expect(colors.has(rgb(COLORS.sunriseYellow))).toBe(true);
          expect(colors.has(pearl)).toBe(style.showWordmark);
        }
      });

      test("the sweep flares or tapers over both rear wheels", async () => {
        const pixels = await sharp(png).raw().toBuffer();
        const blue = parseInt(COLORS.deepBlue.slice(1), 16);
        // Compare a cross section of each rear door with one near the rear glass.
        for (const left of [0, model.width / 2]) {
          const span = (y: number) => {
            let width = 0;
            for (let x = left; x < left + model.width / 2; x++) {
              const offset = (y * model.width + x) * 4;
              if (pixels[offset + 3] && pixels.readUIntBE(offset, 3) !== blue) width++;
            }
            return width;
          };
          const door = span(676);
          const quarter = span(850);
          expect(door).toBeGreaterThan(0);
          expect(quarter).toBeGreaterThan(0);
          if (style.sweepShape === "flared") expect(quarter).toBeGreaterThan(door * 1.5);
          else expect(quarter).toBeLessThan(door);
        }
      });
    }
  });
});
