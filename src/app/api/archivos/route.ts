import { NextResponse } from "next/server";

import { auth, getCurrentSession } from "@/auth";
import type { Permissions, UserRole } from "@/auth/permissions";
import { prisma } from "@/lib/prisma";
import { MAX_FILE_SIZE_BYTES } from "@/modules/file/constants";
import { deleteStoredFile, saveUploadedFile } from "@/modules/file/storage";

async function hasAnyWritePermission(userId: string, role?: UserRole | null) {
  const checks: Permissions[] = [
    { incident: ["create"] },
    { incident: ["update"] },
    { "quick-observation": ["create"] },
    { action: ["create"] },
    { action: ["update"] },
    { action: ["submit"] },
    { action: ["review"] },
  ];
  const results = await Promise.all(
    checks.map((permissions) =>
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

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "No autenticado." }, { status: 401 });
  }

  const allowed = await hasAnyWritePermission(
    session.user.id,
    session.user.role as UserRole | null | undefined,
  );
  if (!allowed) {
    return NextResponse.json({ success: false, error: "No autorizado." }, { status: 403 });
  }

  const formData = await request.formData();
  const files = formData
    .getAll("files")
    .filter((entry): entry is globalThis.File => entry instanceof File);

  if (files.length === 0) {
    return NextResponse.json(
      { success: false, error: "Debe adjuntar al menos un archivo válido." },
      { status: 400 },
    );
  }

  const emptyFile = files.find((file) => file.size === 0);
  if (emptyFile) {
    return NextResponse.json(
      { success: false, error: `El archivo "${emptyFile.name}" está vacío (0 bytes).` },
      { status: 400 },
    );
  }

  const oversizedFile = files.find((file) => file.size > MAX_FILE_SIZE_BYTES);
  if (oversizedFile) {
    return NextResponse.json(
      {
        success: false,
        error: `El archivo "${oversizedFile.name}" supera el tamaño máximo permitido de 50 MB.`,
      },
      { status: 413 },
    );
  }

  const savedFiles: Array<{ path: string; name: string; mimeType: string | null }> = [];

  try {
    const createdBy = Number(session.user.id);

    for (const file of files) {
      const saved = await saveUploadedFile(file);
      savedFiles.push(saved);
    }

    const createdFiles = await prisma.$transaction(async (tx) => {
      const records = [];

      for (const saved of savedFiles) {
        const created = await tx.file.create({
          data: {
            path: saved.path,
            name: saved.name,
            mimeType: saved.mimeType,
            createdBy,
          },
        });
        records.push(created);
      }

      return records;
    });

    return NextResponse.json({ success: true, data: createdFiles }, { status: 201 });
  } catch {
    await Promise.allSettled(savedFiles.map((saved) => deleteStoredFile(saved.path)));

    return NextResponse.json(
      { success: false, error: "No se pudieron guardar los archivos." },
      { status: 500 },
    );
  }
}
