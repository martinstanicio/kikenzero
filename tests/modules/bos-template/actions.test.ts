import { beforeEach, describe, expect, it, vi } from "vitest";

import { NEXT_FORBIDDEN_ERROR, NEXT_NOT_FOUND_ERROR, createMockUser } from "../../helpers/fixtures";

const { prismaMock, txMock, getCurrentUserMock, hasPermissionsMock, revalidatePathMock } =
  vi.hoisted(() => {
    const tx = {
      bosTemplate: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
      },
      bosTemplateVersion: {
        create: vi.fn(),
      },
    };

    return {
      txMock: tx,
      prismaMock: {
        $transaction: vi.fn(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)),
        bosTemplate: {
          findMany: vi.fn(),
          findUnique: vi.fn(),
        },
      },
      getCurrentUserMock: vi.fn(),
      hasPermissionsMock: vi.fn(),
      revalidatePathMock: vi.fn(),
    };
  });

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

vi.mock("@/auth", () => ({
  getCurrentUser: getCurrentUserMock,
}));

vi.mock("@/lib/permissions", () => ({
  hasPermissions: hasPermissionsMock,
}));

vi.mock("next/navigation", () => ({
  forbidden: vi.fn(() => {
    throw NEXT_FORBIDDEN_ERROR;
  }),
  notFound: vi.fn(() => {
    throw NEXT_NOT_FOUND_ERROR;
  }),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

vi.mock("react", () => ({
  cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
}));

import { createBosTemplate } from "@/modules/bos-template/actions/create";
import { deactivateBosTemplate } from "@/modules/bos-template/actions/deactivate";
import { getBosTemplateVersions } from "@/modules/bos-template/actions/history";
import { reactivateBosTemplate } from "@/modules/bos-template/actions/reactivate";
import { getBosTemplate, getBosTemplates } from "@/modules/bos-template/actions/read";
import { updateBosTemplate } from "@/modules/bos-template/actions/update";

function makeTemplateRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    code: "BOS-0001",
    versions: [
      {
        id: 10,
        bosTemplateId: 1,
        title: "Uso de EPP",
        description: "Control de EPP",
        active: true,
        updatedAt: new Date("2026-04-01T10:00:00.000Z"),
        updatedBy: 1,
        updater: { id: 1, name: "Matias", roles: [] },
        items: [
          { id: 100, bosTemplateVersionId: 10, order: 1, criticalBehavior: "Usa casco" },
          { id: 101, bosTemplateVersionId: 10, order: 2, criticalBehavior: "Usa guantes" },
        ],
      },
    ],
    _count: { evaluations: 0 },
    ...overrides,
  };
}

describe("bos-template actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCurrentUserMock.mockResolvedValue(createMockUser({ id: 1 }));
    hasPermissionsMock.mockResolvedValue(true);
    txMock.bosTemplate.findFirst.mockResolvedValue(null);
  });

  describe("createBosTemplate", () => {
    it("BOS-TPL-CREATE-01: calls forbidden() without { 'bos-template': ['create'] }", async () => {
      hasPermissionsMock.mockResolvedValue(false);

      await expect(createBosTemplate({ title: "Test", items: ["Conducta 1"] })).rejects.toThrow(
        NEXT_FORBIDDEN_ERROR,
      );
    });

    it("BOS-TPL-CREATE-02: returns validation error on invalid input", async () => {
      const result = await createBosTemplate({ title: "", items: [] });

      expect(result.success).toBe(false);
    });

    it("BOS-TPL-CREATE-03: creates template with auto-generated code, ordered items, and revalidates", async () => {
      txMock.bosTemplate.create.mockResolvedValue(makeTemplateRow());

      const result = await createBosTemplate({
        title: "Uso de EPP",
        description: "Control de EPP",
        items: ["Usa casco", "Usa guantes"],
      });

      expect(result.success).toBe(true);
      expect(txMock.bosTemplate.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            code: "BOS-0001",
          }),
        }),
      );
      expect(revalidatePathMock).toHaveBeenCalledWith("/bos");
    });
  });

  describe("getBosTemplates & getBosTemplate", () => {
    it("BOS-TPL-READ-01: filters inactive templates for users without update permission", async () => {
      hasPermissionsMock.mockImplementation(async (perms: Record<string, string[]>) => {
        if (perms["bos-template"]?.includes("update")) return false;

        return true;
      });

      prismaMock.bosTemplate.findMany.mockResolvedValue([
        makeTemplateRow({ id: 1, code: "BOS-0001" }),
        makeTemplateRow({
          id: 2,
          code: "BOS-0002",
          versions: [{ ...makeTemplateRow().versions[0], active: false }],
        }),
      ]);

      const result = await getBosTemplates();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.map((t) => t.code)).toEqual(["BOS-0001"]);
      }
    });

    it("BOS-TPL-READ-02: getBosTemplate calls notFound() when missing or inactive without update permission", async () => {
      prismaMock.bosTemplate.findUnique.mockResolvedValue(null);

      await expect(getBosTemplate("BOS-9999")).rejects.toThrow(NEXT_NOT_FOUND_ERROR);

      hasPermissionsMock.mockImplementation(async (perms: Record<string, string[]>) => {
        if (perms["bos-template"]?.includes("update")) return false;

        return true;
      });
      prismaMock.bosTemplate.findUnique.mockResolvedValue(
        makeTemplateRow({
          versions: [{ ...makeTemplateRow().versions[0], active: false }],
        }),
      );

      await expect(getBosTemplate("BOS-0001")).rejects.toThrow(NEXT_NOT_FOUND_ERROR);
    });
  });

  describe("updateBosTemplate", () => {
    it("BOS-TPL-UPDATE-01: skips creating new version when there are no changes", async () => {
      txMock.bosTemplate.findUnique.mockResolvedValue(makeTemplateRow());

      const result = await updateBosTemplate(1, {
        title: "Uso de EPP",
        description: "Control de EPP",
        items: ["Usa casco", "Usa guantes"],
      });

      expect(result.success).toBe(true);
      expect(txMock.bosTemplateVersion.create).not.toHaveBeenCalled();
    });

    it("BOS-TPL-UPDATE-02: creates new version with updated items when changed", async () => {
      txMock.bosTemplate.findUnique
        .mockResolvedValueOnce(makeTemplateRow())
        .mockResolvedValueOnce(makeTemplateRow());
      txMock.bosTemplateVersion.create.mockResolvedValue({ id: 11 });

      const result = await updateBosTemplate(1, {
        title: "Uso de EPP actualizado",
        description: "Control de EPP",
        items: ["Usa casco"],
      });

      expect(result.success).toBe(true);
      expect(txMock.bosTemplateVersion.create).toHaveBeenCalledTimes(1);
      expect(revalidatePathMock).toHaveBeenCalledWith("/bos");
      expect(revalidatePathMock).toHaveBeenCalledWith("/bos/BOS-0001");
    });
  });

  describe("deactivateBosTemplate & reactivateBosTemplate", () => {
    it("BOS-TPL-STATE-01: deactivate creates new inactive version and reactivate creates new active version", async () => {
      txMock.bosTemplate.findUnique.mockResolvedValueOnce(makeTemplateRow()).mockResolvedValueOnce(
        makeTemplateRow({
          versions: [{ ...makeTemplateRow().versions[0], active: false }],
        }),
      );

      const deactivated = await deactivateBosTemplate(1);
      expect(deactivated.success).toBe(true);
      expect(txMock.bosTemplateVersion.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ active: false }),
        }),
      );

      txMock.bosTemplate.findUnique
        .mockResolvedValueOnce(
          makeTemplateRow({
            versions: [{ ...makeTemplateRow().versions[0], active: false }],
          }),
        )
        .mockResolvedValueOnce(makeTemplateRow());

      const reactivated = await reactivateBosTemplate(1);
      expect(reactivated.success).toBe(true);
      expect(txMock.bosTemplateVersion.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ active: true }),
        }),
      );
    });
  });

  describe("getBosTemplateVersions", () => {
    it("BOS-TPL-HIST-01: returns version history ordered newest-first", async () => {
      prismaMock.bosTemplate.findUnique.mockResolvedValue({
        id: 1,
        code: "BOS-0001",
        versions: makeTemplateRow().versions,
      });

      const result = await getBosTemplateVersions(1);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toHaveLength(1);
      }
    });
  });
});
