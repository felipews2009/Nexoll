/** Por que a conta é pedida, conforme o lugar para onde a pessoa queria ir. */
export function accountReason(next: string) {
  if (next.startsWith("/oportunidades/")) {
    return "Para salvar esta oportunidade é preciso ter uma conta: é nela que a sua estante fica guardada. Depois, você volta para a oportunidade e adiciona à estante.";
  }
  if (next === "/estante") {
    return "A estante é pessoal, por isso precisa de uma conta. Depois de entrar, você vai direto para ela.";
  }
  if (next === "/sugerir") {
    return "Para sugerir uma oportunidade é preciso ter uma conta: assim você acompanha o que foi feito com a sugestão.";
  }
  if (next === "/comunidade") {
    return "Para participar da comunidade é preciso ter uma conta. Publicar e comentar exige 17 anos ou mais.";
  }
  return null;
}
