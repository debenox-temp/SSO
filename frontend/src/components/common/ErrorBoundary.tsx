import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
interface State { hasError: boolean; message: string }
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' }
  static getDerivedStateFromError(error: Error): State { return { hasError: true, message: error.message } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('Unhandled UI error', error, info.componentStack) }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-6 dark:bg-ink">
        <div className="w-full max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm dark:bg-slate-900">
          <div className="mx-auto grid size-12 place-items-center rounded-xl bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400"><AlertTriangle className="size-6" /></div>
          <h1 className="mt-4 text-lg font-semibold">Something went wrong</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">An unexpected error interrupted Mosaic. You can reload to recover.</p>
          {this.state.message && <p className="mt-3 rounded-lg bg-slate-50 p-2 font-mono text-xs break-words text-slate-500 dark:bg-slate-800">{this.state.message}</p>}
          <Button className="mt-6" onClick={() => window.location.reload()}>Reload Mosaic</Button>
        </div>
      </div>
    )
  }
}
