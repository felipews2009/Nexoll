export const themes = ["system", "light", "dark"] as const;
export type Theme = (typeof themes)[number];

export const themeStorageKey = "nexoll:theme";

export function parseTheme(value: unknown): Theme {
  return themes.find((theme) => theme === value) ?? "system";
}

export function readTheme(): Theme {
  try {
    return parseTheme(window.localStorage.getItem(themeStorageKey));
  } catch {
    return "system";
  }
}

const listeners = new Set<() => void>();
let chosen: Theme | null = null;

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** A escolha desta visita vale mesmo que o armazenamento esteja bloqueado. */
export function currentTheme(): Theme {
  return chosen ?? readTheme();
}

export function applyTheme(theme: Theme): void {
  chosen = theme;
  const root = document.documentElement;
  if (theme === "system") delete root.dataset["theme"];
  else root.dataset["theme"] = theme;
  try {
    window.localStorage.setItem(themeStorageKey, theme);
  } catch {
    // Armazenamento bloqueado: o tema vale só para esta visita.
  }
  listeners.forEach((listener) => listener());
}

/** Roda no <head>, antes da primeira pintura, para o tema não piscar. */
export const themeBootScript = `try{var t=localStorage.getItem("${themeStorageKey}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
