export const USERS = {
  ADMIN: "ADMIN",
  OPERATOR: "OPERATOR",
  DISPATCHER: "DISPATCHER",
} as const;

export type UserRole = (typeof USERS)[keyof typeof USERS];

export type SessionUser = {
  id: number;
  role: UserRole;
  expiresAt: number;
};

export type AuthCredentials = {
  username: string;
  password: string;
};

export type AuthResponseData = {
  access_token: string;
};

export type LoginResult = {
  isAuthenticated: boolean;
  errorMessage?: string;
};
