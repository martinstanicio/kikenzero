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
import { DataTableActionButton } from "@/components/data-table-action-button";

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
        <DataTableActionButton
          icon={IconPencil}
          onClick={() => onEdit(row.original)}
          variant="outline"
        >
          Modificar
        </DataTableActionButton>

        <DataTableActionButton
          icon={IconTrash}
          onClick={() => onDelete(row.original)}
          variant="destructive"
        >
          Eliminar
        </DataTableActionButton>
      </div>
    ),
  });
}
