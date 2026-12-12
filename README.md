# Southwest wraps for Model Y Performance

Two digital wraps for the **2025+ Model Y Performance**, inspired by the Southwest 737 Heart livery.
Red and gold bands with a fine silver divider sweep up over each rear wheel.
The hood, mirrors, liftgate and bumpers stay deep blue.

## Stripes only

[Download Southwest_Stripes.png](wraps/modely-2025-performance/Southwest_Stripes.png) for a slim sweep that tapers
above the taillight, with no lettering.

![Stripes only on a Model Y Performance, seen from the side, front and rear](previews/modely-2025-performance-stripes.jpg)

## With the Southwest wordmark

[Download Southwest_Heart.png](wraps/modely-2025-performance/Southwest_Heart.png) for a sweep inspired by the 737's tail.
It starts beneath the small pearl-white wordmark on each front door and fans out toward the rear glass,
with a broad red band and a fine silver outline.

![Southwest lettering on a Model Y Performance, seen from the side, front and rear](previews/modely-2025-performance.jpg)

## Install a wrap

Use the 1024 × 1024 PNG for [Tesla Paint Shop](https://github.com/teslamotors/custom-wraps#how-to-use-custom-wraps).
The images above are 3D previews. Colors and reflections may differ on the car's display.

- In the Tesla app (v4.59.0+), open **Creations → Wrap → Upload** and select the PNG.
- For USB, copy the PNG to a `Wraps` folder at the root of an exFAT, FAT32/MS-DOS FAT, ext3 or ext4 drive.
  The drive must be free of map and firmware updates.

In the car, open **Toybox → Paint Shop → Wraps**. To preview either design first, drop the PNG into the
[Model Y Performance editor](https://tesla-wrap.design/editor/modely-2025-performance).

## Development

The generator draws the design as SVG in Tesla template coordinates. It rasterizes at 3× resolution to smooth
the fine lines, then downsamples and masks the artwork to the vehicle panels.

```bash
bun install
bun run build      # render both PNGs into wraps/<model>/
bun test           # check the wraps against Paint Shop's requirements
bun run lint && bun run typecheck && bun run format:check
```

- `src/livery.ts` contains the palette, wordmark placement and stripe drawing functions.
- `src/models/` holds each vehicle's panel layout. The Model Y uses separate offsets for the two doors and rear quarter.
- `templates/` contains Tesla's templates. To add one, run `bun run fetch-templates <id>` with a folder name from
  [teslamotors/custom-wraps](https://github.com/teslamotors/custom-wraps).

## Credits

- Vehicle template from [Tesla](https://github.com/teslamotors/custom-wraps/tree/master/modely-2025-performance).
- 3D previews rendered locally in Blender with the Model Y Performance mesh from [Tesla Wrap Gallery](https://teslawrapgallery.com/visualizer/).
- Wordmark from the [2014 Southwest Airlines logo](https://commons.wikimedia.org/wiki/File:Southwest_Airlines_logo_2014.svg)
  on Wikimedia Commons.

This is an unofficial fan project. Southwest Airlines Co. and Tesla, Inc. have no affiliation with it.
The Southwest wordmark is a trademark of Southwest Airlines Co.
