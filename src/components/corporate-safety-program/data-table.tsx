"use client";

import { IconLoader, IconPlus } from "@tabler/icons-react";
import { useTable } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  createCorporateSafetyProgram,
  deleteCorporateSafetyProgram,
  updateCorporateSafetyProgram,
} from "@/actions/corporate-safety-program";
import { createColumns } from "@/components/corporate-safety-program/columns";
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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CorporateSafetyProgram } from "@/generated/prisma/client";
import { type DataTableProps, dataTableFeatures } from "@/lib/data-table";

export function DataTable({
  initialData,
}: DataTableProps<CorporateSafetyProgram>) {
  const router = useRouter();
  const [data, setData] = useState<CorporateSafetyProgram[]>(initialData);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isOpen, setIsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CorporateSafetyProgram | null>(
    null,
  );
  const [deletingItem, setDeletingItem] =
    useState<CorporateSafetyProgram | null>(null);

  const [code, setCode] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [errors, setErrors] = useState<{ code?: string; name?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setCode("");
    setName("");
    setErrors({});
    setIsOpen(true);
  };

  const handleOpenEdit = useCallback((item: CorporateSafetyProgram) => {
    setEditingItem(item);
    setCode(String(item.code));
    setName(item.name);
    setErrors({});
    setIsOpen(true);
  }, []);

  const handleOpenDelete = useCallback((item: CorporateSafetyProgram) => {
    setDeletingItem(item);
  }, []);

  const columns = useMemo(
    () =>
      createColumns({
        onEdit: handleOpenEdit,
        onDelete: handleOpenDelete,
      }),
    [handleOpenEdit, handleOpenDelete],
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
    const newErrors: { code?: string; name?: string } = {};

    const parsedCode = Number.parseInt(code, 10);
    if (Number.isNaN(parsedCode) || parsedCode <= 0)
      newErrors.code = "El código debe ser un número entero positivo.";

    const trimmedName = name.trim();
    if (!trimmedName) newErrors.name = "El nombre es obligatorio.";
    else if (trimmedName.length > 255)
      newErrors.name = "El nombre no puede superar los 255 caracteres.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);

      return;
    }

    setIsSubmitting(true);
    setErrors({});

    if (editingItem) {
      const result = await updateCorporateSafetyProgram(editingItem.id, {
        code: parsedCode,
        name: trimmedName,
      });
      setIsSubmitting(false);

      if (result.success) {
        setData((prev) =>
          prev.map((item) => (item.id === editingItem.id ? result.data : item)),
        );
        toast.success(
          "Programa corporativo de seguridad actualizado con éxito.",
        );
        setIsOpen(false);
        router.refresh();
      } else toast.error(result.data.message || "Error al actualizar.");
    } else {
      const result = await createCorporateSafetyProgram({
        code: parsedCode,
        name: trimmedName,
      });
      setIsSubmitting(false);

      if (result.success) {
        setData((prev) => [...prev, result.data]);
        toast.success("Programa corporativo de seguridad creado con éxito.");
        setIsOpen(false);
        router.refresh();
      } else toast.error(result.data.message || "Error al crear.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;

    setIsDeleting(true);
    const result = await deleteCorporateSafetyProgram(deletingItem.id);
    setIsDeleting(false);

    if (result.success) {
      setData((prev) => prev.filter((item) => item.id !== deletingItem.id));
      toast.success("Programa corporativo de seguridad eliminado con éxito.");
      setDeletingItem(null);
      router.refresh();
    } else
      toast.error(
        result.data.message ||
          "Error al eliminar el programa corporativo de seguridad.",
      );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Input
          autoFocus
          className="max-w-sm"
          onChange={(event) => setGlobalFilter(event.target.value)}
          placeholder="Buscar por código, nombre o ID..."
          value={globalFilter}
        />
        <Button onClick={handleOpenCreate} type="button">
          <IconPlus data-icon="inline-start" />
          Crear Programa
        </Button>
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  data-state={row.getIsSelected() && "selected"}
                  key={row.id}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  className="h-24 text-center text-muted-foreground"
                  colSpan={columns.length}
                >
                  No se encontraron resultados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal de Creación / Modificación */}
      <Dialog
        onOpenChange={(open) => {
          if (!isSubmitting) setIsOpen(open);
        }}
        open={isOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingItem
                ? "Modificar Programa Corporativo de Seguridad"
                : "Crear Programa Corporativo de Seguridad"}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Modifique los datos del programa corporativo de seguridad."
                : "Complete los campos para registrar un nuevo programa corporativo de seguridad."}
            </DialogDescription>
          </DialogHeader>

          <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <FieldGroup>
              <Field data-invalid={!!errors.code}>
                <FieldLabel htmlFor="program-code">Código</FieldLabel>
                <Input
                  aria-invalid={!!errors.code}
                  disabled={isSubmitting}
                  id="program-code"
                  min={1}
                  name="code"
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (errors.code)
                      setErrors((prev) => ({ ...prev, code: undefined }));
                  }}
                  placeholder="Ej: 101"
                  type="number"
                  value={code}
                />
                {errors.code && <FieldError>{errors.code}</FieldError>}
              </Field>

              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="program-name">Nombre</FieldLabel>
                <Input
                  aria-invalid={!!errors.name}
                  autoComplete="off"
                  disabled={isSubmitting}
                  id="program-name"
                  name="name"
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name)
                      setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Ej: Programa de Trabajo en Altura"
                  value={name}
                />
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button
                disabled={isSubmitting}
                onClick={() => setIsOpen(false)}
                type="button"
                variant="outline"
              >
                Cancelar
              </Button>
              <Button disabled={isSubmitting} type="submit">
                {isSubmitting ? (
                  <>
                    <IconLoader
                      className="animate-spin"
                      data-icon="inline-start"
                    />
                    Guardando...
                  </>
                ) : (
                  "Guardar"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmación de Eliminación */}
      <Dialog
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingItem(null);
        }}
        open={!!deletingItem}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogDescription>
              ¿Está seguro de que desea eliminar el programa "
              {deletingItem?.name}" (Código: {deletingItem?.code})? Esta acción
              no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              disabled={isDeleting}
              onClick={() => setDeletingItem(null)}
              type="button"
              variant="outline"
            >
              Cancelar
            </Button>
            <Button
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              type="button"
              variant="destructive"
            >
              {isDeleting ? (
                <>
                  <IconLoader
                    className="animate-spin"
                    data-icon="inline-start"
                  />
                  Eliminando...
                </>
              ) : (
                "Eliminar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
