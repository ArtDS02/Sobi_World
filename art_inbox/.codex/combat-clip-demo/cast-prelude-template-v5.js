/* Vòng cast nguyên tố. Gọi drawGround trước sprite, drawElemental và drawCharge cho lớp sau/trước. */
(() => {
  'use strict';

  const elements = Object.freeze({
  "METAL": {
    "nameVi": "Kim loại",
    "color": "#cfd9e6",
    "glow": "#ffffff",
    "ring": "#cfd9e6"
  },
  "NATURE": {
    "nameVi": "Thiên nhiên",
    "color": "#5cc24e",
    "glow": "#d6ffa8",
    "ring": "#5cc24e"
  },
  "WATER": {
    "nameVi": "Nước",
    "color": "#3fb2ff",
    "glow": "#d8f4ff",
    "ring": "#9ad8ff"
  },
  "FIRE": {
    "nameVi": "Lửa",
    "color": "#ff7a2a",
    "glow": "#ffd36a",
    "ring": "#ffb04a"
  },
  "EARTH": {
    "nameVi": "Đất",
    "color": "#c08a50",
    "glow": "#f6deb0",
    "ring": "#d6b07a"
  },
  "LIGHTNING": {
    "nameVi": "Sấm",
    "color": "#ffe14a",
    "glow": "#fffbd0",
    "ring": "#ffe14a"
  },
  "DARK": {
    "nameVi": "Bóng tối",
    "color": "#7a4ed0",
    "glow": "#d9b8ff",
    "ring": "#7a4ed0"
  },
  "LIGHT": {
    "nameVi": "Ánh sáng",
    "color": "#ffe98a",
    "glow": "#ffffff",
    "ring": "#fff2a8"
  },
  "VOID": {
    "nameVi": "Hư Không",
    "color": "#8c7cff",
    "glow": "#e4dcff",
    "ring": "#8c7cff"
  }
});
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const ease = (n) => n * n * (3 - 2 * n);
  const tau = Math.PI * 2;
  const ultimateStages = Object.freeze({ secondary: .30, focus: .70 });
  const neutral = Object.freeze({ nameVi: 'Trung tính', color: '#dfe5eb', glow: '#f5f7fb', ring: '#dce7f1' });
  const paletteOf = (element) => elements[element] ?? neutral;

  function sample({ elapsed, startsAt = 0, endsAt, chargeStartsAt, cancelledAt = Infinity, reducedMotion = false, tier = 'standard' }) {
    if (!Number.isFinite(elapsed) || !Number.isFinite(startsAt) || !Number.isFinite(endsAt)) return null;
    if (endsAt <= startsAt || elapsed < startsAt || elapsed >= Math.min(endsAt, cancelledAt)) return null;
    const duration = endsAt - startsAt;
    const progress = clamp((elapsed - startsAt) / duration);
    const ultimate = tier === 'ultimate';
    const fallback = ultimate ? startsAt + duration * ultimateStages.secondary : startsAt;
    const cue = Number.isFinite(chargeStartsAt) ? Math.max(startsAt, chargeStartsAt) : fallback;
    const chargeOnset = clamp((cue - startsAt) / duration);
    const charging = elapsed >= cue && cue < endsAt;
    if (reducedMotion) return { progress, scale: 1, alpha: .68, innerAlpha: charging ? .68 : 0, charge:0, chargeOnset, reducedMotion, ultimate };
    const appear = ease(clamp(progress / .12));
    const fadeStart = ultimate ? .92 : .90;
    const disappear = 1 - ease(clamp((progress - fadeStart) / (1 - fadeStart)));
    const alpha = appear * disappear;
    const opening = charging ? ease(clamp((elapsed - cue) / 105)) : 0;
    const chargeProgress = charging ? clamp((elapsed - cue) / (endsAt - cue)) : 0;
    const gather = ultimate ? .25 + .75 * ease(clamp((progress - .48) / .39)) : .37 + .63 * ease(clamp(chargeProgress / .70));
    return {
      progress,
      scale: .78 + .22 * ease(clamp(progress / .29)),
      alpha,
      innerAlpha: alpha * opening,
      charge: alpha * opening * gather,
      chargeOnset,
      reducedMotion,
      ultimate
    };
  }

  function line(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  }

  function arc(ctx, radius, start = 0, end = tau) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, end);
    ctx.stroke();
  }

  function symbol(ctx, element) {
    switch (element) {
      case 'METAL':
        line(ctx, [[-9,-4],[-4,-9],[4,-9],[9,-4],[9,4],[4,9],[-4,9],[-9,4],[-9,-4]]);
        line(ctx, [[-9,-4],[0,-1],[9,-4]]);
        line(ctx, [[0,-1],[0,9]]);
        break;
      case 'NATURE':
        ctx.beginPath();
        ctx.moveTo(-7,6);
        ctx.quadraticCurveTo(-10,-8,9,-8);
        ctx.quadraticCurveTo(9,8,-7,6);
        ctx.stroke();
        line(ctx, [[-9,9],[3,-3]]);
        break;
      case 'WATER':
        ctx.beginPath();
        ctx.moveTo(0,-10);
        ctx.bezierCurveTo(5,-3,8,0,8,3);
        ctx.bezierCurveTo(8,12,-8,12,-8,3);
        ctx.bezierCurveTo(-8,0,-5,-3,0,-10);
        ctx.stroke();
        break;
      case 'FIRE':
        ctx.beginPath();
        ctx.moveTo(-1,-10);
        ctx.bezierCurveTo(7,-6,12,2,6,7);
        ctx.bezierCurveTo(-2,14,-12,6,-7,-1);
        ctx.quadraticCurveTo(-5,3,-2,2);
        ctx.quadraticCurveTo(0,-3,-1,-10);
        ctx.stroke();
        break;
      case 'EARTH':
        line(ctx, [[-11,7],[-1,-9],[9,7],[-11,7]]);
        line(ctx, [[-4,-3],[-1,0],[2,-3]]);
        break;
      case 'LIGHTNING':
        line(ctx, [[2,-11],[-7,2],[-1,2],[-3,11],[8,-3],[2,-3],[2,-11]]);
        break;
      case 'DARK':
        ctx.beginPath();
        ctx.moveTo(4,-9);
        ctx.bezierCurveTo(-14,-9,-12,15,7,8);
        ctx.bezierCurveTo(-1,6,-2,-3,4,-9);
        ctx.stroke();
        break;
      case 'LIGHT':
        line(ctx, [[0,-10],[3,-3],[10,0],[3,3],[0,10],[-3,3],[-10,0],[-3,-3],[0,-10]]);
        break;
      case 'VOID':
        arc(ctx,9,.36,2.1);
        arc(ctx,9,2.45,4.18);
        arc(ctx,9,4.55,6.12);
        arc(ctx,3);
        break;
      default:
        line(ctx, [[0,-7],[7,0],[0,7],[-7,0],[0,-7]]);
    }
  }

  function polygon(ctx, sides, radius, angle = 0) {
    ctx.beginPath();
    for (let i = 0; i <= sides; i++) {
      const a = angle + i * tau / sides;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function groundBadge(ctx, x, y, size, element, colors, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#152127';
    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, tau);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = colors.glow;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    polygon(ctx, 4, 21, Math.PI / 4);
    symbol(ctx, element);
    ctx.restore();
  }

  function drawGround(ctx, { x, feetY, radius, element, frame }) {
    if (!frame || frame.alpha <= 0 || radius <= 0) return;
    const colors = paletteOf(element);
    const size = radius * frame.scale;
    const depth = 0.30;
    const turn = frame.reducedMotion ? 0 : frame.progress;
    const inner = frame.innerAlpha;
    const surge = Math.sin(Math.PI * ease(clamp((frame.progress - .12) / .78)));
    ctx.save();
    ctx.translate(x, feetY);
    ctx.scale(size / 100, size * depth / 100);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 110);
    const innerFill = clamp(inner / frame.alpha);
    const tint = opacity => colors.color + Math.round(opacity).toString(16).padStart(2,'0');
    glow.addColorStop(0, tint(32 * innerFill));
    glow.addColorStop(.57, tint(13 + 43 * innerFill));
    glow.addColorStop(.83, colors.ring + '68');
    glow.addColorStop(1, colors.color + '00');
    ctx.globalAlpha = frame.alpha * (.72 + surge * .23);
    ctx.fillStyle = glow;
    ctx.fillRect(-110, -110, 220, 220);

    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = 7;
    ctx.globalAlpha = frame.alpha * .20;
    arc(ctx, 99);
    ctx.globalAlpha = inner * .20;
    arc(ctx, 80);
    ctx.strokeStyle = colors.glow;
    ctx.lineWidth = 2;
    ctx.globalAlpha = frame.alpha * .84;
    arc(ctx, 99);
    arc(ctx, 91);
    ctx.globalAlpha = inner * .84;
    arc(ctx, 82);
    ctx.globalAlpha = inner * .52;
    arc(ctx, 68);
    arc(ctx, 48);

    ctx.save();
    ctx.rotate(.15 + .8 * turn);
    for (let i = 0; i < 6; i++) {
      const a = i * tau / 6;
      ctx.strokeStyle = colors.ring;
      ctx.lineWidth = 3.8;
      ctx.globalAlpha = frame.alpha * (.52 + surge * .28);
      arc(ctx, 87, a + .10, a + .75);
      ctx.strokeStyle = colors.glow;
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = frame.alpha * .90;
      arc(ctx, 87, a + .14, a + .51);
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-.18 - turn * .6);
    for (let i = 0; i < 24; i++) {
      ctx.save();
      ctx.rotate(i * tau / 24);
      const major = i % 3 === 0;
      ctx.lineWidth = major ? 1.8 : 1;
      ctx.globalAlpha = inner * (major ? .76 : .54);
      line(ctx, [[0,-71],[0,-77]]);
      if (major) {
        line(ctx, [[-3,-73],[0,-79],[3,-73],[0,-69],[-3,-73]]);
        ctx.globalAlpha = frame.alpha * .76;
        line(ctx, [[0,-94],[0,-98]]);
      }
      ctx.restore();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-.12 + turn * .26);
    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = 1.65;
    ctx.globalAlpha = inner * .63;
    polygon(ctx, 8, 80, Math.PI / 8);
    polygon(ctx, 4, 70);
    polygon(ctx, 4, 70, Math.PI / 4);
    ctx.restore();
    ctx.strokeStyle = colors.glow;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = inner * .37;
    polygon(ctx, 8, 54, .4 - turn * .34);
    polygon(ctx, 4, 34, Math.PI / 4);
    ctx.restore();

    groundBadge(ctx, x, feetY + size * .232, Math.min(1.13, size / 155), element, colors, frame.alpha * .98);
    groundBadge(ctx, x - size * .90, feetY + size * .055, Math.min(.68, size / 216), element, colors, frame.alpha * .68);
    groundBadge(ctx, x + size * .90, feetY + size * .055, Math.min(.68, size / 216), element, colors, frame.alpha * .68);
  }

  const motifsVi = Object.freeze({
    METAL: 'Mảnh kim loại tụ về vòng',
    NATURE: 'Dây leo bật lên cùng lá',
    WATER: 'Dải sóng cuộn cùng giọt nước',
    FIRE: 'Lưỡi lửa dâng cùng tàn lửa',
    EARTH: 'Đá vụn nhấc lên từ mặt đất',
    LIGHTNING: 'Tia điện nối các điểm quanh vòng',
    DARK: 'Khói tím cuộn quanh mép vòng',
    LIGHT: 'Cột sáng và tia sao hướng lên',
    VOID: 'Mảnh sáng xoắn vào các khe rỗng'
  });

  function ribbon(ctx, bend, height) {
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.bezierCurveTo(-bend, 4, bend, -height * .37, 4, -height);
    ctx.stroke();
  }

  function closed(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function glyphEffect(ctx, element, i, life) {
    switch (element) {
      case 'METAL':
        ctx.rotate(i * 1.77 + life * 1.5);
        closed(ctx, [[-7,0],[-1,-12],[7,-5],[5,9],[-2,14]]);
        line(ctx, [[-1,-11],[1,1],[5,9]]);
        break;
      case 'NATURE':
        ribbon(ctx, 32, 42);
        for (const side of [-1,1]) {
          ctx.beginPath();
          ctx.moveTo(0,-14);
          ctx.quadraticCurveTo(side*10,-32,side*21,-29);
          ctx.quadraticCurveTo(side*14,-13,0,-14);
          ctx.fill();
          ctx.stroke();
        }
        break;
      case 'WATER':
        ctx.beginPath();
        ctx.moveTo(-27,8);
        ctx.bezierCurveTo(-19,-14,-3,15,11,-8);
        ctx.quadraticCurveTo(20,-24,30,-9);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(16,-24);
        ctx.quadraticCurveTo(27,-13,16,-12);
        ctx.quadraticCurveTo(8,-13,16,-24);
        ctx.fill();
        ctx.stroke();
        break;
      case 'FIRE':
        ctx.beginPath();
        ctx.moveTo(-12,10);
        ctx.bezierCurveTo(-25,-5,-2,-14,-4,-44);
        ctx.bezierCurveTo(14,-31,8,-25,12,-21);
        ctx.quadraticCurveTo(17,-19,20,-29);
        ctx.bezierCurveTo(31,-9,24,7,11,12);
        ctx.quadraticCurveTo(12,0,5,-8);
        ctx.quadraticCurveTo(-1,0,-2,12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case 'EARTH':
        ctx.rotate(i * 1.08 - life * 1.2);
        closed(ctx,[[-14,-5],[-6,-13],[5,-12],[13,-3],[9,10],[-7,9]]);
        line(ctx,[[-14,-5],[-1,-1],[13,-3]]);
        line(ctx,[[-1,-1],[-3,8]]);
        break;
      case 'LIGHTNING': {
        const bend = 7 * Math.sin(i * 3 + life * 21);
        line(ctx,[[-20,21],[-9,4],[bend,8],[4,-9],[16,-11],[19,-31]]);
        line(ctx,[[4,-9],[-4,-21],[-2,-29]]);
        break;
      }
      case 'DARK':
        ctx.beginPath();
        ctx.moveTo(-22,14);
        ctx.bezierCurveTo(-34,-8,3,-21,9,-4);
        ctx.bezierCurveTo(15,11,1,14,-2,6);
        ctx.stroke();
        ctx.lineWidth *= 2.6;
        ctx.beginPath();
        ctx.moveTo(-22,11);
        ctx.bezierCurveTo(-12,-12,16,13,23,-18);
        ctx.stroke();
        break;
      case 'LIGHT':
        line(ctx,[[-11,27],[0,-23],[10,22]]);
        closed(ctx,[[0,-35],[3,-21],[15,-18],[3,-15],[0,-3],[-3,-15],[-15,-18],[-3,-21]]);
        break;
      case 'VOID':
        ctx.rotate(i + life * .8);
        arc(ctx, 17, .18, 2.3);
        arc(ctx, 11, 2.6, 5.2);
        line(ctx,[[12,-12],[5,-1],[11,2],[3,14]]);
        break;
      default:
        line(ctx, [[-7,0],[0,-12],[7,0],[0,12],[-7,0]]);
    }
  }

  function drawElemental(ctx, { x, feetY, radius, element, frame, layer = 'back' }) {
    if (!frame || frame.reducedMotion || frame.alpha <= 0 || radius <= 0) return;
    const colors = paletteOf(element);
    const { progress, alpha } = frame;
    const count = layer === 'front' ? 4 : 7;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < count; i++) {
      const ratio = (i + .5) / count;
      const angle = layer === 'front' ? .17 + ratio * (Math.PI - .34) : Math.PI + ratio * Math.PI;
      const phase = (progress * .86 + i * .618 + .14) % 1;
      const intensity = Math.sin(phase * Math.PI);
      const reach = radius * (.83 + phase * .12) * frame.scale;
      const pointX = x + Math.cos(angle) * reach;
      const height = (12 + 43 * ease(phase)) * (radius / 177);
      const pointY = feetY + Math.sin(angle) * reach * .22 - height;
      const avoidCenter = layer === 'front' && Math.abs(pointX - x) < radius * .39;
      if (avoidCenter) continue;
      const strength = alpha * intensity * (layer === 'front' ? .73 : .88);

      ctx.save();
      ctx.translate(pointX, pointY);
      const scale = radius / 177 * (.77 + phase * .38);
      ctx.scale(scale, scale);
      ctx.rotate((ratio-.5)*.44);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Silhouette own to the element, plus the colored light it throws.
      ctx.strokeStyle = colors.color;
      ctx.fillStyle = colors.color + '75';
      ctx.lineWidth = element === 'DARK' ? 5 : 4.6;
      ctx.globalAlpha = strength * (element === 'DARK' ? .59 : .30);
      ctx.shadowColor = colors.color;
      ctx.shadowBlur = 12;
      glyphEffect(ctx, element, i, phase);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = colors.glow;
      ctx.fillStyle = colors.color + '35';
      ctx.lineWidth = element === 'LIGHTNING' ? 2.5 : 1.7;
      ctx.globalAlpha = strength * (element === 'DARK' ? .40 : .94);
      glyphEffect(ctx, element, i, phase);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCharge(ctx, { x, feetY, radius, focusHeight, element, frame, layer = 'back' }) {
    if (!frame || frame.charge <= 0 || radius <= 0 || focusHeight <= 0) return;
    const colors = paletteOf(element);
    const { progress, charge } = frame;
    const focusY = feetY - focusHeight;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    if (layer === 'back') {
      const bloom = ctx.createRadialGradient(x, focusY, 0, x, focusY, radius * 1.08);
      bloom.addColorStop(0, colors.glow + '58');
      bloom.addColorStop(.58, colors.color + '31');
      bloom.addColorStop(1, colors.color + '00');
      ctx.fillStyle = bloom;
      ctx.globalAlpha = charge;
      ctx.fillRect(x-radius*1.1, focusY-radius*1.1, radius*2.2, radius*2.2);
    }

    // Mỗi hạt đi từ mép vòng lên rồi gom vào thân. Các hạt phía trước luôn mờ hơn.
    const count = layer === 'back' ? 14 : 8;
    for (let i = 0; i < count; i++) {
      const cycle = (progress * 1.72 + i * 0.618) % 1;
      const angle = i * 2.399963 + (layer === 'front' ? 1.2 : 0) + cycle * 0.67;
      const horizontal = radius * (0.98 - 0.68 * ease(cycle));
      const strength = Math.sin(cycle * Math.PI) * charge;
      if (layer === 'front' && Math.abs(Math.cos(angle)) < .58) continue;
      const headX = x + Math.cos(angle) * horizontal;
      const headY = feetY - focusHeight * ease(cycle) + Math.sin(angle) * radius * 0.13;
      const tailX = headX + Math.cos(angle) * radius * 0.075;
      const tailY = headY + 8 + cycle * radius * 0.08;
      ctx.globalAlpha = strength * (layer === 'front' ? 0.60 : 0.85);
      ctx.strokeStyle = colors.color;
      ctx.lineWidth = 1.5 + strength;
      ctx.lineCap = 'round';
      line(ctx, [[tailX,tailY],[headX,headY]]);
      ctx.fillStyle = colors.glow;
      ctx.shadowColor = colors.color;
      ctx.shadowBlur = 9 * strength;
      ctx.beginPath();
      ctx.arc(headX, headY, 1.2 + 1.8 * strength, 0, tau);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function drawUltimateAccents(ctx, { x, feetY, radius, focusHeight, element, frame, layer = 'back' }) {
    if (!frame || !frame.ultimate || frame.reducedMotion || radius <= 0) return;
    const colors = paletteOf(element);
    const r = radius * frame.scale;
    const p = frame.progress;
    const secondRing = ease(clamp((p - frame.chargeOnset) / .15));
    const readied = ease(clamp((p - ultimateStages.focus) / .13));
    const rise = frame.alpha * secondRing;
    if (rise <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    if (layer === 'back') {
      ctx.save();
      ctx.translate(x, feetY);
      ctx.scale(r / 100, r * .30 / 100);
      ctx.rotate(-.55 + p * .94);
      ctx.strokeStyle = colors.ring;
      ctx.lineWidth = 7;
      ctx.globalAlpha = rise * .28;
      arc(ctx, 113);
      ctx.strokeStyle = colors.glow;
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = rise * .92;
      arc(ctx, 113);
      polygon(ctx, 8, 111, Math.PI / 8);
      ctx.strokeStyle = colors.ring;
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = i * tau / 8;
        arc(ctx, 119, a + .12, a + .43);
        ctx.save();
        ctx.rotate(a);
        line(ctx, [[-5,-108],[0,-116],[5,-108]]);
        ctx.restore();
      }
      ctx.restore();
    }

    // Pillars stay outside the center of the sprite and rise late in the charge.
    for (const side of [-1, 1]) {
      const pillarX = x + side * r * (layer === 'front' ? .76 : .89);
      const baseY = feetY + (layer === 'front' ? 18 : -13);
      const topY = baseY - (focusHeight + 79) * readied;
      if (topY >= baseY) continue;
      const pillar = ctx.createLinearGradient(0, baseY, 0, topY);
      pillar.addColorStop(0, colors.glow + 'aa');
      pillar.addColorStop(.45, colors.ring + '9b');
      pillar.addColorStop(1, colors.color + '00');
      ctx.strokeStyle = pillar;
      ctx.lineCap = 'round';
      ctx.globalAlpha = rise * readied * (layer === 'front' ? .67 : .93);
      ctx.lineWidth = layer === 'front' ? 4 : 9;
      ctx.shadowColor = colors.color;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.moveTo(pillarX - side * 11, baseY);
      ctx.quadraticCurveTo(pillarX + side * 19, baseY - (baseY-topY)*.43, pillarX + side*5, topY);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.save();
      ctx.translate(pillarX, baseY - (baseY-topY)*.65);
      ctx.strokeStyle = colors.glow;
      ctx.fillStyle = colors.color + '45';
      ctx.lineWidth = 1.8;
      glyphEffect(ctx, element, side + 3, p);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawUltimateBurst(ctx, { x, focusY, direction, radius, element, elapsed, travelMs, reducedMotion = false }) {
    if (elapsed < 0 || elapsed > travelMs + 390 || travelMs <= 0 || radius <= 0) return;
    const colors = paletteOf(element);
    const p = clamp(elapsed / travelMs);
    const post = clamp((elapsed - travelMs) / 390);
    const pulse = 1 - ease(clamp(elapsed / 175));
    const distance = radius * 1.30;
    const launchX = x + direction * radius * .44;
    const targetX = launchX + direction * distance;
    const shotX = launchX + direction * distance * p;
    const shotY = focusY - Math.sin(p * Math.PI) * 41;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    function glow(cx, cy, size, alpha) {
      if (alpha <= 0) return;
      const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, size);
      aura.addColorStop(0, colors.glow + 'c4');
      aura.addColorStop(.28, colors.ring + '64');
      aura.addColorStop(1, colors.color + '00');
      ctx.fillStyle = aura;
      ctx.globalAlpha = alpha;
      ctx.fillRect(cx-size,cy-size,size*2,size*2);
    }

    if (!reducedMotion) glow(launchX,focusY,radius*.51,pulse*.76);
    if (elapsed < travelMs) {
      if (!reducedMotion) {
        ctx.strokeStyle = colors.ring;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const drop = (i - 1.5) * 14;
          const length = Math.min(p * distance, radius * (.38 + i*.10));
          ctx.globalAlpha = .23 + i*.10;
          ctx.lineWidth = 3 + i*2.4;
          ctx.beginPath();
          ctx.moveTo(shotX - direction * length, shotY + drop);
          ctx.quadraticCurveTo(shotX - direction * length*.42, shotY + drop*1.35, shotX, shotY);
          ctx.stroke();
        }
        glow(shotX,shotY,radius*.34,.96);
        const core = ctx.createRadialGradient(shotX,shotY,0,shotX,shotY,radius*.15);
        core.addColorStop(0, colors.glow + 'f4');
        core.addColorStop(.46, colors.ring + 'b8');
        core.addColorStop(1, colors.color + '00');
        ctx.globalAlpha = 1;
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.ellipse(shotX,shotY,radius*.15,radius*.105,0,0,tau);
        ctx.fill();
        ctx.save();
        ctx.translate(shotX,shotY);
        ctx.rotate(direction*p*1.4);
        ctx.strokeStyle = colors.glow;
        ctx.globalAlpha = .74;
        ctx.lineWidth = 1.9;
        arc(ctx,radius*.16,.12,1.87);
        arc(ctx,radius*.16,3.22,4.96);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(shotX,shotY);
      ctx.scale(1.27,1.27);
      ctx.globalAlpha = .94;
      ctx.strokeStyle = colors.glow;
      ctx.lineWidth = 2.6;
      symbol(ctx,element);
      ctx.restore();
    } else {
      const strength = 1 - ease(post);
      if (!reducedMotion) glow(targetX,focusY,radius*(.35 + post*.49),strength*.76);
      ctx.save();
      ctx.translate(targetX,focusY);
      ctx.strokeStyle = colors.glow;
      ctx.globalAlpha = strength * .88;
      ctx.lineWidth = 2.4;
      arc(ctx, radius * (.12 + post*.49));
      if (!reducedMotion) {
        ctx.strokeStyle = colors.ring;
        arc(ctx, radius * (.22 + post*.64));
        for (let i = 0; i < 9; i++) {
          const a = i * tau / 9 + .15;
          const r = radius * (.16 + post*.62);
          const outer = r + radius * (.09 + strength*.13);
          line(ctx, [[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*outer,Math.sin(a)*outer]]);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  globalThis.SobiCastPrelude = Object.freeze({ elements, motifsVi, ultimateStages, paletteOf, sample, drawGround, drawCharge, drawElemental, drawUltimateAccents, drawUltimateBurst });
})();
