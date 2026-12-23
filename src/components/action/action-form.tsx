"use client";

import { IconCalendar } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import {
  BosEvaluationItem,
  type BosEvaluationItemData,
} from "@/components/bos/bos-evaluation-item";
import { EmployeeItem } from "@/components/employee/employee-item";
import { FileUpload } from "@/components/file-upload";
import { IncidentItem, type IncidentItemData } from "@/components/incident/incident-item";
import { MultiCombobox } from "@/components/multi-combobox";
import { QuickObservationItem } from "@/components/quick-observation/quick-observation-item";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/datetime";
import { createAction } from "@/modules/action/actions/create";
import { updateAction } from "@/modules/action/actions/update";
import { formatActionCode } from "@/modules/action/presentation";
import {
  type ActionWithDetails,
  createActionSchema,
  updateActionSchema,
} from "@/modules/action/types";
import type { EmployeeWithDetails } from "@/modules/employee/types";
import {
  appendUniquePendingFiles,
  cleanupUploadedFiles,
  uploadPendingFiles,
} from "@/modules/file/client";
import type { File } from "@/modules/file/types";
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";
import { formatQuickObservationCode } from "@/modules/quick-observation/util";

type ActionDraft = {
  description: string;
  dueDate: Date | undefined;
  responsibleIds: number[];
  incidentIds: number[];
  quickObservationIds: number[];
  bosEvaluationIds: number[];
  attachmentIds: number[];
};

type ActionFormProps = {
  action?: ActionWithDetails;
  bosEvaluations: BosEvaluationItemData[];
  canEditAll?: boolean;
  employees: EmployeeWithDetails[];
  files: File[];
  incidents: IncidentItemData[];
  initialBosEvaluationIds?: number[];
  initialIncidentIds?: number[];
  initialQuickObservationIds?: number[];
  quickObservations: QuickObservationWithDetails[];
};

function uniqueById<T extends { id: number }>(items: T[], selected: T[]) {
  return [...new Map([...items, ...selected].map((item) => [item.id, item])).values()];
}

export function ActionForm({
  action,
  bosEvaluations,
  canEditAll = true,
  employees,
  files,
  incidents,
  initialBosEvaluationIds = [],
  initialIncidentIds = [],
  initialQuickObservationIds = [],
  quickObservations,
}: ActionFormProps) {
  const router = useRouter();
  const mayEditAll = !action || canEditAll;
  const [dueDateOpen, setDueDateOpen] = useState(false);
  const [draft, setDraft] = useState<ActionDraft>(() => ({
    description: action?.description ?? "",
    dueDate: action?.dueDate,
    responsibleIds: action?.responsibles.map((person) => person.id) ?? [],
    incidentIds:
      action?.incidents.map((incident) => incident.id) ??
      initialIncidentIds.filter((id) => incidents.some((incident) => incident.id === id)),
    quickObservationIds:
      action?.quickObservations
        .filter((observation) => observation.status === "aprobado")
        .map((observation) => observation.id) ??
      initialQuickObservationIds.filter((id) =>
        quickObservations.some((observation) => observation.id === id),
      ),
    bosEvaluationIds:
      action?.bosEvaluations.map((evaluation) => evaluation.id) ??
      initialBosEvaluationIds.filter((id) =>
        bosEvaluations.some((evaluation) => evaluation.id === id),
      ),
    attachmentIds: action?.attachments.map((file) => file.id) ?? [],
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<globalThis.File[]>([]);

  const availableFiles = useMemo(
    () => uniqueById(files, action?.attachments ?? []),
    [files, action?.attachments],
  );
  const existingFiles = useMemo(
    () => availableFiles.filter((file) => draft.attachmentIds.includes(file.id)),
    [availableFiles, draft.attachmentIds],
  );
  const availableIncidents = incidents;
  const availableQuickObservations = quickObservations.filter(
    (observation) => observation.status === "aprobado",
  );

  const setField = <K extends keyof ActionDraft>(key: K, value: ActionDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const handleAddFiles = (incomingFiles: globalThis.File[]) => {
    setPendingFiles((prev) => appendUniquePendingFiles(prev, incomingFiles));
  };

  const handleRemoveExistingFile = (fileId: number) => {
    setField(
      "attachmentIds",
      draft.attachmentIds.filter((id) => id !== fileId),
    );
  };

  const handleRemovePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = action && !mayEditAll ? { attachmentIds: draft.attachmentIds } : draft;
    const validated = action
      ? updateActionSchema.safeParse(payload)
      : createActionSchema.safeParse(draft);

    if (!validated.success) {
      toast.error(validated.error.issues[0]?.message ?? "Revisá los datos ingresados.");

      return;
    }

    setIsSubmitting(true);

    let uploadedIds: number[] = [];

    try {
      uploadedIds = await uploadPendingFiles(pendingFiles);

      const mergedAttachmentIds = [...draft.attachmentIds, ...uploadedIds];
      const submitPayload = {
        ...validated.data,
        attachmentIds: mergedAttachmentIds,
      };

      const response = action
        ? await updateAction(action.id, submitPayload)
        : await createAction(submitPayload);

      if (!response.success) {
        await cleanupUploadedFiles(uploadedIds);
        toast.error(response.data.message || "No se pudo guardar la acción.");

        return;
      }

      toast.success(action ? "Acción actualizada." : "Acción creada.");
      router.push(action ? `/acciones/${action.id}` : `/acciones/${response.data.id}`);
      router.refresh();
    } catch (error) {
      await cleanupUploadedFiles(uploadedIds);
      toast.error(
        error instanceof Error
          ? error.message
          : "Ocurrió un error inesperado al guardar la acción.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>{action ? "Modificar acción" : "Información general"}</CardTitle>
          <CardDescription>
            {action
              ? `Código ${formatActionCode(action.id)}`
              : "Definí la contramedida, sus responsables y los eventos que la originan."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {mayEditAll ? (
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="action-description">
                  Descripción <span className="text-destructive">*</span>
                </FieldLabel>
                <Textarea
                  disabled={isSubmitting}
                  id="action-description"
                  onChange={(event) => setField("description", event.target.value)}
                  placeholder="Describí la contramedida o tarea que se debe realizar..."
                  required
                  rows={4}
                  value={draft.description}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="action-due-date">
                  Fecha de vencimiento <span className="text-destructive">*</span>
                </FieldLabel>
                <Popover onOpenChange={setDueDateOpen} open={dueDateOpen}>
                  <PopoverTrigger
                    render={
                      <Button
                        className="w-full justify-start text-left"
                        disabled={isSubmitting}
                        id="action-due-date"
                        type="button"
                        variant="outline"
                      >
                        <IconCalendar />
                        {draft.dueDate ? (
                          <span>{formatDate(draft.dueDate)}</span>
                        ) : (
                          <span className="text-muted-foreground">Seleccionar fecha...</span>
                        )}
                      </Button>
                    }
                  />
                  <PopoverContent align="start" className="w-auto">
                    <Calendar
                      className="p-0"
                      disabled={
                        !action ? { before: new Date(new Date().setHours(0, 0, 0, 0)) } : undefined
                      }
                      mode="single"
                      onSelect={(selectedDate) => {
                        if (!selectedDate) {
                          setField("dueDate", undefined);

                          return;
                        }

                        const year = selectedDate.getFullYear();
                        const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
                        const day = String(selectedDate.getDate()).padStart(2, "0");

                        setField("dueDate", new Date(`${year}-${month}-${day}T12:00:00-03:00`));
                        setDueDateOpen(false);
                      }}
                      selected={draft.dueDate}
                    />
                  </PopoverContent>
                </Popover>
              </Field>
            </FieldGroup>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                {action?.description}
              </p>
              {action && (
                <p className="text-sm text-muted-foreground">
                  Fecha de vencimiento: {formatDate(action.dueDate)}
                </p>
              )}
              <FieldDescription>
                Como responsable, solo podés modificar los archivos adjuntos de esta acción.
              </FieldDescription>
            </div>
          )}
        </CardContent>
      </Card>

      {mayEditAll && (
        <Card>
          <CardHeader>
            <CardTitle>Responsables y eventos de origen</CardTitle>
            <CardDescription>
              Se requiere al menos un responsable activo y un evento elegible.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="action-responsibles">
                  Responsables <span className="text-destructive">*</span>
                </FieldLabel>
                <MultiCombobox
                  disabled={isSubmitting}
                  getLabel={(employee) => `${employee.name} (#${employee.username})`}
                  items={employees}
                  onChange={(values) => setField("responsibleIds", values)}
                  placeholder="Seleccionar responsables..."
                  renderOption={(employee) => (
                    <EmployeeItem employee={employee} size="xs" variant="default" />
                  )}
                  renderValue={(employee) => (
                    <EmployeeItem employee={employee} size="xs" variant="default" />
                  )}
                  values={draft.responsibleIds}
                />
              </Field>
              <FieldSet>
                <FieldLegend>
                  Eventos de origen <span className="text-destructive">*</span>
                </FieldLegend>
                <FieldDescription>
                  Vinculá al menos un incidente u observación elegible.
                </FieldDescription>
                <FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="action-incidents">Incidentes activos</FieldLabel>
                    <MultiCombobox
                      disabled={isSubmitting}
                      getLabel={(incident) => incident.code}
                      getSearchText={(incident) => incident.description}
                      items={availableIncidents}
                      onChange={(values) => setField("incidentIds", values)}
                      placeholder="Vincular incidentes..."
                      renderOption={(incident) => (
                        <IncidentItem incident={incident} size="xs" variant="default" />
                      )}
                      renderValue={(incident) => (
                        <IncidentItem incident={incident} size="xs" variant="default" />
                      )}
                      values={draft.incidentIds}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="action-observations">
                      Observaciones rápidas aprobadas
                    </FieldLabel>
                    <MultiCombobox
                      disabled={isSubmitting}
                      getLabel={(observation) => formatQuickObservationCode(observation.id)}
                      getSearchText={(observation) => observation.description}
                      items={availableQuickObservations}
                      onChange={(values) => setField("quickObservationIds", values)}
                      placeholder="Vincular observaciones..."
                      renderOption={(observation) => (
                        <QuickObservationItem
                          observation={observation}
                          showTooltips={false}
                          size="xs"
                          variant="default"
                        />
                      )}
                      renderValue={(observation) => (
                        <QuickObservationItem
                          observation={observation}
                          showTooltips={false}
                          size="xs"
                          variant="default"
                        />
                      )}
                      values={draft.quickObservationIds}
                    />
                  </Field>
                  <Field className="md:col-span-2">
                    <FieldLabel htmlFor="action-bos-evaluations">Evaluaciones BOS</FieldLabel>
                    <MultiCombobox
                      disabled={isSubmitting}
                      getLabel={(evaluation) =>
                        `${evaluation.bosTemplateTitle ?? evaluation.bosTemplateVersion?.title ?? ""} — ${evaluation.observed.name}`
                      }
                      getSearchText={(evaluation) =>
                        `${evaluation.bosTemplateTitle ?? evaluation.bosTemplateVersion?.title ?? ""} ${evaluation.observed.name}`
                      }
                      items={bosEvaluations}
                      onChange={(values) => setField("bosEvaluationIds", values)}
                      placeholder="Vincular evaluaciones BOS..."
                      renderOption={(evaluation) => (
                        <BosEvaluationItem
                          evaluation={evaluation}
                          showTooltips={false}
                          size="xs"
                          variant="default"
                        />
                      )}
                      renderValue={(evaluation) => (
                        <BosEvaluationItem
                          evaluation={evaluation}
                          showTooltips={false}
                          size="xs"
                          variant="default"
                        />
                      )}
                      values={draft.bosEvaluationIds}
                    />
                  </Field>
                </FieldGroup>
              </FieldSet>
            </FieldGroup>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Archivos adjuntos</CardTitle>
          <CardDescription>
            Subí documentación de respaldo para asociar a la acción.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FileUpload
            disabled={isSubmitting}
            existingFiles={existingFiles}
            onAddFiles={handleAddFiles}
            onRemoveExistingFile={handleRemoveExistingFile}
            onRemovePendingFile={handleRemovePendingFile}
            pendingFiles={pendingFiles}
          />
        </CardContent>
      </Card>

      <ButtonGroup className="ml-auto">
        <Button
          disabled={isSubmitting}
          nativeButton={false}
          render={<Link href={action ? `/acciones/${action.id}` : "/acciones"} />}
          variant="outline"
        >
          Cancelar
        </Button>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Guardando..." : action ? "Guardar cambios" : "Crear acción"}
        </Button>
      </ButtonGroup>
    </form>
  );
}
