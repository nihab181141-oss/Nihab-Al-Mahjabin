import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onNavigateHome?: () => void;
}

interface State {
  hasError: boolean;
  message: string;
}

function formatReadableError(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
    if (parsed && typeof parsed.error === 'string') {
      if (parsed.error.toLowerCase().includes('permission')) {
        return 'You do not have permission to perform this action. Please sign in with the authorized administrator account.';
      }
      return parsed.error;
    }
  } catch {
    // non-JSON message
  }
  return raw || 'An unexpected error occurred while loading photography data.';
}

export class PhotographyErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: formatReadableError(error.message),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Photography boundary caught error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-[720px] px-4 py-16 sm:px-7">
          <div className="glass-card-sheen rounded-[24px] sm:rounded-[28px] border border-white/30 bg-white/75 backdrop-blur-md p-6 sm:p-10 text-center shadow-[0_18px_44px_-24px_rgba(12,45,72,0.28)]">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D97706]/12 text-[#B45309]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-[22px] sm:text-[26px] font-extrabold text-[#111318]">
              Unable to Load Photography Data
            </h2>
            <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] leading-[1.65] font-medium text-[#111318]/80">
              {this.state.message}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex h-[44px] items-center justify-center gap-2 rounded-full bg-[#111318] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#1f242d] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Try Again</span>
              </button>
              {this.props.onNavigateHome && (
                <button
                  type="button"
                  onClick={this.props.onNavigateHome}
                  className="inline-flex h-[44px] items-center justify-center rounded-full border border-[#111318]/15 bg-white px-6 text-[14px] font-semibold text-[#111318] transition-colors hover:bg-[#EDF4F7] cursor-pointer"
                >
                  Back to Home
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
