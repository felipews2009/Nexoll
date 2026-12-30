export function VisibilityField({ allowed, isPublic }: { allowed: boolean; isPublic: boolean }) {
  if (!allowed) {
    return (
      <p className="rounded-xl bg-surface-muted p-3 text-sm">
        O seu perfil é privado. Perfis públicos só estão disponíveis a partir dos 17 anos.
      </p>
    );
  }
  return (
    <div>
      <label className="flex min-h-11 items-center gap-2 font-medium">
        <input
          type="checkbox"
          name="isPublic"
          defaultChecked={isPublic}
          className="size-5 accent-primary"
        />
        Tornar meu perfil público
      </label>
      <p className="text-sm text-text-muted">
        Qualquer pessoa poderá ver nome, escola, estado, série, texto e interesses.
      </p>
    </div>
  );
}
