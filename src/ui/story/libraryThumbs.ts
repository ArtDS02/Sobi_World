// The small pictures of the film list. The films' own pictures are large (about 6 MB each once opened), so a card gets a small copy,
// made only when it scrolls into view, one at a time; the large one is let go at once. Everything is freed when the list leaves.
const WIDTH = 256;
const HEIGHT = 144;

/** Fills the `[data-thumb]` hosts under `root` (their value is the picture's URL) as they come into view. */
export function attachThumbs(root: HTMLElement) {
  const made: HTMLCanvasElement[] = [];
  let gone = false;
  let line: Promise<void> = Promise.resolve();

  async function draw(host: HTMLElement) {
    const url = host.dataset.thumb;
    if (gone || !url) return;
    try {
      const picture = await createImageBitmap(await (await fetch(url)).blob());
      if (!gone) {
        const canvas = document.createElement('canvas');
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        const scale = Math.max(WIDTH / picture.width, HEIGHT / picture.height);
        const [w, h] = [picture.width * scale, picture.height * scale];
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.imageSmoothingQuality = 'high';
        ctx?.drawImage(picture, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h);
        host.append(canvas);
        made.push(canvas);
      }
      picture.close();
    } catch {
      host.classList.add('is-missing'); // the card is complete without its picture
    }
  }

  const eye = new IntersectionObserver((seen) => {
    for (const s of seen) {
      if (!s.isIntersecting) continue;
      eye.unobserve(s.target);
      line = line.then(() => draw(s.target as HTMLElement));
    }
  }, { rootMargin: '80px' });
  function release() {
    gone = true;
    eye.disconnect();
    leaving.disconnect();
    for (const c of made) c.width = c.height = 0;
    made.length = 0;
  }
  // The list leaves with its window, or alone when the window draws another one.
  const leaving = new MutationObserver(() => {
    if (!root.isConnected) release();
  });
  for (const host of [root.parentElement, root.closest('.c-window')?.parentElement]) if (host) leaving.observe(host, { childList: true });
  for (const host of root.querySelectorAll<HTMLElement>('[data-thumb]')) eye.observe(host);
}
