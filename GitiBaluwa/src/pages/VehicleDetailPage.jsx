import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Truck, 
  CalendarCheck, 
  MapPin, 
  CheckCircle, 
  PhoneCall, 
  Clock, 
  ShieldCheck 
} from '@phosphor-icons/react';
import { VEHICLE_IMAGES } from '../assets/images';
import styles from './VehicleDetailPage.module.css';

const VEHICLES_DATA = {
  1: {
    name: 'Tata LPT 1613 — 10-Wheel Tipper',
    type: 'Tipper Truck',
    ratePerDay: 12000,
    capacity: '14 Ton Payload (approx 120 to 140 cu ft)',
    vendor: 'Fewa Heavy Haulers',
    location: 'Birauta Hub, Pokhara',
    phone: '+977 61 462450',
    description: 'Heavy duty commercial tipper truck with reinforced steel dump body. Equipped with powerful hydraulic tipping hoist for instant aggregate and sand unloading on uneven job site terrains.',
    included: [
      'Experienced commercial driver with heavy vehicle license',
      'Standard fuel for up to 8 operating hours per day',
      'Full valley road permits (including inner Ring Road corridors)',
      'Backup vehicle guarantee in event of mechanical breakdown'
    ]
  },
  2: {
    name: 'JCB 3DX Super Backhoe Loader',
    type: 'Excavator',
    ratePerDay: 22000,
    capacity: '1.0 m³ loader / 0.24 m³ backhoe',
    vendor: 'Kaski Machinery Fleet',
    location: 'Lekhnath Gate Depot, Pokhara',
    phone: '+977 61 560892',
    description: 'Versatile 4-wheel drive backhoe loader. Ideal for site grading, trench digging, basement excavation, and loading tippers. Hydraulic rock breaker attachment can be deployed on request.',
    included: [
      'Certified JCB operator and helper',
      '8 working hours per shift on site',
      'Daily grease and maintenance check performed',
      'Mobility permit within Pokhara, Lekhnath & Kaski'
    ]
  },
  3: {
    name: 'Zoomlion 25T Hydraulic Mobile Crane',
    type: 'Crane',
    ratePerDay: 45000,
    capacity: '25 Ton Max Lift',
    vendor: 'Machhapuchhre Cranes & Rigging',
    location: 'Prithvi Chowk, Pokhara',
    phone: '+977 61 521980',
    description: 'Mobile hydraulic crane suited for steel erection, precast slab placement, and heavy equipment hoisting on urban construction sites.',
    included: [
      'Certified crane operator and rigging crew',
      '8 working hours per shift on site',
      'Heavy-duty hoist cables and slings included',
      'Pre-lift site safety inspection'
    ]
  },
  4: {
    name: 'CAT 320D Crawler Excavator',
    type: 'Excavator',
    ratePerDay: 34000,
    capacity: '20 Ton Operating Weight',
    vendor: 'Pokhara Earthworks Pvt.',
    location: 'Hemja Staging, Pokhara',
    phone: '+977 61 540112',
    description: 'Heavy-duty crawler excavator built for deep foundation excavation, trenching, and rock-strata earthmoving.',
    included: [
      'Certified excavator operator',
      '8 working hours per shift on site',
      'Daily hydraulic and undercarriage check',
      'Low-bed float transport coordination'
    ]
  },
  5: {
    name: 'Ashok Leyland Captain 2518 Tipper',
    type: 'Tipper Truck',
    ratePerDay: 13500,
    capacity: '16 Ton Payload',
    vendor: 'Seti Transport Hub',
    location: 'Gagangaunda Depot, Pokhara',
    phone: '+977 61 560455',
    description: 'Heavy-duty tandem-axle tipper with reinforced suspension, engineered for rough mountain quarry roads and bulk aggregate haulage.',
    included: [
      'Experienced heavy-vehicle commercial driver',
      'Standard fuel for up to 8 operating hours per day',
      'Full valley road permits',
      'Weighbridge slip verification support'
    ]
  },
  6: {
    name: 'Hamm 311 Road Roller (11 Ton)',
    type: 'Compactor',
    ratePerDay: 18000,
    capacity: '11 Ton Operating Weight',
    vendor: 'Kaski Machinery Fleet',
    location: 'Pokhara Industrial Yard',
    phone: '+977 61 521480',
    description: 'Single-drum vibratory soil and sub-base compactor. Delivers high compaction force for road sub-bases, embankments, and industrial yard grading.',
    included: [
      'Certified compactor operator',
      '8 working hours per shift on site',
      'Dual-amplitude vibration control',
      'Daily maintenance and fuel check'
    ]
  }
};

export default function VehicleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const vehicle = VEHICLES_DATA[id] || VEHICLES_DATA[1];

  const [startDate, setStartDate] = useState('2026-11-21');
  const [endDate, setEndDate] = useState('2026-11-23');
  const [siteAddress, setSiteAddress] = useState('Plot 12, Lakeside Road, Pokhara');
  const [workPurpose, setWorkPurpose] = useState('Site clearing and foundation basement earthmoving');
  const [isBooked, setIsBooked] = useState(false);

  // Calculate days
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
  const days = isNaN(diffTime) || diffTime < 1 ? 1 : diffTime;
  const totalCost = days * vehicle.ratePerDay;

  const handleBooking = (e) => {
    e.preventDefault();
    setIsBooked(true);
    setTimeout(() => {
      navigate('/orders');
    }, 1200);
  };

  return (
    <div className={`page-enter ${styles.page}`}>
      <div className="container">
        {/* Breadcrumb */}
        <div className={styles.breadcrumb}>
          <Link to="/vehicles" className={styles.backLink}>
            <ArrowLeft size={16} /> All Machinery & Tippers
          </Link>
          <span className={styles.crumbSep}>/</span>
          <span>{vehicle.type}</span>
          <span className={styles.crumbSep}>/</span>
          <span className={styles.activeCrumb}>{vehicle.name}</span>
        </div>

        <div className={styles.layout}>
          {/* Left Details */}
          <div className={styles.leftCol}>
            <div className={styles.vehicleHeader}>
              <span className={styles.typeTag}>{vehicle.type}</span>
              <h1 className={styles.title}>{vehicle.name}</h1>
              <div className={styles.vendorBar}>
                <span>Operated by <strong>{vehicle.vendor}</strong></span>
                <span className={styles.dot}>•</span>
                <MapPin size={15} color="var(--color-copper)" />
                <span>{vehicle.location}</span>
              </div>
            </div>

            <div className={styles.visualCard}>
              <img
                src={VEHICLE_IMAGES[vehicle.type] || VEHICLE_IMAGES.default}
                alt={vehicle.name}
                className={styles.visualImg}
              />
              <div className={styles.visualDetails}>
                <strong>{vehicle.capacity}</strong>
                <span>Fully serviced • Ready for dispatch</span>
              </div>
            </div>

            <div className={styles.sectionCard}>
              <h3>Machinery Description & Scope</h3>
              <p className={styles.desc}>{vehicle.description}</p>
            </div>

            <div className={styles.sectionCard}>
              <h3>Included in Daily Rental Contract</h3>
              <div className={styles.includedList}>
                {vehicle.included.map((item, i) => (
                  <div key={i} className={styles.includedItem}>
                    <CheckCircle size={18} color="var(--color-site-green)" weight="fill" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Booking Form */}
          <div className={styles.rightCol}>
            <div className={styles.bookingCard}>
              <div className={styles.rateHeader}>
                <div>
                  <span className={styles.rateLabel}>Daily Hire Rate</span>
                  <div className={styles.rateNumber}>
                    रू {vehicle.ratePerDay.toLocaleString()}
                    <span className={styles.rateUnit}> / day</span>
                  </div>
                </div>
                <span className="badge badge-available">Driver Included</span>
              </div>

              <form onSubmit={handleBooking} className={styles.form}>
                <div className={styles.dateGrid}>
                  <div className="input-group">
                    <label className="input-label">START DATE</label>
                    <input 
                      type="date" 
                      className="input" 
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">END DATE</label>
                    <input 
                      type="date" 
                      className="input" 
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">JOB-SITE LOCATION</label>
                  <input 
                    type="text" 
                    className="input" 
                    value={siteAddress}
                    onChange={(e) => setSiteAddress(e.target.value)}
                    placeholder="Enter site address and road accessibility"
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">WORK PURPOSE / NATURE OF JOB</label>
                  <textarea 
                    className="textarea" 
                    rows="3"
                    value={workPurpose}
                    onChange={(e) => setWorkPurpose(e.target.value)}
                    placeholder="Brief description of work (e.g. soil excavation, aggregate hauling...)"
                    required
                  />
                </div>

                {/* Calculation summary */}
                <div className={styles.calcBox}>
                  <div className={styles.calcRow}>
                    <span>Contract Duration:</span>
                    <strong>{days} {days === 1 ? 'Day' : 'Days'}</strong>
                  </div>
                  <div className={styles.calcRow}>
                    <span>Daily Operator & Machine Rate:</span>
                    <span>रू {vehicle.ratePerDay.toLocaleString()}</span>
                  </div>
                  <div className={styles.calcRowTotal}>
                    <span>Estimated Rental Total:</span>
                    <span className={styles.totalVal}>रू {totalCost.toLocaleString()}</span>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className={`btn btn-primary btn-lg ${styles.submitBtn}`}
                  disabled={isBooked}
                >
                  {isBooked ? 'Booking Confirmed...' : 'Reserve Equipment Requisition →'}
                </button>
              </form>

              <div className={styles.callSupport}>
                <PhoneCall size={18} color="var(--color-copper)" />
                <div>
                  <strong>Need customized project duration?</strong>
                  <span>Call Fleet Manager: {vehicle.phone}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
