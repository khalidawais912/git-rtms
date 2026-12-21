import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const NOT_AUTHORIZED_PATH = "/not-authorized";

export const METHODOLOGY_ROLES = ["deputy director", "director", "department head", "super admin"];
export const ECM_ROLES = [...METHODOLOGY_ROLES, "users"];

export const hasRole = (role: string | undefined, allowed: string[]) => allowed.includes(role?.trim().toLowerCase() ?? "");

export const requireRole = (allowed: string[]) => {
  if (!hasRole(cookies().get("role")?.value, allowed)) redirect(NOT_AUTHORIZED_PATH);
};
