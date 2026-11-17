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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { type DataTableFeatures, dataTableFeatures } from "@/lib/data-table";
import { createSeverity } from "@/modules/severity/actions/create";
import { deleteSeverity } from "@/modules/severity/actions/delete";
import { toggleSeverityActive, updateSeverity } from "@/modules/severity/actions/update";
import type { SeverityWithCount } from "@/modules/severity/types";

const COLOR_OPTIONS = [
  { label: "Catastrófico", value: "catastrophic" },
  { label: "Crítico", value: "critical" },
  { label: "Moderado", value: "moderate" },
  { label: "Advertencia", value: "warning" },
] as const;

export type SeverityDataTableProps = {
  initialData: SeverityWithCount[];
  canCreate?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
};

const columnHelper = createColumnHelper<DataTableFeatures, SeverityWithCount>();

export function SeverityDataTable({
  initialData,
  canCreate = true,
  canUpdate = true,
  canDelete = true,
}: SeverityDataTableProps) {
  const router = useRouter();
  const [data, setData] = useState<SeverityWithCount[]>(initialData);
  const [globalFilter, setGlobalFilter] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SeverityWithCount | null>(null);
  const [deletingItem, setDeletingItem] = useState<SeverityWithCount | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [color, setColor] = useState<(typeof COLOR_OPTIONS)[number]["value"]>("catastrophic");
  const [isActive, setIsActive] = useState(true);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setCode("");
    setName("");
    setColor("catastrophic");
    setIsActive(true);
    setErrors({});
    setDialogOpen(true);
  };

  const handleOpenEdit = useCallback((item: SeverityWithCount) => {
    setEditingItem(item);
    setCode(item.code);
    setName(item.name);
    setColor(item.color as (typeof COLOR_OPTIONS)[number]["value"]);
    setIsActive(item.isActive);
    setErrors({});
    setDialogOpen(true);
  }, []);

  const handleOpenDelete = useCallback((item: SeverityWithCount) => {
    setDeletingItem(item);
  }, []);

  const handleToggleActive = useCallback(
    async (item: SeverityWithCount, nextActive: boolean) => {
      setTogglingId(item.id);

      try {
        const response = await toggleSeverityActive(item.id, nextActive);

        if (response.success) {
          setData((prev) =>
            prev.map((s) => (s.id === item.id ? { ...s, isActive: nextActive } : s)),
          );
          toast.success(
            nextActive
              ? `Severidad "${item.name}" activada.`
              : `Severidad "${item.name}" marcada como inactiva.`,
          );
          router.refresh();
        } else {
          toast.error(response.data.message || "Error al modificar el estado.");
        }
      } catch {
        toast.error("Error inesperado al modificar el estado.");
      } finally {
        setTogglingId(null);
      }
    },
    [router],
  );

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("code", {
          header: "Código",
          cell: ({ row }) => (
            <span className="font-mono text-xs font-semibold">{row.original.code}</span>
          ),
        }),
        columnHelper.accessor("name", {
          header: "Nombre",
          cell: ({ row }) => {
            const count = row.original._count?.incidents ?? 0;

            return (
              <div className="flex items-center gap-2">
                <span className="font-medium">{row.original.name}</span>

                <Badge variant={count > 0 ? "secondary" : "outline"}>
                  {count} {count === 1 ? "incidente" : "incidentes"}
                </Badge>
              </div>
            );
          },
        }),
        columnHelper.accessor("color", {
          header: "Color / Nivel",
          cell: ({ row }) => (
            <Badge
              variant={
                (row.original.color as React.ComponentProps<typeof Badge>["variant"]) || "default"
              }
            >
              {row.original.color}
            </Badge>
          ),
        }),
        columnHelper.accessor("isActive", {
          header: "Estado",
          cell: ({ row }) => {
            const item = row.original;
            const isTogglingThis = togglingId === item.id;

            return (
              <div className="flex items-center gap-2">
                {canUpdate && (
                  <Switch
                    checked={item.isActive}
                    disabled={isTogglingThis}
                    onCheckedChange={(checked) => handleToggleActive(item, checked)}
                  />
                )}
                <Badge variant={item.isActive ? "success" : "outline"}>
                  {item.isActive ? "Activo" : "Inactivo"}
                </Badge>
              </div>
            );
          },
        }),
        columnHelper.display({
          id: "actions",
          header: () => <div className="text-right">Acciones</div>,
          cell: ({ row }) => {
            const item = row.original;
            const isReferenced = (item._count?.incidents ?? 0) > 0;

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
    [canUpdate, canDelete, togglingId, handleOpenEdit, handleOpenDelete, handleToggleActive],
  );

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
  });

  const handleSubmit = async (event: React.SubmitEvent) => {
    event.preventDefault();

    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();
    const newErrors: Record<string, string> = {};

    if (!trimmedCode) newErrors.code = "El código es requerido.";
    else if (trimmedCode.length > 5) newErrors.code = "El código no puede superar 5 caracteres.";

    if (!trimmedName) newErrors.name = "El nombre es requerido.";
    else if (trimmedName.length > 255) {
      newErrors.name = "El nombre no puede superar 255 caracteres.";
    }

    if (!color) newErrors.color = "El color es requerido.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);

      return;
    }

    setIsSubmitting(true);
    setErrors({});

    if (editingItem) {
      const response = await updateSeverity(editingItem.id, {
        code: trimmedCode,
        name: trimmedName,
        color,
        isActive,
      });

      setIsSubmitting(false);

      if (response.success) {
        setData((prev) =>
          prev.map((item) =>
            item.id === editingItem.id ? { ...response.data, _count: item._count } : item,
          ),
        );
        toast.success("Severidad actualizada con éxito.");
        setDialogOpen(false);
        router.refresh();
      } else {
        toast.error(response.data.message || "Error al actualizar la severidad.");
      }
    } else {
      const response = await createSeverity({
        code: trimmedCode,
        name: trimmedName,
        color,
        isActive,
      });

      setIsSubmitting(false);

      if (response.success) {
        setData((prev) => [...prev, { ...response.data, _count: { incidents: 0 } }]);
        toast.success("Severidad creada con éxito.");
        setDialogOpen(false);
        router.refresh();
      } else {
        toast.error(response.data.message || "Error al crear la severidad.");
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;

    setIsDeleting(true);

    try {
      const response = await deleteSeverity(deletingItem.id);

      if (response.success) {
        setData((prev) => prev.filter((item) => item.id !== deletingItem.id));
        toast.success(`Severidad "${deletingItem.name}" eliminada exitosamente.`);
        setDeletingItem(null);
        router.refresh();
      } else {
        toast.error(response.data.message || "Error al eliminar la severidad.");
      }
    } catch {
      toast.error("Error inesperado al eliminar la severidad.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Input
          className="max-w-sm"
          onChange={(event) => setGlobalFilter(event.target.value)}
          placeholder="Buscar por código o nombre..."
          value={globalFilter}
        />

        {canCreate && (
          <Button onClick={handleOpenCreate} type="button">
            <IconPlus data-icon="inline-start" />
            Nueva severidad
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

      {/* Modal de Creación / Modificación */}
      <Dialog
        onOpenChange={(open) => {
          if (!isSubmitting) setDialogOpen(open);
        }}
        open={dialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? "Modificar severidad" : "Nueva severidad"}</DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Actualice los parámetros de la severidad."
                : "Complete los campos para registrar una nueva severidad."}
            </DialogDescription>
          </DialogHeader>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <FieldGroup>
              <Field data-invalid={!!errors.code}>
                <FieldLabel htmlFor="severity-code">
                  Código <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  autoComplete="off"
                  disabled={isSubmitting}
                  id="severity-code"
                  maxLength={5}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (errors.code) setErrors((prev) => ({ ...prev, code: "" }));
                  }}
                  placeholder="Ej: FATAL, D1, NM"
                  value={code}
                />
                {errors.code && <FieldError>{errors.code}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="severity-name">
                  Nombre <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  autoComplete="off"
                  disabled={isSubmitting}
                  id="severity-name"
                  maxLength={255}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                  }}
                  placeholder="Ej: Accidente con un día perdido"
                  value={name}
                />
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.color}>
                <FieldLabel htmlFor="severity-color">
                  Color / Nivel <span className="text-destructive">*</span>
                </FieldLabel>
                <Select
                  disabled={isSubmitting}
                  onValueChange={(val) => {
                    if (val) setColor(val);
                  }}
                  value={color}
                >
                  <SelectTrigger className="w-full" id="severity-color">
                    <SelectValue placeholder="Seleccione un color...">
                      {(val) => {
                        const opt = COLOR_OPTIONS.find((o) => o.value === val);

                        return opt ? (
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                (val as React.ComponentProps<typeof Badge>["variant"]) || "default"
                              }
                            >
                              {val}
                            </Badge>
                            <span>{opt.label}</span>
                          </div>
                        ) : (
                          val
                        );
                      }}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {COLOR_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              (opt.value as React.ComponentProps<typeof Badge>["variant"]) ||
                              "default"
                            }
                          >
                            {opt.value}
                          </Badge>
                          <span>{opt.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.color && <FieldError>{errors.color}</FieldError>}
              </Field>

              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="severity-active">Estado activo</FieldLabel>
                  <FieldDescription>
                    Si está inactivo, no podrá ser seleccionado en nuevos indicentes.
                  </FieldDescription>
                </FieldContent>
                <Switch
                  checked={isActive}
                  disabled={isSubmitting}
                  id="severity-active"
                  onCheckedChange={setIsActive}
                />
              </Field>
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

      {/* Modal de Confirmación de Eliminación */}
      <AlertDialog
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingItem(null);
        }}
        open={!!deletingItem}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            {/* oxlint-disable-next-line shadcn/no-restyle */}
            <AlertDialogMedia className="bg-destructive text-destructive-foreground">
              <IconAlertTriangle />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Está seguro de eliminar esta severidad?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente la severidad{" "}
              <strong>
                &quot;{deletingItem?.name}&quot; ({deletingItem?.code})
              </strong>{" "}
              de la base de datos.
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
                <span>Eliminar severidad</span>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
