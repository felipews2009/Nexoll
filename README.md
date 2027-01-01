# Nexoll

Plataforma brasileira que conecta estudantes a oportunidades acadêmicas.

**Situação:** contas, catálogo, estante, comunidade, moderação e administração prontos. A indexação em
buscadores está desligada até a revisão jurídica das páginas legais.

## Requisitos

- Node 22.19 ou mais novo (exigência da CLI da Cloudflare)
- npm

## Rodar

```bash
npm ci
npm run dev          # http://localhost:3000
```

## Verificar

```bash
npm run check        # formatação, lint, tipos, testes, build e termos proibidos
npx playwright install chromium   # só na primeira vez
npm run test:e2e     # acessibilidade, teclado e tela de 360 px
```

Para usar um Chromium já instalado, defina `PLAYWRIGHT_CHROMIUM_PATH` com o caminho do executável.

## Testes do banco

Precisam de um Postgres 15 ou mais novo **na sua máquina**. Com Docker:

```bash
docker run --rm -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:17
DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres npm run test:db
```

Os testes apagam e recriam o banco `nexoll_test` e recusam endereços que não sejam locais.
No PowerShell, defina a variável antes: `$env:DATABASE_URL="postgres://..."`.

Depois de mudar uma migração, atualize os tipos com `npm run db:types`, apontando `DATABASE_URL`
para o banco `nexoll_test`.

## Testes de conta

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres npm run test:e2e:auth
```

Usam um **simulador** (`tests/auth-sim`) no lugar do Supabase, sobre o Postgres local com as
migrações reais (recria o banco `nexoll_e2e`). Cobrem o caminho do site: formulários, cookies,
redirecionamentos e regras do banco. **Não** provam envio de e-mail, o login real do Google, os
limites de uso nem o comportamento do servidor do Supabase. Para isso, faça o roteiro abaixo.

## Configurar o Supabase

Nenhuma senha ou chave secreta precisa ser enviada a ninguém nem colocada no repositório.
Os nomes dos menus podem mudar um pouco.

### 1. Criar o projeto e as tabelas

1. Em https://supabase.com, crie um projeto (região São Paulo) e guarde a senha do banco.
2. Na pasta do Nexoll:

```bash
npx supabase login
npx supabase link --project-ref SEU_PROJECT_REF   # o código que aparece no endereço do painel
npx supabase db push
```

### 2. Ligar o site ao projeto

Copie `.env.example` para `.env.local` e preencha com a **Project URL** e a chave **publishable**
(Project Settings > API Keys). Nunca use a chave secreta. Rode `npm run dev` de novo.

### 3. Configurar a autenticação (Authentication)

1. **URL Configuration:** em _Site URL_, o endereço publicado. Em _Redirect URLs_, adicione
   `https://SEU-ENDERECO/**` e, para testar na sua máquina, `http://localhost:3000/**`.
2. **Sign In / Providers > Email:** mantenha _Confirm email_ ligado e defina a senha mínima em 8.

### 4. Envio de e-mails (SMTP)

O servidor de e-mail que vem com o Supabase **só entrega para quem é membro da sua equipe** e
permite pouquíssimas mensagens por hora. Serve para você testar com o seu próprio e-mail. Antes de
abrir para estudantes, configure um provedor de SMTP em **Authentication > Emails > SMTP Settings**
(a senha vai só no painel). Em geral o provedor exige um domínio seu.

Com os modelos padrão, o link do e-mail precisa ser aberto no mesmo aparelho e navegador do pedido.
Com SMTP próprio, troque o endereço nos modelos para o link funcionar em qualquer aparelho:

- _Confirm signup:_ `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email&next=/conta`
- _Reset password:_ `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`

### 5. Login com Google

1. Em https://console.cloud.google.com, crie um projeto e configure a tela de consentimento
   (_Google Auth Platform_). Enquanto estiver em teste, adicione o seu e-mail como usuário de teste.
2. Crie um **OAuth client ID** do tipo _Web application_.
3. Em _Authorized redirect URIs_, coloque `https://SEU_PROJECT_REF.supabase.co/auth/v1/callback`.
4. No Supabase, em **Sign In / Providers > Google**, cole o _Client ID_ e o _Client Secret_ e ative.

### 6. Roteiro de teste no projeto real

- [ ] Criar conta com o seu e-mail, abrir o link e chegar em "Minha conta".
- [ ] Sair e entrar de novo.
- [ ] Pedir "Esqueci a senha", abrir o link e entrar com a senha nova.
- [ ] Entrar com Google e informar a faixa de idade.
- [ ] Salvar o perfil; com 17+, torná-lo público e abrir `/u/seu_nome` em janela anônima.
- [ ] Baixar os dados; por último, excluir uma conta de teste.

Para o primeiro administrador, use `scripts/grant-admin.sql`. Os perfis de demonstração
(`supabase/seed.sql`) podem ser colados no SQL Editor.

### 7. Carregar as oportunidades

Entre como administrador, abra `/admin/importar`, envie `content/oportunidades.json`, confira a
simulação e confirme. São 48 registros conferidos em 30 e 31/12/2026. Datas sem fonte ficaram vazias e
aparecem como "A confirmar". Revise-as periodicamente; o painel avisa quando vencem ou passam de 90
dias sem verificação.

## Publicar

Funciona mesmo antes do Supabase (o site avisa que as contas estão indisponíveis).

1. Crie uma conta gratuita na Cloudflare.
2. Rode `npx cf auth login` e autorize no navegador.
3. Rode `npm run deploy`.

As variáveis do `.env.local` entram no pacote no momento do build: se mudarem, publique de novo.

## Indexação

A indexação está liberada em `public/robots.txt`. Quem publicar em outro endereço precisa trocar a
linha `Sitemap`. Para bloquear os buscadores, use `Disallow: /`.

## Vigia das fontes

`.github/workflows/vigia.yml` roda toda segunda (ou em Actions → Vigia das fontes → Run workflow).
Ele abre os links oficiais das oportunidades publicadas e comenta na issue "Vigia das fontes" o que
precisa ser conferido: página fora do ar, datas novas, prazo vencido ou verificação antiga. Não
altera o catálogo. Quem publicar com outro banco precisa trocar o endereço e a chave pública no
workflow. O GitHub pausa tarefas agendadas após 60 dias sem atividade no repositório.

## Pendências conhecidas

- Termos, Privacidade e Regras são rascunhos sem revisão jurídica. O contato neles é provisório (src/domain/legal.ts).
- Sem CAPTCHA. Como os pedidos de login saem do servidor, os limites por IP do Supabase podem ser
  compartilhados entre usuários; revisar antes de divulgar.
- Contas criadas com Google existem antes de a idade ser informada. Se a pessoa declarar 12 anos ou
  menos, o site pede que ela exclua a conta, mas não a exclui sozinho.
- Não há troca de e-mail da conta.
- Etapas e prêmios das edições não podem ser editados pelo painel.
- A CSP permite scripts embutidos (`'unsafe-inline'`); trocar por nonce é uma melhoria futura.
- Não testado: leitor de tela, Firefox, Safari e a revisão de segurança por alguém de fora.

## Organização

| Pasta            | Conteúdo                                                      |
| ---------------- | ------------------------------------------------------------- |
| `src/routes`     | páginas (roteamento por arquivo; `routeTree.gen.ts` é gerado) |
| `src/domain`     | regras puras, sem React                                       |
| `src/server`     | funções de servidor (contas e perfis)                         |
| `src/components` | layout, interface e ilustrações                               |
| `src/styles`     | tokens de cor e estilos base                                  |
| `supabase`       | migrações, seed e configuração                                |
| `scripts`        | tipos do banco, administrador                                 |
| `content`        | oportunidades verificadas, prontas para importar              |
| `tests`          | testes unitários e de navegador                               |

## Sobre o ESLint

O `package.json` força o `eslint-plugin-jsx-a11y` a usar o ESLint 10, versão que o plugin ainda não
declara suportar. Remova o `overrides` quando ele declarar.
