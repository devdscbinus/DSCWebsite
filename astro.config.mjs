// @ts-check
import cloudflare from '@astrojs/cloudflare';
import { defineConfig, fontProviders } from 'astro/config';

// Unicode ranges copied from the DSC BINUS design system's tokens.json (type.fonts).
/** @type {[string, ...string[]]} */
const LATIN = [
  'U+0000-00FF',
  'U+0131',
  'U+0152-0153',
  'U+02BB-02BC',
  'U+02C6',
  'U+02DA',
  'U+02DC',
  'U+0304',
  'U+0308',
  'U+0329',
  'U+2000-206F',
  'U+20AC',
  'U+2122',
  'U+2191',
  'U+2193',
  'U+2212',
  'U+2215',
  'U+FEFF',
  'U+FFFD',
];
/** @type {[string, ...string[]]} */
const LATIN_EXT = [
  'U+0100-02BA',
  'U+02BD-02C5',
  'U+02C7-02CC',
  'U+02CE-02D7',
  'U+02DD-02FF',
  'U+0304',
  'U+0308',
  'U+0329',
  'U+1D00-1DBF',
  'U+1E00-1E9F',
  'U+1EF2-1EFF',
  'U+2020',
  'U+20A0-20AB',
  'U+20AD-20C0',
  'U+2113',
  'U+2C60-2C7F',
  'U+A720-A7FF',
];

export default defineConfig({
  // Production URL from the SITE_URL build variable (Workers Builds; docs/DEPLOY-SETUP.md):
  // the workers.dev URL until launch, then the club domain, with no code change.
  // It drives canonical URLs, absolute OG image URLs, JSON-LD, robots.txt and the sitemap.
  // Unset (local and CI builds) → a placeholder, so those tags still render.
  site: process.env.SITE_URL || 'https://example.com',
  // Static pages; only routes with `prerender = false` (src/pages/api/contact.ts) run as Worker code.
  output: 'static',
  adapter: cloudflare({
    // Optimize images at build time (sharp) and serve them as static assets; no Cloudflare Images binding.
    imageService: 'compile',
    // Prerender in Node: content.config.ts reads the file system to check relations.
    prerenderEnvironment: 'node',
  }),
  // No sessions, so the adapter provisions no KV namespace.
  session: false,
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Space Grotesk',
      cssVariable: '--font-sans',
      fallbacks: ['system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      options: {
        variants: [
          {
            weight: '300 700',
            style: 'normal',
            unicodeRange: LATIN,
            src: ['./src/assets/fonts/SpaceGrotesk-latin-wght-normal.woff2'],
          },
          {
            weight: '300 700',
            style: 'normal',
            unicodeRange: LATIN_EXT,
            src: ['./src/assets/fonts/SpaceGrotesk-latin-ext-wght-normal.woff2'],
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      fallbacks: ['ui-monospace', 'SF Mono', 'Menlo', 'Consolas', 'monospace'],
      options: {
        variants: [
          {
            weight: '100 800',
            style: 'normal',
            unicodeRange: LATIN,
            src: ['./src/assets/fonts/JetBrainsMono-latin-wght.woff2'],
          },
          {
            weight: '100 800',
            style: 'normal',
            unicodeRange: LATIN_EXT,
            src: ['./src/assets/fonts/JetBrainsMono-latin-ext-wght.woff2'],
          },
        ],
      },
    },
  ],
});
