export type ActionResponse<T = void> =
  | { success: true; data: T }
  | {
      success: false;
      data: {
        message: string;
        errors: unknown[];
      };
    };
