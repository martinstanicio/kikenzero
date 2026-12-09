import {
  IconAlertTriangle,
  IconChecklist,
  IconClipboardCheck,
  IconClockCheck,
  IconEyeSearch,
  IconFall,
} from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";

import { getCurrentUser } from "@/auth";
import { getRoleLabel } from "@/auth/permissions";
import { ActionItem } from "@/components/action/action-item";
import { QuickObservationItem } from "@/components/quick-observation/quick-observation-item";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { hasPermissions } from "@/lib/permissions";
import { getActions } from "@/modules/action/actions/read";
import { isActionOverdue } from "@/modules/action/presentation";
import { getBosEvaluations } from "@/modules/bos-evaluation/actions/read";
import { getQuickObservations } from "@/modules/quick-observation/actions/read";

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Participación, obligaciones y cumplimiento de seguridad.",
};

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default async function MyProfilePage() {
  const user = await getCurrentUser();
  const userId = Number(user.id);
  const role = user.role ?? "tm";

  const [
    canReadQuickObservations,
    canReviewQuickObservations,
    canReadActions,
    canReviewActions,
    canReadBosEvaluations,
    canCreateIncident,
    canCreateQuickObservation,
    canCreateAction,
    canCreateBosEvaluation,
  ] = await Promise.all([
    hasPermissions({ "quick-observation": ["read"] }),
    hasPermissions({ "quick-observation": ["review"] }),
    hasPermissions({ action: ["read"] }),
    hasPermissions({ action: ["review"] }),
    hasPermissions({ "bos-evaluation": ["read"] }),
    hasPermissions({ incident: ["create"] }),
    hasPermissions({ "quick-observation": ["create"] }),
    hasPermissions({ action: ["create"] }),
    hasPermissions({ "bos-evaluation": ["create"], "bos-template": ["read"] }),
  ]);

  const [quickObservationsRes, actionsRes, bosEvaluationsRes] = await Promise.all([
    canReadQuickObservations
      ? getQuickObservations()
      : Promise.resolve({ success: true, data: [] }),
    canReadActions ? getActions() : Promise.resolve({ success: true, data: [] }),
    canReadBosEvaluations && canCreateBosEvaluation
      ? getBosEvaluations()
      : Promise.resolve({ success: true, data: [] }),
  ]);

  const thirtyDaysAgo = Date.now() - THIRTY_DAYS_MS;

  const quickObservations = quickObservationsRes.success ? quickObservationsRes.data : [];
  const pendingQuickObservations = quickObservations.filter(
    (observation) => !observation.deletedAt && observation.status === "pendiente",
  );

  const bosEvaluations = bosEvaluationsRes.success ? bosEvaluationsRes.data : [];
  const recentBosEvaluations = bosEvaluations.filter(
    (evaluation) => evaluation.evaluationDate.getTime() >= thirtyDaysAgo,
  );

  const actions = actionsRes.success ? actionsRes.data : [];
  const myUnapprovedActions = actions
    .filter(
      (action) =>
        action.state !== "aprobada" &&
        action.responsibles.some((responsible) => responsible.id === userId),
    )
    .toSorted((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

  const myPendingCompletionActions = myUnapprovedActions.filter(
    (action) => action.state === "abierta" || action.state === "rechazada",
  );
  const myOverdueActions = myUnapprovedActions.filter((action) =>
    isActionOverdue(action.state, action.dueDate),
  );

  const pendingApprovalActions = (
    canReviewActions
      ? actions.filter((action) => action.state === "en_revision")
      : myUnapprovedActions.filter((action) => action.state === "en_revision")
  ).toSorted((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

  const showQuickActions =
    canCreateIncident || canCreateQuickObservation || canCreateAction || canCreateBosEvaluation;

  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Mi perfil</h1>
          <Badge variant="outline">{getRoleLabel(role)}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {user.name} · Participación, obligaciones y cumplimiento en seguridad.
        </p>
      </div>

      {showQuickActions && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {canCreateIncident && (
            <Button
              className="flex-1"
              nativeButton={false}
              render={<Link href="/incidentes/nuevo" />}
              variant="default"
            >
              <IconFall />
              <span>Nuevo incidente</span>
            </Button>
          )}
          {canCreateQuickObservation && (
            <Button
              className="flex-1"
              nativeButton={false}
              render={<Link href="/observaciones-rapidas/nueva" />}
              variant="default"
            >
              <IconEyeSearch />
              <span>Nueva observación rápida</span>
            </Button>
          )}
          {canCreateAction && (
            <Button
              className="flex-1"
              nativeButton={false}
              render={<Link href="/acciones/nueva" />}
              variant="default"
            >
              <IconChecklist />
              <span>Nueva acción</span>
            </Button>
          )}
          {canCreateBosEvaluation && (
            <Button
              className="flex-1"
              nativeButton={false}
              render={<Link href="/bos" />}
              variant="default"
            >
              <IconClipboardCheck />
              <span>Nueva evaluación BOS</span>
            </Button>
          )}
        </div>
      )}

      <div className="flex gap-6 max-sm:flex-col sm:flex-wrap">
        <Card
          className="sm:min-w-52 sm:flex-1"
          size="sm"
          variant={myPendingCompletionActions.length > 0 ? "destructive" : "default"}
        >
          <CardHeader>
            <CardTitle className="truncate">Acciones por aplicar</CardTitle>
            <CardAction>
              <IconChecklist />
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col">
              <span className="text-2xl font-bold tracking-tight">
                {myPendingCompletionActions.length}
              </span>
              <span className="text-xs text-muted-foreground">Pendientes de finalización</span>
            </div>
          </CardContent>
        </Card>

        {canReviewActions && (
          <Card
            className="sm:min-w-52 sm:flex-1"
            size="sm"
            variant={pendingApprovalActions.length > 0 ? "destructive" : "default"}
          >
            <CardHeader>
              <CardTitle className="truncate">Acciones por aprobar</CardTitle>
              <CardAction>
                <IconClockCheck />
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tight">
                  {pendingApprovalActions.length}
                </span>
                <span className="text-xs text-muted-foreground">Pendientes de aprobación</span>
              </div>
            </CardContent>
          </Card>
        )}

        <Card
          className="sm:min-w-52 sm:flex-1"
          size="sm"
          variant={myOverdueActions.length > 0 ? "destructive" : "default"}
        >
          <CardHeader>
            <CardTitle className="truncate">Acciones vencidas</CardTitle>
            <CardAction>
              <IconAlertTriangle />
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col">
              <span className="text-2xl font-bold tracking-tight">{myOverdueActions.length}</span>
              <span className="text-xs text-muted-foreground">
                {myOverdueActions.length > 0 ? "Requieren atención" : "Sin acciones vencidas"}
              </span>
            </div>
          </CardContent>
        </Card>

        {canCreateBosEvaluation && (
          <Card
            className="sm:min-w-52 sm:flex-1"
            size="sm"
            variant={recentBosEvaluations.length > 0 ? "destructive" : "default"}
          >
            <CardHeader>
              <CardTitle className="truncate">Evaluaciones BOS</CardTitle>
              <CardAction>
                <IconClipboardCheck />
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tight">
                  {recentBosEvaluations.length}
                </span>
                <span className="text-xs text-muted-foreground">Últimos 30 días</span>
              </div>
            </CardContent>
          </Card>
        )}

        {canReviewQuickObservations && (
          <Card
            className="sm:min-w-52 sm:flex-1"
            size="sm"
            variant={pendingQuickObservations.length > 0 ? "destructive" : "default"}
          >
            <CardHeader>
              <CardTitle className="truncate">Observaciones pendientes</CardTitle>
              <CardAction>
                <IconEyeSearch />
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tight">
                  {pendingQuickObservations.length}
                </span>
                <span className="text-xs text-muted-foreground">Pendientes de aprobación</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex gap-6 max-lg:flex-col lg:items-start">
        <div className="flex flex-1 flex-col gap-6">
          <Card variant={myUnapprovedActions.length > 0 ? "destructive" : "default"}>
            <CardHeader>
              <CardTitle>Mis acciones en proceso</CardTitle>
              <CardAction>
                <IconChecklist />
              </CardAction>
            </CardHeader>
            <CardContent>
              {myUnapprovedActions.length > 0 ? (
                <ItemGroup>
                  {myUnapprovedActions.map((action) => (
                    <Tooltip key={action.id}>
                      <TooltipTrigger
                        render={
                          <ActionItem
                            action={action}
                            render={<Link href={`/acciones/${action.id}`} />}
                          />
                        }
                      />
                      <TooltipContent>Ver acción</TooltipContent>
                    </Tooltip>
                  ))}
                </ItemGroup>
              ) : (
                <p className="text-sm text-muted-foreground">No tenés acciones sin aprobar.</p>
              )}
            </CardContent>
          </Card>

          {canReviewActions && (
            <Card variant={pendingApprovalActions.length > 0 ? "destructive" : "default"}>
              <CardHeader>
                <CardTitle>Acciones pendientes de aprobación</CardTitle>
                <CardAction>
                  <IconClockCheck />
                </CardAction>
              </CardHeader>
              <CardContent>
                {pendingApprovalActions.length > 0 ? (
                  <ItemGroup>
                    {pendingApprovalActions.map((action) => (
                      <Tooltip key={action.id}>
                        <TooltipTrigger
                          render={
                            <ActionItem
                              action={action}
                              render={<Link href={`/acciones/${action.id}`} />}
                            />
                          }
                        />
                        <TooltipContent>Ver acción</TooltipContent>
                      </Tooltip>
                    ))}
                  </ItemGroup>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No hay acciones pendientes de aprobación.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {canReadQuickObservations && (
          <div className="flex flex-1 flex-col gap-6">
            <Card variant={pendingQuickObservations.length > 0 ? "destructive" : "default"}>
              <CardHeader>
                <CardTitle>Observaciones rápidas pendientes de aprobación</CardTitle>
                <CardAction>
                  <IconEyeSearch />
                </CardAction>
              </CardHeader>
              <CardContent>
                {pendingQuickObservations.length > 0 ? (
                  <ItemGroup>
                    {pendingQuickObservations.map((observation) => (
                      <Tooltip key={observation.id}>
                        <TooltipTrigger
                          render={
                            <QuickObservationItem
                              observation={observation}
                              render={<Link href={`/observaciones-rapidas/${observation.id}`} />}
                            />
                          }
                        />
                        <TooltipContent>Ver observación rápida</TooltipContent>
                      </Tooltip>
                    ))}
                  </ItemGroup>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No hay observaciones rápidas pendientes de aprobación.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
