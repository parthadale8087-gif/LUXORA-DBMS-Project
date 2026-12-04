import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('LUXORA Uncaught React Error:', error, errorInfo);
  }

  private handleReset = () => {
    localStorage.removeItem('luxora_user');
    localStorage.removeItem('luxora_token');
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-[#171717] border border-neutral-800 p-8 rounded-2xl shadow-2xl space-y-6">
            <div className="w-14 h-14 bg-amber-950/40 border border-amber-800/60 rounded-full flex items-center justify-center mx-auto text-[#C8A96B]">
              <AlertCircle className="w-7 h-7" />
            </div>

            <div>
              <h1 className="text-2xl font-serif tracking-wide text-white">LUXORA Client Console</h1>
              <p className="text-xs text-gray-400 mt-2">
                An unexpected interface issue occurred. Resetting session cache will restore normal operations.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 bg-[#0B0B0B] border border-neutral-800 text-[11px] font-mono text-red-400 text-left overflow-x-auto max-h-32">
                {this.state.error.toString()}
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#C8A96B] hover:bg-[#DFC286] text-black text-xs uppercase tracking-wider font-semibold transition"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reset & Reload Boutique</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
