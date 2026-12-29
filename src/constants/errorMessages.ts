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

export const CARGO_LIST_MESSAGES = {
  LOAD_ERROR: "Não foi possível carregar a lista de cargas químicas.",
  UNKNOWN_CHEMICAL: "Produto não identificado",
  UNKNOWN_STATUS: "Status desconhecido",
} as const;

export const CARGO_DETAILS_MESSAGES = {
  INVALID_ID: "Identificador de carga inválido.",
  LOAD_ERROR: "Não foi possível carregar os detalhes da carga.",
  DELIVER_DOCUMENTATION_ERROR:
    "Não foi possível registrar a entrega da documentação.",
  DELIVER_DOCUMENTATION_SUCCESS:
    "Entrega da documentação obrigatória registrada com sucesso.",
  NOT_INFORMED: "Não informado",
} as const;

export const CARGO_REGISTRATION_MESSAGES = {
  LOAD_OPTIONS_ERROR:
    "Não foi possível carregar os dados necessários para o formulário.",
  MISSING_REQUIRED_FIELDS:
    "Preencha todos os campos obrigatórios para registrar a carga.",
  MISSING_TECHNICAL_MANAGER: "Selecione o responsável técnico pela carga.",
  INVALID_QUANTITY:
    "A quantidade deve ser um número inteiro maior que zero.",
  INITIAL_STATUS_NOT_FOUND:
    "Não foi possível identificar o status inicial de registro na API.",
  NO_ACTIVE_CHEMICALS:
    "Nenhum produto químico ativo disponível. Cadastre ou ative um produto antes de registrar uma carga.",
  CREATE_ERROR: "Não foi possível registrar a carga química.",
  CREATE_SUCCESS: "Carga química registrada com sucesso.",
} as const;
