import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "./db";

export type Role = "EMPLOYEE" | "HR";

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  employee_code: string;
  department: string | null;
  role: Role;
};

const COOKIE_NAME = "mms_session";
const SESSION_DAYS = 7;

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable is required in production");
  }
  return new TextEncoder().encode(secret ?? "dev-only-secret");
}

export async function createSession(userId: number) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    const row = getDb()
      .prepare(
        "SELECT id, name, email, employee_code, department, role FROM users WHERE id = ? AND active = 1",
      )
      .get(Number(payload.sub)) as CurrentUser | undefined;
    return row ?? null;
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireHR(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "HR") redirect("/meals");
  return user;
}
