import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowClockwiseIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  FileTextIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/auth/AuthContext";
import CargoStatusTag from "@/components/CargoStatusTag";
import {
  CARGO_DETAILS_MESSAGES,
  CARGO_LIST_MESSAGES,
} from "@/constants/errorMessages";
import { ROUTES } from "@/constants/routes";
import { ApiError, QUERY_KEYS, queryClient, quimiPortSdk } from "@/sdk";
import type { ChemicalCargo } from "@/sdk";
import { formatDateOnly, formatDateTime } from "@/utils/dateFormat";

const MIN_VALID_ID = 1;
const ICON_SIZE_SM = 16;

type DeliverDocumentationPayload = {
  cargoId: number;
  documentationId: number;
};

type DocumentationFeedback = {
  type: "success" | "error";
  message: string;
};

function getQueryErrorMessage(error: Error | null): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  return CARGO_DETAILS_MESSAGES.LOAD_ERROR;
}

function getCargoStatusUpdatePath(cargoId: number): string {
  return `${ROUTES.CARGOS}/${cargoId}/status`;
}

function deliverDocumentationRequest({
  cargoId,
  documentationId,
}: DeliverDocumentationPayload): Promise<ChemicalCargo> {
  return quimiPortSdk.cargos.deliverDocumentation(cargoId, documentationId);
}

export default function CargoDetailsPage() {
  const { id } = useParams();
  const { canMutate } = useAuth();
  const [documentationFeedback, setDocumentationFeedback] =
    useState<DocumentationFeedback | null>(null);

  const numericId = Number(id);
  const isValidId =
    Boolean(id) && Number.isInteger(numericId) && numericId >= MIN_VALID_ID;

  function fetchCargo(): Promise<ChemicalCargo> {
    return quimiPortSdk.cargos.getById(numericId);
  }

  const cargoQuery = useQuery({
    queryKey: [...QUERY_KEYS.CARGOS, numericId],
    queryFn: fetchCargo,
    enabled: isValidId,
  });

  const chemicalsQuery = useQuery({
    queryKey: QUERY_KEYS.CHEMICALS,
    queryFn: quimiPortSdk.chemicals.list,
    enabled: isValidId,
  });

  const statusesQuery = useQuery({
    queryKey: QUERY_KEYS.CARGO_STATUSES,
    queryFn: quimiPortSdk.cargoStatuses.list,
    enabled: isValidId,
  });

  const riskClassesQuery = useQuery({
    queryKey: QUERY_KEYS.RISK_CLASSES,
    queryFn: quimiPortSdk.riskClasses.list,
    enabled: isValidId,
  });

  const compatibilityGroupsQuery = useQuery({
    queryKey: QUERY_KEYS.COMPATIBILITY_GROUPS,
    queryFn: quimiPortSdk.compatibilityGroups.list,
    enabled: isValidId,
  });

  const measureUnitiesQuery = useQuery({
    queryKey: QUERY_KEYS.MEASURE_UNITIES,
    queryFn: quimiPortSdk.measureUnities.list,
    enabled: isValidId,
  });

  const documentationsQuery = useQuery({
    queryKey: QUERY_KEYS.REQUIRED_DOCUMENTATIONS,
    queryFn: quimiPortSdk.requiredDocumentations.list,
    enabled: isValidId,
  });

  const technicalManagersQuery = useQuery({
    queryKey: QUERY_KEYS.TECHNICAL_MANAGERS,
    queryFn: quimiPortSdk.technicalManagers.list,
    enabled: isValidId,
  });

  function handleDeliverSuccess(updatedCargo: ChemicalCargo): void {
    queryClient.setQueryData([...QUERY_KEYS.CARGOS, numericId], updatedCargo);
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CARGOS });
    setDocumentationFeedback({
      type: "success",
      message: CARGO_DETAILS_MESSAGES.DELIVER_DOCUMENTATION_SUCCESS,
    });
  }

  function handleDeliverError(error: Error): void {
    const message =
      error instanceof ApiError
        ? error.message
        : CARGO_DETAILS_MESSAGES.DELIVER_DOCUMENTATION_ERROR;

    setDocumentationFeedback({ type: "error", message });
  }

  const deliverMutation = useMutation({
    mutationFn: deliverDocumentationRequest,
    onSuccess: handleDeliverSuccess,
    onError: handleDeliverError,
  });

  const isLoading =
    cargoQuery.isLoading ||
    chemicalsQuery.isLoading ||
    statusesQuery.isLoading ||
    riskClassesQuery.isLoading ||
    compatibilityGroupsQuery.isLoading ||
    measureUnitiesQuery.isLoading ||
    documentationsQuery.isLoading ||
    technicalManagersQuery.isLoading;

  const isError =
    cargoQuery.isError ||
    chemicalsQuery.isError ||
    statusesQuery.isError ||
    riskClassesQuery.isError ||
    compatibilityGroupsQuery.isError ||
    measureUnitiesQuery.isError ||
    documentationsQuery.isError ||
    technicalManagersQuery.isError;

  const activeError =
    cargoQuery.error ??
    chemicalsQuery.error ??
    statusesQuery.error ??
    riskClassesQuery.error ??
    compatibilityGroupsQuery.error ??
    measureUnitiesQuery.error ??
    documentationsQuery.error ??
    technicalManagersQuery.error;

  function handleRetry(): void {
    cargoQuery.refetch();
    chemicalsQuery.refetch();
    statusesQuery.refetch();
    riskClassesQuery.refetch();
    compatibilityGroupsQuery.refetch();
    measureUnitiesQuery.refetch();
    documentationsQuery.refetch();
    technicalManagersQuery.refetch();
  }

  function handleDeliverDocumentation(): void {
    if (!cargoQuery.data) {
      return;
    }

    const { id: cargoId, required_documentation_id } = cargoQuery.data;
    setDocumentationFeedback(null);
    deliverMutation.mutate({
      cargoId,
      documentationId: required_documentation_id,
    });
  }

  const backLink = (
    <Link
      to={ROUTES.CARGOS}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-petrol hover:text-petrol-hover"
    >
      <ArrowLeftIcon size={ICON_SIZE_SM} aria-hidden="true" />
      <span>Voltar para cargas</span>
    </Link>
  );

  if (!isValidId) {
    return (
      <div className="space-y-5">
        {backLink}
        <section
          role="alert"
          className="border-l-4 border-l-error-border bg-error-bg text-error-ink rounded-r-md p-5 text-sm font-medium"
        >
          {CARGO_DETAILS_MESSAGES.INVALID_ID}
        </section>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-5">
        {backLink}
        <section className="bg-surface border border-border rounded-md p-8 text-center">
          <p className="text-sm text-ink-muted">
            Carregando detalhes da carga...
          </p>
        </section>
      </div>
    );
  }

  if (isError || !cargoQuery.data) {
    return (
      <div className="space-y-5">
        {backLink}
        <section
          role="alert"
          className="border-l-4 border-l-error-border bg-error-bg text-error-ink rounded-r-md p-5 flex items-center justify-between gap-4"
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
        </section>
      </div>
    );
  }

  const {
    id: cargoId,
    cargo_code,
    chemical_id,
    quantity,
    measure_unity_id,
    origin,
    destination,
    technical_manager_id,
    required_documentation_id,
    delivered_documentation_id,
    status_id,
    entry_date,
    create_date,
    update_date,
  } = cargoQuery.data;

  const chemicals = chemicalsQuery.data ?? [];
  const statuses = statusesQuery.data ?? [];
  const riskClasses = riskClassesQuery.data ?? [];
  const compatibilityGroups = compatibilityGroupsQuery.data ?? [];
  const measureUnities = measureUnitiesQuery.data ?? [];
  const documentations = documentationsQuery.data ?? [];
  const technicalManagers = technicalManagersQuery.data ?? [];

  const chemical = chemicals.find((item) => item.id === chemical_id);
  const status = statuses.find((item) => item.id === status_id);
  const measureUnit = measureUnities.find(
    (item) => item.id === measure_unity_id,
  );
  const technicalManager = technicalManagers.find(
    (item) => item.id === technical_manager_id,
  );
  const requiredDocumentation = documentations.find(
    (item) => item.id === required_documentation_id,
  );
  const deliveredDocumentation =
    delivered_documentation_id !== null
      ? documentations.find((item) => item.id === delivered_documentation_id)
      : undefined;

  const riskClass = chemical
    ? riskClasses.find((item) => item.id === chemical.risk_class_id)
    : undefined;
  const compatibilityGroup = chemical
    ? compatibilityGroups.find(
        (item) => item.id === chemical.compatibility_group_id,
      )
    : undefined;

  const statusDescription = status
    ? status.description
    : CARGO_LIST_MESSAGES.UNKNOWN_STATUS;
  const chemicalName = chemical
    ? chemical.name
    : CARGO_LIST_MESSAGES.UNKNOWN_CHEMICAL;
  const measureUnitLabel = measureUnit
    ? measureUnit.description
    : CARGO_DETAILS_MESSAGES.NOT_INFORMED;
  const technicalManagerName = technicalManager
    ? technicalManager.name
    : CARGO_DETAILS_MESSAGES.NOT_INFORMED;
  const requiredDocumentationLabel = requiredDocumentation
    ? requiredDocumentation.description
    : CARGO_DETAILS_MESSAGES.NOT_INFORMED;
  const riskClassLabel = riskClass
    ? riskClass.description
    : CARGO_DETAILS_MESSAGES.NOT_INFORMED;
  const compatibilityGroupLabel = compatibilityGroup
    ? compatibilityGroup.description
    : CARGO_DETAILS_MESSAGES.NOT_INFORMED;

  const isDocumentationDelivered = delivered_documentation_id !== null;
  const deliveredDocumentationLabel = deliveredDocumentation
    ? deliveredDocumentation.description
    : requiredDocumentationLabel;

  return (
    <div className="space-y-6">
      {backLink}

      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <h1 className="font-mono text-2xl font-semibold tracking-tight text-ink tabular-nums">
              {cargo_code}
            </h1>
            <CargoStatusTag description={statusDescription} />
          </div>
          <p className="text-sm text-ink-muted">{chemicalName}</p>
        </div>

        {canMutate && (
          <Link
            to={getCargoStatusUpdatePath(cargoId)}
            className="inline-flex items-center h-10 px-4 text-sm font-semibold text-white bg-petrol hover:bg-petrol-hover rounded-md transition-colors shrink-0"
          >
            Atualizar status
          </Link>
        )}
      </header>

      <div className="grid grid-cols-12 gap-6 items-start">
        <section className="col-span-8 bg-surface border border-border rounded-md p-6 space-y-5">
          <h2 className="text-base font-semibold text-ink border-b border-border-subtle pb-3">
            Dados da carga
          </h2>

          <dl className="grid grid-cols-2 gap-x-8 gap-y-5">
            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">
                Código da carga
              </dt>
              <dd className="font-mono text-sm font-medium text-ink tabular-nums">
                {cargo_code}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">
                Quantidade e unidade
              </dt>
              <dd className="text-sm text-ink tabular-nums">
                {quantity} {measureUnitLabel}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">Origem</dt>
              <dd className="text-sm text-ink">{origin}</dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">Destino</dt>
              <dd className="text-sm text-ink">{destination}</dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">
                Responsável técnico
              </dt>
              <dd className="text-sm text-ink">{technicalManagerName}</dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">
                Status atual
              </dt>
              <dd>
                <CargoStatusTag description={statusDescription} />
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">
                Data de entrada
              </dt>
              <dd className="text-sm text-ink tabular-nums">
                {formatDateOnly(entry_date)}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">
                Data de criação
              </dt>
              <dd className="text-sm text-ink tabular-nums">
                {formatDateTime(create_date)}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">
                Última atualização
              </dt>
              <dd className="text-sm text-ink tabular-nums">
                {formatDateTime(update_date)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="col-span-4 bg-surface border border-border rounded-md p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <h2 className="text-base font-semibold text-ink">
              Produto químico
            </h2>
            {chemical && (
              <span
                className={`inline-flex items-center border-l-4 ${
                  chemical.status
                    ? "border-l-[#15803D]"
                    : "border-l-[#64748B]"
                } bg-surface-subtle px-2 py-0.5 text-xs font-medium text-ink rounded-r-sm`}
              >
                {chemical.status ? "Ativo" : "Inativo"}
              </span>
            )}
          </div>

          {chemical ? (
            <dl className="space-y-4">
              <div className="space-y-1">
                <dt className="text-xs font-medium text-ink-muted">Nome</dt>
                <dd className="text-sm font-medium text-ink">
                  {chemical.name}
                </dd>
              </div>

              <div className="space-y-1">
                <dt className="text-xs font-medium text-ink-muted">
                  Número ONU
                </dt>
                <dd className="font-mono text-sm font-medium text-ink tabular-nums">
                  ONU {chemical.UN_number}
                </dd>
              </div>

              <div className="space-y-1">
                <dt className="text-xs font-medium text-ink-muted">
                  Classe de risco
                </dt>
                <dd className="text-sm text-ink">{riskClassLabel}</dd>
              </div>

              <div className="space-y-1">
                <dt className="text-xs font-medium text-ink-muted">
                  Grupo de compatibilidade
                </dt>
                <dd className="text-sm text-ink">{compatibilityGroupLabel}</dd>
              </div>

              <div className="space-y-1">
                <dt className="text-xs font-medium text-ink-muted">
                  Descrição
                </dt>
                <dd className="text-sm text-ink leading-relaxed">
                  {chemical.description || CARGO_DETAILS_MESSAGES.NOT_INFORMED}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-ink-muted">
              {CARGO_LIST_MESSAGES.UNKNOWN_CHEMICAL}
            </p>
          )}
        </section>
      </div>

      <section className="bg-surface border border-border rounded-md p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
          <FileTextIcon
            size={ICON_SIZE_SM}
            aria-hidden="true"
            className="text-ink-muted"
          />
          <h2 className="text-base font-semibold text-ink">
            Documentação obrigatória
          </h2>
        </div>

        <div className="flex items-center justify-between gap-6">
          <dl className="flex items-start gap-12">
            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">
                Documentação exigida
              </dt>
              <dd className="text-sm font-medium text-ink">
                {requiredDocumentationLabel}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-xs font-medium text-ink-muted">Situação</dt>
              <dd>
                {isDocumentationDelivered ? (
                  <span className="inline-flex items-center gap-1.5 border-l-4 border-l-[#15803D] bg-success-bg text-success-ink px-2.5 py-0.5 text-xs font-medium rounded-r-sm">
                    <CheckCircleIcon size={ICON_SIZE_SM} aria-hidden="true" />
                    <span>Entregue ({deliveredDocumentationLabel})</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 border-l-4 border-l-[#B45309] bg-surface-subtle text-ink px-2.5 py-0.5 text-xs font-medium rounded-r-sm">
                    <WarningCircleIcon
                      size={ICON_SIZE_SM}
                      aria-hidden="true"
                      className="text-[#B45309]"
                    />
                    <span>Pendente de entrega</span>
                  </span>
                )}
              </dd>
            </div>
          </dl>

          {canMutate && !isDocumentationDelivered && (
            <button
              type="button"
              onClick={handleDeliverDocumentation}
              disabled={deliverMutation.isPending}
              className="inline-flex items-center h-10 px-4 text-sm font-semibold text-white bg-petrol hover:bg-petrol-hover disabled:bg-petrol-disabled rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              {deliverMutation.isPending
                ? "Registrando..."
                : "Registrar entrega da documentação"}
            </button>
          )}
        </div>

        {documentationFeedback && (
          <div
            role={
              documentationFeedback.type === "error" ? "alert" : "status"
            }
            className={`border-l-4 px-3 py-2.5 text-sm rounded-r-sm ${
              documentationFeedback.type === "error"
                ? "border-l-error-border bg-error-bg text-error-ink"
                : "border-l-success-border bg-success-bg text-success-ink"
            }`}
          >
            {documentationFeedback.message}
          </div>
        )}
      </section>
    </div>
  );
}
