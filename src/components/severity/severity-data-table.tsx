"use client";

import { useMemo } from "react";

import { CatalogDataTable, type CatalogFieldConfig } from "@/components/catalog-data-table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createSeverity } from "@/modules/severity/actions/create";
import { deactivateSeverity } from "@/modules/severity/actions/deactivate";
import { deleteSeverity } from "@/modules/severity/actions/delete";
import { reactivateSeverity } from "@/modules/severity/actions/reactivate";
import { updateSeverity } from "@/modules/severity/actions/update";
import type { SeverityForm, SeverityWithCount } from "@/modules/severity/types";

const COLOR_OPTIONS = [
  { label: "Catastrófico", value: "catastrophic" },
  { label: "Crítico", value: "critical" },
  { label: "Moderado", value: "moderate" },
  { label: "Advertencia", value: "warning" },
] as const;

type BadgeVariant = React.ComponentProps<typeof Badge>["variant"];

export type SeverityDataTableProps = {
  initialData: SeverityWithCount[];
  canCreate?: boolean;
  canUpdate?: boolean;
  canDeactivate?: boolean;
  canReactivate?: boolean;
  canDelete?: boolean;
};

const SEVERITY_FIELDS: CatalogFieldConfig<keyof SeverityForm & string>[] = [
  {
    name: "code",
    label: "Código",
    placeholder: "Ej: FATAL, D1, NM",
    required: true,
    maxLength: 10,
    monospace: true,
    uppercase: true,
  },
  {
    name: "name",
    label: "Nombre",
    placeholder: "Ej: Accidente con un día perdido",
    required: true,
    maxLength: 255,
  },
  {
    name: "color",
    label: "Color / Nivel",
    type: "custom",
    required: true,
    defaultValue: "catastrophic",
    renderCell: (value) => {
      const color = typeof value === "string" ? value : "";

      return <Badge variant={(color as BadgeVariant) || "default"}>{color}</Badge>;
    },
    renderField: ({ id, value, onChange, disabled }) => {
      const color = typeof value === "string" ? value : "catastrophic";

      return (
        <Select
          disabled={disabled}
          onValueChange={(val) => {
            if (val) onChange(val);
          }}
          value={color}
        >
          <SelectTrigger className="w-full" id={id}>
            <SelectValue placeholder="Seleccione un color...">
              {(val) => {
                const opt = COLOR_OPTIONS.find((o) => o.value === val);

                return opt ? (
                  <div className="flex items-center gap-2">
                    <Badge variant={(val as BadgeVariant) || "default"}>{val}</Badge>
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
                  <Badge variant={(opt.value as BadgeVariant) || "default"}>{opt.value}</Badge>
                  <span>{opt.label}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    },
  },
];

export function SeverityDataTable({
  initialData,
  canCreate = true,
  canUpdate = true,
  canDeactivate = true,
  canReactivate = true,
  canDelete = true,
}: SeverityDataTableProps) {
  const mappedData = useMemo(
    () =>
      initialData.map((item) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        color: item.color,
        active: item.active,
        usageCount: item._count?.incidents ?? 0,
      })),
    [initialData],
  );

  return (
    <CatalogDataTable<SeverityForm>
      canCreate={canCreate}
      canDeactivate={canDeactivate}
      canDelete={canDelete}
      canReactivate={canReactivate}
      canUpdate={canUpdate}
      createAction={createSeverity}
      deactivateAction={deactivateSeverity}
      deleteAction={deleteSeverity}
      entityLabel={{
        singular: "severidad",
        article: "la",
        newButton: "Nueva severidad",
        usageSingular: "incidente",
        usagePlural: "incidentes",
      }}
      fields={SEVERITY_FIELDS}
      initialData={mappedData}
      primaryField="name"
      reactivateAction={reactivateSeverity}
      updateAction={updateSeverity}
    />
  );
}
