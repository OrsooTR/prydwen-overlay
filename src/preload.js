const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('overlay', {
  getInit: () => ipcRenderer.invoke('app:get-init'),

  setOpacity: (v) => ipcRenderer.send('app:set-opacity', v),
  setAlwaysOnTop: (v) => ipcRenderer.send('app:set-always-on-top', v),
  setAutoDetect: (v) => ipcRenderer.send('app:set-auto-detect', v),
  setClickThrough: (v) => ipcRenderer.send('app:set-click-through', v),
  hide: () => ipcRenderer.send('app:hide'),
  quit: () => ipcRenderer.send('app:quit'),
  openExternal: (url) => ipcRenderer.send('app:open-external', url),

  getBounds: () => ipcRenderer.invoke('win:get-bounds'),
  setSize: (size) => ipcRenderer.send('win:set-size', size),

  // Eventi dal main process.
  onGameDetected: (cb) =>
    ipcRenderer.on('game:detected', (_e, game) => cb(game)),
  onClickThrough: (cb) =>
    ipcRenderer.on('state:click-through', (_e, v) => cb(v)),
  onAlwaysOnTop: (cb) =>
    ipcRenderer.on('state:always-on-top', (_e, v) => cb(v)),
  onAutoDetect: (cb) =>
    ipcRenderer.on('state:auto-detect', (_e, v) => cb(v))
});
