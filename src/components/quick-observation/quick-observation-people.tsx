import { IconCheck, IconPencil, IconTrash, IconX } from "@tabler/icons-react";
import { cn } from "cn";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User } from "@/components/user";
import { formatDateTime } from "@/lib/datetime";
import type { User as UserData } from "@/lib/types";
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";

type QuickObservationPeopleProps = React.ComponentProps<typeof Card> & {
  observation: QuickObservationWithDetails;
};

export function QuickObservationPeople({ observation, ...props }: QuickObservationPeopleProps) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle className="text-lg">Personas involucradas</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col gap-4">
          {observation.reporter && (
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <IconPencil className="size-4" />
                Registrado el {formatDateTime(observation.createdAt)} por:
              </span>
              <User user={observation.reporter as unknown as UserData} />
            </div>
          )}

          {observation.reviewer && observation.reviewedAt && (
            <div className="flex flex-col gap-2">
              <span
                className={cn(
                  "flex items-center gap-1 text-xs font-medium text-muted-foreground",
                  observation.status === "aprobado" ? "text-success" : "text-destructive",
                )}
              >
                {observation.status === "aprobado" ? (
                  <IconCheck className="size-4" />
                ) : (
                  <IconX className="size-4" />
                )}
                {observation.status === "aprobado" ? "Aprobado" : "Rechazado"} el{" "}
                {formatDateTime(observation.reviewedAt)} por:
              </span>
              <User user={observation.reviewer as unknown as UserData} />
            </div>
          )}

          {observation.deleter && observation.deletedAt && (
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-destructive">
                <IconTrash className="size-4" />
                Eliminado el {formatDateTime(observation.deletedAt)} por:
              </span>
              <User user={observation.deleter as unknown as UserData} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
