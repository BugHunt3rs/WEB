import {
  HTTP_METHODS,
  HTTP_STATUS_CODES,
  type HttpMethod,
} from "@/utils/httpStatusCodes";
import { ApiError, HTTP_CLIENT_ERRORS } from "./errors";
import { clearStoredAccessToken, getStoredAccessToken } from "./tokenStorage";
import type { ApiErrorResponse, ApiSuccessResponse } from "./types/api";

const DEFAULT_API_BASE_URL = "http://localhost:3000";

type RequestConfig = {
  requiresAuth?: boolean;
};

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(
  handler: UnauthorizedHandler | null,
): void {
  unauthorizedHandler = handler;
}

function removeTrailingSlashes(url: string): string {
  const TRAILING_SLASH = "/";
  const STRING_START_INDEX = 0;
  let cleanUrl = url;

  while (cleanUrl.endsWith(TRAILING_SLASH)) {
    cleanUrl = cleanUrl.slice(
      STRING_START_INDEX,
      cleanUrl.length - TRAILING_SLASH.length,
    );
  }

  return cleanUrl;
}

function getApiBaseUrl(): string {
  const configuredUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  const baseUrl =
    configuredUrl && configuredUrl.trim().length > 0
      ? configuredUrl.trim()
      : DEFAULT_API_BASE_URL;

  return removeTrailingSlashes(baseUrl);
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  if (response.status === HTTP_STATUS_CODES.NoContent) {
    return null;
  }

  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function request<T>(
  method: HttpMethod,
  path: string,
  data?: unknown,
  config: RequestConfig = {},
): Promise<T> {
  const requiresAuth = config.requiresAuth ?? true;
  const headers: Record<string, string> = {};

  if (data !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (requiresAuth) {
    const token = getStoredAccessToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  let response: Response;

  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      method,
      headers,
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
  } catch {
    throw new ApiError(
      HTTP_STATUS_CODES.NetworkError,
      HTTP_CLIENT_ERRORS.NETWORK.errorMessage,
      HTTP_CLIENT_ERRORS.NETWORK.userFriendlyErrorMessage,
    );
  }

  const payload = await parseJsonSafely(response);

  if (!response.ok) {
    const errorPayload = payload as Partial<ApiErrorResponse> | null;
    const rawMessage =
      errorPayload && typeof errorPayload.error === "string"
        ? errorPayload.error
        : response.statusText;

    if (response.status === HTTP_STATUS_CODES.Unauthorized && requiresAuth) {
      clearStoredAccessToken();
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }

    throw new ApiError(response.status, rawMessage);
  }

  const successPayload = payload as ApiSuccessResponse<T>;
  return successPayload.data;
}

export const httpClient = {
  get<T>(path: string, config?: RequestConfig): Promise<T> {
    return request<T>(HTTP_METHODS.GET, path, undefined, config);
  },
  post<T>(path: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return request<T>(HTTP_METHODS.POST, path, data, config);
  },
  put<T>(path: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return request<T>(HTTP_METHODS.PUT, path, data, config);
  },
  patch<T>(path: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return request<T>(HTTP_METHODS.PATCH, path, data, config);
  },
  delete<T>(path: string, config?: RequestConfig): Promise<T> {
    return request<T>(HTTP_METHODS.DELETE, path, undefined, config);
  },
};
