import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

function sanitizeErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  // Strip anything that looks like a key or token
  return raw
    .replace(/[A-Za-z0-9_-]{20,}/g, '[redacted]')
    .slice(0, 300);
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: sanitizeErrorMessage(error) };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Aether] Local development error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#020617',
            color: '#f8fafc',
            fontFamily: 'Inter, sans-serif',
            padding: '2rem',
          }}
        >
          <div
            style={{
              maxWidth: '32rem',
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: '12px',
              padding: '1.5rem',
            }}
          >
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem', color: '#fca5a5' }}>
              Local development error
            </h1>
            <p style={{ fontSize: '0.875rem', color: '#cbd5e1', marginBottom: '0.75rem' }}>
              {this.state.message || 'An unexpected error occurred during startup or render.'}
            </p>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Check the browser console for the full stack trace. The app runs in offline/mock mode by default — no API keys are required.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
