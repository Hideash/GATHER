import { useState } from 'react'
import axios from 'axios'
import { ShieldCheck, ArrowRight } from 'lucide-react'
import './StaffLogin.css'

const API_URL = 'http://localhost:8080/api'

axios.defaults.withCredentials = true

function StaffLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axios.post(`${API_URL}/staff/login`, {
        username,
        password,
      })

      sessionStorage.setItem('staffUser', JSON.stringify(response.data))
      window.location.href = '/staff/dashboard'
    } catch (err) {
      setError(
        err.response?.data?.message || 'Invalid username or password.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="staff-login-page">
      <div className="staff-login-card">
        <div className="staff-login-icon">
          <ShieldCheck size={30} />
        </div>

        <span className="section-label">GATHER ADMINISTRATION</span>
        <h1>Staff sign in<span className="brand-dot">.</span></h1>
        <p>Sign in to manage events and attendee registrations.</p>

        <form onSubmit={handleLogin}>
          <label htmlFor="staffUsername">Username</label>
          <input
            id="staffUsername"
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label htmlFor="staffPassword">Password</label>
          <input
            id="staffPassword"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <div className="form-error">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <a href="/" className="staff-back-link">Back to GATHER</a>
      </div>
    </main>
  )
}

export default StaffLogin
