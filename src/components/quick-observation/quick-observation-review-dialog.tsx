"use client";

import { IconLoader } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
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
  const [notes, setNotes] = useState("");
  const [isReviewing, setIsReviewing] = useState(false);

  const isRejection = action === "rechazado";

  const handleOpenChange = (nextOpen: boolean) => {
    if (isReviewing) return;

    if (!nextOpen) setNotes("");

    onOpenChange(nextOpen);
  };

  const handleConfirm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedNotes = notes.trim();

    if (isRejection && !trimmedNotes) {
      toast.error("Debe indicar el motivo del rechazo.");

      return;
    }

    setIsReviewing(true);

    try {
      const response = await reviewQuickObservation(observationId, action, trimmedNotes || null);

      if (!response.success) {
        toast.error(
          response.data.message ||
            (action === "aprobado"
              ? "Error al aprobar la observación rápida"
              : "Error al rechazar la observación rápida"),
        );

        return;
      }

      toast.success(
        action === "aprobado"
          ? "Observación aprobada exitosamente"
          : "Observación rechazada exitosamente",
      );
      setNotes("");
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
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogContent>
        <form className="flex flex-col gap-6" onSubmit={handleConfirm}>
          <DialogHeader>
            <DialogTitle>
              {action === "aprobado" ? "Aprobar observación rápida" : "Rechazar observación rápida"}
            </DialogTitle>
            <DialogDescription>
              {action === "aprobado"
                ? "Confirmá la aprobación de esta observación rápida. Podés agregar observaciones opcionales."
                : "Indicá el motivo del rechazo para que quien la reportó pueda conocer la causa."}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="review-observation-notes">
                Observaciones {isRejection && <span className="text-destructive">*</span>}
              </FieldLabel>
              <Textarea
                disabled={isReviewing}
                id="review-observation-notes"
                onChange={(event) => setNotes(event.target.value)}
                placeholder={
                  isRejection
                    ? "Indicá los motivos del rechazo..."
                    : "Agregá observaciones opcionales..."
                }
                required={isRejection}
                rows={4}
                value={notes}
              />
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button
              disabled={isReviewing}
              onClick={() => handleOpenChange(false)}
              type="button"
              variant="outline"
            >
              Cancelar
            </Button>
            <Button
              disabled={isReviewing}
              type="submit"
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
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
