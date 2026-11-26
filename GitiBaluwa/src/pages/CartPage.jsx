import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingCart, 
  Trash, 
  ArrowLeft, 
  ShieldCheck, 
  Truck, 
  Package 
} from '@phosphor-icons/react';
import { useCart } from '../context/CartContext';
import styles from './CartPage.module.css';

export default function CartPage() {
  const navigate = useNavigate();
  const { items = [], updateQty, removeItem, total = 0 } = useCart();

  if (items.length === 0) {
    return (
      <div className={`page-enter ${styles.page}`}>
        <div className="container">
          <div className={styles.emptyCard}>
            <div className={styles.emptyIconWrap}>
              <ShoppingCart size={40} color="var(--color-mist)" />
            </div>
            <h2>Your Material Requisition Cart is Empty</h2>
            <p>Select sand, aggregate, cement, or steel rebar from verified suppliers.</p>
            <Link to="/materials" className="btn btn-primary">
              Browse Materials Catalog →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`page-enter ${styles.page}`}>
      <div className="container">
        <div className={styles.topNav}>
          <Link to="/materials" className={styles.backLink}>
            <ArrowLeft size={16} /> Continue Browsing
          </Link>
          <span className={styles.itemsCount}>{items.length} {items.length === 1 ? 'item' : 'items'} in order</span>
        </div>

        <h1 className={styles.title}>Job-Site Material Cart</h1>

        <div className={styles.layout}>
          {/* Items Table */}
          <div className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>MATERIAL DESCRIPTION</th>
                  <th>SUPPLIER</th>
                  <th>UNIT PRICE</th>
                  <th>QTY</th>
                  <th style={{ textAlign: 'right' }}>LINE TOTAL</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const lineTotal = (item.price_per_unit || 0) * (item.qty || 1);
                  return (
                    <tr key={item.id}>
                      <td>
                        <span className={styles.itemName}>{item.name}</span>
                        <span className={styles.itemUnit}>Unit: {item.unit || 'Standard'}</span>
                      </td>
                      <td className={styles.vendorCell}>{item.vendor || 'Verified Quarry Depot'}</td>
                      <td className={styles.priceCell}>रू {(item.price_per_unit || 0).toLocaleString()}</td>
                      <td>
                        <div className={styles.counter}>
                          <button 
                            onClick={() => updateQty(item.id, Math.max(1, item.qty - 1))}
                            className={styles.counterBtn}
                          >
                            −
                          </button>
                          <span className={styles.qtyVal}>{item.qty}</span>
                          <button 
                            onClick={() => updateQty(item.id, item.qty + 1)}
                            className={styles.counterBtn}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className={styles.totalCell}>
                        रू {lineTotal.toLocaleString()}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className={styles.removeBtn}
                          title="Remove item"
                        >
                          <Trash size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Order Summary Sidebar */}
          <div className={styles.summaryCard}>
            <h3>Order Summary</h3>

            <div className={styles.summaryRows}>
              <div className={styles.summaryRow}>
                <span>Materials Subtotal:</span>
                <strong>रू {total.toLocaleString()}</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>Estimated Tipper Haulage:</span>
                <span className={styles.greenText}>Calculated at checkout</span>
              </div>
              <div className={styles.summaryRowTotal}>
                <span>Total Amount:</span>
                <span className={styles.grandPrice}>रू {total.toLocaleString()}</span>
              </div>
            </div>

            <button 
              onClick={() => navigate('/checkout')}
              className={`btn btn-primary btn-lg ${styles.checkoutBtn}`}
            >
              Proceed to Job-Site Dispatch →
            </button>

            <div className={styles.guarantee}>
              <ShieldCheck size={20} color="var(--color-site-green)" weight="fill" />
              <span>Weighbridge Slip verification upon delivery. Pay after site inspection.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
