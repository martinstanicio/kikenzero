"use client";

import { IconSearch, IconTrash, IconUsersGroup } from "@tabler/icons-react";
import { cn } from "cn";
import Fuse from "fuse.js";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { type UserRole, roleLabels } from "@/auth/permissions";
import { EmployeeItem } from "@/components/employee/employee-item";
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
import type { EmployeeWithDetails } from "@/modules/employee/types";

const ITEMS_PER_PAGE = 18;
const ROLE_OPTIONS = Object.keys(roleLabels) as UserRole[];

type EmployeeListProps = React.ComponentProps<"div"> & {
  employees: EmployeeWithDetails[];
};

export function EmployeeList({ className, employees, ...props }: EmployeeListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const search = searchQuery.trim();

  const [selectedRoles, setSelectedRoles] = useState<string[]>(() => {
    const roleParam = searchParams.get("role");

    return roleParam ? roleParam.split(",").filter(Boolean) : [];
  });

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");

    const roleParam = searchParams.get("role");
    setSelectedRoles(roleParam ? roleParam.split(",").filter(Boolean) : []);
  }, [searchParams]);

  const roleFilteredEmployees = useMemo(() => {
    if (selectedRoles.length === 0) return employees;

    return employees.filter((employee) => employee.role && selectedRoles.includes(employee.role));
  }, [employees, selectedRoles]);

  const fuse = useMemo(
    () =>
      new Fuse(roleFilteredEmployees, {
        keys: ["name", "email", "username", "position", "organizationalUnit"],
        ignoreLocation: true,
        threshold: 0.2,
      }),
    [roleFilteredEmployees],
  );

  const filteredEmployees = useMemo(() => {
    if (!search) return roleFilteredEmployees;

    return fuse.search(search).map((result) => result.item);
  }, [fuse, roleFilteredEmployees, search]);

  const page = Number(searchParams.get("page") || "1");
  const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE);
  const currentPage = isNaN(page) || totalPages === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedEmployees = filteredEmployees.slice(startIndex, startIndex + ITEMS_PER_PAGE);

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

  const handleRoleChange = (values: string[]) => {
    setSelectedRoles(values);

    const params = new URLSearchParams(searchParams.toString());

    if (values.length > 0) params.set("role", values.join(","));
    else params.delete("role");

    params.delete("page");

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const hasActiveFilters = Boolean(search) || selectedRoles.length > 0;

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedRoles([]);

    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.delete("role");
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
      <div className="flex w-full flex-wrap items-center gap-4">
        <InputGroup className="sm:max-w-sm">
          <InputGroupInput
            onChange={handleSearchChange}
            placeholder="Buscar empleados..."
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
          onValueChange={handleRoleChange}
          value={selectedRoles}
        >
          {ROLE_OPTIONS.map((role) => (
            <Tooltip key={role}>
              <TooltipTrigger
                render={
                  <ToggleGroupItem
                    aria-label={`Filtrar por ${roleLabels[role]}`}
                    className="grow"
                    value={role}
                  >
                    <span>{role.toUpperCase()}</span>
                  </ToggleGroupItem>
                }
              />
              <TooltipContent>{roleLabels[role]}</TooltipContent>
            </Tooltip>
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

      {filteredEmployees.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <IconStack>
              <IconUsersGroup />
            </IconStack>
            <EmptyTitle>
              {hasActiveFilters ? "No se encontraron empleados" : "No hay empleados registrados"}
            </EmptyTitle>
            <EmptyDescription>
              {hasActiveFilters
                ? "No se encontraron empleados que coincidan con los filtros aplicados."
                : "Actualmente no existen empleados registrados en el sistema."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {paginatedEmployees.map((employee) =>
              employee.username ? (
                <Tooltip key={employee.id}>
                  <TooltipTrigger
                    render={
                      <EmployeeItem
                        avatarSize="lg"
                        employee={employee}
                        render={<Link href={`/empleados/${employee.username}`} />}
                        size="default"
                      />
                    }
                  />
                  <TooltipContent>Ver empleado</TooltipContent>
                </Tooltip>
              ) : (
                <EmployeeItem
                  avatarSize="lg"
                  employee={employee}
                  key={employee.id}
                  size="default"
                />
              ),
            )}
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
