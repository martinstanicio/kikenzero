import { describe, expect, it } from "vitest";

import {
  getActionStatusVariant,
  isActionDueSoon,
  isActionOverdue,
} from "@/modules/action/presentation";

describe("action presentation", () => {
  it("ACT-PRES-01: isActionOverdue is false on dueDate and true the next day only for abierta and rechazada", () => {
    const dueDate = new Date("2026-12-10T12:00:00-03:00");
    const sameDayLate = new Date("2026-12-10T23:59:59-03:00");
    const nextDayStart = new Date("2026-12-11T00:00:00-03:00");

    expect(isActionOverdue("abierta", dueDate, sameDayLate)).toBe(false);
    expect(isActionOverdue("abierta", dueDate, nextDayStart)).toBe(true);
    expect(isActionOverdue("rechazada", dueDate, nextDayStart)).toBe(true);
    expect(isActionOverdue("en_revision", dueDate, nextDayStart)).toBe(false);
    expect(isActionOverdue("aprobada", dueDate, nextDayStart)).toBe(false);
  });

  it("ACT-PRES-02: rechazada status uses critical variant", () => {
    expect(getActionStatusVariant("rechazada")).toBe("critical");
  });

  it("ACT-PRES-03: isActionDueSoon is true for abierta/rechazada within next 7 days and false when overdue or beyond 7 days", () => {
    const ref = new Date("2026-12-07T10:00:00-03:00");
    const yesterday = new Date("2026-12-06T12:00:00-03:00");
    const today = new Date("2026-12-07T12:00:00-03:00");
    const day7 = new Date("2026-12-14T12:00:00-03:00");
    const day8 = new Date("2026-12-15T12:00:00-03:00");

    expect(isActionDueSoon("abierta", yesterday, 7, ref)).toBe(false);
    expect(isActionDueSoon("abierta", today, 7, ref)).toBe(true);
    expect(isActionDueSoon("rechazada", day7, 7, ref)).toBe(true);
    expect(isActionDueSoon("abierta", day8, 7, ref)).toBe(false);
    expect(isActionDueSoon("en_revision", today, 7, ref)).toBe(false);
    expect(isActionDueSoon("aprobada", today, 7, ref)).toBe(false);
  });
});
