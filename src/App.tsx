import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from '@/contexts/ToastContext';
import { AegisStoreProvider } from '@/contexts/AegisStoreContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { AppRoutes } from '@/routes/AppRoutes';

export const App: React.FC = () => (
  <BrowserRouter>
    <ToastProvider>
      <AegisStoreProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </AegisStoreProvider>
    </ToastProvider>
  </BrowserRouter>
);

export default App;
