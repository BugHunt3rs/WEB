export type ChemicalCargo = {
  id: number;
  cargo_code: string;
  chemical_id: number;
  quantity: number;
  measure_unity_id: number;
  origin: string;
  destination: string;
  technical_manager_id: number;
  required_documentation_id: number;
  delivered_documentation_id: number | null;
  status_id: number;
  entry_date: string;
  create_date: string;
  update_date: string;
};

export type NewChemicalCargo = Omit<
  ChemicalCargo,
  "id" | "delivered_documentation_id" | "create_date" | "update_date"
>;

export type ChemicalCargoStatusItem = {
  id: number;
  description: string;
  create_date: string;
};

export type CargoStatusTransitionRule = {
  allowedNext: string[];
  requiresDocumentationFor: string[];
  isTerminal: boolean;
};

export type CargoStatusTransitionsMap = Record<
  string,
  CargoStatusTransitionRule
>;
