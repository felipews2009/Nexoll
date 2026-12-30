import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";
import { createOpportunity } from "../db/helpers";

const sim = "http://127.0.0.1:54999";
const unique = () => `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;
let client: pg.Client;
let slug: string;

test.beforeAll(async () => {
  const url = new URL(process.env["DATABASE_URL"]!);
  url.pathname = "/nexoll_e2e";
  client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  slug = `estante-${unique()}`;
  await createOpportunity(client, { slug, title: "Prova da Estante" });
});

test.afterAll(async () => {
  const where = "(select id from public.opportunities where slug = $1)";
  await client.query(`delete from public.shelf_entries where opportunity_id in ${where}`, [slug]);
  await client.query("delete from public.opportunities where slug = $1", [slug]);
  await client.end();
});

async function signUp(page: Page, age: string) {
  const email = `${unique()}@teste.local`;
  await page.goto("/auth?modo=criar", { waitUntil: "networkidle" });
  await page.getByLabel("Sua idade").selectOption(age);
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("senha-forte-1");
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("link para confirmar");
  const response = await page.request.get(`${sim}/_sim/outbox?email=${email}`);
  const { link } = (await response.json()) as { link: string };
  await page.goto(link, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Minha conta" })).toBeVisible();
}

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("salva, leva à sala de troféus, cria metas, e outra pessoa segue e aplaude", async ({
  page,
  browser,
}) => {
  await signUp(page, "18_mais");
  const username = unique();
  await page.getByLabel("Nome de usuário").fill(username);
  await page.getByLabel("Tornar meu perfil público").check();
  await page.getByRole("button", { name: "Salvar perfil" }).click();
  await expect(page.getByRole("status")).toContainText("Perfil salvo");

  await page.goto(`/oportunidades/${slug}`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Salvar na estante" }).click();
  await expect(page.getByRole("link", { name: "Na sua estante" })).toBeVisible();

  await page.goto("/estante", { waitUntil: "networkidle" });
  await page.getByText("Editar", { exact: true }).click();
  await page.getByLabel("Onde fica").selectOption("conquistas");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "resultado e ano" })).toBeVisible();
  await page.getByLabel("Resultado").fill("Medalha de bronze");
  await page.getByLabel("Ano").fill("2026");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByText("Medalha de bronze (2026)")).toBeVisible();

  await page.getByLabel("Nova meta").fill("Estudar geometria");
  await page.getByRole("button", { name: "Adicionar meta" }).click();
  await page.getByRole("checkbox", { name: "Estudar geometria" }).check();
  await expect(page.getByRole("checkbox", { name: "Estudar geometria" })).toBeChecked();
  await expect(page.getByLabel("Nova meta")).toHaveValue("");
  await expectAccessible(page);

  const fan = await (await browser.newContext()).newPage();
  await signUp(fan, "17");
  const profile = new URL(`/u/${username}`, page.url()).toString();
  await fan.goto(profile, { waitUntil: "networkidle" });
  await fan.getByRole("button", { name: "Seguir", exact: true }).click();
  await expect(fan.getByRole("button", { name: /Seguindo/ })).toBeVisible();
  await fan.getByRole("button", { name: "Aplaudir" }).click();
  await expect(fan.getByText("1 aplauso", { exact: true })).toBeVisible();
  await expectAccessible(fan);
});
