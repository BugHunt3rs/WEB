export const LOGIN_ERROR_MESSAGES = {
  MISSING_CREDENTIALS: "Informe usuário e senha para continuar.",
  INVALID_SESSION:
    "Não foi possível validar a sessão retornada pelo servidor.",
  UNEXPECTED: "Não foi possível realizar o login. Tente novamente.",
} as const;

export const APP_ERROR_MESSAGES = {
  MOUNT_FAILURE:
    "Não foi possível iniciar a interface. Recarregue a página ou contate o suporte técnico.",
  MISSING_AUTH_PROVIDER: "useAuth deve ser utilizado dentro de AuthProvider.",
} as const;
