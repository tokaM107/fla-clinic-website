import { cookies } from "next/headers";
import { cache } from "react";

type StaffAccess =
  | { status: "allowed"; cookie: string; displayName: string }
  | { status: "signIn" | "forbidden" | "error" };

const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";

// Share the session check within one server render, never across users.
export const getStaffAccess = cache(async (): Promise<StaffAccess> => {
  const session = (await cookies()).get("fla_session");
  if (!session) return { status: "signIn" };

  const cookie = `fla_session=${encodeURIComponent(session.value)}`;
  try {
    const response = await fetch(`${backendUrl}/api/auth/me`, {
      headers: { Cookie: cookie },
      cache: "no-store",
    });
    if (response.status === 401) return { status: "signIn" };
    if (response.status === 403) return { status: "forbidden" };
    if (!response.ok) return { status: "error" };

    const { roles, displayName } = await response.json();
    if (!Array.isArray(roles) || typeof displayName !== "string" || !displayName.trim()) {
      return { status: "error" };
    }
    if (!roles.includes("staff") && !roles.includes("system_admin")) {
      return { status: "forbidden" };
    }
    return { status: "allowed", cookie, displayName: displayName.trim() };
  } catch {
    return { status: "error" };
  }
});
