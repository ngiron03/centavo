import { DashboardPage } from './DashboardPage.jsx';
import { LoginPage } from './LoginPage.jsx';
import { useAuth } from '../hooks/useAuth.js';

export function App() {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
  } = useAuth();

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLogin={login}
        onRegister={register}
        isLoading={isLoading}
        error={error}
      />
    );
  }

  return (
    <DashboardPage
      user={user}
      onLogout={logout}
      isLoggingOut={isLoading}
    />
  );
}
