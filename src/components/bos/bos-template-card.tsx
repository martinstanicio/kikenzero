import { IconArrowRight, IconClipboardCheck, IconListCheck, IconPencil } from "@tabler/icons-react";
import Link from "next/link";

import { EmployeeItem } from "@/components/employee/employee-item";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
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
import type { BosTemplateListItem } from "@/modules/bos-template/types";
import { formatBosTemplateCode } from "@/modules/bos-template/util";

export type BosTemplateCardProps = React.ComponentProps<typeof Card> & {
  showStatus?: boolean;
  template: BosTemplateListItem;
};

export function BosTemplateCard({ template, showStatus = false, ...props }: BosTemplateCardProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="truncate">{template.title}</CardTitle>
        <CardDescription>{formatBosTemplateCode(template.id)}</CardDescription>

        {showStatus && (
          <CardAction>
            <Badge variant={template.active ? "success" : "secondary"}>
              {template.active ? "Activa" : "Inactiva"}
            </Badge>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="flex-1">
        {template.description && (
          <CardDescription className="line-clamp-3">{template.description}</CardDescription>
        )}

        <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <IconListCheck className="size-3.5 shrink-0" />
            <span>
              {template.items.length} {template.items.length === 1 ? "conducta" : "conductas"}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <IconClipboardCheck className="size-3.5 shrink-0" />
            <span>
              {template.evaluationsCount}{" "}
              {template.evaluationsCount === 1 ? "respuesta" : "respuestas"}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col gap-4 border-t">
        <div className="flex w-full flex-col gap-2">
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

        <Button
          className="w-full"
          nativeButton={false}
          render={<Link href={`/bos/${template.id}`} />}
          variant="secondary"
        >
          <span>Ver plantilla</span>
          <IconArrowRight />
        </Button>
      </CardFooter>
    </Card>
  );
}
