import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";

import { configNavigationItems } from "@/app/(dashboard)/config/navigation";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { hasAnyPermissions } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Configuración",
  description: "Configuración de parámetros y catálogos de opciones del sistema.",
};

export default async function ConfigPage() {
  const permissionChecks = await Promise.all(
    configNavigationItems.map((item) => hasAnyPermissions(item.permissions)),
  );

  const visibleItems = configNavigationItems.filter((_, index) => permissionChecks[index]);

  if (visibleItems.length === 0) forbidden();

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Configuración</h1>
        <p className="text-sm text-muted-foreground">
          Configuración de parámetros y catálogos de opciones del sistema.
        </p>
      </div>

      <ItemGroup className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {visibleItems.map((item) => (
          <Item key={item.href} variant="outline">
            <ItemMedia variant="icon">
              <item.icon />
            </ItemMedia>

            <ItemContent>
              <ItemTitle>{item.name}</ItemTitle>
              <ItemDescription>{item.description}</ItemDescription>
            </ItemContent>

            <ItemActions>
              <Button nativeButton={false} render={<Link href={item.href} />}>
                Gestionar
              </Button>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </div>
  );
}
