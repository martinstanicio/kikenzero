"use client";

import { IconInboxOff, IconPlus } from "@tabler/icons-react";
import Link from "next/link";
import { Fragment } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { BosEvaluationActions } from "@/components/bos/bos-evaluation-actions";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDateTime } from "@/lib/datetime";
import {
  calculateBosAverageScore,
  getBosFrequencyMeta,
  getBosResponseDistribution,
  getBosScoreBadgeVariant,
  groupBosEvaluationsByEmployee,
  groupBosResponsesByItem,
} from "@/modules/bos-evaluation/presentation";
import type { BosEvaluationListItem } from "@/modules/bos-evaluation/types";
import type { BosTemplateItem } from "@/modules/bos-template/types";

type BosTemplateResponsesProps = React.ComponentProps<typeof Card> & {
  canCreateAction: boolean;
  canDelete: boolean;
  evaluations: BosEvaluationListItem[];
  templateItems: BosTemplateItem[];
};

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
        <CardDescription>
          {totalResponses}{" "}
          {totalResponses === 1 ? "respuesta registrada" : "respuestas registradas"} en la escala de
          frecuencia.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {totalResponses === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconInboxOff />
              </EmptyMedia>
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
              <XAxis dataKey="label" tickLine={false} tickMargin={8} axisLine={false} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
              <ChartTooltip content={<ChartTooltipContent hideLabel />} cursor={false} />
              <Bar dataKey="count" radius={6} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

export function BosTemplateResponses({
  canCreateAction,
  canDelete,
  evaluations,
  templateItems,
  ...props
}: BosTemplateResponsesProps) {
  const employeeGroups = groupBosEvaluationsByEmployee(evaluations);
  const itemGroups = groupBosResponsesByItem(evaluations, templateItems);

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Respuestas registradas</CardTitle>
        <CardDescription>
          {evaluations.length}{" "}
          {evaluations.length === 1 ? "evaluación visible" : "evaluaciones visibles"} según tu
          jerarquía.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {evaluations.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconInboxOff />
              </EmptyMedia>
              <EmptyTitle>No hay respuestas registradas</EmptyTitle>
              <EmptyDescription>
                Las evaluaciones BOS completadas para esta plantilla aparecerán aquí.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Tabs defaultValue="empleado">
            <TabsList>
              <TabsTrigger value="empleado">Por empleado</TabsTrigger>
              <TabsTrigger value="item">Por ítem</TabsTrigger>
            </TabsList>

            <TabsContent value="empleado">
              <Accordion className="rounded-lg border">
                {employeeGroups.map((group) => (
                  <AccordionItem
                    className="border-b px-4 last:border-b-0"
                    key={group.observed.id}
                    value={`emp-${group.observed.id}`}
                  >
                    <AccordionTrigger>
                      <div className="flex flex-1 flex-wrap items-center justify-between gap-2 pr-2">
                        <span className="font-medium">
                          {group.observed.name} (#{group.observed.username})
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {group.evaluations.length}{" "}
                            {group.evaluations.length === 1 ? "evaluación" : "evaluaciones"}
                          </span>
                          <Badge variant={getBosScoreBadgeVariant(group.averageScore)}>
                            {group.averageScore.toFixed(2)} / 5
                          </Badge>
                        </div>
                      </div>
                    </AccordionTrigger>

                    <AccordionContent>
                      <div className="flex flex-col gap-4">
                        {group.evaluations.map((evaluation, index) => {
                          const evalAverage = calculateBosAverageScore(evaluation.responses);

                          return (
                            <Fragment key={evaluation.id}>
                              {index > 0 && <Separator />}

                              <div className="flex flex-col gap-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                                    <span className="font-medium text-foreground">
                                      {formatDateTime(evaluation.evaluationDate)}
                                    </span>
                                    <span>
                                      {evaluation.department.name} · Evaluado por{" "}
                                      {evaluation.evaluator.name}
                                    </span>
                                  </div>
                                  <Badge variant={getBosScoreBadgeVariant(evalAverage)}>
                                    {evalAverage.toFixed(2)} / 5
                                  </Badge>
                                </div>

                                {evaluation.comments && (
                                  <p className="text-xs whitespace-pre-wrap text-muted-foreground">
                                    {evaluation.comments}
                                  </p>
                                )}

                                <div className="flex flex-col gap-3">
                                  {evaluation.responses.map((response) => {
                                    const meta = getBosFrequencyMeta(response.frequency);
                                    const percent = Math.round((response.frequency / 5) * 100);

                                    return (
                                      <Progress
                                        key={response.id}
                                        value={percent}
                                        variant={meta?.variant ?? "default"}
                                      >
                                        <ProgressLabel>
                                          {response.order}. {response.criticalBehavior}
                                        </ProgressLabel>
                                      </Progress>
                                    );
                                  })}
                                </div>

                                {(canCreateAction ||
                                  (canDelete && evaluation.actionVersionsCount === 0)) && (
                                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                                    {canCreateAction && (
                                      <Button
                                        nativeButton={false}
                                        render={
                                          <Link
                                            href={`/acciones/nueva?bosEvaluationId=${evaluation.id}`}
                                          />
                                        }
                                        size="sm"
                                        variant="outline"
                                      >
                                        <IconPlus data-icon="inline-start" />
                                        <span>Crear acción asociada</span>
                                      </Button>
                                    )}

                                    <BosEvaluationActions
                                      canDelete={canDelete && evaluation.actionVersionsCount === 0}
                                      evaluationId={evaluation.id}
                                    />
                                  </div>
                                )}
                              </div>
                            </Fragment>
                          );
                        })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </TabsContent>

            <TabsContent value="item">
              <Accordion className="rounded-lg border">
                {itemGroups.map((group) => {
                  const percent = Math.round((group.averageScore / 5) * 100);

                  return (
                    <AccordionItem
                      className="border-b px-4 last:border-b-0"
                      key={group.bosItemId}
                      value={`item-${group.bosItemId}`}
                    >
                      <AccordionTrigger>
                        <div className="flex flex-1 flex-wrap items-center justify-between gap-2 pr-2">
                          <span className="font-medium">
                            {group.isHistorical
                              ? `${group.criticalBehavior} (versión anterior)`
                              : `${group.order}. ${group.criticalBehavior}`}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {group.responses.length}{" "}
                              {group.responses.length === 1 ? "respuesta" : "respuestas"}
                            </span>
                            {group.responses.length > 0 && (
                              <Badge variant={getBosScoreBadgeVariant(group.averageScore)}>
                                {group.averageScore.toFixed(2)} / 5
                              </Badge>
                            )}
                          </div>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent>
                        {group.responses.length === 0 ? (
                          <Empty className="border">
                            <EmptyHeader>
                              <EmptyMedia variant="icon">
                                <IconInboxOff />
                              </EmptyMedia>
                              <EmptyTitle>Sin respuestas</EmptyTitle>
                              <EmptyDescription>
                                Aún no se registraron respuestas para este ítem.
                              </EmptyDescription>
                            </EmptyHeader>
                          </Empty>
                        ) : (
                          <div className="flex flex-col gap-4">
                            <Progress
                              value={percent}
                              variant={getBosScoreBadgeVariant(group.averageScore)}
                            >
                              <ProgressLabel>Promedio del ítem</ProgressLabel>
                              <ProgressValue>
                                {() => `${group.averageScore.toFixed(2)} / 5`}
                              </ProgressValue>
                            </Progress>

                            <Separator />

                            <div className="flex flex-col gap-3">
                              {group.responses.map((response) => {
                                const meta = getBosFrequencyMeta(response.frequency);
                                const responsePercent = Math.round((response.frequency / 5) * 100);

                                return (
                                  <div
                                    className="flex flex-col gap-1"
                                    key={`${group.bosItemId}-${response.evaluationId}`}
                                  >
                                    <Progress
                                      value={responsePercent}
                                      variant={meta?.variant ?? "default"}
                                    >
                                      <ProgressLabel>{response.observed.name}</ProgressLabel>
                                    </Progress>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDateTime(new Date(response.evaluationDate))} ·{" "}
                                      {response.department.name} · Evaluado por{" "}
                                      {response.evaluator.name}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}
