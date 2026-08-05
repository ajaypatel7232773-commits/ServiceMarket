import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import Services from './pages/Services';
import Providers from './pages/Providers';
import Bookings from './pages/Bookings';
import AdminCustomers from './pages/AdminCustomers';
import AdminContacts from './pages/AdminContacts';

const App = () => {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<ProtectedRoute>   <AdminLayout />  </ProtectedRoute>}   >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="services" element={<Services />} />
          <Route path="providers" element={<Providers />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="contacts" element={<AdminContacts />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;