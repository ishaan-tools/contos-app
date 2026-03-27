import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Brands from './pages/Brands';
import Create from './pages/Create';
import Inspo from './pages/Inspo';
import Campaigns from './pages/Campaigns';
import Performance from './pages/Performance';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = localStorage.getItem('contos_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  if (loading) return null;

  if (!isAuthenticated) {
    return <Auth onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/create" replace />} />
        <Route path="brands" element={<Brands />} />
        <Route path="create" element={<Create />} />
        <Route path="inspo" element={<Inspo />} />
        <Route path="campaigns" element={<Campaigns />} />
        <Route path="performance" element={<Performance />} />
      </Route>
    </Routes>
  );
}
