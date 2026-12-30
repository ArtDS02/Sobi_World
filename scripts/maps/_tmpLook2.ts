import { openBrowser } from '../anim-review/lib/session';
import { passFilms } from '../lib/passFilms';
const O = 'C:/Users/Admin/AppData/Local/Temp/claude/s/293513757068/scratchpad/look';
const { browser } = await openBrowser(true);
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
await page.goto(process.argv[2] + '?dev=1&phase=day&weather=sunny'); await passFilms(page);
await page.addStyleTag({ content: '.c-devtools{display:none!important}' });
await page.locator('.plazabar__dock').waitFor({ timeout: 90_000 }); await page.waitForTimeout(3000);
await page.mouse.move(1330, 470); await page.waitForTimeout(800); await page.screenshot({ path: `${O}/hover_farm.jpg`, type: 'jpeg', quality: 85 });
await page.mouse.move(800, 20);
for (const a of ['cloud', 'aquarium', 'garden']) {
  await page.locator(`.plazabar__area--${a}`).click(); await page.waitForTimeout(3800);
  console.log(a, await page.evaluate(`(() => {
    const out = [];
    for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
      if (r.width > 1000 && r.height > 500 && s.display !== 'none' && (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none' || s.opacity !== '1' || s.filter !== 'none' || s.mixBlendMode !== 'normal' || s.backdropFilter !== 'none')) out.push([e.className, s.backgroundColor, s.backgroundImage.slice(0, 60), s.opacity, s.filter, s.mixBlendMode].join(' | ')); }
    return out.join('\\n');
  })()`));
  await page.locator('button:visible', { hasText: 'Ra Sảnh' }).first().click(); await page.waitForTimeout(1500);
}
await browser.close();
