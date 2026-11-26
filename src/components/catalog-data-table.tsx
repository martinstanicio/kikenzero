"use client";

import {
  IconAlertTriangle,
  IconCheck,
  IconLoader,
  IconPencil,
  IconPlus,
  IconRestore,
  IconTrash,
  IconX,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useIsMobile } from "@/hooks/use-mobile";
import { type DataTableFeatures, dataTableFeatures } from "@/lib/data-table";
import type { ActionResponse } from "@/lib/types";

export type CatalogValue = string | number | boolean | null | undefined;

export type CatalogItem = {
  id: number;
  active?: boolean;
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
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  multiline?: boolean;
  monospace?: boolean;
  uppercase?: boolean;
  inputType?: "text" | "email" | "tel" | "number";
  type?: "text" | "custom";
  defaultValue?: string;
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
  deactivateAction?: (id: number) => Promise<ActionResponse<unknown>>;
  reactivateAction?: (id: number) => Promise<ActionResponse<unknown>>;
  canCreate?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  canDeactivate?: boolean;
  canReactivate?: boolean;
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
  deactivateAction,
  reactivateAction,
  canCreate = true,
  canUpdate = true,
  canDelete = true,
  canDeactivate = true,
  canReactivate = true,
}: CatalogDataTableProps<TForm>) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const isVersioned = Boolean(deactivateAction && reactivateAction);
  const [data, setData] = useState<CatalogItem[]>(initialData);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<CatalogItem | null>(null);
  const [deactivatingItem, setDeactivatingItem] = useState<CatalogItem | null>(null);
  const [reactivatingItem, setReactivatingItem] = useState<CatalogItem | null>(null);

  const defaultValues = useMemo(() => {
    const initial: Record<string, CatalogValue> = {};
    for (const field of fields) {
      initial[field.name] = typeof field.defaultValue === "string" ? field.defaultValue : "";
    }

    return initial;
  }, [fields]);

  const [values, setValues] = useState<Record<string, CatalogValue>>(defaultValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [isReactivating, setIsReactivating] = useState(false);

  const capitalizedSingular =
    entityLabel.singular.charAt(0).toUpperCase() + entityLabel.singular.slice(1);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setValues(defaultValues);
    setErrors({});
    setDrawerOpen(true);
  };

  const handleOpenEdit = useCallback(
    (item: CatalogItem) => {
      const nextValues: Record<string, CatalogValue> = {};
      for (const field of fields) {
        const raw = item[field.name];
        if (typeof raw === "number") nextValues[field.name] = String(raw);
        else nextValues[field.name] = typeof raw === "string" ? raw : "";
      }

      setEditingItem(item);
      setValues(nextValues);
      setErrors({});
      setDrawerOpen(true);
    },
    [fields],
  );

  const handleOpenDelete = useCallback((item: CatalogItem) => {
    setDeletingItem(item);
  }, []);

  const handleOpenDeactivate = useCallback((item: CatalogItem) => {
    setDeactivatingItem(item);
  }, []);

  const handleOpenReactivate = useCallback((item: CatalogItem) => {
    setReactivatingItem(item);
  }, []);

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

                    {isVersioned && item.active === false && (
                      <Badge variant="destructive">
                        {entityLabel.article === "la" ? "Desactivada" : "Desactivado"}
                      </Badge>
                    )}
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
            const isItemActive = item.active !== false;
            const showDelete = canDelete && !isReferenced;
            const showDeactivate = isVersioned && canDeactivate && isItemActive;
            const showReactivate = isVersioned && canReactivate && !isItemActive;
            const showUpdate = isVersioned ? canUpdate && isItemActive : canUpdate;

            return (
              <div className="flex items-center justify-end gap-2">
                {showDelete && (
                  <DataTableActionButton
                    icon={IconTrash}
                    onClick={() => handleOpenDelete(item)}
                    variant="destructive"
                  >
                    Eliminar
                  </DataTableActionButton>
                )}

                {showDeactivate && (
                  <DataTableActionButton
                    icon={IconX}
                    onClick={() => handleOpenDeactivate(item)}
                    variant="warning"
                  >
                    Desactivar
                  </DataTableActionButton>
                )}

                {showReactivate && (
                  <DataTableActionButton
                    icon={IconRestore}
                    onClick={() => handleOpenReactivate(item)}
                    variant="success"
                  >
                    Reactivar
                  </DataTableActionButton>
                )}

                {showUpdate && (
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
      isVersioned,
      canUpdate,
      canDelete,
      canDeactivate,
      canReactivate,
      handleOpenEdit,
      handleOpenDelete,
      handleOpenDeactivate,
      handleOpenReactivate,
    ],
  );

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: Record<string, CatalogValue> = {};
    const newErrors: Record<string, string> = {};

    for (const field of fields) {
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
            item.id === editingItem.id
              ? { ...response.data, active: item.active, usageCount: item.usageCount }
              : item,
          ),
        );
        toast.success(
          `${capitalizedSingular} ${entityLabel.article === "la" ? "actualizada" : "actualizado"} con éxito.`,
        );
        setDrawerOpen(false);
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
        setData((prev) => [
          ...prev,
          { ...response.data, ...(isVersioned ? { active: true } : {}), usageCount: 0 },
        ]);
        toast.success(
          `${capitalizedSingular} ${entityLabel.article === "la" ? "creada" : "creado"} con éxito.`,
        );
        setDrawerOpen(false);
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

  const handleConfirmDeactivate = async () => {
    if (!deactivatingItem || !deactivateAction) return;

    setIsDeactivating(true);

    try {
      const response = await deactivateAction(deactivatingItem.id);

      if (response.success) {
        setData((prev) =>
          prev.map((item) => (item.id === deactivatingItem.id ? { ...item, active: false } : item)),
        );
        const labelValue = String(deactivatingItem[primaryField] ?? "");
        toast.success(
          `${capitalizedSingular} "${labelValue}" ${entityLabel.article === "la" ? "desactivada" : "desactivado"} exitosamente.`,
        );
        setDeactivatingItem(null);
        router.refresh();
      } else {
        toast.error(
          response.data.message ||
            `Error al desactivar ${entityLabel.article} ${entityLabel.singular}.`,
        );
      }
    } catch {
      toast.error(`Error inesperado al desactivar ${entityLabel.article} ${entityLabel.singular}.`);
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleConfirmReactivate = async () => {
    if (!reactivatingItem || !reactivateAction) return;

    setIsReactivating(true);

    try {
      const response = await reactivateAction(reactivatingItem.id);

      if (response.success) {
        setData((prev) =>
          prev.map((item) => (item.id === reactivatingItem.id ? { ...item, active: true } : item)),
        );
        const labelValue = String(reactivatingItem[primaryField] ?? "");
        toast.success(
          `${capitalizedSingular} "${labelValue}" ${entityLabel.article === "la" ? "reactivada" : "reactivado"} exitosamente.`,
        );
        setReactivatingItem(null);
        router.refresh();
      } else {
        toast.error(
          response.data.message ||
            `Error al reactivar ${entityLabel.article} ${entityLabel.singular}.`,
        );
      }
    } catch {
      toast.error(`Error inesperado al reactivar ${entityLabel.article} ${entityLabel.singular}.`);
    } finally {
      setIsReactivating(false);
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

      <Drawer
        onOpenChange={(open) => {
          if (!isSubmitting) setDrawerOpen(open);
        }}
        open={drawerOpen}
        showSwipeHandle
        swipeDirection={isMobile ? "down" : "right"}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>
              {editingItem ? `Modificar ${entityLabel.singular}` : entityLabel.newButton}
            </DrawerTitle>
            <DrawerDescription>
              {editingItem
                ? `Actualice los datos de ${entityLabel.article} ${entityLabel.singular}.`
                : `Complete los campos para registrar ${entityLabel.article === "la" ? "una nueva" : "un nuevo"} ${entityLabel.singular}.`}
            </DrawerDescription>
          </DrawerHeader>

          <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
            <div className="flex-1 overflow-y-auto p-4">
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

                  const stringValue = typeof value === "string" ? value : "";

                  return (
                    <Field data-invalid={!!error} key={field.name}>
                      <FieldLabel htmlFor={inputId}>
                        {field.formLabel ?? field.label}{" "}
                        {field.required && <span className="text-destructive">*</span>}
                      </FieldLabel>
                      {field.multiline ? (
                        <Textarea
                          aria-invalid={!!error}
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
                          aria-invalid={!!error}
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
                    <span>Guardar</span>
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
                  <IconLoader className="animate-spin" data-icon="inline-start" />
                  <span>Eliminando...</span>
                </>
              ) : (
                <span>Eliminar {entityLabel.singular}</span>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {isVersioned && (
        <>
          <AlertDialog
            onOpenChange={(open) => {
              if (!open && !isDeactivating) setDeactivatingItem(null);
            }}
            open={!!deactivatingItem}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogMedia variant="default">
                  <IconX />
                </AlertDialogMedia>
                <AlertDialogTitle>
                  ¿Está seguro de desactivar {demonstrative} {entityLabel.singular}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {capitalizedSingular}{" "}
                  <strong>&quot;{String(deactivatingItem?.[primaryField] ?? "")}&quot;</strong>{" "}
                  dejará de aparecer en los formularios de creación. Se conservará su historial y
                  podrá reactivarse más adelante.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isDeactivating}>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  disabled={isDeactivating}
                  onClick={handleConfirmDeactivate}
                  variant="warning"
                >
                  {isDeactivating ? (
                    <>
                      <IconLoader className="animate-spin" data-icon="inline-start" />
                      <span>Desactivando...</span>
                    </>
                  ) : (
                    <span>Desactivar {entityLabel.singular}</span>
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog
            onOpenChange={(open) => {
              if (!open && !isReactivating) setReactivatingItem(null);
            }}
            open={!!reactivatingItem}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogMedia variant="success">
                  <IconRestore />
                </AlertDialogMedia>
                <AlertDialogTitle>
                  ¿Está seguro de reactivar {demonstrative} {entityLabel.singular}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {capitalizedSingular}{" "}
                  <strong>&quot;{String(reactivatingItem?.[primaryField] ?? "")}&quot;</strong>{" "}
                  volverá a estar {entityLabel.article === "la" ? "activa" : "activo"} en el
                  catálogo y disponible en los formularios.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isReactivating}>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  disabled={isReactivating}
                  onClick={handleConfirmReactivate}
                  variant="success"
                >
                  {isReactivating ? (
                    <>
                      <IconLoader className="animate-spin" data-icon="inline-start" />
                      <span>Reactivando...</span>
                    </>
                  ) : (
                    <span>Reactivar {entityLabel.singular}</span>
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </div>
  );
}
