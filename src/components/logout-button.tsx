import { IconLogout2 } from "@tabler/icons-react";
import type * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function LogoutButton(props: React.ComponentProps<typeof Button>) {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label="Cerrar sesión"
        render={<Button size="icon" variant="secondary" {...props} />}
      >
        <IconLogout2 />
      </TooltipTrigger>
      <TooltipContent>Cerrar sesión</TooltipContent>
    </Tooltip>
  );
}
