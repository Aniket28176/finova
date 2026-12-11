const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const inrCompact = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatMoney(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return inr.format(0)
  return inr.format(amount)
}

export function formatCompactMoney(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return inrCompact.format(0)
  return inrCompact.format(amount)
}

export function formatAccountNumber(value = '') {
  const clean = String(value).replace(/\s+/g, '')
  return clean.replace(/(.{4})/g, '$1 ').trim()
}

export function maskAccount(value = '') {
  const clean = String(value).replace(/\s+/g, '')
  return clean.length > 4 ? `•••• ${clean.slice(-4)}` : clean
}

export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'FN'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const timeFmt = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
})

export function formatDate(value) {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return '—'
  return dateFmt.format(date)
}

export function formatTime(value) {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return ''
  return timeFmt.format(date)
}

export function formatDateTime(value) {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return '—'
  return `${dateFmt.format(date)} · ${timeFmt.format(date)}`
}

export function timeAgo(value) {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return ''
  const diff = Date.now() - date.getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(value)
}

export function titleCase(value = '') {
  return String(value).charAt(0).toUpperCase() + String(value).slice(1)
}

export function transactionDirection(tx = {}) {
  if (tx.direction) return tx.direction
  return tx.type === 'deposit' ? 'incoming' : 'outgoing'
}

export function isIncomingTransaction(tx = {}) {
  const direction = transactionDirection(tx)
  return direction === 'incoming' || direction === 'admin-credit'
}

export function accountLabel(account) {
  if (!account) return '—'
  return `${titleCase(account.accountType)} · ${maskAccount(account.accountNumber)}`
}

export function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}
