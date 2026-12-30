import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { InterestPicker } from "~/components/account/InterestPicker";
import { ActionForm } from "~/components/community/ActionForm";
import { SelectField } from "~/components/ui/SelectField";
import { TextArea } from "~/components/ui/TextArea";
import { TextField } from "~/components/ui/TextField";
import { categories } from "~/domain/taxonomy";
import { requireViewer } from "~/lib/requireViewer";
import { pageHead } from "~/lib/seo";
import { sendSuggestion } from "~/server/suggestion.functions";

export const Route = createFileRoute("/sugerir")({
  loader: async () => {
    await requireViewer("/sugerir");
  },
  head: () => pageHead("Sugerir oportunidade", "Indique uma oportunidade para o catálogo."),
  component: Suggest,
});

const options = categories.map((value) => ({ value, label: value }));

function Suggest() {
  const send = useServerFn(sendSuggestion);
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-3xl font-bold tracking-tight">Sugerir oportunidade</h1>
      <p>A sugestão é conferida na fonte oficial antes de entrar no catálogo.</p>
      <ActionForm
        submitLabel="Enviar sugestão"
        successMessage="Sugestão enviada. Obrigado!"
        action={(data, form) => send({ data: { ...data, areas: form.getAll("areas") } })}
      >
        <TextField label="Nome da oportunidade" name="title" maxLength={160} required />
        <TextField label="Link oficial" name="officialUrl" type="url" maxLength={500} required />
        <SelectField
          label="Categoria"
          name="category"
          placeholder="Escolha"
          options={options}
          required
        />
        <InterestPicker selected={[]} name="areas" legend="Áreas" />
        <TextField label="Prazo de inscrição (se souber)" name="deadline" type="date" />
        <TextArea label="Descrição" name="description" maxLength={5000} rows={5} required />
      </ActionForm>
    </div>
  );
}
