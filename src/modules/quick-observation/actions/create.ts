"use server";

import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";

export const createQuickObservation = async () => {
  if (!(await hasPermissions({ "quick-observation": ["create"] }))) forbidden();

  return { success: true };
};
