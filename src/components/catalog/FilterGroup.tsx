type Props = {
  legend: string;
  name: string;
  options: readonly string[];
  labels?: Record<string, string>;
  checked: readonly string[];
};

export function FilterGroup({ legend, name, options, labels, checked }: Props) {
  return (
    <details className="rounded-xl border border-border bg-surface px-3">
      <summary className="flex min-h-11 cursor-pointer items-center font-medium">
        {legend}
        {checked.length > 0 && <span className="ml-1 text-accent-text">({checked.length})</span>}
      </summary>
      <fieldset className="grid grid-cols-2 gap-x-3 pb-2">
        <legend className="sr-only">{legend}</legend>
        {options.map((value) => (
          <label key={value} className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              name={name}
              value={value}
              defaultChecked={checked.includes(value)}
              className="size-5 shrink-0 accent-primary"
            />
            {labels?.[value] ?? value}
          </label>
        ))}
      </fieldset>
    </details>
  );
}
