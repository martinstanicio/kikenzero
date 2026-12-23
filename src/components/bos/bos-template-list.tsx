"use client";

import { IconClipboardCheck, IconPlus, IconSearch, IconTrash } from "@tabler/icons-react";
import Fuse from "fuse.js";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { BosTemplateCard } from "@/components/bos/bos-template-card";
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
import type { BosTemplateListItem } from "@/modules/bos-template/types";
import { formatBosTemplateCode } from "@/modules/bos-template/util";

const ITEMS_PER_PAGE = 9;

type BosTemplateListProps = {
  canCreate: boolean;
  canManage: boolean;
  templates: BosTemplateListItem[];
};

export function BosTemplateList({ canCreate, canManage, templates }: BosTemplateListProps) {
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

  const statusFiltered = useMemo(() => {
    if (!canManage || selectedStatuses.length === 0) return templates;

    return templates.filter((template) =>
      selectedStatuses.includes(template.active ? "activa" : "inactiva"),
    );
  }, [canManage, selectedStatuses, templates]);

  const fuse = useMemo(
    () =>
      new Fuse(statusFiltered, {
        keys: [
          { name: "code", getFn: (template) => formatBosTemplateCode(template.id) },
          "title",
          "description",
          "items.criticalBehavior",
          "updater.name",
        ],
        ignoreLocation: true,
        threshold: 0.2,
      }),
    [statusFiltered],
  );

  const filteredTemplates = useMemo(() => {
    if (!search) return statusFiltered;

    return fuse.search(search).map((result) => result.item);
  }, [fuse, search, statusFiltered]);

  const page = Number(searchParams.get("page") || "1");
  const totalPages = Math.ceil(filteredTemplates.length / ITEMS_PER_PAGE);
  const currentPage = isNaN(page) || totalPages === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedTemplates = filteredTemplates.slice(startIndex, startIndex + ITEMS_PER_PAGE);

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

  const hasActiveFilters = Boolean(search) || selectedStatuses.length > 0;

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
        <div className="flex w-full flex-wrap gap-4">
          <InputGroup className="sm:max-w-sm">
            <InputGroupInput
              onChange={handleSearchChange}
              placeholder="Buscar plantillas..."
              type="search"
              value={searchQuery}
            />
            <InputGroupAddon>
              <IconSearch />
            </InputGroupAddon>
          </InputGroup>

          {canManage && (
            <ToggleGroup
              className="flex-wrap"
              multiple
              onValueChange={handleStatusChange}
              value={selectedStatuses}
            >
              <ToggleGroupItem aria-label="Filtrar activas" value="activa" variant="success">
                <span>Activas</span>
              </ToggleGroupItem>
              <ToggleGroupItem aria-label="Filtrar inactivas" value="inactiva" variant="outline">
                <span>Inactivas</span>
              </ToggleGroupItem>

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
          )}
        </div>

        {canCreate && (
          <Button
            className="max-sm:w-full"
            nativeButton={false}
            render={<Link href="/bos/nueva" />}
          >
            <IconPlus />
            <span>Nueva plantilla</span>
          </Button>
        )}
      </div>

      {filteredTemplates.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <IconStack>
              <IconClipboardCheck />
            </IconStack>
            <EmptyTitle>
              {hasActiveFilters
                ? "No se encontraron plantillas"
                : "No hay plantillas BOS registradas"}
            </EmptyTitle>
            <EmptyDescription>
              {hasActiveFilters
                ? "No se encontraron plantillas que coincidan con los filtros aplicados."
                : "Actualmente no existen plantillas BOS registradas en el sistema."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedTemplates.map((template) => (
              <BosTemplateCard key={template.id} showStatus={canManage} template={template} />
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
