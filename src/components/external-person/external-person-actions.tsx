"use client";

import {
  IconAlertTriangle,
  IconLoader,
  IconPencil,
  IconRestore,
  IconTrash,
  IconX,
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
import { deactivateExternalPerson } from "@/modules/external-person/actions/deactivate";
import { deleteExternalPerson } from "@/modules/external-person/actions/delete";
import { reactivateExternalPerson } from "@/modules/external-person/actions/reactivate";
import type { ExternalPerson } from "@/modules/external-person/types";

export type ExternalPersonActionsProps = React.ComponentProps<"div"> & {
  active: boolean;
  canDeactivate: boolean;
  canDelete: boolean;
  canReactivate: boolean;
  canUpdate: boolean;
  externalPerson: ExternalPerson;
  usageCount: number;
};

export function ExternalPersonActions({
  active,
  canDeactivate,
  canDelete,
  canReactivate,
  canUpdate,
  externalPerson,
  usageCount,
  className,
  ...props
}: ExternalPersonActionsProps) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [reactivateDialogOpen, setReactivateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [isReactivating, setIsReactivating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const showUpdateAction = canUpdate && active;
  const showDeactivateAction = canDeactivate && active;
  const showReactivateAction = canReactivate && !active;
  const showDeleteAction = canDelete && usageCount === 0;

  if (!showUpdateAction && !showDeactivateAction && !showReactivateAction && !showDeleteAction) {
    return null;
  }

  const handleDeactivate = async () => {
    setIsDeactivating(true);

    try {
      const response = await deactivateExternalPerson(externalPerson.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al desactivar la persona externa.");

        return;
      }

      toast.success("Persona externa desactivada exitosamente.");
      setDeactivateDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Error inesperado al desactivar la persona externa.");
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async () => {
    setIsReactivating(true);

    try {
      const response = await reactivateExternalPerson(externalPerson.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al reactivar la persona externa.");

        return;
      }

      toast.success("Persona externa reactivada exitosamente.");
      setReactivateDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Error inesperado al reactivar la persona externa.");
    } finally {
      setIsReactivating(false);
    }
  };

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
      router.push("/personas-externas");
      router.refresh();
    } catch {
      toast.error("Error inesperado al eliminar la persona externa.");
    } finally {
      setIsDeleting(false);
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

      {showDeactivateAction && (
        <AlertDialog
          onOpenChange={(open) => {
            if (!isDeactivating) setDeactivateDialogOpen(open);
          }}
          open={deactivateDialogOpen}
        >
          <AlertDialogTrigger
            render={
              <Button className="flex-1" size="sm" variant="warning">
                <IconX data-icon="inline-start" />
                <span>Desactivar</span>
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia variant="default">
                <IconX />
              </AlertDialogMedia>
              <AlertDialogTitle>
                ¿Está seguro de que desea desactivar esta persona externa?
              </AlertDialogTitle>
              <AlertDialogDescription>
                La persona externa dejará de aparecer en los formularios de creación. Se conservará
                el historial de versiones y podrá reactivarse más adelante.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeactivating}>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                disabled={isDeactivating}
                onClick={handleDeactivate}
                variant="warning"
              >
                {isDeactivating ? (
                  <>
                    <IconLoader className="animate-spin" data-icon="inline-start" />
                    <span>Desactivando...</span>
                  </>
                ) : (
                  <span>Desactivar</span>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {showReactivateAction && (
        <AlertDialog
          onOpenChange={(open) => {
            if (!isReactivating) setReactivateDialogOpen(open);
          }}
          open={reactivateDialogOpen}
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
              <AlertDialogCancel disabled={isReactivating}>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                disabled={isReactivating}
                onClick={handleReactivate}
                variant="success"
              >
                {isReactivating ? (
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
                Esta acción no se puede deshacer. Se eliminará permanentemente la persona externa y
                todo su historial de la base de datos.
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
