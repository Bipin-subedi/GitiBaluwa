import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  MapPin, 
  Truck, 
  CheckCircle, 
  ShieldCheck, 
  ArrowLeft,
  Receipt,
  PhoneCall
} from '@phosphor-icons/react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import styles from './CheckoutPage.module.css';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    siteName: '',
    deliveryAddress: '',
    contactPerson: user?.name || '',
    phone: user?.phone || '',
    siteAccessNotes: '',
    deliveryDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    paymentMethod: 'cash_on_delivery'
  });

  useEffect(() => {
    if (user) {
      setForm(prev => ({
        ...prev,
        contactPerson: prev.contactPerson || user.name || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Delivery estimation
  const deliveryFee = items.length > 0 ? 3500 : 0;
  const orderSubtotal = total;
  const grandTotal = orderSubtotal + deliveryFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMsg('Your cart is empty. Please add materials before placing an order.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const payload = {
      items: items.map(item => ({
        material_id: typeof item.id === 'number' ? item.id : null,
        name: item.name,
        price_per_unit: item.price_per_unit || item.price,
        quantity: item.qty || item.quantity || 1
      })),
      delivery_address: form.deliveryAddress,
      contact_person: form.contactPerson,
      contact_phone: form.phone,
      site_notes: [form.siteName, form.siteAccessNotes].filter(Boolean).join(' - '),
      payment_method: form.paymentMethod,
      estimated_delivery_date: form.deliveryDate
    };

    try {
      const res = await axios.post('/api/orders/materials', payload);
      if (res.data.success && res.data.order) {
        clearCart();
        navigate(`/orders/${res.data.order.id}`);
      } else {
        setErrorMsg(res.data.message || 'Could not place order. Please try again.');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      setErrorMsg(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`page-enter ${styles.page}`}>
      <div className="container">
        <div className={styles.topNav}>
          <Link to="/cart" className={styles.backLink}>
            <ArrowLeft size={16} /> Back to Cart
          </Link>
          <span className={styles.stepTag}>Step 2 of 2: Dispatch Requisition</span>
        </div>

        <h1 className={styles.title}>Job-Site Delivery Details</h1>

        {errorMsg && (
          <div style={{ padding: '12px 16px', background: '#FEE2E2', color: '#991B1B', borderRadius: 'var(--radius)', marginBottom: '16px' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.layout}>
          {/* Main Delivery Form */}
          <div className={styles.formCol}>
            {/* Site Address */}
            <div className={styles.formCard}>
              <div className={styles.cardHeader}>
                <div className={styles.stepIcon}>1</div>
                <div>
                  <h3>Job-Site Location & Gate Access</h3>
                  <p>Specify the unloading location and tipper truck access points</p>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className="input-label">Project / Site Name</label>
                <input 
                  type="text" 
                  className="input" 
                  value={form.siteName}
                  onChange={(e) => setForm({ ...form, siteName: e.target.value })}
                  placeholder="e.g. Residential Villa Project, Apartment Phase 1"
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className="input-label">Delivery Street Address</label>
                <input 
                  type="text" 
                  className="input" 
                  value={form.deliveryAddress}
                  onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                  placeholder="Street name, landmark, ward number, city"
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className="input-label">Site Access & Unloading Instructions</label>
                <textarea 
                  className="textarea" 
                  rows="3"
                  value={form.siteAccessNotes}
                  onChange={(e) => setForm({ ...form, siteAccessNotes: e.target.value })}
                  placeholder="e.g. 10-wheel tipper can reverse into boundary; low hanging wire at corner; unload on right side of gate"
                />
              </div>
            </div>

            {/* Site Supervisor Contact */}
            <div className={styles.formCard}>
              <div className={styles.cardHeader}>
                <div className={styles.stepIcon}>2</div>
                <div>
                  <h3>On-Site Receiver / Supervisor</h3>
                  <p>Person authorized to receive weighbridge slip and inspect materials</p>
                </div>
              </div>

              <div className={styles.grid2}>
                <div className={styles.fieldGroup}>
                  <label className="input-label">Supervisor Full Name</label>
                  <input 
                    type="text" 
                    className="input" 
                    value={form.contactPerson}
                    onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className="input-label">Direct Mobile Number</label>
                  <input 
                    type="tel" 
                    className="input" 
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="98XXXXXXXX"
                    required
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className="input-label">Requested Delivery Date</label>
                <input 
                  type="date" 
                  className="input" 
                  value={form.deliveryDate}
                  onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Payment Mode */}
            <div className={styles.formCard}>
              <div className={styles.cardHeader}>
                <div className={styles.stepIcon}>3</div>
                <div>
                  <h3>Payment Terms</h3>
                  <p>Standard quarry dispatch settlement method</p>
                </div>
              </div>

              <div className={styles.paymentOptions}>
                <label className={styles.paymentRadio}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="cash_on_delivery"
                    checked={form.paymentMethod === 'cash_on_delivery'}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  />
                  <div>
                    <strong>Cash on Unloading (COD)</strong>
                    <span>Pay after inspecting delivery slip and material volume</span>
                  </div>
                </label>

                <label className={styles.paymentRadio}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="fonepay"
                    checked={form.paymentMethod === 'fonepay'}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  />
                  <div>
                    <strong>FonePay / Dynamic QR at Site</strong>
                    <span>Instant bank transfer QR provided by truck driver upon arrival</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Sidebar Summary */}
          <div className={styles.sideCol}>
            <div className={styles.summaryCard}>
              <h3 className={styles.summaryTitle}>Requisition Summary</h3>

              <div className={styles.summaryRow}>
                <span>Materials Subtotal</span>
                <span>रू {orderSubtotal.toLocaleString()}</span>
              </div>

              <div className={styles.summaryRow}>
                <span>Dedicated Tipper Freight</span>
                <span>रू {deliveryFee.toLocaleString()}</span>
              </div>

              <div className={styles.divider}></div>

              <div className={styles.grandTotalRow}>
                <div>
                  <span className={styles.grandLabel}>Estimated Due</span>
                  <span className={styles.grandSub}>Includes weighbridge ticket</span>
                </div>
                <span className={styles.grandPrice}>रू {grandTotal.toLocaleString()}</span>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-block"
                disabled={isSubmitting}
                style={{ marginTop: '20px' }}
              >
                {isSubmitting ? 'Dispatching Order...' : 'Confirm & Dispatch Materials'}
              </button>

              <div className={styles.guaranteeList}>
                <div className={styles.guaranteeItem}>
                  <ShieldCheck size={18} color="var(--color-site-green)" />
                  <span>Tare & Gross weighbridge certified slip</span>
                </div>
                <div className={styles.guaranteeItem}>
                  <CheckCircle size={18} color="var(--color-site-green)" />
                  <span>On-site inspection before payment</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
