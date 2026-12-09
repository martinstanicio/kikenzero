import { describe, expect, it } from "vitest";

import { formatQuickObservationCode } from "@/modules/quick-observation/util";

describe("quick-observation util", () => {
  it("QO-UTIL-01: formatQuickObservationCode formats OBS-${id}", () => {
    expect(formatQuickObservationCode(1)).toBe("OBS-1");
    expect(formatQuickObservationCode(42)).toBe("OBS-42");
  });
});
