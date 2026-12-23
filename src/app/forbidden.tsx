import { IconArrowLeft, IconLock } from "@tabler/icons-react";
import Link from "next/link";

import { IconStack } from "@/components/reui/icon-stack";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

export default function Forbidden() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <Empty className="max-w-md border">
        <EmptyHeader>
          <IconStack variant="destructive">
            <IconLock />
          </IconStack>
          <EmptyTitle>Acceso denegado (403)</EmptyTitle>
          <EmptyDescription>
            No tenés permisos suficientes para ver esta página. Si creés que se trata de un error,
            contactá al administrador del sistema.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button nativeButton={false} render={<Link href="/" />}>
            <IconArrowLeft data-icon="inline-start" />
            <span>Volver a Mi perfil</span>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
