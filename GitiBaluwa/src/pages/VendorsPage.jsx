import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Star,
  ShieldCheck,
  Phone,
  MagnifyingGlass,
  CheckCircle,
  Clock,
  Truck,
  Package,
  ArrowRight
} from '@phosphor-icons/react';
import styles from './VendorsPage.module.css';

const POKHARA_DEFAULT_VENDORS = [
  {
    id: 1,
    name: 'Pokhara Stone & Aggregate Quarry',
    category: 'River Sand & Aggregate Quarry',
    rating: 4.9,
    reviews: 148,
    location: 'Hemja Quarry Gate, Pokhara-25',
    area: 'Hemja',
    distance: '6.2 km from Prithvi Chowk',
    phone: '+977 61 540112',
    email: 'dispatch@pokharastone.np',
    verified: true,
    fleetCount: '12 Tippers',
    materialsCount: 'Seti River Sand, 10mm/20mm Giti, Base Course',
    hours: '6:00 AM – 8:00 PM',
    weighbridge: 'Certified 60T Electronic Weighbridge'
  },
  {
    id: 2,
    name: 'Annapurna Stone Crushers Pvt. Ltd.',
    category: 'Crushed Basalt & Aggregate Specialist',
    rating: 4.8,
    reviews: 112,
    location: 'Gagangaunda Industrial Gate, Pokhara-32',
    area: 'Lekhnath',
    distance: '9.4 km from Prithvi Chowk',
    phone: '+977 61 560892',
    email: 'orders@annapurnacrushers.np',
    verified: true,
    fleetCount: '8 Tippers, 2 Loaders',
    materialsCount: '20mm Giti, 40mm Boulder, Plaster Sand',
    hours: '6:30 AM – 7:30 PM',
    weighbridge: 'On-site Automatic Weighbridge'
  },
  {
    id: 3,
    name: 'Machhapuchhre Steel & Rebar Co.',
    category: 'Structural Rebar & Steel Stockist',
    rating: 4.9,
    reviews: 94,
    location: 'Pokhara Industrial Estate, Kundahar-14',
    area: 'Industrial Estate',
    distance: '3.1 km from Prithvi Chowk',
    phone: '+977 61 521980',
    email: 'sales@machhapuchhresteel.np',
    verified: true,
    fleetCount: '4 Flatbed Crane Trucks',
    materialsCount: 'Fe 500D TMT (8mm to 32mm), Binding Wire',
    hours: '8:00 AM – 7:00 PM',
    weighbridge: 'Digital Tare & Gross Weighment'
  },
  {
    id: 4,
    name: 'Fewa Heavy Haulers & Cranes Fleet',
    category: 'Heavy Equipment & Machinery Fleet',
    rating: 4.7,
    reviews: 86,
    location: 'Birauta Chowk Hub, Pokhara-17',
    area: 'Lakeside',
    distance: '2.8 km from Prithvi Chowk',
    phone: '+977 61 462450',
    email: 'dispatch@fewahaulers.np',
    verified: true,
    fleetCount: '15 Tippers, 6 Excavators, 3 Cranes',
    materialsCount: 'Heavy Machinery Rental with Operators',
    hours: '24/7 Site Emergency Logistics',
    weighbridge: 'GPS Fleet Tracking & Dispatch'
  }
];

const AREA_FILTERS = ['All', 'Hemja', 'Lekhnath', 'Industrial Estate', 'Lakeside'];

export default function VendorsPage() {
  const [vendors, setVendors] = useState(POKHARA_DEFAULT_VENDORS);
  const [search, setSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState('All');

  useEffect(() => {
    fetch('/api/vendors')
      .then(r => r.json())
      .then(data => {
        if (data.success && Array.isArray(data.vendors) && data.vendors.length > 0) {
          const apiMapped = data.vendors.map((v, idx) => {
            const addr = v.business_address || v.location || 'Pokhara Valley';
            const fallback = POKHARA_DEFAULT_VENDORS[idx % POKHARA_DEFAULT_VENDORS.length];
            return {
              id: v.id,
              name: v.business_name,
              category: v.description || fallback.category,
              rating: v.rating_avg || 4.8,
              reviews: v.rating_count || 24,
              location: addr,
              area: addr.includes('Hemja') ? 'Hemja'
                : addr.includes('Lekhnath') || addr.includes('Gagangaunda') ? 'Lekhnath'
                : addr.includes('Industrial') || addr.includes('Kundahar') ? 'Industrial Estate'
                : addr.includes('Lakeside') || addr.includes('Birauta') ? 'Lakeside'
                : 'Pokhara',
              distance: 'Pokhara Valley Dispatch',
              phone: v.phone || fallback.phone,
              verified: Boolean(v.is_approved),
              fleetCount: fallback.fleetCount,
              materialsCount: fallback.materialsCount,
              hours: v.hours || fallback.hours,
              weighbridge: v.weighbridge || fallback.weighbridge
            };
          });
          setVendors(apiMapped);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = vendors.filter(v => {
    if (selectedArea !== 'All') {
      const hay = `${v.area || ''} ${v.location || ''}`.toLowerCase();
      if (!hay.includes(selectedArea.toLowerCase())) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        (v.name || '').toLowerCase().includes(q) ||
        (v.category || '').toLowerCase().includes(q) ||
        (v.location || '').toLowerCase().includes(q) ||
        (v.materialsCount || '').toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className={`page-enter ${styles.page}`}>
      {/* Dark Editorial Header Banner */}
      <section className={styles.banner}>
        <div className="container">
          <div className={styles.bannerTop}>
            <div>
              <span className={styles.bannerEyebrow}>Pokhara Valley · Kaski District</span>
              <h1 className={styles.title}>Verified Suppliers &amp; Quarry Yards</h1>
              <p className={styles.subtitle}>
                Source directly from weighbridge-certified Seti river quarries, crushers, rebar stockists, and machinery depots across Pokhara.
              </p>
            </div>

            <div className={styles.searchBar}>
              <MagnifyingGlass size={18} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search quarry, material, or Pokhara area..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>

          <div className={styles.filterRow}>
            <span className={styles.filterLabel}>Zone:</span>
            {AREA_FILTERS.map(area => (
              <button
                key={area}
                type="button"
                onClick={() => setSelectedArea(area)}
                className={`${styles.filterChip} ${selectedArea === area ? styles.filterChipActive : ''}`}
              >
                {area === 'All' ? 'All Pokhara' : area}
              </button>
            ))}
            <span className={styles.resultCount}>
              {filtered.length} {filtered.length === 1 ? 'supplier' : 'suppliers'}
            </span>
          </div>
        </div>
      </section>

      {/* Supplier Grid */}
      <section className={styles.gridSection}>
        <div className="container">
          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No suppliers matched &ldquo;{search || selectedArea}&rdquo; in Pokhara.</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => { setSearch(''); setSelectedArea('All'); }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className={styles.vendorsGrid}>
              {filtered.map(vendor => (
                <article key={vendor.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <div className={styles.badgeGroup}>
                      <span className={styles.categoryPill}>{vendor.category}</span>
                      {vendor.verified && (
                        <span className={styles.verifiedBadge}>
                          <ShieldCheck size={14} weight="fill" />
                          Verified
                        </span>
                      )}
                    </div>
                    <div className={styles.ratingBadge}>
                      <Star size={14} weight="fill" color="#EAB308" />
                      <strong>{Number(vendor.rating).toFixed(1)}</strong>
                      <span>({vendor.reviews})</span>
                    </div>
                  </div>

                  <div className={styles.cardTitleBlock}>
                    <h2 className={styles.name}>{vendor.name}</h2>
                    <div className={styles.locationLine}>
                      <MapPin size={15} weight="fill" className={styles.pinIcon} />
                      <span>{vendor.location}</span>
                      <span className={styles.dotSep}>·</span>
                      <span className={styles.dist}>{vendor.distance}</span>
                    </div>
                  </div>

                  <div className={styles.metaGrid}>
                    <div className={styles.metaBox}>
                      <Clock size={15} className={styles.metaIcon} />
                      <div>
                        <span className={styles.metaLabel}>DISPATCH HOURS</span>
                        <strong>{vendor.hours}</strong>
                      </div>
                    </div>
                    <div className={styles.metaBox}>
                      <CheckCircle size={15} className={styles.metaIconGreen} />
                      <div>
                        <span className={styles.metaLabel}>CERTIFICATION</span>
                        <strong>{vendor.weighbridge}</strong>
                      </div>
                    </div>
                  </div>

                  <div className={styles.tagsRow}>
                    <div className={styles.tagItem}>
                      <Package size={15} className={styles.tagIcon} />
                      <span><strong>Stock:</strong> {vendor.materialsCount}</span>
                    </div>
                    <div className={styles.tagItem}>
                      <Truck size={15} className={styles.tagIcon} />
                      <span><strong>Fleet:</strong> {vendor.fleetCount}</span>
                    </div>
                  </div>

                  <div className={styles.cardActions}>
                    <Link to="/materials" className="btn btn-primary btn-sm">
                      View Stocked Materials <ArrowRight size={14} />
                    </Link>
                    <a href={`tel:${vendor.phone}`} className="btn btn-ghost btn-sm">
                      <Phone size={14} /> {vendor.phone}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
