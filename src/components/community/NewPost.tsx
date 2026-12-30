import { useServerFn } from "@tanstack/react-start";
import { SelectField } from "~/components/ui/SelectField";
import { TextArea } from "~/components/ui/TextArea";
import { TextField } from "~/components/ui/TextField";
import { postTypeLabels, postTypeValues } from "~/domain/community/community";
import { createPost } from "~/server/community.functions";
import { ActionForm } from "./ActionForm";

const options = postTypeValues.map((value) => ({ value, label: postTypeLabels[value] }));

export function NewPost() {
  const create = useServerFn(createPost);
  return (
    <details className="rounded-2xl border border-border p-4">
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
        Escrever uma publicação
      </summary>
      <p className="mb-3 text-sm text-text-muted">
        Ela aparece depois de aprovada pela moderação. Não escreva nome completo, telefone, endereço
        nem outros dados pessoais.
      </p>
      <ActionForm
        submitLabel="Enviar para análise"
        successMessage="Enviada para análise. Acompanhe em Minhas publicações."
        action={(data) => create({ data })}
      >
        <SelectField label="Tipo" name="type" placeholder="Escolha" options={options} required />
        <TextField label="Título" name="title" maxLength={140} required />
        <TextArea label="Texto" name="body" maxLength={2000} rows={5} required />
      </ActionForm>
    </details>
  );
}
