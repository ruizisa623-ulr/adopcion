import { Routes, Route, Link, Outlet } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import AdminLayout from "./components/admin/AdminLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

import Index from "./pages/Index";
import Adopta from "./pages/Adopta";
import Nosotros from "./pages/Nosotros";
import Contacto from "./pages/Contacto";
import Login from "./pages/Login";

import AdminDashboard from "./pages/admin/AdminDashboard";
import DogsAdmin from "./pages/admin/DogsAdmin";
import AdoptionsAdmin from "./pages/admin/AdoptionsAdmin";
import ServicesAdmin from "./pages/admin/ServicesAdmin";
import UsersAdmin from "./pages/admin/UsersAdmin";
import RolesAdmin from "./pages/admin/RolesAdmin";

const PublicLayout = () => (
  <div className="flex min-h-screen flex-col bg-stone-50 pt-16 text-stone-800">
    <Header />
    <div className="flex-1">
      <Outlet />
    </div>
    <Footer />
    <WhatsAppButton />
  </div>
);

const App = () => {
  return (
    <Routes>
      {/* Interfaz Pública */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Index />} />
        <Route path="/adopta" element={<Adopta />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="*"
          element={
            <div className="mx-auto max-w-lg px-4 py-24 text-center">
              <p className="text-5xl font-extrabold text-amber-600">404</p>
              <h1 className="mt-3 text-2xl font-bold text-stone-900">
                Página no encontrada
              </h1>
              <p className="mt-2 text-stone-600">
                La página que buscas no existe o fue movida.
              </p>
              <Link
                to="/"
                className="mt-6 inline-block rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
              >
                Ir al inicio
              </Link>
            </div>
          }
        />
      </Route>

      {/* Panel Administrativo Independiente */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route
          path="perros"
          element={
            <ProtectedRoute requiredPermission="perros:leer">
              <DogsAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="adopciones"
          element={
            <ProtectedRoute requiredPermission="adopciones:leer">
              <AdoptionsAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="servicios"
          element={
            <ProtectedRoute requiredPermission="servicios:gestionar">
              <ServicesAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="usuarios"
          element={
            <ProtectedRoute requiredPermission="usuarios:leer">
              <UsersAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="roles"
          element={
            <ProtectedRoute requiredPermission="roles:gestionar">
              <RolesAdmin />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
};

export default App;
