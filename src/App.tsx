import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AuthProvider from "@/auth/AuthContext";
import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ROUTES } from "@/constants/routes";
import LoginPage from "@/pages/LoginPage";
import PendingPage from "@/pages/PendingPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route
                path={ROUTES.CARGOS}
                element={<PendingPage title="Cargas Químicas" />}
              />
              <Route
                path={ROUTES.PRODUCTS}
                element={<PendingPage title="Produtos Químicos" />}
              />
              <Route element={<ProtectedRoute requireOperationalRole />}>
                <Route
                  path={ROUTES.CARGO_NEW}
                  element={<PendingPage title="Registrar Carga Química" />}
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
  );
}
