import { IconPencil } from "@tabler/icons-react";
import Link from "next/link";

import { EmployeeItem } from "@/components/employee/employee-item";
import { Badge } from "@/components/reui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDateTime } from "@/lib/datetime";
import type { BosTemplateWithDetails } from "@/modules/bos-template/types";
import { formatBosTemplateCode } from "@/modules/bos-template/util";

type BosTemplateIntroductionProps = React.ComponentProps<typeof Card> & {
  showStatus?: boolean;
  template: BosTemplateWithDetails;
};

export function BosTemplateIntroduction({
  template,
  showStatus = false,
  ...props
}: BosTemplateIntroductionProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="tracking-tight">{template.title}</CardTitle>
        <CardDescription>{formatBosTemplateCode(template.id)}</CardDescription>

        {showStatus && (
          <CardAction>
            <Badge variant={template.active ? "success" : "secondary"}>
              {template.active ? "Activa" : "Inactiva"}
            </Badge>
          </CardAction>
        )}
      </CardHeader>

      {template.description && (
        <CardContent>
          <CardDescription className="whitespace-pre-wrap">{template.description}</CardDescription>
        </CardContent>
      )}

      <CardFooter className="flex-col items-stretch gap-4 border-t">
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <IconPencil className="size-4" />
            Actualizado el {formatDateTime(template.updatedAt)} por:
          </span>
          <Tooltip>
            <TooltipTrigger
              render={
                <EmployeeItem
                  employee={template.updater}
                  render={
                    template.updater.username ? (
                      <Link href={`/empleados/${template.updater.username}`} />
                    ) : undefined
                  }
                />
              }
            />
            <TooltipContent>Ver empleado</TooltipContent>
          </Tooltip>
        </div>
      </CardFooter>
    </Card>
  );
}
