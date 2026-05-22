const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (s) => ipcRenderer.invoke('save-settings', s),

  getStats: () => ipcRenderer.invoke('get-stats'),
  saveStats: (s) => ipcRenderer.invoke('save-stats', s),

  setAlwaysOnTop: (f) => ipcRenderer.invoke('set-always-on-top', f),
  getAlwaysOnTop: () => ipcRenderer.invoke('get-always-on-top'),

  showNotification: (title, body) => ipcRenderer.invoke('show-notification', title, body),

  onTrayCommand: (cb) => {
    ipcRenderer.on('tray-command', (_e, cmd) => cb(cmd));
  }
});
