"use client";

import { Menu } from "@base-ui/react/menu";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

/** Desktop header: icon button with a System / Light / Dark menu. */
export function ThemeMenu() {
  const { theme, setTheme } = useTheme();
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Theme"
        className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary-soft hover:text-primary-hover data-popup-open:bg-primary-soft on-hero:text-white/90 on-hero:hover:bg-white/10 on-hero:hover:text-white"
      >
        <Sun aria-hidden className="size-5 dark:hidden" />
        <Moon aria-hidden className="hidden size-5 dark:block" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className="z-50">
          <Menu.Popup className="w-44 origin-(--transform-origin) rounded-card border bg-surface p-1 shadow-lift transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <Menu.RadioGroup
              value={theme ?? "system"}
              onValueChange={(v) => setTheme(String(v))}
            >
              {OPTIONS.map(({ value, label, icon: Icon }) => (
                <Menu.RadioItem
                  key={value}
                  value={value}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-4 text-base font-medium text-foreground select-none data-highlighted:bg-primary-soft data-highlighted:text-primary-hover data-checked:font-semibold",
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                  <span className="flex-1">{label}</span>
                  <Menu.RadioItemIndicator className="size-2 rounded-full bg-primary" />
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
