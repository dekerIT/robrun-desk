import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("desk", {
  setAlwaysOnTop: (enabled: boolean) => ipcRenderer.invoke("desk:always-on-top", enabled),
  notify: (title: string, body: string) => ipcRenderer.invoke("desk:notify", title, body),
  openOverlay: () => ipcRenderer.invoke("desk:overlay-open"),
  closeOverlay: () => ipcRenderer.invoke("desk:overlay-close"),
  setOverlayOpacity: (value: number) => ipcRenderer.invoke("desk:overlay-opacity", value),
  setOverlayPinned: (pinned: boolean) => ipcRenderer.invoke("desk:overlay-pinned", pinned),
  setOverlaySize: (height: number) => ipcRenderer.invoke("desk:overlay-size", height),
});
