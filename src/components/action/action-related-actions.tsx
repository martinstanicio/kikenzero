import { IconChecklist, IconPlus } from "@tabler/icons-react";
import Link from "next/link";

import { ActionCard } from "@/components/action/action-card";
import { IconStack } from "@/components/reui/icon-stack";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { hasPermissions } from "@/lib/permissions";
import { getActions } from "@/modules/action/actions/read";

type RelatedActionsProps =
  | {
      canCreateForSource: boolean;
      createHref: string;
      incidentId: number;
      quickObservationId?: never;
      bosEvaluationId?: never;
    }
  | {
      canCreateForSource: boolean;
      createHref: string;
      incidentId?: never;
      quickObservationId: number;
      bosEvaluationId?: never;
    }
  | {
      canCreateForSource: boolean;
      createHref: string;
      incidentId?: never;
      quickObservationId?: never;
      bosEvaluationId: number;
    };

export async function ActionRelatedActions(props: RelatedActionsProps) {
  const [response, canCreate] = await Promise.all([
    getActions(),
    hasPermissions({ action: ["create"] }),
  ]);

  if (!response.success) throw new Error(response.data.message);

  const relatedActions = response.data.filter((action) => {
    if (props.incidentId !== undefined) {
      return action.incidents.some((incident) => incident.id === props.incidentId);
    }

    if (props.quickObservationId !== undefined) {
      return action.quickObservations.some(
        (observation) => observation.id === props.quickObservationId,
      );
    }

    return action.bosEvaluations.some((evaluation) => evaluation.id === props.bosEvaluationId);
  });

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Acciones relacionadas</CardTitle>
        <CardDescription>Acciones visibles vinculadas a este evento.</CardDescription>
        {canCreate && props.canCreateForSource && (
          <CardAction className="hidden md:flex">
            <Button nativeButton={false} render={<Link href={props.createHref} />}>
              <IconPlus data-icon="inline-start" />
              Crear acción asociada
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {relatedActions.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <IconStack>
                <IconChecklist />
              </IconStack>
              <EmptyTitle>No hay acciones visibles vinculadas</EmptyTitle>
              <EmptyDescription>
                Las acciones relacionadas aparecerán aquí según tus permisos de acceso.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {relatedActions.map((action) => (
              <ActionCard action={action} key={action.id} />
            ))}
          </div>
        )}
      </CardContent>
      {canCreate && props.canCreateForSource && (
        <CardFooter className="md:hidden">
          <Button className="w-full" nativeButton={false} render={<Link href={props.createHref} />}>
            <IconPlus data-icon="inline-start" />
            Crear acción asociada
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
