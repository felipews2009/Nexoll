import { SelectField } from "~/components/ui/SelectField";
import { TextArea } from "~/components/ui/TextArea";
import { TextField } from "~/components/ui/TextField";
import { enrolledByLabels, schoolTypeLabels, scopeLabels } from "~/domain/catalog/detail";
import { feeLabels, modalityLabels } from "~/domain/catalog/labels";

const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const selects = [
  ["modality", "Modalidade", modalityLabels],
  ["scope", "Abrangência", scopeLabels],
  ["schoolType", "Tipo de escola", schoolTypeLabels],
  ["enrolledBy", "Quem inscreve", enrolledByLabels],
  ["feeType", "Taxa", feeLabels],
] as const;

const dates = [
  ["opens", "Abertura das inscrições"],
  ["deadline", "Prazo de inscrição"],
  ["examStart", "Prova: início"],
  ["examEnd", "Prova: fim"],
  ["results", "Resultado"],
  ["verifiedAt", "Verificado em"],
] as const;

export function EditionFields({ values }: { values: Record<string, string> }) {
  const field = (name: string) => ({ name, defaultValue: values[name] ?? "" });
  return (
    <fieldset className="space-y-4 rounded-2xl border border-border p-4">
      <legend className="px-1 font-bold">Edição atual (deixe em branco o que não confirmou)</legend>
      <TextField label="Ano da edição" {...field("year")} inputMode="numeric" maxLength={4} />
      <TextField label="Link da fonte" {...field("sourceUrl")} type="url" />
      <TextField label="Link do edital" {...field("editalUrl")} type="url" />
      {dates.map(([name, label]) => (
        <TextField key={name} label={label} {...field(name)} type="date" />
      ))}
      <label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          name="continuous"
          defaultChecked={values["continuous"] === "on"}
          className="size-5 accent-primary"
        />
        Inscrição contínua
      </label>
      {selects.map(([name, label, labels]) => (
        <SelectField
          key={name}
          label={label}
          {...field(name)}
          placeholder="Padrão"
          options={options(labels)}
        />
      ))}
      <TextField label="Valor da taxa (R$)" {...field("feeAmount")} inputMode="decimal" />
      <TextField label="Estados (siglas separadas por ;)" {...field("states")} />
      <TextField
        label="Escolaridade (códigos separados por ;)"
        {...field("levels")}
        hint="fundamental_1; fundamental_2; medio_1; medio_2; medio_3; tecnico; pre_vestibular; superior"
      />
      <TextField label="Idade mínima" {...field("ageMin")} inputMode="numeric" />
      <TextField label="Idade máxima" {...field("ageMax")} inputMode="numeric" />
      <TextArea label="Requisitos (um por linha)" {...field("requirements")} rows={4} />
    </fieldset>
  );
}
