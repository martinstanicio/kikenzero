"use server";

import { forbidden } from "next/navigation";

import { hasPermissions } from "@/lib/has-permissions";

export const createObservation = async () => {
  if (!(await hasPermissions({ observation: ["create"] }))) forbidden();

  return { success: true };
};
