import { useState } from 'react'
import { apiLogin, apiRegister, type AuthUser } from '../auth'

type Tab = 'login' | 'register'

interface Props {
  onSuccess: (user: AuthUser, token: string) => void
  onClose: () => void
}

export function AuthModal({ onSuccess, onClose }: Props) {
  const [tab,      setTab]      = useState<Tab>('login')
  const [username, setUsername] = useState('')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [busy,     setBusy]     = useState(false)

  const reset = (t: Tab) => { setTab(t); setError('') }

  const submit = async () => {
    setError('')
    setBusy(true)
    try {
      if (tab === 'register') {
        await apiRegister(username.trim(), email.trim(), password)
        // auto-login after register
        const { user, accessToken } = await apiLogin(email.trim(), password)
        onSuccess(user, accessToken)
      } else {
        const { user, accessToken } = await apiLogin(email.trim(), password)
        onSuccess(user, accessToken)
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const onKey = (e: React.KeyboardEvent) => { if (e.key === 'Enter') submit() }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-tabs">
          <button className={`modal-tab${tab === 'login'    ? ' active' : ''}`} onClick={() => reset('login')}>LOGIN</button>
          <button className={`modal-tab${tab === 'register' ? ' active' : ''}`} onClick={() => reset('register')}>REGISTER</button>
        </div>

        <div className="modal-body">
          {tab === 'register' && (
            <label className="modal-field">
              <span>USERNAME</span>
              <input value={username} onChange={e => setUsername(e.target.value)} onKeyDown={onKey} autoFocus />
            </label>
          )}
          <label className="modal-field">
            <span>EMAIL</span>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={onKey} autoFocus={tab === 'login'} />
          </label>
          <label className="modal-field">
            <span>PASSWORD</span>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={onKey} />
          </label>

          {error && <p className="modal-error">{error}</p>}

          <button className="modal-submit" onClick={submit} disabled={busy}>
            {tab === 'login' ? 'LOGIN' : 'CREATE ACCOUNT'}
          </button>
        </div>
      </div>
    </div>
  )
}
