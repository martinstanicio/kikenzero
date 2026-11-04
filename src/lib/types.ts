import { useSession } from "@/auth/client";

export type ActionResponse<T = void> =
  | { success: true; data: T }
  | {
      success: false;
      data: {
        message: string;
        errors: unknown[];
      };
    };

export type User = NonNullable<ReturnType<typeof useSession>["data"]>["user"];
