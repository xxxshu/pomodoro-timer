const IpcBridge = {
  getSettings: () => window.electronAPI.getSettings(),
  saveSettings: (s) => window.electronAPI.saveSettings(s),

  getStats: () => window.electronAPI.getStats(),
  saveStats: (s) => window.electronAPI.saveStats(s),

  setAlwaysOnTop: (f) => window.electronAPI.setAlwaysOnTop(f),
  getAlwaysOnTop: () => window.electronAPI.getAlwaysOnTop(),

  showNotification: (title, body) => window.electronAPI.showNotification(title, body),

  onTrayCommand: (cb) => window.electronAPI.onTrayCommand(cb)
};
