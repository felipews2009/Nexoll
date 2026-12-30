import { SelectField } from "~/components/ui/SelectField";
import { TextArea } from "~/components/ui/TextArea";
import { TextField } from "~/components/ui/TextField";
import { categories } from "~/domain/taxonomy";

const options = categories.map((value) => ({ value, label: value }));

export function BasicFields({ values }: { values: Record<string, string> }) {
  const field = (name: string) => ({ name, defaultValue: values[name] ?? "" });
  return (
    <>
      <TextField label="Título" {...field("title")} maxLength={160} required />
      <TextField
        label="Endereço (slug)"
        {...field("slug")}
        maxLength={80}
        required
        readOnly={Boolean(values["slug"])}
        hint="Letras minúsculas, números e hífen. Não muda depois de criado."
      />
      <TextField label="Sigla" {...field("acronym")} maxLength={20} />
      <TextField label="Organizador" {...field("organizer")} maxLength={160} required />
      <SelectField
        label="Categoria"
        {...field("category")}
        placeholder="Escolha"
        options={options}
        required
      />
      <TextArea label="Resumo (até 200 letras)" {...field("summary")} maxLength={200} required />
      <TextArea label="Descrição" {...field("description")} maxLength={10_000} rows={6} />
      <TextField label="Link oficial" {...field("officialUrl")} type="url" required />
      <TextField label="Palavras-chave (separadas por ;)" {...field("tags")} />
    </>
  );
}
