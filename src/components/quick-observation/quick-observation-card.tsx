"use client";

import {
  IconArrowRight,
  IconBuilding,
  IconCheck,
  IconMapPin,
  IconPencil,
  IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";

import { EmployeeItem } from "@/components/employee/employee-item";
import {
  type QuickObservationReviewAction,
  QuickObservationReviewDialog,
} from "@/components/quick-observation/quick-observation-review-dialog";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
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
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";
import { formatQuickObservationCode } from "@/modules/quick-observation/util";

export type QuickObservationCardProps = React.ComponentProps<typeof Card> & {
  canReview?: boolean;
  observation: QuickObservationWithDetails;
};

export function QuickObservationCard({
  observation,
  canReview = true,
  ...props
}: QuickObservationCardProps) {
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<QuickObservationReviewAction>("aprobado");

  const isPending = !observation.deletedAt && observation.status === "pendiente";

  const openReviewDialog = (action: QuickObservationReviewAction) => {
    setReviewAction(action);
    setReviewDialogOpen(true);
  };

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="truncate">{formatQuickObservationCode(observation.id)}</CardTitle>

        {canReview && (
          <CardAction>
            {observation.status === "aprobado" && <Badge variant="success">Aprobada</Badge>}
            {observation.status === "rechazado" && <Badge variant="destructive">Rechazada</Badge>}
            {observation.status === "pendiente" && <Badge variant="warning">Pendiente</Badge>}
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="flex-1">
        <CardDescription className="line-clamp-3">{observation.description}</CardDescription>
        <div className="flex w-full flex-wrap gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <IconBuilding className="size-3.5 shrink-0" />
            <span>{observation.department.name}</span>
          </div>

          {observation.area && (
            <div className="flex items-center gap-1">
              <IconMapPin className="size-3.5 shrink-0" />
              <span>{observation.area}</span>
            </div>
          )}
        </div>

        {observation.potentialHarms && observation.potentialHarms.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {observation.potentialHarms.map((harm) => (
              <Badge key={harm.id} variant="outline">
                {harm.description}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-4 border-t">
        {observation.creator && (
          <div className="flex w-full flex-col gap-2">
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

        <ButtonGroup className="w-full">
          <Button
            className="flex-1"
            nativeButton={false}
            render={<Link href={`/observaciones-rapidas/${observation.id}`} />}
            variant="secondary"
          >
            <span>Ver detalle</span>
            <IconArrowRight />
          </Button>

          {canReview && isPending && (
            <>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      aria-label="Aprobar"
                      onClick={() => openReviewDialog("aprobado")}
                      variant="success"
                    >
                      <IconCheck />
                    </Button>
                  }
                />
                <TooltipContent>Aprobar</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      aria-label="Rechazar"
                      onClick={() => openReviewDialog("rechazado")}
                      variant="destructive"
                    >
                      <IconX />
                    </Button>
                  }
                />
                <TooltipContent>Rechazar</TooltipContent>
              </Tooltip>
            </>
          )}
        </ButtonGroup>
      </CardFooter>

      {canReview && isPending && (
        <QuickObservationReviewDialog
          action={reviewAction}
          observationId={observation.id}
          onOpenChange={setReviewDialogOpen}
          open={reviewDialogOpen}
        />
      )}
    </Card>
  );
}
