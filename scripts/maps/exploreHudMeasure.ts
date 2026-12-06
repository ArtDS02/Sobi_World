// The measuring script exploreHudShots.ts runs inside the page (a string: these scripts have no DOM types). It follows
// docs/agent-loop/explore-hud-minimal/design.md §A: the fixed HUD cells are the visible children of `.adventure-ui__hud`, of
// `.adventure-explore` (not `__prompt`, `__event`, `__map`) and the guide's bell and NPC; the dev bar, bubbles and chips do not count.
// `hudShare` / `shareTop`: percent of the frame (1600 x 900 unless the run set --size) the union of those boxes covers (4 px grid); `centerHits`: how many
// boxes touch the middle 60% (1600 x 900: x 320-1280, y 180-720). `edges`: each cluster's distance to the frame's four sides (negative = cut).
export const MEASURE = `(() => {
  const CELL = 4;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const shown = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  const one = (sel) => { const e = document.querySelector(sel); return e && shown(e) ? e : null; };
  const kids = (sel, skip) => [...document.querySelectorAll(sel)].filter((e) => shown(e) && !skip.some((c) => e.classList.contains(c)));
  const fixed = [
    ...kids('.adventure-ui__hud .adventure-ui__inner > *', []),
    ...kids('.adventure-explore > *:not(.adventure-explore__hint)', ['adventure-explore__event', 'adventure-explore__map']),
    ...kids('.adventure-explore__hint > *', ['adventure-explore__prompt']),
    ...kids('.guide .notices__bell, .guide .npc-button', []),
  ];
  const cover = (els) => {
    const cells = new Set();
    for (const e of els) {
      const r = e.getBoundingClientRect();
      for (let x = Math.max(0, Math.floor(r.left / CELL)); x < Math.min(W / CELL, Math.ceil(r.right / CELL)); x += 1)
        for (let y = Math.max(0, Math.floor(r.top / CELL)); y < Math.min(H / CELL, Math.ceil(r.bottom / CELL)); y += 1) cells.add(x * 1000 + y);
    }
    return +((cells.size * CELL * CELL * 100) / (W * H)).toFixed(2);
  };
  const touchesMiddle = (e) => { const r = e.getBoundingClientRect(); return r.right > W * 0.2 && r.left < W * 0.8 && r.bottom > H * 0.2 && r.top < H * 0.8; };
  const sel = {
    top: '.adventure-explore__top', where: '.adventure-explore__where', level: '.adventure-explore__level', pills: '.adventure-ui__hud .a-hud__pills', nav: '.adventure-ui__hud .a-hud__nav',
    chip: '.adventure-ui__coin-chip.is-on', prompt: '.adventure-explore__prompt', hint: '.adventure-explore__hint', event: '.adventure-explore__event', map: '.adventure-explore__map',
    bell: '.guide .notices__bell', npc: '.guide .npc-button', members: '.adventure-explore__dot',
    buttons: '.adventure-explore__buttons', quick: '.adventure-explore__btn[aria-pressed]', mini: '.adventure-explore__mini', menu: '.adventure-explore__menu', menuBtn: '.adventure-explore__btn[aria-haspopup]',
    keys: '.adventure-explore__keys', tip: '.adventure-explore__event.is-tip', dev: '.c-devtools', fold: '.c-devtools__fold', meDot: '.adventure-explore__mini .adventure-mini__me',
  };
  const rects = {};
  for (const [k, s] of Object.entries(sel)) { const e = one(s); rects[k] = e ? box(e) : null; }
  const glassOf = (s) => {
    const e = one(s);
    if (!e) return null;
    const cs = getComputedStyle(e);
    const m = (cs.backgroundColor.match(/[\\d.]+/g) || []).map(Number);
    return { bg: cs.backgroundColor, alpha: m.length > 3 ? m[3] : 1, lum: +((0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255).toFixed(3), color: cs.color };
  };
  const top = one(sel.top);
  const edge = (s) => { const e = one(s); if (!e) return null; const r = e.getBoundingClientRect(); return { left: +r.left.toFixed(1), top: +r.top.toFixed(1), right: +(W - r.right).toFixed(1), bottom: +(H - r.bottom).toFixed(1) }; };
  return {
    frame: { w: W, h: H },
    edges: { top: edge(sel.top), where: edge(sel.where), mini: edge(sel.mini), menu: edge(sel.menu), hint: edge(sel.hint), npc: edge(sel.npc), bell: edge(sel.bell), chip: edge(sel.chip) },
    rects,
    hudShare: cover(fixed),
    shareTop: top ? cover([top]) : 0,
    // The team and the compass (and the bell beside it): what the share ceilings of B2 name; the hint and the NPC are the next unit's.
    shareTeamRight: cover(fixed.filter((e) => ['adventure-explore__top', 'adventure-explore__where', 'notices__bell'].some((c) => e.classList.contains(c)))),
    centerHits: fixed.filter(touchesMiddle).length,
    fixed: fixed.map((e) => (e.className && typeof e.className === 'string' ? e.className.split(' ')[0] : e.tagName)),
    glass: { top: glassOf(sel.top), where: glassOf(sel.where), chip: glassOf(sel.chip), menu: glassOf(sel.menu), keys: glassOf(sel.keys), prompt: glassOf(sel.prompt), fold: glassOf(sel.fold), tipOk: glassOf('.adventure-explore__event.is-tip .c-button') },
    // The space between the bell and the compass on its right (px; >= 8 wanted).
    bellGap: rects.bell && rects.where ? +(rects.where.x - (rects.bell.x + rects.bell.w)).toFixed(1) : null,
    quick: (() => { const q = one(sel.quick); return q ? { pressed: q.getAttribute('aria-pressed'), border: getComputedStyle(q).borderTopColor, badge: q.querySelector('.adventure-explore__badge')?.textContent ?? null } : null; })(),
    menuState: (() => { const b = one(sel.menuBtn); return b ? { expanded: b.getAttribute('aria-expanded'), haspopup: b.getAttribute('aria-haspopup'), role: document.querySelector(sel.menu)?.getAttribute('role') ?? null, items: [...document.querySelectorAll('.adventure-explore__menu [role=menuitem]')].map((i) => i.textContent) } : null; })(),
    // U3: the words that come and go, the guide's face, the dev bar, and the small fixes of the right corner (dot, fog, type sizes).
    npcInfo: (() => { const e = one(sel.npc); return e ? { cls: e.className, title: e.getAttribute('title'), aria: e.getAttribute('aria-label'), news: e.querySelector('.npc-button__news')?.textContent ?? null, name: !!e.querySelector('.npc-button__name'), radius: getComputedStyle(e).borderRadius } : null; })(),
    devBars: document.querySelectorAll('.c-devtools').length,
    eventCard: (() => { const e = document.querySelector('.adventure-explore__event:not(.is-tip)'); return e ? { rect: box(e), bg: getComputedStyle(e).backgroundColor } : null; })(),
    fonts: (() => { const f = (s) => { const e = one(s); return e ? parseFloat(getComputedStyle(e).fontSize) : null; }; return { name: f('.adventure-explore__name'), pct: f('.adventure-explore__pct'), badge: f('.adventure-explore__badge') }; })(),
    miniDot: (() => { const d = one(sel.meDot); if (!d) return null; const cs = getComputedStyle(d); const mini = document.querySelector('.adventure-explore__mini'); const fog = [...document.querySelectorAll('.adventure-explore__mini .adventure-mini i')].find((i) => i.style.background.includes('74, 68, 104') || i.style.background.includes('#4a4468')); const sc = new DOMMatrix(cs.transform).a || 1; return { w: +(d.getBoundingClientRect().width).toFixed(1), h: +(d.getBoundingClientRect().height).toFixed(1), scale: +sc.toFixed(2), border: cs.borderTopColor + ' ' + cs.borderTopWidth, fog: fog ? fog.style.background : null, glass: mini ? getComputedStyle(mini).backgroundColor : null }; })(),
    // U5: how the clusters stand (opacity, pointer, class, tween length, layout size before the size setting scales them) and the host's state classes.
    u5: (() => { const g = (s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e); return { opacity: +cs.opacity, pe: cs.pointerEvents, cls: e.className, td: cs.transitionDuration, ow: e.offsetWidth, oh: e.offsetHeight, vis: cs.visibility }; }; return { top: g(sel.top), where: g(sel.where), chip: g('.adventure-ui__coin-chip'), event: g('.adventure-explore__event:not(.is-tip)'), bubble: g('.adventure-ui__bubble'), mini: g(sel.mini), host: document.querySelector('.adventure-ui')?.className ?? null, hudScale: document.documentElement.dataset.hudScale ?? null }; })(),
    navCount: document.querySelectorAll('.adventure-ui__hud .a-hud__nav').length,
    pills: document.querySelectorAll('.a-hud__pills').length,
    members: [...document.querySelectorAll('.adventure-explore__dot')].map((e) => ({ cls: e.className, aria: e.getAttribute('aria-label'), rect: box(e) })),
  };
})()`;

/** U4: what the bubble over the thing in reach is, in page px: the words, the box, the anchor it was placed on, the leader's frame (shares of the canvas -> px) and the pill's words. */
export const FOCUS_MEASURE = `(() => {
  const b = document.querySelector('.adventure-ui__bubble');
  const layer = document.querySelector('.adventure-ui__fx');
  const pill = document.querySelector('.adventure-explore__prompt');
  const canvas = document.querySelector('.app__stage canvas') || document.querySelector('canvas');
  const host = document.querySelector('.adventure-ui');
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  const bb = box(b), cv = box(canvas);
  const on = !!b && b.classList.contains('is-on') && getComputedStyle(b).visibility !== 'hidden' && Number(getComputedStyle(b).opacity) > 0.5;
  const parts = layer && layer.dataset.leader ? layer.dataset.leader.split(',').map(Number) : null;
  const leader = parts && cv ? { x: +(cv.x + parts[0] * cv.w).toFixed(1), y: +(cv.y + parts[1] * cv.h).toFixed(1), w: +(parts[2] * cv.w).toFixed(1), h: +(parts[3] * cv.h).toFixed(1) } : null;
  const hit = bb && leader ? Math.max(0, Math.min(bb.x + bb.w, leader.x + leader.w) - Math.max(bb.x, leader.x)) * Math.max(0, Math.min(bb.y + bb.h, leader.y + leader.h) - Math.max(bb.y, leader.y)) : null;
  const ax = b && b.dataset.x ? Number(b.dataset.x) : null;
  const ay = b && b.dataset.y ? Number(b.dataset.y) : null;
  const glass = (() => { if (!b) return null; const cs = getComputedStyle(b); const q = (cs.backgroundColor.match(/[\\d.]+/g) || []).map(Number); return { bg: cs.backgroundColor, alpha: q.length > 3 ? q[3] : 1, lum: +((0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2]) / 255).toFixed(3) }; })();
  return {
    on, text: b ? [...b.querySelectorAll(':scope > kbd, :scope > b, :scope > small')].map((e) => e.textContent).join('') : null, tag: b && b.querySelector('.adventure-ui__bubble-tag') ? b.querySelector('.adventure-ui__bubble-tag').textContent : null, pill: pill ? pill.textContent : null, rect: bb, canvas: cv, host: box(host), anchor: { x: ax, y: ay },
    dx: bb && ax !== null ? +Math.abs(bb.x + bb.w / 2 - ax).toFixed(1) : null, bottomToAnchor: bb && ay !== null ? +(ay - (bb.y + bb.h)).toFixed(1) : null,
    leader, leaderHit: hit, marks: layer ? Number(layer.dataset.marks || 0) : 0, glass,
  };
})()`;
