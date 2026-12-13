import React, { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
} from 'firebase/auth';
import { OctaLogo } from '../components/OctaLogo';
import { usePatrimonio } from '../context/PatrimonioContext';
import { auth, googleProvider } from '../firebase';

function mapAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const host = typeof window !== 'undefined' ? window.location.hostname : 'tu dominio';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo electrónico o contraseña incorrectos.';
    case 'auth/invalid-email':
      return 'Ingresa un correo electrónico válido.';
    case 'auth/email-already-in-use':
      return 'Este correo electrónico ya se encuentra registrado. Inicia sesión.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
    case 'auth/operation-not-allowed':
      return 'Este método de acceso (Google o Correo/Contraseña) no está activado en Firebase Console → Authentication → Sign-in method.';
    case 'auth/unauthorized-domain':
      return `El dominio "${host}" no está autorizado en Firebase. Agrégalo en Firebase Console → Authentication → Settings → Authorized domains.`;
    case 'auth/popup-blocked':
      return 'El navegador bloqueó la ventana emergente de Google. Permite ventanas emergentes o intenta de nuevo.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Se cerró la ventana de inicio de sesión antes de completar el acceso.';
    case 'auth/account-exists-with-different-credential':
      return 'Ya existe una cuenta registrada con ese correo usando otro método de acceso.';
    case 'auth/network-request-failed':
      return 'Error de red. Verifica tu conexión a internet.';
    default:
      return err instanceof Error ? err.message : 'No se pudo completar el inicio de sesión.';
  }
}

export const LoginView: React.FC = () => {
  const {
    authUser,
    authProfile,
    authError,
    clearAuthError,
    refreshAuthUser,
    signOutUser,
    savePendingRegistrationMeta,
  } = usePatrimonio();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [regDni, setRegDni] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regNames, setRegNames] = useState('');
  const [regLast, setRegLast] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCargo, setRegCargo] = useState('');
  const [regPass, setRegPass] = useState('');

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    msg: string;
    kind: 'error' | 'warning' | 'success';
  } | null>(null);

  useEffect(() => {
    let active = true;
    getRedirectResult(auth).catch((err) => {
      if (active) {
        setFeedback({ msg: mapAuthError(err), kind: 'error' });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    if (!email || !loginPass) return;
    setBusy(true);
    setFeedback(null);
    clearAuthError();
    try {
      const cred = await signInWithEmailAndPassword(auth, email, loginPass);
      if (!cred.user.emailVerified) {
        setFeedback({
          msg: 'Tu correo aún no ha sido verificado. Revisa tu bandeja de entrada.',
          kind: 'warning',
        });
      }
    } catch (err) {
      setFeedback({ msg: mapAuthError(err), kind: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setBusy(true);
    setFeedback(null);
    clearAuthError();
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setFeedback({ msg: mapAuthError(redirectErr), kind: 'error' });
        }
      } else {
        setFeedback({ msg: mapAuthError(err), kind: 'error' });
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    const email = loginEmail.trim().toLowerCase();
    if (!email) {
      setFeedback({
        msg: 'Escribe tu correo electrónico arriba para enviarte el enlace de recuperación.',
        kind: 'warning',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setFeedback({
        msg: `Enviamos un enlace de recuperación de contraseña a ${email}.`,
        kind: 'success',
      });
    } catch (err) {
      setFeedback({ msg: mapAuthError(err), kind: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = regEmail.trim().toLowerCase();
    if (!regDni.trim() || !regNames.trim() || !regLast.trim() || !email || !regPass) {
      setFeedback({ msg: 'Completa todos los campos obligatorios.', kind: 'error' });
      return;
    }
    if (regPass.length < 6) {
      setFeedback({ msg: 'La contraseña debe tener al menos 6 caracteres.', kind: 'error' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    clearAuthError();
    try {
      const fullName = `${regNames.trim()} ${regLast.trim()}`.trim();
      savePendingRegistrationMeta(email, {
        displayName: fullName,
        cargo: regCargo.trim() || 'Admin Operativo',
        dni: regDni.trim(),
        celular: regPhone.trim() || '900 000 000',
      });
      const cred = await createUserWithEmailAndPassword(auth, email, regPass);
      await updateProfile(cred.user, { displayName: fullName });
      await sendEmailVerification(cred.user);
      setFeedback({
        msg: `Enviamos un correo de verificación a ${email}. Confírmalo para continuar.`,
        kind: 'success',
      });
    } catch (err) {
      setFeedback({ msg: mapAuthError(err), kind: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!authUser) return;
    setBusy(true);
    setFeedback(null);
    try {
      await sendEmailVerification(authUser);
      setFeedback({
        msg: `Nuevo correo de verificación enviado a ${authUser.email}.`,
        kind: 'success',
      });
    } catch (err) {
      setFeedback({ msg: mapAuthError(err), kind: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerification = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await refreshAuthUser();
      if (auth.currentUser && !auth.currentUser.emailVerified) {
        setFeedback({
          msg: 'Tu correo todavía aparece sin verificar. Abre el enlace en tu bandeja e intenta nuevamente.',
          kind: 'warning',
        });
      }
    } catch (err) {
      setFeedback({ msg: mapAuthError(err), kind: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const feedbackStyle =
    feedback?.kind === 'error'
      ? 'bg-light-error-container text-light-on-error-container'
      : feedback?.kind === 'warning'
      ? 'bg-warning-container text-on-warning-container'
      : 'bg-success-container text-on-success-container';

  const feedbackIcon =
    feedback?.kind === 'error'
      ? 'error'
      : feedback?.kind === 'warning'
      ? 'hourglass_top'
      : 'check_circle';

  // Estado 1: Usuario autenticado pero correo sin verificar
  if (authUser && !authUser.emailVerified) {
    return (
      <main className="min-h-screen w-full bg-light-surface flex flex-col items-center justify-center px-page-margin py-8">
        <div className="w-full max-w-[440px] flex flex-col gap-gutter-lg">
          <header className="flex flex-col items-center text-center gap-2">
            <div className="bg-light-surface-container-lowest rounded-lg px-5 py-3 border border-light-outline-variant/40 shadow-sm inline-flex items-center justify-center">
              <OctaLogo />
            </div>
          </header>

          <section className="bg-light-surface-container-lowest rounded-xl p-6 border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-md text-center">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-warning-container text-on-warning-container mx-auto">
              <span className="material-symbols-outlined text-[24px]">mark_email_unread</span>
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Verifica tu correo electrónico
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Enviamos un enlace de confirmación a{' '}
              <strong className="text-light-on-surface">{authUser.email}</strong>. Confirma tu correo
              para ingresar al sistema.
            </p>

            {feedback && (
              <div
                className={`rounded-md px-3.5 py-2.5 font-body text-body-sm flex items-start gap-2 text-left ${feedbackStyle}`}
                role="alert"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                  {feedbackIcon}
                </span>
                <span>{feedback.msg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleCheckVerification}
              className="w-full py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-95 disabled:opacity-60"
            >
              Ya verifiqué mi correo · Continuar
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={handleResendVerification}
              className="w-full py-2.5 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 font-label text-label-md hover:bg-light-surface-container disabled:opacity-60"
            >
              Reenviar correo de verificación
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void signOutUser()}
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary pt-1"
            >
              Cambiar cuenta o cerrar sesión
            </button>
          </section>
        </div>
      </main>
    );
  }

  // Estado 2: Usuario verificado pero pendiente de aprobación por Super Admin
  if (authUser && authUser.emailVerified && authProfile?.estado === 'Pendiente de aprobación') {
    return (
      <main className="min-h-screen w-full bg-light-surface flex flex-col items-center justify-center px-page-margin py-8">
        <div className="w-full max-w-[440px] flex flex-col gap-gutter-lg">
          <header className="flex flex-col items-center text-center gap-2">
            <div className="bg-light-surface-container-lowest rounded-lg px-5 py-3 border border-light-outline-variant/40 shadow-sm inline-flex items-center justify-center">
              <OctaLogo />
            </div>
          </header>

          <section className="bg-light-surface-container-lowest rounded-xl p-6 border border-warning/40 shadow-sm flex flex-col gap-gutter-md text-center">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-warning-container text-on-warning-container mx-auto">
              <span className="material-symbols-outlined text-[24px]">hourglass_top</span>
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Cuenta pendiente de aprobación
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tu correo <strong className="text-light-on-surface">{authUser.email}</strong> fue
              verificado, pero un Super Admin debe aprobar tu acceso operativo desde el panel.
            </p>

            <button
              type="button"
              disabled={busy}
              onClick={() => void refreshAuthUser()}
              className="w-full py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-95 disabled:opacity-60"
            >
              Actualizar estado
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void signOutUser()}
              className="w-full py-2.5 rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 font-label text-label-md hover:bg-light-surface-container"
            >
              Cerrar sesión
            </button>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-light-surface flex flex-col items-center justify-center px-page-margin py-8">
      <div className="w-full max-w-[430px] lg:max-w-[480px] flex flex-col gap-gutter-lg">
        {/* Logo OCTA centrado */}
        <header className="flex flex-col items-center text-center gap-2">
          <div className="bg-light-surface-container-lowest rounded-lg px-5 py-3 border border-light-outline-variant/40 shadow-sm inline-flex items-center justify-center">
            <OctaLogo />
          </div>
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface text-balance">
              Control de Inventario Patrimonial
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Inicia sesión o regístrate con tu correo electrónico
            </p>
          </div>
        </header>

        {/* Tarjeta principal Login / Registro */}
        <section className="bg-light-surface-container-lowest rounded-xl p-5 lg:p-6 border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-md">
          {/* Tabs */}
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40"
            role="tablist"
            aria-label="Modo de acceso"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login');
                setFeedback(null);
              }}
              className={`py-2 rounded-md font-label text-label-md transition-colors duration-state-change ${
                mode === 'login'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Ingresar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => {
                setMode('register');
                setFeedback(null);
              }}
              className={`py-2 rounded-md font-label text-label-md transition-colors duration-state-change ${
                mode === 'register'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Registrar cuenta
            </button>
          </div>

          {/* Feedback Banner */}
          {(feedback || authError) && (
            <div
              className={`rounded-md px-3.5 py-2.5 font-body text-body-sm flex items-start gap-2 ${
                feedback ? feedbackStyle : 'bg-light-error-container text-light-on-error-container'
              }`}
              role="alert"
            >
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                {feedback ? feedbackIcon : 'error'}
              </span>
              <span>{feedback ? feedback.msg : authError}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleEmailLogin} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1">
                <label htmlFor="login-email" className="font-label text-label-md text-light-on-surface">
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="tucorreo@empresa.com"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-pass" className="font-label text-label-md text-light-on-surface">
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={handlePasswordReset}
                    disabled={busy}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <input
                    id="login-pass"
                    type={showPass ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 pl-3.5 pr-11 py-2.5 font-body text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:text-light-primary"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPass ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform duration-state-change inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  mail
                </span>
                <span>{busy ? 'Ingresando...' : 'Ingresar con correo'}</span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-light-outline-variant/40" />
                <span className="px-3 font-label text-label-sm text-light-on-surface-variant">
                  o accede directamente con
                </span>
                <div className="flex-grow border-t border-light-outline-variant/40" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleLogin}
                className="w-full py-2.5 px-4 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 text-light-on-surface font-label text-label-md hover:bg-light-surface-container transition-colors inline-flex items-center justify-center gap-2.5 disabled:opacity-60"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.84z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.62H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4.01-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
                  />
                </svg>
                <span>Continuar con correo de Google</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-gutter-sm">
              <div className="rounded-md bg-info-container/45 px-3 py-2 text-on-info-container font-body text-body-sm">
                Recibirás un correo de verificación. Tu cuenta operativa quedará sujeta a aprobación
                del Super Admin.
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="reg-dni" className="font-label text-label-sm text-light-on-surface">
                    DNI
                  </label>
                  <input
                    id="reg-dni"
                    type="text"
                    required
                    value={regDni}
                    onChange={(e) => setRegDni(e.target.value)}
                    placeholder="45891203"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-md text-light-on-surface tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="reg-phone" className="font-label text-label-sm text-light-on-surface">
                    Celular
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="987 654 321"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-md text-light-on-surface tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="reg-names" className="font-label text-label-sm text-light-on-surface">
                    Nombres
                  </label>
                  <input
                    id="reg-names"
                    type="text"
                    required
                    value={regNames}
                    onChange={(e) => setRegNames(e.target.value)}
                    placeholder="Nombres"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="reg-last" className="font-label text-label-sm text-light-on-surface">
                    Apellidos
                  </label>
                  <input
                    id="reg-last"
                    type="text"
                    required
                    value={regLast}
                    onChange={(e) => setRegLast(e.target.value)}
                    placeholder="Apellidos"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="reg-email" className="font-label text-label-sm text-light-on-surface">
                  Correo electrónico
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="operativo@octa.pe"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="reg-cargo" className="font-label text-label-sm text-light-on-surface">
                    Cargo
                  </label>
                  <input
                    id="reg-cargo"
                    type="text"
                    required
                    value={regCargo}
                    onChange={(e) => setRegCargo(e.target.value)}
                    placeholder="Encargado de Entregas"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="reg-pass" className="font-label text-label-sm text-light-on-surface">
                    Contraseña (mín. 6)
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mt-1 w-full py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform duration-state-change inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  person_add
                </span>
                <span>{busy ? 'Registrando...' : 'Crear cuenta con correo'}</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
};
