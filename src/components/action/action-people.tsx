import { type Icon, IconCheck, IconClock, IconPlus, IconSend, IconX } from "@tabler/icons-react";
import { cn } from "cn";

import { EmployeeItem } from "@/components/employee/employee-item";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/datetime";
import { isActionStatus } from "@/modules/action/presentation";
import type { ActionStatus, ActionWithDetails } from "@/modules/action/types";

type ActionPeopleProps = React.ComponentProps<typeof Card> & {
  action: ActionWithDetails;
};

const STATE_EVENT_META: Record<ActionStatus, { icon: Icon; label: string; className?: string }> = {
  abierta: {
    icon: IconPlus,
    label: "Abierta",
  },
  en_revision: {
    icon: IconSend,
    label: "Enviada a revisión",
    className: "text-info",
  },
  aprobada: {
    icon: IconCheck,
    label: "Aprobada",
    className: "text-success",
  },
  rechazada: {
    icon: IconX,
    label: "Rechazada",
    className: "text-destructive",
  },
};

export function ActionPeople({ action, ...props }: ActionPeopleProps) {
  const stateMeta: { icon: Icon; label: string; className?: string } = isActionStatus(action.state)
    ? STATE_EVENT_META[action.state]
    : { icon: IconClock, label: action.state };
  const StateIcon = stateMeta.icon;

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Personas involucradas</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-3">
          <span className="text-xs font-medium text-muted-foreground">Responsables</span>

          <div className="flex flex-col gap-2">
            {action.responsibles.map((employee) => (
              <div className="flex flex-col gap-1" key={employee.id}>
                <EmployeeItem employee={employee} />
                {!employee.active && (
                  <Badge className="w-fit" variant="secondary">
                    Inactivo
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span
            className={cn(
              "flex items-center gap-1 text-xs font-medium text-muted-foreground",
              stateMeta.className,
            )}
          >
            <StateIcon className="size-4" />
            {stateMeta.label} el {formatDateTime(action.stateUpdatedAt)} por:
          </span>
          <EmployeeItem employee={action.stateUpdater} />
        </div>
      </CardContent>
    </Card>
  );
}
