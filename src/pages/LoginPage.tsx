import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import QuimiPortIcon from "@/components/QuimiPortIcon";
import { LOGIN_ERROR_MESSAGES } from "@/constants/errorMessages";
import { ROUTES } from "@/constants/routes";

type LoginFormValues = {
  username?: string;
  password?: string;
};

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [credentials, setCredentials] = useState<LoginFormValues>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to={ROUTES.CARGOS} replace />;
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>): void {
    const { name, value } = event.target;
    const fieldName = name as keyof LoginFormValues;

    setCredentials({ ...credentials, [fieldName]: value });

    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  function handleTogglePasswordVisibility(): void {
    setShowPassword(!showPassword);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    const { username = "", password = "" } = credentials;
    const trimmedUsername = username.trim();

    if (!trimmedUsername || !password) {
      setErrorMessage(LOGIN_ERROR_MESSAGES.MISSING_CREDENTIALS);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const { isAuthenticated: didAuthenticate, errorMessage: loginError } =
      await login({ username: trimmedUsername, password });
    setIsSubmitting(false);

    if (didAuthenticate) {
      navigate(ROUTES.CARGOS, { replace: true });
    } else {
      setErrorMessage(loginError ?? LOGIN_ERROR_MESSAGES.UNEXPECTED);
    }
  }

  return (
    <div className="min-h-screen bg-ground text-ink flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md space-y-5">
        <header className="flex items-center gap-3">
          <QuimiPortIcon />
          <div>
            <p className="text-lg font-semibold tracking-tight text-ink leading-tight">
              QuimiPort
            </p>
            <p className="text-xs text-ink-muted leading-tight">
              Operações Químicas · Porto de Santos
            </p>
          </div>
        </header>

        <main className="bg-surface border border-border rounded-md p-8 w-full">
          <div className="space-y-1 mb-6">
            <h1 className="text-xl font-semibold tracking-tight text-ink">
              Entrar no sistema
            </h1>
            <p className="text-sm text-ink-muted">
              Use suas credenciais de operador, despachante ou administrador.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="username"
                className="block text-sm font-medium text-ink"
              >
                Usuário
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                value={credentials.username ?? ""}
                onChange={handleInputChange}
                disabled={isSubmitting}
                placeholder="Digite seu usuário"
                className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink placeholder:text-ink-muted/70 disabled:bg-surface-subtle disabled:text-ink-muted"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-ink"
                >
                  Senha
                </label>
                <button
                  type="button"
                  onClick={handleTogglePasswordVisibility}
                  disabled={isSubmitting}
                  className="text-xs font-medium text-petrol hover:text-petrol-hover cursor-pointer disabled:text-ink-muted"
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={credentials.password ?? ""}
                onChange={handleInputChange}
                disabled={isSubmitting}
                placeholder="Digite sua senha"
                className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink placeholder:text-ink-muted/70 disabled:bg-surface-subtle disabled:text-ink-muted"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="border-l-4 border-l-error-border bg-error-bg text-error-ink px-3 py-2.5 text-sm rounded-r-sm"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 px-4 text-sm font-semibold text-white bg-petrol hover:bg-petrol-hover disabled:bg-petrol-disabled rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed mt-2"
            >
              {isSubmitting ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
