import { useServerFn } from "@tanstack/react-start";
import { Form } from "~/components/ui/Form";
import { TextField } from "~/components/ui/TextField";
import { useAction } from "~/lib/useAction";
import { signIn } from "~/server/auth.functions";

export function SignInForm({ next }: { next: string }) {
  const action = useAction();
  const send = useServerFn(signIn);
  return (
    <Form
      submitLabel="Entrar"
      {...action}
      onSubmit={(form) =>
        void action.run(
          () => send({ data: { ...Object.fromEntries(form), next } }),
          (result) => window.location.assign(result.next),
        )
      }
    >
      <TextField label="E-mail" name="email" type="email" autoComplete="email" required />
      <TextField
        label="Senha"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
    </Form>
  );
}
