import { httpClient } from "./httpClient";
import type { AuthCredentials, AuthResponseData } from "./types/auth";
import type { Chemical, NewChemical, UpdateChemical } from "./types/chemical";
import type {
  CargoStatusTransitionsMap,
  ChemicalCargo,
  ChemicalCargoStatusItem,
  NewChemicalCargo,
} from "./types/chemicalCargo";
import type { CompatibilityGroup } from "./types/compatibilityGroup";
import type { MeasureUnit } from "./types/measureUnit";
import type { RequiredDocumentation } from "./types/requiredDocumentation";
import type { RiskClass } from "./types/riskClass";
import type { TechnicalManager } from "./types/technicalManager";

export const quimiPortSdk = {
  auth: {
    login(credentials: AuthCredentials): Promise<AuthResponseData> {
      return httpClient.post<AuthResponseData>("/v1/auth", credentials, {
        requiresAuth: false,
      });
    },
  },
  chemicals: {
    list(): Promise<Chemical[]> {
      return httpClient.get<Chemical[]>("/v1/chemical");
    },
    getById(id: number): Promise<Chemical> {
      return httpClient.get<Chemical>(`/v1/chemical/${id}`);
    },
    create(payload: NewChemical): Promise<Chemical> {
      return httpClient.post<Chemical>("/v1/chemical", payload);
    },
    update(id: number, payload: UpdateChemical): Promise<Chemical> {
      return httpClient.patch<Chemical>(`/v1/chemical/${id}`, payload);
    },
    deactivate(id: number): Promise<Chemical> {
      return httpClient.patch<Chemical>(`/v1/chemical/deactivate/${id}`);
    },
  },
  cargos: {
    list(): Promise<ChemicalCargo[]> {
      return httpClient.get<ChemicalCargo[]>("/v1/chemicalCargo");
    },
    getById(id: number): Promise<ChemicalCargo> {
      return httpClient.get<ChemicalCargo>(`/v1/chemicalCargo/${id}`);
    },
    create(payload: NewChemicalCargo): Promise<ChemicalCargo> {
      return httpClient.post<ChemicalCargo>("/v1/chemicalCargo", payload);
    },
    updateStatus(id: number, statusId: number): Promise<ChemicalCargo> {
      return httpClient.patch<ChemicalCargo>(`/v1/chemicalCargo/${id}`, {
        status_id: statusId,
      });
    },
    deliverDocumentation(
      id: number,
      documentationId: number,
    ): Promise<ChemicalCargo> {
      return httpClient.patch<ChemicalCargo>(
        `/v1/chemicalCargo/documentation/${id}`,
        { documentation_id: documentationId },
      );
    },
    release(id: number): Promise<ChemicalCargo> {
      return httpClient.patch<ChemicalCargo>(`/v1/chemicalCargo/release/${id}`);
    },
    block(id: number): Promise<ChemicalCargo> {
      return httpClient.patch<ChemicalCargo>(`/v1/chemicalCargo/block/${id}`);
    },
    cancel(id: number): Promise<ChemicalCargo> {
      return httpClient.patch<ChemicalCargo>(`/v1/chemicalCargo/cancel/${id}`);
    },
  },
  cargoStatuses: {
    list(): Promise<ChemicalCargoStatusItem[]> {
      return httpClient.get<ChemicalCargoStatusItem[]>(
        "/v1/chemicalCargoStatus",
      );
    },
    transitions(): Promise<CargoStatusTransitionsMap> {
      return httpClient.get<CargoStatusTransitionsMap>(
        "/v1/chemicalCargoStatus/transitions",
      );
    },
  },
  riskClasses: {
    list(): Promise<RiskClass[]> {
      return httpClient.get<RiskClass[]>("/v1/riskClass");
    },
  },
  compatibilityGroups: {
    list(): Promise<CompatibilityGroup[]> {
      return httpClient.get<CompatibilityGroup[]>("/v1/compatibilityGroup");
    },
  },
  measureUnities: {
    list(): Promise<MeasureUnit[]> {
      return httpClient.get<MeasureUnit[]>("/v1/measureUnity");
    },
  },
  requiredDocumentations: {
    list(): Promise<RequiredDocumentation[]> {
      return httpClient.get<RequiredDocumentation[]>(
        "/v1/requiredDocumentation",
      );
    },
  },
  technicalManagers: {
    list(): Promise<TechnicalManager[]> {
      return httpClient.get<TechnicalManager[]>("/v1/technicalManager");
    },
  },
};
