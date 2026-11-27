import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import MainLayout from "../components/layout/MainLayout";
import LoginPage from "../features/auth/LoginPage";
import DashboardPage from "../features/dashboard/DashboardPage";
import PartsCatalogPage from "../features/parts/PartsCatalogPage";
import WorkOrdersListPage from "../features/work-orders/WorkOrdersListPage";
import WorkOrderDetailPage from "../features/work-orders/WorkOrderDetailPage";
import CounterSalePage from "../features/sales/CounterSalePage";
import ClientsPage from "../features/clients/ClientsPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/pecas" element={<PartsCatalogPage />} />
          <Route path="/clientes" element={<ClientsPage />} />
          <Route path="/ordens-servico" element={<WorkOrdersListPage />} />
          <Route path="/ordens-servico/:id" element={<WorkOrderDetailPage />} />
          <Route path="/vendas" element={<CounterSalePage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
