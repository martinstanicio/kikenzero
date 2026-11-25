"use client";

import {
  IconAlertTriangle,
  IconLoader,
  IconPencil,
  IconRestore,
  IconTrash,
} from "@tabler/icons-react";
import { cn } from "cn";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ExternalPersonDrawer } from "@/components/external-person/external-person-drawer";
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
import { deleteExternalPerson } from "@/modules/external-person/actions/delete";
import { restoreExternalPerson } from "@/modules/external-person/actions/restore";
import type { ExternalPerson } from "@/modules/external-person/types";

export type ExternalPersonActionsProps = React.ComponentProps<"div"> & {
  active: boolean;
  canDelete: boolean;
  canRestore: boolean;
  canUpdate: boolean;
  externalPerson: ExternalPerson;
};

export function ExternalPersonActions({
  active,
  canDelete,
  canRestore,
  canUpdate,
  externalPerson,
  className,
  ...props
}: ExternalPersonActionsProps) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const showUpdateAction = canUpdate && active;
  const showDeleteAction = canDelete && active;
  const showRestoreAction = canRestore && !active;

  if (!showUpdateAction && !showDeleteAction && !showRestoreAction) return null;

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const response = await deleteExternalPerson(externalPerson.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al eliminar la persona externa.");

        return;
      }

      toast.success("Persona externa eliminada exitosamente.");
      setDeleteDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Error inesperado al eliminar la persona externa.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRestore = async () => {
    setIsRestoring(true);

    try {
      const response = await restoreExternalPerson(externalPerson.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al reactivar la persona externa.");

        return;
      }

      toast.success("Persona externa reactivada exitosamente.");
      setRestoreDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Error inesperado al reactivar la persona externa.");
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
      {showUpdateAction && (
        <>
          <Button
            className="flex-1"
            onClick={() => setDrawerOpen(true)}
            size="sm"
            variant="outline"
          >
            <IconPencil data-icon="inline-start" />
            <span>Modificar</span>
          </Button>

          <ExternalPersonDrawer
            externalPerson={externalPerson}
            onOpenChange={setDrawerOpen}
            open={drawerOpen}
          />
        </>
      )}

      {showDeleteAction && (
        <AlertDialog
          onOpenChange={(open) => {
            if (!isDeleting) setDeleteDialogOpen(open);
          }}
          open={deleteDialogOpen}
        >
          <AlertDialogTrigger
            render={
              <Button className="flex-1" size="sm" variant="destructive">
                <IconTrash data-icon="inline-start" />
                <span>Eliminar</span>
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia variant="destructive">
                <IconAlertTriangle />
              </AlertDialogMedia>
              <AlertDialogTitle>
                ¿Está seguro de que desea eliminar esta persona externa?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción marcará la persona externa como eliminada. Se conservará el historial de
                versiones y podrá reactivarse más adelante.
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

      {showRestoreAction && (
        <AlertDialog
          onOpenChange={(open) => {
            if (!isRestoring) setRestoreDialogOpen(open);
          }}
          open={restoreDialogOpen}
        >
          <AlertDialogTrigger
            render={
              <Button className="flex-1" size="sm" variant="success">
                <IconRestore data-icon="inline-start" />
                <span>Reactivar</span>
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia variant="success">
                <IconRestore />
              </AlertDialogMedia>
              <AlertDialogTitle>
                ¿Está seguro de que desea reactivar esta persona externa?
              </AlertDialogTitle>
              <AlertDialogDescription>
                La persona externa volverá a estar activa en el catálogo y disponible para nuevos
                incidentes.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isRestoring}>Cancelar</AlertDialogCancel>
              <AlertDialogAction disabled={isRestoring} onClick={handleRestore} variant="success">
                {isRestoring ? (
                  <>
                    <IconLoader className="animate-spin" data-icon="inline-start" />
                    <span>Reactivando...</span>
                  </>
                ) : (
                  <span>Reactivar</span>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
