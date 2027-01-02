import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/explorar",
  "/sobre",
  "/estante/demonstracao",
  "/comunidade",
  "/auth",
  "/reset-password",
  "/termos",
  "/privacidade",
  "/regras",
  "/nao-existe",
];

for (const scheme of ["light", "dark"] as const) {
  for (const path of pages) {
    test(`${path} sem violações de acessibilidade (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test("nenhuma página tem rolagem horizontal", async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("o primeiro Tab leva ao link de pular para o conteúdo", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Pular para o conteúdo" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#conteudo")).toBeFocused();
});

test("o tema é escolhido pelo teclado e sobrevive ao recarregar", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", { name: "Escolher tema" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("menuitemradio", { name: "Escuro" }).press("Enter");
  await expect(trigger).toBeFocused();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("a navegação marca a página atual", async ({ page }) => {
  await page.goto("/explorar");
  const current = page
    .getByRole("navigation", { name: "Principal" })
    .locator("[aria-current=page]");
  await expect(current).toHaveText("Explorar");
});

test("os alvos de toque têm pelo menos 44 px", async ({ page }) => {
  await page.goto("/");
  const targets = page.locator("header a:visible, header button, nav a:visible, main a");
  for (const target of await targets.all()) {
    const box = await target.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
});

test("visitante sem conta é levado à demonstração da estante", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Organizar minha trajetória" }).click();
  await expect(page).toHaveURL(/\/estante\/demonstracao$/);
  await expect(page.getByText("Demonstração com dados fictícios")).toBeVisible();
});

test("o rodapé leva à página Sobre", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("contentinfo").getByRole("link", { name: "Sobre o Nexoll" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sobre o Nexoll" })).toBeVisible();
});

test("endereço inexistente responde 404 em português", async ({ page }) => {
  const response = await page.goto("/nao-existe");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
});

test("sem projeto configurado, as contas avisam que estão indisponíveis", async ({ page }) => {
  await page.goto("/estante");
  await expect(page).toHaveURL(/\/auth/);
  await expect(page.getByText("As contas ainda não estão disponíveis")).toBeVisible();
});

test("respostas trazem cabeçalhos de segurança e a página não viola a CSP", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy")) violations.push(message.text());
  });
  const response = await page.goto("/");
  const headers = response?.headers() ?? {};
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  await page.getByRole("link", { name: "Explorar" }).first().click();
  await expect(page).toHaveURL(/explorar/);
  expect(violations).toEqual([]);
});
