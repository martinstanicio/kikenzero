import { beforeEach, describe, expect, it, vi } from "vitest";

import { NEXT_FORBIDDEN_ERROR } from "../../helpers/fixtures";

const { prismaMock, hasPermissionsMock } = vi.hoisted(() => ({
  prismaMock: {
    externalPerson: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
    incident: {
      findMany: vi.fn(),
    },
    incidentVersion: {
      findMany: vi.fn(),
    },
  },
  hasPermissionsMock: vi.fn(),
}));

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();

  return {
    ...actual,
    cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
  };
});

vi.mock("next/navigation", () => ({
  forbidden: () => {
    throw NEXT_FORBIDDEN_ERROR;
  },
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

vi.mock("@/lib/permissions", () => ({
  hasPermissions: hasPermissionsMock,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

import { getExternalPersonParticipation } from "@/modules/external-person/actions/read";

const EXTERNAL_PERSON_ID = 15;

function allowPermissions(allowed: Record<string, boolean>) {
  hasPermissionsMock.mockImplementation(async (request: Record<string, string[]>) => {
    const key = Object.entries(request)
      .map(([resource, actions]) => `${resource}:${actions.join(",")}`)
      .join("|");

    return allowed[key] ?? false;
  });
}

describe("getExternalPersonParticipation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    allowPermissions({
      "external-person:read": true,
      "incident:read": true,
    });
    prismaMock.incident.findMany.mockResolvedValue([]);
  });

  it("throws forbidden when viewer lacks external-person:read", async () => {
    allowPermissions({ "external-person:read": false });

    await expect(getExternalPersonParticipation(EXTERNAL_PERSON_ID)).rejects.toThrow(
      NEXT_FORBIDDEN_ERROR,
    );
  });

  it("returns empty arrays when viewer lacks incident:read without throwing", async () => {
    allowPermissions({
      "external-person:read": true,
      "incident:read": false,
    });

    const result = await getExternalPersonParticipation(EXTERNAL_PERSON_ID);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(prismaMock.incident.findMany).not.toHaveBeenCalled();
    expect(result.data.involvedIncidents).toEqual([]);
    expect(result.data.witnessIncidents).toEqual([]);
  });

  it("partitions active latest-version incidents into involved and witness, excluding inactive or historical-only participation", async () => {
    prismaMock.incident.findMany.mockResolvedValue([
      {
        id: 1,
        versions: [
          {
            code: "INC-001",
            description: "Involved active",
            incidentDateTime: new Date("2026-12-01T10:00:00Z"),
            active: true,
            involvedExternalPeople: [{ id: EXTERNAL_PERSON_ID }],
            witnessExternalPeople: [],
          },
        ],
      },
      {
        id: 2,
        versions: [
          {
            code: "INC-002",
            description: "Witness active",
            incidentDateTime: new Date("2026-12-03T10:00:00Z"),
            active: true,
            involvedExternalPeople: [],
            witnessExternalPeople: [{ id: EXTERNAL_PERSON_ID }],
          },
        ],
      },
      {
        id: 3,
        versions: [
          {
            code: "INC-003",
            description: "Inactive incident",
            incidentDateTime: new Date("2026-12-04T10:00:00Z"),
            active: false,
            involvedExternalPeople: [{ id: EXTERNAL_PERSON_ID }],
            witnessExternalPeople: [{ id: EXTERNAL_PERSON_ID }],
          },
        ],
      },
      {
        id: 4,
        versions: [
          {
            code: "INC-004",
            description: "Removed in latest version",
            incidentDateTime: new Date("2026-12-05T10:00:00Z"),
            active: true,
            involvedExternalPeople: [{ id: 999 }],
            witnessExternalPeople: [],
          },
        ],
      },
    ]);

    const result = await getExternalPersonParticipation(EXTERNAL_PERSON_ID);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.involvedIncidents.map((item) => item.code)).toEqual(["INC-001"]);
    expect(result.data.witnessIncidents.map((item) => item.code)).toEqual(["INC-002"]);
  });
});
