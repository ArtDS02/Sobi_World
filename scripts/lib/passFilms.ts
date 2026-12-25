// For the tools and e2e tests that drive the real game: every story film (decision 108) is passed over the moment it comes up, so it
// never covers what they look at. The script is a string: the scripts' TypeScript has no DOM types.
const SCRIPT = `
  (() => {
    const esc = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true, cancelable: true }));
    const pass = () => { if (document.querySelector('.film')) { esc(); esc(); } };
    new MutationObserver(pass).observe(document.body, { childList: true });
    pass();
  })()
`;

export async function passFilms<P extends { evaluate: (script: string) => Promise<unknown> }>(page: P): Promise<P> {
  await page.evaluate(SCRIPT);
  return page;
}
