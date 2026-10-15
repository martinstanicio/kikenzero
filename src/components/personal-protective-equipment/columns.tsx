import { createColumnHelper } from "@tanstack/react-table";
import type { PersonalProtectiveEquipment } from "@/generated/prisma/client";
import {
  type ActionsColumnProps,
  createActionsColumn,
  type DataTableFeatures,
} from "@/lib/data-table";

export type ColumnsProps = ActionsColumnProps<PersonalProtectiveEquipment>;

const columnHelper = createColumnHelper<
  DataTableFeatures,
  PersonalProtectiveEquipment
>();

export const createColumns = ({ onEdit, onDelete }: ColumnsProps) =>
  columnHelper.columns([
    columnHelper.accessor("id", { header: "ID" }),
    columnHelper.accessor("name", { header: "Nombre" }),
    createActionsColumn<PersonalProtectiveEquipment>({ onEdit, onDelete }),
  ]);
