"use client";

import {
  IconCheck,
  IconEyeSearch,
  IconLoader,
  IconPlus,
  IconSearch,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import Fuse from "fuse.js";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { QuickObservationCard } from "@/components/quick-observation/quick-observation-card";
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
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";
import { formatQuickObservationCode } from "@/modules/quick-observation/util";

const ITEMS_PER_PAGE = 9;

type QuickObservationListProps = {
  canCreate: boolean;
  canReview: boolean;
  quickObservations: QuickObservationWithDetails[];
};

export function QuickObservationList({
  canCreate,
  canReview,
  quickObservations,
}: QuickObservationListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const search = searchQuery.trim();

  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(() => {
    const statusParam = searchParams.get("status");

    return statusParam ? statusParam.split(",").filter(Boolean) : [];
  });

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");

    const statusParam = searchParams.get("status");
    setSelectedStatuses(statusParam ? statusParam.split(",").filter(Boolean) : []);
  }, [searchParams]);

  const statusFilteredObservations = useMemo(() => {
    if (!canReview || selectedStatuses.length === 0) return quickObservations;

    return quickObservations.filter((observation) => selectedStatuses.includes(observation.status));
  }, [canReview, quickObservations, selectedStatuses]);

  const fuse = useMemo(
    () =>
      new Fuse(statusFilteredObservations, {
        keys: [
          "area",
          { name: "code", getFn: (observation) => formatQuickObservationCode(observation.id) },
          "creator.name",
          "department.name",
          "description",
          "potentialHarms.description",
        ],
        ignoreLocation: true,
        threshold: 0.2,
      }),
    [statusFilteredObservations],
  );

  const filteredQuickObservations = useMemo(() => {
    if (!search) return statusFilteredObservations;

    if (/^obs-?\d+$/i.test(search)) {
      const normalizedCode = search.toLowerCase().replace(/^obs(\d+)$/, "obs-$1");

      return statusFilteredObservations.filter(
        (observation) =>
          formatQuickObservationCode(observation.id).toLowerCase() === normalizedCode,
      );
    }

    return fuse.search(search).map((result) => result.item);
  }, [fuse, search, statusFilteredObservations]);

  const page = Number(searchParams.get("page") || "1");
  const totalPages = Math.ceil(filteredQuickObservations.length / ITEMS_PER_PAGE);
  const currentPage = isNaN(page) || totalPages === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedQuickObservations = filteredQuickObservations.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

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

  const handleStatusChange = (values: string[]) => {
    setSelectedStatuses(values);

    const params = new URLSearchParams(searchParams.toString());

    if (values.length > 0) params.set("status", values.join(","));
    else params.delete("status");

    params.delete("page");

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const hasActiveFilters = Boolean(search) || (canReview && selectedStatuses.length > 0);

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedStatuses([]);

    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.delete("status");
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
      <div className="flex justify-between gap-4 max-sm:flex-col">
        <div className="flex w-full gap-4 max-sm:flex-col">
          <InputGroup className="sm:max-w-sm">
            <InputGroupInput
              onChange={handleSearchChange}
              placeholder="Buscar observaciones..."
              type="search"
              value={searchQuery}
            />
            <InputGroupAddon>
              <IconSearch />
            </InputGroupAddon>
          </InputGroup>

          {canReview && (
            <ToggleGroup
              className="max-sm:w-full"
              multiple
              onValueChange={handleStatusChange}
              value={selectedStatuses}
            >
              <ToggleGroupItem
                aria-label="Filtrar por pendientes"
                className="max-sm:flex-1"
                value="pendiente"
                variant="warning"
              >
                <IconLoader />
                <span className="max-sm:sr-only">Pendientes</span>
              </ToggleGroupItem>
              <ToggleGroupItem
                aria-label="Filtrar por aprobadas"
                className="max-sm:flex-1"
                value="aprobado"
                variant="success"
              >
                <IconCheck />
                <span className="max-sm:sr-only">Aprobadas</span>
              </ToggleGroupItem>
              <ToggleGroupItem
                aria-label="Filtrar por rechazadas"
                className="max-sm:flex-1"
                value="rechazado"
                variant="destructive"
              >
                <IconX />
                <span className="max-sm:sr-only">Rechazadas</span>
              </ToggleGroupItem>
            </ToggleGroup>
          )}

          {hasActiveFilters && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label="Limpiar filtros"
                    className="max-sm:w-full"
                    onClick={handleClearFilters}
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
            render={<Link href="/observaciones-rapidas/nueva" />}
          >
            <IconPlus />
            <span>Nueva observación</span>
          </Button>
        )}
      </div>

      {filteredQuickObservations.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <IconStack>
              <IconEyeSearch />
            </IconStack>
            <EmptyTitle>
              {hasActiveFilters
                ? "No se encontraron observaciones"
                : "No hay observaciones reportadas"}
            </EmptyTitle>
            <EmptyDescription>
              {hasActiveFilters
                ? "No se encontraron observaciones que coincidan con los filtros aplicados."
                : "Actualmente no existen observaciones registradas en el sistema."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {paginatedQuickObservations.map((observation) => (
              <QuickObservationCard
                canReview={canReview}
                key={observation.id}
                observation={observation}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination className="mt-2">
              <PaginationContent>
                {currentPage > 1 && (
                  <PaginationItem>
                    <PaginationPrevious href={getPageUrl(currentPage - 1)} />
                  </PaginationItem>
                )}

                {getPageNumbers().map((pageNumber, index) => {
                  if (pageNumber === "ellipsis") {
                    return (
                      <PaginationItem key={`ellipsis-${index}`}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }

                  return (
                    <PaginationItem key={`page-${pageNumber}`}>
                      <PaginationLink
                        href={getPageUrl(pageNumber)}
                        isActive={currentPage === pageNumber}
                      >
                        {pageNumber}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                {currentPage < totalPages && (
                  <PaginationItem>
                    <PaginationNext href={getPageUrl(currentPage + 1)} />
                  </PaginationItem>
                )}
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}
