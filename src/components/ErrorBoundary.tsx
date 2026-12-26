import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Terjadi kendala saat memuat aplikasi.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F5F6F3] p-6 text-[#171D18]">
          <div className="w-full max-w-md rounded-lg border border-[#DFE3DA] bg-white p-6 text-center shadow-sm">
            <h1 className="font-serif text-xl font-semibold text-[#0E3A20]">
              Aplikasi Mengalami Kendala
            </h1>
            <p className="mt-2 text-sm text-[#556056]">
              Halaman tidak dapat ditampilkan karena kendala browser atau penyimpanan lokal.
            </p>
            <p className="mt-2 rounded bg-[#F5F6F3] px-3 py-2 font-mono text-xs text-[#556056]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 cursor-pointer rounded-md bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0E3A20]"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
