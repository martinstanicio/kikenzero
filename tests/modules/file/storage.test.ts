import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const { tempRoot, prismaMock } = vi.hoisted(() => {
  const osModule = require("node:os") as typeof os;
  const fsSync = require("node:fs") as typeof import("node:fs");
  const pathModule = require("node:path") as typeof path;
  const dir = fsSync.mkdtempSync(pathModule.join(osModule.tmpdir(), "kikenzero-storage-test-"));
  vi.spyOn(process, "cwd").mockReturnValue(dir);

  return {
    tempRoot: dir,
    prismaMock: {
      file: {
        findUnique: vi.fn(),
        delete: vi.fn(),
      },
    },
  };
});

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

import {
  deleteFileIfUnreferenced,
  deleteStoredFile,
  readStoredFile,
  saveUploadedFile,
} from "@/modules/file/storage";

describe("file storage helper", () => {
  afterAll(async () => {
    await fs.rm(tempRoot, { recursive: true, force: true });
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("saves an uploaded file into uploads/YYYY/MM with sanitized unique filename", async () => {
    const content = new TextEncoder().encode("hola mundo");
    const file = new File([content], "reporte final (1).txt", { type: "text/plain" });

    const saved = await saveUploadedFile(file);

    expect(saved.name).toBe("reporte final (1).txt");
    expect(saved.mimeType).toBe("text/plain");
    expect(saved.path).toMatch(/^\d{4}\/\d{2}\/[0-9a-f-]+-reporte_final__1_.txt$/);

    const diskBytes = await fs.readFile(path.join(tempRoot, "uploads", saved.path));
    expect(diskBytes.equals(Buffer.from(content))).toBe(true);
  });

  it("truncates long filenames on disk (max 100 chars) and stored name (max 255 chars) preserving extension", async () => {
    const longName = `${"a".repeat(260)}.pdf`;
    const file = new File(["pdf"], longName, { type: "application/pdf" });

    const saved = await saveUploadedFile(file);
    const diskFileName = path.basename(saved.path);
    const sanitizedPart = diskFileName.slice(37); // "<uuid>-" is 37 chars

    expect(saved.name.length).toBe(255);
    expect(saved.name.endsWith(".pdf")).toBe(true);
    expect(sanitizedPart.length).toBe(100);
    expect(sanitizedPart.endsWith(".pdf")).toBe(true);
  });

  it("sets mimeType to null when file.type is empty", async () => {
    const file = new File([new Uint8Array([1, 2, 3])], "binario.dat", { type: "" });

    const saved = await saveUploadedFile(file);

    expect(saved.mimeType).toBeNull();
  });

  it("reads a stored file by relative path (with or without leading slash)", async () => {
    const payload = Buffer.from("contenido binario");
    const file = new File([payload], "doc.bin", { type: "application/octet-stream" });
    const saved = await saveUploadedFile(file);

    const read1 = await readStoredFile(saved.path);
    const read2 = await readStoredFile(`/${saved.path}`);

    expect(read1.equals(payload)).toBe(true);
    expect(read2.equals(payload)).toBe(true);
  });

  it("rejects path traversal on readStoredFile and deleteStoredFile", async () => {
    await expect(readStoredFile("../secret.txt")).rejects.toThrow();
    await expect(readStoredFile("/../../secret.txt")).rejects.toThrow();
    await expect(readStoredFile("2026/../../secret.txt")).rejects.toThrow();
    await expect(readStoredFile("")).rejects.toThrow();
    await expect(deleteStoredFile("../secret.txt")).rejects.toThrow();
  });

  it("deletes a stored file and ignores ENOENT", async () => {
    const file = new File(["temp"], "temp.txt", { type: "text/plain" });
    const saved = await saveUploadedFile(file);

    await deleteStoredFile(saved.path);
    await expect(readStoredFile(saved.path)).rejects.toMatchObject({ code: "ENOENT" });

    await expect(deleteStoredFile(saved.path)).resolves.toBeUndefined();
  });

  it("deleteFileIfUnreferenced returns false when file does not exist", async () => {
    prismaMock.file.findUnique.mockResolvedValue(null);

    const result = await deleteFileIfUnreferenced(999);

    expect(result).toBe(false);
    expect(prismaMock.file.delete).not.toHaveBeenCalled();
  });

  it("deleteFileIfUnreferenced returns false when file is still referenced", async () => {
    prismaMock.file.findUnique.mockResolvedValue({
      id: 10,
      path: "2026/12/test.txt",
      _count: {
        incidentVersions: 1,
        actionVersions: 0,
        actionStates: 0,
      },
    });

    const result = await deleteFileIfUnreferenced(10);

    expect(result).toBe(false);
    expect(prismaMock.file.delete).not.toHaveBeenCalled();
  });

  it("deleteFileIfUnreferenced deletes DB row and disk file when unreferenced", async () => {
    const file = new File(["borrar"], "borrar.txt", { type: "text/plain" });
    const saved = await saveUploadedFile(file);

    const customDb = {
      file: {
        findUnique: vi.fn().mockResolvedValue({
          id: 42,
          path: saved.path,
          _count: {
            incidentVersions: 0,
            actionVersions: 0,
            actionStates: 0,
          },
        }),
        delete: vi.fn().mockResolvedValue({ id: 42 }),
      },
    };

    const result = await deleteFileIfUnreferenced(
      42,
      customDb as unknown as Parameters<typeof deleteFileIfUnreferenced>[1],
    );

    expect(result).toBe(true);
    expect(customDb.file.delete).toHaveBeenCalledWith({ where: { id: 42 } });
    await expect(readStoredFile(saved.path)).rejects.toMatchObject({ code: "ENOENT" });
  });
});
