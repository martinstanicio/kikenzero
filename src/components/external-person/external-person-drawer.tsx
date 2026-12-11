"use client";

import { IconCheck, IconLoader } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PhoneInput } from "@/components/reui/phone-input";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useIsMobile } from "@/hooks/use-mobile";
import { createExternalPerson } from "@/modules/external-person/actions/create";
import { updateExternalPerson } from "@/modules/external-person/actions/update";
import {
  type ExternalPerson,
  type ExternalPersonForm,
  externalPersonFormSchema,
} from "@/modules/external-person/types";

export type ExternalPersonDrawerProps = {
  externalPerson?: ExternalPerson;
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

type FormField = "name" | "phone" | "email" | "notes";

export function ExternalPersonDrawer({
  externalPerson,
  onOpenChange,
  open,
}: ExternalPersonDrawerProps) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const isEditing = Boolean(externalPerson);

  const [name, setName] = useState(externalPerson?.name ?? "");
  const [phone, setPhone] = useState(externalPerson?.phone ?? "");
  const [email, setEmail] = useState(externalPerson?.email ?? "");
  const [notes, setNotes] = useState(externalPerson?.notes ?? "");
  const [errors, setErrors] = useState<Partial<Record<FormField, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setName(externalPerson?.name ?? "");
    setPhone(externalPerson?.phone ?? "");
    setEmail(externalPerson?.email ?? "");
    setNotes(externalPerson?.notes ?? "");
    setErrors({});
  }, [open, externalPerson]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return;

    onOpenChange(nextOpen);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: ExternalPersonForm = {
      name: name.trim(),
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    const parsed = externalPersonFormSchema.safeParse(payload);

    if (!parsed.success) {
      const nextErrors: Partial<Record<FormField, string>> = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as FormField | undefined;
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }

      setErrors(nextErrors);

      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const response = externalPerson
        ? await updateExternalPerson(externalPerson.id, payload)
        : await createExternalPerson(payload);

      if (!response.success) {
        toast.error(
          response.data.message ||
            (isEditing
              ? "Error al actualizar la persona externa."
              : "Error al crear la persona externa."),
        );

        return;
      }

      toast.success(
        isEditing ? "Persona externa actualizada con éxito." : "Persona externa creada con éxito.",
      );
      onOpenChange(false);
      router.refresh();
    } catch {
      toast.error(
        isEditing
          ? "Error inesperado al actualizar la persona externa."
          : "Error inesperado al crear la persona externa.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Drawer
      onOpenChange={handleOpenChange}
      open={open}
      showSwipeHandle
      swipeDirection={isMobile ? "down" : "right"}
    >
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {isEditing ? "Modificar persona externa" : "Nueva persona externa"}
          </DrawerTitle>
          <DrawerDescription>
            {isEditing
              ? "Actualice los datos de la persona externa. Se registrará una nueva versión en el historial."
              : "Complete los campos para registrar una nueva persona externa."}
          </DrawerDescription>
        </DrawerHeader>

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="flex-1 overflow-y-auto p-4">
            <FieldGroup>
              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="external-person-name">
                  Nombre <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  aria-invalid={!!errors.name}
                  autoComplete="off"
                  disabled={isSubmitting}
                  id="external-person-name"
                  maxLength={255}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Juan Pérez"
                  value={name}
                />
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.phone}>
                <FieldLabel htmlFor="external-person-phone">Teléfono</FieldLabel>
                <PhoneInput
                  aria-invalid={!!errors.phone}
                  autoComplete="off"
                  defaultCountry="AR"
                  disabled={isSubmitting}
                  id="external-person-phone"
                  onChange={(nextValue) => {
                    setPhone(nextValue ?? "");
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="+54 9 11 1234 5678"
                  value={phone}
                />
                {errors.phone && <FieldError>{errors.phone}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="external-person-email">Correo electrónico</FieldLabel>
                <Input
                  aria-invalid={!!errors.email}
                  autoComplete="off"
                  disabled={isSubmitting}
                  id="external-person-email"
                  maxLength={255}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="juan.perez@empresa.com"
                  type="email"
                  value={email}
                />
                {errors.email && <FieldError>{errors.email}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.notes}>
                <FieldLabel htmlFor="external-person-notes">Observaciones</FieldLabel>
                <Textarea
                  aria-invalid={!!errors.notes}
                  autoComplete="off"
                  disabled={isSubmitting}
                  id="external-person-notes"
                  onChange={(e) => {
                    setNotes(e.target.value);
                    if (errors.notes) setErrors((prev) => ({ ...prev, notes: undefined }));
                  }}
                  placeholder="Empresa, rol o comentarios adicionales"
                  value={notes}
                />
                {errors.notes && <FieldError>{errors.notes}</FieldError>}
              </Field>
            </FieldGroup>
          </div>

          <DrawerFooter>
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? (
                <>
                  <IconLoader className="animate-spin" data-icon="inline-start" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <IconCheck data-icon="inline-start" />
                  <span>{isEditing ? "Guardar cambios" : "Crear persona externa"}</span>
                </>
              )}
            </Button>
            <DrawerClose
              render={
                <Button disabled={isSubmitting} type="button" variant="outline">
                  Cancelar
                </Button>
              }
            />
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
