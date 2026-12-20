import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // Error is handled by rendering the recovery UI below.
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-6 py-20 bg-paper text-ink">
          <div className="max-w-md w-full border border-hairline bg-limestone/60 rounded-sm p-8 text-center space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Chronicle 25–26
            </p>
            <h2 className="font-serif text-2xl font-medium text-ink">
              {this.props.fallbackTitle ?? 'This view did not finish loading'}
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              A temporary connection interruption prevented the page from finishing. Reload to try again.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium text-on-accent bg-lapis hover:bg-lapis-hover transition-colors rounded-md cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
