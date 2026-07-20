import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/layout/Navbar';
import Loader from './components/common/Loader';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import BrowseAnimals from './pages/user/BrowseAnimals';
import FileReport from './pages/user/FileReport';
import UserDashboard from './pages/user/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';

// Protected Route Component for general Authenticated Users
const UserRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader size="large" fullPage={true} />;
  
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Protected Route Component for NGO Admins/Agents
const NgoRoute = ({ children }) => {
  const { user, loading, isNgo } = useAuth();
  const location = useLocation();

  if (loading) return <Loader size="large" fullPage={true} />;
  
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isNgo) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppContent = () => {
  const { loading } = useAuth();

  if (loading) {
    return <Loader size="large" fullPage={true} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-dark-50">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/adopt" element={<BrowseAnimals />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected User Routes */}
          <Route 
            path="/dashboard" 
            element={
              <UserRoute>
                <UserDashboard />
              </UserRoute>
            } 
          />
          <Route 
            path="/report-rescue" 
            element={
              <UserRoute>
                <FileReport />
              </UserRoute>
            } 
          />

          {/* Protected NGO Routes */}
          <Route 
            path="/admin/dashboard" 
            element={
              <NgoRoute>
                <AdminDashboard />
              </NgoRoute>
            } 
          />

          {/* Catch-all fallback redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="bg-white border-t border-dark-150 py-6 text-center text-xs font-semibold text-dark-500">
        &copy; {new Date().getFullYear()} StrayCare. Made with ❤️ to protect street animals.
      </footer>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <NotificationProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </NotificationProvider>
    </Router>
  );
};

export default App;
