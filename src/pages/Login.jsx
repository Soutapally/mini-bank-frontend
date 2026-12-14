
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, setSession, clearSession } from '../api/client'

export default function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('srithajana@ruralfinance.bank')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    clearSession()

    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: { email, password },
      })

      const user = data.user
      const role = String(
        user?.role || user?.role_name || ''
      ).trim().toLowerCase()

      if (!data.token || !user) {
        throw new Error('Invalid login response from server.')
      }

      if (!role) {
        throw new Error('Your account has no assigned role.')
      }

      setSession(data.token, user)

      if (role === 'super admin') {
        navigate('/superadmin-dashboard', { replace: true })
      } else if (role === 'admin') {
        navigate('/admin-dashboard', { replace: true })
      } else {
        navigate('/role-dashboard', { replace: true })
      }
    } catch (err) {
      clearSession()
      setError(err.message || 'Unable to sign in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="lg">
      <form className="cd" onSubmit={handleSubmit}>
        <div className="logo" style={{ padding: '0 0 18px' }}>
          <i>R</i>RURAL FINANCE
        </div>

        <h1>Rural Finance Sign in</h1>
        <p className="mu">Sign in to access your dashboard.</p>

        {error && (
          <div className="al er" style={{ marginTop: 12 }}>
            {error}
          </div>
        )}

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        <div style={{ height: 16 }} />

        <button
          className="btn p"
          type="submit"
          disabled={busy}
          style={{ width: '100%', justifyContent: 'center' }}
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
