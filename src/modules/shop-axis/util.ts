import type { ShopAxisVersion } from "@/generated/prisma/client";
import type { ShopAxis } from "@/modules/shop-axis/types";

export function toShopAxis(id: number, version: ShopAxisVersion): ShopAxis {
  return {
    id,
    name: version.name,
  };
}

export function hasShopAxisChanges(
  current: ShopAxisVersion,
  next: Partial<ShopAxisVersion>,
): boolean {
  return current.name !== next.name;
}
