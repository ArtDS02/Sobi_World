// Puts away the area's tip box (exploreView.ts), which lies over the middle of the picture the first time a map is seen.
import type { Page } from '@playwright/test';

/** Presses the tip's own button until no tip is left. The box may come a moment after the map. */
export async function closeTips(page: Page) {
  for (let quiet = 0; quiet < 3; ) {
    const pressed = await page.evaluate("(() => { const b = document.querySelector('.adventure-explore__event.is-tip button'); b?.click(); return !!b; })()");
    quiet = pressed ? 0 : quiet + 1;
    await page.waitForTimeout(250);
  }
}
