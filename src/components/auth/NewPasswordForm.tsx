import { useServerFn } from "@tanstack/react-start";
import { Form } from "~/components/ui/Form";
import { TextField } from "~/components/ui/TextField";
import { useAction } from "~/lib/useAction";
import { updatePassword } from "~/server/auth.functions";

export function NewPasswordForm() {
  const action = useAction();
  const send = useServerFn(updatePassword);
  return (
    <Form
      submitLabel="Salvar nova senha"
      {...action}
      onSubmit={(form) =>
        void action.run(
          () => send({ data: Object.fromEntries(form) }),
          () => "Senha atualizada. Os outros aparelhos foram desconectados.",
        )
      }
    >
      <TextField
        label="Nova senha"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint="Pelo menos 8 caracteres, com letras e números."
        required
      />
    </Form>
  );
}
