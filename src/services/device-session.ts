import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
export const deviceCookie = "trippath-device";
export interface TripOwner {
  kind: "device" | "account";
  id: string;
}
// The cookie is an anonymous bearer capability, not an account or a fabricated login.
// A future authenticated session resolver can return an account owner at this boundary.
export async function resolveOwner(create = false) {
  const existing = (await cookies()).get(deviceCookie)?.value;
  const token =
    existing && /^[A-Za-z0-9_-]{32,64}$/.test(existing)
      ? existing
      : create
        ? randomBytes(32).toString("base64url")
        : undefined;
  return token
    ? {
        token,
        owner: {
          kind: "device" as const,
          id: createHash("sha256").update(token).digest("hex"),
        },
      }
    : undefined;
}
