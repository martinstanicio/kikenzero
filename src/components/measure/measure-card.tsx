import { IconCalendar, IconEye, IconUser } from "@tabler/icons-react";
import Link from "next/link";
import type * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Measure } from "@/generated/prisma/client";
import { formatDate } from "@/lib/datetime";
import { MeasureStatus } from "@/modules/measure/types";
import { getMeasureStatus } from "@/modules/measure/util";

export type MeasureCardProps = React.ComponentProps<typeof Card> & {
  measure: Measure;
};

export function MeasureCard({ measure, ...props }: MeasureCardProps) {
  const status = getMeasureStatus(measure);
  const variant: React.ComponentProps<typeof Badge>["variant"] =
    status === MeasureStatus.IMPLEMENTADA
      ? "secondary"
      : status === MeasureStatus.VENCIDA
        ? "destructive"
        : "default";

  return (
    <Card {...props}>
      <CardHeader className="gap-2">
        <Badge variant={variant}>{status}</Badge>
        <CardTitle className="line-clamp-2">{measure.name}</CardTitle>
        {measure.description && (
          <CardDescription className="line-clamp-2">{measure.description}</CardDescription>
        )}
      </CardHeader>

      <CardContent className="mt-auto">
        <div className="flex items-center gap-2 text-muted-foreground">
          <IconUser className="size-4 shrink-0" />
          <span className="truncate">
            <span>Responsable: </span>
            <strong className="font-medium text-foreground">{measure.responsible}</strong>
          </span>
        </div>

        {measure.actualImplementationDate ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <IconCalendar className="size-4 shrink-0" />
            <span className="truncate">
              <span>Fecha de implementación: </span>
              <strong className="font-medium text-foreground">
                {formatDate(measure.actualImplementationDate)}
              </strong>
            </span>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-muted-foreground">
              <IconCalendar className="size-4 shrink-0" />
              <span className="truncate">
                <span>Fecha inicio: </span>
                <strong className="font-medium text-foreground">
                  {formatDate(measure.startDate)}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <IconCalendar className="size-4 shrink-0" />
              <span className="truncate">
                <span>Implementación objetivo: </span>
                <strong className="font-medium text-foreground">
                  {formatDate(measure.targetImplementationDate)}
                </strong>
              </span>
            </div>
          </>
        )}
      </CardContent>

      <CardFooter className="border-t">
        <Button
          className="w-full"
          nativeButton={false}
          render={<Link href={`/medidas/${measure.id}`} />}
          size="sm"
        >
          <IconEye />
          Ver medida
        </Button>
      </CardFooter>
    </Card>
  );
}
