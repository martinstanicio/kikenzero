"use client";

import { IconLogout2, IconSelector, IconSettings, IconUser } from "@tabler/icons-react";
import { cn } from "cn";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { signOut, useSession } from "@/auth/client";
import { getRoleLabel } from "@/auth/permissions";
import { EmployeeItem } from "@/components/employee/employee-item";
import { Blobatar } from "@/components/ui/blobatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { getEmployee } from "@/modules/employee/actions/read";
import type { EmployeeWithDetails } from "@/modules/employee/types";

export function AppSidebarUser(props: React.ComponentProps<typeof SidebarMenu>) {
  const router = useRouter();
  const { isMobile } = useSidebar();
  const { data: session, isPending: isLoadingSession } = useSession();
  const [employee, setEmployee] = useState<EmployeeWithDetails | null>(null);
  const [isLoadingEmployee, setIsLoadingEmployee] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadEmployee() {
      if (isLoadingSession) return;

      const username = session?.user?.username;

      if (!username) {
        if (isMounted) {
          setEmployee(null);
          setIsLoadingEmployee(false);
        }

        return;
      }

      try {
        const response = await getEmployee(Number(username));

        if (!isMounted) return;

        if (response.success) setEmployee(response.data);
        else setEmployee(null);
      } catch {
        if (isMounted) setEmployee(null);
      } finally {
        if (isMounted) setIsLoadingEmployee(false);
      }
    }

    void loadEmployee();

    return () => {
      isMounted = false;
    };
  }, [session?.user?.username, isLoadingSession]);

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/login");
          router.refresh();
        },
      },
    });
  };

  if (isLoadingSession || isLoadingEmployee) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg">
            <Skeleton className="size-8" />
            <div className="grid flex-1 gap-1 leading-tight">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  if (!employee) return null;

  return (
    <SidebarMenu {...props}>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
            <Blobatar name={employee.email} src={employee.image || undefined} />
            <div className="grid flex-1 leading-tight">
              <span className="truncate text-sm font-medium">{employee.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {getRoleLabel(employee.role) || employee.role || employee.position}
              </span>
            </div>
            <IconSelector />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className={cn("w-(--anchor-width) min-w-56", isMobile ? "mb-2" : "ml-2")}
            side={isMobile ? "bottom" : "right"}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <EmployeeItem employee={employee} showActions={false} variant="default" />
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem
                className="cursor-pointer"
                render={
                  <Link href={`/empleados/${employee.username}`}>
                    <IconUser />
                    <span>Perfil</span>
                  </Link>
                }
              />

              <DropdownMenuItem
                className="cursor-pointer"
                render={
                  <Link href="/config">
                    <IconSettings />
                    <span>Configuración</span>
                  </Link>
                }
              />
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={handleSignOut}
                variant="destructive"
              >
                <IconLogout2 />
                <span>Cerrar sesión</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
