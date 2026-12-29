import { jwtDecode } from "jwt-decode";
import { USERS, type SessionUser, type UserRole } from "./types/auth";

const DEFAULT_ACCESS_TOKEN_STORAGE_KEY = "quimiport_access_token";
const MILLISECONDS_PER_SECOND = 1000;
const VALID_USER_ROLES: readonly string[] = Object.values(USERS);

type DecodedTokenPayload = {
  id?: number;
  role?: string;
  exp?: number;
  expiresAt?: number;
};

function isUserRole(value: string | undefined): value is UserRole {
  return typeof value === "string" && VALID_USER_ROLES.includes(value);
}

function getAccessTokenStorageKey(): string {
  const configuredKey = import.meta.env.VITE_ACCESS_TOKEN_STORAGE_KEY as
    | string
    | undefined;

  return configuredKey && configuredKey.trim().length > 0
    ? configuredKey.trim()
    : DEFAULT_ACCESS_TOKEN_STORAGE_KEY;
}

export function getStoredAccessToken(): string | null {
  return localStorage.getItem(getAccessTokenStorageKey());
}

export function setStoredAccessToken(token: string): void {
  localStorage.setItem(getAccessTokenStorageKey(), token);
}

export function clearStoredAccessToken(): void {
  localStorage.removeItem(getAccessTokenStorageKey());
}

function isSessionUser(candidate: {
  id?: number;
  role?: string;
  expiresAt?: number;
}): candidate is SessionUser {
  const { id, role, expiresAt } = candidate;

  return (
    typeof id === "number" &&
    Number.isInteger(id) &&
    isUserRole(role) &&
    typeof expiresAt === "number" &&
    Number.isFinite(expiresAt)
  );
}

export function getSessionUserFromToken(token: string): SessionUser | null {
  try {
    const { id, role, exp, expiresAt } = jwtDecode<DecodedTokenPayload>(token);
    const candidate = { id, role, expiresAt: exp ?? expiresAt };

    return isSessionUser(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function isSessionExpired(user: SessionUser): boolean {
  const { expiresAt } = user;
  const currentTimeInSeconds = Math.floor(Date.now() / MILLISECONDS_PER_SECOND);
  return expiresAt <= currentTimeInSeconds;
}

export function getValidStoredSession(): SessionUser | null {
  const token = getStoredAccessToken();

  if (!token) {
    return null;
  }

  const user = getSessionUserFromToken(token);

  if (!user || isSessionExpired(user)) {
    clearStoredAccessToken();
    return null;
  }

  return user;
}
