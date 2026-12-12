import { Component, type ErrorInfo, type ReactNode } from 'react'
import { LogoMark } from './Logo'

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[staticfolio] render error', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-paper px-6">
          <div className="w-full max-w-md text-center">
            <div className="mb-6 flex justify-center">
              <LogoMark size={40} />
            </div>
            <h1 className="display text-[28px]">Something went wrong</h1>
            <p className="mt-2 text-[14px] text-muted">
              The page hit an unexpected error. Your saved work is safe.
            </p>
            <pre className="mt-4 max-h-32 overflow-auto rounded-lg border border-line bg-surface p-3 text-left font-mono text-[11px] text-muted">
              {this.state.error.message}
            </pre>
            <button onClick={() => window.location.assign('/dashboard')} className="btn btn-primary mt-6">
              Back to dashboard
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
