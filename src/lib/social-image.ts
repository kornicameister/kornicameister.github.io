import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

/** The size of the default card (scripts/build-og.mjs). */
const CARD = { width: 1200, height: 630 };
/** Cropping a picture outside these ratios would cut away too much of it. */
const RATIO = { min: 1.7, max: 2.1 };

/**
 * The post's header image as a social preview, when that is safe: a raster image (link previews
 * do not take SVG) that is large enough and close to the shape of a card. Otherwise undefined.
 */
export async function socialImage(image: ImageMetadata, alt: string) {
  const ratio = image.width / image.height;
  if (
    image.format === 'svg' ||
    image.width < CARD.width ||
    image.height < CARD.height ||
    ratio < RATIO.min ||
    ratio > RATIO.max
  ) {
    return undefined;
  }
  const { src } = await getImage({
    src: image,
    ...CARD,
    fit: 'cover',
    // WebP is not taken everywhere; PNG keeps transparency, the rest becomes JPEG.
    format: image.format === 'png' ? 'png' : 'jpg',
  });
  return { src, ...CARD, alt };
}
