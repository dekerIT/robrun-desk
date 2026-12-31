const OPACITY_KEY = "robrun-desk-overlay-opacity";
const PIN_KEY = "robrun-desk-overlay-pin";

export function readOverlayOpacity(): number {
  const value = Number(localStorage.getItem(OPACITY_KEY));
  return Number.isFinite(value) && value >= 0.35 && value <= 1 ? value : 0.92;
}

export function readOverlayPinned(): boolean {
  return localStorage.getItem(PIN_KEY) !== "0";
}

export function writeOverlayOpacity(value: number): number {
  const opacity = Math.min(1, Math.max(0.35, value));
  localStorage.setItem(OPACITY_KEY, String(opacity));
  return opacity;
}

export function writeOverlayPinned(pinned: boolean): boolean {
  localStorage.setItem(PIN_KEY, pinned ? "1" : "0");
  return pinned;
}
