import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const sim = "http://127.0.0.1:54999";
const password = "senha-forte-1";
const unique = () => `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;

async function lastLink(page: Page, email: string) {
  const response = await page.request.get(`${sim}/_sim/outbox?email=${email}`);
  return ((await response.json()) as { link: string }).link;
}

async function signUp(page: Page, email: string, age: string) {
  await page.goto("/auth?modo=criar", { waitUntil: "networkidle" });
  await page.getByLabel("Sua idade").selectOption(age);
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
}

async function signUpAndConfirm(page: Page, email: string, age: string) {
  await signUp(page, email, age);
  await expect(page.getByRole("status")).toContainText("link para confirmar");
  await page.goto(await lastLink(page, email), { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Minha conta" })).toBeVisible();
}

async function signIn(page: Page, email: string, secret: string) {
  await page.goto("/auth", { waitUntil: "networkidle" });
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(secret);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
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

test("página protegida leva ao login e volta para ela", async ({ page }) => {
  const email = `${unique()}@teste.local`;
  await signUpAndConfirm(page, email, "18_mais");
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();

  await page.goto("/estante", { waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/auth\?next=%2Festante/);
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Minha estante" })).toBeVisible();
});

test("sessão em cookie httpOnly e página sem cache compartilhado", async ({ page, context }) => {
  await signUpAndConfirm(page, `${unique()}@teste.local`, "18_mais");
  const session = (await context.cookies()).filter((c) => c.name.includes("-auth-token"));
  expect(session.length).toBeGreaterThan(0);
  expect(session.every((c) => c.httpOnly && c.sameSite === "Lax")).toBe(true);
  const response = await page.reload();
  expect(response?.headers()["cache-control"]).toContain("no-store");
});

test("perfil público aparece para visitantes; privado responde 404", async ({ page, browser }) => {
  await signUpAndConfirm(page, `${unique()}@teste.local`, "17");
  const username = unique();
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Nome de usuário").fill(username);
  await page.getByLabel("Nome exibido").fill("Ana Teste");
  await page.getByLabel("Tecnologia").check();
  await page.getByRole("button", { name: "Salvar perfil" }).click();
  await expect(page.getByRole("status")).toContainText("Perfil salvo");

  const visitor = await (await browser.newContext()).newPage();
  const address = new URL(`/u/${username}`, page.url()).toString();
  expect((await visitor.goto(address))?.status()).toBe(404);
  // O próprio dono também não vê a versão pública enquanto for privado.
  expect((await page.request.get(address)).status()).toBe(404);

  await page.goto("/conta", { waitUntil: "networkidle" });
  await page.getByLabel("Tornar meu perfil público").check();
  await page.getByRole("button", { name: "Salvar perfil" }).click();
  await expect(page.getByRole("status")).toContainText("Perfil salvo");
  expect((await visitor.goto(address))?.status()).toBe(200);
  await expect(visitor.getByRole("heading", { name: "Ana Teste" })).toBeVisible();
  await expectAccessible(visitor);
});

test("quem tem 16 anos não consegue tornar o perfil público", async ({ page }) => {
  await signUpAndConfirm(page, `${unique()}@teste.local`, "16");
  await expect(page.getByText("Perfis públicos só estão disponíveis")).toBeVisible();
  await expect(page.getByLabel("Tornar meu perfil público")).toHaveCount(0);
  await expectAccessible(page);
});

test("12 anos ou menos não cria conta", async ({ page }) => {
  const email = `${unique()}@teste.local`;
  await signUp(page, email, "ate_12");
  await expect(page.getByRole("alert")).toContainText("12 anos ou menos");
  expect(await lastLink(page, email)).toBeNull();
});

test("senha errada mostra mensagem genérica em português", async ({ page }) => {
  await signIn(page, "ninguem@teste.local", "senha-errada-1");
  await expect(page.getByRole("alert")).toHaveText("E-mail ou senha incorretos.");
});

test("recuperação de senha do pedido ao novo login", async ({ page }) => {
  const email = `${unique()}@teste.local`;
  await signUpAndConfirm(page, email, "18_mais");
  await page.getByRole("button", { name: "Sair" }).click();
  await page.waitForURL(/\/$/);

  await page.goto("/auth?modo=recuperar", { waitUntil: "networkidle" });
  await page.getByLabel("E-mail").fill(email);
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(page.getByRole("status")).toContainText("Se existir uma conta");

  await page.goto(await lastLink(page, email), { waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/reset-password/);
  await page.getByLabel("Nova senha").fill("outra-senha-2");
  await page.getByRole("button", { name: "Salvar nova senha" }).click();
  await expect(page.getByRole("status")).toContainText("Senha atualizada");

  await page.context().clearCookies();
  await signIn(page, email, "outra-senha-2");
  await expect(page.getByRole("heading", { name: "Minha conta" })).toBeVisible();
});

test("link inválido volta ao login com explicação", async ({ page }) => {
  await page.goto("/auth/callback?code=inexistente&next=//site-externo.example");
  await expect(page).toHaveURL(/\/auth\?erro=link/);
  await expect(page.getByRole("alert")).toContainText("O link não funcionou");
});

test("conta Google informa a idade, baixa os dados e exclui a conta", async ({ page }) => {
  await page.goto("/auth", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Continuar com Google" }).click();
  await expect(page.getByRole("heading", { name: "Qual é a sua idade?" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expectAccessible(page);

  await page.getByLabel("Sua idade").selectOption("de_13_a_15");
  await page.getByRole("button", { name: "Confirmar" }).click();
  await expect(page.getByRole("heading", { name: "Qual é a sua idade?" })).toHaveCount(0);

  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar meus dados" }).click();
  const file = await (await downloading).path();
  const data = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  expect(data["email"]).toBe("google@teste.local");
  expect(data["perfil"]).toMatchObject({ age_range: "de_13_a_15", is_public: false });

  await page.getByText("Excluir conta", { exact: true }).click();
  await page.getByLabel("Digite EXCLUIR").fill("EXCLUIR");
  await page.getByRole("button", { name: "Excluir minha conta" }).click();
  await page.waitForURL(/\/$/);
  await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
  await page.goto("/conta");
  await expect(page).toHaveURL(/\/auth/);
});
