import { useState, useEffect, useCallback } from 'react'
import { fetchSnapshot, placeOrder, fetchKline } from './api'
import { tryRestoreSession, setToken, apiLogout, type AuthUser } from './auth'
import type { Snapshot, Side, Candle, Interval } from './types'
import { OrderBook } from './components/OrderBook'
import { OrderForm } from './components/OrderForm'
import { KlineChart } from './components/KlineChart'
import { AuthModal } from './components/AuthModal'

export default function App() {
  const [snapshot,      setSnapshot]      = useState<Snapshot | null>(null)
  const [candles,       setCandles]        = useState<Candle[]>([])
  const [chartInterval, setChartInterval] = useState<Interval>('1m')
  const [user,          setUser]          = useState<AuthUser | null>(null)
  const [showAuth,      setShowAuth]      = useState(false)

  // Try to restore session from refresh-token cookie on load
  useEffect(() => {
    tryRestoreSession().then(u => { if (u) setUser(u) })
  }, [])

  const pollBook = useCallback(async () => {
    try { setSnapshot(await fetchSnapshot()) } catch {}
  }, [])

  const pollKline = useCallback(async () => {
    try { setCandles(await fetchKline(chartInterval)) } catch {}
  }, [chartInterval])

  useEffect(() => {
    pollBook()
    const t = setInterval(pollBook, 500)
    return () => clearInterval(t)
  }, [pollBook])

  useEffect(() => {
    pollKline()
    const t = setInterval(pollKline, 1000)
    return () => clearInterval(t)
  }, [pollKline])

  const handleOrder = async (side: Side, price: number, quantity: number) => {
    await placeOrder(side, price, quantity)
    await Promise.all([pollBook(), pollKline()])
  }

  const handleAuthSuccess = (u: AuthUser, token: string) => {
    setToken(token)
    setUser(u)
    setShowAuth(false)
  }

  const handleLogout = async () => {
    await apiLogout()
    setUser(null)
  }

  return (
    <div className="app">
      <header className="app-header">
        <span>EXCHANGE</span>
        <div className="header-auth">
          {user ? (
            <>
              <span className="header-user">{user.username}</span>
              <button className="auth-btn" onClick={handleLogout}>LOGOUT</button>
            </>
          ) : (
            <button className="auth-btn" onClick={() => setShowAuth(true)}>LOGIN</button>
          )}
        </div>
      </header>

      <main className="app-main">
        <KlineChart
          candles={candles}
          interval={chartInterval}
          onIntervalChange={setChartInterval}
        />
        <div className="right-panel">
          <OrderBook snapshot={snapshot} />
          <OrderForm onSubmit={handleOrder} />
        </div>
      </main>

      {showAuth && (
        <AuthModal
          onSuccess={handleAuthSuccess}
          onClose={() => setShowAuth(false)}
        />
      )}
    </div>
  )
}
