import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  Truck,
  MapPin,
  PhoneCall,
  CheckCircle,
  Circle,
  Receipt,
  ShieldCheck,
  X
} from '@phosphor-icons/react';
import styles from './OrderDetailPage.module.css';

const STATUS_INDEX = {
  pending: 0,
  confirmed: 1,
  dispatched: 2,
  delivered: 3,
  cancelled: -1
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    axios.get(`/api/orders/materials/${id}`)
      .then(res => {
        if (res.data.success) {
          setOrder(res.data.order);
        } else {
          setError(res.data.message || 'Order not found.');
        }
      })
      .catch(err => {
        setError(err.response?.data?.message || 'Could not load order details.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Cancel this material order?')) return;
    setCancelling(true);
    try {
      const res = await axios.patch(`/api/orders/materials/${id}/cancel`);
      if (res.data.success) {
        setOrder(prev => prev ? { ...prev, status: 'cancelled' } : prev);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className={`page-enter ${styles.page}`}>
        <div className="container" style={{ padding: '64px 0', textAlign: 'center', color: 'var(--color-mist)' }}>
          Loading order #{id}...
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className={`page-enter ${styles.page}`}>
        <div className="container" style={{ padding: '64px 0', textAlign: 'center' }}>
          <p style={{ color: '#B91C1C', marginBottom: '16px' }}>{error || 'Order not found.'}</p>
          <Link to="/orders" className="btn btn-primary btn-sm">← Back to All Orders</Link>
        </div>
      </div>
    );
  }

  const currentIdx = STATUS_INDEX[order.status] ?? 0;
  const isCancelled = order.status === 'cancelled';

  const steps = [
    {
      title: 'Order Received & Scheduled',
      desc: `Logged with ${order.vendor_name || 'Quarry Dispatch'}.`,
      done: !isCancelled && currentIdx > 0,
      current: !isCancelled && currentIdx === 0
    },
    {
      title: 'Confirmed & Weighbridge Loading',
      desc: 'Quarry confirmed stock and scheduled tipper loading.',
      done: !isCancelled && currentIdx > 1,
      current: !isCancelled && currentIdx === 1
    },
    {
      title: 'Dispatched & En Route to Site',
      desc: `En route to ${order.delivery_address}.`,
      done: !isCancelled && currentIdx > 2,
      current: !isCancelled && currentIdx === 2
    },
    {
      title: 'Delivered & Unloaded',
      desc: 'Material inspected and delivered at job site.',
      done: !isCancelled && currentIdx >= 3,
      current: false
    }
  ];

  const itemsSubtotal = (order.items || []).reduce((sum, item) => sum + Number(item.subtotal || 0), 0);
  const freightFee = Math.max(0, Number(order.total_amount || 0) - itemsSubtotal);

  return (
    <div className={`page-enter ${styles.page}`}>
      <div className="container">
        {/* Top Back Nav */}
        <div className={styles.topNav}>
          <Link to="/orders" className={styles.backLink}>
            <ArrowLeft size={16} /> All Orders
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {order.status === 'pending' && (
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="btn btn-ghost btn-sm"
              >
                <X size={14} /> {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
            <span className={styles.statusPill} style={{ textTransform: 'capitalize' }}>
              <span className={styles.pulseDot}></span> {order.status}
            </span>
          </div>
        </div>

        {/* Order Header */}
        <div className={styles.orderHeader}>
          <div>
            <span className={styles.orderLabel}>MATERIAL DISPATCH ORDER</span>
            <h1 className={styles.title}>Order #{order.id}</h1>
            <span className={styles.orderDate}>
              Placed on {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className={styles.headerRight}>
            <span className={styles.totalLabel}>
              Total Due ({order.payment_method === 'fonepay' ? 'FonePay QR' : 'Cash on Delivery'})
            </span>
            <span className={styles.totalAmount}>रू {Number(order.total_amount).toLocaleString()}</span>
          </div>
        </div>

        <div className={styles.layout}>
          {/* Left Timeline */}
          <div className={styles.timelineCol}>
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Delivery Status Timeline</h3>

              {isCancelled ? (
                <p style={{ color: '#B91C1C', fontWeight: 500 }}>This order has been cancelled.</p>
              ) : (
                <div className={styles.timeline}>
                  {steps.map((st, i) => (
                    <div key={i} className={`${styles.timelineItem} ${st.current ? styles.itemCurrent : ''}`}>
                      <div className={styles.iconCol}>
                        {st.done ? (
                          <CheckCircle size={24} color="var(--color-site-green)" weight="fill" />
                        ) : st.current ? (
                          <div className={styles.currentDot}>
                            <Truck size={16} weight="bold" color="#FFFFFF" />
                          </div>
                        ) : (
                          <Circle size={22} color="#CBD5E1" />
                        )}
                        {i < steps.length - 1 && <div className={styles.stepLine} />}
                      </div>

                      <div className={styles.stepBody}>
                        <div className={styles.stepHeader}>
                          <h4>{st.title}</h4>
                        </div>
                        <p className={styles.stepDesc}>{st.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Assigned Supplier & Contact Info */}
            <div className={styles.carrierCard}>
              <div className={styles.carrierHeader}>
                <Truck size={22} color="var(--color-copper)" />
                <h4>Supplier & Site Receiver</h4>
              </div>

              <div className={styles.carrierGrid}>
                <div>
                  <span className={styles.carrierLabel}>Quarry / Supplier</span>
                  <strong>{order.vendor_name || 'Verified Quarry'}</strong>
                </div>
                <div>
                  <span className={styles.carrierLabel}>Site Receiver</span>
                  <strong>{order.contact_person || order.customer_name}</strong>
                </div>
                <div>
                  <span className={styles.carrierLabel}>Receiver / Dispatch Phone</span>
                  <a href={`tel:${order.contact_phone || order.vendor_phone || ''}`} className={styles.callDriver}>
                    <PhoneCall size={15} /> {order.contact_phone || order.vendor_phone || 'N/A'}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Material Docket Summary */}
          <div className={styles.summaryCol}>
            <div className={styles.card}>
              <div className={styles.docketHead}>
                <Receipt size={20} color="var(--color-copper)" />
                <h3>Material Requisition Docket</h3>
              </div>

              <table className={styles.docketTable}>
                <thead>
                  <tr>
                    <th>Item Description</th>
                    <th>Qty</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items || []).map(item => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.material_name}</strong>
                        <span className={styles.metaSub}>रू {Number(item.price_per_unit).toLocaleString()} / unit</span>
                      </td>
                      <td>{item.quantity}</td>
                      <td style={{ textAlign: 'right' }}>रू {Number(item.subtotal).toLocaleString()}</td>
                    </tr>
                  ))}
                  {freightFee > 0 && (
                    <tr>
                      <td>
                        <strong>Heavy Freight & Gate Unloading</strong>
                        <span className={styles.metaSub}>{order.vendor_address || 'Quarry'} to Site</span>
                      </td>
                      <td>1 Trip</td>
                      <td style={{ textAlign: 'right' }}>रू {freightFee.toLocaleString()}</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>Total Settlement Amount:</td>
                    <td style={{ textAlign: 'right' }} className={styles.grandFoot}>
                      रू {Number(order.total_amount).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>

              <div className={styles.weighbridgeNote}>
                <ShieldCheck size={20} color="var(--color-site-green)" weight="fill" />
                <div>
                  <strong>Weighbridge Verified Dispatch</strong>
                  <p>{order.site_notes || 'Standard quarry weighbridge slip provided on delivery.'}</p>
                </div>
              </div>

              <div className={styles.siteLocation}>
                <MapPin size={18} color="var(--color-copper)" />
                <div>
                  <span className={styles.siteLabel}>Job Site Unloading Gate</span>
                  <p>{order.delivery_address}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
