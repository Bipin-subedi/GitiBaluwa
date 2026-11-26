import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Package, Clock, CheckCircle } from '@phosphor-icons/react';
import styles from './OrderHistoryPage.module.css';

const FILTERS = ['All Orders', 'Active & En Route', 'Delivered', 'Cancelled'];

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All Orders');

  useEffect(() => {
    axios.get('/api/orders/materials')
      .then(res => {
        if (res.data.success) {
          setOrders(res.data.orders);
        }
      })
      .catch(err => {
        console.error('Error fetching order history:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter((o) => {
    if (activeFilter === 'Active & En Route') return o.status === 'dispatched' || o.status === 'confirmed' || o.status === 'pending';
    if (activeFilter === 'Delivered') return o.status === 'delivered';
    if (activeFilter === 'Cancelled') return o.status === 'cancelled';
    return true;
  });

  return (
    <div className={`page-enter ${styles.page}`}>
      <div className="container">
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Your Job-Site Orders & Requisitions</h1>
            <p className={styles.subtitle}>Track material hauls, weighbridge slips, and equipment booking history.</p>
          </div>
          <Link to="/materials" className="btn btn-primary btn-sm">
            + New Material Order
          </Link>
        </header>

        {/* Filter Tabs */}
        <div className={styles.filterBar}>
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`${styles.tabBtn} ${activeFilter === f ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Orders Table */}
        <div className={styles.tableCard}>
          {orders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-mist)' }}>
              {loading ? 'Fetching orders from database...' : 'No orders found.'}
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>DATE</th>
                  <th>QUARRY / SUPPLIER</th>
                  <th>DESTINATION SITE</th>
                  <th>TOTAL</th>
                  <th>STATUS</th>
                  <th style={{ textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o.id}>
                    <td className={styles.idCell}>
                      <Link to={`/orders/${o.id}`}>#{o.order_number || o.id}</Link>
                    </td>
                    <td className={styles.dateCell}>
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td><strong>{o.vendor_name || 'Quarry Yard'}</strong></td>
                    <td>{o.delivery_address}</td>
                    <td className={styles.totalCell}>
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
                        View Details <ArrowRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
