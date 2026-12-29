export type CargoStatusDescription =
  | "Registered"
  | "Under Analyses"
  | "Under inspection"
  | "Released"
  | "Blocked"
  | "Moving"
  | "Done"
  | "Canceled";

export type CargoStatusPresentation = {
  label: string;
  stripeColorClass: string;
};

const DEFAULT_STRIPE_COLOR_CLASS = "border-l-[#475569]";

export const CARGO_STATUS_PRESENTATION: Record<
  CargoStatusDescription,
  CargoStatusPresentation
> = {
  Registered: {
    label: "Registrada",
    stripeColorClass: "border-l-[#475569]",
  },
  "Under Analyses": {
    label: "Em análise",
    stripeColorClass: "border-l-[#1D4ED8]",
  },
  "Under inspection": {
    label: "Em inspeção",
    stripeColorClass: "border-l-[#B45309]",
  },
  Released: {
    label: "Liberada",
    stripeColorClass: "border-l-[#0F766E]",
  },
  Blocked: {
    label: "Bloqueada",
    stripeColorClass: "border-l-[#B91C1C]",
  },
  Moving: {
    label: "Em movimentação",
    stripeColorClass: "border-l-[#0369A1]",
  },
  Done: {
    label: "Finalizada",
    stripeColorClass: "border-l-[#15803D]",
  },
  Canceled: {
    label: "Cancelada",
    stripeColorClass: "border-l-[#64748B]",
  },
};

export function getCargoStatusPresentation(
  description: string,
): CargoStatusPresentation {
  if (description in CARGO_STATUS_PRESENTATION) {
    return CARGO_STATUS_PRESENTATION[description as CargoStatusDescription];
  }

  return {
    label: description,
    stripeColorClass: DEFAULT_STRIPE_COLOR_CLASS,
  };
}
