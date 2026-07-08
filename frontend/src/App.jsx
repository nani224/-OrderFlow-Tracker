import React, { useEffect } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Payment from './pages/Payment';
import Handoff from './pages/Handoff';
import DriverDashboard from './pages/DriverDashboard';
import LiveTracking from './pages/LiveTracking';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import { useStore } from './store/useStore';

const ProtectedRoute = ({ children }) => {
  const user = useStore((state) => state.user);
  return user?.isVerified ? children : <Navigate to="/login" replace />;
};

function App() {
  const applyTheme = useStore((state) => state.applyTheme);

  useEffect(() => {
    applyTheme();
  }, [applyTheme]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
        <Route path="/tracking" element={<ProtectedRoute><LiveTracking /></ProtectedRoute>} />
        <Route path="/handoff" element={<ProtectedRoute><Handoff /></ProtectedRoute>} />
        <Route path="/driver" element={<ProtectedRoute><DriverDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
