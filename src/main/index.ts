import { app, BrowserWindow, globalShortcut, ipcMain, Notification, screen, shell } from "electron";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

app.commandLine.appendSwitch("lang", "en-US");
app.setAppUserModelId("com.robrundesk.desk");

function appIcon(): string {
  const candidates = [
    join(__dirname, "../../assets/icon.ico"),
    join(process.resourcesPath, "app", "assets", "icon.ico"),
    join(app.getAppPath(), "assets", "icon.ico"),
  ];
  return candidates.find((path) => existsSync(path)) ?? candidates[0];
}

const OVERLAY_WIDTH = 300;
const OVERLAY_HOTKEY = "F8";

let mainWindow: BrowserWindow | null = null;
let overlayWindow: BrowserWindow | null = null;
let overlayPlaced = false;
let mapProcess: ChildProcess | null = null;

function resolveMapExe(): string | null {
  const candidates = [
    join(process.resourcesPath, "..", "3dmap", "3dmap-test.exe"),
    join(__dirname, "../../3dmap/3dmap-test.exe"),
    join(app.getAppPath(), "3dmap", "3dmap-test.exe"),
    join(process.cwd(), "3dmap", "3dmap-test.exe"),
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

type OverlayPlace = { x: number; y: number };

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

function overlayPlacePath(): string {
  return join(app.getPath("userData"), "overlay-place.json");
}

function readOverlayPlace(): OverlayPlace | null {
  try {
    const path = overlayPlacePath();
    if (!existsSync(path)) return null;
    const saved = JSON.parse(readFileSync(path, "utf8")) as OverlayPlace;
    if (!Number.isFinite(saved.x) || !Number.isFinite(saved.y)) return null;
    return { x: Math.round(saved.x), y: Math.round(saved.y) };
  } catch {
    return null;
  }
}

function clampOverlayPlace(place: OverlayPlace, height: number): OverlayPlace {
  const area = screen.getDisplayNearestPoint(place).workArea;
  const maxX = area.x + Math.max(0, area.width - OVERLAY_WIDTH);
  const maxY = area.y + Math.max(0, area.height - height);
  return {
    x: Math.min(Math.max(place.x, area.x), maxX),
    y: Math.min(Math.max(place.y, area.y), maxY),
  };
}

function defaultOverlayPlace(height: number): OverlayPlace {
  const area = screen.getPrimaryDisplay().workArea;
  return clampOverlayPlace({ x: area.x + area.width - OVERLAY_WIDTH - 16, y: area.y + 16 }, height);
}

function saveOverlayPlace(): void {
  if (!overlayWindow || overlayWindow.isDestroyed() || !overlayPlaced) return;
  const [x, y] = overlayWindow.getPosition();
  writeFileSync(overlayPlacePath(), JSON.stringify({ x, y }));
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
    icon: appIcon(),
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

function createOverlay(focus = true): BrowserWindow {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    if (focus) overlayWindow.show();
    else overlayWindow.showInactive();
    if (focus) overlayWindow.focus();
    return overlayWindow;
  }

  const height = 56;
  const place = clampOverlayPlace(readOverlayPlace() ?? defaultOverlayPlace(height), height);
  overlayPlaced = false;
  overlayWindow = new BrowserWindow({
    width: OVERLAY_WIDTH,
    height,
    x: place.x,
    y: place.y,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    backgroundColor: "#00000000",
    title: "ROB RUN Timers",
    icon: appIcon(),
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
  overlayWindow.on("moved", () => {
    saveOverlayPlace();
  });
  overlayWindow.on("closed", () => {
    overlayWindow = null;
    overlayPlaced = false;
  });
  overlayWindow.once("show", () => {
    overlayPlaced = true;
  });
  loadRenderer(overlayWindow, true);
  if (!focus) overlayWindow.showInactive();
  return overlayWindow;
}

function toggleOverlay(): void {
  if (overlayWindow && !overlayWindow.isDestroyed() && overlayWindow.isVisible()) {
    overlayWindow.hide();
    return;
  }
  createOverlay(false);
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
    createOverlay(true);
    return true;
  });

  ipcMain.handle("desk:overlay-close", () => {
    overlayWindow?.hide();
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

  ipcMain.handle("desk:overlay-size", (_event, height: number) => {
    if (!overlayWindow || overlayWindow.isDestroyed()) return false;
    const nextHeight = Math.min(320, Math.max(48, Math.round(Number(height) || 56)));
    const [x, y] = overlayWindow.getPosition();
    const place = clampOverlayPlace({ x, y }, nextHeight);
    overlayWindow.setBounds({ x: place.x, y: place.y, width: OVERLAY_WIDTH, height: nextHeight });
    return true;
  });

  createWindow();
  startMapWindow();
  globalShortcut.register(OVERLAY_HOTKEY, toggleOverlay);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
    startMapWindow();
  });
});

app.on("before-quit", () => {
  stopMapWindow();
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
