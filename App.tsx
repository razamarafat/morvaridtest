
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import { SplashScreen } from './screens/SplashScreen';
import { LoginScreen } from './screens/LoginScreen';
import { AdminPanel } from './screens/AdminPanel';
import { SalesDashboard } from './screens/SalesDashboard';
import { OperatorDashboard } from './screens/OperatorDashboard';
import { InvoiceManagement } from './screens/InvoiceManagement';
import { InvoiceHistoryScreen } from './screens/InvoiceHistoryScreen';

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRoles?: string[];
}> = ({ children, allowedRoles }) => {
  const { currentUser, isLoading } = useAppContext();

  if (isLoading) {
    return <SplashScreen />;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.userType)) {
    // Redirect to default role page if not authorized
    const defaultPath =
      currentUser.userType === 'admin' ? '/admin/panel'
      : currentUser.userType === 'sales' ? '/sales/dashboard'
      : '/operator/dashboard';
    return <Navigate to={defaultPath} replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { currentUser, isLoading } = useAppContext();

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginScreen />} />

      <Route
        path="/admin/panel"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminPanel />
          </ProtectedRoute>
        }
      />

      <Route
        path="/sales/dashboard"
        element={
          <ProtectedRoute allowedRoles={['sales', 'admin']}>
            <SalesDashboard />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/operator/dashboard"
        element={
          <ProtectedRoute allowedRoles={['operator']}>
            <OperatorDashboard />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/operator/invoices"
        element={
          <ProtectedRoute allowedRoles={['operator']}>
            <InvoiceManagement />
          </ProtectedRoute>
        }
      />

      <Route
        path="/invoice-history"
        element={
          <ProtectedRoute allowedRoles={['sales', 'admin', 'operator']}>
            <InvoiceHistoryScreen />
          </ProtectedRoute>
        }
      />

      <Route
        path="/"
        element={
          currentUser ? (
            currentUser.userType === 'admin' ? (
              <Navigate to="/admin/panel" replace />
            ) : currentUser.userType === 'sales' ? (
              <Navigate to="/sales/dashboard" replace />
            ) : (
              <Navigate to="/operator/dashboard" replace />
            )
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProvider>
  );
}

export default App;
