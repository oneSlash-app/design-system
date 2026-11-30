// Snapshots are macOS Chromium, 1024x768 @1x; regenerate on the same platform. Local gate, not run in CI.
// Verify: npm run test:visual | Update: npm run test:visual:update (needs npm run build-storybook first).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { offline } from './offline';

const indexPath = path.resolve(__dirname, '..', 'storybook-static', 'index.json');
if (!fs.existsSync(indexPath)) {
  throw new Error(`${indexPath} not found. Run "npm run build-storybook" first.`);
}

type Entry = { id: string; type: string; tags?: string[] };
const index = JSON.parse(fs.readFileSync(indexPath, 'utf8')) as { entries: Record<string, Entry> };
// Stories tagged test-only exist for tests/interactions.spec.ts and have no snapshot
const stories = Object.values(index.entries).filter((e) => e.type === 'story' && !e.tags?.includes('test-only'));

// Stories tagged phone are shot at a phone's width instead; stories tagged shell at both widths
// and stories tagged tablet at 768px
const shots = stories.flatMap(({ id, tags }) => [
  { id, size: tags?.includes('phone') ? { width: 375, height: 812 } : tags?.includes('tablet') ? { width: 768, height: 768 } : null, suffix: '' },
  ...(tags?.includes('shell') ? [{ id, size: { width: 375, height: 812 }, suffix: '-375' }] : []),
]);

for (const { id, size, suffix } of shots) {
  for (const mode of ['light', 'dark']) {
    test(`${id} ${mode}${suffix ? ` ${suffix.slice(1)}` : ''}`, async ({ page }) => {
      if (size) await page.setViewportSize(size);
      // Stories build dates from new Date(); pin the clock so absolute times are stable.
      await page.clock.setFixedTime(new Date('2025-01-15T12:00:00Z'));
      await offline(page);
      await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${mode}`);
      // Alert flips its classes from a timeout after mount and Modal from a layout effect, so a CSS transition can start after any wait
      // and leave the page on a different composited layer, which moves antialiased corners by one shade.
      // Turning transitions off makes the final state the only state.
      await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
      await page.waitForFunction(() => !!document.querySelector('#storybook-root')?.firstElementChild);
      // Tests run offline with fallback fonts only (tests/offline.ts), so this resolves at once. It stays for when the fonts are served.
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() =>
        Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => {}))),
      );
      // Some parts start their motion a moment after mount (Alert flips its classes from a timeout,
      // Modal from a layout effect), so one pass can miss a transition that begins later. Finish animations frame by
      // frame until three frames in a row have none left to finish and nothing has moved. A story's play function
      // can open a Popover after mount, and Popper places it a frame later, so a box that still moves is not settled.
      const quiet = await page.evaluate(async () => {
        const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const boxes = () =>
          Array.from(document.querySelectorAll('#storybook-root *, body > [data-popper-placement], body > [data-popper-placement] *'))
            .map((el) => { const r = el.getBoundingClientRect(); return `${r.x},${r.y},${r.width},${r.height}`; })
            .join(';');
        let last = boxes();
        let quiet = 0;
        for (let i = 0; i < 60 && quiet < 3; i++) {
          let active = 0;
          document.getAnimations().forEach((a) => {
            try {
              if ((a.effect as AnimationEffect | null)?.getTiming().iterations === Infinity) {
                a.pause();
                a.currentTime = 0;
              } else if (a.playState !== 'finished') {
                active++;
                a.finish();
              }
            } catch {}
          });
          const now = boxes();
          quiet = active || now !== last ? 0 : quiet + 1;
          last = now;
          await frame();
          await new Promise((r) => setTimeout(r, 20));
        }
        return quiet;
      });
      // A story still moving after 60 passes fails here, so its snapshot is never of a frame in between
      expect(quiet, `${id} ${mode}${suffix} was still moving after 60 passes`).toBe(3);
      await expect(page).toHaveScreenshot(`${id}-${mode}${suffix}.png`);
    });
  }
}
