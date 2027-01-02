import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import pg from "pg";
import { createOpportunity } from "../db/helpers";

const sim = "http://127.0.0.1:54999";
const unique = () => `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(
  new Date(),
);
const deadline = new Date(Date.parse(today) + 2 * 86_400_000).toISOString().slice(0, 10);
const br = (date: string) => date.split("-").reverse().join("/");
let client: pg.Client;
let slug: string;
let title: string;

test.beforeAll(async () => {
  const url = new URL(process.env["DATABASE_URL"]!);
  url.pathname = "/nexoll_e2e";
  client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  slug = `prazo-${unique()}`;
  title = `Prova com Prazo ${slug.slice(-5)}`;
  await createOpportunity(client, { slug, title, edition: { opens: "2020-01-01", deadline } });
});

test.afterAll(async () => {
  const where = "(select id from public.opportunities where slug = $1)";
  await client.query(`delete from public.shelf_entries where opportunity_id in ${where}`, [slug]);
  await client.query("delete from public.opportunities where slug = $1", [slug]);
  await client.end();
});

test("lembrete, resumo da semana e calendário com dados gravados", async ({ page }) => {
  const email = `${unique()}@teste.local`;
  await page.goto("/auth?modo=criar", { waitUntil: "networkidle" });
  await page.getByLabel("Sua idade").selectOption("18_mais");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("senha-forte-1");
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("link para confirmar");
  const response = await page.request.get(`${sim}/_sim/outbox?email=${email}`);
  await page.goto(((await response.json()) as { link: string }).link, { waitUntil: "networkidle" });
  await page.goto(`/oportunidades/${slug}`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Salvar na estante" }).click();
  await expect(page.getByRole("link", { name: "Na sua estante" })).toBeVisible();

  await page.goto("/estante", { waitUntil: "networkidle" });
  const reminders = page.getByRole("region", { name: "Lembretes" });
  await expect(reminders).toContainText(`encerram em 2 dias, em ${br(deadline)}`);
  await expect(page.getByRole("region", { name: "Sua semana de oportunidades" })).toContainText(
    title,
  );

  // Desativar vale depois de recarregar.
  await reminders.getByText("Configurar lembretes").click();
  await reminders.getByLabel("Receber lembretes").uncheck();
  await expect(reminders).toContainText("Os lembretes estão desativados.");
  await page.reload({ waitUntil: "networkidle" });
  await expect(reminders).toContainText("Os lembretes estão desativados.");
  await reminders.getByText("Configurar lembretes").click();
  await reminders.getByLabel("Receber lembretes").check();
  await reminders.getByRole("button", { name: "Já vi" }).click();
  await expect(reminders).toContainText("Nenhum lembrete agora.");
  await page.reload({ waitUntil: "networkidle" });
  await expect(reminders).toContainText("Nenhum lembrete agora.");

  // Data alterada aparece no resumo e gera um aviso novo.
  const changed = new Date(Date.parse(deadline) + 86_400_000).toISOString().slice(0, 10);
  await client.query(
    `update public.opportunity_editions set registration_deadline = $2
     where opportunity_id = (select id from public.opportunities where slug = $1)`,
    [slug, changed],
  );
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByText(`de ${br(deadline)} para ${br(changed)}`)).toBeVisible();
  await expect(reminders).toContainText("encerram em 3 dias");

  await page.getByRole("link", { name: "Calendário" }).click();
  await expect(page).toHaveURL(/aba=calendario/);
  await page.goto(`/estante?aba=calendario&mes=${changed.slice(0, 7)}`, {
    waitUntil: "networkidle",
  });
  await page.getByRole("link", { name: `${br(changed)}: 1 prazo` }).click();
  await expect(page.locator(`#dia-${Number(changed.slice(8))}`)).toContainText(title);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(0);
  await page.getByRole("link", { name: "Próximo mês" }).click();
  await expect(page.getByText("Nenhum prazo confirmado")).toBeVisible();
});
