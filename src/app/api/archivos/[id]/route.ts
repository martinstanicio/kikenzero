import { NextResponse } from "next/server";

import { auth, getCurrentSession } from "@/auth";
import type { Permissions, UserRole } from "@/auth/permissions";
import { prisma } from "@/lib/prisma";
import { deleteFileIfUnreferenced, readStoredFile } from "@/modules/file/storage";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseFileId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) {
    return null;
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

async function hasAnyPermission(
  userId: string,
  role: UserRole | null | undefined,
  permissionSets: Permissions[],
): Promise<boolean> {
  const results = await Promise.all(
    permissionSets.map((permissions) =>
      auth.api.userHasPermission({
        body: {
          permissions,
          role: role ?? undefined,
          userId,
        },
      }),
    ),
  );

  return results.some((res) => Boolean(res?.success));
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const fileId = parseFileId(id);

  if (!fileId) {
    return NextResponse.json({ success: false, error: "Identificador inválido." }, { status: 400 });
  }

  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "No autenticado." }, { status: 401 });
  }

  const allowed = await hasAnyPermission(
    session.user.id,
    session.user.role as UserRole | null | undefined,
    [{ file: ["read"] }],
  );
  if (!allowed) {
    return NextResponse.json({ success: false, error: "No autorizado." }, { status: 403 });
  }

  const file = await prisma.file.findUnique({
    where: { id: fileId },
  });

  if (!file) {
    return NextResponse.json({ success: false, error: "Archivo no encontrado." }, { status: 404 });
  }

  try {
    const buffer = await readStoredFile(file.path);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": file.mimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(file.name)}"`,
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json(
        { success: false, error: "Archivo no encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: false, error: "No se pudo leer el archivo." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const fileId = parseFileId(id);

  if (!fileId) {
    return NextResponse.json({ success: false, error: "Identificador inválido." }, { status: 400 });
  }

  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "No autenticado." }, { status: 401 });
  }

  const allowed = await hasAnyPermission(
    session.user.id,
    session.user.role as UserRole | null | undefined,
    [
      { incident: ["create"] },
      { incident: ["update"] },
      { "quick-observation": ["create"] },
      { action: ["create"] },
      { action: ["update"] },
      { action: ["submit"] },
      { action: ["review"] },
    ],
  );
  if (!allowed) {
    return NextResponse.json({ success: false, error: "No autorizado." }, { status: 403 });
  }

  const deleted = await deleteFileIfUnreferenced(fileId);

  return NextResponse.json({ success: true, deleted });
}
