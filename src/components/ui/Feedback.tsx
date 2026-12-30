/** Regiões sempre presentes, para o leitor de tela anunciar o que chegar. */
export function Feedback({ error, success }: { error: string; success?: string }) {
  return (
    <>
      <p role="alert" className="rounded-xl font-medium text-accent-text empty:hidden">
        {error}
      </p>
      <p role="status" className="rounded-xl font-medium text-text empty:hidden">
        {success}
      </p>
    </>
  );
}
