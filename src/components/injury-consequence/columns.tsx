import { createColumnHelper } from "@tanstack/react-table";

import type { InjuryConsequence } from "@/generated/prisma/client";
import {
  type ActionsColumnProps,
  createActionsColumn,
  type DataTableFeatures,
} from "@/lib/data-table";

export type ColumnsProps = ActionsColumnProps<InjuryConsequence>;

const columnHelper = createColumnHelper<DataTableFeatures, InjuryConsequence>();

export const createColumns = ({ onEdit, onDelete }: ColumnsProps) =>
  columnHelper.columns([
    columnHelper.accessor("id", { header: "ID" }),
    columnHelper.accessor("description", { header: "Descripción" }),
    createActionsColumn<InjuryConsequence>({ onEdit, onDelete }),
  ]);
