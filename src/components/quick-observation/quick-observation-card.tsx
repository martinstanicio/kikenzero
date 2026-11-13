"use client";

import {
  IconArrowRight,
  IconBuilding,
  IconCalendar,
  IconCheck,
  IconLoader,
  IconMapPin,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate } from "@/lib/datetime";
import {
  approveQuickObservation,
  rejectQuickObservation,
} from "@/modules/quick-observation/actions/review";
import type {
  QuickObservationStatus,
  QuickObservationWithReporterPotentialHarm,
} from "@/modules/quick-observation/types";

export type QuickObservationCardProps = React.ComponentProps<typeof Card> & {
  canReview?: boolean;
  observation: QuickObservationWithReporterPotentialHarm;
  onReviewed?: (updated: QuickObservationWithReporterPotentialHarm) => void;
};

export function QuickObservationCard({
  observation,
  canReview = true,
  onReviewed,
  variant: _variant,
  ...props
}: QuickObservationCardProps) {
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewingStatus, setReviewingStatus] = useState<QuickObservationStatus | null>(null);

  const isPending = observation.status === "pendiente";

  const variant =
    _variant ??
    (!observation.reviewedBy
      ? "warning"
      : ("default" as React.ComponentProps<typeof Card>["variant"]));

  const getUserLabel = () => {
    if (observation.deletedBy) return `Eliminado por ${observation.deleter?.name ?? "Usuario"}`;

    if (observation.status !== "pendiente" && observation.reviewedBy) {
      switch (observation.status) {
        case "aprobado":
          return `Aprobado por ${observation.reviewer?.name ?? "Revisor"}`;
        case "rechazado":
          return `Rechazado por ${observation.reviewer?.name ?? "Revisor"}`;
      }
    }

    return `Registrado por ${observation.reporter.name}`;
  };

  const handleApprove = async () => {
    setIsReviewing(true);
    setReviewingStatus("aprobado");

    try {
      const response = await approveQuickObservation(observation.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al aprobar la observación");
        setIsReviewing(false);
        setReviewingStatus(null);

        return;
      }

      toast.success("Observación aprobada exitosamente");
      onReviewed?.(response.data as QuickObservationWithReporterPotentialHarm);
    } catch {
      toast.error("Error inesperado al aprobar la observación");
    } finally {
      setIsReviewing(false);
      setReviewingStatus(null);
    }
  };

  const handleReject = async () => {
    setIsReviewing(true);
    setReviewingStatus("rechazado");

    try {
      const response = await rejectQuickObservation(observation.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al rechazar la observación");
        setIsReviewing(false);
        setReviewingStatus(null);

        return;
      }

      toast.success("Observación rechazada exitosamente");
      onReviewed?.(response.data as QuickObservationWithReporterPotentialHarm);
    } catch {
      toast.error("Error inesperado al rechazar la observación");
    } finally {
      setIsReviewing(false);
      setReviewingStatus(null);
    }
  };

  return (
    <Card variant={variant} {...props}>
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

        {observation.potentialHarm && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge variant="outline">{observation.potentialHarm.description}</Badge>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-4 border-t">
        <div className="flex w-full flex-wrap gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <IconCalendar className="size-3.5 shrink-0" />
            <span>{formatDate(observation.createdAt)}</span>
          </div>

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

          <div className="flex items-center gap-1">
            <IconUser className="size-3.5 shrink-0" />
            <span>{getUserLabel()}</span>
          </div>
        </div>

        <div className="flex w-full items-center gap-2">
          <Button
            className="flex-1"
            nativeButton={false}
            render={<Link href={`/observaciones-rapidas/${observation.code}`} />}
            size="sm"
            variant="outline"
          >
            <span>Ver detalle</span>
            <IconArrowRight />
          </Button>

          {canReview && isPending && (
            <div className="flex items-center gap-1.5">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      aria-label="Aprobar"
                      disabled={isReviewing}
                      onClick={handleApprove}
                      size="icon-sm"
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
                      onClick={handleReject}
                      size="icon-sm"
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
            </div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
