import React from 'react';
import { OctaLogo } from './OctaLogo';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocurrió un error inesperado al comunicarse con el servidor.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen w-full bg-light-surface flex items-center justify-center px-page-margin py-8">
          <div className="w-full max-w-[440px] bg-light-surface-container-lowest rounded-xl p-6 border border-light-error/30 shadow-sm flex flex-col items-center text-center gap-4">
            <OctaLogo compact />
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-error-container text-light-on-error-container">
              <span className="material-symbols-outlined text-[24px]">error</span>
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              No se pudo completar la operación
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Verifica tu conexión o permisos de cuenta e intenta recargar la aplicación.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-95"
            >
              Recargar aplicación
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
