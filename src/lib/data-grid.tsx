import { IconPencil, IconTrash } from "@tabler/icons-react";
import {
  type RowData,
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";

import { DataGridActionButton } from "@/components/data-grid-action-button";

export const dataGridFeatures = tableFeatures({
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

export type DataGridFeatures = typeof dataGridFeatures;

export type DataGridProps<T extends RowData> = {
  initialData: T[];
};

export type ActionsColumnProps<TData extends RowData> = {
  onEdit: (item: TData) => void;
  onDelete: (item: TData) => void;
};

export function createActionsColumn<TData extends RowData>({
  onEdit,
  onDelete,
}: ActionsColumnProps<TData>) {
  const columnHelper = createColumnHelper<DataGridFeatures, TData>();

  return columnHelper.display({
    id: "actions",
    header: () => <div className="text-right">Acciones</div>,
    cell: ({ row }) => (
      <div className="flex items-center justify-end gap-2">
        <DataGridActionButton
          icon={IconPencil}
          onClick={() => onEdit(row.original)}
          variant="outline"
        >
          Modificar
        </DataGridActionButton>

        <DataGridActionButton
          icon={IconTrash}
          onClick={() => onDelete(row.original)}
          variant="destructive"
        >
          Eliminar
        </DataGridActionButton>
      </div>
    ),
  });
}
