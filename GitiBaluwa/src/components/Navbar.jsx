import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Sun, Moon } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import styles from './Navbar.module.css'
import logo from '../assets/logo.svg'
export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    const theme = darkMode ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [darkMode])

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    navigate('/')
  }

  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin'
  const isVendor = user?.role === 'vendor'
  const isPortalUser = isAdmin || isVendor

  const dashPath =
    isAdmin ? '/admin/dashboard'
    : isVendor ? '/vendor/dashboard'
    : '/dashboard'

  const currentTab = new URLSearchParams(location.search).get('tab')

  const navLinks = isAdmin
    ? [
        { to: '/admin/dashboard?tab=overview', tab: 'overview', label: 'Overview', defaultActive: true },
        { to: '/admin/dashboard?tab=vendors',  tab: 'vendors',  label: 'Vendors' },
        { to: '/admin/dashboard?tab=users',    tab: 'users',    label: 'Users' },
        { to: '/admin/dashboard?tab=orders',   tab: 'orders',   label: 'Orders' },
        { to: '/admin/dashboard?tab=bookings', tab: 'bookings', label: 'Bookings' },
        { to: '/admin/dashboard?tab=catalog',  tab: 'catalog',  label: 'Catalog' },
      ]
    : isVendor
    ? [
        { to: '/vendor/dashboard?tab=overview',  tab: 'overview',  label: 'Overview', defaultActive: true },
        { to: '/vendor/dashboard?tab=orders',    tab: 'orders',    label: 'Orders' },
        { to: '/vendor/dashboard?tab=materials', tab: 'materials', label: 'Materials' },
        { to: '/vendor/dashboard?tab=fleet',     tab: 'fleet',     label: 'Fleet & Bookings' },
      ]
    : [
        { to: '/materials', label: 'Materials' },
        { to: '/vehicles',  label: 'Machinery' },
        { to: '/vendors',   label: 'Suppliers' },
      ]

  const isPortalLinkActive = (link) => {
    if (!isPortalUser) return false
    const onDash = location.pathname === dashPath
    if (!onDash) return false
    if (!currentTab) return Boolean(link.defaultActive)
    return currentTab === link.tab
  }

  return (
    <header className={`${styles.navbar} ${isPortalUser ? styles.portalNavbar : ''}`}>
      <div className={`container ${styles.inner}`}>
        <Link to={isPortalUser ? dashPath : '/'} className={styles.brand} onClick={() => setMobileOpen(false)}>
          <img src={logo} alt="GitiBaluwa" sizes='10' />
          {isAdmin && <span className={`${styles.roleBadge} ${styles.roleBadgeAdmin}`}>ADMIN</span>}
          {isVendor && <span className={`${styles.roleBadge} ${styles.roleBadgeVendor}`}>VENDOR</span>}
        </Link>

        <nav className={styles.links} aria-label="Main">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => {
                const active = isPortalUser ? isPortalLinkActive(l) : isActive
                return `${styles.link} ${active ? styles.linkActive : ''}`
              }}
            >
              {l.label}
            </NavLink>
          ))}
          {user && !isPortalUser && (
            <NavLink
              to={dashPath}
              className={({ isActive }) => `${styles.link} ${isActive ? styles.linkActive : ''}`}
            >
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.themeBtn}
            onClick={() => setDarkMode((d) => !d)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun size={18} weight="bold" /> : <Moon size={18} weight="bold" />}
          </button>

          {!isPortalUser && (
            <Link to="/cart" className={styles.cart}>
              Cart
              {count > 0 && <span className={styles.cartCount}>{count}</span>}
            </Link>
          )}

          {user ? (
            <div className={styles.userMenu}>
              <Link to={dashPath} className={styles.user}>
                <span className={styles.avatar}>{user.name ? user.name[0].toUpperCase() : 'U'}</span>
                <span className={styles.userName}>{user.name?.split(' ')[0]}</span>
              </Link>
              <button onClick={handleLogout} className={styles.textBtn}>Sign out</button>
            </div>
          ) : (
            <div className={styles.authButtons}>
              <Link to="/login" className={styles.signIn}>Sign in</Link>
              <Link to="/register" className={styles.register}>Register free</Link>
            </div>
          )}

          <button
            className={styles.menuBtn}
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className={styles.drawer}>
          <div className="container">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} className={styles.drawerLink} onClick={() => setMobileOpen(false)}>
                {l.label}
              </Link>
            ))}
            {user ? (
              <>
                {!isPortalUser && (
                  <Link to={dashPath} className={styles.drawerLink} onClick={() => setMobileOpen(false)}>
                    Dashboard ({user.role})
                  </Link>
                )}
                <button className={styles.drawerLink} onClick={handleLogout}>Sign out</button>
              </>
            ) : (
              <Link to="/login" className={styles.drawerLink} onClick={() => setMobileOpen(false)}>
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}