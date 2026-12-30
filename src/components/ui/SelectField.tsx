import { useId, type SelectHTMLAttributes } from "react";
import { fieldStyle } from "./fieldStyles";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  placeholder: string;
  options: readonly { value: string; label: string }[];
};

export function SelectField({ label, placeholder, options, ...select }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      <select id={id} {...select} className={fieldStyle}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
