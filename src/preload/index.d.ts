export {};

declare global {
  interface Window {
    desk?: {
      setAlwaysOnTop: (enabled: boolean) => Promise<boolean>;
      notify: (title: string, body: string) => Promise<boolean>;
      openOverlay: () => Promise<boolean>;
      closeOverlay: () => Promise<boolean>;
      setOverlayOpacity: (value: number) => Promise<number>;
      setOverlayPinned: (pinned: boolean) => Promise<boolean>;
      setOverlaySize: (height: number) => Promise<boolean>;
    };
  }
}
