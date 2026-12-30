// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyTheme, parseTheme, readTheme, themeStorageKey } from "~/lib/theme";

beforeEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  delete document.documentElement.dataset["theme"];
});

describe("tema", () => {
  it("ignora valores desconhecidos", () => {
    expect(parseTheme("roxo")).toBe("system");
    expect(parseTheme(null)).toBe("system");
  });

  it("aplica e lembra a escolha", () => {
    applyTheme("dark");
    expect(document.documentElement.dataset["theme"]).toBe("dark");
    expect(readTheme()).toBe("dark");
  });

  it("volta a seguir o aparelho", () => {
    applyTheme("dark");
    applyTheme("system");
    expect(document.documentElement.dataset["theme"]).toBeUndefined();
    expect(window.localStorage.getItem(themeStorageKey)).toBe("system");
  });

  it("funciona com o armazenamento bloqueado", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    expect(() => applyTheme("light")).not.toThrow();
    expect(document.documentElement.dataset["theme"]).toBe("light");
    expect(readTheme()).toBe("system");
  });
});
