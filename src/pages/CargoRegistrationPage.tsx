import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import CargoRegistrationForm from "@/components/CargoRegistrationForm";
import { CARGO_REGISTRATION_MESSAGES } from "@/constants/errorMessages";
import { ROUTES } from "@/constants/routes";
import type { ChemicalCargo } from "@/sdk";

const ICON_SIZE_SM = 16;

function getCargoDetailsPath(cargoId: number): string {
  return `${ROUTES.CARGOS}/${cargoId}`;
}

export default function CargoRegistrationPage() {
  const [createdCargo, setCreatedCargo] = useState<ChemicalCargo | null>(null);

  function handleCargoCreated(cargo: ChemicalCargo): void {
    setCreatedCargo(cargo);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        to={ROUTES.CARGOS}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-petrol hover:text-petrol-hover"
      >
        <ArrowLeftIcon size={ICON_SIZE_SM} aria-hidden="true" />
        <span>Voltar para cargas</span>
      </Link>

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Registrar Carga Química
        </h1>
        <p className="text-sm text-ink-muted">
          Selecione um produto químico ativo e informe os dados operacionais da
          nova carga.
        </p>
      </header>

      {createdCargo && (
        <section
          role="status"
          className="border-l-4 border-l-success-border bg-success-bg text-success-ink rounded-r-md p-4 flex items-center justify-between gap-4"
        >
          <p className="text-sm font-medium">
            {CARGO_REGISTRATION_MESSAGES.CREATE_SUCCESS}{" "}
            <span className="font-mono">{createdCargo.cargo_code}</span>
          </p>
          <Link
            to={getCargoDetailsPath(createdCargo.id)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-success-ink hover:underline shrink-0"
          >
            <span>Ver detalhes</span>
            <ArrowRightIcon size={ICON_SIZE_SM} aria-hidden="true" />
          </Link>
        </section>
      )}

      <section className="bg-surface border border-border rounded-md p-6">
        <CargoRegistrationForm onSuccess={handleCargoCreated} />
      </section>
    </div>
  );
}
