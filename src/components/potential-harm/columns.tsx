import { createColumnHelper } from "@tanstack/react-table";

import type { PotentialHarm } from "@/generated/prisma/client";
import {
  type ActionsColumnProps,
  type DataTableFeatures,
  createActionsColumn,
} from "@/lib/data-table";

export type ColumnsProps = ActionsColumnProps<PotentialHarm>;

const columnHelper = createColumnHelper<DataTableFeatures, PotentialHarm>();

export const createColumns = ({ onEdit, onDelete }: ColumnsProps) =>
  columnHelper.columns([
    columnHelper.accessor("id", { header: "ID" }),
    columnHelper.accessor("description", { header: "Descripción" }),
    createActionsColumn<PotentialHarm>({ onEdit, onDelete }),
  ]);
