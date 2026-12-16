import { createRoot } from 'react-dom/client';
import { createController, findPlayer, findVideo, Overlay } from '@/modules/overlay';
import type { TabMessage } from '@/shared/messaging/types';
import './style.css';

export default defineContentScript({
  // The whole site, because both are single-page apps that reach videos without a reload.
  matches: ['*://*.youtube.com/*', '*://*.udemy.com/*'],
  cssInjectionMode: 'ui',

  main(ctx) {
    let host: HTMLElement | null = null;
    let unmount: (() => void) | null = null;

    const mount = async () => {
      const video = findVideo();
      const player = video && findPlayer(video);
      // The site replaces its player on navigation, taking the overlay with it.
      if (!player || (host === player && player.isConnected)) return;
      unmount?.();
      host = player;
      if (getComputedStyle(player).position === 'static') player.style.position = 'relative';

      const ui = await createShadowRootUi(ctx, {
        name: 'video-localization-overlay',
        position: 'inline',
        anchor: player,
        // Keeps clicks and key presses from reaching the site's player shortcuts.
        isolateEvents: ['click', 'dblclick', 'mousedown', 'keydown', 'keyup', 'keypress'],
        onMount: (container) => {
          const root = createRoot(container);
          root.render(<Overlay controller={controller} />);
          return root;
        },
        onRemove: (root) => root?.unmount(),
      });
      ui.mount();
      unmount = () => ui.remove();
    };

    const controller = createController(() => void mount());

    browser.runtime.onMessage.addListener((message: TabMessage, _sender, sendResponse) => {
      void controller.handle(message).then(sendResponse);
      return true;
    });
    ctx.addEventListener(window, 'wxt:locationchange', ({ newUrl }) =>
      controller.handleLocationChange(newUrl.href),
    );
    ctx.onInvalidated(() => controller.reset());
  },
});
