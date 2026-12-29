import { QueryClient } from "@tanstack/react-query";

const DEFAULT_QUERY_RETRY_COUNT = 1;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: DEFAULT_QUERY_RETRY_COUNT,
      refetchOnWindowFocus: false,
    },
  },
});

export const QUERY_KEYS = {
  CARGOS: ["cargos"] as const,
  CHEMICALS: ["chemicals"] as const,
  CARGO_STATUSES: ["cargoStatuses"] as const,
  CARGO_STATUS_TRANSITIONS: ["cargoStatusTransitions"] as const,
  RISK_CLASSES: ["riskClasses"] as const,
  COMPATIBILITY_GROUPS: ["compatibilityGroups"] as const,
  MEASURE_UNITIES: ["measureUnities"] as const,
  REQUIRED_DOCUMENTATIONS: ["requiredDocumentations"] as const,
  TECHNICAL_MANAGERS: ["technicalManagers"] as const,
};
