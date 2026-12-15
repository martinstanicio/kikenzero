"use client";

import { IconAlertTriangle, IconLoader, IconTrash } from "@tabler/icons-react";
import { cn } from "cn";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteBosEvaluation } from "@/modules/bos-evaluation/actions/delete";

export type BosEvaluationActionsProps = React.ComponentProps<"div"> & {
  canDelete: boolean;
  evaluationId: number;
};

export function BosEvaluationActions({
  canDelete,
  evaluationId,
  className,
  ...props
}: BosEvaluationActionsProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!canDelete) return null;

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const response = await deleteBosEvaluation(evaluationId);

      if (!response.success) {
        toast.error(response.data.message || "Error al eliminar la evaluación BOS.");
        setIsDeleting(false);

        return;
      }

      toast.success("Evaluación BOS eliminada permanentemente.");
      setDeleteDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Error inesperado al eliminar la evaluación BOS.");
      setIsDeleting(false);
    }
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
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
              <span>Eliminar evaluación</span>
            </Button>
          }
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <IconStack variant="destructive">
              <IconAlertTriangle />
            </IconStack>
            <AlertDialogTitle>
              ¿Está seguro de que desea eliminar esta evaluación BOS?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente la evaluación y todas sus respuestas. No se
              puede deshacer.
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
                <span>Eliminar permanentemente</span>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
