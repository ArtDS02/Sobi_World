const oldRig = ['skin', 'skin_attack', 'skin_cast', 'skin_hurt', 'skin_ko', 'skin_victory']
  .map((name) => 'rig_pig_boar_' + name);
const cutout = 'rig_pig_boar_cutout';
const MiB = 1024 * 1024;
const durationMs = 10_000;

async function memory(app, cdp) {
  const electron = await app.evaluate(({ app, BrowserWindow }) => {
    const rendererPid = BrowserWindow.getAllWindows()[0].webContents.getOSProcessId();
    return app.getAppMetrics().map(({ pid, type, memory }) => ({ pid, type, renderer: pid === rendererPid, memory }));
  });
  const heap = await cdp.send('Runtime.getHeapUsage');
  return { electron, heap };
}

export async function benchmarkBoar({ app, page, fx, variant, openAdventure, pause }) {
  await page.bringToFront();
  const cdp = await page.context().newCDPSession(page);
  const measure = () => memory(app, cdp);
  const mode = variant === 'before' ? 'legacy' : 'cutout';
  await openAdventure();
  await pause(800);
  const baseline = await measure();
  await fx(() => {
    performance.setResourceTimingBufferSize(5000);
    performance.clearResourceTimings();
  });
  await page.getByRole('button', { name: 'Vào Vết Nứt' }).first().evaluate((el) => {
    window.__sobiFx.cutoutLoadProbe('pig_boar');
    el.click();
  });
  await pause(1200);
  if (!(await page.locator('.adventure-ui__battle').isVisible())) {
    await page.getByRole('button', { name: /^Lên tầng/ }).first().evaluate((el) => {
      window.__sobiFx.cutoutLoadProbe('pig_boar');
      el.click();
    });
  }
  await page.locator('.adventure-ui__battle').waitFor({ timeout: 25000 });
  await page.getByRole('button', { name: /^Đánh thường/ }).first().waitFor({ timeout: 38000 });
  await pause(2200);
  const loaded = await measure();
  const entry = await fx(() => window.__sobiFx.cutoutLoadProbe());
  if (entry?.modes[mode] === undefined || entry.firstBattle === null) throw new Error('Expected renderer never drew: ' + mode);

  const commands = [
    ['guard', async () => page.locator('.adventure-ui__small').first()],
    ['attack', async () => {
      await page.getByRole('button', { name: /^Đánh thường/ }).first().click();
      return page.locator('.adventure-ui__unit.is-aimable button.adv-reticle').first();
    }],
    ['skill', async () => {
      await page.locator('.adventure-ui__tab.is-main').click();
      await page.locator('.adventure-ui__card.is-skill:not([disabled])').filter({ hasText: 'Gai Độc' }).first().click();
      return page.locator('.adventure-ui__unit.is-aimable button.adv-reticle, button.adv-reticle--side').first();
    }],
  ];

  const actions = [];
  for (const [name, select] of commands) {
    const button = await select();
    await button.waitFor({ state: 'visible' });
    const previousKey = await fx(async () => (await import('/src/areas/adventure/ui/battleFxView.ts')).playingStep().key);
    const frames = await button.evaluate((el, ms) => {
      const recording = window.__sobiFx.cutoutFps(ms, true);
      el.click();
      return recording;
    }, durationMs);
    const state = await fx(async () => {
      const { playingStep, stepRemaining } = await import('/src/areas/adventure/ui/battleFxView.ts');
      const deadline = performance.now() + 12_000;
      while (stepRemaining() > 0 && performance.now() < deadline) {
        await new Promise((done) => setTimeout(done, 30));
      }
      const step = playingStep();
      const actors = [...document.querySelectorAll('.adventure-ui__unit[data-unit]')]
        .map(({ dataset, innerText }) => ({ id: dataset.unit, art: dataset.art, label: innerText }));
      return { key: step.key, motion: step.motion, remaining: stepRemaining(), actors };
    });
    if (state.key === previousKey || !state.motion.beats.length || state.remaining > 0) {
      throw new Error('Command did not finish: ' + name + ' (' + state.remaining + ' ms left)');
    }
    actions.push({ name, frames, state, memory: await measure() });
  }
  const resident = await fx(() => window.__sobiFx.cutoutLoadProbe());
  const requests = await fx(() => performance.getEntriesByType('resource')
    .filter((e) => /\/rig_pig_boar_(skin|cutout)/.test(e.name))
    .map(({ name, startTime, responseEnd, transferSize, decodedBodySize }) => ({ name: new URL(name).pathname, startTime, responseEnd, transferSize, decodedBodySize })));
  const resourceKeys = [...oldRig, cutout];
  const textures = await fx(async (keys) => {
    const response = await fetch('/assets/manifest/assets.json');
    const manifest = await response.json();
    return Object.values(manifest).filter(Array.isArray).flat().filter((row) => keys.includes(row.id));
  }, resourceKeys);
  const { readFileSync } = await import('node:fs');
  const textureRows = textures.filter((t) => resident.textures.includes(t.id)).map(({ id, asset }) => {
    const png = readFileSync('public/assets/' + asset);
    const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
    return { id, width, height, pngBytes: png.length, rgbaMiB: width * height * 4 / MiB };
  });
  const legacyPresent = oldRig.filter((key) => resident.textures.includes(key));
  if (process.env.SOBI_BENCH_ATLAS_ONLY === '1') {
    const expected = mode === 'cutout' ? [cutout] : oldRig;
    const requested = [...new Set(requests.map(({ name }) => new URL(name, 'http://localhost').pathname.split('/').at(-1).replace(/\.png$/, '')))];
    const exact = (keys) => keys.length === expected.length && expected.every((key) => keys.includes(key));
    if (!exact(resident.textures) || !exact(Object.keys(entry.textureTimes)) || !exact(requested)) {
      throw new Error('Unexpected cold-load texture set in ' + mode + ': ' + JSON.stringify({ resident: resident.textures, requested, entry: Object.keys(entry.textureTimes) }));
    }
  }
  return { mode, durationMs, entry, baseline, loaded, actions, resident, requests, textureRows, legacyPresent, cutoutPresent: resident.textures.includes(cutout) };
}
