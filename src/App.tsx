import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import { Toaster } from '@/components/ui/toaster';
import routes from './routes';

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Toaster />
        <Routes>
          {routes.map((route, index) => {
            if (route.path === '/login') {
              return (
                <Route
                  key={index}
                  path={route.path}
                  element={route.element}
                />
              );
            }
            
            return (
              <Route
                key={index}
                path={route.path}
                element={
                  <ProtectedRoute requireAdmin={route.path === '/admin'}>
                    <MainLayout>
                      {route.element}
                    </MainLayout>
                  </ProtectedRoute>
                }
              />
            );
          })}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
