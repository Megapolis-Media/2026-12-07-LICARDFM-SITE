const widget = document.querySelector('#licard-support');
const trigger = document.querySelector('#t-support');

if (widget && trigger) {
  try {
    const response = await fetch('/support-api/config', { cache: 'no-store' });
    if (response.ok && (await response.json()).enabled === true) {
      const { mountHeaderSupport } = await import('./support-widget.js');
      mountHeaderSupport(widget, trigger);
    }
  } catch {
    // The existing site remains available if support is unavailable.
  }
}
