"use client";

import { IconLogout2, IconSelector, IconSettings, IconUser } from "@tabler/icons-react";
import { cn } from "cn";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { signOut, useSession } from "@/auth/client";
import { getRoleLabel } from "@/auth/permissions";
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
import { User } from "@/components/user";

export function AppSidebarUser(props: React.ComponentProps<typeof SidebarMenu>) {
  const router = useRouter();
  const { isMobile } = useSidebar();
  const { data: session, isPending } = useSession();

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

  if (isPending) {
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

  if (!session?.user) return null;

  const { user } = session;

  return (
    <SidebarMenu {...props}>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
            <Blobatar name={user.email} src={user.image || undefined} />
            <div className="grid flex-1 leading-tight">
              <span className="truncate text-sm font-medium">{user.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {getRoleLabel(user.role) || user.role || user.position}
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
                <User showAction={false} user={session.user} variant="default" />
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem
                className="cursor-pointer"
                render={
                  <Link href={`/empleados/${user.username}`}>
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
