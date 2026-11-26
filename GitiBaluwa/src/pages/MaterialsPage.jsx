import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlass,
  X,
  ShoppingCart,
  Check,
  Star,
  MapPin,
  Package,
  SlidersHorizontal
} from '@phosphor-icons/react';
import { useCart } from '../context/CartContext';
import { MATERIAL_IMAGES } from '../assets/images';
import styles from './MaterialsPage.module.css';

const FALLBACK_MATERIALS = [
  {
    id: 1,
    name: 'Ordinary Portland Cement (OPC 53)',
    category_name: 'Cement',
    price_per_unit: 880,
    unit: 'bag (50kg)',
    stock_quantity: 2400,
    vendor_name: 'Pokhara Cement Depot',
    rating: 4.8,
    location: 'Prithvi Chowk Hub',
    tag: 'ISI & NS Certified',
  },
  {
    id: 2,
    name: 'Washed Fine River Sand (Baluwa)',
    category_name: 'Sand',
    price_per_unit: 3200,
    unit: 'tipper trip (120 cu ft)',
    stock_quantity: 85,
    vendor_name: 'Seti River Quarry',
    rating: 4.9,
    location: 'Hemja Staging',
    tag: 'Silt Free Tested',
  },
  {
    id: 3,
    name: '20mm Crushed Blue Stone (Giti)',
    category_name: 'Aggregate',
    price_per_unit: 3600,
    unit: 'tipper trip',
    stock_quantity: 64,
    vendor_name: 'Annapurna Stone Crushers',
    rating: 4.7,
    location: 'Gagangaunda Quarry Depot',
    tag: 'Uniform Sieve',
  },
  {
    id: 4,
    name: '10mm Down Aggregate (Chips)',
    category_name: 'Aggregate',
    price_per_unit: 3400,
    unit: 'tipper trip',
    stock_quantity: 45,
    vendor_name: 'Annapurna Stone Crushers',
    rating: 4.6,
    location: 'Gagangaunda Quarry Depot',
    tag: 'Roof Casting Ready',
  },
  {
    id: 5,
    name: 'Fe 500D TMT Steel Rebar 12mm & 16mm',
    category_name: 'Steel',
    price_per_unit: 110,
    unit: 'kg',
    stock_quantity: 14500,
    vendor_name: 'Machhapuchhre Steel & Rebar Co.',
    rating: 4.9,
    location: 'Pokhara Industrial Estate',
    tag: 'Earthquake Resilient',
  },
  {
    id: 6,
    name: 'Pozzolana Portland Cement (PPC 43)',
    category_name: 'Cement',
    price_per_unit: 760,
    unit: 'bag (50kg)',
    stock_quantity: 1800,
    vendor_name: 'Gandaki Cement Hub',
    rating: 4.5,
    location: 'Amarsingh Yard',
    tag: 'Masonry & Plaster',
  },
  {
    id: 7,
    name: 'Wire Cut Bricks (Grade A)',
    category_name: 'Bricks',
    price_per_unit: 18,
    unit: 'piece',
    stock_quantity: 50000,
    vendor_name: 'Kaski Brick Kiln',
    rating: 4.6,
    location: 'Lekhnath Kiln',
    tag: 'High Strength',
  },
  {
    id: 8,
    name: 'Sal Timber — 4" × 4" Post (12ft)',
    category_name: 'Timber',
    price_per_unit: 2400,
    unit: 'piece',
    stock_quantity: 320,
    vendor_name: 'Gandaki Timber Merchants',
    rating: 4.4,
    location: 'Bagar Yard',
    tag: 'Seasoned & Dried',
  },
];

const CATEGORIES = ['All', 'Cement', 'Sand', 'Aggregate', 'Steel', 'Bricks', 'Timber'];

export default function MaterialsPage() {
  const [materials, setMaterials] = useState(FALLBACK_MATERIALS);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [addedItem, setAddedItem] = useState(null);

  const { addItem } = useCart();

  useEffect(() => {
    fetch('/api/materials')
      .then(r => r.json())
      .then(data => {
        if (data.success && data.materials?.length > 0) setMaterials(data.materials);
      })
      .catch(() => {});
  }, []);

  const handleAdd = (item) => {
    addItem({
      id: item.id,
      name: item.name,
      price_per_unit: item.price_per_unit || item.price,
      unit: item.unit,
      vendor: item.vendor_name || item.vendor,
    }, 1);
    setAddedItem(item.id);
    setTimeout(() => setAddedItem(null), 1800);
  };

  const filtered = materials
    .filter(m => {
      const cat = m.category_name || m.category || '';
      if (selectedCategory !== 'All') {
        const sel = selectedCategory.toLowerCase();
        const catLow = cat.toLowerCase();
        const isAggregateMatch = sel === 'aggregate' && (catLow.includes('aggregate') || catLow.includes('stone') || catLow.includes('giti'));
        if (!catLow.includes(sel) && !isAggregateMatch) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const v = (m.vendor_name || m.vendor || '').toLowerCase();
        const l = (m.location || '').toLowerCase();
        if (!m.name.toLowerCase().includes(q) && !cat.toLowerCase().includes(q) && !v.includes(q) && !l.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const pA = a.price_per_unit || a.price || 0;
      const pB = b.price_per_unit || b.price || 0;
      if (sort === 'price_asc') return pA - pB;
      if (sort === 'price_desc') return pB - pA;
      return 0;
    });

  const getImg = (m) => {
    if (m.image_url) return m.image_url;
    if (m.image) return m.image;
    const cat = (m.category_name || m.category || '').toLowerCase();
    if (cat.includes('cement')) return MATERIAL_IMAGES.Cement;
    if (cat.includes('sand') || cat.includes('baluwa')) return MATERIAL_IMAGES.Sand;
    if (cat.includes('aggregate') || cat.includes('stone') || cat.includes('giti')) return MATERIAL_IMAGES.Aggregate;
    if (cat.includes('steel') || cat.includes('rebar')) return MATERIAL_IMAGES.Steel;
    if (cat.includes('brick')) return MATERIAL_IMAGES.Bricks;
    if (cat.includes('timber')) return MATERIAL_IMAGES.Timber;
    return MATERIAL_IMAGES.default;
  };

  return (
    <div className={`page-enter ${styles.page}`}>

      {/* ── TEAL PAGE BANNER ── */}
      <div className={styles.banner}>
        <div className="container">
          <div className={styles.bannerInner}>
            <div>
              <p className={styles.bannerTag}>Pokhara Valley · Direct from Quarry</p>
              <h1 className={styles.bannerTitle}>Construction Materials</h1>
              <p className={styles.bannerSub}>Cement, sand, giti, steel & bricks — verified quarry sources only.</p>
            </div>
            <div className={styles.bannerSearch}>
              <MagnifyingGlass size={18} className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search sand, giti, cement brand..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button className={styles.clearBtn} onClick={() => setSearch('')}>
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* ── FILTER BAR ── */}
        <div className={styles.filterBar}>
          <div className={styles.catPills}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`${styles.catPill} ${selectedCategory === cat ? styles.catPillActive : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className={styles.sortRow}>
            <SlidersHorizontal size={15} color="var(--text-muted)" />
            <select
              className={styles.sortSelect}
              value={sort}
              onChange={e => setSort(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
            </select>
          </div>
        </div>

        <p className={styles.resultCount}>
          {filtered.length} {filtered.length === 1 ? 'product' : 'products'} found
        </p>

        {/* ── PRODUCT GRID ── */}
        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <Package size={48} color="var(--text-muted)" />
            <h3>No materials found</h3>
            <p>Try a different category or clear your search.</p>
            <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedCategory('All'); setSearch(''); }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map(item => (
              <div key={item.id} className={styles.card}>
                {/* Photo */}
                <div className={styles.cardImg}>
                  <img src={getImg(item)} alt={item.name} loading="lazy" />
                  <span className={styles.cardTag}>{item.tag || 'Verified'}</span>
                </div>

                {/* Body */}
                <div className={styles.cardBody}>
                  <span className={styles.cardCat}>{item.category_name || item.category}</span>
                  <h3 className={styles.cardName}>
                    <Link to={`/materials/${item.id}`}>{item.name}</Link>
                  </h3>

                  <div className={styles.vendorRow}>
                    <span className={styles.vendorName}>{item.vendor_name || item.vendor}</span>
                    <div className={styles.rating}>
                      <Star size={12} weight="fill" color="#F59E0B" />
                      <span>{item.rating || 4.8}</span>
                    </div>
                  </div>

                  <div className={styles.locRow}>
                    <MapPin size={12} color="var(--text-muted)" />
                    <span>{item.location || 'Pokhara Valley'}</span>
                  </div>
                </div>

                {/* Footer */}
                <div className={styles.cardFooter}>
                  <div className={styles.priceBlock}>
                    <span className={styles.price}>रू {(item.price_per_unit || item.price || 0).toLocaleString()}</span>
                    <span className={styles.unit}>/ {item.unit}</span>
                  </div>
                  <div className={styles.cardActions}>
                    <Link to={`/materials/${item.id}`} className={styles.viewLink}>Details</Link>
                    <button
                      className={`btn btn-sm ${addedItem === item.id ? 'btn-ghost' : 'btn-primary'}`}
                      onClick={() => handleAdd(item)}
                      disabled={addedItem === item.id}
                    >
                      {addedItem === item.id
                        ? <><Check size={14} /> Added</>
                        : <><ShoppingCart size={14} /> Add</>
                      }
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
