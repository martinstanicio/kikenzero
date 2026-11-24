"use client";

import {
  IconAlertTriangle,
  IconCheck,
  IconLoader,
  IconPencil,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { createColumnHelper, useTable } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { DataTableActionButton } from "@/components/data-table-action-button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { type DataTableFeatures, dataTableFeatures } from "@/lib/data-table";
import type { ActionResponse } from "@/lib/types";

export type CatalogValue = string | number | boolean | null | undefined;

export type CatalogItem = {
  id: number;
  usageCount: number;
  [key: string]: string | number | boolean | null | undefined;
};

export type CatalogFieldRenderProps = {
  id: string;
  value: CatalogValue;
  onChange: (value: CatalogValue) => void;
  disabled: boolean;
  error?: string;
};

export type CatalogFieldConfig<TFieldName extends string = string> = {
  name: TFieldName;
  label: string;
  formLabel?: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  multiline?: boolean;
  monospace?: boolean;
  uppercase?: boolean;
  inputType?: "text" | "email" | "tel" | "number";
  type?: "text" | "boolean" | "custom";
  defaultValue?: string | boolean;
  trueLabel?: string;
  falseLabel?: string;
  toggleAction?: (id: number, value: boolean) => Promise<ActionResponse<unknown>>;
  renderCell?: (value: CatalogValue, item: CatalogItem) => React.ReactNode;
  renderField?: (props: CatalogFieldRenderProps) => React.ReactNode;
};

export type CatalogEntityLabel = {
  singular: string;
  article: "el" | "la";
  newButton: string;
  usageSingular: string;
  usagePlural: string;
};

export type CatalogDataTableProps<TForm extends Record<string, CatalogValue>> = {
  initialData: CatalogItem[];
  fields: CatalogFieldConfig<keyof TForm & string>[];
  primaryField: keyof TForm & string;
  entityLabel: CatalogEntityLabel;
  createAction: (
    data: TForm,
  ) => Promise<
    ActionResponse<{ id: number } & Record<string, string | number | boolean | null | undefined>>
  >;
  updateAction: (
    id: number,
    data: TForm,
  ) => Promise<
    ActionResponse<{ id: number } & Record<string, string | number | boolean | null | undefined>>
  >;
  deleteAction: (id: number) => Promise<ActionResponse<unknown>>;
  canCreate?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
};

const columnHelper = createColumnHelper<DataTableFeatures, CatalogItem>();

export function CatalogDataTable<TForm extends Record<string, CatalogValue>>({
  initialData,
  fields,
  primaryField,
  entityLabel,
  createAction,
  updateAction,
  deleteAction,
  canCreate = true,
  canUpdate = true,
  canDelete = true,
}: CatalogDataTableProps<TForm>) {
  const router = useRouter();
  const [data, setData] = useState<CatalogItem[]>(initialData);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<CatalogItem | null>(null);

  const defaultValues = useMemo(() => {
    const initial: Record<string, CatalogValue> = {};
    for (const field of fields) {
      if (field.type === "boolean") {
        initial[field.name] = typeof field.defaultValue === "boolean" ? field.defaultValue : false;
      } else {
        initial[field.name] = typeof field.defaultValue === "string" ? field.defaultValue : "";
      }
    }

    return initial;
  }, [fields]);

  const [values, setValues] = useState<Record<string, CatalogValue>>(defaultValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const capitalizedSingular =
    entityLabel.singular.charAt(0).toUpperCase() + entityLabel.singular.slice(1);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setValues(defaultValues);
    setErrors({});
    setDialogOpen(true);
  };

  const handleOpenEdit = useCallback(
    (item: CatalogItem) => {
      const nextValues: Record<string, CatalogValue> = {};
      for (const field of fields) {
        const raw = item[field.name];
        if (field.type === "boolean") nextValues[field.name] = Boolean(raw);
        else if (typeof raw === "number") nextValues[field.name] = String(raw);
        else nextValues[field.name] = typeof raw === "string" ? raw : "";
      }

      setEditingItem(item);
      setValues(nextValues);
      setErrors({});
      setDialogOpen(true);
    },
    [fields],
  );

  const handleOpenDelete = useCallback((item: CatalogItem) => {
    setDeletingItem(item);
  }, []);

  const handleToggleBoolean = useCallback(
    async (
      item: CatalogItem,
      field: CatalogFieldConfig<keyof TForm & string>,
      nextValue: boolean,
    ) => {
      if (!field.toggleAction) return;

      setTogglingId(item.id);

      try {
        const response = await field.toggleAction(item.id, nextValue);

        if (response.success) {
          setData((prev) =>
            prev.map((row) => (row.id === item.id ? { ...row, [field.name]: nextValue } : row)),
          );
          const labelValue = String(item[primaryField] ?? "");
          toast.success(
            nextValue
              ? `${capitalizedSingular} "${labelValue}" ${entityLabel.article === "la" ? "activada" : "activado"}.`
              : `${capitalizedSingular} "${labelValue}" ${entityLabel.article === "la" ? "marcada como inactiva" : "marcado como inactivo"}.`,
          );
          router.refresh();
        } else toast.error(response.data.message || "Error al modificar el estado.");
      } catch {
        toast.error("Error inesperado al modificar el estado.");
      } finally {
        setTogglingId(null);
      }
    },
    [capitalizedSingular, entityLabel.article, primaryField, router],
  );

  const columns = useMemo(
    () =>
      columnHelper.columns([
        ...fields.map((field) =>
          columnHelper.display({
            id: field.name,
            header: field.label,
            cell: ({ row }) => {
              const item = row.original;
              const rawValue = item[field.name];
              const catalogValue: CatalogValue =
                typeof rawValue === "number" ? String(rawValue) : rawValue;

              if (field.renderCell) return field.renderCell(catalogValue, item);

              if (field.type === "boolean") {
                const boolVal = Boolean(rawValue);
                const isTogglingThis = togglingId === item.id;

                return (
                  <div className="flex items-center gap-2">
                    {canUpdate && field.toggleAction && (
                      <Switch
                        checked={boolVal}
                        disabled={isTogglingThis}
                        onCheckedChange={(checked) => handleToggleBoolean(item, field, checked)}
                      />
                    )}
                    <Badge variant={boolVal ? "success" : "outline"}>
                      {boolVal ? (field.trueLabel ?? "Activo") : (field.falseLabel ?? "Inactivo")}
                    </Badge>
                  </div>
                );
              }

              const displayValue =
                typeof rawValue === "string"
                  ? rawValue
                  : typeof rawValue === "number"
                    ? String(rawValue)
                    : "";

              if (field.name === primaryField) {
                const count = item.usageCount;

                return (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{displayValue}</span>

                    <Badge variant={count > 0 ? "secondary" : "outline"}>
                      {count} {count === 1 ? entityLabel.usageSingular : entityLabel.usagePlural}
                    </Badge>
                  </div>
                );
              }

              if (field.monospace) {
                return <span className="font-mono text-xs font-semibold">{displayValue}</span>;
              }

              if (!displayValue) return <span className="text-muted-foreground">—</span>;

              return <span className="max-w-xs truncate">{displayValue}</span>;
            },
          }),
        ),
        columnHelper.display({
          id: "actions",
          header: () => <div className="text-right">Acciones</div>,
          cell: ({ row }) => {
            const item = row.original;
            const isReferenced = item.usageCount > 0;

            return (
              <div className="flex items-center justify-end gap-2">
                {canDelete && !isReferenced && (
                  <DataTableActionButton
                    icon={IconTrash}
                    onClick={() => handleOpenDelete(item)}
                    variant="destructive"
                  >
                    Eliminar
                  </DataTableActionButton>
                )}

                {canUpdate && (
                  <DataTableActionButton
                    icon={IconPencil}
                    onClick={() => handleOpenEdit(item)}
                    variant="outline"
                  >
                    Modificar
                  </DataTableActionButton>
                )}
              </div>
            );
          },
        }),
      ]),
    [
      fields,
      primaryField,
      entityLabel,
      canUpdate,
      canDelete,
      togglingId,
      handleOpenEdit,
      handleOpenDelete,
      handleToggleBoolean,
    ],
  );

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
  });

  const handleSubmit = async (event: React.SubmitEvent) => {
    event.preventDefault();

    const payload: Record<string, CatalogValue> = {};
    const newErrors: Record<string, string> = {};

    for (const field of fields) {
      if (field.type === "boolean") {
        payload[field.name] = Boolean(values[field.name]);
        continue;
      }

      const raw = values[field.name];
      let trimmed =
        typeof raw === "string" ? raw.trim() : typeof raw === "number" ? String(raw) : "";
      if (field.uppercase) trimmed = trimmed.toUpperCase();

      if (field.required && !trimmed) {
        newErrors[field.name] = `El campo "${field.label}" es requerido.`;
      } else if (field.inputType === "number" && trimmed && Number.isNaN(Number(trimmed))) {
        newErrors[field.name] = `El campo "${field.label}" debe ser un número válido.`;
      } else if (field.maxLength && trimmed.length > field.maxLength) {
        newErrors[field.name] =
          `El campo "${field.label}" no puede superar ${field.maxLength} caracteres.`;
      }

      payload[field.name] = field.inputType === "number" && trimmed ? Number(trimmed) : trimmed;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);

      return;
    }

    setIsSubmitting(true);
    setErrors({});

    if (editingItem) {
      const response = await updateAction(editingItem.id, payload as TForm);

      setIsSubmitting(false);

      if (response.success) {
        setData((prev) =>
          prev.map((item) =>
            item.id === editingItem.id ? { ...response.data, usageCount: item.usageCount } : item,
          ),
        );
        toast.success(
          `${capitalizedSingular} ${entityLabel.article === "la" ? "actualizada" : "actualizado"} con éxito.`,
        );
        setDialogOpen(false);
        router.refresh();
      } else {
        toast.error(
          response.data.message ||
            `Error al actualizar ${entityLabel.article} ${entityLabel.singular}.`,
        );
      }
    } else {
      const response = await createAction(payload as TForm);

      setIsSubmitting(false);

      if (response.success) {
        setData((prev) => [...prev, { ...response.data, usageCount: 0 }]);
        toast.success(
          `${capitalizedSingular} ${entityLabel.article === "la" ? "creada" : "creado"} con éxito.`,
        );
        setDialogOpen(false);
        router.refresh();
      } else {
        toast.error(
          response.data.message || `Error al crear ${entityLabel.article} ${entityLabel.singular}.`,
        );
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;

    setIsDeleting(true);

    try {
      const response = await deleteAction(deletingItem.id);

      if (response.success) {
        setData((prev) => prev.filter((item) => item.id !== deletingItem.id));
        const labelValue = String(deletingItem[primaryField] ?? "");
        toast.success(
          `${capitalizedSingular} "${labelValue}" ${entityLabel.article === "la" ? "eliminada" : "eliminado"} exitosamente.`,
        );
        setDeletingItem(null);
        router.refresh();
      } else {
        toast.error(
          response.data.message ||
            `Error al eliminar ${entityLabel.article} ${entityLabel.singular}.`,
        );
      }
    } catch {
      toast.error(`Error inesperado al eliminar ${entityLabel.article} ${entityLabel.singular}.`);
    } finally {
      setIsDeleting(false);
    }
  };

  const demonstrative = entityLabel.article === "la" ? "esta" : "este";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        {canCreate && (
          <Button onClick={handleOpenCreate} type="button">
            <IconPlus data-icon="inline-start" />
            {entityLabel.newButton}
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow data-state={row.getIsSelected() && "selected"} key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell className="h-24 text-center" colSpan={columns.length}>
                  <span className="text-muted-foreground">No se encontraron resultados.</span>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog
        onOpenChange={(open) => {
          if (!isSubmitting) setDialogOpen(open);
        }}
        open={dialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingItem ? `Modificar ${entityLabel.singular}` : entityLabel.newButton}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? `Actualice los datos de ${entityLabel.article} ${entityLabel.singular}.`
                : `Complete los campos para registrar ${entityLabel.article === "la" ? "una nueva" : "un nuevo"} ${entityLabel.singular}.`}
            </DialogDescription>
          </DialogHeader>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <FieldGroup>
              {fields.map((field) => {
                const inputId = `catalog-${field.name}`;
                const value = values[field.name];
                const error = errors[field.name];

                if (field.renderField) {
                  return (
                    <Field data-invalid={!!error} key={field.name}>
                      <FieldLabel htmlFor={inputId}>
                        {field.formLabel ?? field.label}{" "}
                        {field.required && <span className="text-destructive">*</span>}
                      </FieldLabel>
                      {field.renderField({
                        id: inputId,
                        value,
                        onChange: (nextVal) => {
                          setValues((prev) => ({ ...prev, [field.name]: nextVal }));
                          if (error) setErrors((prev) => ({ ...prev, [field.name]: "" }));
                        },
                        disabled: isSubmitting,
                        error,
                      })}
                      {error && <FieldError>{error}</FieldError>}
                    </Field>
                  );
                }

                if (field.type === "boolean") {
                  return (
                    <Field key={field.name} orientation="horizontal">
                      <FieldContent>
                        <FieldLabel htmlFor={inputId}>{field.formLabel ?? field.label}</FieldLabel>
                        {field.description && (
                          <FieldDescription>{field.description}</FieldDescription>
                        )}
                      </FieldContent>
                      <Switch
                        checked={Boolean(value)}
                        disabled={isSubmitting}
                        id={inputId}
                        onCheckedChange={(checked) =>
                          setValues((prev) => ({ ...prev, [field.name]: checked }))
                        }
                      />
                    </Field>
                  );
                }

                const stringValue = typeof value === "string" ? value : "";

                return (
                  <Field data-invalid={!!error} key={field.name}>
                    <FieldLabel htmlFor={inputId}>
                      {field.formLabel ?? field.label}{" "}
                      {field.required && <span className="text-destructive">*</span>}
                    </FieldLabel>
                    {field.multiline ? (
                      <Textarea
                        autoComplete="off"
                        disabled={isSubmitting}
                        id={inputId}
                        maxLength={field.maxLength}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, [field.name]: e.target.value }));
                          if (error) setErrors((prev) => ({ ...prev, [field.name]: "" }));
                        }}
                        placeholder={field.placeholder}
                        value={stringValue}
                      />
                    ) : (
                      <Input
                        autoComplete="off"
                        disabled={isSubmitting}
                        id={inputId}
                        maxLength={field.maxLength}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, [field.name]: e.target.value }));
                          if (error) setErrors((prev) => ({ ...prev, [field.name]: "" }));
                        }}
                        placeholder={field.placeholder}
                        type={field.inputType ?? "text"}
                        value={stringValue}
                      />
                    )}
                    {error && <FieldError>{error}</FieldError>}
                  </Field>
                );
              })}
            </FieldGroup>

            <DialogFooter>
              <Button
                disabled={isSubmitting}
                onClick={() => setDialogOpen(false)}
                type="button"
                variant="outline"
              >
                Cancelar
              </Button>
              <Button disabled={isSubmitting} type="submit">
                {isSubmitting ? (
                  <>
                    <IconLoader className="animate-spin" data-icon="inline-start" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <IconCheck data-icon="inline-start" />
                    Guardar
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingItem(null);
        }}
        open={!!deletingItem}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia variant="destructive">
              <IconAlertTriangle />
            </AlertDialogMedia>
            <AlertDialogTitle>
              ¿Está seguro de eliminar {demonstrative} {entityLabel.singular}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente {entityLabel.article}{" "}
              {entityLabel.singular}{" "}
              <strong>&quot;{String(deletingItem?.[primaryField] ?? "")}&quot;</strong> de la base
              de datos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              variant="destructive"
            >
              {isDeleting ? (
                <>
                  <IconLoader className="animate-spin" />
                  <span>Eliminando...</span>
                </>
              ) : (
                <span>Eliminar {entityLabel.singular}</span>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
