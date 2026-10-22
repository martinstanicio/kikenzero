import { createColumnHelper } from "@tanstack/react-table";

import type { CorporateSafetyProgram } from "@/generated/prisma/client";
import {
  type ActionsColumnProps,
  type DataTableFeatures,
  createActionsColumn,
} from "@/lib/data-table";

export type ColumnsProps = ActionsColumnProps<CorporateSafetyProgram>;

const columnHelper = createColumnHelper<DataTableFeatures, CorporateSafetyProgram>();

export const createColumns = ({ onEdit, onDelete }: ColumnsProps) =>
  columnHelper.columns([
    columnHelper.accessor("id", { header: "ID" }),
    columnHelper.accessor("code", { header: "Código" }),
    columnHelper.accessor("name", { header: "Nombre" }),
    createActionsColumn<CorporateSafetyProgram>({ onEdit, onDelete }),
  ]);
