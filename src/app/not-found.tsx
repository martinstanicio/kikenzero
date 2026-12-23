import { IconArrowLeft, IconFileUnknown } from "@tabler/icons-react";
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

export default function NotFound() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <Empty className="max-w-md border">
        <EmptyHeader>
          <IconStack>
            <IconFileUnknown />
          </IconStack>
          <EmptyTitle>Página no encontrada (404)</EmptyTitle>
          <EmptyDescription>
            La página que estás buscando no existe o fue movida.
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
