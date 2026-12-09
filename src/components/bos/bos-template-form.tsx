"use client";

import {
  IconAlertCircle,
  IconGripVertical,
  IconLoader,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Sortable, SortableItem, SortableItemHandle } from "@/components/reui/sortable";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
import { createBosTemplate } from "@/modules/bos-template/actions/create";
import { updateBosTemplate } from "@/modules/bos-template/actions/update";
import { type BosTemplateWithDetails, bosTemplateFormSchema } from "@/modules/bos-template/types";
import { formatBosTemplateCode } from "@/modules/bos-template/util";

type BosTemplateFormProps = {
  template?: BosTemplateWithDetails;
};

type FormItemDraft = {
  key: string;
  value: string;
};

export function BosTemplateForm({ template }: BosTemplateFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [title, setTitle] = useState(template?.title ?? "");
  const [description, setDescription] = useState(template?.description ?? "");
  const [items, setItems] = useState<FormItemDraft[]>(() =>
    template && template.items.length > 0
      ? template.items.map((item, idx) => ({
          key: `item-${item.id}-${idx}`,
          value: item.criticalBehavior,
        }))
      : [{ key: "item-initial-0", value: "" }],
  );

  const clearError = (key: string) => {
    if (!errors[key]) return;

    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];

      return next;
    });
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, { key: `item-${Date.now()}-${prev.length}`, value: "" }]);
    clearError("items");
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;

    setItems((prev) => prev.filter((_, i) => i !== index));
    clearError("items");
  };

  const handleItemChange = (index: number, value: string) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, value } : item)));
    clearError("items");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = {
      title,
      description: description.trim() || null,
      items: items.map((item) => item.value),
    };

    const validated = bosTemplateFormSchema.safeParse(payload);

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

    setIsSubmitting(true);

    try {
      const response = template
        ? await updateBosTemplate(template.id, validated.data)
        : await createBosTemplate(validated.data);

      if (!response.success) {
        toast.error(response.data.message || "No se pudo guardar la plantilla BOS.");
        setIsSubmitting(false);

        return;
      }

      toast.success(
        template ? "Plantilla BOS actualizada exitosamente." : "Plantilla BOS creada exitosamente.",
      );
      router.push(`/bos/${response.data.id}`);
      router.refresh();
    } catch {
      toast.error("Error inesperado al guardar la plantilla BOS.");
      setIsSubmitting(false);
    }
  };

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>{template ? "Modificar plantilla BOS" : "Datos de la plantilla"}</CardTitle>
          <CardDescription>
            {template
              ? `Código ${formatBosTemplateCode(template.id)}`
              : "El código de la plantilla se generará automáticamente al guardar."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.title}>
              <FieldLabel htmlFor="bos-template-title">
                Título <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                disabled={isSubmitting}
                id="bos-template-title"
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearError("title");
                }}
                placeholder="Ej. Uso de EPP en Prensas"
                value={title}
              />
              {errors.title && <FieldError>{errors.title}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="bos-template-description">Descripción</FieldLabel>
              <Textarea
                disabled={isSubmitting}
                id="bos-template-description"
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearError("description");
                }}
                placeholder="Objetivo o alcance de la observación conductual..."
                rows={3}
                value={description}
              />
              {errors.description && <FieldError>{errors.description}</FieldError>}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Conductas críticas a observar</CardTitle>
          <CardDescription>
            Cada conducta se evaluará con la escala fija de frecuencia (1 a 5).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            <Sortable
              className="flex flex-col gap-2"
              getItemValue={(item) => item.key}
              onValueChange={setItems}
              value={items}
            >
              {items.map((item, index) => (
                <SortableItem
                  className="flex items-center gap-2"
                  disabled={isSubmitting}
                  key={item.key}
                  value={item.key}
                >
                  <SortableItemHandle
                    aria-label={`Reordenar conducta ${index + 1}`}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <IconGripVertical className="size-4" />
                  </SortableItemHandle>
                  <ButtonGroup className="w-full">
                    <InputGroup>
                      <InputGroupAddon>
                        <InputGroupText className="tabular-nums">{index + 1}.</InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput
                        aria-label={`Conducta crítica ${index + 1}`}
                        disabled={isSubmitting}
                        onChange={(e) => handleItemChange(index, e.target.value)}
                        placeholder="Ej. Verifica parada de máquina antes de destrabar material"
                        value={item.value}
                      />
                    </InputGroup>
                    <Button
                      aria-label="Eliminar conducta"
                      disabled={isSubmitting || items.length <= 1}
                      onClick={() => handleRemoveItem(index)}
                      size="icon"
                      type="button"
                      variant="destructive"
                    >
                      <IconTrash />
                    </Button>
                  </ButtonGroup>
                </SortableItem>
              ))}
            </Sortable>

            {errors.items && <FieldError>{errors.items}</FieldError>}

            <Button
              className="w-fit"
              disabled={isSubmitting}
              onClick={handleAddItem}
              type="button"
              variant="outline"
            >
              <IconPlus />
              <span>Agregar conducta</span>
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

      <ButtonGroup className="ml-auto">
        <Button
          disabled={isSubmitting}
          nativeButton={false}
          render={<Link href={template ? `/bos/${template.id}` : "/bos"} />}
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
            <span>{template ? "Guardar cambios" : "Crear plantilla"}</span>
          )}
        </Button>
      </ButtonGroup>
    </form>
  );
}
