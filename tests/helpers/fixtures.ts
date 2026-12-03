export type MockUser = {
  id: string | number;
  name: string;
  email: string;
  role?: string | null;
  position: string;
  organizationalUnit: string;
  supervisorId: number;
  active?: boolean;
};

export function createMockUser(overrides: Partial<MockUser> = {}): MockUser {
  return {
    id: 1,
    name: "Test User",
    email: "test@example.com",
    role: "user",
    position: "Engineer",
    organizationalUnit: "Operations",
    supervisorId: 2,
    active: true,
    ...overrides,
  };
}

export const NEXT_FORBIDDEN_ERROR = new Error("NEXT_FORBIDDEN");
export const NEXT_NOT_FOUND_ERROR = new Error("NEXT_NOT_FOUND");
export function createRedirectError(url: string): Error {
  return new Error(`NEXT_REDIRECT:${url}`);
}
