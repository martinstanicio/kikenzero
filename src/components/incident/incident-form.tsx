"use client";

import { IconAlertCircle, IconLoader, IconPencil } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { DateTimePicker } from "@/components/datetime-picker";
import { EmployeeItem } from "@/components/employee/employee-item";
import { ExternalPersonItem } from "@/components/external-person/external-person-item";
import { IncidentFileUpload } from "@/components/incident/incident-file-upload";
import { MultiCombobox } from "@/components/multi-combobox";
import { Badge } from "@/components/reui/badge";
import { IconStack } from "@/components/reui/icon-stack";
import { SingleCombobox } from "@/components/single-combobox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Classification } from "@/modules/classification/types";
import type { Department } from "@/modules/department/types";
import { createIncident } from "@/modules/incident/actions/create";
import { updateIncident } from "@/modules/incident/actions/update";
import {
  type IncidentFormData,
  type IncidentForm as IncidentFormType,
  type IncidentWithDetails,
  incidentFormSchema,
} from "@/modules/incident/types";

export type IncidentFormProps = {
  data: IncidentFormData;
  incident?: IncidentWithDetails;
};

type FormState = {
  area: string;
  attachmentsIds: number[];
  classificationsIds: number[];
  degreeOfInjuryId: number | undefined;
  departmentId: number | undefined;
  description: string;
  employmentTypeId: number | undefined;
  incidentDateTime: Date;
  involvedEmployeesIds: number[];
  involvedExternalPeopleIds: number[];
  isGrabable: boolean;
  isOffsite: boolean;
  isPrivacyCase: boolean;
  jobTypeId: number | undefined;
  location: string;
  machineEquipment: string;
  managerId: number | undefined;
  operationProcedureId: number | undefined;
  severityId: number | undefined;
  shopAxisId: number | undefined;
  type: "T" | "E";
  witnessEmployeesIds: number[];
  witnessExternalPeopleIds: number[];
  workClassificationId: number | undefined;
  workFrequencyId: number | undefined;
  workstationName: string;
  yokotenRankId: number | undefined;
};

const INCIDENT_TYPES: Record<string, string> = {
  T: "Trauma",
  E: "Ergo",
};

function mergeWithSelected<T extends { id: number }>(
  items: T[],
  selected: (T | null | undefined)[],
): T[] {
  const existingIds = new Set(items.map((item) => item.id));
  const extras = selected.filter((item): item is T => item != null && !existingIds.has(item.id));

  return extras.length > 0 ? [...items, ...extras] : items;
}

async function uploadPendingFiles(files: globalThis.File[]): Promise<number[]> {
  if (files.length === 0) {
    return [];
  }

  const formDataPayload = new FormData();
  for (const file of files) {
    formDataPayload.append("files", file);
  }

  const res = await fetch("/api/archivos", {
    method: "POST",
    body: formDataPayload,
  });

  const json = (await res.json().catch(() => null)) as {
    success?: boolean;
    error?: string;
    data?: Array<{ id: number }>;
  } | null;

  if (!res.ok || !json?.success || !Array.isArray(json.data)) {
    throw new Error(json?.error || "Error al subir los archivos adjuntos.");
  }

  return json.data.map((file) => file.id);
}

async function cleanupUploadedFiles(fileIds: number[]): Promise<void> {
  if (fileIds.length === 0) {
    return;
  }

  await Promise.allSettled(fileIds.map((id) => fetch(`/api/archivos/${id}`, { method: "DELETE" })));
}

export function IncidentForm({ data: rawData, incident }: IncidentFormProps) {
  const router = useRouter();
  const isEditing = Boolean(incident);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [pendingData, setPendingData] = useState<IncidentFormType | null>(null);
  const [pendingFiles, setPendingFiles] = useState<globalThis.File[]>([]);
  const [createdClassifications, setCreatedClassifications] = useState<Classification[]>([]);
  const [createdDepartments, setCreatedDepartments] = useState<Department[]>([]);
  const nextTempIdRef = useRef(-1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const data = useMemo<IncidentFormData>(() => {
    if (!incident) return rawData;

    return {
      canCreateClassification: rawData.canCreateClassification,
      canCreateDepartment: rawData.canCreateDepartment,
      classifications: mergeWithSelected(rawData.classifications, incident.classifications),
      degreeOfInjuries: mergeWithSelected(rawData.degreeOfInjuries, [incident.degreeOfInjury]),
      departments: mergeWithSelected(rawData.departments, [incident.department]),
      employees: mergeWithSelected(rawData.employees, [
        incident.manager,
        ...incident.involvedEmployees,
        ...incident.witnessEmployees,
      ]),
      employmentTypes: mergeWithSelected(rawData.employmentTypes, [incident.employmentType]),
      externalPeople: mergeWithSelected(rawData.externalPeople, [
        ...incident.involvedExternalPeople,
        ...incident.witnessExternalPeople,
      ]),
      files: mergeWithSelected(rawData.files, incident.attachments),
      jobTypes: mergeWithSelected(rawData.jobTypes, [incident.jobType]),
      operationProcedures: mergeWithSelected(rawData.operationProcedures, [
        incident.operationProcedure,
      ]),
      severities: mergeWithSelected(rawData.severities, [incident.severity]),
      shopAxes: mergeWithSelected(rawData.shopAxes, [incident.shopAxis]),
      workClassifications: mergeWithSelected(rawData.workClassifications, [
        incident.workClassification,
      ]),
      workFrequencies: mergeWithSelected(rawData.workFrequencies, [incident.workFrequency]),
      yokotenRanks: mergeWithSelected(rawData.yokotenRanks, [incident.yokotenRank]),
    };
  }, [incident, rawData]);

  const [formData, setFormData] = useState<FormState>(() =>
    incident
      ? {
          type: incident.type as "T" | "E",
          description: incident.description,
          incidentDateTime: new Date(incident.incidentDateTime),
          location: incident.location,
          area: incident.area ?? "",
          departmentId: incident.departmentId,
          managerId: incident.managerId,
          machineEquipment: incident.machineEquipment,
          workstationName: incident.workstationName,
          severityId: incident.severityId,
          shopAxisId: incident.shopAxisId,
          operationProcedureId: incident.operationProcedureId,
          workClassificationId: incident.workClassificationId,
          degreeOfInjuryId: incident.degreeOfInjuryId,
          yokotenRankId: incident.yokotenRankId,
          employmentTypeId: incident.employmentTypeId,
          workFrequencyId: incident.workFrequencyId,
          jobTypeId: incident.jobTypeId,
          isGrabable: incident.isGrabable,
          isPrivacyCase: incident.isPrivacyCase,
          isOffsite: incident.isOffsite,
          involvedEmployeesIds: incident.involvedEmployees.map((emp) => emp.id),
          witnessEmployeesIds: incident.witnessEmployees.map((emp) => emp.id),
          involvedExternalPeopleIds: incident.involvedExternalPeople.map((ext) => ext.id),
          witnessExternalPeopleIds: incident.witnessExternalPeople.map((ext) => ext.id),
          classificationsIds: incident.classifications.map((cls) => cls.id),
          attachmentsIds: incident.attachments.map((file) => file.id),
        }
      : {
          type: "T",
          description: "",
          incidentDateTime: new Date(),
          location: "",
          area: "",
          departmentId: undefined,
          managerId: undefined,
          machineEquipment: "",
          workstationName: "",
          severityId: undefined,
          shopAxisId: undefined,
          operationProcedureId: undefined,
          workClassificationId: undefined,
          degreeOfInjuryId: undefined,
          yokotenRankId: undefined,
          employmentTypeId: undefined,
          workFrequencyId: undefined,
          jobTypeId: undefined,
          isGrabable: false,
          isPrivacyCase: false,
          isOffsite: false,
          involvedEmployeesIds: [],
          witnessEmployeesIds: [],
          involvedExternalPeopleIds: [],
          witnessExternalPeopleIds: [],
          classificationsIds: [],
          attachmentsIds: [],
        },
  );

  const setFieldValue = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];

        return next;
      });
    }
  };

  const existingFiles = useMemo(
    () => data.files.filter((file) => formData.attachmentsIds.includes(file.id)),
    [data.files, formData.attachmentsIds],
  );

  const handleAddFiles = (files: globalThis.File[]) => {
    setPendingFiles((prev) => {
      const existingKeys = new Set(prev.map((file) => `${file.name}:${file.size}`));
      const newFiles = files.filter((file) => !existingKeys.has(`${file.name}:${file.size}`));

      return newFiles.length > 0 ? [...prev, ...newFiles] : prev;
    });
  };

  const handleRemoveExistingFile = (fileId: number) => {
    setFieldValue(
      "attachmentsIds",
      formData.attachmentsIds.filter((id) => id !== fileId),
    );
  };

  const handleRemovePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const classifications = useMemo(
    () => [...data.classifications, ...createdClassifications],
    [data.classifications, createdClassifications],
  );
  const departments = useMemo(
    () => [...data.departments, ...createdDepartments],
    [data.departments, createdDepartments],
  );

  const createTempNamedItem = <T extends { id: number; name: string }>(
    query: string,
    existingItems: T[],
    setCreated: React.Dispatch<React.SetStateAction<T[]>>,
  ): T | undefined => {
    const trimmed = query.trim();

    if (!trimmed) return undefined;

    const existing = existingItems.find(
      (item) => item.name.trim().toLocaleLowerCase() === trimmed.toLocaleLowerCase(),
    );

    if (existing) return existing;

    const created = {
      id: nextTempIdRef.current--,
      name: trimmed,
    } as T;

    setCreated((prev) => [...prev, created]);

    return created;
  };

  const handleCreateClassification = (query: string): Classification | undefined =>
    createTempNamedItem(query, classifications, setCreatedClassifications);

  const handleCreateDepartment = (query: string): Department | undefined =>
    createTempNamedItem(query, departments, setCreatedDepartments);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const tempClassificationsById = new Map(
      createdClassifications.map((item) => [item.id, item.name]),
    );
    const existingClassificationIds = formData.classificationsIds.filter((id) => id > 0);
    const newClassifications = formData.classificationsIds
      .filter((id) => id < 0)
      .map((id) => tempClassificationsById.get(id))
      .filter((name): name is string => Boolean(name));

    const selectedDepartmentId = formData.departmentId;
    const newDepartment =
      selectedDepartmentId !== undefined && selectedDepartmentId < 0
        ? createdDepartments.find((item) => item.id === selectedDepartmentId)?.name
        : undefined;

    const result = incidentFormSchema.safeParse({
      ...formData,
      departmentId:
        selectedDepartmentId !== undefined && selectedDepartmentId > 0
          ? selectedDepartmentId
          : undefined,
      newDepartment,
      classificationsIds: existingClassificationIds,
      newClassifications,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const path = issue.path[0];
        if (path && typeof path === "string" && !fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      }
      setErrors(fieldErrors);
      toast.error("Por favor complete los campos obligatorios correctamente.");

      return;
    }

    if (isEditing) {
      setPendingData(result.data as IncidentFormType);
      setConfirmDialogOpen(true);

      return;
    }

    setIsSubmitting(true);
    let uploadedIds: number[] = [];

    try {
      uploadedIds = await uploadPendingFiles(pendingFiles);
      const parsedData = result.data as IncidentFormType;
      const response = await createIncident({
        ...parsedData,
        attachmentsIds: [...parsedData.attachmentsIds, ...uploadedIds],
      });

      if (!response.success) {
        await cleanupUploadedFiles(uploadedIds);
        toast.error(response.data.message || "Error al crear el incidente.");
        setIsSubmitting(false);

        return;
      }

      toast.success("Incidente registrado exitosamente.");
      router.push(`/incidentes/${response.data.code}`);
      router.refresh();
    } catch (error) {
      await cleanupUploadedFiles(uploadedIds);
      toast.error(
        error instanceof Error ? error.message : "Error inesperado al crear el incidente.",
      );
      setIsSubmitting(false);
    }
  };

  const handleConfirmUpdate = async () => {
    if (!incident || !pendingData) return;

    setIsSubmitting(true);
    let uploadedIds: number[] = [];

    try {
      uploadedIds = await uploadPendingFiles(pendingFiles);
      const response = await updateIncident(incident.id, {
        ...pendingData,
        attachmentsIds: [...pendingData.attachmentsIds, ...uploadedIds],
      });

      if (!response.success) {
        await cleanupUploadedFiles(uploadedIds);
        toast.error(response.data.message || "Error al actualizar el incidente.");
        setIsSubmitting(false);

        return;
      }

      toast.success("Incidente actualizado exitosamente.");
      setConfirmDialogOpen(false);
      router.push(`/incidentes/${response.data.code}`);
      router.refresh();
    } catch (error) {
      await cleanupUploadedFiles(uploadedIds);
      toast.error(
        error instanceof Error ? error.message : "Error inesperado al actualizar el incidente.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Información general</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Field data-invalid={!!errors.type}>
              <FieldLabel htmlFor="type">
                Tipo de incidente <span className="text-destructive">*</span>
              </FieldLabel>
              <Select
                disabled={isSubmitting}
                onValueChange={(val) => setFieldValue("type", val as "T" | "E")}
                value={formData.type}
              >
                <SelectTrigger className="w-full" id="type">
                  <SelectValue placeholder="Seleccionar tipo...">
                    {(val) => (val && INCIDENT_TYPES[val] ? INCIDENT_TYPES[val] : val)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="T">Trauma</SelectItem>
                  <SelectItem value="E">Ergo</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && <FieldError>{errors.type}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.severityId}>
              <FieldLabel htmlFor="severityId">
                Nivel de severidad <span className="text-destructive">*</span>
              </FieldLabel>
              <Select
                disabled={isSubmitting}
                onValueChange={(val) => setFieldValue("severityId", val ? Number(val) : undefined)}
                value={formData.severityId ? String(formData.severityId) : null}
              >
                <SelectTrigger className="w-full" id="severityId">
                  <SelectValue placeholder="Seleccionar nivel de severidad...">
                    {(val) => {
                      const severity = val
                        ? data.severities.find((s) => String(s.id) === String(val))
                        : undefined;

                      if (!severity) {
                        return "Seleccionar nivel de severidad...";
                      }

                      return (
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              severity.color as React.ComponentProps<typeof Badge>["variant"]
                            }
                          >
                            {severity.code}
                          </Badge>
                          <span>{severity.name}</span>
                        </div>
                      );
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {data.severities.map((severity) => (
                    <SelectItem key={severity.id} value={String(severity.id)}>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={severity.color as React.ComponentProps<typeof Badge>["variant"]}
                        >
                          {severity.code}
                        </Badge>
                        <span>{severity.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.severityId && <FieldError>{errors.severityId}</FieldError>}
            </Field>

            <Field className="md:col-span-2" data-invalid={!!errors.incidentDateTime}>
              <FieldLabel htmlFor="incidentDateTime">
                Fecha y hora del incidente <span className="text-destructive">*</span>
              </FieldLabel>
              <DateTimePicker
                disabled={isSubmitting}
                onChange={(date) => date && setFieldValue("incidentDateTime", date)}
                value={formData.incidentDateTime}
              />
              {errors.incidentDateTime && <FieldError>{errors.incidentDateTime}</FieldError>}
            </Field>

            <Field className="md:col-span-2" data-invalid={!!errors.description}>
              <FieldLabel htmlFor="description">
                Descripción <span className="text-destructive">*</span>
              </FieldLabel>
              <Textarea
                disabled={isSubmitting}
                id="description"
                onChange={(e) => setFieldValue("description", e.target.value)}
                placeholder="Describa lo ocurrido detalladamente..."
                rows={4}
                value={formData.description}
              />
              {errors.description && <FieldError>{errors.description}</FieldError>}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ubicación y puesto de trabajo</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Field data-invalid={!!errors.departmentId}>
              <FieldLabel htmlFor="departmentId">
                Departamento <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={departments}
                onChange={(val) => setFieldValue("departmentId", val)}
                onCreate={data.canCreateDepartment ? handleCreateDepartment : undefined}
                placeholder="Seleccionar departamento..."
                value={formData.departmentId}
              />
              {errors.departmentId && <FieldError>{errors.departmentId}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.area}>
              <FieldLabel htmlFor="area">Área (opcional)</FieldLabel>
              <Input
                disabled={isSubmitting}
                id="area"
                onChange={(e) => setFieldValue("area", e.target.value)}
                placeholder="Ej. Montaje"
                value={formData.area}
              />
              {errors.area && <FieldError>{errors.area}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.location}>
              <FieldLabel htmlFor="location">
                Ubicación <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                disabled={isSubmitting}
                id="location"
                onChange={(e) => setFieldValue("location", e.target.value)}
                placeholder="Ej. Nave 2, Pasillo Central"
                value={formData.location}
              />
              {errors.location && <FieldError>{errors.location}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.workstationName}>
              <FieldLabel htmlFor="workstationName">
                Estación de trabajo <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                disabled={isSubmitting}
                id="workstationName"
                onChange={(e) => setFieldValue("workstationName", e.target.value)}
                placeholder="Ej. Línea 3 - Estación 4"
                value={formData.workstationName}
              />
              {errors.workstationName && <FieldError>{errors.workstationName}</FieldError>}
            </Field>

            <Field className="md:col-span-2" data-invalid={!!errors.machineEquipment}>
              <FieldLabel htmlFor="machineEquipment">
                Máquina / Equipo <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                disabled={isSubmitting}
                id="machineEquipment"
                onChange={(e) => setFieldValue("machineEquipment", e.target.value)}
                placeholder="Ej. Prensa Hidráulica #12"
                value={formData.machineEquipment}
              />
              {errors.machineEquipment && <FieldError>{errors.machineEquipment}</FieldError>}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detalles operativos y clasificación técnica</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Field className="md:col-span-2" data-invalid={!!errors.classificationsIds}>
              <FieldLabel htmlFor="classificationsIds">Clasificaciones</FieldLabel>
              <MultiCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={classifications}
                onChange={(vals) => setFieldValue("classificationsIds", vals)}
                onCreate={data.canCreateClassification ? handleCreateClassification : undefined}
                placeholder="Seleccionar clasificaciones..."
                values={formData.classificationsIds}
              />
              {errors.classificationsIds && <FieldError>{errors.classificationsIds}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.shopAxisId}>
              <FieldLabel htmlFor="shopAxisId">
                Shop Axis <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.shopAxes}
                onChange={(val) => setFieldValue("shopAxisId", val)}
                placeholder="Seleccionar Shop Axis..."
                value={formData.shopAxisId}
              />
              {errors.shopAxisId && <FieldError>{errors.shopAxisId}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.operationProcedureId}>
              <FieldLabel htmlFor="operationProcedureId">
                Procedimiento de operación <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.operationProcedures}
                onChange={(val) => setFieldValue("operationProcedureId", val)}
                placeholder="Seleccionar procedimiento..."
                value={formData.operationProcedureId}
              />
              {errors.operationProcedureId && (
                <FieldError>{errors.operationProcedureId}</FieldError>
              )}
            </Field>

            <Field data-invalid={!!errors.workClassificationId}>
              <FieldLabel htmlFor="workClassificationId">
                Clasificación de trabajo <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.workClassifications}
                onChange={(val) => setFieldValue("workClassificationId", val)}
                placeholder="Seleccionar clasificación de trabajo..."
                value={formData.workClassificationId}
              />
              {errors.workClassificationId && (
                <FieldError>{errors.workClassificationId}</FieldError>
              )}
            </Field>

            <Field data-invalid={!!errors.degreeOfInjuryId}>
              <FieldLabel htmlFor="degreeOfInjuryId">
                Grado de lesión <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.degreeOfInjuries}
                onChange={(val) => setFieldValue("degreeOfInjuryId", val)}
                placeholder="Seleccionar grado de lesión..."
                value={formData.degreeOfInjuryId}
              />
              {errors.degreeOfInjuryId && <FieldError>{errors.degreeOfInjuryId}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.yokotenRankId}>
              <FieldLabel htmlFor="yokotenRankId">
                Rango Yokoten <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.yokotenRanks}
                onChange={(val) => setFieldValue("yokotenRankId", val)}
                placeholder="Seleccionar rango Yokoten..."
                value={formData.yokotenRankId}
              />
              {errors.yokotenRankId && <FieldError>{errors.yokotenRankId}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.employmentTypeId}>
              <FieldLabel htmlFor="employmentTypeId">
                Tipo de empleo <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.employmentTypes}
                onChange={(val) => setFieldValue("employmentTypeId", val)}
                placeholder="Seleccionar tipo de empleo..."
                value={formData.employmentTypeId}
              />
              {errors.employmentTypeId && <FieldError>{errors.employmentTypeId}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.workFrequencyId}>
              <FieldLabel htmlFor="workFrequencyId">
                Frecuencia de trabajo <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.workFrequencies}
                onChange={(val) => setFieldValue("workFrequencyId", val)}
                placeholder="Seleccionar frecuencia..."
                value={formData.workFrequencyId}
              />
              {errors.workFrequencyId && <FieldError>{errors.workFrequencyId}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.jobTypeId}>
              <FieldLabel htmlFor="jobTypeId">
                Tipo de trabajo <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.jobTypes}
                onChange={(val) => setFieldValue("jobTypeId", val)}
                placeholder="Seleccionar tipo de trabajo..."
                value={formData.jobTypeId}
              />
              {errors.jobTypeId && <FieldError>{errors.jobTypeId}</FieldError>}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Personas involucradas y testigos</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-6">
            <Field data-invalid={!!errors.managerId}>
              <FieldLabel htmlFor="managerId">
                Gerente responsable <span className="text-destructive">*</span>
              </FieldLabel>
              <SingleCombobox
                disabled={isSubmitting}
                getLabel={(item) => `${item.name} (#${item.username})`}
                items={data.employees}
                onChange={(val) => setFieldValue("managerId", val)}
                placeholder="Buscar gerente responsable por nombre o legajo..."
                renderOption={(employee) => <EmployeeItem employee={employee} variant="default" />}
                renderValue={(employee) => <EmployeeItem employee={employee} variant="default" />}
                value={formData.managerId}
              />
              {errors.managerId && <FieldError>{errors.managerId}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.involvedEmployeesIds}>
              <FieldLabel htmlFor="involvedEmployeesIds">Empleados involucrados</FieldLabel>
              <MultiCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.employees}
                onChange={(vals) => setFieldValue("involvedEmployeesIds", vals)}
                placeholder="Buscar empleados por nombre o legajo..."
                renderOption={(employee) => <EmployeeItem employee={employee} variant="default" />}
                renderValue={(employee) => <EmployeeItem employee={employee} variant="default" />}
                values={formData.involvedEmployeesIds}
              />
              {errors.involvedEmployeesIds && (
                <FieldError>{errors.involvedEmployeesIds}</FieldError>
              )}
            </Field>

            <Field data-invalid={!!errors.witnessEmployeesIds}>
              <FieldLabel htmlFor="witnessEmployeesIds">Empleados testigos</FieldLabel>
              <MultiCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.employees}
                onChange={(vals) => setFieldValue("witnessEmployeesIds", vals)}
                placeholder="Buscar empleados testigos..."
                renderOption={(employee) => <EmployeeItem employee={employee} variant="default" />}
                renderValue={(employee) => <EmployeeItem employee={employee} variant="default" />}
                values={formData.witnessEmployeesIds}
              />
              {errors.witnessEmployeesIds && <FieldError>{errors.witnessEmployeesIds}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.involvedExternalPeopleIds}>
              <FieldLabel htmlFor="involvedExternalPeopleIds">
                Personas externas involucradas
              </FieldLabel>
              <MultiCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.externalPeople}
                onChange={(vals) => setFieldValue("involvedExternalPeopleIds", vals)}
                placeholder="Buscar personas externas involucradas..."
                renderOption={(externalPerson) => (
                  <ExternalPersonItem
                    externalPerson={externalPerson}
                    showActions={false}
                    variant="default"
                  />
                )}
                renderValue={(externalPerson) => (
                  <ExternalPersonItem
                    externalPerson={externalPerson}
                    showActions={false}
                    variant="default"
                  />
                )}
                values={formData.involvedExternalPeopleIds}
              />
              {errors.involvedExternalPeopleIds && (
                <FieldError>{errors.involvedExternalPeopleIds}</FieldError>
              )}
            </Field>

            <Field data-invalid={!!errors.witnessExternalPeopleIds}>
              <FieldLabel htmlFor="witnessExternalPeopleIds">Personas externas testigos</FieldLabel>
              <MultiCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.externalPeople}
                onChange={(vals) => setFieldValue("witnessExternalPeopleIds", vals)}
                placeholder="Buscar personas externas testigos..."
                renderOption={(externalPerson) => (
                  <ExternalPersonItem
                    externalPerson={externalPerson}
                    showActions={false}
                    variant="default"
                  />
                )}
                renderValue={(externalPerson) => (
                  <ExternalPersonItem
                    externalPerson={externalPerson}
                    showActions={false}
                    variant="default"
                  />
                )}
                values={formData.witnessExternalPeopleIds}
              />
              {errors.witnessExternalPeopleIds && (
                <FieldError>{errors.witnessExternalPeopleIds}</FieldError>
              )}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Archivos adjuntos</CardTitle>
        </CardHeader>
        <CardContent>
          <Field data-invalid={!!errors.attachmentsIds}>
            <IncidentFileUpload
              disabled={isSubmitting}
              existingFiles={existingFiles}
              onAddFiles={handleAddFiles}
              onRemoveExistingFile={handleRemoveExistingFile}
              onRemovePendingFile={handleRemovePendingFile}
              pendingFiles={pendingFiles}
            />
            {errors.attachmentsIds && <FieldError>{errors.attachmentsIds}</FieldError>}
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Condiciones especiales</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-6">
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="isGrabable">Incidente grabable</FieldLabel>
                <FieldDescription>
                  Indica si el incidente califica para ser registrado como caso oficial grabable
                </FieldDescription>
              </FieldContent>
              <Switch
                checked={formData.isGrabable}
                disabled={isSubmitting}
                id="isGrabable"
                onCheckedChange={(checked) => setFieldValue("isGrabable", checked)}
              />
            </Field>

            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="isPrivacyCase">Caso de privacidad</FieldLabel>
                <FieldDescription>
                  Protege los datos personales sensibles vinculados al incidente
                </FieldDescription>
              </FieldContent>
              <Switch
                checked={formData.isPrivacyCase}
                disabled={isSubmitting}
                id="isPrivacyCase"
                onCheckedChange={(checked) => setFieldValue("isPrivacyCase", checked)}
              />
            </Field>

            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="isOffsite">Fuera de instalaciones (Offsite)</FieldLabel>
                <FieldDescription>
                  Indica si el incidente ocurrió fuera del predio de la planta
                </FieldDescription>
              </FieldContent>
              <Switch
                checked={formData.isOffsite}
                disabled={isSubmitting}
                id="isOffsite"
                onCheckedChange={(checked) => setFieldValue("isOffsite", checked)}
              />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      {Object.keys(errors).length > 0 && (
        <div className="flex items-center gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>Hay errores en el formulario. Por favor revise los campos marcados.</span>
        </div>
      )}

      <ButtonGroup className="ml-auto">
        <Button
          disabled={isSubmitting}
          nativeButton={false}
          render={<Link href={incident ? `/incidentes/${incident.code}` : "/incidentes"} />}
          variant="outline"
        >
          Cancelar
        </Button>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? (
            <>
              <IconLoader className="size-4 animate-spin" />
              <span>Guardando...</span>
            </>
          ) : (
            <span>{isEditing ? "Guardar cambios" : "Guardar incidente"}</span>
          )}
        </Button>
      </ButtonGroup>

      {isEditing && (
        <AlertDialog
          onOpenChange={(open) => {
            if (!isSubmitting) setConfirmDialogOpen(open);
          }}
          open={confirmDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <IconStack variant="default">
                <IconPencil />
              </IconStack>
              <AlertDialogTitle>
                ¿Está seguro de que desea modificar este incidente?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Se registrará una nueva versión del incidente con los cambios realizados y quedará
                constancia en el historial de modificaciones.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isSubmitting}>Cancelar</AlertDialogCancel>
              <AlertDialogAction disabled={isSubmitting} onClick={handleConfirmUpdate}>
                {isSubmitting ? (
                  <>
                    <IconLoader className="animate-spin" data-icon="inline-start" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  <span>Confirmar modificaciones</span>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </form>
  );
}
