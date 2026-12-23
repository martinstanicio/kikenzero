"use client";

import { IconPlus, IconSearch, IconTrash, IconUserShare } from "@tabler/icons-react";
import { cn } from "cn";
import Fuse from "fuse.js";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ExternalPersonDrawer } from "@/components/external-person/external-person-drawer";
import { ExternalPersonHoverCard } from "@/components/external-person/external-person-hover-card";
import { ExternalPersonItem } from "@/components/external-person/external-person-item";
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ExternalPerson } from "@/modules/external-person/types";

const ITEMS_PER_PAGE = 15;

type ExternalPersonListProps = React.ComponentProps<"div"> & {
  canCreate: boolean;
  externalPeople: ExternalPerson[];
};

export function ExternalPersonList({
  canCreate,
  className,
  externalPeople,
  ...props
}: ExternalPersonListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [createDrawerOpen, setCreateDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const search = searchQuery.trim();

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  const fuse = useMemo(
    () =>
      new Fuse(externalPeople, {
        keys: ["name", "phone", "email", "notes"],
        ignoreLocation: true,
        threshold: 0.2,
      }),
    [externalPeople],
  );

  const filteredExternalPeople = useMemo(() => {
    if (!search) return externalPeople;

    return fuse.search(search).map((result) => result.item);
  }, [externalPeople, fuse, search]);

  const page = Number(searchParams.get("page") || "1");
  const totalPages = Math.ceil(filteredExternalPeople.length / ITEMS_PER_PAGE);
  const currentPage = isNaN(page) || totalPages === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedExternalPeople = filteredExternalPeople.slice(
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

  const hasActiveFilters = Boolean(search);

  const handleClearFilters = () => {
    setSearchQuery("");

    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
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
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex justify-between gap-4 max-sm:flex-col">
        <div className="flex w-full gap-4 max-sm:flex-col">
          <InputGroup className="sm:max-w-sm">
            <InputGroupInput
              onChange={handleSearchChange}
              placeholder="Buscar personas externas..."
              type="search"
              value={searchQuery}
            />
            <InputGroupAddon>
              <IconSearch />
            </InputGroupAddon>
          </InputGroup>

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
        </div>

        {canCreate && (
          <>
            <Button
              className="max-sm:w-full"
              onClick={() => setCreateDrawerOpen(true)}
              type="button"
            >
              <IconPlus data-icon="inline-start" />
              <span>Nueva persona externa</span>
            </Button>

            <ExternalPersonDrawer onOpenChange={setCreateDrawerOpen} open={createDrawerOpen} />
          </>
        )}
      </div>

      {filteredExternalPeople.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <IconStack>
              <IconUserShare />
            </IconStack>
            <EmptyTitle>
              {hasActiveFilters
                ? "No se encontraron personas externas"
                : "No hay personas externas registradas"}
            </EmptyTitle>
            <EmptyDescription>
              {hasActiveFilters
                ? "No se encontraron personas externas que coincidan con la búsqueda."
                : "Actualmente no existen personas externas registradas en el sistema."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {paginatedExternalPeople.map((externalPerson) => (
              <ExternalPersonHoverCard externalPerson={externalPerson} key={externalPerson.id}>
                <ExternalPersonItem
                  externalPerson={externalPerson}
                  render={<Link href={`/personas-externas/${externalPerson.id}`} />}
                  size="default"
                />
              </ExternalPersonHoverCard>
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
