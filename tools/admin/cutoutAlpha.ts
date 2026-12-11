/** Count enclosed transparent components and detached opaque components in a rendered frame. */
export function scanAlpha(data: Uint8ClampedArray, width: number, height: number, threshold = 1) {
  const state = new Uint8Array(width * height);
  const queue = new Int32Array(state.length);
  let clipped = false;
  for (let i = 0; i < state.length; i++) {
    if (data[i * 4 + 3]! < threshold) continue;
    state[i] = 1;
    if (i < width || i >= state.length - width || i % width === 0 || i % width === width - 1) clipped = true;
  }

  function flood(first: number, from: number) {
    let count = 1;
    state[first] = 2;
    queue[0] = first;
    function add(i: number) {
      if (state[i] !== from) return;
      state[i] = 2;
      queue[count++] = i;
    }
    for (let cursor = 0; cursor < count; cursor++) {
      const i = queue[cursor]!;
      const x = i % width;
      if (x > 0) add(i - 1);
      if (x < width - 1) add(i + 1);
      add(i - width);
      add(i + width);
      // A one-pixel diagonal opening connects background. Opaque islands remain 4-connected.
      if (from === 0 && x > 0) { add(i - width - 1); add(i + width - 1); }
      if (from === 0 && x < width - 1) { add(i - width + 1); add(i + width + 1); }
    }
    return count;
  }

  for (let x = 0; x < width; x++) {
    for (const i of [x, x + (height - 1) * width]) if (state[i] === 0) flood(i, 0);
  }
  for (let y = 0; y < height; y++) {
    for (const i of [y * width, y * width + width - 1]) if (state[i] === 0) flood(i, 0);
  }
  const holes: { area: number; zeroAlpha: number; x: number; y: number }[] = [];
  let islands = 0;
  for (let i = 0; i < state.length; i++) {
    if (state[i] === 0) {
      const area = flood(i, 0);
      let zeroAlpha = 0;
      for (let j = 0; j < area; j++) if (data[queue[j]! * 4 + 3] === 0) zeroAlpha++;
      holes.push({ area, zeroAlpha, x: i % width, y: Math.floor(i / width) });
    }
    else if (state[i] === 1) {
      flood(i, 1);
      islands++;
    }
  }
  return { holes, islands, clipped };
}
