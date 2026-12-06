import { test, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mockCookieStore = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
};

vi.mock("next/headers", () => ({
  cookies: vi.fn(() => mockCookieStore),
}));

const mockSign = vi.fn().mockResolvedValue("mock-jwt-token");

vi.mock("jose", () => {
  const instance = {
    setProtectedHeader: vi.fn().mockReturnThis(),
    setExpirationTime: vi.fn().mockReturnThis(),
    setIssuedAt: vi.fn().mockReturnThis(),
    sign: (...args: unknown[]) => mockSign(...args),
  };
  return {
    SignJWT: vi.fn(() => instance),
    jwtVerify: vi.fn(),
  };
});

beforeEach(() => {
  vi.clearAllMocks();
});

test("createSession sets an httpOnly cookie named auth-token", async () => {
  const { createSession } = await import("@/lib/auth");

  await createSession("user-123", "test@example.com");

  expect(mockCookieStore.set).toHaveBeenCalledOnce();
  const [name, token, options] = mockCookieStore.set.mock.calls[0];

  expect(name).toBe("auth-token");
  expect(token).toBe("mock-jwt-token");
  expect(options.httpOnly).toBe(true);
  expect(options.sameSite).toBe("lax");
  expect(options.path).toBe("/");
});

test("createSession cookie expires 7 days from now", async () => {
  const { createSession } = await import("@/lib/auth");

  const before = Date.now();
  await createSession("user-123", "test@example.com");
  const after = Date.now();

  const [, , options] = mockCookieStore.set.mock.calls[0];
  const expiresMs = options.expires.getTime();
  const sevenDays = 7 * 24 * 60 * 60 * 1000;

  expect(expiresMs).toBeGreaterThanOrEqual(before + sevenDays);
  expect(expiresMs).toBeLessThanOrEqual(after + sevenDays);
});

test("createSession builds JWT with userId and email", async () => {
  const { SignJWT } = await import("jose");
  const { createSession } = await import("@/lib/auth");

  await createSession("user-123", "test@example.com");

  const payload = (SignJWT as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0];
  expect(payload.userId).toBe("user-123");
  expect(payload.email).toBe("test@example.com");
});

test("createSession is not secure in development", async () => {
  const { createSession } = await import("@/lib/auth");

  await createSession("user-123", "test@example.com");

  const [, , options] = mockCookieStore.set.mock.calls[0];
  expect(options.secure).toBe(false);
});

test("getSession returns payload from a valid token", async () => {
  const { jwtVerify } = await import("jose");
  const { getSession } = await import("@/lib/auth");

  const mockPayload = { userId: "user-123", email: "test@example.com" };
  (jwtVerify as ReturnType<typeof vi.fn>).mockResolvedValue({ payload: mockPayload });
  mockCookieStore.get.mockReturnValue({ value: "valid-token" });

  const session = await getSession();

  expect(session).toEqual(mockPayload);
  expect(jwtVerify).toHaveBeenCalledWith("valid-token", expect.anything());
});

test("getSession returns null when no cookie exists", async () => {
  const { getSession } = await import("@/lib/auth");

  mockCookieStore.get.mockReturnValue(undefined);

  const session = await getSession();
  expect(session).toBeNull();
});

test("getSession returns null for an invalid token", async () => {
  const { jwtVerify } = await import("jose");
  const { getSession } = await import("@/lib/auth");

  (jwtVerify as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("invalid"));
  mockCookieStore.get.mockReturnValue({ value: "bad-token" });

  const session = await getSession();
  expect(session).toBeNull();
});
