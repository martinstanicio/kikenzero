"use client";

import { IconLoader, IconPencil, IconRestore, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import Link from "next/link";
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
import { deactivateIncident } from "@/modules/incident/actions/deactivate";
import { reactivateIncident } from "@/modules/incident/actions/reactivate";
import type { Incident } from "@/modules/incident/types";

export type IncidentActionsProps = React.ComponentProps<"div"> & {
  active: boolean;
  canDeactivate: boolean;
  canReactivate: boolean;
  canUpdate: boolean;
  incident: Pick<Incident, "code" | "id">;
};

export function IncidentActions({
  active,
  canDeactivate,
  canReactivate,
  canUpdate,
  incident,
  className,
  ...props
}: IncidentActionsProps) {
  const router = useRouter();
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [reactivateDialogOpen, setReactivateDialogOpen] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [isReactivating, setIsReactivating] = useState(false);

  const showUpdateAction = canUpdate && active;
  const showDeactivateAction = canDeactivate && active;
  const showReactivateAction = canReactivate && !active;

  if (!showUpdateAction && !showDeactivateAction && !showReactivateAction) {
    return null;
  }

  const handleDeactivate = async () => {
    setIsDeactivating(true);

    try {
      const response = await deactivateIncident(incident.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al desactivar el incidente.");

        return;
      }

      toast.success("Incidente desactivado exitosamente.");
      setDeactivateDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Error inesperado al desactivar el incidente.");
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async () => {
    setIsReactivating(true);

    try {
      const response = await reactivateIncident(incident.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al reactivar el incidente.");

        return;
      }

      toast.success("Incidente reactivado exitosamente.");
      setReactivateDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Error inesperado al reactivar el incidente.");
    } finally {
      setIsReactivating(false);
    }
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
      {showUpdateAction && (
        <Button
          nativeButton={false}
          render={<Link href={`/incidentes/${incident.code}/editar`} />}
          size="sm"
          variant="outline"
        >
          <IconPencil data-icon="inline-start" />
          <span>Modificar</span>
        </Button>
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
              <Button size="sm" variant="warning">
                <IconX data-icon="inline-start" />
                <span>Desactivar</span>
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <IconStack variant="warning">
                <IconX />
              </IconStack>
              <AlertDialogTitle>
                ¿Está seguro de que desea desactivar este incidente?
              </AlertDialogTitle>
              <AlertDialogDescription>
                El incidente dejará de aparecer en el listado de incidentes activos. Se conservará
                su historial de modificaciones y podrá reactivarse más adelante.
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
              <Button size="sm" variant="success">
                <IconRestore data-icon="inline-start" />
                <span>Reactivar</span>
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <IconStack variant="success">
                <IconRestore />
              </IconStack>
              <AlertDialogTitle>
                ¿Está seguro de que desea reactivar este incidente?
              </AlertDialogTitle>
              <AlertDialogDescription>
                El incidente volverá a aparecer en el listado de incidentes activos.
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
    </div>
  );
}
