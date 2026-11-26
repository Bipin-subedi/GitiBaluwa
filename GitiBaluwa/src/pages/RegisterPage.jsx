import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  EnvelopeSimple,
  Lock,
  ArrowRight,
  Warning,
  HardHat,
  Storefront,
  CheckCircle
} from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import styles from './RegisterPage.module.css'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate      = useNavigate()

  const [role,         setRole]         = useState('customer')
  const [name,         setName]         = useState('')
  const [email,        setEmail]        = useState('')
  const [phone,        setPhone]        = useState('')
  const [password,     setPassword]     = useState('')
  const [confirmPass,  setConfirmPass]  = useState('')
  const [businessName, setBusinessName] = useState('')
  const [error,        setError]        = useState('')
  const [loading,      setLoading]      = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPass) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      const payload = { name, email, phone, password, role }
      if (role === 'vendor') payload.business_name = businessName

      const user = await register(payload)
      navigate(user?.role === 'vendor' ? '/vendor/dashboard' : '/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`page-enter ${styles.page}`}>
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.header}>
            <Link to="/" className={styles.logoRow}>
              <div className={styles.logoMark}>GB</div>
              <span className={styles.brandName}>Giti<span>Baluwa</span></span>
            </Link>
            <h1 className={styles.title}>Create Your Account</h1>
            <p className={styles.subtitle}>Join Nepal's transparent construction materials marketplace.</p>
          </div>

          {/* Step 1: Role Selection */}
          <div className={styles.roleSelection}>
            <label className="input-label">I AM REGISTERING AS:</label>
            <div className={styles.roleGrid}>
              <div 
                className={`${styles.roleCard} ${role === 'customer' ? styles.roleActive : ''}`}
                onClick={() => setRole('customer')}
              >
                <div className={styles.roleIconWrap}>
                  <HardHat size={24} color={role === 'customer' ? 'var(--color-copper)' : 'var(--color-mist)'} />
                </div>
                <div>
                  <strong>Builder / Contractor</strong>
                  <span>Order materials & machinery</span>
                </div>
              </div>

              <div 
                className={`${styles.roleCard} ${role === 'vendor' ? styles.roleActive : ''}`}
                onClick={() => setRole('vendor')}
              >
                <div className={styles.roleIconWrap}>
                  <Storefront size={24} color={role === 'vendor' ? 'var(--color-copper)' : 'var(--color-mist)'} />
                </div>
                <div>
                  <strong>Quarry / Fleet Owner</strong>
                  <span>List materials & trucks</span>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className={styles.errorBox} role="alert">
              <Warning size={16} weight="bold" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className="input-group">
              <label className="input-label">FULL NAME</label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Ramesh Thapa"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {role === 'vendor' && (
              <div className="input-group">
                <label className="input-label">REGISTERED BUSINESS / QUARRY NAME</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Pokhara Stone & Aggregate Corp"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className={styles.grid2}>
              <div className="input-group">
                <label className="input-label">EMAIL ADDRESS</label>
                <input
                  type="email"
                  className="input"
                  placeholder="name@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">MOBILE PHONE NUMBER</label>
                <input
                  type="tel"
                  className="input"
                  placeholder="98XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.grid2}>
              <div className="input-group">
                <label className="input-label">PASSWORD</label>
                <input
                  type="password"
                  className="input"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">CONFIRM PASSWORD</label>
                <input
                  type="password"
                  className="input"
                  placeholder="Repeat password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-lg ${styles.submitBtn}`}
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Complete Free Registration →'}
            </button>
          </form>

          <div className={styles.footer}>
            <span>Already have an account?</span>
            <Link to="/login" className={styles.loginLink}>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
