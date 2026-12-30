import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { InterestPicker } from "~/components/account/InterestPicker";
import { Form } from "~/components/ui/Form";
import { useAction } from "~/lib/useAction";
import { fromFlat } from "~/domain/admin/parse";
import { saveRecord } from "~/server/admin.functions";
import { BasicFields } from "./BasicFields";
import { EditionFields } from "./EditionFields";

export type Flat = Record<string, string>;

export function OpportunityForm({ values }: { values: Flat }) {
  const navigate = useNavigate();
  const action = useAction();
  const save = useServerFn(saveRecord);

  function submit(form: FormData) {
    const flat: Flat = {};
    // Caixas desmarcadas não vêm no formulário: começam como falsas.
    for (const key of ["published", "continuous"]) flat[key] = "";
    for (const key of new Set(form.keys())) flat[key] = form.getAll(key).map(String).join(";");
    void action.run(
      () => save({ data: fromFlat(flat) }),
      ({ slug }) => navigate({ to: "/admin/editar/$slug", params: { slug } }).then(() => "Salvo."),
    );
  }

  return (
    <Form submitLabel="Salvar" {...action} onSubmit={submit}>
      <BasicFields values={values} />
      <InterestPicker selected={(values["areas"] ?? "").split(";")} name="areas" legend="Áreas" />
      <EditionFields values={values} />
      <label className="flex min-h-11 items-center gap-2 font-semibold">
        <input
          type="checkbox"
          name="published"
          defaultChecked={values["published"] === "on"}
          className="size-5 accent-primary"
        />
        Publicada no catálogo
      </label>
    </Form>
  );
}
