// The measuring script exploreHudShots.ts runs inside the page (a string: these scripts have no DOM types). It follows
// docs/agent-loop/explore-hud-minimal/design.md §A: the fixed HUD cells are the visible children of `.adventure-ui__hud`, of
// `.adventure-explore` (not `__prompt`, `__event`, `__map`) and the guide's bell and NPC; the dev bar, bubbles and chips do not count.
// `hudShare` / `shareTop`: percent of the 1600 x 900 frame the union of those boxes covers (4 px grid); `centerHits`: how many boxes
// touch the middle 60% (x 320-1280, y 180-720).
export const MEASURE = `(() => {
  const CELL = 4;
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
      for (let x = Math.max(0, Math.floor(r.left / CELL)); x < Math.min(1600 / CELL, Math.ceil(r.right / CELL)); x += 1)
        for (let y = Math.max(0, Math.floor(r.top / CELL)); y < Math.min(900 / CELL, Math.ceil(r.bottom / CELL)); y += 1) cells.add(x * 1000 + y);
    }
    return +((cells.size * CELL * CELL) / 14400).toFixed(2);
  };
  const touchesMiddle = (e) => { const r = e.getBoundingClientRect(); return r.right > 320 && r.left < 1280 && r.bottom > 180 && r.top < 720; };
  const sel = {
    top: '.adventure-explore__top', where: '.adventure-explore__where', level: '.adventure-explore__level', pills: '.adventure-ui__hud .a-hud__pills', nav: '.adventure-ui__hud .a-hud__nav',
    chip: '.adventure-ui__coin-chip.is-on', prompt: '.adventure-explore__prompt', hint: '.adventure-explore__hint', event: '.adventure-explore__event', map: '.adventure-explore__map',
    bell: '.guide .notices__bell', npc: '.guide .npc-button', members: '.adventure-explore__dot',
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
  return {
    rects,
    hudShare: cover(fixed),
    shareTop: top ? cover([top]) : 0,
    centerHits: fixed.filter(touchesMiddle).length,
    fixed: fixed.map((e) => (e.className && typeof e.className === 'string' ? e.className.split(' ')[0] : e.tagName)),
    glass: { top: glassOf(sel.top), chip: glassOf(sel.chip) },
    pills: document.querySelectorAll('.a-hud__pills').length,
    members: [...document.querySelectorAll('.adventure-explore__dot')].map((e) => ({ cls: e.className, aria: e.getAttribute('aria-label'), rect: box(e) })),
  };
})()`;
