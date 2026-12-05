'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export function AuthForms() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const runAuthAction = async (payload: Record<string, string>) => {
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo iniciar sesión.');
        setLoading(false);
        return;
      }

      if (data.user?.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/cuenta');
      }
      router.refresh();
    } catch {
      setErrorMsg('Error de red al autenticar sesión.');
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      runAuthAction({ action: 'login', email, password });
    } else {
      runAuthAction({ action: 'register', name, email, password });
    }
  };

  return (
    <div className="checkout-grid">
      {/* Quick Demo Switcher */}
      <div className="stock-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
        <h2 style={{ fontSize: 'var(--text-title)' }}>
          Acceso rápido en un clic (Clerk simulado)
        </h2>
        <p>
          Prueba ambos roles de la tienda al instante sin escribir contraseñas, con cookies firmadas reales en servidor.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <button
            type="button"
            className="btn"
            disabled={loading}
            onClick={() => runAuthAction({ action: 'demo_customer' })}
          >
            Entrar como Elena Vega (Cliente Demo)
          </button>

          <button
            type="button"
            className="btn--quiet"
            disabled={loading}
            onClick={() => runAuthAction({ action: 'demo_admin' })}
          >
            Entrar como Mateo Salgado (Admin del Taller)
          </button>
        </div>

        <dl className="spec-dl">
          <dt>Cliente demo</dt>
          <dd>cliente@ejemplo.org / cliente123</dd>
          <dt>Admin demo</dt>
          <dd>admin@ejemplo.org / admin123</dd>
        </dl>
      </div>

      {/* Standard Login / Register Form */}
      <div className="stock-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
        <div className="blotter-rail" role="tablist" style={{ marginBottom: 0 }}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className="blotter-tab"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className="blotter-tab"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
          >
            Crear cuenta nueva
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {mode === 'register' ? (
            <div className="field-group">
              <label htmlFor="auth-name" className="field-label">
                Nombre completo
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="field-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          ) : null}

          <div className="field-group">
            <label htmlFor="auth-email" className="field-label">
              Correo electrónico
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="field-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="auth-pass" className="field-label">
              Contraseña (mínimo 6 caracteres)
            </label>
            <input
              id="auth-pass"
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              className="field-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {errorMsg ? (
            <p className="field-help field-help--error" role="alert">
              {errorMsg}
            </p>
          ) : null}

          <button type="submit" className="btn--quiet" disabled={loading}>
            {mode === 'login' ? 'Entrar con mi cuenta' : 'Registrarme y recibir correo'}
          </button>
        </form>
      </div>
    </div>
  );
}
