import { describe, expect, it, vi } from "vitest";

import {
  generateBosTemplateCode,
  hasBosTemplateChanges,
  toBosTemplateListItem,
  toBosTemplateWithDetails,
} from "@/modules/bos-template/util";

describe("bos-template util", () => {
  it("BOS-TPL-UTIL-01: generateBosTemplateCode returns BOS-0001 when empty and increments from latest code", async () => {
    const txEmpty = {
      bosTemplate: { findFirst: vi.fn().mockResolvedValue(null) },
    };

    expect(await generateBosTemplateCode(txEmpty as never)).toBe("BOS-0001");

    const txExisting = {
      bosTemplate: { findFirst: vi.fn().mockResolvedValue({ code: "BOS-0007" }) },
    };

    expect(await generateBosTemplateCode(txExisting as never)).toBe("BOS-0008");
  });

  it("BOS-TPL-UTIL-02: toBosTemplateListItem and toBosTemplateWithDetails return null when versions[0] is missing and map ordered items when present", () => {
    const emptyPayload = {
      id: 1,
      code: "BOS-0001",
      versions: [],
      _count: { evaluations: 2 },
    };

    expect(toBosTemplateListItem(emptyPayload as never)).toBeNull();
    expect(toBosTemplateWithDetails(emptyPayload as never)).toBeNull();

    const payload = {
      id: 1,
      code: "BOS-0001",
      versions: [
        {
          id: 10,
          bosTemplateId: 1,
          title: "Uso de EPP",
          description: "Descripción",
          active: true,
          updatedAt: new Date("2026-04-01T10:00:00.000Z"),
          updatedBy: 1,
          updater: { id: 1, name: "User 1", roles: [] },
          items: [
            { id: 101, bosTemplateVersionId: 10, order: 1, criticalBehavior: "Usa casco" },
            { id: 102, bosTemplateVersionId: 10, order: 2, criticalBehavior: "Usa guantes" },
          ],
        },
      ],
      _count: { evaluations: 3 },
    };

    const mapped = toBosTemplateListItem(payload as never);

    expect(mapped).toMatchObject({
      id: 1,
      code: "BOS-0001",
      versionId: 10,
      title: "Uso de EPP",
      description: "Descripción",
      active: true,
      evaluationsCount: 3,
    });
    expect(mapped?.items.map((item) => item.criticalBehavior)).toEqual([
      "Usa casco",
      "Usa guantes",
    ]);
  });

  it("BOS-TPL-UTIL-03: hasBosTemplateChanges detects title, description, item count, text, or order changes", () => {
    const latestVersion = {
      title: "Uso de EPP",
      description: null,
      items: [
        { order: 1, criticalBehavior: "Usa casco" },
        { order: 2, criticalBehavior: "Usa guantes" },
      ],
    };

    expect(
      hasBosTemplateChanges(latestVersion as never, {
        title: "Uso de EPP",
        description: "",
        items: ["Usa casco", "Usa guantes"],
      }),
    ).toBe(false);

    expect(
      hasBosTemplateChanges(latestVersion as never, {
        title: "Uso de EPP v2",
        description: null,
        items: ["Usa casco", "Usa guantes"],
      }),
    ).toBe(true);

    expect(
      hasBosTemplateChanges(latestVersion as never, {
        title: "Uso de EPP",
        description: "Nueva descripción",
        items: ["Usa casco", "Usa guantes"],
      }),
    ).toBe(true);

    expect(
      hasBosTemplateChanges(latestVersion as never, {
        title: "Uso de EPP",
        description: null,
        items: ["Usa guantes", "Usa casco"],
      }),
    ).toBe(true);

    expect(
      hasBosTemplateChanges(latestVersion as never, {
        title: "Uso de EPP",
        description: null,
        items: ["Usa casco"],
      }),
    ).toBe(true);
  });
});
