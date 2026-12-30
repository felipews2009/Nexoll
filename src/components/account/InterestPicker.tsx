import { areas, type Area } from "~/domain/taxonomy";

export function InterestPicker({ selected }: { selected: Area[] }) {
  return (
    <fieldset>
      <legend className="mb-1 font-medium">Áreas de interesse</legend>
      <div className="grid grid-cols-2 gap-x-3">
        {areas.map((area) => (
          <label key={area} className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              name="interests"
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
