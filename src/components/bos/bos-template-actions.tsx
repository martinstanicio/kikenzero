"use client";

import {
  IconClipboardCheck,
  IconLoader,
  IconPencil,
  IconRestore,
  IconX,
} from "@tabler/icons-react";
import { cn } from "cn";
import Link from "next/link";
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
import { deactivateBosTemplate } from "@/modules/bos-template/actions/deactivate";
import { reactivateBosTemplate } from "@/modules/bos-template/actions/reactivate";
import type { BosTemplateWithDetails } from "@/modules/bos-template/types";

export type BosTemplateActionsProps = React.ComponentProps<"div"> & {
  active: boolean;
  canDeactivate: boolean;
  canEvaluate: boolean;
  canReactivate: boolean;
  canUpdate: boolean;
  template: Pick<BosTemplateWithDetails, "code" | "id">;
};

export function BosTemplateActions({
  active,
  canDeactivate,
  canEvaluate,
  canReactivate,
  canUpdate,
  template,
  className,
  ...props
}: BosTemplateActionsProps) {
  const router = useRouter();
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [reactivateDialogOpen, setReactivateDialogOpen] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [isReactivating, setIsReactivating] = useState(false);

  const showEvaluateAction = canEvaluate && active;
  const showUpdateAction = canUpdate && active;
  const showDeactivateAction = canDeactivate && active;
  const showReactivateAction = canReactivate && !active;

  if (!showEvaluateAction && !showUpdateAction && !showDeactivateAction && !showReactivateAction) {
    return null;
  }

  const handleDeactivate = async () => {
    setIsDeactivating(true);

    try {
      const response = await deactivateBosTemplate(template.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al desactivar la plantilla BOS.");

        return;
      }

      toast.success("Plantilla BOS desactivada exitosamente.");
      setDeactivateDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Error inesperado al desactivar la plantilla BOS.");
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async () => {
    setIsReactivating(true);

    try {
      const response = await reactivateBosTemplate(template.id);

      if (!response.success) {
        toast.error(response.data.message || "Error al reactivar la plantilla BOS.");

        return;
      }

      toast.success("Plantilla BOS reactivada exitosamente.");
      setReactivateDialogOpen(false);
      router.refresh();
    } catch {
      toast.error("Error inesperado al reactivar la plantilla BOS.");
    } finally {
      setIsReactivating(false);
    }
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} {...props}>
      {showEvaluateAction && (
        <Button
          nativeButton={false}
          render={<Link href={`/bos/${template.code}/responder`} />}
          size="sm"
        >
          <IconClipboardCheck data-icon="inline-start" />
          <span>Completar formulario</span>
        </Button>
      )}

      {showUpdateAction && (
        <Button
          nativeButton={false}
          render={<Link href={`/bos/${template.code}/editar`} />}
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
              <AlertDialogMedia variant="default">
                <IconX />
              </AlertDialogMedia>
              <AlertDialogTitle>
                ¿Está seguro de que desea desactivar esta plantilla BOS?
              </AlertDialogTitle>
              <AlertDialogDescription>
                La plantilla dejará de estar disponible para nuevas evaluaciones. Se conservarán
                todas las respuestas históricas y podrá reactivarse más adelante.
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
              <AlertDialogMedia variant="success">
                <IconRestore />
              </AlertDialogMedia>
              <AlertDialogTitle>
                ¿Está seguro de que desea reactivar esta plantilla BOS?
              </AlertDialogTitle>
              <AlertDialogDescription>
                La plantilla volverá a estar disponible para nuevas evaluaciones.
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
