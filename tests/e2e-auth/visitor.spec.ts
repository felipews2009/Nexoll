import { expect, test, type Page } from "@playwright/test";
import pg from "pg";
import { createOpportunity } from "../db/helpers";

const sim = "http://127.0.0.1:54999";
const unique = () => `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;
let client: pg.Client;
let slug: string;

const removeGoogleUser = () =>
  client.query("delete from auth.users where email = 'google@teste.local'");

test.beforeAll(async () => {
  const url = new URL(process.env["DATABASE_URL"]!);
  url.pathname = "/nexoll_e2e";
  client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  slug = `visitante-${unique()}`;
  await createOpportunity(client, {
    slug,
    title: "Prova do Visitante",
    edition: { opens: "2020-01-01", deadline: "2099-05-10" },
  });
});

test.afterAll(async () => {
  await removeGoogleUser();
  const where = "(select id from public.opportunities where slug = $1)";
  await client.query(`delete from public.shelf_entries where opportunity_id in ${where}`, [slug]);
  await client.query("delete from public.opportunities where slug = $1", [slug]);
  await client.end();
});

async function trySave(page: Page) {
  await page.goto(`/oportunidades/${slug}`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Salvar na estante" }).click();
  await expect(page.getByText("Para salvar esta oportunidade")).toBeVisible();
}

async function saveAndCheck(page: Page) {
  await expect(page).toHaveURL(new RegExp(`/oportunidades/${slug}$`));
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Salvar na estante" }).click();
  await page.getByRole("link", { name: "Na sua estante" }).click();
  await expect(page.getByRole("region", { name: "Próximos prazos" })).toContainText(
    "Prova do Visitante",
  );
}

test("cadastro por e-mail volta à oportunidade que a pessoa quis salvar", async ({ page }) => {
  await trySave(page);
  await page.getByRole("link", { name: "Criar conta" }).click();
  const email = `${unique()}@teste.local`;
  await page.getByLabel("Sua idade").selectOption("18_mais");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("senha-forte-1");
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("link para confirmar");
  const response = await page.request.get(`${sim}/_sim/outbox?email=${email}`);
  await page.goto(((await response.json()) as { link: string }).link);
  await saveAndCheck(page);
});

test("conta nova do Google informa a idade uma vez e volta à oportunidade", async ({ page }) => {
  await removeGoogleUser();
  await trySave(page);
  await page.getByRole("button", { name: "Continuar com Google" }).click();
  await expect(page.getByText("Falta só informar a sua idade")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Sua idade").selectOption("de_13_a_15");
  await page.getByRole("button", { name: "Confirmar" }).click();
  await saveAndCheck(page);
});

test("sem conta, a Estante do menu abre a demonstração", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Estante", exact: true }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { name: "Estante de exemplo" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Criar minha estante" })).toBeVisible();
});
