import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { accountApi, transactionApi } from '../lib/api'
import { isIncomingTransaction } from '../lib/format'
import { useAuth } from './AuthContext'

const BankingContext = createContext(null)

export function BankingProvider({ children }) {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const requestRef = useRef(0)

  const refresh = useCallback(async () => {
    const requestId = ++requestRef.current
    setLoading(true)
    try {
      const list = await accountApi.list()
      if (requestId !== requestRef.current) return

      const results = await Promise.allSettled(
        list.map((account) => transactionApi.forAccount(account.accountNumber)),
      )
      if (requestId !== requestRef.current) return

      const merged = []
      results.forEach((result, index) => {
        if (result.status !== 'fulfilled') return
        const account = list[index]
        for (const tx of result.value?.transactions || []) {
          merged.push({
            ...tx,
            accountId: account._id,
            accountNumber: account.accountNumber,
            accountType: account.accountType,
          })
        }
      })
      merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

      setAccounts(list)
      setTransactions(merged)
      setError('')
    } catch (err) {
      if (requestId !== requestRef.current) return
      setError(err.message)
      setAccounts([])
      setTransactions([])
    } finally {
      if (requestId === requestRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) {
      refresh()
    } else {
      requestRef.current += 1
      setAccounts([])
      setTransactions([])
      setLoading(false)
      setError('')
    }
  }, [user, refresh])

  const accountById = useMemo(() => {
    const map = new Map()
    for (const account of accounts) map.set(account._id, account)
    return map
  }, [accounts])

  const totals = useMemo(() => {
    const balance = accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0)
    const income = transactions
      .filter(isIncomingTransaction)
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0)
    const outflow = transactions
      .filter((tx) => !isIncomingTransaction(tx))
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0)
    return { balance, income, outflow, net: income - outflow }
  }, [accounts, transactions])

  const value = useMemo(
    () => ({ accounts, transactions, loading, error, refresh, accountById, totals }),
    [accounts, transactions, loading, error, refresh, accountById, totals],
  )

  return <BankingContext.Provider value={value}>{children}</BankingContext.Provider>
}

export function useBanking() {
  const context = useContext(BankingContext)
  if (!context) throw new Error('useBanking must be used inside a BankingProvider')
  return context
}
