import { describe, expect, it } from "vitest";
import { ageRanges, canParticipate } from "~/domain/auth/age";
import { authErrorMessage, unexpectedError } from "~/domain/auth/messages";
import { safeNext } from "~/domain/auth/redirect";
import { profileSchema, signUpSchema } from "~/domain/auth/schemas";

describe("redirecionamento depois do login", () => {
  it("mantém caminhos internos", () => {
    expect(safeNext("/estante?x=1")).toBe("/estante?x=1");
  });
  it.each(["https://mal.example", "//mal.example", "/\\mal.example", "/\t/mal.example", "", 3])(
    "recusa %j",
    (value) => expect(safeNext(value)).toBe("/conta"),
  );
});

describe("regras de conta", () => {
  it("só 17 e 18+ participam", () => {
    expect(ageRanges.filter(canParticipate)).toEqual(["17", "18_mais"]);
    expect(canParticipate(null)).toBe(false);
  });

  it.each(["curta1", "somenteletras", "12345678"])("recusa a senha %s", (password) => {
    const result = signUpSchema.safeParse({ email: "a@b.com", password, ageRange: "17" });
    expect(result.success).toBe(false);
  });

  it("reserva o prefixo demo_ e normaliza maiúsculas", () => {
    const username = profileSchema.shape.username;
    expect(username.safeParse("demo_ana").success).toBe(false);
    expect(username.parse(" Ana_1 ")).toBe("ana_1");
  });

  it("não repassa erros internos", () => {
    expect(authErrorMessage("unexpected_failure")).toBe(unexpectedError);
    expect(authErrorMessage(undefined)).toBe(unexpectedError);
  });
});
