import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import pg from "pg";
import { createOpportunity } from "../db/helpers";

// Dados de teste, só no banco local do simulador.
test.beforeAll(async () => {
  const url = new URL(process.env["DATABASE_URL"]!);
  url.pathname = "/nexoll_e2e";
  const client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  await client.query("delete from public.opportunities");
  await createOpportunity(client, {
    slug: "olimpiada-aberta",
    title: "Olimpíada Aberta",
    category: "Olimpíadas Científicas",
    edition: { opens: "2020-01-01", deadline: "2099-05-10", states: ["SP"] },
  });
  await createOpportunity(client, {
    slug: "olimpiada-encerrada",
    title: "Olimpíada Encerrada",
    category: "Olimpíadas Científicas",
    edition: { year: 2020, deadline: "2020-05-10" },
  });
  await createOpportunity(client, { slug: "rascunho", title: "Rascunho", published: false });
  for (let i = 1; i <= 12; i++) {
    await createOpportunity(client, { slug: `extra-${i}`, title: `Extra ${i}` });
  }
  await client.end();
});

test("a página inicial destaca só o que não encerrou", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Olimpíada Aberta" })).toBeVisible();
  await expect(page.getByText("Olimpíada Encerrada")).toHaveCount(0);
});

test("pagina de 12 em 12 e não mostra rascunhos", async ({ page }) => {
  await page.goto("/explorar");
  await expect(page.getByRole("heading", { name: "14 oportunidades" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(12);
  await expect(page.getByText("Rascunho")).toHaveCount(0);
  await page.getByRole("link", { name: "Próxima" }).click();
  await expect(page).toHaveURL(/pagina=2/);
  await expect(page.getByRole("article")).toHaveCount(2);
});

test("filtra e busca, guardando tudo na URL", async ({ page }) => {
  await page.goto("/explorar", { waitUntil: "networkidle" });
  const form = page.getByRole("search");
  await form.getByLabel("Buscar").fill("olimpiada");
  await form.getByText("Filtros avançados").click();
  await form.locator("summary", { hasText: "Situação" }).click();
  await form.getByLabel("Inscrições abertas").check();
  await form.getByRole("button", { name: "Aplicar filtros" }).click();
  await expect(page).toHaveURL(/q=olimpiada.*status=aberto/);
  await expect(page.getByRole("heading", { name: "1 oportunidade" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("link", { name: "Olimpíada Aberta" })).toBeVisible();
});

test("filtros rápidos combinam entre si, aparecem como ativos e saem de uma vez", async ({
  page,
}) => {
  await page.goto("/explorar", { waitUntil: "networkidle" });
  await page.getByRole("search").getByLabel("Buscar").fill("olimpiada");
  const open = page.getByRole("button", { name: "Inscrições abertas" });
  await open.click();
  await expect(page).toHaveURL(/q=olimpiada.*status=aberto/);
  await expect(open).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "1 oportunidade" })).toBeVisible();
  await expect(page.getByRole("article")).toContainText("10/05/2099");
  await page.getByRole("button", { name: "Online" }).click();
  await expect(page).toHaveURL(/modalidade=online/);
  await expect(page).toHaveURL(/status=aberto/);
  await page.getByRole("link", { name: "Online, remover filtro" }).click();
  await expect(page).not.toHaveURL(/modalidade/);
  await page.getByRole("link", { name: "Limpar tudo" }).click();
  await expect(page).toHaveURL(/\/explorar$/);
  await expect(page.getByRole("heading", { name: "14 oportunidades" })).toBeVisible();
});

test("detalhe aberto oferece calendário; encerrado não parece aberto", async ({ page }) => {
  await page.goto("/oportunidades/olimpiada-aberta");
  await expect(page.getByRole("heading", { level: 1, name: "Olimpíada Aberta" })).toBeVisible();
  const ics = await page.request.get("/calendario/olimpiada-aberta");
  expect(ics.headers()["content-type"]).toContain("text/calendar");
  expect(await ics.text()).toContain("DTSTART;VALUE=DATE:20990510");

  await page.goto("/oportunidades/olimpiada-encerrada");
  await expect(page.getByText("não estão mais abertas")).toBeVisible();
  await expect(page.getByRole("link", { name: "Adicionar ao calendário" })).toHaveCount(0);
  expect((await page.request.get("/calendario/olimpiada-encerrada")).status()).toBe(404);
});

test("rascunho não existe para o público", async ({ page }) => {
  expect((await page.goto("/oportunidades/rascunho"))?.status()).toBe(404);
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/oportunidades/olimpiada-aberta");
  expect(sitemap).not.toContain("rascunho");
});

test("catálogo e detalhe sem violações de acessibilidade e sem rolagem lateral", async ({
  page,
}) => {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const path of [
      "/explorar",
      "/explorar?status=aberto&taxa=gratuita",
      "/oportunidades/olimpiada-aberta",
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations, path).toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  }
});
