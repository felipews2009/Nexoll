import { useServerFn } from "@tanstack/react-start";
import { Form } from "~/components/ui/Form";
import { TextField } from "~/components/ui/TextField";
import { useAction } from "~/lib/useAction";
import { deleteAccount } from "~/server/account.functions";

export function DeleteAccount() {
  const action = useAction();
  const remove = useServerFn(deleteAccount);

  function submit(form: FormData) {
    if (form.get("confirmation") !== "EXCLUIR") {
      action.setError("Digite EXCLUIR, em maiúsculas, para confirmar.");
      return;
    }
    void action.run(
      () => remove(),
      () => window.location.assign("/"),
    );
  }

  return (
    <Form submitLabel="Excluir minha conta" {...action} onSubmit={submit}>
      <TextField
        label="Digite EXCLUIR para confirmar"
        name="confirmation"
        autoComplete="off"
        hint="Apaga o perfil, a estante, as metas e as publicações. Não há como desfazer."
        required
      />
    </Form>
  );
}
