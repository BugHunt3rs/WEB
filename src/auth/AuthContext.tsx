import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  APP_ERROR_MESSAGES,
  LOGIN_ERROR_MESSAGES,
} from "@/constants/errorMessages";
import {
  ApiError,
  USERS,
  clearStoredAccessToken,
  getValidStoredSession,
  isSessionExpired,
  getSessionUserFromToken,
  queryClient,
  quimiPortSdk,
  setStoredAccessToken,
  setUnauthorizedHandler,
} from "@/sdk";
import type { AuthCredentials, LoginResult, SessionUser, UserRole } from "@/sdk";

const OPERATIONAL_ROLES: readonly UserRole[] = [USERS.ADMIN, USERS.OPERATOR];

type AuthContextValue = {
  user: SessionUser | null;
  isAuthenticated: boolean;
  canMutate: boolean;
  login: (credentials: AuthCredentials) => Promise<LoginResult>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

export default function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<SessionUser | null>(getValidStoredSession);

  function clearSession(): void {
    clearStoredAccessToken();
    queryClient.clear();
    setUser(null);
  }

  function registerUnauthorizedHandler(): () => void {
    setUnauthorizedHandler(clearSession);
    return function cleanupUnauthorizedHandler(): void {
      setUnauthorizedHandler(null);
    };
  }

  useEffect(registerUnauthorizedHandler, []);

  async function login(credentials: AuthCredentials): Promise<LoginResult> {
    try {
      const { access_token } = await quimiPortSdk.auth.login(credentials);
      const sessionUser = getSessionUserFromToken(access_token);

      if (!sessionUser || isSessionExpired(sessionUser)) {
        clearStoredAccessToken();
        return {
          isAuthenticated: false,
          errorMessage: LOGIN_ERROR_MESSAGES.INVALID_SESSION,
        };
      }

      setStoredAccessToken(access_token);
      setUser(sessionUser);
      return { isAuthenticated: true };
    } catch (error) {
      if (error instanceof ApiError) {
        return { isAuthenticated: false, errorMessage: error.message };
      }

      return {
        isAuthenticated: false,
        errorMessage: LOGIN_ERROR_MESSAGES.UNEXPECTED,
      };
    }
  }

  const isAuthenticated = user !== null;
  const canMutate = user !== null && OPERATIONAL_ROLES.includes(user.role);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        canMutate,
        login,
        logout: clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(APP_ERROR_MESSAGES.MISSING_AUTH_PROVIDER);
  }

  return context;
}
