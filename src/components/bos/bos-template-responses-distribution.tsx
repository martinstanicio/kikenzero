"use client";

import { IconClipboardCheck } from "@tabler/icons-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { IconStack } from "@/components/reui/icon-stack";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { getBosResponseDistribution } from "@/modules/bos-evaluation/presentation";
import type { BosEvaluationListItem } from "@/modules/bos-evaluation/types";

const distributionChartConfig = {
  count: {
    label: "Respuestas",
  },
  catastrophic: {
    label: "1 — Casi nunca",
    color: "var(--catastrophic)",
  },
  critical: {
    label: "2 — Rara vez",
    color: "var(--critical)",
  },
  moderate: {
    label: "3 — A veces",
    color: "var(--moderate)",
  },
  warning: {
    label: "4 — Frecuentemente",
    color: "var(--warning)",
  },
  success: {
    label: "5 — Casi siempre",
    color: "var(--success)",
  },
} satisfies ChartConfig;

export function BosTemplateResponsesDistribution({
  evaluations,
  ...props
}: React.ComponentProps<typeof Card> & {
  evaluations: BosEvaluationListItem[];
}) {
  const distribution = getBosResponseDistribution(evaluations);
  const totalResponses = distribution.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Distribución de respuestas</CardTitle>
      </CardHeader>

      <CardContent>
        {totalResponses === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <IconStack>
                <IconClipboardCheck />
              </IconStack>
              <EmptyTitle>Sin datos para graficar</EmptyTitle>
              <EmptyDescription>
                La distribución aparecerá cuando se registren evaluaciones para esta plantilla.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ChartContainer config={distributionChartConfig}>
            <BarChart accessibilityLayer data={distribution}>
              <CartesianGrid vertical={false} />
              <XAxis axisLine={false} dataKey="label" tickLine={false} tickMargin={8} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={12} />
              <ChartTooltip content={<ChartTooltipContent hideLabel />} cursor={false} />
              <Bar dataKey="count" radius={6} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
