import { areas } from "~/domain/taxonomy";

type Props = { selected: readonly string[]; name?: string; legend?: string };

export function InterestPicker({
  selected,
  name = "interests",
  legend = "Áreas de interesse",
}: Props) {
  return (
    <fieldset>
      <legend className="mb-1 font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-x-3">
        {areas.map((area) => (
          <label key={area} className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              name={name}
              value={area}
              defaultChecked={selected.includes(area)}
              className="size-5 accent-primary"
            />
            {area}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
