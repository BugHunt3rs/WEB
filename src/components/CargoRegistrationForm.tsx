import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CARGO_REGISTRATION_MESSAGES } from "@/constants/errorMessages";
import { ROUTES } from "@/constants/routes";
import { ApiError, QUERY_KEYS, queryClient, quimiPortSdk } from "@/sdk";
import type { ChemicalCargo, NewChemicalCargo } from "@/sdk";
import { getTodayIsoDate } from "@/utils/dateFormat";

const MIN_CARGO_QUANTITY = 1;
const QUANTITY_STEP = 1;
const ICON_SIZE_SM = 16;
const EMPTY_COUNT = 0;
const INITIAL_STATUS_DESCRIPTION = "Registered";

type CargoFormValues = {
  cargoCode?: string;
  chemicalId?: string;
  quantity?: string;
  measureUnitId?: string;
  origin?: string;
  destination?: string;
  technicalManagerId?: string;
  requiredDocumentationId?: string;
  entryDate?: string;
};

type CargoRegistrationFormProps = {
  onSuccess?: (createdCargo: ChemicalCargo) => void;
  onCancel?: () => void;
};

function createInitialFormValues(): CargoFormValues {
  return { entryDate: getTodayIsoDate() };
}

function getQueryErrorMessage(error: Error | null): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  return CARGO_REGISTRATION_MESSAGES.LOAD_OPTIONS_ERROR;
}

function validateCargoForm(values: CargoFormValues): string | null {
  const {
    cargoCode = "",
    chemicalId = "",
    quantity = "",
    measureUnitId = "",
    origin = "",
    destination = "",
    technicalManagerId = "",
    requiredDocumentationId = "",
    entryDate = "",
  } = values;

  if (!technicalManagerId.trim()) {
    return CARGO_REGISTRATION_MESSAGES.MISSING_TECHNICAL_MANAGER;
  }

  if (
    !cargoCode.trim() ||
    !chemicalId.trim() ||
    !quantity.trim() ||
    !measureUnitId.trim() ||
    !origin.trim() ||
    !destination.trim() ||
    !requiredDocumentationId.trim() ||
    !entryDate.trim()
  ) {
    return CARGO_REGISTRATION_MESSAGES.MISSING_REQUIRED_FIELDS;
  }

  const numericQuantity = Number(quantity);
  if (!Number.isInteger(numericQuantity) || numericQuantity < MIN_CARGO_QUANTITY) {
    return CARGO_REGISTRATION_MESSAGES.INVALID_QUANTITY;
  }

  return null;
}

function createCargoRequest(payload: NewChemicalCargo): Promise<ChemicalCargo> {
  return quimiPortSdk.cargos.create(payload);
}

export default function CargoRegistrationForm({
  onSuccess,
  onCancel,
}: CargoRegistrationFormProps) {
  const [formValues, setFormValues] = useState<CargoFormValues>(
    createInitialFormValues,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const chemicalsQuery = useQuery({
    queryKey: QUERY_KEYS.CHEMICALS,
    queryFn: quimiPortSdk.chemicals.list,
  });

  const measureUnitiesQuery = useQuery({
    queryKey: QUERY_KEYS.MEASURE_UNITIES,
    queryFn: quimiPortSdk.measureUnities.list,
  });

  const technicalManagersQuery = useQuery({
    queryKey: QUERY_KEYS.TECHNICAL_MANAGERS,
    queryFn: quimiPortSdk.technicalManagers.list,
  });

  const documentationsQuery = useQuery({
    queryKey: QUERY_KEYS.REQUIRED_DOCUMENTATIONS,
    queryFn: quimiPortSdk.requiredDocumentations.list,
  });

  const statusesQuery = useQuery({
    queryKey: QUERY_KEYS.CARGO_STATUSES,
    queryFn: quimiPortSdk.cargoStatuses.list,
  });

  function handleCreateSuccess(createdCargo: ChemicalCargo): void {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CARGOS });
    setFormValues(createInitialFormValues());
    setErrorMessage(null);
    if (onSuccess) {
      onSuccess(createdCargo);
    }
  }

  function handleCreateError(error: Error): void {
    const message =
      error instanceof ApiError
        ? error.message
        : CARGO_REGISTRATION_MESSAGES.CREATE_ERROR;
    setErrorMessage(message);
  }

  const createMutation = useMutation({
    mutationFn: createCargoRequest,
    onSuccess: handleCreateSuccess,
    onError: handleCreateError,
  });

  const isLoading =
    chemicalsQuery.isLoading ||
    measureUnitiesQuery.isLoading ||
    technicalManagersQuery.isLoading ||
    documentationsQuery.isLoading ||
    statusesQuery.isLoading;

  const isError =
    chemicalsQuery.isError ||
    measureUnitiesQuery.isError ||
    technicalManagersQuery.isError ||
    documentationsQuery.isError ||
    statusesQuery.isError;

  const activeError =
    chemicalsQuery.error ??
    measureUnitiesQuery.error ??
    technicalManagersQuery.error ??
    documentationsQuery.error ??
    statusesQuery.error;

  function handleRetry(): void {
    chemicalsQuery.refetch();
    measureUnitiesQuery.refetch();
    technicalManagersQuery.refetch();
    documentationsQuery.refetch();
    statusesQuery.refetch();
  }

  function handleFieldChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ): void {
    const { name, value } = event.target;
    const fieldName = name as keyof CargoFormValues;

    setFormValues({ ...formValues, [fieldName]: value });
    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  const chemicals = chemicalsQuery.data ?? [];
  const activeChemicals = chemicals.filter((chemical) => chemical.status);
  const measureUnities = measureUnitiesQuery.data ?? [];
  const technicalManagers = technicalManagersQuery.data ?? [];
  const documentations = documentationsQuery.data ?? [];
  const statuses = statusesQuery.data ?? [];

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();

    const validationError = validateCargoForm(formValues);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const initialStatus = statuses.find(
      (status) => status.description === INITIAL_STATUS_DESCRIPTION,
    );
    if (!initialStatus) {
      setErrorMessage(CARGO_REGISTRATION_MESSAGES.INITIAL_STATUS_NOT_FOUND);
      return;
    }

    const {
      cargoCode = "",
      chemicalId = "",
      quantity = "",
      measureUnitId = "",
      origin = "",
      destination = "",
      technicalManagerId = "",
      requiredDocumentationId = "",
      entryDate = "",
    } = formValues;

    setErrorMessage(null);
    createMutation.mutate({
      cargo_code: cargoCode.trim(),
      chemical_id: Number(chemicalId),
      quantity: Number(quantity),
      measure_unity_id: Number(measureUnitId),
      origin: origin.trim(),
      destination: destination.trim(),
      technical_manager_id: Number(technicalManagerId),
      required_documentation_id: Number(requiredDocumentationId),
      status_id: initialStatus.id,
      entry_date: entryDate,
    });
  }

  if (isLoading) {
    return (
      <p className="text-sm text-ink-muted py-4">
        Carregando opções do formulário...
      </p>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="border-l-4 border-l-error-border bg-error-bg text-error-ink rounded-r-md p-4 flex items-center justify-between gap-4"
      >
        <p className="text-sm font-medium">
          {getQueryErrorMessage(activeError)}
        </p>
        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center gap-1.5 h-9 px-3 text-sm font-medium text-error-ink border border-error-border/40 rounded-sm bg-surface hover:bg-error-bg transition-colors cursor-pointer shrink-0"
        >
          <ArrowClockwiseIcon size={ICON_SIZE_SM} aria-hidden="true" />
          <span>Tentar novamente</span>
        </button>
      </div>
    );
  }

  const hasActiveChemicals = activeChemicals.length > EMPTY_COUNT;
  const isSubmitting = createMutation.isPending;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {!hasActiveChemicals && (
        <div
          role="alert"
          className="border-l-4 border-l-[#B45309] bg-surface-subtle text-ink px-4 py-3 text-sm rounded-r-sm space-y-1"
        >
          <p>{CARGO_REGISTRATION_MESSAGES.NO_ACTIVE_CHEMICALS}</p>
          <Link
            to={ROUTES.PRODUCTS}
            className="inline-block text-sm font-medium text-petrol hover:text-petrol-hover"
          >
            Ir para Produtos Químicos
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="cargo-code"
            className="block text-sm font-medium text-ink"
          >
            Código da carga
          </label>
          <input
            id="cargo-code"
            name="cargoCode"
            type="text"
            value={formValues.cargoCode ?? ""}
            onChange={handleFieldChange}
            disabled={isSubmitting}
            placeholder="Ex.: CARGO-200"
            className="w-full h-10 px-3 font-mono text-sm bg-surface border border-border rounded-sm text-ink placeholder:font-sans placeholder:text-ink-muted/70 disabled:bg-surface-subtle"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cargo-entry-date"
            className="block text-sm font-medium text-ink"
          >
            Data de entrada
          </label>
          <input
            id="cargo-entry-date"
            name="entryDate"
            type="date"
            value={formValues.entryDate ?? ""}
            onChange={handleFieldChange}
            disabled={isSubmitting}
            className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink tabular-nums disabled:bg-surface-subtle"
          />
        </div>

        <div className="col-span-2 space-y-1.5">
          <label
            htmlFor="cargo-chemical"
            className="block text-sm font-medium text-ink"
          >
            Produto químico (somente ativos)
          </label>
          <select
            id="cargo-chemical"
            name="chemicalId"
            value={formValues.chemicalId ?? ""}
            onChange={handleFieldChange}
            disabled={isSubmitting || !hasActiveChemicals}
            className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink disabled:bg-surface-subtle disabled:text-ink-muted"
          >
            <option value="">Selecione um produto químico</option>
            {activeChemicals.map((chemical) => (
              <option key={chemical.id} value={String(chemical.id)}>
                {chemical.name} — ONU {chemical.UN_number}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cargo-quantity"
            className="block text-sm font-medium text-ink"
          >
            Quantidade
          </label>
          <input
            id="cargo-quantity"
            name="quantity"
            type="number"
            min={MIN_CARGO_QUANTITY}
            step={QUANTITY_STEP}
            value={formValues.quantity ?? ""}
            onChange={handleFieldChange}
            disabled={isSubmitting}
            placeholder="Ex.: 500"
            className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink tabular-nums placeholder:text-ink-muted/70 disabled:bg-surface-subtle"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cargo-measure-unit"
            className="block text-sm font-medium text-ink"
          >
            Unidade de medida
          </label>
          <select
            id="cargo-measure-unit"
            name="measureUnitId"
            value={formValues.measureUnitId ?? ""}
            onChange={handleFieldChange}
            disabled={isSubmitting}
            className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink disabled:bg-surface-subtle"
          >
            <option value="">Selecione uma unidade</option>
            {measureUnities.map((unit) => (
              <option key={unit.id} value={String(unit.id)}>
                {unit.description}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cargo-origin"
            className="block text-sm font-medium text-ink"
          >
            Origem
          </label>
          <input
            id="cargo-origin"
            name="origin"
            type="text"
            value={formValues.origin ?? ""}
            onChange={handleFieldChange}
            disabled={isSubmitting}
            placeholder="Ex.: Santos"
            className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink placeholder:text-ink-muted/70 disabled:bg-surface-subtle"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cargo-destination"
            className="block text-sm font-medium text-ink"
          >
            Destino
          </label>
          <input
            id="cargo-destination"
            name="destination"
            type="text"
            value={formValues.destination ?? ""}
            onChange={handleFieldChange}
            disabled={isSubmitting}
            placeholder="Ex.: Cubatão"
            className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink placeholder:text-ink-muted/70 disabled:bg-surface-subtle"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cargo-technical-manager"
            className="block text-sm font-medium text-ink"
          >
            Responsável técnico
          </label>
          <select
            id="cargo-technical-manager"
            name="technicalManagerId"
            value={formValues.technicalManagerId ?? ""}
            onChange={handleFieldChange}
            disabled={isSubmitting}
            className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink disabled:bg-surface-subtle"
          >
            <option value="">Selecione um responsável técnico</option>
            {technicalManagers.map((manager) => (
              <option key={manager.id} value={String(manager.id)}>
                {manager.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cargo-required-documentation"
            className="block text-sm font-medium text-ink"
          >
            Documentação obrigatória
          </label>
          <select
            id="cargo-required-documentation"
            name="requiredDocumentationId"
            value={formValues.requiredDocumentationId ?? ""}
            onChange={handleFieldChange}
            disabled={isSubmitting}
            className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink disabled:bg-surface-subtle"
          >
            <option value="">Selecione a documentação exigida</option>
            {documentations.map((documentation) => (
              <option key={documentation.id} value={String(documentation.id)}>
                {documentation.description}
              </option>
            ))}
          </select>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="border-l-4 border-l-error-border bg-error-bg text-error-ink px-3 py-2.5 text-sm rounded-r-sm"
        >
          {errorMessage}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-subtle">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="h-10 px-4 text-sm font-medium text-ink border border-border rounded-md bg-surface hover:bg-surface-subtle transition-colors cursor-pointer disabled:text-ink-muted"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting || !hasActiveChemicals}
          className="h-10 px-4 text-sm font-semibold text-white bg-petrol hover:bg-petrol-hover disabled:bg-petrol-disabled rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Registrando..." : "Registrar carga"}
        </button>
      </div>
    </form>
  );
}
