"use client";

import {
  IconArrowRight,
  IconBuilding,
  IconCheck,
  IconLoader,
  IconMapPin,
  IconPencil,
  IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { User } from "@/components/user";
import { formatDateTime } from "@/lib/datetime";
import { type User as UserData } from "@/lib/types";
import { reviewQuickObservation } from "@/modules/quick-observation/actions/review";
import type {
  QuickObservationStatus,
  QuickObservationWithDetails,
} from "@/modules/quick-observation/types";

export type QuickObservationCardProps = React.ComponentProps<typeof Card> & {
  canReview?: boolean;
  observation: QuickObservationWithDetails;
  onReviewed?: (updated: QuickObservationWithDetails) => void;
};

export function QuickObservationCard({
  observation,
  canReview = true,
  onReviewed,
  ...props
}: QuickObservationCardProps) {
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewingStatus, setReviewingStatus] = useState<QuickObservationStatus | null>(null);

  const isPending = !observation.deletedAt && observation.status === "pendiente";

  const handleReview = async (status: QuickObservationStatus) => {
    setIsReviewing(true);
    setReviewingStatus(status);

    try {
      const response = await reviewQuickObservation(observation.id, status);

      if (!response.success) {
        toast.error(response.data.message || "Error al revisar la observación");
        setIsReviewing(false);
        setReviewingStatus(null);

        return;
      }

      toast.success("Observación revisada exitosamente");
      onReviewed?.(response.data as QuickObservationWithDetails);
    } catch {
      toast.error("Error inesperado al revisar la observación");
    } finally {
      setIsReviewing(false);
      setReviewingStatus(null);
    }
  };

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="truncate">{observation.code}</CardTitle>

        {canReview && (
          <CardAction>
            {observation.status === "aprobado" && <Badge variant="success">Aprobada</Badge>}
            {observation.status === "rechazado" && <Badge variant="destructive">Rechazada</Badge>}
            {observation.status === "pendiente" && <Badge variant="warning">Pendiente</Badge>}
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="flex-1">
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {observation.description}
        </p>

        <div className="flex w-full flex-wrap gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <IconBuilding className="size-3.5 shrink-0" />
            <span>{observation.department.name}</span>
          </div>

          {observation.specificArea && (
            <div className="flex items-center gap-1">
              <IconMapPin className="size-3.5 shrink-0" />
              <span>{observation.specificArea}</span>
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
        {observation.reporter && (
          <div className="flex w-full flex-col gap-2">
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <IconPencil className="size-4" />
              Registrado el {formatDateTime(observation.createdAt)} por:
            </span>
            <User user={observation.reporter as unknown as UserData} />
          </div>
        )}

        <ButtonGroup className="w-full">
          <Button
            className="flex-1"
            nativeButton={false}
            render={<Link href={`/observaciones-rapidas/${observation.code}`} />}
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
                      disabled={isReviewing}
                      onClick={() => handleReview("aprobado")}
                      variant="success"
                    >
                      {isReviewing && reviewingStatus === "aprobado" ? (
                        <IconLoader className="size-4 animate-spin" />
                      ) : (
                        <IconCheck className="size-4" />
                      )}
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
                      disabled={isReviewing}
                      onClick={() => handleReview("rechazado")}
                      variant="destructive"
                    >
                      {isReviewing && reviewingStatus === "rechazado" ? (
                        <IconLoader className="size-4 animate-spin" />
                      ) : (
                        <IconX className="size-4" />
                      )}
                    </Button>
                  }
                />
                <TooltipContent>Rechazar</TooltipContent>
              </Tooltip>
            </>
          )}
        </ButtonGroup>
      </CardFooter>
    </Card>
  );
}
