import { USERS, type UserRole } from "@/sdk";

export const ROLE_LABELS: Record<UserRole, string> = {
  [USERS.ADMIN]: "Administrador",
  [USERS.OPERATOR]: "Operador",
  [USERS.DISPATCHER]: "Despachante",
};
