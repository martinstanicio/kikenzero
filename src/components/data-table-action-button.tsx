import type { Icon as TablerIcon } from "@tabler/icons-react";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

type DataTableActionButtonProps = React.ComponentProps<typeof Button> & {
  icon: TablerIcon;
};

export function DataTableActionButton({
  children,
  icon: Icon,
  size = "sm",
  ...props
}: DataTableActionButtonProps) {
  const isMobile = useIsMobile();

  return (
    <Button size={isMobile ? "icon" : size} {...props}>
      <Icon data-icon="inline-start" />
      {!isMobile && children}
    </Button>
  );
}
