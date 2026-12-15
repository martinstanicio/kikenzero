"use client";

import { IconAlertTriangle, IconCheck, IconLoader, IconTrash, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import {
  type QuickObservationReviewAction,
  QuickObservationReviewDialog,
} from "@/components/quick-observation/quick-observation-review-dialog";
import { IconStack } from "@/components/reui/icon-stack";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteQuickObservation } from "@/modules/quick-observation/actions/delete";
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
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<QuickObservationReviewAction>("aprobado");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isDeleted = Boolean(deletedAt);
  const showReviewActions = canReview && !isDeleted && status === "pendiente";
  const showDeleteAction = canDelete && !isDeleted;

  if (!showReviewActions && !showDeleteAction) return null;

  const openReviewDialog = (action: QuickObservationReviewAction) => {
    setReviewAction(action);
    setReviewDialogOpen(true);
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
            onClick={() => openReviewDialog("rechazado")}
            size="sm"
            variant="destructive"
          >
            <IconX />
            <span>Rechazar</span>
          </Button>

          <Button
            className="flex-1"
            onClick={() => openReviewDialog("aprobado")}
            size="sm"
            variant="success"
          >
            <IconCheck />
            <span>Aprobar</span>
          </Button>

          <QuickObservationReviewDialog
            action={reviewAction}
            observationId={observationId}
            onOpenChange={setReviewDialogOpen}
            open={reviewDialogOpen}
          />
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
              <IconStack variant="destructive">
                <IconAlertTriangle />
              </IconStack>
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
