import { NextRequest, NextResponse } from 'next/server';
import {
  findUserByEmail,
  hashPassword,
  logTelemetry,
  registerUser,
} from '@/lib/db';
import {
  getSessionUser,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/lib/auth';

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || '');

    if (action === 'logout') {
      const res = NextResponse.json({ ok: true, user: null });
      res.cookies.set(SESSION_COOKIE_NAME, '', {
        httpOnly: true,
        path: '/',
        maxAge: 0,
      });
      return res;
    }

    if (action === 'demo_customer' || action === 'demo_admin') {
      const targetEmail =
        action === 'demo_admin' ? 'admin@ejemplo.org' : 'cliente@ejemplo.org';
      const found = findUserByEmail(targetEmail);
      if (!found) {
        return NextResponse.json(
          { ok: false, error: 'Cuenta de demostración no encontrada.' },
          { status: 404 }
        );
      }

      logTelemetry(
        'session_started',
        'info',
        'clerk-auth',
        `Inicio rápido en modo demostración: ${found.email} (${found.role})`,
        { role: found.role }
      );

      const token = signSessionToken(found.id);
      const { passwordHash: _ignored, ...safeUser } = found;
      void _ignored;

      const res = NextResponse.json({ ok: true, user: safeUser });
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 14,
      });
      return res;
    }

    if (action === 'login') {
      const email = String(body.email || '').trim();
      const password = String(body.password || '');
      const found = findUserByEmail(email);

      if (!found || found.passwordHash !== hashPassword(password)) {
        return NextResponse.json(
          { ok: false, error: 'Correo o contraseña incorrectos.' },
          { status: 401 }
        );
      }

      logTelemetry(
        'session_started',
        'info',
        'clerk-auth',
        `Sesión iniciada para ${found.email}`,
        { role: found.role }
      );

      const token = signSessionToken(found.id);
      const { passwordHash: _ignored, ...safeUser } = found;
      void _ignored;

      const res = NextResponse.json({ ok: true, user: safeUser });
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 14,
      });
      return res;
    }

    if (action === 'register') {
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (name.length < 2) {
        return NextResponse.json(
          { ok: false, error: 'Escribe tu nombre para registrar la cuenta.' },
          { status: 400 }
        );
      }
      if (!email.includes('@')) {
        return NextResponse.json(
          { ok: false, error: 'Ingresa una dirección de correo válida.' },
          { status: 400 }
        );
      }
      if (password.length < 6) {
        return NextResponse.json(
          { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' },
          { status: 400 }
        );
      }
      if (findUserByEmail(email)) {
        return NextResponse.json(
          { ok: false, error: 'Ya existe una cuenta registrada con ese correo.' },
          { status: 409 }
        );
      }

      const user = registerUser(name, email, password);
      const token = signSessionToken(user.id);
      const res = NextResponse.json({ ok: true, user });
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 14,
      });
      return res;
    }

    return NextResponse.json(
      { ok: false, error: 'Acción de autenticación no reconocida.' },
      { status: 400 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error interno de sesión.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
