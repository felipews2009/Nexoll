export const unexpectedError = "Não foi possível concluir agora. Tente novamente em instantes.";

export const accountsUnavailable =
  "As contas ainda não estão disponíveis neste site. O catálogo continua aberto.";

const messages: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  email_not_confirmed: "Confirme o seu e-mail pelo link que enviamos antes de entrar.",
  over_email_send_rate_limit: "Muitos e-mails em pouco tempo. Aguarde e tente de novo.",
  over_request_rate_limit: "Muitas tentativas em pouco tempo. Aguarde e tente de novo.",
  weak_password: "Escolha uma senha mais forte.",
  same_password: "A nova senha precisa ser diferente da atual.",
  signup_disabled: "O cadastro está fechado no momento.",
};

/** Traduz o código do servidor sem repassar detalhes internos. */
export function authErrorMessage(code: string | undefined) {
  return (code && messages[code]) || unexpectedError;
}
