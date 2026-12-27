import { app, BrowserWindow, ipcMain, Notification, shell } from "electron";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

let mainWindow: BrowserWindow | null = null;
let overlayWindow: BrowserWindow | null = null;
let mapProcess: ChildProcess | null = null;

function resolveMapExe(): string | null {
  const candidates = [
    join(process.resourcesPath, "..", "maps-api", "maps-api.exe"),
    join(__dirname, "../../maps-api/maps-api.exe"),
    join(app.getAppPath(), "maps-api", "maps-api.exe"),
    join(process.cwd(), "maps-api", "maps-api.exe"),
  ];
  return candidates.find((path) => existsSync(path)) ?? null;
}

function startMapWindow(): void {
  if (mapProcess && mapProcess.exitCode === null) return;
  const exe = resolveMapExe();
  if (!exe) return;
  mapProcess = spawn(exe, [], {
    cwd: dirname(exe),
    stdio: "ignore",
    windowsHide: false,
  });
  mapProcess.on("exit", () => {
    mapProcess = null;
  });
}

function stopMapWindow(): void {
  if (!mapProcess || mapProcess.killed) return;
  mapProcess.kill();
  mapProcess = null;
}

function rendererUrl(overlay = false): string | null {
  if (!process.env.ELECTRON_RENDERER_URL) return null;
  const url = new URL(process.env.ELECTRON_RENDERER_URL);
  if (overlay) url.searchParams.set("overlay", "1");
  return url.toString();
}

function loadRenderer(window: BrowserWindow, overlay = false): void {
  const url = rendererUrl(overlay);
  if (url) {
    void window.loadURL(url);
    return;
  }
  void window.loadFile(join(__dirname, "../renderer/index.html"), overlay ? { query: { overlay: "1" } } : undefined);
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 980,
    minHeight: 680,
    backgroundColor: "#141415",
    autoHideMenuBar: true,
    title: "ROB RUN Desk",
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
    overlayWindow?.close();
  });

  loadRenderer(mainWindow);
}

function createOverlay(): BrowserWindow {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.show();
    overlayWindow.focus();
    return overlayWindow;
  }

  overlayWindow = new BrowserWindow({
    width: 320,
    height: 420,
    minWidth: 260,
    minHeight: 220,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false,
    backgroundColor: "#00000000",
    title: "ROB RUN Timers",
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  overlayWindow.setAlwaysOnTop(true, "screen-saver");
  overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  overlayWindow.on("page-title-updated", (event) => {
    event.preventDefault();
  });
  overlayWindow.on("closed", () => {
    overlayWindow = null;
  });
  loadRenderer(overlayWindow, true);
  return overlayWindow;
}

app.whenReady().then(() => {
  ipcMain.handle("desk:always-on-top", (event, enabled: boolean) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    window?.setAlwaysOnTop(Boolean(enabled), "screen-saver");
    return window?.isAlwaysOnTop() ?? false;
  });

  ipcMain.handle("desk:notify", (_event, title: string, body: string) => {
    if (!Notification.isSupported()) return false;
    new Notification({ title, body }).show();
    return true;
  });

  ipcMain.handle("desk:overlay-open", () => {
    createOverlay();
    return true;
  });

  ipcMain.handle("desk:overlay-close", () => {
    overlayWindow?.close();
    return true;
  });

  ipcMain.handle("desk:overlay-opacity", (_event, value: number) => {
    const opacity = Math.min(1, Math.max(0.35, Number(value) || 0.92));
    overlayWindow?.setOpacity(opacity);
    return opacity;
  });

  ipcMain.handle("desk:overlay-pinned", (_event, pinned: boolean) => {
    overlayWindow?.setAlwaysOnTop(Boolean(pinned), "screen-saver");
    return overlayWindow?.isAlwaysOnTop() ?? false;
  });

  createWindow();
  startMapWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
    startMapWindow();
  });
});

app.on("before-quit", () => {
  stopMapWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
