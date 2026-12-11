import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import Logo from '../components/Logo'
import { Button } from '../components/ui'

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 text-center">
      <div className="pointer-events-none absolute inset-0">
        <div className="grid-lines absolute inset-0 opacity-60" />
        <div className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <div className="relative">
        <Link to="/" className="inline-flex">
          <Logo size="lg" />
        </Link>

        <p className="mt-10 font-display text-7xl font-semibold tracking-tight text-gradient sm:text-8xl">
          404
        </p>
        <h1 className="mt-3 font-display text-2xl font-semibold text-white">This page slipped away.</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
          The page you're looking for doesn't exist — but your money is exactly where you left it.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link to="/">
            <Button icon={ArrowLeft}>Back to home</Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="secondary" icon={Compass}>
              Open dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
