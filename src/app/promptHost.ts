// The key hint over the world: scenes report it, the DOM shows it with the player's own keys.
import type { SettingsStore } from '../core/settings/settings';
import { renderWorldPrompt } from '../ui/components/worldPrompt';
import { el, patch } from '../ui/dom';
import type { WorldPrompt } from '../ui/world/host';

/** An anchored hint never rises above this (px of the page): it stays under the HUD's top bar, fully on screen. */
const PROMPT_MIN_TOP = 190;

export function createPromptHost(settings: SettingsStore) {
  const root = el('div', { class: 'world-prompt-host' });
  let prompt: WorldPrompt | null = null;
  const show = () => {
    // An anchored hint sits over its thing: canvas px + where the canvas is on the page.
    const canvas = prompt?.anchor ? document.querySelector('.app__stage canvas')?.getBoundingClientRect() : undefined;
    root.classList.toggle('is-anchored', canvas !== undefined);
    if (canvas && prompt?.anchor) root.style.cssText = `left: ${canvas.left + prompt.anchor.x}px; top: ${Math.max(canvas.top + prompt.anchor.y, PROMPT_MIN_TOP)}px`;
    else root.style.cssText = '';
    patch(root, renderWorldPrompt(prompt, settings.getSnapshot().settings.keys));
  };
  settings.subscribe(show);
  return {
    root,
    set(next: WorldPrompt | null) {
      prompt = next;
      show();
    },
  };
}
