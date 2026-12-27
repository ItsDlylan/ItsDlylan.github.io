import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';

const themes = ['ascii', 'ride', 'canvas', 'beat', 'foil', 'log'];
const preview = process.env.PREVIEW === '1';
const theme = readFileSync('./src/data/site.ts', 'utf8').match(/theme: '(\w+)'/)[1];
if (!themes.includes(theme)) throw new Error(`Unknown theme "${theme}" in src/data/site.ts`);

/** The live site is one theme at the root. The preview has all of them under /v/. Only the themes in use are bundled. */
const themeRoutes = {
  name: 'theme-routes',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      for (const [t, base] of preview ? themes.map((t) => [t, `/v/${t}`]) : [[theme, '']]) {
        injectRoute({ pattern: base || '/', entrypoint: `./src/themes/${t}/home.astro` });
        injectRoute({ pattern: `${base}/blog/[slug]`, entrypoint: `./src/themes/${t}/post.astro` });
      }
      injectRoute({ pattern: preview ? '/v/[theme]/cards/[card].png' : '/cards/[card].png', entrypoint: './src/routes/card.png.ts' });
      if (preview) injectRoute({ pattern: '/', entrypoint: './src/routes/preview.astro' });
    },
  },
};

export default defineConfig({
  site: 'https://itsdlylan.github.io',
  integrations: [themeRoutes],
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { themes: { light: 'github-light', dark: 'github-dark-default' } } },
});
