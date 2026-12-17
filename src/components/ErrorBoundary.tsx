import {Component, type ErrorInfo, type ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 text-center text-[#100D0C]">
          <div className="max-w-md rounded-xl border border-[#E8E4DD] bg-white p-8 shadow-sm">
            <h1 className="font-serif text-2xl font-semibold text-[#100D0C]">
              Ocurrió un inconveniente inesperado
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#322A22]">
              Recargá la página para continuar navegando o intentá nuevamente en
              unos instantes.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#6B1D2F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#531423]"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
