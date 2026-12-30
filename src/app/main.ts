// Entry point. The game modules are imported dynamically so that a content file failing validation
// (ARCHITECTURE §8: a development bug, never a player state) shows a readable error screen instead of
// a blank window. The language is applied first (GĐ13): the string table and the texts of the content files are
// read while the game modules load.
import '../styles/main.scss';
import { setContentLocalizer } from '../core/content/load';
import { parseSettings } from '../core/settings/settings';
import contentTexts from '../../content/i18n/en.json';
import { localizeRaw, type ContentTexts } from '../i18n/contentText';
import { applyLanguage } from '../i18n/language';
import { readSettingsText } from '../platform/earlySettings';
import { installCrashHandlers } from '../ui/crashScreen';
import { bindFocusTrap } from '../ui/focusTrap';
import type { UninBridge } from '../platform/desktop/bridge';
import { renderStartupError } from '../ui/startupError';
import { mountWorldLoading } from '../ui/components/worldLoading';
import { vi } from '../i18n/vi';

async function configureContent() {
  const query = new URLSearchParams(location.search);
  if (import.meta.env.DEV && location.pathname === '/tools/admin/layout-preview.html') {
    const { layoutPreview } = await import('./devLayoutPreview');
    const preview = layoutPreview(location.search);
    setContentLocalizer((file, raw) => preview.files[file]?.(raw) ?? raw);
    applyLanguage('vi');
    document.documentElement.lang = 'vi';
    return preview;
  }
  const review = import.meta.env.DEV && query.has('dev') && query.has('m2d') && query.has('adventureReview');
  if (review) {
    const { selectTrial } = await import('../areas/adventure/logic/config/reviewScope');
    selectTrial(query.get('adventureReview') || 'map_forest_edge');
  }
  const language = review ? (query.get('lang') === 'en' ? 'en' : 'vi') : parseSettings(await readSettingsText()).language;
  applyLanguage(language);
  document.documentElement.lang = language;
  if (language === 'en') setContentLocalizer((file, raw) => localizeRaw(file, raw, contentTexts as ContentTexts));
  return null;
}

// A2: uncaught errors and rejected promises show a recoverable screen and go to the local error log.
installCrashHandlers(window, {
  report: (where, message) => {
    const bridge = (globalThis as { unin?: UninBridge }).unin;
    if (bridge) bridge.app.logError(where, message);
    else console.error(`[${where}] ${message}`);
  },
  reload: () => window.location.reload(),
});

const root = document.querySelector<HTMLDivElement>('#app');
if (root) {
  bindFocusTrap();
  const loading = mountWorldLoading(root);
  loading.describe(vi.app.worldLoading.boot);
  loading.progress(null);
  loading.show();
  configureContent()
    .then(async (preview) => {
      loading.describe(vi.app.worldLoading.boot);
      const { start } = await import('./start');
      await start(root, loading, preview);
    })
    .catch((e: unknown) => loading.showError(renderStartupError(e)));
}
