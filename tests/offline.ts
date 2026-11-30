import type { Page } from '@playwright/test';

// 1x1 gray PNG served for every external image so renders never depend on the network.
const PLACEHOLDER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

// Keeps a page off the network. index.css imports Inter and Fira Code from Google Fonts with display=swap:
// a slow answer holds page.goto until it times out, and a late font moves text after a test has measured it.
// The font requests get an empty stylesheet, so the fallback fonts are the only fonts; every other
// request that is not to localhost gets the placeholder PNG.
export async function offline(page: Page): Promise<void> {
  await page.route(/^https?:\/\/(?!localhost)/, (route) => {
    const { hostname } = new URL(route.request().url());
    if (hostname === 'fonts.googleapis.com' || hostname === 'fonts.gstatic.com') {
      return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    }
    return route.fulfill({ contentType: 'image/png', body: PLACEHOLDER_PNG });
  });
}
