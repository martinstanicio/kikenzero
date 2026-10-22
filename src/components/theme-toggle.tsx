"use client";

import { type Icon, IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";
import { cn } from "cn";
import { useTheme } from "next-themes";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export type Theme = "system" | "light" | "dark";

type ThemeOption = {
  value: Theme;
  label: string;
  icon: Icon;
};

const themeOptions: ThemeOption[] = [
  {
    value: "light",
    label: "Tema claro",
    icon: IconSun,
  },
  {
    value: "dark",
    label: "Tema oscuro",
    icon: IconMoon,
  },
  {
    value: "system",
    label: "Tema del sistema",
    icon: IconDeviceDesktop,
  },
];

const nextTheme: Record<Theme, Theme> = {
  system: "light",
  light: "dark",
  dark: "system",
};

export type ThemeToggleProps = React.ComponentProps<typeof Button> & {
  state?: "expanded" | "collapsed";
};

export function ThemeToggle({ className, state = "expanded", ...props }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = (mounted && theme ? theme : "system") as Theme;

  const cycleTheme = () => {
    const current = (theme as Theme) || "system";

    setTheme(nextTheme[current] ?? "system");
  };

  const CollapsedIcon = React.useMemo(() => {
    if (currentTheme === "light") return IconSun;

    if (currentTheme === "dark") return IconMoon;

    return IconDeviceDesktop;
  }, [currentTheme]);

  if (state === "collapsed") {
    return (
      <Tooltip>
        <TooltipTrigger
          aria-label="Cambiar tema"
          render={<Button onClick={cycleTheme} variant="secondary" {...props} />}
        >
          <CollapsedIcon />
        </TooltipTrigger>
        <TooltipContent side="right">Cambiar tema</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <ButtonGroup className={cn("w-full", className)}>
      {themeOptions.map((option) => {
        const isActive = currentTheme === option.value;
        const Icon = option.icon;

        return (
          <Tooltip key={option.value}>
            <TooltipTrigger
              aria-label={option.label}
              render={
                <Button
                  className={cn(
                    "flex-1",
                    isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground",
                  )}
                  onClick={() => setTheme(option.value)}
                  variant="outline"
                />
              }
            >
              <Icon />
            </TooltipTrigger>
            <TooltipContent>{option.label}</TooltipContent>
          </Tooltip>
        );
      })}
    </ButtonGroup>
  );
}
