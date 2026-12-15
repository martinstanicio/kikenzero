import { beforeEach, describe, expect, it, vi } from "vitest";

const { getCurrentSessionMock, userHasPermissionMock, prismaMock, txMock, storageMocks } =
  vi.hoisted(() => {
    const tx = {
      file: {
        create: vi.fn(),
      },
    };

    return {
      getCurrentSessionMock: vi.fn(),
      userHasPermissionMock: vi.fn(),
      txMock: tx,
      prismaMock: {
        $transaction: vi.fn(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)),
        file: {
          findUnique: vi.fn(),
        },
      },
      storageMocks: {
        saveUploadedFile: vi.fn(),
        readStoredFile: vi.fn(),
        deleteStoredFile: vi.fn(),
        deleteFileIfUnreferenced: vi.fn(),
      },
    };
  });

vi.mock("@/auth", () => ({
  getCurrentSession: getCurrentSessionMock,
  auth: {
    api: {
      userHasPermission: userHasPermissionMock,
    },
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

vi.mock("@/modules/file/storage", () => storageMocks);

import { DELETE, GET } from "@/app/api/archivos/[id]/route";
import { POST } from "@/app/api/archivos/route";
import { MAX_FILE_SIZE_BYTES } from "@/modules/file/constants";

function mockSession(overrides?: { id?: string; role?: string }) {
  return {
    user: {
      id: overrides?.id ?? "7",
      role: overrides?.role ?? "tl",
    },
  };
}

function makeUploadRequest(files: globalThis.File[]) {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }

  return new Request("http://localhost/api/archivos", {
    method: "POST",
    body: formData,
  });
}

describe("POST /api/archivos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    getCurrentSessionMock.mockResolvedValue(null);

    const res = await POST(makeUploadRequest([new File(["a"], "a.txt", { type: "text/plain" })]));

    expect(res.status).toBe(401);
  });

  it("returns 403 when user lacks incident create and update permissions", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: false });

    const res = await POST(makeUploadRequest([new File(["a"], "a.txt", { type: "text/plain" })]));

    expect(res.status).toBe(403);
  });

  it("returns 400 when no files are provided", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: true });

    const res = await POST(makeUploadRequest([]));

    expect(res.status).toBe(400);
  });

  it("returns 400 when any submitted file is 0 bytes", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: true });

    const res = await POST(
      makeUploadRequest([
        new File(["ok"], "valid.txt", { type: "text/plain" }),
        new File([], "empty.txt", { type: "text/plain" }),
      ]),
    );
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.success).toBe(false);
    expect(storageMocks.saveUploadedFile).not.toHaveBeenCalled();
  });

  it("returns 413 when any submitted file exceeds MAX_FILE_SIZE_BYTES", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: true });

    const oversizedFile = new File(["a"], "huge.bin", { type: "application/octet-stream" });
    Object.defineProperty(oversizedFile, "size", { value: MAX_FILE_SIZE_BYTES + 1 });

    const req = {
      formData: async () => ({
        getAll: () => [oversizedFile],
      }),
    } as unknown as Request;

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(413);
    expect(json.success).toBe(false);
    expect(storageMocks.saveUploadedFile).not.toHaveBeenCalled();
  });

  it("saves files and creates DB records returning 201", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession({ id: "12", role: "tl" }));
    userHasPermissionMock.mockImplementation(async ({ body }) => ({
      success: Boolean(body.permissions?.incident?.includes("create")),
    }));

    storageMocks.saveUploadedFile.mockResolvedValueOnce({
      path: "2026/12/uuid-evidencia.pdf",
      name: "evidencia.pdf",
      mimeType: "application/pdf",
    });

    const createdRecord = {
      id: 101,
      path: "2026/12/uuid-evidencia.pdf",
      name: "evidencia.pdf",
      mimeType: "application/pdf",
      createdBy: 12,
    };
    txMock.file.create.mockResolvedValueOnce(createdRecord);

    const res = await POST(
      makeUploadRequest([new File(["pdf-bytes"], "evidencia.pdf", { type: "application/pdf" })]),
    );
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json).toEqual({ success: true, data: [createdRecord] });
    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    expect(txMock.file.create).toHaveBeenCalledWith({
      data: {
        path: "2026/12/uuid-evidencia.pdf",
        name: "evidencia.pdf",
        mimeType: "application/pdf",
        createdBy: 12,
      },
    });
  });

  it("rolls back DB via $transaction and cleans up all written disk files if multi-file DB creation fails", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: true });

    storageMocks.saveUploadedFile
      .mockResolvedValueOnce({
        path: "2026/12/uuid-ok.txt",
        name: "ok.txt",
        mimeType: "text/plain",
      })
      .mockResolvedValueOnce({
        path: "2026/12/uuid-fail.txt",
        name: "fail.txt",
        mimeType: "text/plain",
      });
    txMock.file.create
      .mockResolvedValueOnce({ id: 1, path: "2026/12/uuid-ok.txt" })
      .mockRejectedValueOnce(new Error("DB failure"));

    const res = await POST(
      makeUploadRequest([
        new File(["ok"], "ok.txt", { type: "text/plain" }),
        new File(["fail"], "fail.txt", { type: "text/plain" }),
      ]),
    );

    expect(res.status).toBe(500);
    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    expect(storageMocks.deleteStoredFile).toHaveBeenCalledTimes(2);
    expect(storageMocks.deleteStoredFile).toHaveBeenCalledWith("2026/12/uuid-ok.txt");
    expect(storageMocks.deleteStoredFile).toHaveBeenCalledWith("2026/12/uuid-fail.txt");
  });
});

describe("GET /api/archivos/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for invalid id", async () => {
    const res = await GET(new Request("http://localhost/api/archivos/abc"), {
      params: Promise.resolve({ id: "abc" }),
    });

    expect(res.status).toBe(400);
  });

  it("returns 401 when unauthenticated", async () => {
    getCurrentSessionMock.mockResolvedValue(null);

    const res = await GET(new Request("http://localhost/api/archivos/5"), {
      params: Promise.resolve({ id: "5" }),
    });

    expect(res.status).toBe(401);
  });

  it("returns 403 when user lacks file:read permission", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: false });

    const res = await GET(new Request("http://localhost/api/archivos/5"), {
      params: Promise.resolve({ id: "5" }),
    });

    expect(res.status).toBe(403);
  });

  it("returns 404 when DB record is not found", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: true });
    prismaMock.file.findUnique.mockResolvedValue(null);

    const res = await GET(new Request("http://localhost/api/archivos/5"), {
      params: Promise.resolve({ id: "5" }),
    });

    expect(res.status).toBe(404);
  });

  it("returns 404 when file is missing on disk (ENOENT)", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: true });
    prismaMock.file.findUnique.mockResolvedValue({
      id: 5,
      path: "2026/12/missing.txt",
      name: "missing.txt",
      mimeType: "text/plain",
    });
    const enoent = Object.assign(new Error("ENOENT"), { code: "ENOENT" });
    storageMocks.readStoredFile.mockRejectedValue(enoent);

    const res = await GET(new Request("http://localhost/api/archivos/5"), {
      params: Promise.resolve({ id: "5" }),
    });

    expect(res.status).toBe(404);
  });

  it("returns 200 with file bytes and download headers", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: true });
    prismaMock.file.findUnique.mockResolvedValue({
      id: 5,
      path: "2026/12/foto.png",
      name: "mi foto.png",
      mimeType: "image/png",
    });
    storageMocks.readStoredFile.mockResolvedValue(Buffer.from([137, 80, 78, 71]));

    const res = await GET(new Request("http://localhost/api/archivos/5"), {
      params: Promise.resolve({ id: "5" }),
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/png");
    expect(res.headers.get("Content-Disposition")).toBe('attachment; filename="mi%20foto.png"');
    const body = Buffer.from(await res.arrayBuffer());
    expect(body).toEqual(Buffer.from([137, 80, 78, 71]));
  });
});

describe("DELETE /api/archivos/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 for invalid id", async () => {
    const res = await DELETE(new Request("http://localhost/api/archivos/0", { method: "DELETE" }), {
      params: Promise.resolve({ id: "0" }),
    });

    expect(res.status).toBe(400);
  });

  it("returns 401 when unauthenticated", async () => {
    getCurrentSessionMock.mockResolvedValue(null);

    const res = await DELETE(new Request("http://localhost/api/archivos/9", { method: "DELETE" }), {
      params: Promise.resolve({ id: "9" }),
    });

    expect(res.status).toBe(401);
  });

  it("returns 403 when user lacks incident create and update permissions", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockResolvedValue({ success: false });

    const res = await DELETE(new Request("http://localhost/api/archivos/9", { method: "DELETE" }), {
      params: Promise.resolve({ id: "9" }),
    });

    expect(res.status).toBe(403);
  });

  it("calls deleteFileIfUnreferenced and returns deleted status", async () => {
    getCurrentSessionMock.mockResolvedValue(mockSession());
    userHasPermissionMock.mockImplementation(async ({ body }) => ({
      success: Boolean(body.permissions?.incident?.includes("update")),
    }));
    storageMocks.deleteFileIfUnreferenced.mockResolvedValue(true);

    const res = await DELETE(new Request("http://localhost/api/archivos/9", { method: "DELETE" }), {
      params: Promise.resolve({ id: "9" }),
    });
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual({ success: true, deleted: true });
    expect(storageMocks.deleteFileIfUnreferenced).toHaveBeenCalledWith(9);
  });
});
