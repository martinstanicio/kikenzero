"use client";

import { IconInboxOff, IconPlus, IconSearch, IconTrash } from "@tabler/icons-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ActionCard } from "@/components/action/action-card";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ActionListItem } from "@/modules/action/types";

const filters = [
  { value: "abierta", label: "Abiertas" },
  { value: "en_revision", label: "En revisión" },
  { value: "aprobada", label: "Aprobadas" },
  { value: "rechazada", label: "Rechazadas" },
  { value: "mis_acciones", label: "Mis acciones" },
] as const;

type ActionListProps = {
  actions: ActionListItem[];
  canCreate: boolean;
  currentUserId: number;
};

export function ActionList({ actions, canCreate, currentUserId }: ActionListProps) {
  const [search, setSearch] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

  const filteredActions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const states = selectedFilters.filter((filter) => filter !== "mis_acciones");
    const assignedToMe = selectedFilters.includes("mis_acciones");

    return actions.filter((action) => {
      const version = action.versions[0];
      const state = action.states[0]?.state;

      if (!version || !state) return false;

      if (states.length > 0 && !states.includes(state)) return false;

      if (
        assignedToMe &&
        !version.responsibles.some((responsible) => responsible.id === currentUserId)
      ) {
        return false;
      }

      if (!query) return true;

      return [action.code, version.description]
        .concat(version.responsibles.map((responsible) => responsible.name))
        .some((value) => value.toLocaleLowerCase().includes(query));
    });
  }, [actions, currentUserId, search, selectedFilters]);

  const hasActiveFilters = Boolean(search.trim()) || selectedFilters.length > 0;

  const clearFilters = () => {
    setSearch("");
    setSelectedFilters([]);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
          <InputGroup className="sm:max-w-sm">
            <InputGroupInput
              aria-label="Buscar acciones"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar acciones..."
              type="search"
              value={search}
            />
            <InputGroupAddon>
              <IconSearch />
            </InputGroupAddon>
          </InputGroup>

          <ToggleGroup
            className="flex-wrap"
            multiple
            onValueChange={setSelectedFilters}
            value={selectedFilters}
          >
            {filters.map((filter) => (
              <ToggleGroupItem
                aria-label={`Filtrar: ${filter.label}`}
                key={filter.value}
                value={filter.value}
                variant="outline"
              >
                {filter.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          {hasActiveFilters && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label="Limpiar filtros"
                    onClick={clearFilters}
                    size="icon"
                    variant="destructive"
                  >
                    <IconTrash />
                  </Button>
                }
              />
              <TooltipContent>Limpiar filtros</TooltipContent>
            </Tooltip>
          )}
        </div>

        {canCreate && (
          <Button
            className="max-sm:w-full"
            nativeButton={false}
            render={<Link href="/acciones/nueva" />}
          >
            <IconPlus data-icon="inline-start" />
            <span>Nueva acción</span>
          </Button>
        )}
      </div>

      {filteredActions.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconInboxOff />
            </EmptyMedia>
            <EmptyTitle>
              {hasActiveFilters ? "No se encontraron acciones" : "No hay acciones registradas"}
            </EmptyTitle>
            <EmptyDescription>
              {hasActiveFilters
                ? "No hay acciones que coincidan con los filtros aplicados."
                : "Actualmente no existen acciones visibles para este usuario."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredActions.map((action) => (
            <ActionCard action={action} key={action.id} />
          ))}
        </div>
      )}
    </div>
  );
}
