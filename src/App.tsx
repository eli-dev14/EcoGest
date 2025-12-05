import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

// Citizen pages
import CitizenHome from "./pages/citizen/Home";
import CitizenReports from "./pages/citizen/Reports";
import CitizenMap from "./pages/citizen/Map";

// Agent pages
import AgentDashboard from "./pages/agent/Dashboard";
import AgentRoutes from "./pages/agent/Routes";
import AgentCollections from "./pages/agent/Collections";
import AgentIncidents from "./pages/agent/Incidents";
import AgentReports from "./pages/agent/Reports";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminBins from "./pages/admin/Bins";
import AdminRoutes from "./pages/admin/Routes";
import AdminUsers from "./pages/admin/Users";
import AdminReports from "./pages/admin/Reports";
import CreateRoute from "./pages/admin/CreateRoute";
import CreateBin from "./pages/admin/CreateBin";

const queryClient = new QueryClient();

const RoleBasedRedirect = () => {
  const { user, userRole, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Index />;
  }

  // Redirect based on role
  switch (userRole) {
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'agent':
      return <Navigate to="/agent/dashboard" replace />;
    case 'citizen':
      return <Navigate to="/citizen/home" replace />;
    default:
      return <Index />;
  }
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<RoleBasedRedirect />} />
            <Route path="/auth" element={<Auth />} />

            {/* Citizen Routes */}
            <Route
              path="/citizen/home"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/citizen/reports"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenReports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/citizen/map"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <CitizenMap />
                </ProtectedRoute>
              }
            />

            {/* Agent Routes */}
            <Route
              path="/agent/dashboard"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AgentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/routes"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AgentRoutes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/collections"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AgentCollections />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/incidents"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AgentIncidents />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/reports"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AgentReports />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/bins"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminBins />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/routes"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminRoutes />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminReports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/routes/create"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <CreateRoute />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/bins/create"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <CreateBin />
                </ProtectedRoute>
              }
            />

            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
