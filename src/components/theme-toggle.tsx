"use client";

import { IconMoon, IconSun } from "@tabler/icons-react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const label = resolvedTheme === "dark" ? "Modo claro" : "Modo oscuro";
  const Icon = resolvedTheme === "dark" ? IconSun : IconMoon;

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={`Cambiar a ${label.toLowerCase()}`}
        className="inline-flex"
        render={<Button onClick={toggleTheme} size="icon-sm" variant="ghost" />}
      >
        <Icon className="size-4" />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
