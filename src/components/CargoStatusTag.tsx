import { getCargoStatusPresentation } from "@/constants/cargoStatus";

type CargoStatusTagProps = {
  description: string;
};

export default function CargoStatusTag({ description }: CargoStatusTagProps) {
  const { label, stripeColorClass } = getCargoStatusPresentation(description);

  return (
    <span
      className={`inline-flex items-center border-l-4 ${stripeColorClass} bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-ink rounded-r-sm whitespace-nowrap`}
    >
      {label}
    </span>
  );
}
