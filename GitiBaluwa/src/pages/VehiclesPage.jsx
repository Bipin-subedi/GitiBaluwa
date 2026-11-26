import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  MapPin,
  PhoneCall,
  CheckCircle,
  SlidersHorizontal
} from '@phosphor-icons/react';
import { VEHICLE_IMAGES } from '../assets/images';
import styles from './VehiclesPage.module.css';

const MOCK_VEHICLES = [
  {
    id: 1,
    name: 'Tata LPT 1613 — 10-Wheel Tipper',
    type: 'Tipper Truck',
    rate: 12000,
    capacity: '14 Ton Payload',
    available: true,
    vendor: 'Fewa Heavy Haulers',
    location: 'Birauta Hub',
    specs: 'Rear dump, ideal for aggregate & sand haulage on city roads.',
  },
  {
    id: 2,
    name: 'JCB 3DX Super Backhoe Loader',
    type: 'Excavator',
    rate: 22000,
    capacity: '1.0 m³ loader / 0.24 m³ backhoe',
    available: true,
    vendor: 'Kaski Machinery Fleet',
    location: 'Lekhnath Gate',
    specs: 'Four-wheel drive. Rock breaker attachment available on request.',
  },
  {
    id: 3,
    name: 'Zoomlion 25T Hydraulic Mobile Crane',
    type: 'Crane',
    rate: 55000,
    capacity: '25 Ton / 40m Telescopic Boom',
    available: true,
    vendor: 'Machhapuchhre Haulers & Cranes',
    location: 'Prithvi Chowk Hub',
    specs: 'Certified rigging crew and heavy hoist cable included.',
  },
  {
    id: 4,
    name: 'CAT 320D Crawler Excavator',
    type: 'Excavator',
    rate: 34000,
    capacity: '20 Ton Operating Weight',
    available: false,
    vendor: 'Pokhara Earthworks Pvt.',
    location: 'Hemja Staging',
    specs: 'Heavy trenching and foundation excavation specialist.',
  },
  {
    id: 5,
    name: 'Ashok Leyland Captain 2518 Tipper',
    type: 'Tipper Truck',
    rate: 13500,
    capacity: '16 Ton Payload',
    available: true,
    vendor: 'Seti Transport Hub',
    location: 'Gagangaunda Depot',
    specs: 'Heavy duty suspension, ready for rough terrain mountain roads.',
  },
  {
    id: 6,
    name: 'Hamm 311 Road Roller (11 Ton)',
    type: 'Compactor',
    rate: 18000,
    capacity: '11 Ton Operating Weight',
    available: true,
    vendor: 'Kaski Machinery Fleet',
    location: 'Pokhara Industrial Yard',
    specs: 'High vibration soil and sub-base road compaction specialist.',
  },
];

const TYPES = ['All', 'Tipper Truck', 'Excavator', 'Crane', 'Compactor'];

export default function VehiclesPage() {
  const [selectedType, setSelectedType] = useState('All');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filtered = MOCK_VEHICLES.filter(v => {
    if (selectedType !== 'All' && v.type !== selectedType) return false;
    if (onlyAvailable && !v.available) return false;
    return true;
  });

  const getImg = (v) => VEHICLE_IMAGES[v.type] || VEHICLE_IMAGES.default;

  return (
    <div className={`page-enter ${styles.page}`}>

      {/* ── TEAL BANNER ── */}
      <div className={styles.banner}>
        <div className="container">
          <div className={styles.bannerInner}>
            <div>
              <p className={styles.bannerTag}>Pokhara Valley · Daily & Project Hire</p>
              <h1 className={styles.bannerTitle}>Heavy Machinery Rental</h1>
              <p className={styles.bannerSub}>Tipper trucks, excavators, cranes — with certified operators included.</p>
            </div>
            <div className={styles.helpline}>
              <PhoneCall size={20} color="#FBE8BE" />
              <div>
                <span className={styles.helpLabel}>Emergency Dispatch</span>
                <strong className={styles.helpNum}>061-540112 / 9801234567</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">

        {/* ── FILTER BAR ── */}
        <div className={styles.filterBar}>
          <div className={styles.typePills}>
            {TYPES.map(t => (
              <button
                key={t}
                className={`${styles.typeBtn} ${selectedType === t ? styles.typeBtnActive : ''}`}
                onClick={() => setSelectedType(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <label className={styles.availToggle}>
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={e => setOnlyAvailable(e.target.checked)}
            />
            <span>Available now only</span>
          </label>
        </div>

        <p className={styles.resultCount}>{filtered.length} machines found</p>

        {/* ── GRID ── */}
        <div className={styles.grid}>
          {filtered.map(veh => (
            <div key={veh.id} className={`${styles.card} ${!veh.available ? styles.cardUnavail : ''}`}>
              {/* Photo */}
              <div className={styles.cardImg}>
                <img src={getImg(veh)} alt={veh.name} loading="lazy" />
                <span className={`${styles.availBadge} ${veh.available ? styles.badgeAvail : styles.badgeBusy}`}>
                  {veh.available ? '● Available Now' : '◐ On Site'}
                </span>
              </div>

              {/* Body */}
              <div className={styles.cardBody}>
                <span className={styles.typeLabel}>{veh.type}</span>
                <h3 className={styles.name}>
                  <Link to={`/vehicles/${veh.id}`}>{veh.name}</Link>
                </h3>
                <p className={styles.specsText}>{veh.specs}</p>

                <div className={styles.specs}>
                  <div className={styles.specItem}>
                    <CheckCircle size={14} color="var(--color-green)" weight="fill" />
                    <span>Capacity: <strong>{veh.capacity}</strong></span>
                  </div>
                  <div className={styles.specItem}>
                    <CheckCircle size={14} color="var(--color-green)" weight="fill" />
                    <span>Operator: <strong>Included</strong></span>
                  </div>
                  <div className={styles.specItem}>
                    <MapPin size={14} color="var(--text-muted)" />
                    <span>Yard: <strong>{veh.location}</strong></span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className={styles.cardFooter}>
                <div>
                  <span className={styles.rateLabel}>Day rate</span>
                  <div className={styles.rate}>
                    रू {veh.rate.toLocaleString()}
                    <span className={styles.rateUnit}>/day</span>
                  </div>
                </div>
                <Link
                  to={`/vehicles/${veh.id}`}
                  className={`btn btn-sm ${veh.available ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {veh.available ? 'Book →' : 'View Schedule'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
