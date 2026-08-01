import type { UserRole } from "../context/RoleContext";

export const DEMO_IDENTITY_OTP = "123456";

const DEMO_PERSONAL_IDS: Record<UserRole, string> = {
  admin: "001088120342",
  vtdv: "001090111286",
  vtpb: "001092114418",
  tp: "001083051234",
  ld: "001076107702",
  cv: "001095029056",
};

/**
 * Simulates a protected identity lookup for the frontend demo.
 * A production build must verify the OTP and return the identifier from the backend.
 */
export function verifyIdentityAndGetPersonalId(role: UserRole, otp: string) {
  return otp === DEMO_IDENTITY_OTP ? DEMO_PERSONAL_IDS[role] : null;
}
