/* Vòng cast mẫu. Gọi drawGround trước sprite và drawCharge ở hai lớp sau/trước sprite. */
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
  const neutral = Object.freeze({ nameVi: 'Trung tính', color: '#dfe5eb', glow: '#f5f7fb', ring: '#dce7f1' });
  const paletteOf = (element) => elements[element] ?? neutral;

  function sample({ elapsed, startsAt = 0, endsAt, cancelledAt = Infinity, reducedMotion = false }) {
    if (!Number.isFinite(elapsed) || !Number.isFinite(startsAt) || !Number.isFinite(endsAt)) return null;
    if (endsAt <= startsAt || elapsed < startsAt || elapsed >= Math.min(endsAt, cancelledAt)) return null;
    const progress = clamp((elapsed - startsAt) / (endsAt - startsAt));
    if (reducedMotion) return { progress, scale: 1, alpha: 0.68, charge: 0, reducedMotion };
    const appear = ease(clamp(progress / 0.18));
    const disappear = 1 - ease(clamp((progress - 0.86) / 0.14));
    return {
      progress,
      scale: 0.83 + 0.17 * ease(clamp(progress / 0.62)),
      alpha: appear * disappear,
      charge: ease(clamp((progress - 0.07) / 0.68)) * disappear,
      reducedMotion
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

  function drawGround(ctx, { x, feetY, radius, element, frame }) {
    if (!frame || frame.alpha <= 0 || radius <= 0) return;
    const colors = paletteOf(element);
    ctx.save();
    ctx.translate(x, feetY);
    ctx.scale(radius * frame.scale / 100, radius * frame.scale * 0.255 / 100);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const floorGlow = ctx.createRadialGradient(0, 0, 18, 0, 0, 112);
    floorGlow.addColorStop(0, colors.color + '49');
    floorGlow.addColorStop(.72, colors.ring + '29');
    floorGlow.addColorStop(1, colors.ring + '00');
    ctx.globalAlpha = frame.alpha;
    ctx.fillStyle = floorGlow;
    ctx.fillRect(-112, -112, 224, 224);

    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = 5;
    ctx.globalAlpha = frame.alpha * 0.24;
    arc(ctx, 100);
    arc(ctx, 73);
    ctx.strokeStyle = colors.glow;
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = frame.alpha * 0.9;
    arc(ctx, 96);
    arc(ctx, 79);
    arc(ctx, 64);
    ctx.globalAlpha = frame.alpha * 0.55;
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate(i * tau / 12 + (frame.reducedMotion ? 0 : frame.progress * 0.58));
      line(ctx, [[0,-70],[0,-74]]);
      line(ctx, [[-3,-85],[0,-89],[3,-85]]);
      ctx.restore();
    }

    // Hai nét xoay đặt trong lòng vòng. Giữ phần tâm nhẹ để bóng nhân vật vẫn đọc rõ.
    ctx.globalAlpha = frame.alpha * 0.29;
    ctx.strokeStyle = colors.color;
    ctx.lineWidth = 1.8;
    for (const phase of [0, Math.PI / 3]) {
      ctx.save();
      ctx.rotate(phase - (frame.reducedMotion ? 0 : frame.progress * 0.25));
      line(ctx, [[0,-62],[54,31],[-54,31],[0,-62]]);
      ctx.restore();
    }
    ctx.restore();

    // Ấn hệ nằm trên mép gần của vòng, dùng hệ tọa độ màn hình để biểu tượng không bị ép dẹt.
    ctx.save();
    ctx.translate(x, feetY + radius * 0.24 * frame.scale);
    ctx.scale(radius / 130, radius / 130);
    ctx.globalAlpha = frame.alpha * 0.94;
    ctx.fillStyle = '#152126';
    ctx.strokeStyle = colors.glow;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, tau);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = colors.glow;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    symbol(ctx, element);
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

  globalThis.SobiCastPrelude = Object.freeze({ elements, paletteOf, sample, drawGround, drawCharge });
})();
