import type { UserRole } from "@/auth/permissions";
import { prisma } from "@/lib/prisma";

export type ProfileScopeMode = "all" | "team" | "self";

export type ProfileScope =
  | { mode: "all" }
  | { mode: "team"; memberIds: Set<number>; subordinateIds: Set<number> }
  | { mode: "self"; memberIds: Set<number> };

export function getProfileScopeMode(role?: string | null): ProfileScopeMode {
  switch (role as UserRole | undefined) {
    case "hse":
    case "management":
    case "admin":
      return "all";
    case "tl":
    case "gl":
      return "team";
    default:
      return "self";
  }
}

export async function getSubordinateIds(
  supervisorId: number,
  options: { onlyActive?: boolean } = {},
): Promise<Set<number>> {
  const { onlyActive = false } = options;
  const employees = await prisma.employee.findMany({
    select: { id: true, supervisorId: true, active: true },
  });

  const childrenBySupervisor = new Map<number, { id: number; active: boolean }[]>();

  for (const employee of employees) {
    if (employee.supervisorId === employee.id) continue;

    const list = childrenBySupervisor.get(employee.supervisorId) ?? [];
    list.push({ id: employee.id, active: employee.active });
    childrenBySupervisor.set(employee.supervisorId, list);
  }

  const subordinates = new Set<number>();
  const visited = new Set<number>([supervisorId]);
  const queue: number[] = [supervisorId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const children = childrenBySupervisor.get(currentId) ?? [];

    for (const child of children) {
      if (visited.has(child.id)) continue;

      visited.add(child.id);

      if (!onlyActive || child.active) {
        subordinates.add(child.id);
      }

      queue.push(child.id);
    }
  }

  return subordinates;
}

export async function getProfileScope(userId: number, role?: string | null): Promise<ProfileScope> {
  const mode = getProfileScopeMode(role);

  if (mode === "all") {
    return { mode: "all" };
  }

  if (mode === "team") {
    const subordinateIds = await getSubordinateIds(userId, { onlyActive: true });

    return {
      mode: "team",
      subordinateIds,
      memberIds: new Set<number>([userId, ...subordinateIds]),
    };
  }

  return {
    mode: "self",
    memberIds: new Set<number>([userId]),
  };
}
