import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { LoginPage } from './pages/LoginPage';
import { DashboardLayout } from './components/layout/DashboardLayout';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  if (!isLoggedIn) {
    return (
      <>
        <LoginPage onLogin={() => setIsLoggedIn(true)} />
        <Toaster position="top-right" toastOptions={{
          style: { background: '#161921', color: '#f1f5f9', border: '1px solid #ffffff0f' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#0a0b0e' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#0a0b0e' } },
        }} />
      </>
    );
  }

  return (
    <>
      <DashboardLayout />
      <Toaster position="top-right" toastOptions={{
        style: { background: '#161921', color: '#f1f5f9', border: '1px solid #ffffff0f' },
        success: { iconTheme: { primary: '#22c55e', secondary: '#0a0b0e' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#0a0b0e' } },
      }} />
    </>
  );
}
