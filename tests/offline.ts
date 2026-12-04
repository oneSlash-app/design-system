import type { Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// 1x1 gray PNG served for every external image so renders never depend on the network.
const PLACEHOLDER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

// index.css imports Inter and Fira Code from Google Fonts. The same faces come from the @fontsource
// packages in node_modules, so tests render the real fonts with no network.
const FONTS = path.resolve(__dirname, '..', 'node_modules', '@fontsource');
const FONT_HOST = 'https://fonts.gstatic.com/fontsource/';

// Builds the stylesheet Google would send for a css2 URL: each family at each weight it asks for
// ('family=Inter:wght@400&family=Fira+Code:wght@300;400'), with the same subsets and unicode ranges.
function fontCss(url: URL): string {
  return url.searchParams
    .getAll('family')
    .flatMap((spec) => {
      const [name, axes = 'wght@400'] = spec.split(':');
      const dir = name.toLowerCase().replace(/\s+/g, '-');
      return axes
        .replace(/^wght@/, '')
        .split(';')
        .map((weight) =>
          fs
            .readFileSync(path.join(FONTS, dir, `${weight}.css`), 'utf8')
            // woff2 only, from the fake host, so the route below serves the file
            .replace(/url\(\.\/files\/([^)]+\.woff2)\) format\('woff2'\), url\([^)]+\) format\('woff'\)/g, `url(${FONT_HOST}${dir}/$1) format('woff2')`),
        );
    })
    .join('\n');
}

// Keeps a page off the network. Fonts come from node_modules (above); every other request that is
// not to localhost gets the placeholder PNG.
export async function offline(page: Page): Promise<void> {
  await page.route(/^https?:\/\/(?!localhost)/, (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === 'fonts.googleapis.com') {
      return route.fulfill({ status: 200, contentType: 'text/css', body: fontCss(url) });
    }
    if (url.href.startsWith(FONT_HOST)) {
      const [dir, file] = url.href.slice(FONT_HOST.length).split('/');
      return route.fulfill({ status: 200, contentType: 'font/woff2', body: fs.readFileSync(path.join(FONTS, dir, 'files', file)) });
    }
    return route.fulfill({ contentType: 'image/png', body: PLACEHOLDER_PNG });
  });
}
