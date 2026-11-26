import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  ShieldCheck, 
  Truck, 
  ShoppingCart, 
  PhoneCall, 
  CheckCircle,
  Package
} from '@phosphor-icons/react';
import { useCart } from '../context/CartContext';
import { MATERIAL_IMAGES, riverSandImg, crushedStoneImg } from '../assets/images';
import styles from './MaterialDetailPage.module.css';

const PRODUCT_DATA = {
  1: {
    name: 'Washed Fine River Sand (Baluwa)',
    category: 'SAND & AGGREGATE',
    image_url: riverSandImg,
    price: 3200,
    unit: 'tipper trip (approx 120 cu ft)',
    stock: 85,
    vendor: 'Pokhara Stone & Aggregate Corp',
    vendorRating: 4.9,
    reviewsCount: 142,
    location: 'Hemja Quarry Yard, Pokhara',
    distance: '6.2 km from Prithvi Chowk',
    phone: '+977 61 540112',
    description: 'Clean washed river sand excavated from certified quarry zones. Thoroughly screened through mechanical rotary sieves to remove clay lumps, roots, and oversized gravel. Meets high strength standards for structural concrete casting, plastering, and masonry mortar.',
    specs: [
      { label: 'Origin Zone', val: 'Seti / Madi River Corridor, Kaski' },
      { label: 'Silt Content', val: 'Under 3% (Lab Certified Compliant)' },
      { label: 'Particle Grading', val: 'Zone II (Medium-Coarse Sand)' },
      { label: 'Certified Weighment', val: 'Weighbridge Docket Provided' },
      { label: 'Dispatch Lead Time', val: 'Same-day (approx 2 to 4 hours)' },
    ]
  },
  2: {
    name: '20mm Crushed Blue Stone (Giti)',
    category: 'CONCRETE AGGREGATE',
    image_url: crushedStoneImg,
    price: 3600,
    unit: 'tipper trip (approx 120 cu ft)',
    stock: 64,
    vendor: 'Annapurna Stone Crushers',
    vendorRating: 4.8,
    reviewsCount: 98,
    location: 'Gagangaunda Industrial Area, Pokhara',
    distance: '9.4 km from Prithvi Chowk',
    phone: '+977 61 560892',
    description: 'Angular machine-crushed hard blue basalt rock. Sieved to uniform 20mm down grading with minimal flakiness index. Perfect for beam, column, and slab RCC casting.',
    specs: [
      { label: 'Aggregate Size', val: '20mm Down Nominal' },
      { label: 'Crushing Strength', val: '32 MPa Concrete Compatible' },
      { label: 'Flakiness Index', val: 'Less than 15%' },
      { label: 'Certified Weighment', val: 'Weighbridge Slip Attached' },
      { label: 'Dispatch Lead Time', val: '2 to 3 hours' },
    ]
  }
};

export default function MaterialDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [apiProduct, setApiProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    fetch(`/api/materials/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.success && data.material) {
          const m = data.material;
          setApiProduct({
            id: m.id,
            name: m.name,
            category: m.category_name || m.category || 'MATERIAL',
            price: Number(m.price_per_unit || 0),
            unit: m.unit || 'unit',
            stock: m.stock_quantity || 0,
            vendor: m.vendor_name || 'Verified Quarry',
            vendorRating: m.vendor_rating || 4.8,
            reviewsCount: m.rating_count || 0,
            location: m.vendor_address || m.location || 'Pokhara Valley',
            distance: 'Pokhara Valley',
            phone: m.vendor_phone || '+977 61 540112',
            image_url: m.image_url || MATERIAL_IMAGES[m.category_name || m.category] || MATERIAL_IMAGES.default,
            description: m.description || 'Verified construction material supplied directly from quarry yard.',
            specs: [
              { label: 'Category', val: m.category_name || m.category || 'Construction Material' },
              { label: 'Unit', val: m.unit || 'unit' },
              { label: 'Available Stock', val: `${m.stock_quantity ?? 0}` },
              { label: 'Certified Weighment', val: m.weighbridge ? 'Weighbridge Docket Provided' : 'Standard Yard Dispatch' },
            ]
          });
        }
      })
      .catch(() => {});
  }, [id]);

  const product = apiProduct || PRODUCT_DATA[id] || PRODUCT_DATA[1];

  const handleAddToCart = () => {
    addItem({
      id: product.id || Number(id) || product.name,
      name: product.name,
      price_per_unit: product.price,
      unit: product.unit,
      vendor: product.vendor
    }, qty);

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addItem({
      id: product.name,
      name: product.name,
      price_per_unit: product.price,
      unit: product.unit,
      vendor: product.vendor
    }, qty);
    navigate('/checkout');
  };

  return (
    <div className={`page-enter ${styles.page}`}>
      <div className="container">
        {/* Breadcrumb */}
        <div className={styles.breadcrumb}>
          <Link to="/materials" className={styles.backLink}>
            <ArrowLeft size={16} /> All Materials
          </Link>
          <span className={styles.crumbSep}>/</span>
          <span>{product.category}</span>
          <span className={styles.crumbSep}>/</span>
          <span className={styles.activeCrumb}>{product.name}</span>
        </div>

        {/* 2-Column Product Layout */}
        <div className={styles.productLayout}>
          {/* Left: Product Visual Presentation */}
          <div className={styles.visualCol}>
            <div className={styles.mainVisual} style={product.image_url ? { padding: 0, overflow: 'hidden' } : undefined}>
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: '280px', maxHeight: '360px', display: 'block' }}
                />
              ) : (
                <>
                  <Package size={64} color="var(--color-copper)" />
                  <div className={styles.visualBadge}>{product.category}</div>
                  <span className={styles.visualName}>{product.name}</span>
                </>
              )}
            </div>

            <div className={styles.trustBadges}>
              <div className={styles.trustItem}>
                <ShieldCheck size={20} color="var(--color-site-green)" weight="fill" />
                <span>Certified Weighbridge Slip Included</span>
              </div>
              <div className={styles.trustItem}>
                <Truck size={20} color="var(--color-copper)" weight="fill" />
                <span>Direct Site Unloading (Tipper Included)</span>
              </div>
              <div className={styles.trustItem}>
                <CheckCircle size={20} color="var(--color-site-green)" weight="fill" />
                <span>Inspect Quality on Site Before Settle</span>
              </div>
            </div>
          </div>

          {/* Right: Purchase & Pricing Card */}
          <div className={styles.infoCol}>
            <span className={styles.categoryTag}>{product.category}</span>
            <h1 className={styles.title}>{product.name}</h1>

            <div className={styles.vendorRow}>
              <span className={styles.vendorName}>Supplied by <strong>{product.vendor}</strong></span>
              <div className={styles.rating}>
                <Star size={14} weight="fill" color="#EAB308" />
                <span>{product.vendorRating}</span>
                <span className={styles.reviewCount}>({product.reviewsCount} reviews)</span>
              </div>
            </div>

            <div className={styles.locationBar}>
              <MapPin size={16} color="var(--color-copper)" />
              <span>{product.location}</span>
              <span className={styles.distBadge}>{product.distance}</span>
            </div>

            {/* Price Box */}
            <div className={styles.priceBox}>
              <div className={styles.priceHeader}>
                <span className={styles.priceNumber}>रू {product.price.toLocaleString()}</span>
                <span className={styles.priceUnit}>/ {product.unit}</span>
              </div>
              <span className={styles.taxNote}>Includes loading charges at quarry yard</span>
            </div>

            {/* Quantity Selector & Total */}
            <div className={styles.purchaseControls}>
              <div className={styles.qtyRow}>
                <span className={styles.qtyLabel}>Quantity:</span>
                <div className={styles.counter}>
                  <button 
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    className={styles.counterBtn}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className={styles.qtyValue}>{qty}</span>
                  <button 
                    onClick={() => setQty(q => q + 1)}
                    className={styles.counterBtn}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <span className={styles.unitSub}>
                  Total: <strong>रू {(product.price * qty).toLocaleString()}</strong>
                </span>
              </div>

              <div className={styles.btnGroup}>
                <button 
                  onClick={handleAddToCart}
                  className={`btn btn-ghost ${styles.addBtn}`}
                >
                  {added ? '✓ Added to Cart' : <><ShoppingCart size={18} /> Add to Cart</>}
                </button>
                <button 
                  onClick={handleBuyNow}
                  className={`btn btn-primary ${styles.buyBtn}`}
                >
                  Proceed to Checkout →
                </button>
              </div>
            </div>

            {/* Direct Yard Inquiry */}
            <div className={styles.contactYard}>
              <PhoneCall size={18} color="var(--color-copper)" />
              <div>
                <strong>Need custom mix or high bulk rate?</strong>
                <span>Call Yard Dispatch: <a href={`tel:${product.phone}`}>{product.phone}</a></span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details & Specifications Table */}
        <div className={styles.detailsSection}>
          <div className={styles.sectionTab}>
            <h3>Specifications & Material Quality</h3>
          </div>

          <div className={styles.detailsContent}>
            <p className={styles.descText}>{product.description}</p>

            <table className={styles.specTable}>
              <tbody>
                {product.specs.map((s, idx) => (
                  <tr key={idx}>
                    <td className={styles.specLabel}>{s.label}</td>
                    <td className={styles.specVal}>{s.val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
