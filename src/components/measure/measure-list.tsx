"use client";

import { IconInbox, IconPlus, IconSearch } from "@tabler/icons-react";
import { cn } from "cn";
import { useMemo, useState } from "react";
import { MeasureCard } from "@/components/measure/measure-card";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import type { Measure } from "@/generated/prisma/client";

export type MeasureListProps = React.ComponentProps<"div"> & {
  initialData: Measure[];
};

export function MeasureList({
  className,
  initialData,
  ...props
}: MeasureListProps) {
  const [search, setSearch] = useState("");

  const filteredMeasures = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return initialData;

    return initialData.filter(
      (m) =>
        m.name.toLowerCase().includes(term) ||
        m.responsible.toLowerCase().includes(term) ||
        Boolean(m.description?.toLowerCase().includes(term)),
    );
  }, [initialData, search]);

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <InputGroup className="w-full sm:max-w-sm">
          <InputGroupAddon align="inline-start">
            <IconSearch />
          </InputGroupAddon>
          <InputGroupInput
            autoFocus
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o responsable..."
            value={search}
          />
        </InputGroup>

        <Button>
          <IconPlus />
          <span>Nueva medida</span>
        </Button>
      </div>

      {filteredMeasures.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredMeasures.map((measure) => (
            <MeasureCard key={measure.id} measure={measure} />
          ))}
        </div>
      ) : (
        <div className="fade-in-50 flex min-h-75 animate-in flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-muted/60 text-muted-foreground">
            {search ? (
              <IconSearch className="size-6" />
            ) : (
              <IconInbox className="size-6" />
            )}
          </div>
          <h3 className="mt-4 font-semibold text-base">
            No se encontraron medidas
          </h3>
          <p className="mt-1 max-w-sm text-muted-foreground text-sm">
            {search
              ? `No hay medidas que coincidan con "${search}". Intenta con otro término de búsqueda.`
              : "Aún no se han registrado medidas en el sistema."}
          </p>
        </div>
      )}
    </div>
  );
}
