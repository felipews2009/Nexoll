import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type ChangeEvent } from "react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { TextArea } from "~/components/ui/TextArea";
import { csvColumns } from "~/domain/admin/parse";
import { requireAdmin } from "~/lib/requireAdmin";
import { pageHead } from "~/lib/seo";
import { useAction } from "~/lib/useAction";
import { importRecords, type ImportReport } from "~/server/admin.functions";

export const Route = createFileRoute("/admin/importar")({
  loader: async () => {
    await requireAdmin("/admin/importar");
  },
  head: () => pageHead("Importar", "Importação de oportunidades."),
  component: Importer,
});

function Importer() {
  const action = useAction();
  const run = useServerFn(importRecords);
  const [text, setText] = useState("");
  const [format, setFormat] = useState<"json" | "csv">("json");
  const [report, setReport] = useState<ImportReport | null>(null);

  async function load(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFormat(file.name.toLowerCase().endsWith(".csv") ? "csv" : "json");
    setText(await file.text());
    setReport(null);
  }

  const send = (dryRun: boolean) =>
    void action.run(
      () => run({ data: { format, text, dryRun } }),
      (data) => {
        setReport(data);
        return dryRun ? "Simulação concluída. Nada foi gravado." : `${data.imported} gravadas.`;
      },
    );
  const ready =
    report && report.imported === 0 && report.rows.every((row) => row.action !== "erro");

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to="/admin" className="inline-flex min-h-11 items-center underline">
        Voltar
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">Importar oportunidades</h1>
      <p className="text-sm break-words">
        JSON (lista de registros) ou CSV com as colunas: {csvColumns.join(", ")}. Em listas, separe
        com “;”.
      </p>
      <label className="block font-medium">
        Arquivo
        <input
          type="file"
          accept=".json,.csv"
          onChange={load}
          className="mt-1 block min-h-11 w-full"
        />
      </label>
      <TextArea
        label={`Conteúdo (${format.toUpperCase()})`}
        rows={8}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setReport(null);
        }}
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={action.pending || !text}
          className={buttonStyles.primary}
          onClick={() => send(true)}
        >
          Simular
        </button>
        <button
          type="button"
          disabled={action.pending || !ready}
          className={buttonStyles.accent}
          onClick={() => send(false)}
        >
          Importar
        </button>
      </div>
      <p role="alert">{action.error}</p>
      <p role="status">{action.success}</p>
      {report && (
        <ul className="space-y-1">
          {report.rows.map((row) => (
            <li key={row.line} className="break-words">
              {row.line}. {row.slug} — {row.action}
              {row.message && `: ${row.message}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
