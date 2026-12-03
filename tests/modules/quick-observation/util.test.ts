import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    quickObservation: {
      findFirst: vi.fn(),
    },
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

import { generateCode } from "@/modules/quick-observation/util";

describe("quick-observation util", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("QO-UTIL-01: generateCode returns OBS-${year}-0001 when no prior observation exists", async () => {
    const year = new Date().getFullYear();
    prismaMock.quickObservation.findFirst.mockResolvedValue(null);

    const code = await generateCode();

    expect(code).toBe(`OBS-${year}-0001`);
  });

  it("QO-UTIL-02: generateCode increments the last sequence number and handles NaN suffix safely", async () => {
    const year = new Date().getFullYear();

    prismaMock.quickObservation.findFirst.mockResolvedValueOnce({
      code: `OBS-${year}-0042`,
    });
    expect(await generateCode()).toBe(`OBS-${year}-0043`);

    prismaMock.quickObservation.findFirst.mockResolvedValueOnce({
      code: `OBS-${year}-INVALID`,
    });
    expect(await generateCode()).toBe(`OBS-${year}-0001`);
  });
});
