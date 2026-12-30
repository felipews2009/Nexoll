import { createClient } from "@supabase/supabase-js";
import { describe, expectTypeOf, it } from "vitest";
import type { Database } from "~/lib/database.types";

// Verificado por "npm run typecheck": nada é executado contra um servidor.
describe("tipos do cliente Supabase", () => {
  it("a busca devolve itens do catálogo", () => {
    const check = async () => {
      const client = createClient<Database>("http://localhost", "chave");
      const { data } = await client.rpc("search_catalog", { p_query: "x", p_page: 1 });
      expectTypeOf(data?.[0]?.item.slug).toEqualTypeOf<string | null | undefined>();
      const profiles = await client.from("profiles").select("username, is_public");
      expectTypeOf(profiles.data?.[0]?.is_public).toEqualTypeOf<boolean | undefined>();
    };
    expectTypeOf(check).toBeFunction();
  });
});
