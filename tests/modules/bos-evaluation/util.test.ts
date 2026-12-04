import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock, hasPermissionsMock } = vi.hoisted(() => ({
  prismaMock: {
    employee: {
      findMany: vi.fn(),
    },
  },
  hasPermissionsMock: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

vi.mock("@/lib/permissions", () => ({
  hasPermissions: hasPermissionsMock,
}));

import { canReadBosEvaluation, getSubordinateIds } from "@/modules/bos-evaluation/util";

describe("bos-evaluation util", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("BOS-EVAL-UTIL-01: getSubordinateIds finds direct & transitive subordinates, handles cycles & self-supervisors, and respects onlyActive", async () => {
    prismaMock.employee.findMany.mockResolvedValue([
      { id: 1, supervisorId: 1, active: true }, // root self-supervisor
      { id: 2, supervisorId: 1, active: true }, // direct
      { id: 3, supervisorId: 2, active: true }, // transitive
      { id: 4, supervisorId: 3, active: false }, // inactive transitive
      { id: 5, supervisorId: 6, active: true }, // cycle 5 <-> 6
      { id: 6, supervisorId: 5, active: true },
    ]);

    const activeOnly = await getSubordinateIds(1, { onlyActive: true });
    expect(activeOnly).toEqual(new Set([2, 3]));

    const all = await getSubordinateIds(1, { onlyActive: false });
    expect(all).toEqual(new Set([2, 3, 4]));

    const cycleSubs = await getSubordinateIds(5, { onlyActive: true });
    expect(cycleSubs).toEqual(new Set([6]));
  });

  it("BOS-EVAL-UTIL-02: canReadBosEvaluation enforces HSE/admin all-access, evaluator, and subordinate visibility", () => {
    const subs = new Set([10, 11]);

    // HSE/admin sees everything
    expect(canReadBosEvaluation(1, true, new Set(), { evaluatorId: 2, observedId: 99 })).toBe(true);

    // Evaluator sees what they completed
    expect(canReadBosEvaluation(5, false, subs, { evaluatorId: 5, observedId: 99 })).toBe(true);

    // Supervisor sees evaluations of their subordinates
    expect(canReadBosEvaluation(5, false, subs, { evaluatorId: 2, observedId: 10 })).toBe(true);

    // Self-observed (when not evaluator and not HSE) is NOT visible
    expect(canReadBosEvaluation(5, false, subs, { evaluatorId: 2, observedId: 5 })).toBe(false);

    // Unrelated evaluation is NOT visible
    expect(canReadBosEvaluation(5, false, subs, { evaluatorId: 2, observedId: 99 })).toBe(false);
  });
});
