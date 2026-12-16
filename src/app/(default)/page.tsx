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
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { hasPermissions } from "@/lib/permissions";
import { getActions } from "@/modules/action/actions/read";
import { isActionOverdue } from "@/modules/action/presentation";
import type { ActionListItem } from "@/modules/action/types";
import { getBosEvaluations } from "@/modules/bos-evaluation/actions/read";
import { getProfileScope } from "@/modules/employee/util";
import {
  getProfileQuickObservations,
  getQuickObservations,
} from "@/modules/quick-observation/actions/read";
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Participación, obligaciones y cumplimiento de seguridad.",
};

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function ActionListCard({
  title,
  emptyMessage,
  actions,
  variant = "default",
  icon,
}: {
  title: string;
  emptyMessage: string;
  actions: ActionListItem[];
  variant?: "default" | "destructive";
  icon: React.ReactNode;
}) {
  return (
    <Card variant={variant}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction>{icon}</CardAction>
      </CardHeader>
      <CardContent>
        {actions.length > 0 ? (
          <ItemGroup>
            {actions.map((action) => (
              <Tooltip key={action.id}>
                <TooltipTrigger
                  render={
                    <ActionItem action={action} render={<Link href={`/acciones/${action.id}`} />} />
                  }
                />
                <TooltipContent>Ver acción</TooltipContent>
              </Tooltip>
            ))}
          </ItemGroup>
        ) : (
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        )}
      </CardContent>
    </Card>
  );
}

function QuickObservationListCard({
  title,
  emptyMessage,
  observations,
  variant = "default",
}: {
  title: string;
  emptyMessage: string;
  observations: QuickObservationWithDetails[];
  variant?: "default" | "destructive";
}) {
  return (
    <Card variant={variant}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction>
          <IconEyeSearch />
        </CardAction>
      </CardHeader>
      <CardContent>
        {observations.length > 0 ? (
          <ItemGroup>
            {observations.map((observation) => (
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
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        )}
      </CardContent>
    </Card>
  );
}

type ProfileKpiViewProps = {
  currentYear: number;
  canReviewActions: boolean;
  canReadQuickObservations: boolean;
  canReviewQuickObservations: boolean;
  showBosCard: boolean;
  pendingCompletionCount: number;
  pendingApprovalCount: number;
  overdueCount: number;
  reportedObservationsCount: number;
  recentBosCount: number;
  pendingQuickObservationsCount: number;
  unapprovedActions: ActionListItem[];
  pendingApprovalActions: ActionListItem[];
  pendingQuickObservations: QuickObservationWithDetails[];
  reportedQuickObservations: QuickObservationWithDetails[];
  actionsCardTitle: string;
  actionsEmptyMessage: string;
  reportedObservationsTitle: string;
  reportedObservationsEmptyMessage: string;
};

function ProfileKpiView({
  currentYear,
  canReviewActions,
  canReadQuickObservations,
  canReviewQuickObservations,
  showBosCard,
  pendingCompletionCount,
  pendingApprovalCount,
  overdueCount,
  reportedObservationsCount,
  recentBosCount,
  pendingQuickObservationsCount,
  unapprovedActions,
  pendingApprovalActions,
  pendingQuickObservations,
  reportedQuickObservations,
  actionsCardTitle,
  actionsEmptyMessage,
  reportedObservationsTitle,
  reportedObservationsEmptyMessage,
}: ProfileKpiViewProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-6 max-sm:flex-col sm:flex-wrap">
        <Card
          className="sm:min-w-52 sm:flex-1"
          size="sm"
          variant={pendingCompletionCount > 0 ? "destructive" : "default"}
        >
          <CardHeader>
            <CardTitle className="truncate">Acciones por aplicar</CardTitle>
            <CardAction>
              <IconChecklist />
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col">
              <span className="text-2xl font-bold tracking-tight">{pendingCompletionCount}</span>
              <span className="text-xs text-muted-foreground">Pendientes de finalización</span>
            </div>
          </CardContent>
        </Card>

        {canReviewActions && (
          <Card
            className="sm:min-w-52 sm:flex-1"
            size="sm"
            variant={pendingApprovalCount > 0 ? "destructive" : "default"}
          >
            <CardHeader>
              <CardTitle className="truncate">Acciones por aprobar</CardTitle>
              <CardAction>
                <IconClockCheck />
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tight">{pendingApprovalCount}</span>
                <span className="text-xs text-muted-foreground">Pendientes de aprobación</span>
              </div>
            </CardContent>
          </Card>
        )}

        <Card
          className="sm:min-w-52 sm:flex-1"
          size="sm"
          variant={overdueCount > 0 ? "destructive" : "default"}
        >
          <CardHeader>
            <CardTitle className="truncate">Acciones vencidas</CardTitle>
            <CardAction>
              <IconAlertTriangle />
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col">
              <span className="text-2xl font-bold tracking-tight">{overdueCount}</span>
              <span className="text-xs text-muted-foreground">
                {overdueCount > 0 ? "Requieren atención" : "Sin acciones vencidas"}
              </span>
            </div>
          </CardContent>
        </Card>

        {canReadQuickObservations && (
          <Card className="sm:min-w-52 sm:flex-1" size="sm">
            <CardHeader>
              <CardTitle className="truncate">Observaciones reportadas</CardTitle>
              <CardAction>
                <IconEyeSearch />
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tight">
                  {reportedObservationsCount}
                </span>
                <span className="text-xs text-muted-foreground">Año {currentYear}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {showBosCard && (
          <Card className="sm:min-w-52 sm:flex-1" size="sm">
            <CardHeader>
              <CardTitle className="truncate">Evaluaciones BOS</CardTitle>
              <CardAction>
                <IconClipboardCheck />
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tight">{recentBosCount}</span>
                <span className="text-xs text-muted-foreground">Últimos 30 días</span>
              </div>
            </CardContent>
          </Card>
        )}

        {canReviewQuickObservations && (
          <Card
            className="sm:min-w-52 sm:flex-1"
            size="sm"
            variant={pendingQuickObservationsCount > 0 ? "destructive" : "default"}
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
                  {pendingQuickObservationsCount}
                </span>
                <span className="text-xs text-muted-foreground">Pendientes de aprobación</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex gap-6 max-lg:flex-col lg:items-start">
        <div className="flex flex-1 flex-col gap-6">
          <ActionListCard
            actions={unapprovedActions}
            emptyMessage={actionsEmptyMessage}
            icon={<IconChecklist />}
            title={actionsCardTitle}
            variant={unapprovedActions.length > 0 ? "destructive" : "default"}
          />

          {canReviewActions && (
            <ActionListCard
              actions={pendingApprovalActions}
              emptyMessage="No hay acciones pendientes de aprobación."
              icon={<IconClockCheck />}
              title="Acciones pendientes de aprobación"
              variant={pendingApprovalActions.length > 0 ? "destructive" : "default"}
            />
          )}
        </div>

        {canReadQuickObservations && (
          <div className="flex flex-1 flex-col gap-6">
            {canReviewQuickObservations ? (
              <QuickObservationListCard
                emptyMessage="No hay observaciones rápidas pendientes de aprobación."
                observations={pendingQuickObservations}
                title="Observaciones rápidas pendientes de aprobación"
                variant={pendingQuickObservations.length > 0 ? "destructive" : "default"}
              />
            ) : (
              <QuickObservationListCard
                emptyMessage={reportedObservationsEmptyMessage}
                observations={reportedQuickObservations}
                title={reportedObservationsTitle}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default async function MyProfilePage() {
  const user = await getCurrentUser();
  const userId = Number(user.id);
  const role = user.role ?? "tm";

  const [
    scope,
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
    getProfileScope(userId, role),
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

  const showBosCard = canReadBosEvaluations && (canCreateBosEvaluation || scope.mode !== "self");

  const [reviewQuickObservationsRes, scopedQuickObservationsRes, actionsRes, bosEvaluationsRes] =
    await Promise.all([
      canReadQuickObservations && canReviewQuickObservations
        ? getQuickObservations()
        : Promise.resolve({ success: true, data: [] }),
      canReadQuickObservations
        ? getProfileQuickObservations(scope.mode === "all" ? undefined : [...scope.memberIds])
        : Promise.resolve({ success: true, data: [] }),
      canReadActions ? getActions() : Promise.resolve({ success: true, data: [] }),
      showBosCard ? getBosEvaluations() : Promise.resolve({ success: true, data: [] }),
    ]);

  const thirtyDaysAgo = Date.now() - THIRTY_DAYS_MS;
  const currentYear = new Date().getFullYear();

  const reviewQuickObservations = reviewQuickObservationsRes.success
    ? reviewQuickObservationsRes.data
    : [];
  const pendingQuickObservations = reviewQuickObservations.filter(
    (observation) => !observation.deletedAt && observation.status === "pendiente",
  );

  const scopedQuickObservations = scopedQuickObservationsRes.success
    ? scopedQuickObservationsRes.data
    : [];
  const myQuickObservations = scopedQuickObservations.filter(
    (observation) =>
      observation.createdBy === userId && observation.createdAt.getFullYear() === currentYear,
  );
  const scopedYearQuickObservations = scopedQuickObservations.filter(
    (observation) => observation.createdAt.getFullYear() === currentYear,
  );

  const bosEvaluations = bosEvaluationsRes.success ? bosEvaluationsRes.data : [];
  const myRecentBosEvaluations = bosEvaluations.filter(
    (evaluation) =>
      evaluation.evaluatorId === userId && evaluation.evaluationDate.getTime() >= thirtyDaysAgo,
  );
  const scopedRecentBosEvaluations = bosEvaluations.filter((evaluation) => {
    if (evaluation.evaluationDate.getTime() < thirtyDaysAgo) return false;
    if (scope.mode === "all") return true;

    return (
      scope.memberIds.has(evaluation.evaluatorId) || scope.memberIds.has(evaluation.observedId)
    );
  });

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

  const scopedUnapprovedActions = actions
    .filter((action) => {
      if (action.state === "aprobada") return false;
      if (scope.mode === "all") return true;

      return action.responsibles.some((responsible) => scope.memberIds.has(responsible.id));
    })
    .toSorted((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

  const scopedPendingCompletionActions = scopedUnapprovedActions.filter(
    (action) => action.state === "abierta" || action.state === "rechazada",
  );
  const scopedInReviewActions = scopedUnapprovedActions.filter(
    (action) => action.state === "en_revision",
  );
  const scopedOverdueActions = scopedUnapprovedActions.filter((action) =>
    isActionOverdue(action.state, action.dueDate),
  );

  const showQuickActions =
    canCreateIncident || canCreateQuickObservation || canCreateAction || canCreateBosEvaluation;

  const personalSection = (
    <ProfileKpiView
      actionsCardTitle="Mis acciones en proceso"
      actionsEmptyMessage="No tenés acciones sin aprobar."
      canReadQuickObservations={canReadQuickObservations}
      canReviewActions={canReviewActions}
      canReviewQuickObservations={canReviewQuickObservations}
      currentYear={currentYear}
      overdueCount={myOverdueActions.length}
      pendingApprovalActions={pendingApprovalActions}
      pendingApprovalCount={pendingApprovalActions.length}
      pendingCompletionCount={myPendingCompletionActions.length}
      pendingQuickObservations={pendingQuickObservations}
      pendingQuickObservationsCount={pendingQuickObservations.length}
      recentBosCount={myRecentBosEvaluations.length}
      reportedObservationsCount={myQuickObservations.length}
      reportedObservationsEmptyMessage={`No reportaste observaciones rápidas en ${currentYear}.`}
      reportedObservationsTitle={`Mis observaciones rápidas (${currentYear})`}
      reportedQuickObservations={myQuickObservations}
      showBosCard={showBosCard}
      unapprovedActions={myUnapprovedActions}
    />
  );

  const scopeLabel = scope.mode === "team" ? "Mi equipo" : "Todos";
  const scopeSection =
    scope.mode !== "self" ? (
      <ProfileKpiView
        actionsCardTitle={`Acciones en proceso (${scopeLabel})`}
        actionsEmptyMessage={`No hay acciones abiertas para ${scopeLabel.toLocaleLowerCase()}.`}
        canReadQuickObservations={canReadQuickObservations}
        canReviewActions={canReviewActions}
        canReviewQuickObservations={canReviewQuickObservations}
        currentYear={currentYear}
        overdueCount={scopedOverdueActions.length}
        pendingApprovalActions={scopedInReviewActions}
        pendingApprovalCount={scopedInReviewActions.length}
        pendingCompletionCount={scopedPendingCompletionActions.length}
        pendingQuickObservations={pendingQuickObservations}
        pendingQuickObservationsCount={pendingQuickObservations.length}
        recentBosCount={scopedRecentBosEvaluations.length}
        reportedObservationsCount={scopedYearQuickObservations.length}
        reportedObservationsEmptyMessage={`No hay observaciones rápidas en ${currentYear} para ${scopeLabel.toLocaleLowerCase()}.`}
        reportedObservationsTitle={`Observaciones rápidas (${scopeLabel})`}
        reportedQuickObservations={scopedYearQuickObservations}
        showBosCard={showBosCard}
        unapprovedActions={scopedUnapprovedActions}
      />
    ) : null;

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

      {scope.mode === "self" ? (
        personalSection
      ) : (
        <Tabs className="gap-6" defaultValue="self">
          <TabsList className="w-full">
            <TabsTrigger value="self">Yo</TabsTrigger>
            <TabsTrigger value="scope">{scopeLabel}</TabsTrigger>
          </TabsList>
          <TabsContent value="self">{personalSection}</TabsContent>
          <TabsContent value="scope">{scopeSection}</TabsContent>
        </Tabs>
      )}
    </>
  );
}
