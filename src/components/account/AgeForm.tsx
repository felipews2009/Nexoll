import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Form } from "~/components/ui/Form";
import { SelectField } from "~/components/ui/SelectField";
import { ageRangeLabels, ageRanges, underMinimumAgeMessage } from "~/domain/auth/age";
import { useAction } from "~/lib/useAction";
import { setAgeRange } from "~/server/account.functions";
import { DeleteAccount } from "./DeleteAccount";

const options = ageRanges.map((value) => ({ value, label: ageRangeLabels[value] }));

/** Para quem entrou pelo Google e ainda não informou a faixa. */
export function AgeForm({ next }: { next?: string | undefined }) {
  const router = useRouter();
  const action = useAction();
  const save = useServerFn(setAgeRange);
  const [underage, setUnderage] = useState(false);

  function submit(form: FormData) {
    const ageRange = form.get("ageRange");
    setUnderage(ageRange === "ate_12");
    if (ageRange === "ate_12") return;
    void action.run(
      () => save({ data: { ageRange } }),
      async () => {
        if (next) window.location.assign(next);
        else await router.invalidate();
      },
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface p-4">
      <h2 className="text-xl font-bold">Qual é a sua idade?</h2>
      <p className="text-sm text-text-muted">
        Enquanto você não informar, o perfil fica privado. Depois de informada, a faixa não pode ser
        aumentada por aqui.
      </p>
      <Form submitLabel="Confirmar" {...action} onSubmit={submit}>
        <SelectField
          label="Sua idade"
          name="ageRange"
          placeholder="Escolha uma faixa"
          options={options}
          required
        />
      </Form>
      {underage && (
        <div role="alert" className="space-y-3">
          <p>{underMinimumAgeMessage} Exclua esta conta para apagar os dados dela.</p>
          <DeleteAccount />
        </div>
      )}
    </div>
  );
}
