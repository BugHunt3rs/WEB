import { useState } from "react";
import type { ChangeEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowClockwiseIcon,
  ArrowRightIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/auth/AuthContext";
import CargoRegistrationForm from "@/components/CargoRegistrationForm";
import CargoStatusTag from "@/components/CargoStatusTag";
import Modal from "@/components/Modal";
import { getCargoStatusPresentation } from "@/constants/cargoStatus";
import {
  CARGO_LIST_MESSAGES,
  CARGO_REGISTRATION_MESSAGES,
} from "@/constants/errorMessages";
import { ROUTES } from "@/constants/routes";
import { ApiError, QUERY_KEYS, quimiPortSdk } from "@/sdk";
import type { ChemicalCargo } from "@/sdk";

const ALL_STATUSES_FILTER = "";
const ICON_SIZE_SM = 16;
const EMPTY_COUNT = 0;

type CargoTableRow = {
  cargo: ChemicalCargo;
  chemicalName: string;
  statusDescription: string;
};

function getCargoDetailsPath(cargoId: number): string {
  return `${ROUTES.CARGOS}/${cargoId}`;
}

function getQueryErrorMessage(error: Error | null): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  return CARGO_LIST_MESSAGES.LOAD_ERROR;
}

export default function CargoListPage() {
  const { canMutate } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatusId, setSelectedStatusId] = useState(ALL_STATUSES_FILTER);
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
  const [createdCargoNotice, setCreatedCargoNotice] =
    useState<ChemicalCargo | null>(null);

  const cargosQuery = useQuery({
    queryKey: QUERY_KEYS.CARGOS,
    queryFn: quimiPortSdk.cargos.list,
  });

  const chemicalsQuery = useQuery({
    queryKey: QUERY_KEYS.CHEMICALS,
    queryFn: quimiPortSdk.chemicals.list,
  });

  const statusesQuery = useQuery({
    queryKey: QUERY_KEYS.CARGO_STATUSES,
    queryFn: quimiPortSdk.cargoStatuses.list,
  });

  const cargos = cargosQuery.data ?? [];
  const chemicals = chemicalsQuery.data ?? [];
  const statuses = statusesQuery.data ?? [];

  const isLoading =
    cargosQuery.isLoading ||
    chemicalsQuery.isLoading ||
    statusesQuery.isLoading;

  const isError =
    cargosQuery.isError || chemicalsQuery.isError || statusesQuery.isError;

  const activeError =
    cargosQuery.error ?? chemicalsQuery.error ?? statusesQuery.error;

  const rows: CargoTableRow[] = cargos.map((cargo) => {
    const chemical = chemicals.find((item) => item.id === cargo.chemical_id);
    const status = statuses.find((item) => item.id === cargo.status_id);

    return {
      cargo,
      chemicalName: chemical
        ? chemical.name
        : CARGO_LIST_MESSAGES.UNKNOWN_CHEMICAL,
      statusDescription: status
        ? status.description
        : CARGO_LIST_MESSAGES.UNKNOWN_STATUS,
    };
  });

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredRows = rows.filter((row) => {
    const { cargo, chemicalName } = row;
    const { status_id, cargo_code } = cargo;

    const matchesStatus =
      selectedStatusId === ALL_STATUSES_FILTER ||
      String(status_id) === selectedStatusId;

    const matchesSearch =
      normalizedSearch.length === EMPTY_COUNT ||
      cargo_code.toLowerCase().includes(normalizedSearch) ||
      chemicalName.toLowerCase().includes(normalizedSearch);

    return matchesStatus && matchesSearch;
  });

  const hasActiveFilters =
    normalizedSearch.length > EMPTY_COUNT ||
    selectedStatusId !== ALL_STATUSES_FILTER;

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    setSearchTerm(event.target.value);
  }

  function handleStatusFilterChange(
    event: ChangeEvent<HTMLSelectElement>,
  ): void {
    setSelectedStatusId(event.target.value);
  }

  function handleClearFilters(): void {
    setSearchTerm("");
    setSelectedStatusId(ALL_STATUSES_FILTER);
  }

  function handleRetry(): void {
    cargosQuery.refetch();
    chemicalsQuery.refetch();
    statusesQuery.refetch();
  }

  function handleOpenRegistrationModal(): void {
    setCreatedCargoNotice(null);
    setIsRegistrationModalOpen(true);
  }

  function handleCloseRegistrationModal(): void {
    setIsRegistrationModalOpen(false);
  }

  function handleCargoCreated(createdCargo: ChemicalCargo): void {
    setIsRegistrationModalOpen(false);
    setCreatedCargoNotice(createdCargo);
  }

  function handleDismissNotice(): void {
    setCreatedCargoNotice(null);
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Cargas Químicas
          </h1>
          {!isLoading && !isError && (
            <p className="text-sm text-ink-muted tabular-nums">
              Exibindo {filteredRows.length} de {rows.length} cargas registradas
            </p>
          )}
        </div>

        {canMutate && (
          <button
            type="button"
            onClick={handleOpenRegistrationModal}
            className="inline-flex items-center gap-2 h-10 px-4 text-sm font-semibold text-white bg-petrol hover:bg-petrol-hover rounded-md transition-colors cursor-pointer"
          >
            <PlusIcon size={ICON_SIZE_SM} weight="bold" aria-hidden="true" />
            <span>Registrar carga</span>
          </button>
        )}
      </header>

      {createdCargoNotice && (
        <section
          role="status"
          className="border-l-4 border-l-success-border bg-success-bg text-success-ink rounded-r-md p-4 flex items-center justify-between gap-4"
        >
          <p className="text-sm font-medium">
            {CARGO_REGISTRATION_MESSAGES.CREATE_SUCCESS}{" "}
            <span className="font-mono">{createdCargoNotice.cargo_code}</span>
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <Link
              to={getCargoDetailsPath(createdCargoNotice.id)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-success-ink hover:underline"
            >
              <span>Ver detalhes</span>
              <ArrowRightIcon size={ICON_SIZE_SM} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleDismissNotice}
              aria-label="Fechar aviso"
              className="p-1 text-success-ink hover:opacity-80 cursor-pointer"
            >
              <XIcon size={ICON_SIZE_SM} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      <section
        aria-label="Filtros de cargas químicas"
        className="bg-surface border border-border rounded-md p-4 flex items-end gap-4"
      >
        <div className="flex-1 space-y-1.5">
          <label
            htmlFor="cargo-search"
            className="block text-sm font-medium text-ink"
          >
            Buscar carga
          </label>
          <div className="relative">
            <MagnifyingGlassIcon
              size={ICON_SIZE_SM}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="cargo-search"
              type="search"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Pesquisar por código da carga ou nome do produto químico"
              className="w-full h-10 pl-9 pr-3 text-sm bg-surface border border-border rounded-sm text-ink placeholder:text-ink-muted/70"
            />
          </div>
        </div>

        <div className="w-64 space-y-1.5">
          <label
            htmlFor="cargo-status-filter"
            className="block text-sm font-medium text-ink"
          >
            Filtrar por status
          </label>
          <select
            id="cargo-status-filter"
            value={selectedStatusId}
            onChange={handleStatusFilterChange}
            className="w-full h-10 px-3 text-sm bg-surface border border-border rounded-sm text-ink"
          >
            <option value={ALL_STATUSES_FILTER}>Todos os status</option>
            {statuses.map((status) => (
              <option key={status.id} value={String(status.id)}>
                {getCargoStatusPresentation(status.description).label}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex items-center gap-1.5 h-10 px-3 text-sm font-medium text-ink border border-border rounded-sm bg-surface hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            <XIcon size={ICON_SIZE_SM} aria-hidden="true" />
            <span>Limpar filtros</span>
          </button>
        )}
      </section>

      {isLoading && (
        <section className="bg-surface border border-border rounded-md p-8 text-center">
          <p className="text-sm text-ink-muted">Carregando cargas químicas...</p>
        </section>
      )}

      {!isLoading && isError && (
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
      )}

      {!isLoading && !isError && rows.length === EMPTY_COUNT && (
        <section className="bg-surface border border-border rounded-md p-10 text-center space-y-3">
          <p className="text-sm font-medium text-ink">
            Nenhuma carga química registrada.
          </p>
          {canMutate && (
            <button
              type="button"
              onClick={handleOpenRegistrationModal}
              className="inline-flex items-center gap-2 h-9 px-4 text-sm font-medium text-ink border border-border rounded-md bg-surface hover:bg-surface-subtle transition-colors cursor-pointer"
            >
              <PlusIcon size={ICON_SIZE_SM} weight="bold" aria-hidden="true" />
              <span>Registrar primeira carga</span>
            </button>
          )}
        </section>
      )}

      {!isLoading &&
        !isError &&
        rows.length > EMPTY_COUNT &&
        filteredRows.length === EMPTY_COUNT && (
          <section className="bg-surface border border-border rounded-md p-10 text-center space-y-3">
            <p className="text-sm font-medium text-ink">
              Nenhuma carga encontrada com os filtros informados.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 h-9 px-3 text-sm font-medium text-ink border border-border rounded-sm bg-surface hover:bg-surface-subtle transition-colors cursor-pointer"
            >
              <XIcon size={ICON_SIZE_SM} aria-hidden="true" />
              <span>Limpar filtros</span>
            </button>
          </section>
        )}

      {!isLoading && !isError && filteredRows.length > EMPTY_COUNT && (
        <div className="bg-surface border border-border rounded-md overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-border">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-ink-muted"
                >
                  Código da carga
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-ink-muted"
                >
                  Produto químico
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-ink-muted"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-ink-muted"
                >
                  Destino
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-ink-muted text-right"
                >
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredRows.map((row) => {
                const { cargo, chemicalName, statusDescription } = row;
                const { id, cargo_code, destination } = cargo;

                return (
                  <tr
                    key={id}
                    className="hover:bg-surface-subtle/60 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-sm font-medium text-ink tabular-nums whitespace-nowrap">
                      {cargo_code}
                    </td>
                    <td className="px-4 py-3 text-sm text-ink">
                      {chemicalName}
                    </td>
                    <td className="px-4 py-3">
                      <CargoStatusTag description={statusDescription} />
                    </td>
                    <td className="px-4 py-3 text-sm text-ink">
                      {destination}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        to={getCargoDetailsPath(id)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-petrol hover:text-petrol-hover"
                      >
                        <span>Ver detalhes</span>
                        <ArrowRightIcon size={ICON_SIZE_SM} aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={isRegistrationModalOpen}
        title="Registrar carga química"
        subtitle="Selecione um produto químico ativo e preencha os dados operacionais da carga."
        onClose={handleCloseRegistrationModal}
      >
        <CargoRegistrationForm
          onSuccess={handleCargoCreated}
          onCancel={handleCloseRegistrationModal}
        />
      </Modal>
    </div>
  );
}
