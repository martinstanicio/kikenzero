"use client";

import { IconAlertTriangle, IconCheck, IconLoader, IconTrash, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteQuickObservation } from "@/modules/quick-observation/actions/delete";
import {
  approveQuickObservation,
  rejectQuickObservation,
} from "@/modules/quick-observation/actions/review";
import type { QuickObservationStatus } from "@/modules/quick-observation/types";

export type QuickObservationActionsProps = React.ComponentProps<"div"> & {
  canDelete: boolean;
  canReview: boolean;
  deletedAt: Date | null;
  observationId: number;
  status?: QuickObservationStatus;
};

export function QuickObservationActions({
  observationId,
  status,
  deletedAt,
  canReview,
  canDelete,
  className,
  ...props
}: QuickObservationActionsProps) {
  const router = useRouter();
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewingStatus, setReviewingStatus] = useState<QuickObservationStatus | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isDeleted = Boolean(deletedAt);
  const showReviewActions = canReview && !isDeleted && status === "pendiente";
  const showDeleteAction = canDelete && !isDeleted;

  if (!showReviewActions && !showDeleteAction) return null;

  const handleApprove = async () => {
    setIsReviewing(true);
    setReviewingStatus("aprobado");

    try {
      const response = await approveQuickObservation(observationId);

      if (!response.success) {
        toast.error(response.data.message || "Error al aprobar la observación");
        setIsReviewing(false);
        setReviewingStatus(null);

        return;
      }

      toast.success("Observación aprobada exitosamente");
      router.refresh();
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
      const response = await rejectQuickObservation(observationId);

      if (!response.success) {
        toast.error(response.data.message || "Error al rechazar la observación");
        setIsReviewing(false);
        setReviewingStatus(null);

        return;
      }

      toast.success("Observación rechazada exitosamente");
      router.refresh();
    } catch {
      toast.error("Error inesperado al rechazar la observación");
    } finally {
      setIsReviewing(false);
      setReviewingStatus(null);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const response = await deleteQuickObservation(observationId);

      if (!response.success) {
        toast.error(response.data.message || "Error al eliminar la observación rápida.");
        setIsDeleting(false);

        return;
      }

      toast.success("Observación rápida eliminada exitosamente.");
      setDeleteDialogOpen(false);
      router.push("/observaciones-rapidas");
      router.refresh();
    } catch {
      toast.error("Error inesperado al eliminar la observación rápida.");
      setIsDeleting(false);
    }
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
      {showReviewActions && (
        <>
          <Button
            className="flex-1"
            disabled={isReviewing}
            onClick={handleReject}
            size="sm"
            variant="destructive"
          >
            {isReviewing && reviewingStatus === "rechazado" ? (
              <IconLoader className="size-4 animate-spin" />
            ) : (
              <IconX />
            )}
            <span>Rechazar</span>
          </Button>

          <Button
            className="flex-1"
            disabled={isReviewing}
            onClick={handleApprove}
            size="sm"
            variant="success"
          >
            {isReviewing && reviewingStatus === "aprobado" ? (
              <IconLoader className="size-4 animate-spin" />
            ) : (
              <IconCheck />
            )}
            <span>Aprobar</span>
          </Button>
        </>
      )}

      {showDeleteAction && (
        <AlertDialog onOpenChange={setDeleteDialogOpen} open={deleteDialogOpen}>
          <AlertDialogTrigger
            render={
              <Button className="flex-1" size="sm" variant="destructive">
                <IconTrash />
                <span>Eliminar observación</span>
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              {/* oxlint-disable-next-line shadcn/no-restyle */}
              <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20">
                <IconAlertTriangle />
              </AlertDialogMedia>
              <AlertDialogTitle>
                ¿Está seguro de que desea eliminar esta observación rápida?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción marcará la observación rápida como eliminada. El registro ya no
                aparecerá en el listado de observaciones rápidas activas y quedará registrado quién
                y cuándo realizó la eliminación.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
              <AlertDialogAction disabled={isDeleting} onClick={handleDelete} variant="destructive">
                {isDeleting ? (
                  <>
                    <IconLoader className="animate-spin" />
                    <span>Eliminando...</span>
                  </>
                ) : (
                  <span>Eliminar observación</span>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
