"use client";

import { IconInbox, IconPlus, IconSearch } from "@tabler/icons-react";
import { cn } from "cn";
import { useMemo, useState } from "react";
import { ProcessCard } from "@/components/process/process-card";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import type { Process } from "@/generated/prisma/client";

export type ProcessListProps = React.ComponentProps<"div"> & {
  initialData: Process[];
};

export function ProcessList({
  className,
  initialData,
  ...props
}: ProcessListProps) {
  const [search, setSearch] = useState("");

  const filteredProcesses = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return initialData;

    return initialData.filter(
      (proc) =>
        proc.code.toLowerCase().includes(term) ||
        proc.name.toLowerCase().includes(term),
    );
  }, [initialData, search]);

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div
        className={cn(
          "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
          className,
        )}
        {...props}
      >
        <InputGroup className="w-full sm:max-w-sm">
          <InputGroupAddon align="inline-start">
            <IconSearch />
          </InputGroupAddon>
          <InputGroupInput
            autoFocus
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código o nombre..."
            value={search}
          />
        </InputGroup>

        <Button>
          <IconPlus />
          <span>Nuevo proceso</span>
        </Button>
      </div>

      {filteredProcesses.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProcesses.map((process) => (
            <ProcessCard key={process.id} process={process} />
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
            No se encontraron procesos
          </h3>
          <p className="mt-1 max-w-sm text-muted-foreground text-sm">
            {search
              ? `No hay procesos que coincidan con "${search}". Intenta con otro término de búsqueda.`
              : "Aún no se han registrado procesos en el sistema."}
          </p>
        </div>
      )}
    </div>
  );
}
