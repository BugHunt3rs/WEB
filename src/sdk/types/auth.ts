export type UserRole = "ADMIN" | "OPERATOR" | "DISPATCHER";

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
