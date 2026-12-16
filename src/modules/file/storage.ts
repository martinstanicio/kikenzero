import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export { MAX_FILE_SIZE_BYTES } from "./constants";

export type PrismaClientOrTx = PrismaClient | Prisma.TransactionClient;

const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
const MAX_DISK_FILENAME_LENGTH = 100;
const MAX_STORED_FILENAME_LENGTH = 255;

/**
 * Resolves a stored relative path inside UPLOADS_DIR and prevents directory traversal.
 */
function resolveUploadPath(relativePath: string): string {
  const normalized = relativePath.replace(/^[/\\]+/, "");
  const resolved = path.resolve(UPLOADS_DIR, normalized);
  const relative = path.relative(UPLOADS_DIR, resolved);

  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Ruta de archivo inválida.");
  }

  return resolved;
}

function truncateFileName(name: string, maxLength: number): string {
  if (name.length <= maxLength) {
    return name;
  }

  const ext = path.extname(name);

  if (ext && ext.length < maxLength) {
    const base = name.slice(0, name.length - ext.length);

    return `${base.slice(0, maxLength - ext.length)}${ext}`;
  }

  return name.slice(0, maxLength);
}

function sanitizeFileName(fileName: string): string {
  const baseName = path.basename(fileName || "file");
  const sanitized = baseName.replace(/[^a-zA-Z0-9._-]/g, "_") || "file";

  return truncateFileName(sanitized, MAX_DISK_FILENAME_LENGTH);
}

/**
 * Saves an uploaded File to uploads/YYYY/MM/<uuid>-<sanitizedName> and returns its metadata.
 */
export async function saveUploadedFile(
  file: globalThis.File,
): Promise<{ path: string; name: string; mimeType: string | null }> {
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const targetDir = path.join(UPLOADS_DIR, year, month);

  await fs.mkdir(targetDir, { recursive: true });

  const diskName = `${crypto.randomUUID()}-${sanitizeFileName(file.name)}`;
  const diskPath = path.join(targetDir, diskName);
  const storedName = truncateFileName(file.name || "file", MAX_STORED_FILENAME_LENGTH);
  const buffer = Buffer.from(await file.arrayBuffer());

  await fs.writeFile(diskPath, buffer);

  return {
    path: `${year}/${month}/${diskName}`,
    name: storedName,
    mimeType: file.type || null,
  };
}

/**
 * Reads a stored file from disk by its relative upload path.
 */
export async function readStoredFile(relativePath: string): Promise<Buffer> {
  const resolved = resolveUploadPath(relativePath);

  return fs.readFile(resolved);
}

/**
 * Deletes a stored file from disk, ignoring missing files (ENOENT).
 */
export async function deleteStoredFile(relativePath: string): Promise<void> {
  const resolved = resolveUploadPath(relativePath);

  try {
    await fs.unlink(resolved);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return;
    }

    throw error;
  }
}

/**
 * Deletes a File record and its stored file on disk if no incident or action references it.
 */
export async function deleteFileIfUnreferenced(
  fileId: number,
  db: PrismaClientOrTx = prisma,
): Promise<boolean> {
  const file = await db.file.findUnique({
    where: { id: fileId },
    select: {
      id: true,
      path: true,
      _count: {
        select: {
          incidentVersions: true,
          quickObservations: true,
          actionVersions: true,
          actionStates: true,
        },
      },
    },
  });

  if (!file) {
    return false;
  }

  const hasReferences =
    file._count.incidentVersions > 0 ||
    file._count.quickObservations > 0 ||
    file._count.actionVersions > 0 ||
    file._count.actionStates > 0;

  if (hasReferences) {
    return false;
  }

  await db.file.delete({ where: { id: fileId } });
  await deleteStoredFile(file.path);

  return true;
}
