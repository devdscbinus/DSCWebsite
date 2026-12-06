// Open Graph image for an entry with `ogImage` and/or `cover`: ogImage → cover (cropped
// to a 1200×630 JPG at build time) → the `site` default. Pure picking is in ./seo.ts.
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { getSite } from './content';
import { pickOgImage, type OgImage } from './seo';

export async function entryOgImage(data: {
  ogImage?: string;
  ogImageAlt?: string;
  cover?: ImageMetadata;
  coverAlt?: string;
}): Promise<OgImage | undefined> {
  const site = await getSite();
  const coverOg = data.cover
    ? await getImage({ src: data.cover, width: 1200, height: 630, format: 'jpg', fit: 'cover' })
    : undefined;
  return pickOgImage({
    ogImage: data.ogImage,
    ogImageAlt: data.ogImageAlt,
    cover: coverOg ? { src: coverOg.src, alt: data.coverAlt } : undefined,
    siteDefault: site.defaultOgImage,
    siteDefaultAlt: site.defaultOgImageAlt,
  });
}
