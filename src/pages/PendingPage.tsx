import { useAuth } from "@/auth/AuthContext";
import { ROLE_LABELS } from "@/constants/roles";

type PendingPageProps = {
  title: string;
};

export default function PendingPage({ title }: PendingPageProps) {
  const { user } = useAuth();
  const roleLabel = user ? ROLE_LABELS[user.role] : "";

  return (
    <section className="bg-surface border border-border rounded-md p-6 space-y-2">
      <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
      <p className="text-sm text-ink-muted">
        Sessão iniciada com perfil <strong className="text-ink">{roleLabel}</strong>.
        Esta tela será implementada na próxima etapa após a aprovação da página de login.
      </p>
    </section>
  );
}
