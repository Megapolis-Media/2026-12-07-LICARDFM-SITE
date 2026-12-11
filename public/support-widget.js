import './assets/vendor/megapolis-support/v1.4.0.js?rev=abort-compat';
import { supportColors } from './support-colors.js';

const headerLayout = new CSSStyleSheet();
headerLayout.replaceSync(`
  :host { --green: var(--support-widget-accent); }

  .primary, .chat-head { color: var(--support-widget-text); }
  .text-action { color: var(--support-widget-ink); }
  :focus-visible { outline-color: var(--support-widget-ink); }
  .widget .launcher { display: none; }

  @supports (color: color-mix(in srgb, black, white)) {
    .message.visitor, .recovery {
      background: color-mix(in srgb, var(--green) 16%, white);
      border-color: color-mix(in srgb, var(--green) 40%, white);
    }
  }

  .widget {
    --panel-top: 76px;
    inset-block: var(--panel-top) auto;
  }

  .chat-panel, .chat-panel--thread {
    max-height: calc(100dvh - var(--panel-top) - max(12px, env(safe-area-inset-bottom)));
  }

  @media (max-width: 640px) {
    .widget { --panel-top: 64px; }
  }
`);

export function mountHeaderSupport(widget, trigger) {
  const { accent, text, ink } = supportColors(widget);
  widget.style.setProperty('--support-widget-accent', accent);
  widget.style.setProperty('--support-widget-text', text);
  widget.style.setProperty('--support-widget-ink', ink);
  const surface = widget.shadowRoot;
  surface.adoptedStyleSheets = [...surface.adoptedStyleSheets, headerLayout];
  widget.hidden = false;

  function syncTrigger() {
    const launcher = surface.querySelector('.launcher');
    if (!launcher) return;
    const wasOpen = trigger.getAttribute('aria-expanded') === 'true';
    const isOpen = launcher.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', String(isOpen));
    trigger.hidden = false;
    if (wasOpen && !isOpen && (document.activeElement === document.body || document.activeElement === widget)) {
      trigger.focus({ preventScroll: true });
    }
  }

  const observer = new MutationObserver(syncTrigger);
  observer.observe(surface, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-expanded'] });
  trigger.addEventListener('click', () => surface.querySelector('.launcher')?.click());
  syncTrigger();
}
