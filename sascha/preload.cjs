const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sascha', {
  ask: (messages) => ipcRenderer.invoke('sascha:ask', messages),
});
