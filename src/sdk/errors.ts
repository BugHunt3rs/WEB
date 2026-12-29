import { HTTP_STATUS_CODES } from "@/utils/httpStatusCodes";

export const HTTP_CLIENT_ERRORS = {
  NETWORK: {
    errorMessage: "Network error",
    userFriendlyErrorMessage:
      "Não foi possível conectar ao servidor. Verifique se a API está em execução.",
  },
} as const;

const KNOWN_ERROR_TRANSLATIONS: Record<string, string> = {
  "Invalid credentials": "Usuário ou senha inválidos.",
  "Authentication required": "Sua sessão expirou. Faça login novamente.",
  "Insufficient permissions": "Você não tem permissão para realizar esta operação.",
  "Documentation not delivered": "A documentação obrigatória ainda não foi entregue.",
  "Cargo status is blocked": "A carga está bloqueada e só pode ser cancelada.",
  "Cargo status is canceled": "A carga já está cancelada e não pode ser alterada.",
  "Status transition not allowed":
    "Transição de status não permitida para o estado atual da carga.",
  "Invalid ID": "Identificador inválido.",
  "Not Found": "Registro não encontrado.",
  "Bad Request": "Dados inválidos. Verifique os campos preenchidos.",
  "Email or username already in use": "E-mail ou usuário já cadastrado.",
};

const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  [HTTP_STATUS_CODES.BadRequest]:
    "Dados inválidos. Verifique as informações enviadas.",
  [HTTP_STATUS_CODES.Unauthorized]:
    "Sua sessão expirou ou as credenciais são inválidas.",
  [HTTP_STATUS_CODES.Forbidden]:
    "Você não tem permissão para realizar esta operação.",
  [HTTP_STATUS_CODES.NotFound]: "Registro não encontrado.",
  [HTTP_STATUS_CODES.Conflict]:
    "Operação bloqueada pelas regras de negócio.",
};

const DEFAULT_FALLBACK_MESSAGE =
  "Não foi possível concluir a operação no servidor.";

export function translateApiErrorMessage(
  rawMessage: string,
  status: number,
): string {
  const matchedTranslations = Object.entries(KNOWN_ERROR_TRANSLATIONS)
    .filter(([apiFragment]) => rawMessage.includes(apiFragment))
    .map(([, translated]) => translated);

  if (matchedTranslations.length > 0) {
    return matchedTranslations.join(" ");
  }

  return STATUS_FALLBACK_MESSAGES[status] ?? DEFAULT_FALLBACK_MESSAGE;
}

export class ApiError extends Error {
  readonly status: number;
  readonly rawMessage: string;

  constructor(status: number, rawMessage: string, message?: string) {
    super(message ?? translateApiErrorMessage(rawMessage, status));
    this.name = "ApiError";
    this.status = status;
    this.rawMessage = rawMessage;
  }
}
