import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ThandAlert UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#f7fafc] px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ember-50 text-ember-600">
              <AlertTriangle className="h-6 w-6" />
            </span>
            <h1 className="mt-4 text-xl font-bold text-navy-950">Something went wrong</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              The page hit an unexpected error. Reload to try again — if you are in danger right now,
              call 112.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reload ThandAlert
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
