"use server";

import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";

export const getObservations = async () => {
  if (!(await hasPermissions({ observation: ["read"] }))) forbidden();

  return { success: true, data: [] };
};
