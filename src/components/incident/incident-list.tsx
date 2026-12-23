"use client";

import { IconFall, IconPlus, IconSearch, IconTrash } from "@tabler/icons-react";
import Fuse from "fuse.js";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { IncidentCard } from "@/components/incident/incident-card";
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
import type { IncidentWithCreatorDepartmentInvolvedPeopleSeverity } from "@/modules/incident/types";
import type { SeverityWithCount } from "@/modules/severity/types";

const ITEMS_PER_PAGE = 9;

type IncidentListProps = {
  canCreate: boolean;
  incidents: IncidentWithCreatorDepartmentInvolvedPeopleSeverity[];
  severities: SeverityWithCount[];
};

export function IncidentList({ canCreate, incidents, severities }: IncidentListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const search = searchQuery.trim();

  const [selectedSeverities, setSelectedSeverities] = useState<string[]>(() => {
    const severityParam = searchParams.get("severity");

    return severityParam ? severityParam.split(",").filter(Boolean) : [];
  });

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");

    const severityParam = searchParams.get("severity");
    setSelectedSeverities(severityParam ? severityParam.split(",").filter(Boolean) : []);
  }, [searchParams]);

  const availableSeverities = useMemo(
    () =>
      severities.filter(
        (severity) => severity.active || incidents.some((i) => i.severityId === severity.id),
      ),
    [incidents, severities],
  );

  const severityFilteredIncidents = useMemo(() => {
    if (selectedSeverities.length === 0) return incidents;

    return incidents.filter(
      (incident) => incident.severity && selectedSeverities.includes(incident.severity.code),
    );
  }, [incidents, selectedSeverities]);

  const fuse = useMemo(
    () =>
      new Fuse(severityFilteredIncidents, {
        keys: [
          "area",
          "code",
          "department.name",
          "description",
          "involvedEmployees.name",
          "involvedExternalPeople.name",
          "severity.code",
          "severity.name",
          "updater.name",
        ],
        ignoreLocation: true,
        threshold: 0.2,
      }),
    [severityFilteredIncidents],
  );

  const filteredIncidents = useMemo(() => {
    if (!search) return severityFilteredIncidents;

    return fuse.search(search).map((result) => result.item);
  }, [fuse, search, severityFilteredIncidents]);

  const page = Number(searchParams.get("page") || "1");
  const totalPages = Math.ceil(filteredIncidents.length / ITEMS_PER_PAGE);
  const currentPage = isNaN(page) || totalPages === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedIncidents = filteredIncidents.slice(startIndex, startIndex + ITEMS_PER_PAGE);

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

  const handleSeverityChange = (values: string[]) => {
    setSelectedSeverities(values);

    const params = new URLSearchParams(searchParams.toString());

    if (values.length > 0) params.set("severity", values.join(","));
    else params.delete("severity");

    params.delete("page");

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const hasActiveFilters = Boolean(search) || selectedSeverities.length > 0;

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedSeverities([]);

    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.delete("severity");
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
        <div className="flex w-full flex-wrap gap-4">
          <InputGroup className="sm:max-w-sm">
            <InputGroupInput
              onChange={handleSearchChange}
              placeholder="Buscar incidentes..."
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
            onValueChange={handleSeverityChange}
            value={selectedSeverities}
          >
            {availableSeverities.map((severity) => (
              <ToggleGroupItem
                aria-label={`Filtrar por ${severity.name}`}
                className="grow"
                key={severity.id}
                value={severity.code}
                variant={severity.color as React.ComponentProps<typeof ToggleGroupItem>["variant"]}
              >
                <span>{severity.code}</span>
              </ToggleGroupItem>
            ))}

            {hasActiveFilters && (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      aria-label="Limpiar filtros"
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
          </ToggleGroup>
        </div>

        {canCreate && (
          <Button
            className="max-sm:w-full"
            nativeButton={false}
            render={<Link href="/incidentes/nuevo" />}
          >
            <IconPlus />
            <span>Nuevo incidente</span>
          </Button>
        )}
      </div>

      {filteredIncidents.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <IconStack>
              <IconFall />
            </IconStack>
            <EmptyTitle>
              {search || selectedSeverities.length > 0
                ? "No se encontraron incidentes"
                : "No hay incidentes reportados"}
            </EmptyTitle>
            <EmptyDescription>
              {search || selectedSeverities.length > 0
                ? "No se encontraron incidentes que coincidan con los filtros aplicados."
                : "Actualmente no existen incidentes registrados en el sistema."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedIncidents.map((incident) => (
              <IncidentCard key={incident.id} incident={incident} />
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
