import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, UserRound } from 'lucide-react'
import AuthShell from '../components/AuthShell'
import { Button, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Login() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/dashboard'

  const [mode, setMode] = useState('customer') // customer | admin
  const [form, setForm] = useState({ accountNumber: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    if (error) setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const payload =
      mode === 'admin'
        ? { email: form.email.trim(), password: form.password }
        : { accountNumber: form.accountNumber.trim(), password: form.password }

    if ((mode === 'admin' && !payload.email) || (mode === 'customer' && !payload.accountNumber) || !payload.password) {
      setError(mode === 'admin' ? 'Enter admin email and password.' : 'Enter account number and password.')
      return
    }

    setLoading(true)
    try {
      await login(payload)
      toast('Welcome back. Your workspace is ready.', 'success', 'Signed in')
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back."
      subtitle={mode === 'admin' ? 'Admin sign in to manage customer accounts and cash operations.' : 'Sign in with your account number and password to access your bank account.'}
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/15 bg-emerald-400/[0.07] px-3 py-1.5 text-[11px] font-medium text-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          Secured session
        </span>
      }
    >
      <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-1">
        <button
          type="button"
          onClick={() => { setMode('customer'); setError('') }}
          className={`rounded-xl px-3 py-2 text-sm font-medium transition ${mode === 'customer' ? 'bg-emerald-400/15 text-emerald-200' : 'text-slate-400 hover:text-white'}`}
        >
          Customer
        </button>
        <button
          type="button"
          onClick={() => { setMode('admin'); setError('') }}
          className={`rounded-xl px-3 py-2 text-sm font-medium transition ${mode === 'admin' ? 'bg-indigo-400/15 text-indigo-200' : 'text-slate-400 hover:text-white'}`}
        >
          Admin
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/25 bg-rose-400/[0.07] px-3.5 py-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {mode === 'admin' ? (
          <Input
            label="Admin email"
            type="email"
            autoComplete="email"
            placeholder="admin@example.com"
            icon={Mail}
            value={form.email}
            onChange={update('email')}
            required
          />
        ) : (
          <Input
            label="Account number"
            type="text"
            autoComplete="username"
            placeholder="Enter your account number"
            icon={UserRound}
            value={form.accountNumber}
            onChange={update('accountNumber')}
            required
          />
        )}

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Enter your password"
          icon={Lock}
          value={form.password}
          onChange={update('password')}
          required
          right={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-slate-300"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>
          {mode === 'admin' ? 'Sign in as admin' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Admin?{' '}
        <Link to="/admin-register" className="font-semibold text-indigo-300 transition hover:text-indigo-200">
          Register as admin
        </Link>
      </p>

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3 text-[11px] leading-relaxed text-slate-500">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
        Customers login with account number and password provided by bank admin. No public registration.
      </div>
    </AuthShell>
  )
}
