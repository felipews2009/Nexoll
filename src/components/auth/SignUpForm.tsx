import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Form } from "~/components/ui/Form";
import { SelectField } from "~/components/ui/SelectField";
import { TextField } from "~/components/ui/TextField";
import { ageRangeLabels, ageRanges } from "~/domain/auth/age";
import { useAction } from "~/lib/useAction";
import { signUp } from "~/server/auth.functions";

const ageOptions = ageRanges.map((value) => ({ value, label: ageRangeLabels[value] }));

export function SignUpForm({ next }: { next: string }) {
  const action = useAction();
  const send = useServerFn(signUp);
  return (
    <Form
      submitLabel="Criar conta"
      {...action}
      onSubmit={(form) =>
        void action.run(
          () => send({ data: { ...Object.fromEntries(form), next } }),
          (result) => {
            if (result.signedIn) return window.location.assign(result.next);
            return "Se este e-mail puder ser usado, você receberá um link para confirmar a conta. Abra o link neste mesmo aparelho.";
          },
        )
      }
    >
      <SelectField
        label="Sua idade"
        name="ageRange"
        placeholder="Escolha uma faixa"
        options={ageOptions}
        required
      />
      <TextField label="E-mail" name="email" type="email" autoComplete="email" required />
      <TextField
        label="Senha"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint="Pelo menos 8 caracteres, com letras e números."
        required
      />
      <p className="text-sm text-text-muted">
        Guardamos seu e-mail e a faixa de idade, nunca a data de nascimento. Até os 16 anos o perfil
        é sempre privado. Você pode baixar ou excluir seus dados quando quiser. Ao criar a conta,
        você aceita os{" "}
        <Link to="/termos" className="underline">
          Termos
        </Link>{" "}
        e a{" "}
        <Link to="/privacidade" className="underline">
          Política de Privacidade
        </Link>
        .
      </p>
    </Form>
  );
}
