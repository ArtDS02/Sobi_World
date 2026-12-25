// Plaza helpers for the e2e tests (decision 025: nobody walks; a click on a door goes in): the game opens in the plaza.
import { expect, type Page } from '@playwright/test';

/** Opens a screen from the plaza's Menu popup. */
export async function openFromMenu(page: Page, name: string) {
  await page.locator('.plazabar__btn', { hasText: 'Menu' }).click();
  await page.locator('.menu-screen__item', { hasText: name }).click();
}

/** A point of the plaza (design px of its 1932 × 900 frame, which the canvas letterboxes) on the page. */
async function plazaPoint(page: Page, x: number, y: number) {
  const box = (await page.locator('.app__stage canvas').boundingBox())!;
  const zoom = Math.min(box.width / 1932, box.height / 900);
  return { x: box.x + box.width / 2 + (x - 966) * zoom, y: box.y + box.height / 2 + (y - 450) * zoom };
}

/** Clicks where a plaza object stands. */
export async function clickPlaza(page: Page, x: number, y: number) {
  const p = await plazaPoint(page, x, y);
  await page.mouse.click(p.x, p.y);
}

/** Moves the pointer over a plaza object. */
export async function hoverPlaza(page: Page, x: number, y: number) {
  const p = await plazaPoint(page, x, y);
  await page.mouse.move(p.x, p.y);
}

/**
 * A launch after time away: the plaza comes up with no "while you were away" screen on top. That screen is silent on
 * launch (src/app/start.ts); it only shows when a window that was already open comes back.
 */
export async function expectQuietLaunch(page: Page) {
  await expect(page.locator('.plazabar__dock')).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(2000); // the catch-up has run by now
  await expect(page.locator('.c-dialog', { hasText: 'Trong lúc bạn vắng mặt' })).toHaveCount(0);
}

/** From the plaza: into the farm by the dock. Resolves once the farm HUD is up. */
export async function enterFarm(page: Page) {
  await expect(page.locator('.plazabar__dock')).toBeVisible({ timeout: 30_000 });
  await page.locator('.plazabar__area--farm').click();
  await expect(page.locator('.app:not(.is-plaza)')).toBeVisible();
  await page.waitForTimeout(500);
}

/** The Areas' dock folds away (ui-update-01): opens it if it is folded, a no-op if it is already open (the Farm's tutorial opens it by itself). */
export async function openDock(page: Page) {
  const button = page.locator('.a-docktgl__open:visible');
  if ((await button.count()) > 0) await button.click();
  await expect(page.locator('.a-docktgl.is-open .a-dock').first()).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('.a-docktgl.is-fresh')).toHaveCount(0, { timeout: 5_000 }); // the slide is over
}
