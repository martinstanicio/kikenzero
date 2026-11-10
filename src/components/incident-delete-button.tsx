"use client";

import { IconAlertTriangle, IconLoader, IconTrash } from "@tabler/icons-react";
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
import { deleteIncident } from "@/modules/incident/actions/delete";

export type IncidentDeleteButtonProps = React.ComponentProps<typeof Button> & {
  currentUserId: number;
  incidentId: number;
};

export function IncidentDeleteButton({
  currentUserId,
  incidentId,
  ...props
}: IncidentDeleteButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const response = await deleteIncident(incidentId, currentUserId);

      if (!response.success) {
        toast.error(response.data.message || "Error al eliminar el incidente.");
        setIsDeleting(false);

        return;
      }

      toast.success("Incidente eliminado exitosamente.");
      setOpen(false);
      router.push("/incidentes");
      router.refresh();
    } catch {
      toast.error("Error inesperado al eliminar el incidente.");
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog onOpenChange={setOpen} open={open}>
      <AlertDialogTrigger
        render={
          <Button size="sm" variant="destructive" {...props}>
            <IconTrash />
            <span>Eliminar incidente</span>
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          {/* oxlint-disable-next-line shadcn/no-restyle */}
          <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20">
            <IconAlertTriangle />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Está seguro de que desea eliminar este incidente?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción marcará el incidente como eliminado. El registro ya no aparecerá en el
            listado de incidentes activos y quedará registrado quién y cuándo realizó la
            eliminación.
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
              <span>Eliminar incidente</span>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
