import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import {
  riverSandImg,
  crushedStoneImg,
  cementBagsImg,
  steelRebarImg,
  tipperTruckImg,
} from '../assets/images';
import styles from './HomePage.module.css';

const LAYERS = [
  { label: 'River sand',      local: 'बालुवा', sub: 'Baluwa',      path: '/materials?cat=Sand',      tone: 'sand', img: riverSandImg },
  { label: 'Crushed stone',   local: 'गिट्टी',  sub: 'Giti',        path: '/materials?cat=Aggregate', tone: 'gravel', img: crushedStoneImg },
  { label: 'Cement',          local: 'सिमेन्ट', sub: 'OPC / PPC',   path: '/materials?cat=Cement',    tone: 'cement', img: cementBagsImg },
  { label: 'Steel rebar',     local: 'छड',     sub: 'Fe 500D TMT', path: '/materials?cat=Steel',     tone: 'steel', img: steelRebarImg },
];

const FEATURED = [
  { id: 1, name: 'Washed river sand',     price: 3200, unit: 'per tipper',   vendor: 'Seti River Quarry',         loc: 'Hemja' },
  { id: 3, name: '20mm crushed stone',    price: 3600, unit: 'per tipper',   vendor: 'Annapurna Stone Crushers',  loc: 'Gagangaunda' },
  { id: 1, name: 'OPC 53 cement, Shivam', price: 880,  unit: 'per 50kg bag', vendor: 'Pokhara Cement Depot',      loc: 'Prithvi Chowk' },
  { id: 5, name: 'Fe 500D TMT 12mm',      price: 110,  unit: 'per kg',       vendor: 'Machhapuchhre Steel Co.',   loc: 'Kundahar' },
];

const rs = (n) => `रू ${n.toLocaleString('en-IN')}`;

export default function HomePage() {
  const [q, setQ] = useState('');
  const [added, setAdded] = useState(null);
  const { addItem } = useCart();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/materials?search=${encodeURIComponent(q.trim())}` : '/materials');
  };

  const handleAdd = (item) => {
    addItem({ id: item.id, name: item.name, price_per_unit: item.price, unit: item.unit, vendor: item.vendor }, 1);
    setAdded(item.id + item.name);
    setTimeout(() => setAdded(null), 1800);
  };

  return (
    <div className={`page-enter ${styles.page}`}>

      {/* HERO: plain headline + search, today's rates beside it */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div>
              <h1 className={styles.headline}>Building materials, delivered to your site.</h1>
              <p className={styles.lead}>
                Verified quarries and depots across Pokhara Valley. Pay on delivery, against the weighbridge slip.
              </p>

              <form onSubmit={handleSearch} className={styles.search} role="search">
                <label htmlFor="hero-q" className={styles.searchLabel}>What do you need?</label>
                <div className={styles.searchBox}>
                  <input
                    id="hero-q"
                    type="search"
                    className={styles.searchInput}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="e.g. river sand, 20mm stone, cement"
                    autoComplete="off"
                  />
                  <button type="submit" className={styles.searchBtn}>Find suppliers</button>
                </div>
              </form>

              <nav className={styles.quick} aria-label="Quick categories">
                <span className={styles.quickLabel}>Or pick one</span>
                <ul>
                  <li><Link to="/materials?cat=Sand"><b lang="ne">बालुवा</b><span>Sand</span></Link></li>
                  <li><Link to="/materials?cat=Aggregate"><b lang="ne">गिट्टी</b><span>Stone</span></Link></li>
                  <li><Link to="/materials?cat=Cement"><b lang="ne">सिमेन्ट</b><span>Cement</span></Link></li>
                  <li><Link to="/materials?cat=Steel"><b lang="ne">छड</b><span>Rebar</span></Link></li>
                  <li><Link to="/vehicles"><b lang="ne">टिपर</b><span>Tippers</span></Link></li>
                </ul>
              </nav>
            </div>

            <aside className={styles.board} aria-label="Today's rates">
              <div className={styles.boardHead}>
                <h2>Today&rsquo;s rates</h2>
                <Link to="/materials">All materials</Link>
              </div>
              {FEATURED.map((item) => {
                const key = item.id + item.name;
                const done = added === key;
                return (
                  <div key={key} className={styles.row}>
                    <div className={styles.rowInfo}>
                      <Link to={`/materials/${item.id}`}>{item.name}</Link>
                      <span>{item.vendor}, {item.loc}</span>
                    </div>
                    <div className={styles.rowPrice}>
                      <b>{rs(item.price)}</b>
                      <span>{item.unit}</span>
                    </div>
                    <button
                      className={`${styles.add} ${done ? styles.addDone : ''}`}
                      onClick={() => handleAdd(item)}
                      disabled={done}
                    >
                      {done ? 'Added' : 'Add'}
                    </button>
                  </div>
                );
              })}
            </aside>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className={styles.cats} aria-label="Browse by material">
        <div className="container">
          <div className={styles.catsHead}>
            <h2 className={styles.h2}>Browse by material</h2>
            <Link to="/materials" className={styles.textLink}>All materials</Link>
          </div>
          <div className={styles.mosaic}>
            {LAYERS.map((l) => (
              <Link key={l.label} to={l.path} className={`${styles.tile} ${styles[`tile_${l.tone}`]}`}>
                <img src={l.img} alt="" className={styles.tileImg} loading="lazy" />
                <span className={styles.tag}>
                  <span className={styles.tagLocal} lang="ne">{l.local}</span>
                  <span className={styles.tagName}>{l.label}</span>
                  <span className={styles.tagSub}>{l.sub}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MACHINERY */}
      <section className={styles.machine}>
        <div className="container">
          <div className={styles.machineGrid}>
            <img
              src={tipperTruckImg}
              alt="Tipper truck on a construction site"
              loading="lazy"
            />
            <div>
              <h2 className={styles.h2}>Need a tipper or an excavator?</h2>
              <p>Hire certified machinery with an operator, by the day or for the whole project.</p>
              <Link to="/vehicles" className={styles.textLink}>Browse machinery</Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className={styles.how}>
        <div className="container">
          <div className={styles.howHead}>
            <span className={styles.howEyebrow}>Simple 3-Step Dispatch</span>
            <h2 className={styles.h2}>How GitiBaluwa works</h2>
          </div>
          <ol className={styles.howGrid}>
            <li className={styles.howCard}>
              <span className={styles.howNum}>01</span>
              <div>
                <h3>Pick materials</h3>
                <p>Compare live Pokhara quarry rates for sand, giti, cement, and steel.</p>
              </div>
            </li>
            <li className={styles.howCard}>
              <span className={styles.howNum}>02</span>
              <div>
                <h3>Set site &amp; slot</h3>
                <p>Enter your Pokhara job-site location, receiver contact, and delivery date.</p>
              </div>
            </li>
            <li className={styles.howCard}>
              <span className={styles.howNum}>03</span>
              <div>
                <h3>Inspect &amp; pay at gate</h3>
                <p>Verify the weighbridge slip and material quality before paying on site.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* SUPPLIERS */}
      <section className={styles.supplier}>
        <div className="container">
          <div className={styles.supplierCard}>
            <div className={styles.supplierCopy}>
              <span className={styles.supplierEyebrow}>For Pokhara Quarries &amp; Fleet Owners</span>
              <h2>Run a quarry, depot, or tipper fleet?</h2>
              <p>List your materials and machinery, receive direct site orders, and pay zero commission for 3 months.</p>
            </div>
            <Link to="/register" className={styles.btnDark}>Register as supplier →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}