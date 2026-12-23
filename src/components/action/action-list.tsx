"use client";

import { IconChecklist, IconPlus, IconSearch, IconTrash } from "@tabler/icons-react";
import Fuse from "fuse.js";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ActionCard } from "@/components/action/action-card";
import { IconStack } from "@/components/reui/icon-stack";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  actionStatusVariants,
  formatActionCode,
  isActionOverdue,
} from "@/modules/action/presentation";
import type { ActionListItem } from "@/modules/action/types";

const ITEMS_PER_PAGE = 9;

const filters = [
  { value: "abierta", label: "Abiertas", variant: actionStatusVariants.abierta },
  { value: "en_revision", label: "En revisión", variant: actionStatusVariants.en_revision },
  { value: "aprobada", label: "Aprobadas", variant: actionStatusVariants.aprobada },
  { value: "rechazada", label: "Rechazadas", variant: actionStatusVariants.rechazada },
  { value: "vencida", label: "Vencidas", variant: "destructive" },
  { value: "mis_acciones", label: "Mis acciones", variant: "default" },
] as const;

type ActionListProps = {
  actions: ActionListItem[];
  canCreate: boolean;
  currentUserId: number;
};

export function ActionList({ actions, canCreate, currentUserId }: ActionListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const search = searchQuery.trim();

  const [selectedFilters, setSelectedFilters] = useState<string[]>(() => {
    const filterParam = searchParams.get("filters");

    return filterParam ? filterParam.split(",").filter(Boolean) : [];
  });

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");

    const filterParam = searchParams.get("filters");
    setSelectedFilters(filterParam ? filterParam.split(",").filter(Boolean) : []);
  }, [searchParams]);

  const statusAndOwnerFilteredActions = useMemo(() => {
    const states = selectedFilters.filter(
      (filter) => filter !== "mis_acciones" && filter !== "vencida",
    );
    const onlyOverdue = selectedFilters.includes("vencida");
    const assignedToMe = selectedFilters.includes("mis_acciones");

    return actions.filter((action) => {
      if (states.length > 0 && !states.includes(action.state)) return false;

      if (onlyOverdue && !isActionOverdue(action.state, action.dueDate)) return false;

      if (
        assignedToMe &&
        !action.responsibles.some((responsible) => responsible.id === currentUserId)
      ) {
        return false;
      }

      return true;
    });
  }, [actions, currentUserId, selectedFilters]);

  const fuse = useMemo(
    () =>
      new Fuse(statusAndOwnerFilteredActions, {
        keys: [
          { name: "code", getFn: (action) => formatActionCode(action.id) },
          "description",
          "responsibles.name",
        ],
        ignoreLocation: true,
        threshold: 0.2,
      }),
    [statusAndOwnerFilteredActions],
  );

  const filteredActions = useMemo(() => {
    if (!search) return statusAndOwnerFilteredActions;

    return fuse.search(search).map((result) => result.item);
  }, [fuse, search, statusAndOwnerFilteredActions]);

  const page = Number(searchParams.get("page") || "1");
  const totalPages = Math.ceil(filteredActions.length / ITEMS_PER_PAGE);
  const currentPage = isNaN(page) || totalPages === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedActions = filteredActions.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchQuery(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value.trim()) params.set("search", value);
    else params.delete("search");

    params.delete("page");

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const handleFilterChange = (values: string[]) => {
    setSelectedFilters(values);

    const params = new URLSearchParams(searchParams.toString());

    if (values.length > 0) params.set("filters", values.join(","));
    else params.delete("filters");

    params.delete("page");

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const hasActiveFilters = Boolean(search) || selectedFilters.length > 0;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedFilters([]);

    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.delete("filters");
    params.delete("page");

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const getPageUrl = (pageNumber: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", pageNumber.toString());

    return `?${params.toString()}`;
  };

  const getPageNumbers = (): (number | "ellipsis")[] => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);

    const pages: (number | "ellipsis")[] = [1];

    if (currentPage > 3) pages.push("ellipsis");

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) pages.push(i);

    if (currentPage < totalPages - 2) pages.push("ellipsis");

    pages.push(totalPages);

    return pages;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
          <InputGroup className="sm:max-w-sm">
            <InputGroupInput
              aria-label="Buscar acciones"
              onChange={handleSearchChange}
              placeholder="Buscar acciones..."
              type="search"
              value={searchQuery}
            />
            <InputGroupAddon>
              <IconSearch />
            </InputGroupAddon>
          </InputGroup>

          <ToggleGroup
            className="flex-wrap"
            multiple
            onValueChange={handleFilterChange}
            value={selectedFilters}
          >
            {filters.map((filter) => (
              <ToggleGroupItem
                aria-label={`Filtrar: ${filter.label}`}
                key={filter.value}
                value={filter.value}
                variant={filter.variant}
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
            <IconStack>
              <IconChecklist />
            </IconStack>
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
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedActions.map((action) => (
              <ActionCard action={action} key={action.id} />
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    aria-disabled={currentPage <= 1}
                    className={currentPage <= 1 ? "pointer-events-none opacity-50" : undefined}
                    href={getPageUrl(currentPage - 1)}
                    tabIndex={currentPage <= 1 ? -1 : undefined}
                  />
                </PaginationItem>

                {getPageNumbers().map((pageNumber, index) => (
                  <PaginationItem key={pageNumber === "ellipsis" ? `ellipsis-${index}` : pageNumber}>
                    {pageNumber === "ellipsis" ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        href={getPageUrl(pageNumber)}
                        isActive={currentPage === pageNumber}
                      >
                        {pageNumber}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    aria-disabled={currentPage >= totalPages}
                    className={
                      currentPage >= totalPages ? "pointer-events-none opacity-50" : undefined
                    }
                    href={getPageUrl(currentPage + 1)}
                    tabIndex={currentPage >= totalPages ? -1 : undefined}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}
