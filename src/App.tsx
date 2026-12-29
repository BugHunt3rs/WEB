import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthProvider from "@/auth/AuthContext";
import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ROUTES } from "@/constants/routes";
import CargoDetailsPage from "@/pages/CargoDetailsPage";
import CargoListPage from "@/pages/CargoListPage";
import CargoRegistrationPage from "@/pages/CargoRegistrationPage";
import LoginPage from "@/pages/LoginPage";
import PendingPage from "@/pages/PendingPage";
import { queryClient } from "@/sdk";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path={ROUTES.CARGOS} element={<CargoListPage />} />
                <Route
                  path={ROUTES.CARGO_DETAILS}
                  element={<CargoDetailsPage />}
                />
                <Route
                  path={ROUTES.PRODUCTS}
                  element={<PendingPage title="Produtos Químicos" />}
                />
                <Route element={<ProtectedRoute requireOperationalRole />}>
                  <Route
                    path={ROUTES.CARGO_NEW}
                    element={<CargoRegistrationPage />}
                  />
                  <Route
                    path={ROUTES.CARGO_STATUS}
                    element={<PendingPage title="Atualizar Status da Carga" />}
                  />
                  <Route
                    path={ROUTES.ADMIN}
                    element={<PendingPage title="Administração de Cargas" />}
                  />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<Navigate to={ROUTES.CARGOS} replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
