import React from 'react';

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
    let message = 'Something went wrong while loading your learning data.';
    if (error.message.includes('Quota exceeded')) {
      message = 'Daily database quota has been reached. Quota resets daily at midnight Pacific.';
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error) {
    console.error('Application error boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F8F7] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-[#DDE3DF] bg-white p-6 space-y-4 text-center">
            <h1 className="font-display text-xl font-bold text-[#111714]">Unable to continue</h1>
            <p className="text-sm text-[#526059] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-[#386B00] px-4 py-2 text-sm font-medium text-white cursor-pointer hover:bg-[#2D5600]"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
