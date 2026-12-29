import axios, { type InternalAxiosRequestConfig } from "axios";
import {
  HTTP_METHODS,
  HTTP_STATUS_CODES,
  type HttpMethod,
} from "@/utils/httpStatusCodes";
import { ApiError, HTTP_CLIENT_ERRORS } from "./errors";
import { clearStoredAccessToken, getStoredAccessToken } from "./tokenStorage";
import type { ApiErrorResponse, ApiSuccessResponse } from "./types/api";

declare module "axios" {
  interface AxiosRequestConfig {
    requiresAuth?: boolean;
  }
}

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

const axiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

function attachAuthorizationHeader(
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
  if (config.requiresAuth !== false) {
    const token = getStoredAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
}

axiosInstance.interceptors.request.use(attachAuthorizationHeader);

function normalizeRequestError(error: unknown, requiresAuth: boolean): ApiError {
  const { errorMessage, userFriendlyErrorMessage } = HTTP_CLIENT_ERRORS.NETWORK;

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return new ApiError(
        HTTP_STATUS_CODES.NetworkError,
        errorMessage,
        userFriendlyErrorMessage,
      );
    }

    const { status, data, statusText } = error.response;
    const errorPayload = data as Partial<ApiErrorResponse> | undefined;
    const rawMessage =
      errorPayload && typeof errorPayload.error === "string"
        ? errorPayload.error
        : statusText;

    if (status === HTTP_STATUS_CODES.Unauthorized && requiresAuth) {
      clearStoredAccessToken();
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }

    return new ApiError(status, rawMessage);
  }

  return new ApiError(
    HTTP_STATUS_CODES.NetworkError,
    errorMessage,
    userFriendlyErrorMessage,
  );
}

async function request<T>(
  method: HttpMethod,
  path: string,
  data?: unknown,
  config: RequestConfig = {},
): Promise<T> {
  const { requiresAuth = true } = config;

  try {
    const { data: responseBody } = await axiosInstance.request<
      ApiSuccessResponse<T>
    >({
      method,
      url: path,
      data,
      requiresAuth,
    });
    return responseBody.data;
  } catch (error) {
    throw normalizeRequestError(error, requiresAuth);
  }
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
