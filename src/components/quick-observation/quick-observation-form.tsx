"use client";

import { IconAlertCircle, IconLoader } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { MultiCombobox } from "@/components/multi-combobox";
import { SingleCombobox } from "@/components/single-combobox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createQuickObservation } from "@/modules/quick-observation/actions/create";
import {
  type QuickObservationForm as QuickObservationFormType,
  quickObservationFormSchema,
} from "@/modules/quick-observation/types";

export type QuickObservationFormData = {
  departments: Array<{ code: string; id: number; name: string }>;
  potentialHarms: Array<{ description: string; id: number }>;
};

export type QuickObservationFormProps = {
  data: QuickObservationFormData;
};

type FormState = {
  departmentId: number | undefined;
  description: string;
  potentialHarmsIds: number[];
  specificArea: string;
};

export function QuickObservationForm({ data }: QuickObservationFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<FormState>({
    departmentId: undefined,
    specificArea: "",
    potentialHarmsIds: [],
    description: "",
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

    const result = quickObservationFormSchema.safeParse(formData);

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
      const response = await createQuickObservation(result.data as QuickObservationFormType);

      if (!response.success) {
        toast.error(response.data.message || "Error al crear la observación rápida.");
        setIsSubmitting(false);

        return;
      }

      toast.success("Observación rápida registrada exitosamente.");
      router.push("/observaciones-rapidas");
      router.refresh();
    } catch {
      toast.error("Error inesperado al crear la observación rápida.");
      setIsSubmitting(false);
    }
  };

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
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

            <Field data-invalid={!!errors.specificArea}>
              <FieldLabel htmlFor="specificArea">
                Área específica <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                disabled={isSubmitting}
                id="specificArea"
                onChange={(e) => setFieldValue("specificArea", e.target.value)}
                placeholder="Ej. Línea de Bastidores - Pasillo 3"
                value={formData.specificArea}
              />
              {errors.specificArea && <FieldError>{errors.specificArea}</FieldError>}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detalle del hallazgo</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-6">
            <Field data-invalid={!!errors.potentialHarmsIds}>
              <FieldLabel htmlFor="potentialHarmsIds">
                Posibles daños <span className="text-destructive">*</span>
              </FieldLabel>
              <MultiCombobox
                disabled={isSubmitting}
                getLabel={(item) => item.description}
                items={data.potentialHarms}
                onChange={(vals) => setFieldValue("potentialHarmsIds", vals)}
                placeholder="Seleccionar posibles daños..."
                values={formData.potentialHarmsIds}
              />
              {errors.potentialHarmsIds && <FieldError>{errors.potentialHarmsIds}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="description">
                Descripción del hallazgo <span className="text-destructive">*</span>
              </FieldLabel>
              <Textarea
                disabled={isSubmitting}
                id="description"
                onChange={(e) => setFieldValue("description", e.target.value)}
                placeholder="Describa detalladamente la condición insegura o casi-incidente detectado..."
                rows={4}
                value={formData.description}
              />
              {errors.description && <FieldError>{errors.description}</FieldError>}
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
          render={<Link href="/observaciones-rapidas" />}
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
            <span>Guardar observación</span>
          )}
        </Button>
      </div>
    </form>
  );
}
