import React from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';
import { Button } from '../primitives/Button';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, info: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * React ErrorBoundary anti-blank-screen dengan tombol reset/muat ulang.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.props.onError?.(error, info);
  }

  private handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-[var(--rakit-border)] bg-[var(--rakit-surface)] p-8 text-center"
        >
          <AlertOctagon className="h-10 w-10 text-[var(--rakit-danger)]" />
          <h2 className="mt-3 text-base font-bold text-[var(--rakit-text)]">
            Terjadi kesalahan tampilan
          </h2>
          <p className="mt-1 max-w-md text-xs text-[var(--rakit-text-muted)]">
            {this.state.error.message || 'Komponen gagal dimuat. Silakan coba muat ulang.'}
          </p>
          <Button
            variant="primary"
            size="sm"
            className="mt-4"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={this.handleReset}
          >
            Coba Lagi
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
