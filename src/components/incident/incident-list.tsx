"use client";

import { IconAlertCircle, IconInbox, IconPlus, IconRefresh } from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { IncidentCard } from "@/components/incident/incident-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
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
import { getIncidents } from "@/modules/incident/actions/read";
import { IncidentWithCreatorSeverity } from "@/modules/incident/types";

const ITEMS_PER_PAGE = 6;

export function IncidentList() {
  const [incidents, setIncidents] = useState<IncidentWithCreatorSeverity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchIncidents = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getIncidents();

      if (response.success) setIncidents(response.data);
      else setError(response.data.message || "Error al obtener los incidentes");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado al obtener los incidentes");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const totalPages = Math.ceil(incidents.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedIncidents = incidents.slice(startIndex, startIndex + ITEMS_PER_PAGE);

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
      <div className="flex items-center justify-end">
        <Button nativeButton={false} render={<Link href="/incidentes/nuevo" />}>
          <IconPlus />
          <span>Nuevo incidente</span>
        </Button>
      </div>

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
          <CardContent className="flex flex-col items-center justify-center gap-4 py-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <IconAlertCircle className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold text-foreground">Error al cargar incidentes</h3>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button onClick={fetchIncidents} size="sm" variant="outline">
              <IconRefresh data-icon="inline-start" />
              <span>Reintentar</span>
            </Button>
          </CardContent>
        </Card>
      ) : incidents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <IconInbox className="size-6" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold text-foreground">
                No hay incidentes reportados
              </h3>
              <p className="text-sm text-muted-foreground">
                Actualmente no existen incidentes registrados en el sistema.
              </p>
            </div>
          </CardContent>
        </Card>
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
