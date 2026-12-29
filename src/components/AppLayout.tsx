import { NavLink, Outlet } from "react-router-dom";
import type { NavLinkRenderProps } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { ROLE_LABELS } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import QuimiPortIcon from "./QuimiPortIcon";

type NavigationItem = {
  label: string;
  to: string;
  requiresOperationalRole: boolean;
  end?: boolean;
};

const NAVIGATION_ITEMS: NavigationItem[] = [
  { label: "Cargas Químicas", to: ROUTES.CARGOS, requiresOperationalRole: false, end: true },
  { label: "Produtos Químicos", to: ROUTES.PRODUCTS, requiresOperationalRole: false },
  { label: "Registrar Carga", to: ROUTES.CARGO_NEW, requiresOperationalRole: true },
  { label: "Administração", to: ROUTES.ADMIN, requiresOperationalRole: true },
];

function getNavLinkClassName({ isActive }: NavLinkRenderProps): string {
  const baseClass =
    "block px-3 py-2 text-sm font-medium border-l-4 transition-colors rounded-r-sm";

  if (isActive) {
    return `${baseClass} border-l-petrol bg-petrol-tint text-petrol`;
  }

  return `${baseClass} border-l-transparent text-ink-muted hover:bg-surface-subtle hover:text-ink`;
}

export default function AppLayout() {
  const { user, canMutate, logout } = useAuth();

  const visibleItems = NAVIGATION_ITEMS.filter(
    (item) => !item.requiresOperationalRole || canMutate,
  );
  const roleLabel = user ? ROLE_LABELS[user.role] : "";

  return (
    <div className="min-h-screen bg-ground text-ink flex">
      <aside className="flex flex-col w-60 shrink-0 bg-surface border-r border-border sticky top-0 h-screen">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-border-subtle">
          <QuimiPortIcon size="sm" />
          <div>
            <p className="text-sm font-semibold leading-tight text-ink">QuimiPort</p>
            <p className="text-xs text-ink-muted leading-tight">Porto de Santos</p>
          </div>
        </div>

        <nav aria-label="Navegação principal" className="flex-1 py-4 pr-3 space-y-1">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={getNavLinkClassName}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border-subtle p-4 space-y-3">
          <div className="border-l-4 border-l-petrol pl-3">
            <p className="text-xs text-ink-muted">Perfil ativo</p>
            <p className="text-sm font-semibold text-ink">{roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full px-3 py-2 text-sm font-medium text-ink border border-border rounded-md bg-surface hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-8">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
