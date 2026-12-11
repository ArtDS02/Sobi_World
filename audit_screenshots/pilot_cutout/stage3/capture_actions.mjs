// Runs deterministic battle-event cases through the same stage and renderer as live combat.
export async function captureActions({ page, fx, frames, live, pause, metrics, id, boar, masksOnly }) {
  const foe = await page.locator('.adventure-ui__unit--enemy[data-unit]').first().getAttribute('data-unit');
  const target = page.locator('.adventure-ui__unit.is-aimable').first();
  const attack = page.getByRole('button', { name: /^Đánh thường/ }).first();
  const guard = page.locator('.adventure-ui__small').first();
  const only = new Set((process.env.SOBI_CAPTURE_ACTIONS ?? '').split(',').filter(Boolean));
  metrics.controls = {};
  if (!only.size && !masksOnly) {
    await live('live_guard', () => guard.click(), 1250);
    metrics.controls.guard = metrics.records.at(-1).samples.some(({ value }) => value.some((u) => u.clip === 'guard'));
    await pause(4700);
    await live('live_attack', async () => {
      await attack.click();
      await target.click();
    }, 1800);
    metrics.controls.attack = metrics.records.at(-1).samples.some(({ value }) => value.some((u) => u.clip === 'attack'));
    await pause(3600);
    await page.locator('.adventure-ui__tab.is-main').click();
    const skill = page.locator('.adventure-ui__card.is-skill:not([disabled])').first();
    metrics.liveSkill = await skill.locator('b').innerText();
    await live('live_skill', async () => {
      await skill.click();
      if (await page.locator('.adventure-ui__battle.is-aiming').isVisible()) {
        await page.locator('.adventure-ui__unit.is-aimable, .adventure-ui__target-side').first().click();
      }
    }, 2200);
    metrics.controls.skill = metrics.records.at(-1).samples.some(({ value }) => value.some((u) => u.clip?.startsWith('g_') || u.clip === 'cast'));
    await pause(3100);
  }

  const turn = (actor) => ({ type: 'turn', actor });
  const use = (actor, skillId = null, ultimate = false) => ({ type: 'use', actor, skillId, ultimate });
  const damage = (actor, target, mult = 1, crit = false) =>
    ({ type: 'damage', actor, target, amount: 5, crit, mult, skillId: null, absorbed: 0, element: null });
  const allyAttack = [turn(id), use(id), damage(id, foe)];
  const enemy = (evt) => [turn(foe), use(foe), evt];
  const spell = (skillId, ultimate = false) => [turn(id), use(id, skillId, ultimate), damage(id, foe)];
  const ally = (event) => [turn(id), event];
  const cases = [
    { name: 'idle', event: [], from: -80, ms: 900 },
    { name: 'enter', event: [], enter: true, from: -490, ms: 1050 },
    { name: 'attack', event: allyAttack, from: -125, ms: 1500 },
    { name: 'guard', event: [{ type: 'guard', actor: id }], from: -110, ms: 850 },
    { name: 'cast', event: spell('skill_tg_steel_slash'), forcePose: 'cast', from: -120, ms: 1950, expects: ['charge_up', 'cast'] },
    { name: 'support', event: [{ type: 'heal', actor: id, target: foe, amount: 5, skillId: null }], from: -120, ms: 1500 },
    { name: 'dodge', event: enemy({ type: 'miss', actor: foe, target: id, skillId: null }), reaction: true, ms: 950 },
    { name: 'hurt', event: enemy(damage(foe, id)), reaction: true, ms: 950 },
    { name: 'hurt_heavy', event: enemy(damage(foe, id, 1.5)), reaction: true, ms: 1050 },
    { name: 'hurt_crit', event: [...enemy(damage(foe, id, 1.5, true)), { type: 'status', actor: foe, target: id, status: 'poison', skillId: null }], reaction: true, ms: 1100 },
    { name: 'ko', event: [...enemy(damage(foe, id)), { type: 'defeat', target: id }], reaction: true, ms: 1550 },
    { name: 'revive', event: [...enemy(damage(foe, id)), { type: 'defeat', target: id }, turn('ally-healer'), { type: 'revive', target: id, amount: 30 }], reaction: true, spaceRevive: 1050, ms: 2400 },
    { name: 'heal', event: [{ type: 'heal', actor: 'ally-healer', target: id, amount: 5, skillId: null }], from: -120, ms: 1000 },
    { name: 'buff', event: [{ type: 'status', actor: id, target: id, status: 'shield', skillId: null }], from: -120, ms: 950 },
    { name: 'debuff', event: enemy({ type: 'status', actor: foe, target: id, status: 'poison', skillId: null }), reaction: true, ms: 1000 },
    { name: 'cleanse', event: [{ type: 'cleanse', actor: 'ally-healer', target: id, statuses: ['poison'] }], from: -120, ms: 880 },
    { name: 'resist', event: [{ type: 'resist', actor: foe, target: id, status: 'poison' }], from: -120, ms: 880 },
    { name: 'stunned', event: ally({ type: 'skip', actor: id, reason: 'stun' }), statuses: ['stun'], from: -120, ms: 850 },
    { name: 'frozen', event: ally({ type: 'skip', actor: id, reason: 'freeze' }), statuses: ['freeze'], from: -120, ms: 850 },
    { name: 'victory', event: [...allyAttack, { type: 'end', outcome: 'win' }], from: 720, ms: 1500 },
    { name: 'ultimate', event: spell(boar ? 'skill_ult_mm' : 'skill_ult_tg', true), from: -100, ms: boar ? 3900 : 2250, expects: ['charge_up', 'ultimate'] },
    ...Object.entries({
      shoot: 'skill_tg_steel_slash',
      charge: 'skill_tg_armor_break',
      lash: 'skill_dm_night_net',
      roar: 'skill_hg_lava',
      slam: 'skill_qs_quake',
      summon_ground: 'skill_qs_rock_smash',
      summon_sky: 'skill_hg_inferno_hammer',
      channel: 'skill_nh_tide_song',
      brace: 'skill_qs_stone_skin',
    }).map(([name, skillId]) => ({ name: 'g_' + name, event: spell(skillId), from: -90, ms: boar && name === 'summon_sky' ? 2700 : 2150 })),
  ];

  const selected = only.size ? cases.filter(({ name }) => only.has(name)) : cases;
  metrics.expectedClips = Object.fromEntries(selected.map((c) => [c.name, c.expects ?? [c.name]]));
  await fx(() => window.__sobiFx.freeze());
  for (const c of selected) {
    const i = cases.indexOf(c);
    await fx(async ({ i, c, id, foe }) => {
      const { stepMotion } = await import('/src/areas/adventure/ui/battleMotion.ts');
      const stage = window.__sobiFx;
      const battle = { seed: 11, counter: i, combatants: [
        { id, hp: 100, side: 'ally', element: 'EARTH' },
        { id: foe, hp: 100, side: 'enemy', element: 'DARK' },
        { id: 'ally-healer', hp: 100, side: 'ally', element: 'WATER' },
      ] };
      const motion = stepMotion(battle, c.event);
      if (c.forcePose) Object.assign(motion.beats[0], { pose: c.forcePose, skillId: null, delivery: 'projectile', circle: true, cast: 150 });
      const hitAt = motion.reactions.find((r) => r.unit === id)?.at ?? 0;
      if (c.spaceRevive) {
        const revive = motion.marks.find((m) => m.kind === 'revive');
        if (revive) {
          const old = revive.at;
          revive.at = hitAt + c.spaceRevive;
          motion.reactions.find((r) => r.kind === 'heal' && r.at === old).at = revive.at;
        }
      }
      const from = c.reaction ? hitAt - 135 : c.from;
      stage.cutoutReplay({ id, from, statuses: c.statuses ?? [], step: {
        key: 'cutout-action-' + i, at: 0, motion,
        enter: !!c.enter, shown: from, fresh: true,
        fx: { floaters: [], banner: null, shake: false, shakeAt: 0 },
      } });
    }, { i, c, id, foe });
    await frames(c.name, Math.ceil(c.ms / 50), 50, id, true);
    const row = metrics.records.at(-1);
    console.log(c.name, [...new Set(row.samples.map((s) => s.clip))].join(','), row.samples.length);
  }
  await fx(() => { window.__sobiFx.cutoutReplay(null); window.__sobiFx.resume(); });
  await pause(600);
  if ((!only.size && !masksOnly) || only.has('flee')) {
    await live('flee', () => page.locator('.adventure-ui__small').last().click(), 1250);
    metrics.controls.flee = metrics.records.at(-1).samples.some(({ value }) => value.some((u) => u.clip === 'flee'));
  }
}
