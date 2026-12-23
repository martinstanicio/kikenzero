"use client";

import {
  IconAlertTriangle,
  IconCheck,
  IconLoader,
  IconPencil,
  IconSend,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { cn } from "cn";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { FileUpload } from "@/components/file-upload";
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
import { deleteAction } from "@/modules/action/actions/delete";
import { reviewAction } from "@/modules/action/actions/review";
import { submitAction } from "@/modules/action/actions/submit";
import type { ActionStatus } from "@/modules/action/types";
import {
  appendUniquePendingFiles,
  cleanupUploadedFiles,
  uploadPendingFiles,
} from "@/modules/file/client";

type ActionReviewDecision = "aprobada" | "rechazada";

export type ActionActionsProps = React.ComponentProps<"div"> & {
  actionId: number;
  canDelete: boolean;
  canEdit: boolean;
  canReview: boolean;
  canSubmit: boolean;
  status: ActionStatus;
};

export function ActionActions({
  actionId,
  canDelete,
  canEdit,
  canReview,
  canSubmit,
  status,
  className,
  ...props
}: ActionActionsProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [submitNotes, setSubmitNotes] = useState("");
  const [submitPendingFiles, setSubmitPendingFiles] = useState<globalThis.File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewDecision, setReviewDecision] = useState<ActionReviewDecision>("aprobada");
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewPendingFiles, setReviewPendingFiles] = useState<globalThis.File[]>([]);
  const [isReviewing, setIsReviewing] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!canEdit && !canSubmit && !canReview && !canDelete) {
    return null;
  }

  const isResubmission = status === "rechazada";

  const openSubmitDialog = () => {
    setSubmitNotes("");
    setSubmitPendingFiles([]);
    setSubmitDialogOpen(true);
  };

  const openReviewDialog = (decision: ActionReviewDecision) => {
    setReviewDecision(decision);
    setReviewNotes("");
    setReviewPendingFiles([]);
    setReviewDialogOpen(true);
  };

  const handleSubmitForReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedNotes = submitNotes.trim();

    if (isResubmission && !trimmedNotes) {
      toast.error("Debe indicar qué se corrigió antes de reenviar una acción rechazada.");

      return;
    }

    setIsSubmitting(true);

    let uploadedIds: number[] = [];

    try {
      uploadedIds = await uploadPendingFiles(submitPendingFiles);

      const response = await submitAction(actionId, {
        notes: trimmedNotes || null,
        attachmentIds: uploadedIds,
      });

      if (!response.success) {
        await cleanupUploadedFiles(uploadedIds);
        toast.error(response.data.message || "Error al enviar la acción a revisión.");

        return;
      }

      toast.success("Acción enviada a revisión exitosamente.");
      startTransition(() => {
        setSubmitDialogOpen(false);
        router.refresh();
      });
    } catch (error) {
      await cleanupUploadedFiles(uploadedIds);
      toast.error(
        error instanceof Error ? error.message : "Error inesperado al enviar la acción a revisión.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedNotes = reviewNotes.trim();

    if (reviewDecision === "rechazada" && !trimmedNotes) {
      toast.error("Debe indicar las observaciones del rechazo.");

      return;
    }

    setIsReviewing(true);

    let uploadedIds: number[] = [];

    try {
      uploadedIds = await uploadPendingFiles(reviewPendingFiles);

      const response = await reviewAction(actionId, {
        state: reviewDecision,
        notes: trimmedNotes || null,
        attachmentIds: uploadedIds,
      });

      if (!response.success) {
        await cleanupUploadedFiles(uploadedIds);
        toast.error(
          response.data.message ||
            (reviewDecision === "aprobada"
              ? "Error al aprobar la acción."
              : "Error al rechazar la acción."),
        );

        return;
      }

      toast.success(
        reviewDecision === "aprobada"
          ? "Acción aprobada exitosamente."
          : "Acción rechazada exitosamente.",
      );
      startTransition(() => {
        setReviewDialogOpen(false);
        router.refresh();
      });
    } catch (error) {
      await cleanupUploadedFiles(uploadedIds);
      toast.error(
        error instanceof Error
          ? error.message
          : reviewDecision === "aprobada"
            ? "Error inesperado al aprobar la acción."
            : "Error inesperado al rechazar la acción.",
      );
    } finally {
      setIsReviewing(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const response = await deleteAction(actionId);

      if (!response.success) {
        toast.error(response.data.message || "Error al eliminar la acción.");
        setIsDeleting(false);

        return;
      }

      toast.success("Acción eliminada exitosamente.");
      setDeleteDialogOpen(false);
      router.push("/acciones");
      router.refresh();
    } catch {
      toast.error("Error inesperado al eliminar la acción.");
      setIsDeleting(false);
    }
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
      {canEdit && (
        <Button
          nativeButton={false}
          render={<Link href={`/acciones/${actionId}/editar`} />}
          size="sm"
          variant="outline"
        >
          <IconPencil data-icon="inline-start" />
          <span>Modificar</span>
        </Button>
      )}

      {canSubmit && (
        <>
          <Button onClick={openSubmitDialog} size="sm">
            <IconSend data-icon="inline-start" />
            <span>{isResubmission ? "Reenviar a revisión" : "Enviar a revisión"}</span>
          </Button>

          <Dialog
            onOpenChange={(open) => {
              if (!isSubmitting) setSubmitDialogOpen(open);
            }}
            open={submitDialogOpen}
          >
            <DialogContent>
              <form className="flex flex-col gap-6" onSubmit={handleSubmitForReview}>
                <DialogHeader>
                  <DialogTitle>
                    {isResubmission ? "Reenviar acción a revisión" : "Enviar acción a revisión"}
                  </DialogTitle>
                  <DialogDescription>
                    {isResubmission
                      ? "Indicá qué correcciones se realizaron antes de reenviar la acción."
                      : "Podés agregar observaciones o evidencia antes de enviar la acción a revisión."}
                  </DialogDescription>
                </DialogHeader>

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="submit-action-notes">
                      Observaciones {isResubmission && <span className="text-destructive">*</span>}
                    </FieldLabel>
                    <Textarea
                      disabled={isSubmitting}
                      id="submit-action-notes"
                      onChange={(event) => setSubmitNotes(event.target.value)}
                      placeholder={
                        isResubmission
                          ? "Describí qué se corrigió..."
                          : "Agregá notas opcionales sobre la ejecución..."
                      }
                      required={isResubmission}
                      rows={4}
                      value={submitNotes}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="submit-action-attachments">Archivos adjuntos</FieldLabel>
                    <FileUpload
                      disabled={isSubmitting}
                      existingFiles={[]}
                      onAddFiles={(incoming) =>
                        setSubmitPendingFiles((prev) => appendUniquePendingFiles(prev, incoming))
                      }
                      onRemoveExistingFile={() => {}}
                      onRemovePendingFile={(index) =>
                        setSubmitPendingFiles((prev) => prev.filter((_, i) => i !== index))
                      }
                      pendingFiles={submitPendingFiles}
                    />
                  </Field>
                </FieldGroup>

                <DialogFooter>
                  <Button
                    disabled={isSubmitting}
                    onClick={() => setSubmitDialogOpen(false)}
                    type="button"
                    variant="outline"
                  >
                    Cancelar
                  </Button>
                  <Button disabled={isSubmitting} type="submit">
                    {isSubmitting ? (
                      <>
                        <IconLoader className="animate-spin" data-icon="inline-start" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <span>{isResubmission ? "Reenviar" : "Enviar a revisión"}</span>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </>
      )}

      {canReview && (
        <>
          <Button onClick={() => openReviewDialog("rechazada")} size="sm" variant="destructive">
            <IconX data-icon="inline-start" />
            <span>Rechazar</span>
          </Button>

          <Button onClick={() => openReviewDialog("aprobada")} size="sm" variant="success">
            <IconCheck data-icon="inline-start" />
            <span>Aprobar</span>
          </Button>

          <Dialog
            onOpenChange={(open) => {
              if (!isReviewing) setReviewDialogOpen(open);
            }}
            open={reviewDialogOpen}
          >
            <DialogContent>
              <form className="flex flex-col gap-6" onSubmit={handleReview}>
                <DialogHeader>
                  <DialogTitle>
                    {reviewDecision === "aprobada" ? "Aprobar acción" : "Rechazar acción"}
                  </DialogTitle>
                  <DialogDescription>
                    {reviewDecision === "aprobada"
                      ? "Confirmá la aprobación de esta acción. Podés agregar observaciones o evidencia opcional."
                      : "Indicá el motivo del rechazo para que los responsables puedan corregir la acción."}
                  </DialogDescription>
                </DialogHeader>

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="review-action-notes">
                      Observaciones{" "}
                      {reviewDecision === "rechazada" && (
                        <span className="text-destructive">*</span>
                      )}
                    </FieldLabel>
                    <Textarea
                      disabled={isReviewing}
                      id="review-action-notes"
                      onChange={(event) => setReviewNotes(event.target.value)}
                      placeholder={
                        reviewDecision === "rechazada"
                          ? "Indicá los motivos del rechazo..."
                          : "Agregá observaciones opcionales..."
                      }
                      required={reviewDecision === "rechazada"}
                      rows={4}
                      value={reviewNotes}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="review-action-attachments">Archivos adjuntos</FieldLabel>
                    <FileUpload
                      disabled={isReviewing}
                      existingFiles={[]}
                      onAddFiles={(incoming) =>
                        setReviewPendingFiles((prev) => appendUniquePendingFiles(prev, incoming))
                      }
                      onRemoveExistingFile={() => {}}
                      onRemovePendingFile={(index) =>
                        setReviewPendingFiles((prev) => prev.filter((_, i) => i !== index))
                      }
                      pendingFiles={reviewPendingFiles}
                    />
                  </Field>
                </FieldGroup>

                <DialogFooter>
                  <Button
                    disabled={isReviewing}
                    onClick={() => setReviewDialogOpen(false)}
                    type="button"
                    variant="outline"
                  >
                    Cancelar
                  </Button>
                  <Button
                    disabled={isReviewing}
                    type="submit"
                    variant={reviewDecision === "aprobada" ? "success" : "destructive"}
                  >
                    {isReviewing ? (
                      <>
                        <IconLoader className="animate-spin" data-icon="inline-start" />
                        <span>
                          {reviewDecision === "aprobada" ? "Aprobando..." : "Rechazando..."}
                        </span>
                      </>
                    ) : (
                      <span>{reviewDecision === "aprobada" ? "Aprobar" : "Rechazar"}</span>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </>
      )}

      {canDelete && (
        <AlertDialog
          onOpenChange={(open) => {
            if (!isDeleting) setDeleteDialogOpen(open);
          }}
          open={deleteDialogOpen}
        >
          <AlertDialogTrigger
            render={
              <Button size="sm" variant="destructive">
                <IconTrash data-icon="inline-start" />
                <span>Eliminar</span>
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <IconStack variant="destructive">
                <IconAlertTriangle />
              </IconStack>
              <AlertDialogTitle>¿Está seguro de que desea eliminar esta acción?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta operación eliminará permanentemente la acción junto con su historial de
                versiones y estados. No podrá deshacerse.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
              <AlertDialogAction disabled={isDeleting} onClick={handleDelete} variant="destructive">
                {isDeleting ? (
                  <>
                    <IconLoader className="animate-spin" data-icon="inline-start" />
                    <span>Eliminando...</span>
                  </>
                ) : (
                  <span>Eliminar</span>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
