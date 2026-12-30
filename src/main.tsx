import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ExtractIQ ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0E1116] text-[#E6E9EF] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#161B22] border border-rose-500/40 rounded-lg p-6 space-y-4 shadow-2xl">
            <h1 className="text-base font-semibold text-white">ExtractIQ Runtime Recovery</h1>
            <p className="text-xs text-[#8B949E] leading-relaxed">
              The interface encountered an unexpected error and prevented a blank screen.
            </p>
            <div className="p-3 rounded bg-[#0E1116] border border-[#2D333B] text-[11px] font-mono text-rose-300 break-words max-h-40 overflow-y-auto">
              {this.state.errorMessage}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-2 px-4 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
            >
              Reload ExtractIQ
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
