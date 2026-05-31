const Settings = (() => {
  let overlay, panel;
  let _onSave = null;

  function init(settings, callbacks) {
    overlay = document.getElementById('settings-overlay');
    panel = document.getElementById('settings-panel');
    _onSave = callbacks ? callbacks.onSave : null;

    document.getElementById('setting-work').value = settings.workDuration;
    document.getElementById('setting-short-break').value = settings.shortBreakDuration;
    document.getElementById('setting-long-break').value = settings.longBreakDuration;
    document.getElementById('setting-interval').value = settings.longBreakInterval;

    document.getElementById('btn-settings-close').addEventListener('click', () => saveAndClose());
    document.getElementById('btn-settings').addEventListener('click', () => open());

    // Close on overlay click (outside panel)
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) saveAndClose();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
        saveAndClose();
      }
    });
  }

  function open() {
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function saveAndClose() {
    const settings = readValues();
    overlay.classList.add('hidden');
    overlay.setAttribute('aria-hidden', 'true');
    if (_onSave) _onSave(settings);
  }

  function readValues() {
    return {
      workDuration: clampInt(document.getElementById('setting-work').value, 1, 120, 25),
      shortBreakDuration: clampInt(document.getElementById('setting-short-break').value, 1, 30, 5),
      longBreakDuration: clampInt(document.getElementById('setting-long-break').value, 1, 60, 15),
      longBreakInterval: clampInt(document.getElementById('setting-interval').value, 1, 10, 4)
    };
  }

  function clampInt(val, min, max, fallback) {
    const n = parseInt(val, 10);
    if (isNaN(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  return { init, open };
})();
