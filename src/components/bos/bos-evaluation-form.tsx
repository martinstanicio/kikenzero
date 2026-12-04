"use client";

import { IconAlertCircle, IconLoader } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { EmployeeItem } from "@/components/employee/employee-item";
import { SingleCombobox } from "@/components/single-combobox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire";
import { Textarea } from "@/components/ui/textarea";
import { createBosEvaluation } from "@/modules/bos-evaluation/actions/create";
import {
  BOS_FREQUENCY_SCALE,
  calculateBosAverageScore,
  getBosScoreBadgeVariant,
} from "@/modules/bos-evaluation/presentation";
import {
  type BosEvaluationForm as BosEvaluationFormInput,
  bosEvaluationFormSchema,
} from "@/modules/bos-evaluation/types";
import type { BosTemplateWithDetails } from "@/modules/bos-template/types";
import type { Department } from "@/modules/department/types";
import type { EmployeeWithDetails } from "@/modules/employee/types";

type BosEvaluationFormProps = {
  departments: Department[];
  employees: EmployeeWithDetails[];
  template: BosTemplateWithDetails;
};

export function BosEvaluationForm({ departments, employees, template }: BosEvaluationFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [observedId, setObservedId] = useState<number | undefined>(undefined);
  const [departmentId, setDepartmentId] = useState<number | undefined>(undefined);
  const [comments, setComments] = useState("");
  const [answersByItemId, setAnswersByItemId] = useState<Record<number, number>>({});
  const [currentItemIndex, setCurrentItemIndex] = useState(1);

  const clearError = (key: string) => {
    if (!errors[key]) return;

    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];

      return next;
    });
  };

  const handleAnswerChange = (bosItemId: number, frequency: number) => {
    setAnswersByItemId((prev) => ({ ...prev, [bosItemId]: frequency }));
    clearError("responses");
  };

  const answeredResponses = useMemo(() => {
    return template.items.flatMap((item) => {
      const frequency = answersByItemId[item.id];

      if (frequency === undefined) return [];

      return [{ bosItemId: item.id, frequency }];
    });
  }, [answersByItemId, template.items]);

  const partialAverage = calculateBosAverageScore(answeredResponses);
  const totalItems = template.items.length;
  const progressValue = totalItems > 0 ? Math.round((currentItemIndex / totalItems) * 100) : 0;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = {
      bosTemplateId: template.id,
      observedId,
      departmentId,
      comments: comments.trim() || null,
      responses: answeredResponses,
    };

    const validated = bosEvaluationFormSchema.safeParse(payload);

    if (!validated.success) {
      const fieldErrors: Record<string, string> = {};

      for (const issue of validated.error.issues) {
        const path = issue.path[0];

        if (path && typeof path === "string" && !fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      }

      setErrors(fieldErrors);
      toast.error(validated.error.issues[0]?.message ?? "Revisá los datos ingresados.");

      return;
    }

    if (validated.data.responses.length !== template.items.length) {
      toast.error("Debés responder todas las conductas críticas de la plantilla.");

      return;
    }

    setIsSubmitting(true);

    try {
      const response = await createBosEvaluation(validated.data as BosEvaluationFormInput);

      if (!response.success) {
        toast.error(response.data.message || "Error al registrar la evaluación BOS.");
        setIsSubmitting(false);

        return;
      }

      toast.success("Evaluación BOS registrada exitosamente.");
      router.push(`/bos/${template.code}`);
      router.refresh();
    } catch {
      toast.error("Error inesperado al registrar la evaluación BOS.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Datos de la observación</CardTitle>
          <CardDescription>
            {template.code} — {template.title}. La fecha, hora y observador se registran
            automáticamente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Field data-invalid={!!errors.observedId}>
              <FieldLabel htmlFor="observedId">
                Empleado observado <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(employee) => `${employee.name} (#${employee.username})`}
                items={employees}
                onChange={(val) => {
                  setObservedId(val);
                  clearError("observedId");
                }}
                placeholder="Seleccionar empleado observado..."
                renderOption={(employee) => (
                  <EmployeeItem
                    employee={employee}
                    showActions={false}
                    size="xs"
                    variant="default"
                  />
                )}
                value={observedId}
              />
              {errors.observedId && <FieldError>{errors.observedId}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.departmentId}>
              <FieldLabel htmlFor="departmentId">
                Departamento <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(department) => department.name}
                items={departments}
                onChange={(val) => {
                  setDepartmentId(val);
                  clearError("departmentId");
                }}
                placeholder="Seleccionar departamento..."
                value={departmentId}
              />
              {errors.departmentId && <FieldError>{errors.departmentId}</FieldError>}
            </Field>

            <Field className="md:col-span-2" data-invalid={!!errors.comments}>
              <FieldLabel htmlFor="bos-comments">Comentarios</FieldLabel>
              <Textarea
                disabled={isSubmitting}
                id="bos-comments"
                onChange={(e) => setComments(e.target.value)}
                placeholder="Observaciones adicionales sobre la jornada o el puesto..."
                rows={3}
                value={comments}
              />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{template.title}</CardTitle>
              <CardDescription>
                Puntuá cada conducta crítica en la escala de 1 a 5 (podés usar las teclas 1–5).
              </CardDescription>
            </div>

            {answeredResponses.length > 0 && (
              <Badge variant={getBosScoreBadgeVariant(partialAverage)}>
                Promedio parcial: {partialAverage.toFixed(2)} / 5
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <Questionnaire
            key={template.id}
            onItemChange={(itemName) => {
              const index = template.items.findIndex((item) => `item-${item.id}` === itemName);

              if (index >= 0) setCurrentItemIndex(index + 1);
            }}
            onSubmit={handleSubmit}
            shortcuts="numbers"
          >
            <div className="flex flex-col gap-2">
              <QuestionnaireProgress>
                Conducta {currentItemIndex} de {totalItems}
              </QuestionnaireProgress>
              <Progress value={progressValue} />
            </div>

            {template.items.map((item) => (
              <QuestionnaireItem key={item.id} name={`item-${item.id}`} required>
                <QuestionnaireTitle>
                  {item.order}. {item.criticalBehavior}
                </QuestionnaireTitle>
                <QuestionnaireDescription>
                  Seleccioná la frecuencia observada durante la jornada.
                </QuestionnaireDescription>

                <QuestionnaireChoices>
                  {BOS_FREQUENCY_SCALE.map((option) => (
                    <QuestionnaireChoice
                      checked={answersByItemId[item.id] === option.value}
                      disabled={isSubmitting}
                      key={option.value}
                      onChange={() => handleAnswerChange(item.id, option.value)}
                      value={String(option.value)}
                    >
                      <span>
                        {option.value} — {option.label}
                      </span>
                      <QuestionnaireChoiceDescription>
                        {option.description}
                      </QuestionnaireChoiceDescription>
                    </QuestionnaireChoice>
                  ))}
                </QuestionnaireChoices>

                <QuestionnaireError>
                  Seleccioná una frecuencia entre 1 y 5 para continuar.
                </QuestionnaireError>
              </QuestionnaireItem>
            ))}

            <QuestionnaireActions>
              <QuestionnairePrevious disabled={isSubmitting}>Anterior</QuestionnairePrevious>
              <QuestionnaireNext disabled={isSubmitting}>Siguiente</QuestionnaireNext>
              <QuestionnaireSubmit disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <IconLoader className="size-4 animate-spin" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  <span>Registrar evaluación</span>
                )}
              </QuestionnaireSubmit>
            </QuestionnaireActions>
          </Questionnaire>

          <div className="flex justify-end">
            <Button
              disabled={isSubmitting}
              nativeButton={false}
              render={<Link href={`/bos/${template.code}`} />}
              variant="outline"
            >
              Cancelar
            </Button>
          </div>
        </CardContent>
      </Card>

      {Object.keys(errors).length > 0 && (
        <div className="flex items-center gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>Hay errores en el formulario. Por favor revisá los campos marcados.</span>
        </div>
      )}
    </div>
  );
}
