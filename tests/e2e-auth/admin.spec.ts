import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

const sim = "http://127.0.0.1:54999";
const unique = () => `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;

async function query(sql: string, params: unknown[]) {
  const url = new URL(process.env["DATABASE_URL"]!);
  url.pathname = "/nexoll_e2e";
  const client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  await client.query(sql, params);
  await client.end();
}

async function newUser(page: Page) {
  const email = `${unique()}@teste.local`;
  await page.goto("/auth?modo=criar", { waitUntil: "networkidle" });
  await page.getByLabel("Sua idade").selectOption("18_mais");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("senha-forte-1");
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("link para confirmar");
  const response = await page.request.get(`${sim}/_sim/outbox?email=${email}`);
  const { link } = (await response.json()) as { link: string };
  await page.goto(link, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Minha conta" })).toBeVisible();
  return email;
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

test("sugestão vira rascunho; admin revisa, publica e importa", async ({ page, browser }) => {
  const title = `Sugerida ${unique()}`;
  await newUser(page);
  expect((await page.goto("/admin"))?.status()).toBe(404);
  await page.goto("/sugerir", { waitUntil: "networkidle" });
  await page.getByLabel("Nome da oportunidade").fill(title);
  await page.getByLabel("Link oficial").fill("https://example.org/sugerida");
  await page.getByLabel("Categoria").selectOption("Competições");
  await page.getByLabel("Tecnologia").check();
  await page.getByLabel("Descrição").fill("Uma competição de programação para testes.");
  await page.getByRole("button", { name: "Enviar sugestão" }).click();
  await expect(page.getByRole("status")).toContainText("Sugestão enviada");
  await expect(page.getByRole("listitem").filter({ hasText: title })).toContainText(
    "Aguardando análise",
  );
  await expect(page.getByRole("link", { name: "Admin", exact: true })).toHaveCount(0);

  const admin = await (await browser.newContext()).newPage();
  const email = await newUser(admin);
  await query("insert into public.user_roles select id, 'admin' from auth.users where email = $1", [
    email,
  ]);
  await admin.goto("/admin", { waitUntil: "networkidle" });
  await expectAccessible(admin);
  await expect(admin.getByRole("link", { name: "Admin", exact: true }).first()).toBeVisible();
  await admin.getByRole("link", { name: "Usuários" }).click();
  await expect(admin.getByRole("heading", { name: "Usuários" })).toBeVisible();
  await admin.waitForLoadState("networkidle");
  const other = admin.getByRole("listitem").filter({ hasText: "Suspender" }).first();
  await other.getByLabel("Motivo da suspensão").fill("Teste de suspensão");
  await other.getByRole("button", { name: "Suspender" }).click();
  await expect(admin.getByText("Suspensa: Teste de suspensão")).toBeVisible();
  await expectAccessible(admin);
  await admin.getByRole("button", { name: "Reativar" }).click();
  await expect(admin.getByText("Suspensa:")).toHaveCount(0);
  await admin.getByRole("link", { name: "Publicações" }).click();
  await expect(admin.getByRole("heading", { name: "Publicações", level: 1 })).toBeVisible();
  await admin.waitForLoadState("networkidle");
  await expectAccessible(admin);
  await admin.goto("/admin", { waitUntil: "networkidle" });
  const card = admin
    .getByRole("listitem")
    .filter({ hasText: "example.org/sugerida" })
    .filter({ hasText: title });
  await card.getByRole("button", { name: "Criar rascunho" }).click();
  const draft = admin.getByRole("listitem").filter({ hasText: title });
  await expect(draft).toContainText("Rascunho");

  await page.goto("/explorar?q=" + encodeURIComponent(title));
  await expect(page.getByRole("heading", { name: "0 oportunidades" })).toBeVisible();

  await draft.getByRole("link", { name: title }).click();
  await expect(admin.getByRole("heading", { name: "Editar oportunidade" })).toBeVisible();
  await admin.waitForLoadState("networkidle");
  await expectAccessible(admin);
  await admin.getByLabel("Organizador").fill("Organizador Real");
  await admin.getByLabel("Ano da edição").fill("2027");
  await admin.getByLabel("Link da fonte").fill("https://example.org/fonte");
  await admin.getByLabel("Publicada no catálogo").check();
  await admin.getByRole("button", { name: "Salvar" }).click();
  await expect(admin.getByRole("status")).toContainText("Salvo");

  await page.reload();
  await expect(page.getByRole("link", { name: title, exact: true })).toBeVisible();

  const slug = `importada-${unique()}`;
  await admin.goto("/admin/importar", { waitUntil: "networkidle" });
  const record = {
    slug,
    title: "Importada",
    organizer: "Org",
    category: "Cursos/IC",
    areas: ["Exatas"],
    summary: "Resumo",
    officialUrl: "https://example.org",
  };
  await admin.getByLabel(/Conteúdo/).fill(JSON.stringify([record]));
  await admin.getByRole("button", { name: "Simular" }).click();
  await expect(admin.getByRole("listitem").filter({ hasText: slug })).toContainText("criar");
  await admin.getByRole("button", { name: "Importar", exact: true }).click();
  await expect(admin.getByRole("status")).toContainText("1 gravadas");
  await expectAccessible(admin);

  // Não deixa dados que mudem a contagem de outros testes.
  await query("delete from public.opportunities where slug = $1 or title = $2", [slug, title]);
});
