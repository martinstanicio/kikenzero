"use client";

import { IconCheck, IconLoader, IconX } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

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
} from "@/components/ui/alert-dialog";
import { reviewQuickObservation } from "@/modules/quick-observation/actions/review";
import { QuickObservation, type QuickObservationStatus } from "@/modules/quick-observation/types";

export type QuickObservationReviewAction = Exclude<QuickObservationStatus, "pendiente">;

export type QuickObservationReviewDialogProps = {
  action: QuickObservationReviewAction;
  observationId: QuickObservation["id"];
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

export function QuickObservationReviewDialog({
  action,
  observationId,
  onOpenChange,
  open,
}: QuickObservationReviewDialogProps) {
  const router = useRouter();
  const [isReviewing, setIsReviewing] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (isReviewing) return;

    onOpenChange(nextOpen);
  };

  const handleConfirm = async () => {
    setIsReviewing(true);

    try {
      const response = await reviewQuickObservation(observationId, action);

      if (!response.success) {
        toast.error(
          response.data.message || action === "aprobado"
            ? "Error al aprobar la observación rápida"
            : "Error al rechazar la observación rápida",
        );
        setIsReviewing(false);

        return;
      }

      toast.success(
        action === "aprobado"
          ? "Observación aprobada exitosamente"
          : "Observación rechazada exitosamente",
      );
      onOpenChange(false);
      router.refresh();
    } catch {
      toast.error(
        action === "aprobado"
          ? "Error inesperado al aprobar la observación rápida"
          : "Error inesperado al rechazar la observación rápida",
      );
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <AlertDialog onOpenChange={handleOpenChange} open={open}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <IconStack variant={action === "aprobado" ? "success" : "destructive"}>
            {action === "aprobado" ? <IconCheck /> : <IconX />}
          </IconStack>
          <AlertDialogTitle>
            {action === "aprobado" ? "Aprobar observación rápida" : "Rechazar observación rápida"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {action === "aprobado"
              ? "¿Está seguro de que desea aprobar esta observación rápida?"
              : "¿Está seguro de que desea rechazar esta observación rápida?"}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isReviewing}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            disabled={isReviewing}
            onClick={handleConfirm}
            variant={action === "aprobado" ? "success" : "destructive"}
          >
            {isReviewing ? (
              <>
                <IconLoader className="animate-spin" data-icon="inline-start" />
                <span>{action === "aprobado" ? "Aprobando..." : "Rechazando..."}</span>
              </>
            ) : (
              <span>{action === "aprobado" ? "Aprobar" : "Rechazar"}</span>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
