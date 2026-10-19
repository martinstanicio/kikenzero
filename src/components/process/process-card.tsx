import {
  IconCalendar,
  IconEye,
  IconHistory,
  IconUsers,
} from "@tabler/icons-react";
import Link from "next/link";
import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Process } from "@/generated/prisma/client";
import { formatDate } from "@/lib/util";

export type ProcessCardProps = React.ComponentProps<typeof Card> & {
  process: Process;
};

export function ProcessCard({ process, ...props }: ProcessCardProps) {
  return (
    <Card {...props}>
      <CardHeader className="gap-2">
        <Badge className="font-mono" variant="outline">
          {process.code}
        </Badge>
        <CardTitle className="line-clamp-2">{process.name}</CardTitle>
      </CardHeader>

      <CardContent className="mt-auto text-muted-foreground">
        <div className="flex items-center gap-2">
          <IconUsers className="size-4 shrink-0" />
          <span className="truncate">
            <span>Personal expuesto: </span>
            <strong className="font-medium text-foreground">
              {process.personnelCount}
            </strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <IconCalendar className="size-4 shrink-0" />
          <span className="truncate">
            <span>Última revisión: </span>
            <strong className="font-medium text-foreground">
              {formatDate(process.revisionDate)}
            </strong>
          </span>
        </div>
      </CardContent>

      <CardFooter className="gap-2 border-t">
        <Button
          className="flex-1"
          nativeButton={false}
          render={
            <Link href={`/procesos/${encodeURIComponent(process.code)}`} />
          }
          size="sm"
          variant="default"
        >
          <IconEye />
          Ver proceso
        </Button>
        <Button
          className="flex-1"
          nativeButton={false}
          render={
            <Link
              href={`/procesos/${encodeURIComponent(process.code)}/revisiones`}
            />
          }
          size="sm"
          variant="outline"
        >
          <IconHistory />
          Revisiones
        </Button>
      </CardFooter>
    </Card>
  );
}
