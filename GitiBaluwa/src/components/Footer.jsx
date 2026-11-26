import { Link } from 'react-router-dom'
import { PhoneCall, EnvelopeSimple, MapPin } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext'
import styles from './Footer.module.css'

export default function Footer() {
  const { user } = useAuth()
  const isPortalUser = user?.role === 'admin' || user?.role === 'superadmin' || user?.role === 'vendor'

  if (isPortalUser) {
    return (
      <footer className={styles.footer}>
        <div className={styles.bottomBar}>
          <div className={`container ${styles.bottomContent}`}>
            <span>&copy; {new Date().getFullYear()} GitiBaluwa Operations Portal · {user?.role?.toUpperCase()}</span>
            <span className={styles.bottomTag}>Pokhara · Quarry &amp; Fleet Management System</span>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.main}`}>
        <div className={styles.brandCol}>
          <div className={styles.brandLogo}>
            <div className={styles.logoMark}>GB</div>
            <span className={styles.brandName}>
              Giti<span>Baluwa</span>
            </span>
          </div>
          <p className={styles.brandDesc}>
            Pokhara&rsquo;s direct construction materials and heavy machinery marketplace — connecting builders with verified quarries and fleet owners.
          </p>
          <div className={styles.contactList}>
            <div className={styles.contactItem}>
              <MapPin size={15} className={styles.contactIcon} />
              <span>Prithvi Highway Corridor, Pokhara, Kaski</span>
            </div>
            <div className={styles.contactItem}>
              <PhoneCall size={15} className={styles.contactIcon} />
              <span>+977 61 540112 · 9801234567</span>
            </div>
            <div className={styles.contactItem}>
              <EnvelopeSimple size={15} className={styles.contactIcon} />
              <span>support@gitibaluwa.com</span>
            </div>
          </div>
        </div>

        <div className={styles.linksGrid}>
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Materials</h4>
            <Link to="/materials?cat=Sand">River Sand (Baluwa)</Link>
            <Link to="/materials?cat=Aggregate">Crushed Stone (Giti)</Link>
            <Link to="/materials?cat=Cement">Cement (OPC / PPC)</Link>
            <Link to="/materials?cat=Steel">TMT Steel Rebar</Link>
          </div>

          <div className={styles.col}>
            <h4 className={styles.colTitle}>Machinery</h4>
            <Link to="/vehicles">Tipper Trucks</Link>
            <Link to="/vehicles">Excavators &amp; JCB</Link>
            <Link to="/vehicles">Hydraulic Cranes</Link>
            <Link to="/vehicles">Road Compactors</Link>
          </div>

          <div className={styles.col}>
            <h4 className={styles.colTitle}>Platform</h4>
            <Link to="/vendors">Verified Suppliers</Link>
            <Link to="/orders">Order Tracking</Link>
            <Link to="/register">Register as Supplier</Link>
            <Link to="/login">Sign In</Link>
          </div>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={`container ${styles.bottomContent}`}>
          <span>&copy; {new Date().getFullYear()} GitiBaluwa Technologies Pvt. Ltd. All rights reserved.</span>
          <span className={styles.bottomTag}>Pokhara · Weighbridge Verified · Cash on Delivery</span>
        </div>
      </div>
    </footer>
  )
}
