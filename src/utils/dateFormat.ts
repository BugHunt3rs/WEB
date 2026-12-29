const EMPTY_DATE_LABEL = "-";
const LOCALE_PT_BR = "pt-BR";

const dateOnlyFormatter = new Intl.DateTimeFormat(LOCALE_PT_BR, {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE_PT_BR, {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function parseDateValue(value: string): Date | null {
  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return parsedDate;
}

export function formatDateOnly(value: string): string {
  const parsedDate = parseDateValue(value);
  return parsedDate ? dateOnlyFormatter.format(parsedDate) : EMPTY_DATE_LABEL;
}

export function formatDateTime(value: string): string {
  const parsedDate = parseDateValue(value);
  return parsedDate ? dateTimeFormatter.format(parsedDate) : EMPTY_DATE_LABEL;
}
