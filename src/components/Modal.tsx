import { useEffect } from "react";
import type { MouseEvent, ReactNode } from "react";
import { XIcon } from "@phosphor-icons/react";

const CLOSE_ICON_SIZE = 18;
const ESCAPE_KEY = "Escape";

type ModalProps = {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
};

export default function Modal({
  isOpen,
  title,
  subtitle,
  onClose,
  children,
}: ModalProps) {
  function registerEscapeListener(): (() => void) | undefined {
    if (!isOpen) {
      return undefined;
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === ESCAPE_KEY) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return function cleanupEscapeListener(): void {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }

  useEffect(registerEscapeListener, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>): void {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-6"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="bg-surface border border-border rounded-md w-full max-w-2xl max-h-[85vh] flex flex-col"
      >
        <header className="flex items-start justify-between gap-4 px-6 py-4 border-b border-border-subtle">
          <div className="space-y-0.5">
            <h2
              id="modal-title"
              className="text-lg font-semibold tracking-tight text-ink"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-ink-muted">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 text-ink-muted hover:text-ink hover:bg-surface-subtle rounded-sm transition-colors cursor-pointer"
          >
            <XIcon size={CLOSE_ICON_SIZE} aria-hidden="true" />
          </button>
        </header>

        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
