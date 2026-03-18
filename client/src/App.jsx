import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import AddAppliance from './pages/AddAppliance';
import ApplianceDetail from './pages/ApplianceDetail';
import ScanQR from './pages/ScanQR';
import PublicAppliance from './pages/PublicAppliance';
import { useAuth } from './context/AuthContext';

function App() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <Routes>
      <Route path="/login" element={!user ? <AuthPage /> : <Navigate to="/" />} />

      <Route path="/appliance/:uniqueId" element={<PublicAppliance />} />

      <Route element={user ? <Layout /> : <Navigate to="/login" />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add" element={<AddAppliance />} />
        <Route path="/appliance-detail/:id" element={<ApplianceDetail />} />
        <Route path="/scan" element={<ScanQR />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
