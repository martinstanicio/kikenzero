import { describe, expect, it } from "vitest";

import { bosTemplateFormSchema } from "@/modules/bos-template/types";

describe("bosTemplateFormSchema", () => {
  it("BOS-TPL-TYPE-01: accepts valid template with trimmed title, optional description, and >= 1 non-empty behavior", () => {
    const valid = bosTemplateFormSchema.parse({
      title: "  Uso de EPP en Prensas  ",
      description: "  Observación de protección auditiva y visual  ",
      items: ["  Usa protección auditiva  ", "Verifica parada de máquina"],
    });

    expect(valid).toEqual({
      title: "Uso de EPP en Prensas",
      description: "Observación de protección auditiva y visual",
      items: ["Usa protección auditiva", "Verifica parada de máquina"],
    });

    const withoutDescription = bosTemplateFormSchema.parse({
      title: "Orden y Limpieza",
      description: null,
      items: ["Mantiene pasillos despejados"],
    });

    expect(withoutDescription.description).toBeNull();
  });

  it("BOS-TPL-TYPE-02: rejects blank title, empty items, blank item, item > 500 chars, or unknown keys", () => {
    expect(() =>
      bosTemplateFormSchema.parse({
        title: "   ",
        items: ["Conducta 1"],
      }),
    ).toThrow();

    expect(() =>
      bosTemplateFormSchema.parse({
        title: "Plantilla",
        items: [],
      }),
    ).toThrow();

    expect(() =>
      bosTemplateFormSchema.parse({
        title: "Plantilla",
        items: ["   "],
      }),
    ).toThrow();

    expect(() =>
      bosTemplateFormSchema.parse({
        title: "Plantilla",
        items: ["a".repeat(501)],
      }),
    ).toThrow();

    expect(() =>
      bosTemplateFormSchema.parse({
        title: "Plantilla",
        items: ["Conducta 1"],
        extra: true,
      }),
    ).toThrow();
  });
});
