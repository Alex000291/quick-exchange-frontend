import { useState, useEffect, useCallback } from 'react'
import { fetchSnapshot, placeOrder, fetchKline, fetchWallet, deposit, fetchMyOrders, fetchMyTrades, cancelOrder } from './api'
import { tryRestoreSession, setToken, apiLogout, type AuthUser } from './auth'
import type { Snapshot, Side, Candle, Interval, WalletBalance, UserOrder, TradeMarker } from './types'
import { OrderBook }   from './components/OrderBook'
import { OrderForm }   from './components/OrderForm'
import { KlineChart }  from './components/KlineChart'
import { BottomPanel } from './components/BottomPanel'
import { AuthModal }   from './components/AuthModal'

export default function App() {
  const [snapshot,      setSnapshot]      = useState<Snapshot | null>(null)
  const [candles,       setCandles]       = useState<Candle[]>([])
  const [chartInterval, setChartInterval] = useState<Interval>('1m')
  const [user,          setUser]          = useState<AuthUser | null>(null)
  const [wallet,        setWallet]        = useState<WalletBalance | null>(null)
  const [orders,        setOrders]        = useState<UserOrder[]>([])
  const [trades,        setTrades]        = useState<TradeMarker[]>([])
  const [showAuth,      setShowAuth]      = useState(false)

  useEffect(() => {
    tryRestoreSession().then(u => { if (u) setUser(u) })
  }, [])

  const pollBook  = useCallback(async () => { try { setSnapshot(await fetchSnapshot()) } catch {} }, [])
  const pollKline = useCallback(async () => { try { setCandles(await fetchKline(chartInterval)) } catch {} }, [chartInterval])
  const pollWallet = useCallback(async () => {
    if (!user) return
    try { setWallet(await fetchWallet()) } catch {}
  }, [user])
  const pollOrders = useCallback(async () => {
    if (!user) return
    try { setOrders(await fetchMyOrders()) } catch {}
  }, [user])
  const pollTrades = useCallback(async () => {
    if (!user) return
    try { setTrades(await fetchMyTrades()) } catch {}
  }, [user])

  useEffect(() => { pollBook();  const t = setInterval(pollBook,  500);  return () => clearInterval(t) }, [pollBook])
  useEffect(() => { pollKline(); const t = setInterval(pollKline, 1000); return () => clearInterval(t) }, [pollKline])
  useEffect(() => {
    if (!user) { setWallet(null); setOrders([]); setTrades([]); return }
    pollWallet(); pollOrders(); pollTrades()
    const t = setInterval(() => { pollWallet(); pollOrders(); pollTrades() }, 2000)
    return () => clearInterval(t)
  }, [user, pollWallet, pollOrders, pollTrades])

  const handleOrder = async (side: Side, price: number, quantity: number) => {
    const res = await placeOrder(side, price, quantity)
    await Promise.all([pollBook(), pollKline(), pollWallet(), pollOrders(), pollTrades()])
    return res
  }

  const handleDeposit = async (asset: 'USDT' | 'BTC') => {
    const amount = asset === 'USDT' ? 10000 : 1
    const bal = await deposit(asset, amount)
    setWallet(bal)
  }

  const handleCancel = async (orderId: string) => {
    try {
      await cancelOrder(orderId)
      await Promise.all([pollWallet(), pollOrders()])
    } catch {}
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
        <div className="left-panel">
          <KlineChart candles={candles} interval={chartInterval} onIntervalChange={setChartInterval} tradeMarkers={trades} />
          <BottomPanel wallet={wallet} orders={orders} isLoggedIn={!!user} onDeposit={handleDeposit} onCancel={handleCancel} />
        </div>
        <div className="right-panel">
          <OrderBook snapshot={snapshot} />
          <OrderForm
            onSubmit={handleOrder}
            wallet={wallet}
            isLoggedIn={!!user}
            onLoginClick={() => setShowAuth(true)}
          />
        </div>
      </main>

      {showAuth && <AuthModal onSuccess={handleAuthSuccess} onClose={() => setShowAuth(false)} />}
    </div>
  )
}
