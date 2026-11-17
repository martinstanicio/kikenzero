"use client";

import { IconAlertCircle, IconFile, IconLoader } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { DateTimePicker } from "@/components/datetime-picker";
import { ExternalPerson } from "@/components/external-person";
import { MultiCombobox } from "@/components/multi-combobox";
import { SingleCombobox } from "@/components/single-combobox";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { User } from "@/components/user";
import type { User as UserData } from "@/lib/types";
import { createIncident } from "@/modules/incident/actions/create";
import {
  type IncidentForm as IncidentFormType,
  incidentFormSchema,
} from "@/modules/incident/types";

export type IncidentFormData = {
  classifications: Array<{ id: number; name: string }>;
  degreeOfInjuries: Array<{ id: number; name: string }>;
  departments: Array<{ code: string; id: number; name: string }>;
  employees: Array<{
    email: string;
    id: number;
    image: string | null;
    name: string;
    organizationalUnit: string;
    position: string;
    role: string | null;
    username: number;
  }>;
  employmentTypes: Array<{ id: number; name: string }>;
  externalPeople: Array<{
    email: string | null;
    id: number;
    name: string;
    notes: string | null;
    phone: string | null;
  }>;
  files: Array<{ id: number; mimeType: string | null; name: string }>;
  jobTypes: Array<{ id: number; name: string }>;
  operationProcedures: Array<{ id: number; name: string }>;
  severities: Array<{ code: string; color: string; id: number; name: string }>;
  shopAxes: Array<{ id: number; name: string }>;
  workClassifications: Array<{ id: number; name: string }>;
  workFrequencies: Array<{ id: number; name: string }>;
  yokotenRanks: Array<{ id: number; name: string }>;
};

export type IncidentFormProps = {
  currentUserId: number;
  data: IncidentFormData;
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

export function IncidentForm({ currentUserId, data }: IncidentFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<FormState>({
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
  });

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

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = incidentFormSchema.safeParse(formData);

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

    setIsSubmitting(true);

    try {
      const response = await createIncident(result.data as IncidentFormType, currentUserId);

      if (!response.success) {
        toast.error(response.data.message || "Error al crear el incidente.");
        setIsSubmitting(false);

        return;
      }

      toast.success("Incidente registrado exitosamente.");
      router.push(`/incidentes/${response.data.title}`);
      router.refresh();
    } catch {
      toast.error("Error inesperado al crear el incidente.");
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
                items={data.departments}
                onChange={(val) => setFieldValue("departmentId", val)}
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
                renderOption={(employee) => (
                  <User
                    showAction={false}
                    user={employee as unknown as UserData}
                    variant="default"
                  />
                )}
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
                renderOption={(employee) => (
                  <User
                    showAction={false}
                    user={employee as unknown as UserData}
                    variant="default"
                  />
                )}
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
                renderOption={(employee) => (
                  <User
                    showAction={false}
                    user={employee as unknown as UserData}
                    variant="default"
                  />
                )}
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
                renderOption={(person) => (
                  <ExternalPerson person={person} showActions={false} variant="default" />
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
                renderOption={(person) => (
                  <ExternalPerson person={person} showActions={false} variant="default" />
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
          <CardTitle>Clasificaciones y archivos adjuntos</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Field data-invalid={!!errors.classificationsIds}>
              <FieldLabel htmlFor="classificationsIds">Clasificaciones</FieldLabel>
              <MultiCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.classifications}
                onChange={(vals) => setFieldValue("classificationsIds", vals)}
                placeholder="Seleccionar clasificaciones..."
                values={formData.classificationsIds}
              />
              {errors.classificationsIds && <FieldError>{errors.classificationsIds}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.attachmentsIds}>
              <FieldLabel htmlFor="attachmentsIds">Archivos adjuntos</FieldLabel>
              <MultiCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.name}
                items={data.files}
                onChange={(vals) => setFieldValue("attachmentsIds", vals)}
                placeholder="Seleccionar archivos adjuntos..."
                renderOption={(file) => (
                  <Attachment className="w-full">
                    <AttachmentMedia variant="icon">
                      <IconFile />
                    </AttachmentMedia>
                    <AttachmentContent>
                      <AttachmentTitle>{file.name}</AttachmentTitle>
                      {file.mimeType && (
                        <AttachmentDescription>{file.mimeType}</AttachmentDescription>
                      )}
                    </AttachmentContent>
                  </Attachment>
                )}
                values={formData.attachmentsIds}
              />
              {errors.attachmentsIds && <FieldError>{errors.attachmentsIds}</FieldError>}
            </Field>
          </FieldGroup>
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

      <div className="flex items-center justify-end gap-3">
        <Button
          disabled={isSubmitting}
          nativeButton={false}
          render={<Link href="/incidentes" />}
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
            <span>Guardar incidente</span>
          )}
        </Button>
      </div>
    </form>
  );
}
