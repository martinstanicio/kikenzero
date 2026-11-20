"use client";

import { IconInbox, IconPlus, IconSearch } from "@tabler/icons-react";
import Fuse from "fuse.js";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { QuickObservationCard } from "@/components/quick-observation/quick-observation-card";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import type { QuickObservationWithDetails } from "@/modules/quick-observation/types";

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

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  const fuse = useMemo(
    () =>
      new Fuse(quickObservations, {
        keys: [
          "area",
          "code",
          "creator.name",
          "department.name",
          "description",
          "potentialHarms.description",
        ],
        ignoreLocation: true,
      }),
    [quickObservations],
  );

  const filteredQuickObservations = useMemo(() => {
    if (!search) return quickObservations;

    return fuse.search(search).map((result) => result.item);
  }, [fuse, quickObservations, search]);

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
      <div className="flex items-center justify-between gap-2 max-sm:flex-col">
        <InputGroup className="max-w-sm">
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

        {canCreate && (
          <Button
            className="max-sm:w-full"
            nativeButton={false}
            render={<Link href="/observaciones-rapidas/nuevo" />}
          >
            <IconPlus />
            <span>Nueva observación</span>
          </Button>
        )}
      </div>

      {filteredQuickObservations.length === 0 ? (
        <Card>
          <CardHeader>
            <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <IconInbox className="size-6" />
            </div>
            <CardTitle>
              {search ? "No se encontraron observaciones" : "No hay observaciones reportadas"}
            </CardTitle>
            <CardDescription>
              {search
                ? `No se encontraron observaciones que coincidan con "${search}".`
                : "Actualmente no existen observaciones registradas en el sistema."}
            </CardDescription>
          </CardHeader>
        </Card>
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
