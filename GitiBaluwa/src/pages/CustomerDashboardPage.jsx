import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Package, 
  Truck, 
  Receipt, 
  ArrowRight, 
  Clock, 
  CheckCircle,
  Plus
} from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import styles from './CustomerDashboardPage.module.css';

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const displayName = user?.name ? user.name.split(' ')[0] : 'Builder';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/orders/materials')
      .then(res => {
        if (res.data.success) {
          setOrders(res.data.orders);
        }
      })
      .catch(err => {
        console.error('Error fetching customer orders:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeOrdersCount = orders.filter(o => o.status === 'pending' || o.status === 'confirmed' || o.status === 'dispatched').length;
  const totalVolume = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  return (
    <div className={`page-enter ${styles.page}`}>
      {/* Teal banner */}
      <div className={styles.pageBanner}>
        <div className="container">
          <div className={styles.bannerInner}>
            <div>
              <p style={{fontSize:'11px',fontWeight:700,letterSpacing:'0.08em',textTransform:'uppercase',color:'var(--sage)',marginBottom:'6px'}}>Contractor Portal</p>
              <h1 style={{fontFamily:'var(--font-display)',fontSize:'32px',fontWeight:800,color:'#fff',letterSpacing:'-0.02em',marginBottom:'4px'}}>Welcome back, {displayName}</h1>
              <p style={{fontSize:'14px',color:'rgba(255,255,255,0.7)'}}>Manage your active job sites, deliveries, and machinery bookings.</p>
            </div>
            <div style={{display:'flex',gap:'10px',flexWrap:'wrap'}}>
              <Link to="/materials" className="btn btn-primary btn-sm">
                <Plus size={16} /> Order Materials
              </Link>
              <Link to="/vehicles" className="btn btn-ghost btn-sm" style={{borderColor:'rgba(255,255,255,0.3)',color:'#fff'}}>
                Hire Equipment
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className={`${styles.pageContent}`}>
      <div className="container">

        {/* Overview Stats */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIconWrap}>
              <Package size={22} color="var(--color-copper)" />
            </div>
            <div>
              <span className={styles.statLabel}>Active Site Orders</span>
              <div className={styles.statNumber}>{activeOrdersCount} En Route / In Progress</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIconWrap}>
              <Truck size={22} color="var(--color-copper)" />
            </div>
            <div>
              <span className={styles.statLabel}>Total Orders Placed</span>
              <div className={styles.statNumber}>{orders.length} Hauls</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIconWrap}>
              <Receipt size={22} color="var(--color-site-green)" />
            </div>
            <div>
              <span className={styles.statLabel}>Total Material Volume</span>
              <div className={styles.statNumber}>रू {totalVolume.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Recent Orders Section */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h3>Recent Site Deliveries</h3>
            <Link to="/orders" className={styles.viewAll}>
              View All Orders <ArrowRight size={14} />
            </Link>
          </div>

          <div className={styles.tableCard}>
            {orders.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'var(--color-mist)' }}>
                {loading ? 'Loading your orders...' : 'No orders found. Click "Order Materials" to dispatch your first load!'}
              </div>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>DATE & TIME</th>
                    <th>DELIVERY SITE</th>
                    <th>TOTAL</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map(o => (
                    <tr key={o.id}>
                      <td className={styles.idCell}>
                        <Link to={`/orders/${o.id}`}>#{o.order_number || o.id}</Link>
                      </td>
                      <td className={styles.dateCell}>
                        {new Date(o.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <strong>{o.vendor_name || 'Quarry Dispatch'}</strong>
                        <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{o.delivery_address}</div>
                      </td>
                      <td className={styles.amountCell}>
                        रू {Number(o.total_amount).toLocaleString()}
                      </td>
                      <td>
                        <span className={`badge ${
                          o.status === 'delivered' ? 'badge-confirmed' :
                          o.status === 'dispatched' ? 'badge-available' :
                          o.status === 'cancelled' ? 'badge-rejected' : 'badge-pending'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link to={`/orders/${o.id}`} className="btn btn-ghost btn-sm">
                          Details <ArrowRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
      </div>
    </div>
  );
}
