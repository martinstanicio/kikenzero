"use client";

import { IconInbox, IconPlus } from "@tabler/icons-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { QuickObservationCard } from "@/components/quick-observation/quick-observation-card";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  const searchParams = useSearchParams();

  const currentPage = isNaN(Number(searchParams.get("page")))
    ? 1
    : Math.max(1, Number(searchParams.get("page")));

  const totalPages = Math.ceil(quickObservations.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedQuickObservations = quickObservations.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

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
      {canCreate && (
        <div className="flex items-center justify-end">
          <Button nativeButton={false} render={<Link href="/observaciones-rapidas/nueva" />}>
            <IconPlus />
            <span>Nueva observación</span>
          </Button>
        </div>
      )}

      {quickObservations.length === 0 ? (
        <Card>
          <CardHeader>
            <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <IconInbox className="size-6" />
            </div>
            <CardTitle>No hay observaciones reportadas</CardTitle>
            <CardDescription>
              Actualmente no existen observaciones rápidas de seguridad registradas en el sistema.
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
                    <PaginationPrevious href={`?page=${currentPage - 1}`} />
                  </PaginationItem>
                )}

                {getPageNumbers().map((page, index) => {
                  if (page === "ellipsis") {
                    return (
                      <PaginationItem key={`ellipsis-${index}`}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }

                  return (
                    <PaginationItem key={`page-${page}`}>
                      <PaginationLink href={`?page=${page}`} isActive={currentPage === page}>
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                {currentPage < totalPages && (
                  <PaginationItem>
                    <PaginationNext href={`?page=${currentPage + 1}`} />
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
