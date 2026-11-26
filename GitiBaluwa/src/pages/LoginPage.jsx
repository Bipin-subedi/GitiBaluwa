import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EnvelopeSimple, Lock, ArrowRight, Warning } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import styles from './LoginPage.module.css'

const ROLE_ROUTES = {
  customer:   '/dashboard',
  vendor:     '/vendor/dashboard',
  admin:      '/admin/dashboard',
  superadmin: '/admin/dashboard',
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      navigate(ROLE_ROUTES[user?.role] ?? '/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Try the demo buttons below.')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (role) => {
    if (role === 'customer') { setEmail('customer@gitibaluwa.com'); setPassword('password123') }
    else if (role === 'vendor') { setEmail('vendor@gitibaluwa.com'); setPassword('password123') }
    else { setEmail('admin@gitibaluwa.com'); setPassword('password123') }
  }

  return (
    <div className={`page-enter ${styles.page}`}>

      {/* Left brand panel */}
      <div className={styles.leftPanel}>
        <Link to="/" className={styles.logoMark}>
          <span className={styles.logoCircle}>GB</span>
          <span className={styles.logoText}>GitiBaluwa</span>
        </Link>

        <div className={styles.leftContent}>
          <h2 className={styles.leftHeadline}>Pokhara's<br />Construction<br />Marketplace</h2>
          <p className={styles.leftSub}>Order sand, giti, cement & machinery directly from verified quarries. No middlemen. No surprises.</p>
        </div>

        <div className={styles.leftTrust}>
          <div className={styles.trustItem}>✓ 50+ verified vendors</div>
          <div className={styles.trustItem}>✓ Cash on delivery</div>
          <div className={styles.trustItem}>✓ Weighbridge certified</div>
        </div>
      </div>

      {/* Right form panel */}
      <div className={styles.rightPanel}>
        <div className={styles.formCard}>
          <h1 className={styles.title}>Sign in</h1>
          <p className={styles.subtitle}>Welcome back — manage your site orders.</p>

          {error && (
            <div className={styles.errorBox} role="alert">
              <Warning size={16} weight="bold" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label className={styles.label}>Email address</label>
              <div className={styles.inputWrap}>
                <EnvelopeSimple size={18} className={styles.inputIcon} />
                <input
                  type="email"
                  className={styles.input}
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={styles.label}>Password</label>
                <a href="#forgot" className={styles.forgotLink} onClick={e => e.preventDefault()}>Forgot?</a>
              </div>
              <div className={styles.inputWrap}>
                <Lock size={18} className={styles.inputIcon} />
                <input
                  type="password"
                  className={styles.input}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className={`btn btn-primary btn-lg ${styles.submitBtn}`} disabled={loading}>
              {loading ? 'Signing in...' : <> Sign In <ArrowRight size={16} /> </>}
            </button>
          </form>

          {/* Demo shortcuts */}
          <div className={styles.demoSection}>
            <p className={styles.demoLabel}>Quick demo — click to fill credentials:</p>
            <div className={styles.demoBtns}>
              <button onClick={() => fillDemo('customer')} className={styles.demoBtn}>
                <span className={styles.demoDot} style={{background:'#15803D'}} /> Customer
              </button>
              <button onClick={() => fillDemo('vendor')} className={styles.demoBtn}>
                <span className={styles.demoDot} style={{background:'#F59E0B'}} /> Vendor
              </button>
              <button onClick={() => fillDemo('admin')} className={styles.demoBtn}>
                <span className={styles.demoDot} style={{background:'#F2400A'}} /> Admin
              </button>
            </div>
          </div>

          <p className={styles.registerRow}>
            New to GitiBaluwa?{' '}
            <Link to="/register" className={styles.registerLink}>Create account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
