import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

const sim = "http://127.0.0.1:54999";
const unique = () => `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;

async function database() {
  const url = new URL(process.env["DATABASE_URL"]!);
  url.pathname = "/nexoll_e2e";
  const client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  return client;
}

async function newUser(page: Page, age: string) {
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

test("publica, modera, apoia, denuncia, remove com motivo e recorre", async ({ page, browser }) => {
  const open = async () => (await browser.newContext()).newPage();
  const title = `Dica ${unique()}`;

  await newUser(page, "18_mais");
  await page.goto("/comunidade", { waitUntil: "networkidle" });
  await page.getByText("Escrever uma publicação").click();
  await page.getByLabel("Tipo", { exact: true }).selectOption("dica");
  await page.getByLabel("Título", { exact: true }).fill(title);
  await page
    .getByLabel("Texto", { exact: true })
    .fill("Revise provas antigas. Dúvidas em www.exemplo.com");
  await page.getByRole("button", { name: "Publicar", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Enviada para análise");
  await expect(page.getByRole("heading", { name: title })).toHaveCount(0);

  const staff = await open();
  const email = await newUser(staff, "18_mais");
  expect((await staff.goto("/admin/moderacao"))?.status()).toBe(404);
  const client = await database();
  await client.query(
    "insert into public.user_roles select id, 'moderator' from auth.users where email = $1",
    [email],
  );
  await client.end();
  await staff.goto("/admin/moderacao", { waitUntil: "networkidle" });
  const pending = staff.getByRole("listitem").filter({ hasText: title });
  await expectAccessible(staff);
  await pending.getByRole("button", { name: "Aprovar" }).click();
  await expect(pending).toHaveCount(0);

  const reader = await open();
  await newUser(reader, "17");
  await reader.goto("/comunidade", { waitUntil: "networkidle" });
  const post = reader.getByRole("article").filter({ hasText: title });
  await expect(post).toContainText("Estudante (perfil privado)");
  await post.getByRole("button", { name: "Apoiar" }).click();
  await expect(post.getByText("1 apoio", { exact: true })).toBeVisible();
  await post.getByText("0 comentários").click();
  await post.getByLabel("Seu comentário").fill("Boa dica!");
  await post.getByRole("button", { name: "Comentar" }).click();
  await expect(post.getByRole("status").filter({ hasText: "publicado" })).toBeVisible();
  await expect(post.getByText("1 comentário")).toBeVisible();
  await post.getByText("Denunciar publicação").click();
  await post.getByLabel("Motivo da denúncia").fill("Parece propaganda");
  await post.getByRole("button", { name: "Enviar denúncia" }).click();
  await expect(post.getByRole("status").filter({ hasText: "Denúncia enviada" })).toBeVisible();
  await expectAccessible(reader);

  await staff.reload({ waitUntil: "networkidle" });
  const reported = staff.getByRole("listitem").filter({ hasText: title }).filter({
    hasText: "Parece propaganda",
  });
  await reported.getByLabel("Motivo (obrigatório para remover)").fill("Fora das regras");
  await reported.getByRole("button", { name: "Remover" }).click();
  await expect
    .poll(async () => {
      await reader.reload();
      return reader.getByRole("heading", { name: title }).count();
    })
    .toBe(0);

  await page.goto("/minhas-publicacoes", { waitUntil: "networkidle" });
  const mine = page.getByRole("listitem").filter({ hasText: title });
  await expect(mine).toContainText("Motivo da remoção: Fora das regras");
  await mine.getByLabel("Por que rever?").fill("Não é propaganda");
  await mine.getByRole("button", { name: "Pedir revisão" }).click();
  await expect(mine).toContainText("Recurso enviado");

  await staff.reload({ waitUntil: "networkidle" });
  await expect(staff.getByText("Recurso: Não é propaganda").first()).toBeVisible();
});

test("texto sem problema é publicado na hora", async ({ page }) => {
  // Título legível: um código aleatório pode cair no filtro de "texto sem sentido".
  const title = `Direta ${Math.floor(Math.random() * 10_000)}`;
  await newUser(page, "18_mais");
  await page.goto("/comunidade", { waitUntil: "networkidle" });
  await page.getByText("Escrever uma publicação").click();
  await page.getByLabel("Tipo", { exact: true }).selectOption("dica");
  await page.getByLabel("Título", { exact: true }).fill(title);
  await page.getByLabel("Texto", { exact: true }).fill("Revise provas antigas.");
  await page.getByRole("button", { name: "Publicar", exact: true }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
});

test("até 16 anos lê, mas não publica", async ({ page }) => {
  await newUser(page, "16");
  await page.goto("/comunidade", { waitUntil: "networkidle" });
  await expect(page.getByText("ainda não publicar")).toBeVisible();
  await expect(page.getByText("Escrever uma publicação")).toHaveCount(0);
});
