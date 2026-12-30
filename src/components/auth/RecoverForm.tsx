import { useServerFn } from "@tanstack/react-start";
import { Form } from "~/components/ui/Form";
import { TextField } from "~/components/ui/TextField";
import { useAction } from "~/lib/useAction";
import { requestPasswordReset } from "~/server/auth.functions";

export function RecoverForm() {
  const action = useAction();
  const send = useServerFn(requestPasswordReset);
  return (
    <Form
      submitLabel="Enviar link"
      {...action}
      onSubmit={(form) =>
        void action.run(
          () => send({ data: Object.fromEntries(form) }),
          () =>
            "Se existir uma conta com este e-mail, enviamos um link para criar outra senha. Abra o link neste mesmo aparelho.",
        )
      }
    >
      <TextField label="E-mail" name="email" type="email" autoComplete="email" required />
    </Form>
  );
}
