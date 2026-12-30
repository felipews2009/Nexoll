/** Aceita apenas caminhos internos, para o login não virar redirecionador aberto. */
export function safeNext(value: unknown, fallback = "/conta") {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  // Barra invertida e caracteres de controle são reinterpretados pelo navegador.
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f]/.test(value)) return fallback;
  return value;
}
