"use client";

import { IconAlertCircle, IconInbox, IconPlus, IconRefresh } from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { QuickObservationCard } from "@/components/quick-observation/quick-observation-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { getQuickObservations } from "@/modules/quick-observation/actions/read";
import type { QuickObservationWithReporterPotentialHarm } from "@/modules/quick-observation/types";

const ITEMS_PER_PAGE = 6;

type QuickObservationListProps = {
  canCreate?: boolean;
  canReview?: boolean;
};

export function QuickObservationList({
  canCreate = false,
  canReview = false,
}: QuickObservationListProps) {
  const [observations, setObservations] = useState<QuickObservationWithReporterPotentialHarm[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchObservations = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getQuickObservations();

      if (response.success) setObservations(response.data);
      else setError(response.data.message || "Error al obtener las observaciones");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error inesperado al obtener las observaciones",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchObservations();
  }, []);

  const totalPages = Math.ceil(observations.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedObservations = observations.slice(startIndex, startIndex + ITEMS_PER_PAGE);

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

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle>
                  <Skeleton className="h-6 w-36" />
                </CardTitle>
                <CardAction>
                  <Skeleton className="h-5 w-28" />
                </CardAction>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex flex-col gap-2.5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <div className="mt-3 flex gap-1.5">
                  <Skeleton className="h-5 w-20" />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4 border-t">
                <div className="flex w-full gap-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-4 w-28" />
                </div>
                <Skeleton className="h-8 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardHeader>
            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <IconAlertCircle className="size-6" />
            </div>
            <CardTitle>Error al cargar observaciones</CardTitle>
            {error && <CardDescription>{error}</CardDescription>}
            <CardAction>
              <Button onClick={fetchObservations} size="sm">
                <IconRefresh />
                <span>Reintentar</span>
              </Button>
            </CardAction>
          </CardHeader>
        </Card>
      ) : observations.length === 0 ? (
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedObservations.map((observation) => (
              <QuickObservationCard
                canReview={canReview}
                key={observation.id}
                observation={observation}
                onReviewed={(updated) => {
                  setObservations((prev) =>
                    prev.map((item) => (item.id === updated.id ? updated : item)),
                  );
                }}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination className="mt-2">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    isActive={currentPage > 1}
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage > 1) setCurrentPage((prev) => prev - 1);
                    }}
                    text="Anterior"
                  />
                </PaginationItem>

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
                      <PaginationLink
                        href="#"
                        isActive={currentPage === page}
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(page);
                        }}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                <PaginationItem>
                  <PaginationNext
                    isActive={currentPage < totalPages}
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
                    }}
                    text="Siguiente"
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
