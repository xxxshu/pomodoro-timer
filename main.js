const { app, BrowserWindow, Tray, Menu, ipcMain, Notification, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

let win = null;
let tray = null;
let isQuitting = false;

let dataDir, iconCachePath, settingsPath, statsPath;

function initPaths() {
  const userDataPath = app.getPath('userData');
  dataDir = app.isPackaged
    ? path.join(userDataPath, 'data')
    : path.join(__dirname, 'data');
  iconCachePath = path.join(userDataPath, 'icon.png');
  settingsPath = path.join(dataDir, 'settings.json');
  statsPath = path.join(dataDir, 'stats.json');
}

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function getDefaultSettings() {
  return {
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    longBreakInterval: 4,
    alwaysOnTop: false
  };
}

function readJSON(filePath, defaults) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    }
  } catch (_) { /* corrupted file, return defaults */ }
  return defaults;
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function loadCachedIcon() {
  try {
    if (fs.existsSync(iconCachePath) && fs.statSync(iconCachePath).size > 500) {
      const img = nativeImage.createFromPath(iconCachePath);
      if (!img.isEmpty()) return img;
    }
  } catch (_) { /* fall through */ }
  const bundledPath = path.join(__dirname, 'renderer', 'assets', 'icon.png');
  try {
    if (fs.existsSync(bundledPath) && fs.statSync(bundledPath).size > 500) {
      const buf = fs.readFileSync(bundledPath);
      const img = nativeImage.createFromBuffer(buf, { width: 256, height: 256 });
      if (!img.isEmpty()) return img;
    }
  } catch (_) { /* fall through */ }
  return null;
}

async function generateAppIcon() {
  const cached = loadCachedIcon();
  if (cached) return cached;

  const svgPath = path.join(__dirname, 'renderer', 'assets', 'icon-tomato.svg');
  try {
    const svgContent = fs.readFileSync(svgPath, 'utf-8');
    const html = `<!DOCTYPE html><html><head><style>body{margin:0;background:transparent;width:256px;height:256px;display:flex;align-items:center;justify-content:center;overflow:hidden}</style></head><body>${svgContent}</body></html>`;

    const offWin = new BrowserWindow({
      width: 256, height: 256,
      show: false, frame: false, transparent: true,
      webPreferences: {
        offscreen: true,
        nodeIntegration: false,
        contextIsolation: true
      }
    });

    await offWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    // Wait for the first paint to ensure content is rendered
    await new Promise(resolve => {
      offWin.webContents.once('paint', () => setTimeout(resolve, 200));
    });

    const rawImage = await offWin.webContents.capturePage();
    offWin.close();

    const resized = rawImage.resize({ width: 256, height: 256 });
    const pngBuffer = resized.toPNG();
    try { fs.writeFileSync(iconCachePath, pngBuffer); } catch (_) { /* cache best-effort */ }
    return nativeImage.createFromBuffer(pngBuffer);
  } catch (_) {
    return nativeImage.createEmpty();
  }
}

function createWindow(appIcon) {
  win = new BrowserWindow({
    width: 380,
    height: 550,
    minWidth: 300,
    minHeight: 420,
    resizable: true,
    backgroundColor: '#F7F2EC',
    show: false,
    title: '番茄钟',
    icon: appIcon,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  win.once('ready-to-show', () => {
    const settings = readJSON(settingsPath, getDefaultSettings());
    if (settings.alwaysOnTop) {
      win.setAlwaysOnTop(true);
    }
    win.show();
  });

  win.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      win.hide();
    }
  });
}

function createTray(appIcon) {
  const trayIcon = appIcon.resize({ width: 16, height: 16 });
  tray = new Tray(trayIcon);
  tray.setToolTip('番茄钟');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示/隐藏',
      click: () => {
        if (win.isVisible()) {
          win.hide();
        } else {
          win.show();
          win.focus();
        }
      }
    },
    {
      label: '开始 / 暂停',
      click: () => win.webContents.send('tray-command', 'toggle')
    },
    {
      label: '重置',
      click: () => win.webContents.send('tray-command', 'reset')
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    win.show();
    win.focus();
  });
}

function registerIPC() {
  ipcMain.handle('get-settings', () => readJSON(settingsPath, getDefaultSettings()));
  ipcMain.handle('save-settings', (_e, settings) => {
    writeJSON(settingsPath, settings);
    return true;
  });

  ipcMain.handle('get-stats', () => readJSON(statsPath, {}));
  ipcMain.handle('save-stats', (_e, stats) => {
    writeJSON(statsPath, stats);
    return true;
  });

  ipcMain.handle('set-always-on-top', (_e, flag) => {
    if (win) win.setAlwaysOnTop(flag);
    return true;
  });
  ipcMain.handle('get-always-on-top', () => (win ? win.isAlwaysOnTop() : false));

  ipcMain.handle('show-notification', (_e, title, body) => {
    if (Notification.isSupported()) {
      const n = new Notification({ title, body, icon: path.join(__dirname, 'renderer', 'assets', 'icon.png') });
      n.on('click', () => {
        if (win) {
          win.show();
          win.focus();
        }
      });
      n.show();
    }
    return true;
  });
}

app.whenReady().then(async () => {
  initPaths();
  Menu.setApplicationMenu(null);
  ensureDataDir();
  registerIPC();
  const appIcon = await generateAppIcon();
  createWindow(appIcon);
  createTray(appIcon);
});

app.on('before-quit', () => { isQuitting = true; });
app.on('window-all-closed', () => { /* keep alive on Windows via tray */ });
app.on('activate', () => {
  if (win) win.show();
});
