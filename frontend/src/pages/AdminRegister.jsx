import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, UserRound } from 'lucide-react'
import AuthShell from '../components/AuthShell'
import { Button, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function AdminRegister() {
  const { adminRegister } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', adminSecret: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (e) => {
    setForm((c) => ({ ...c, [field]: e.target.value }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.adminSecret.trim()) {
      setError('All fields are required.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await adminRegister(form.name.trim(), form.email.trim(), form.password, form.adminSecret.trim())
      toast('Admin account created. Please sign in.', 'success', 'Admin registered')
      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Admin registration."
      subtitle="Create an administrator account to manage customers, accounts, deposits and withdrawals."
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300/15 bg-indigo-400/[0.07] px-3 py-1.5 text-[11px] font-medium text-indigo-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          Admin access (secret required)
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/25 bg-rose-400/[0.07] px-3.5 py-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <Input label="Full name" placeholder="Admin name" icon={UserRound} value={form.name} onChange={update('name')} required />
        <Input label="Admin email" type="email" autoComplete="email" placeholder="admin@example.com" icon={Mail} value={form.email} onChange={update('email')} required />
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Create a password"
          icon={Lock}
          value={form.password}
          onChange={update('password')}
          required
          right={
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-slate-300" aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />
        <Input label="Admin secret" type="password" autoComplete="off" placeholder="Enter ADMIN_SECRET" icon={KeyRound} value={form.adminSecret} onChange={update('adminSecret')} required hint="This must match the backend ADMIN_SECRET." />

        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>
          Create admin account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an admin account?{' '}
        <Link to="/login" className="font-semibold text-emerald-300 transition hover:text-emerald-200">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
