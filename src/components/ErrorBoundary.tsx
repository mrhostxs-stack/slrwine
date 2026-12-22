import React, { Component, ReactNode } from 'react';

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
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('SLR Spirits ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#130D09] px-6 text-center text-[#F5EFE6]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C9A25B]">
            SLR Spirits
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-[#F5EFE6]">
            Something went wrong
          </h1>
          <p className="mt-3 max-w-md text-sm text-[#B8A896]">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-7 cursor-pointer border border-[#E3C180] bg-[#C9A25B] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#130D09] transition-colors hover:bg-[#E3C180]"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
