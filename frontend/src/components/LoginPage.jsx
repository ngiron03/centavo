import { useState } from 'react';
import { BrandLogo } from './BrandLogo.jsx';
import { Button } from './Button.jsx';
import { useLoginForm } from '../hooks/useLoginForm.js';

export function LoginPage({ onLogin, onRegister, isLoading, error }) {
  const [mode, setMode] = useState('login');
  const isRegister = mode === 'register';
  const submitHandler = isRegister ? onRegister : onLogin;

  const {
    email,
    password,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
  } = useLoginForm(submitHandler);

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <header className="login-header">
          <BrandLogo />
          <h1 id="login-title" className="login-title">
            {isRegister ? 'Crea tu cuenta' : 'Inicia sesión'}
          </h1>
          <p className="login-subtitle">
            Accede a tu dashboard para registrar gastos, controlar presupuestos
            y revisar tus reportes financieros.
          </p>
        </header>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email" className="field-label">
              Correo electrónico
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="field-input"
              placeholder="tu@correo.com"
              autoComplete="email"
              value={email}
              onChange={handleEmailChange}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password" className="field-label">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="field-input"
              placeholder={isRegister ? 'Mínimo 8 caracteres' : '••••••••'}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={handlePasswordChange}
              required
            />
          </div>

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <Button type="submit" variant="primary" block disabled={isLoading}>
            {isLoading
              ? isRegister
                ? 'Creando cuenta...'
                : 'Ingresando...'
              : isRegister
                ? 'Crear cuenta'
                : 'Entrar al dashboard'}
          </Button>
        </form>

        <div className="login-hint">
          <Button
            type="button"
            variant="ghost"
            block
            onClick={() => setMode(isRegister ? 'login' : 'register')}
            disabled={isLoading}
          >
            {isRegister
              ? '¿Ya tienes cuenta? Inicia sesión'
              : '¿No tienes cuenta? Crear cuenta'}
          </Button>
        </div>
      </section>
    </main>
  );
}
