export type Chemical = {
  id: number;
  name: string;
  description: string;
  UN_number: string;
  risk_class_id: number;
  compatibility_group_id: number;
  status: boolean;
  create_date: string;
  update_date: string;
};

export type NewChemical = Omit<Chemical, "id" | "create_date" | "update_date">;

export type UpdateChemical = Partial<NewChemical>;
