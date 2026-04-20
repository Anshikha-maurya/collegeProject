/** Canonical RBAC roles for BookMyStay (shared between frontend/backend conventions). */
export const ROLES = {
  GUEST: "guest",
  HOST: "host",
  ADMIN: "admin",
};

/** Legacy role stored in older databases — migrate to GUEST. */
export const LEGACY_GUEST_ROLE = "user";

export const BOOKING_ROLES = [ROLES.GUEST, ROLES.HOST];
