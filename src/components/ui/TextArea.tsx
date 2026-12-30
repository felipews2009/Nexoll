import { useId, type TextareaHTMLAttributes } from "react";
import { fieldStyle } from "./fieldStyles";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };

export function TextArea({ label, ...textarea }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      <textarea id={id} rows={3} {...textarea} className={fieldStyle} />
    </div>
  );
}
