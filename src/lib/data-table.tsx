import { IconPencil, IconTrash } from "@tabler/icons-react";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  type RowData,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";

export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});

export type DataTableFeatures = typeof dataTableFeatures;

export interface DataTableProps<T extends RowData> {
  initialData: T[];
}

export interface ActionsColumnProps<TData extends RowData> {
  onEdit: (item: TData) => void;
  onDelete: (item: TData) => void;
}

export function createActionsColumn<TData extends RowData>({
  onEdit,
  onDelete,
}: ActionsColumnProps<TData>) {
  const columnHelper = createColumnHelper<DataTableFeatures, TData>();

  return columnHelper.display({
    id: "actions",
    header: () => <div className="text-right">Acciones</div>,
    cell: ({ row }) => (
      <div className="flex items-center justify-end gap-2">
        <Button
          onClick={() => onEdit(row.original)}
          size="sm"
          type="button"
          variant="outline"
        >
          <IconPencil data-icon="inline-start" />
          Modificar
        </Button>
        <Button
          onClick={() => onDelete(row.original)}
          size="sm"
          type="button"
          variant="destructive"
        >
          <IconTrash data-icon="inline-start" />
          Eliminar
        </Button>
      </div>
    ),
  });
}
