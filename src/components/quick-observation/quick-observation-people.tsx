import { IconCheck, IconPencil, IconTrash, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import Link from "next/link";

import { EmployeeItem } from "@/components/employee/employee-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDateTime } from "@/lib/datetime";
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";

type QuickObservationPeopleProps = React.ComponentProps<typeof Card> & {
  observation: QuickObservationWithDetails;
};

export function QuickObservationPeople({ observation, ...props }: QuickObservationPeopleProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Personas involucradas</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-4">
          {observation.creator && (
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <IconPencil className="size-4" />
                Registrado el {formatDateTime(observation.createdAt)} por:
              </span>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <EmployeeItem
                      employee={observation.creator}
                      render={
                        observation.creator.username ? (
                          <Link href={`/empleados/${observation.creator.username}`} />
                        ) : undefined
                      }
                    />
                  }
                />
                <TooltipContent>Ver empleado</TooltipContent>
              </Tooltip>
            </div>
          )}

          {observation.reviewer && observation.reviewedAt && (
            <div className="flex flex-col gap-2">
              <span
                className={cn(
                  "flex items-center gap-1 text-xs font-medium text-muted-foreground",
                  observation.status === "aprobado" ? "text-success" : "text-destructive",
                )}
              >
                {observation.status === "aprobado" ? (
                  <IconCheck className="size-4" />
                ) : (
                  <IconX className="size-4" />
                )}
                {observation.status === "aprobado" ? "Aprobado" : "Rechazado"} el{" "}
                {formatDateTime(observation.reviewedAt)} por:
              </span>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <EmployeeItem
                      employee={observation.reviewer}
                      render={
                        observation.reviewer.username ? (
                          <Link href={`/empleados/${observation.reviewer.username}`} />
                        ) : undefined
                      }
                    />
                  }
                />
                <TooltipContent>Ver empleado</TooltipContent>
              </Tooltip>
              {observation.reviewNotes && (
                <p className="text-xs whitespace-pre-wrap text-muted-foreground">
                  Observaciones: <span className="text-foreground">{observation.reviewNotes}</span>
                </p>
              )}
            </div>
          )}

          {observation.deleter && observation.deletedAt && (
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-destructive">
                <IconTrash className="size-4" />
                Eliminado el {formatDateTime(observation.deletedAt)} por:
              </span>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <EmployeeItem
                      employee={observation.deleter}
                      render={
                        observation.deleter.username ? (
                          <Link href={`/empleados/${observation.deleter.username}`} />
                        ) : undefined
                      }
                    />
                  }
                />
                <TooltipContent>Ver empleado</TooltipContent>
              </Tooltip>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
