// src/components/ErrorBoundary.jsx
import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled Application Error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    // Recover to dashboard or refresh safely
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('arena_plus_current_page', 'dashboard');
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08090a] text-zinc-100 flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-16 h-16 rounded-full bg-lime-950/40 border border-lime-500/30 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(163,230,53,0.2)]">
            <AlertTriangle className="text-lime-400" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-lime-400 mb-2 tracking-tight">Something unexpected occurred</h1>
          <p className="text-sm text-zinc-400 max-w-md mb-6 leading-relaxed">
            The workspace encountered a temporary display issue. Your saved channels, notes, and research data remain safely stored.
          </p>
          <div className="flex gap-3">
            <button
              onClick={this.handleReset}
              className="px-5 py-2.5 rounded-sm bg-lime-400 text-black font-semibold text-sm hover:bg-lime-300 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(163,230,53,0.3)]"
            >
              <RefreshCw size={14} /> Recover Workspace
            </button>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.href = '/';
              }}
              className="px-5 py-2.5 rounded-sm bg-zinc-800 text-zinc-200 border border-zinc-700 text-sm hover:bg-zinc-700 transition-all"
            >
              Back to Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
