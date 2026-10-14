"use client";
import { IconMoon, IconSun } from "@tabler/icons-react";
import * as React from "react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ThemeToggle(props: React.ComponentProps<typeof Tooltip>) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const label = mounted
    ? resolvedTheme === "dark"
      ? "Modo claro"
      : "Modo oscuro"
    : "Alternar tema";

  return (
    <Tooltip {...props}>
      <TooltipTrigger
        aria-label={label}
        className="inline-flex"
        render={<Button onClick={toggleTheme} size="icon-sm" variant="ghost" />}
      >
        <IconSun className="not-dark:hidden size-4" />
        <IconMoon className="size-4 dark:hidden" />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
