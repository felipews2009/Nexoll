import { Check, Monitor, Moon, Sun } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useSyncExternalStore } from "react";
import { applyTheme, currentTheme, parseTheme, subscribeTheme } from "~/lib/theme";

const options = [
  { value: "system", label: "Do aparelho", Icon: Monitor },
  { value: "light", label: "Claro", Icon: Sun },
  { value: "dark", label: "Escuro", Icon: Moon },
] as const;

export function ThemeMenu() {
  // A preferência só existe no navegador; o servidor renderiza "Do aparelho".
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, () => "system" as const);
  const select = (value: string) => applyTheme(parseTheme(value));

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-text"
        aria-label="Escolher tema"
      >
        <Sun aria-hidden="true" size={20} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-40 min-w-48 rounded-xl border border-border bg-surface p-1 text-text shadow-lg"
        >
          <DropdownMenu.RadioGroup value={theme} onValueChange={select}>
            {options.map(({ value, label, Icon }) => (
              <DropdownMenu.RadioItem
                key={value}
                value={value}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 data-[highlighted]:bg-surface-muted"
              >
                <Icon aria-hidden="true" size={18} />
                <span className="grow">{label}</span>
                <DropdownMenu.ItemIndicator>
                  <Check aria-hidden="true" size={18} />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
