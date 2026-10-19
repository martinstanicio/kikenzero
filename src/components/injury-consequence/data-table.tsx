"use client";

import { IconLoader, IconPlus } from "@tabler/icons-react";
import { useTable } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  createInjuryConsequence,
  deleteInjuryConsequence,
  updateInjuryConsequence,
} from "@/actions/injury-consequence";
import { createColumns } from "@/components/injury-consequence/columns";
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
import type { InjuryConsequence } from "@/generated/prisma/client";
import { type DataTableProps, dataTableFeatures } from "@/lib/data-table";

export function DataTable({ initialData }: DataTableProps<InjuryConsequence>) {
  const router = useRouter();
  const [data, setData] = useState<InjuryConsequence[]>(initialData);
  const [globalFilter, setGlobalFilter] = useState("");

  const [isOpen, setIsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InjuryConsequence | null>(
    null,
  );
  const [deletingItem, setDeletingItem] = useState<InjuryConsequence | null>(
    null,
  );

  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setDescription("");
    setError(null);
    setIsOpen(true);
  };

  const handleOpenEdit = useCallback((item: InjuryConsequence) => {
    setEditingItem(item);
    setDescription(item.description);
    setError(null);
    setIsOpen(true);
  }, []);

  const handleOpenDelete = useCallback((item: InjuryConsequence) => {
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
    const trimmedDescription = description.trim();

    if (!trimmedDescription) {
      setError("La descripción es obligatoria.");

      return;
    }

    if (trimmedDescription.length > 255) {
      setError("La descripción no puede superar los 255 caracteres.");

      return;
    }

    setIsSubmitting(true);
    setError(null);

    if (editingItem) {
      const result = await updateInjuryConsequence(editingItem.id, {
        description: trimmedDescription,
      });

      setIsSubmitting(false);

      if (result.success) {
        setData((prev) =>
          prev.map((item) => (item.id === editingItem.id ? result.data : item)),
        );
        toast.success("Consecuencia / lesión actualizada con éxito.");
        setIsOpen(false);
        router.refresh();
      } else {
        const errorMsg = result.data.message || "Error al actualizar.";
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } else {
      const result = await createInjuryConsequence({
        description: trimmedDescription,
      });

      setIsSubmitting(false);

      if (result.success) {
        setData((prev) => [...prev, result.data]);
        toast.success("Consecuencia / lesión creada con éxito.");
        setIsOpen(false);
        router.refresh();
      } else {
        const errorMsg = result.data.message || "Error al crear.";
        setError(errorMsg);
        toast.error(errorMsg);
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;

    setIsDeleting(true);
    const result = await deleteInjuryConsequence(deletingItem.id);
    setIsDeleting(false);

    if (result.success) {
      setData((prev) => prev.filter((item) => item.id !== deletingItem.id));
      toast.success("Consecuencia / lesión eliminada con éxito.");
      setDeletingItem(null);
      router.refresh();
    } else
      toast.error(
        result.data.message || "Error al eliminar la consecuencia / lesión.",
      );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Input
          autoFocus
          className="max-w-sm"
          onChange={(event) => setGlobalFilter(event.target.value)}
          placeholder="Buscar por descripción o ID..."
          value={globalFilter}
        />
        <Button onClick={handleOpenCreate} type="button">
          <IconPlus data-icon="inline-start" />
          Crear Consecuencia / Lesión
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
                ? "Modificar Consecuencia / Lesión"
                : "Crear Consecuencia / Lesión"}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Modifique los datos de la consecuencia / lesión."
                : "Complete el campo para registrar una nueva consecuencia / lesión."}
            </DialogDescription>
          </DialogHeader>

          <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <FieldGroup>
              <Field data-invalid={!!error}>
                <FieldLabel htmlFor="injury-description">
                  Descripción
                </FieldLabel>
                <Input
                  aria-invalid={!!error}
                  autoComplete="off"
                  disabled={isSubmitting}
                  id="injury-description"
                  name="description"
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ej: Fractura o traumatismo grave"
                  value={description}
                />
                {error && <FieldError>{error}</FieldError>}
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
              ¿Está seguro de que desea eliminar la consecuencia / lesión "
              {deletingItem?.description}"? Esta acción no se puede deshacer.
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
