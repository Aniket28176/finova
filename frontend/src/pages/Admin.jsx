import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { adminApi } from '../lib/api'
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select } from '../components/ui'
import { formatAccountNumber, formatDateTime, formatMoney, titleCase } from '../lib/format'

const emptyCustomer = { name: '', email: '', phone: '', aadhaarNumber: '', password: '', accountType: 'savings' }

export default function Admin() {
  const { user } = useAuth()
  const { toast } = useToast()

  const [accounts, setAccounts] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [loadingAccounts, setLoadingAccounts] = useState(true)

  const [accessForm, setAccessForm] = useState({ accountNumber: '', userPassword: '' })
  const [accessing, setAccessing] = useState(false)
  const [selected, setSelected] = useState(null) // { account, transactions }

  const [customerForm, setCustomerForm] = useState(emptyCustomer)
  const [creating, setCreating] = useState(false)
  const [createdInfo, setCreatedInfo] = useState(null)

  const [action, setAction] = useState({ type: 'deposit', amount: '' })
  const [acting, setActing] = useState(false)
  const [error, setError] = useState('')

  const loadAccounts = async (filter = statusFilter) => {
    setLoadingAccounts(true)
    try {
      const a = await adminApi.accounts(filter)
      setAccounts(a || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingAccounts(false)
    }
  }

  useEffect(() => {
    if (user?.isAdmin) loadAccounts('all')
  }, [user])

  const onFilterChange = async (e) => {
    const value = e.target.value
    setStatusFilter(value)
    await loadAccounts(value)
  }

  const createCustomer = async (e) => {
    e.preventDefault()
    setCreating(true)
    setCreatedInfo(null)
    try {
      const res = await adminApi.createCustomerAccount(customerForm)
      setCreatedInfo(res)
      toast(`Account created: ${res.account.accountNumber}`, 'success', 'Customer created')
      setCustomerForm(emptyCustomer)
      await loadAccounts(statusFilter)
    } catch (err) {
      toast(err.message, 'error', 'Create failed')
    } finally {
      setCreating(false)
    }
  }

  const accessAccount = async (e) => {
    e.preventDefault()
    setError('')
    if (!accessForm.accountNumber || !accessForm.userPassword) {
      setError('Account number and user password are required.')
      return
    }
    setAccessing(true)
    try {
      const res = await adminApi.accessAccount({
        accountNumber: accessForm.accountNumber.trim(),
        userPassword: accessForm.userPassword,
      })
      setSelected({ account: res.account, transactions: res.transactions || [] })
      toast('Account unlocked.', 'success')
    } catch (err) {
      setSelected(null)
      setError(err.message)
    } finally {
      setAccessing(false)
    }
  }

  const refreshSelected = async () => {
    if (!accessForm.accountNumber || !accessForm.userPassword) return
    try {
      const res = await adminApi.accessAccount({
        accountNumber: accessForm.accountNumber.trim(),
        userPassword: accessForm.userPassword,
      })
      setSelected({ account: res.account, transactions: res.transactions || [] })
    } catch (err) {
      setSelected(null)
      setError(err.message)
    }
  }

  const submitMoneyAction = async (e) => {
    e.preventDefault()
    if (!selected) return
    setActing(true)
    try {
      const payload = {
        accountNumber: selected.account.accountNumber,
        amount: Number(action.amount),
        userPassword: accessForm.userPassword,
      }
      const res = action.type === 'withdraw' ? await adminApi.withdraw(payload) : await adminApi.deposit(payload)
      toast(res.message || 'Done', 'success', action.type === 'withdraw' ? 'Withdraw' : 'Deposit')
      setAction((c) => ({ ...c, amount: '' }))
      await refreshSelected()
      await loadAccounts(statusFilter)
    } catch (err) {
      toast(err.message, 'error', 'Action failed')
      if (err.status === 401) setSelected(null)
    } finally {
      setActing(false)
    }
  }

  const pickAccount = (acc) => {
    setAccessForm((c) => ({ ...c, accountNumber: acc.accountNumber }))
    setSelected(null)
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (!user?.isAdmin) {
    return (
      <div>
        <PageHeader title="Admin console" subtitle="Restricted to administrators." />
        <Card className="p-5"><EmptyState title="Access denied" description="Admin account required." /></Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Admin console" subtitle="Create customer accounts. To access account details or do deposit/withdraw, enter the user's password." />

      {error ? <div className="rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs text-rose-200">{error}</div> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-base font-semibold text-white">Create customer account</h2>
          <p className="mt-1 text-xs text-slate-500">Admin enters customer details, Aadhaar ID and password. System generates account number.</p>
          <form onSubmit={createCustomer} className="mt-4 space-y-3">
            <Input label="Customer name" value={customerForm.name} onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })} required />
            <Input label="Email" type="email" value={customerForm.email} onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })} required />
            <Input label="Phone" value={customerForm.phone} onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })} />
            <Input label="Aadhaar ID (customer ID)" value={customerForm.aadhaarNumber} onChange={(e) => setCustomerForm({ ...customerForm, aadhaarNumber: e.target.value })} placeholder="12-digit Aadhaar number" required />
            <Input label="Password (given by customer)" type="text" value={customerForm.password} onChange={(e) => setCustomerForm({ ...customerForm, password: e.target.value })} required />
            <Select label="Account type" value={customerForm.accountType} onChange={(e) => setCustomerForm({ ...customerForm, accountType: e.target.value })}>
              <option value="savings">Savings</option>
              <option value="current">Current</option>
            </Select>
            <Button type="submit" loading={creating}>Create customer account</Button>
          </form>
          {createdInfo ? (
            <div className="mt-4 rounded-2xl border border-emerald-300/20 bg-emerald-400/[0.06] p-3 text-xs text-emerald-100">
              <p className="font-semibold text-white">Account created</p>
              <p className="mt-1">Customer: {createdInfo.customer?.name} ({createdInfo.customer?.aadhaarNumber})</p>
              <p>Account number: <span className="font-semibold">{createdInfo.account?.accountNumber}</span></p>
              <p className="mt-1 text-emerald-200/80">Share this account number and the password with the customer.</p>
            </div>
          ) : null}
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-base font-semibold text-white">Access user account</h2>
          <p className="mt-1 text-xs text-slate-500">Enter account number and the customer's password to view details and do deposit/withdraw.</p>
          <form onSubmit={accessAccount} className="mt-4 space-y-3">
            <Input label="Account number" value={accessForm.accountNumber} onChange={(e) => setAccessForm({ ...accessForm, accountNumber: e.target.value })} placeholder="Customer account number" required />
            <Input label="User password" type="password" value={accessForm.userPassword} onChange={(e) => { setAccessForm({ ...accessForm, userPassword: e.target.value }); setSelected(null) }} placeholder="Customer password" required />
            <Button type="submit" loading={accessing}>Access account</Button>
          </form>

          {selected ? (
            <div className="mt-4 rounded-2xl border border-emerald-300/20 bg-emerald-400/[0.06] p-4 text-xs text-slate-200">
              <p className="font-semibold text-white">Account details (unlocked)</p>
              <div className="mt-2 grid gap-1 sm:grid-cols-2">
                <p><span className="text-slate-500">Name:</span> {selected.account.user?.name}</p>
                <p><span className="text-slate-500">Email:</span> {selected.account.user?.email}</p>
                <p><span className="text-slate-500">Phone:</span> {selected.account.user?.phone || '—'}</p>
                <p><span className="text-slate-500">Aadhaar:</span> {selected.account.user?.aadhaarNumber || '—'}</p>
                <p><span className="text-slate-500">Account No:</span> {formatAccountNumber(selected.account.accountNumber)}</p>
                <p><span className="text-slate-500">Type:</span> {titleCase(selected.account.accountType)}</p>
                <p><span className="text-slate-500">Status:</span> {titleCase(selected.account.status)}</p>
                <p><span className="text-slate-500">Balance:</span> <span className="font-semibold text-white">{formatMoney(selected.account.balance)}</span></p>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-amber-200/80">Account details are hidden until correct user password is entered.</p>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="font-display text-base font-semibold text-white">Deposit / Withdraw</h2>
        <p className="mt-1 text-xs text-slate-500">Requires user password (same unlocked account). Admin cannot deposit/withdraw without it.</p>
        <form onSubmit={submitMoneyAction} className="mt-4 grid gap-3 sm:grid-cols-4 sm:items-end">
          <Select label="Action" value={action.type} onChange={(e) => setAction({ ...action, type: e.target.value })} disabled={!selected}>
            <option value="deposit">Deposit</option>
            <option value="withdraw">Withdraw</option>
          </Select>
          <Input label="Amount" type="number" min="1" step="0.01" value={action.amount} onChange={(e) => setAction({ ...action, amount: e.target.value })} required disabled={!selected} />
          <div className="sm:col-span-2">
            <Button type="submit" loading={acting} disabled={!selected} className="w-full sm:w-auto">
              {action.type === 'withdraw' ? 'Withdraw money' : 'Deposit money'}
            </Button>
            {!selected ? <p className="mt-2 text-[11px] text-slate-500">Unlock account first.</p> : <p className="mt-2 text-[11px] text-slate-500">Using unlocked account: {formatAccountNumber(selected.account.accountNumber)}</p>}
          </div>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5">
          <div>
            <h2 className="font-display text-base font-semibold text-white">Accounts on platform</h2>
            <p className="text-xs text-slate-500">Basic list. Select an account and enter user password above to see full details.</p>
          </div>
          <div className="w-40">
            <Select value={statusFilter} onChange={onFilterChange}>
              <option value="all">All accounts</option>
              <option value="active">Active only</option>
              <option value="inactive">Inactive only</option>
            </Select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.14em] text-slate-500">
                <th className="px-4 py-3 font-semibold">Account</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {accounts.length ? accounts.map((acc) => (
                <tr key={acc._id} className="border-b border-white/[0.04] last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{formatAccountNumber(acc.accountNumber)}</p>
                    <p className="text-[11px] text-slate-500">{titleCase(acc.accountType)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-200">{acc.user?.name || '—'}</p>
                    <p className="text-[11px] text-slate-500">{acc.user?.email || ''}</p>
                  </td>
                  <td className="px-4 py-3"><Badge tone={acc.status === 'active' ? 'emerald' : 'slate'}>{titleCase(acc.status || 'active')}</Badge></td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="secondary" onClick={() => pickAccount(acc)}>Select</Button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-500">{loadingAccounts ? 'Loading...' : 'No accounts found.'}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-white/[0.06] px-4 py-3.5">
          <h2 className="font-display text-base font-semibold text-white">Account transactions</h2>
          <p className="text-xs text-slate-500">Shown only for the unlocked account.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.14em] text-slate-500">
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody>
              {selected?.transactions?.length ? selected.transactions.map((tx) => (
                <tr key={tx._id} className="border-b border-white/[0.04] last:border-0">
                  <td className="px-4 py-3"><Badge tone={tx.type === 'DEPOSIT' || tx.type === 'TRANSFER_RECEIVED' ? 'emerald' : 'amber'}>{tx.type}</Badge></td>
                  <td className="px-4 py-3 font-medium text-white">{formatMoney(tx.amount)}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(tx.createdAt)}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{tx.description || '—'}</td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-500">{selected ? 'No transactions found.' : 'Unlock an account to view its transactions.'}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
