import { useId, type InputHTMLAttributes } from "react";
import { fieldStyle } from "./fieldStyles";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };

export function TextField({ label, hint, ...input }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hint ? `${id}-dica` : undefined}
        {...input}
        className={fieldStyle}
      />
      {hint && (
        <p id={`${id}-dica`} className="mt-1 text-sm text-text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
