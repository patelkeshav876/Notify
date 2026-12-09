export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "jg_theme";

export function getStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {}
  return "light";
}

export function applyTheme(mode: ThemeMode) {
  if (typeof window === "undefined") return;
  try {
    document.documentElement.classList.toggle("dark", mode === "dark");
    localStorage.setItem(THEME_STORAGE_KEY, mode);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", mode === "dark" ? "#11100e" : "#f7f4ef");
    }

    const cap = (window as {
      Capacitor?: {
        Plugins?: {
          StatusBar?: {
            setStyle?: (opts: { style: string }) => Promise<void>;
            setBackgroundColor?: (opts: { color: string }) => Promise<void>;
          };
        };
      };
    }).Capacitor;

    if (cap?.Plugins?.StatusBar) {
      cap.Plugins.StatusBar.setStyle?.({
        style: mode === "dark" ? "DARK" : "LIGHT",
      }).catch(() => {});
      cap.Plugins.StatusBar.setBackgroundColor?.({
        color: mode === "dark" ? "#11100e" : "#f7f4ef",
      }).catch(() => {});
    }

    window.dispatchEvent(new CustomEvent("jg-theme-sync", { detail: mode }));
  } catch {}
}
