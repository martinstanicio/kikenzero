"use client";

import {
  IconArrowRight,
  IconBuilding,
  IconCalendar,
  IconCheck,
  IconLoader,
  IconMapPin,
  IconUser,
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
import { formatDate } from "@/lib/datetime";
import { markQuickObservationAsReviewed } from "@/modules/quick-observation/actions/update";
import type { QuickObservationWithReporterPotentialHarm } from "@/modules/quick-observation/types";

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

  const variant =
    _variant ??
    (!observation.reviewedBy
      ? "warning"
      : ("default" as React.ComponentProps<typeof Card>["variant"]));

  const getUserLabel = () => {
    if (observation.deletedBy) return `Eliminado por ${observation.deleter?.name ?? "Usuario"}`;

    if (observation.reviewedBy) return `Revisado por ${observation.reviewer?.name ?? "Revisor"}`;

    return `Registrado por ${observation.reporter.name}`;
  };

  const handleMarkAsReviewed = async () => {
    setIsReviewing(true);

    try {
      const response = await markQuickObservationAsReviewed(observation.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al marcar como revisada");
        setIsReviewing(false);

        return;
      }

      toast.success("Observación marcada como revisada");
      onReviewed?.(response.data as QuickObservationWithReporterPotentialHarm);
    } catch {
      toast.error("Error inesperado al marcar como revisada");
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <Card variant={variant} {...props}>
      <CardHeader>
        <CardTitle className="truncate">{observation.code}</CardTitle>
        <CardAction>
          {!observation.reviewedBy ? (
            <Badge variant="warning">Pendiente</Badge>
          ) : (
            <Badge variant="outline">Revisada</Badge>
          )}
        </CardAction>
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

        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
          {!observation.reviewedBy && canReview && (
            <Button
              className="flex-1"
              disabled={isReviewing}
              onClick={handleMarkAsReviewed}
              size="sm"
              variant="outline"
            >
              {isReviewing ? (
                <IconLoader className="size-4 animate-spin" />
              ) : (
                <IconCheck className="size-4" />
              )}
              <span>Marcar como revisada</span>
            </Button>
          )}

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
        </div>
      </CardFooter>
    </Card>
  );
}
