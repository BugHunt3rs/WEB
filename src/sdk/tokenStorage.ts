import type { SessionUser, UserRole } from "./types/auth";

const ACCESS_TOKEN_STORAGE_KEY = "quimiport_access_token";
const JWT_SEGMENT_COUNT = 3;
const JWT_PAYLOAD_INDEX = 1;
const MILLISECONDS_PER_SECOND = 1000;
const BASE64_PADDING_UNIT = 4;

function isUserRole(value: unknown): value is UserRole {
  return value === "ADMIN" || value === "OPERATOR" || value === "DISPATCHER";
}

function decodeBase64Url(segment: string): string {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const remainder = normalized.length % BASE64_PADDING_UNIT;
  const padded =
    remainder === 0
      ? normalized
      : normalized.padEnd(normalized.length + (BASE64_PADDING_UNIT - remainder), "=");

  return atob(padded);
}

export function getStoredAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
}

export function setStoredAccessToken(token: string): void {
  localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
}

export function clearStoredAccessToken(): void {
  localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
}

export function parseSessionUserFromToken(token: string): SessionUser | null {
  const segments = token.split(".");

  if (segments.length !== JWT_SEGMENT_COUNT) {
    return null;
  }

  try {
    const payloadText = decodeBase64Url(segments[JWT_PAYLOAD_INDEX]);
    const payload = JSON.parse(payloadText) as Record<string, unknown>;
    const id = payload["id"];
    const role = payload["role"];
    const expiresAt = payload["expiresAt"];

    if (
      typeof id !== "number" ||
      !Number.isInteger(id) ||
      !isUserRole(role) ||
      typeof expiresAt !== "number" ||
      !Number.isFinite(expiresAt)
    ) {
      return null;
    }

    return { id, role, expiresAt };
  } catch {
    return null;
  }
}

export function isSessionExpired(user: SessionUser): boolean {
  const currentTimeInSeconds = Math.floor(Date.now() / MILLISECONDS_PER_SECOND);
  return user.expiresAt <= currentTimeInSeconds;
}

export function getValidStoredSession(): SessionUser | null {
  const token = getStoredAccessToken();

  if (!token) {
    return null;
  }

  const user = parseSessionUserFromToken(token);

  if (!user || isSessionExpired(user)) {
    clearStoredAccessToken();
    return null;
  }

  return user;
}
