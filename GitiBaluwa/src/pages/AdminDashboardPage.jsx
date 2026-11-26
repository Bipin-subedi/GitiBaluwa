import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  Storefront,
  Package,
  Truck,
  Check,
  X,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  ArrowsClockwise,
  ChartBar,
  MagnifyingGlass,
  CurrencyDollar,
  CalendarCheck,
  Trash,
  WarningCircle,
  UserPlus,
  CheckCircle,
} from '@phosphor-icons/react';
import styles from './AdminDashboardPage.module.css';

const ORDER_STATUSES = ['all', 'pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];
const BOOKING_STATUSES = ['all', 'pending', 'confirmed', 'active', 'completed', 'cancelled'];
const USER_ROLES = ['all', 'customer', 'vendor', 'admin', 'superadmin'];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  const setActiveTab = (tab) => setSearchParams({ tab });

  const [vendors, setVendors] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCustomers: 0,
    approvedVendors: 0,
    pendingVendors: 0,
    totalOrders: 0,
    totalBookings: 0,
    totalMaterials: 0,
    totalVehicles: 0,
    totalRevenue: 0,
    bookingRevenue: 0,
    ordersByStatus: {},
  });
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState(null);

  // Filters
  const [vendorFilter, setVendorFilter] = useState('all'); // all | pending | approved
  const [vendorSearch, setVendorSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [catalogType, setCatalogType] = useState('materials'); // materials | vehicles
  const [catalogSearch, setCatalogSearch] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, vendorsRes, usersRes, ordersRes, bookingsRes, matsRes, vehsRes] =
        await Promise.allSettled([
          axios.get('/api/admin/stats'),
          axios.get('/api/admin/vendors'),
          axios.get('/api/admin/users'),
          axios.get('/api/admin/orders'),
          axios.get('/api/admin/bookings'),
          axios.get('/api/materials'),
          axios.get('/api/vehicles'),
        ]);

      if (statsRes.status === 'fulfilled' && statsRes.value.data.success) {
        setStats(prev => ({ ...prev, ...statsRes.value.data.stats }));
      }
      if (vendorsRes.status === 'fulfilled' && vendorsRes.value.data.success) {
        setVendors(vendorsRes.value.data.vendors);
      }
      if (usersRes.status === 'fulfilled' && usersRes.value.data.success) {
        setUsers(usersRes.value.data.users);
      }
      if (ordersRes.status === 'fulfilled' && ordersRes.value.data.success) {
        setOrders(ordersRes.value.data.orders);
      }
      if (bookingsRes.status === 'fulfilled' && bookingsRes.value.data.success) {
        setBookings(bookingsRes.value.data.bookings);
      }
      if (matsRes.status === 'fulfilled' && matsRes.value.data.success) {
        setMaterials(matsRes.value.data.materials || []);
      }
      if (vehsRes.status === 'fulfilled' && vehsRes.value.data.success) {
        setVehicles(vehsRes.value.data.vehicles || []);
      }
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
      showToast('Could not fetch live dashboard data. Check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // ── Actions ──
  const handleApproveVendor = async (vendorId, approve) => {
    try {
      const res = await axios.patch(`/api/admin/vendors/${vendorId}/approve`, {
        is_approved: approve ? 1 : 0,
      });
      if (res.data.success) {
        setVendors(prev => prev.map(v => v.id === vendorId ? { ...v, is_approved: approve ? 1 : 0 } : v));
        showToast(`Vendor #${vendorId} ${approve ? 'approved' : 'revoked'}.`);
        fetchDashboardData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating vendor status');
    }
  };

  const handleToggleUserStatus = async (userId, currentActive) => {
    try {
      const newStatus = currentActive ? 0 : 1;
      const res = await axios.patch(`/api/admin/users/${userId}/status`, {
        is_active: newStatus,
      });
      if (res.data.success) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: newStatus } : u));
        showToast(`User status updated to ${newStatus ? 'Active' : 'Suspended'}`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating user status');
    }
  };

  const handlePromoteToAdmin = async (u) => {
    if (!window.confirm(`Promote ${u.name} (${u.email}) to Admin?`)) return;
    try {
      const res = await axios.post('/api/admin/superadmin/admins', { userId: u.id });
      if (res.data.success) {
        setUsers(prev => prev.map(item => item.id === u.id ? { ...item, role: 'admin' } : item));
        showToast(`${u.email} promoted to Admin.`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to promote user.');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await axios.patch(`/api/orders/materials/${orderId}/status`, {
        status: newStatus,
        notes: `Status updated to ${newStatus} by admin.`,
      });
      if (res.data.success) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        showToast(`Order #${orderId} updated to ${newStatus}.`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating order status');
    }
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      const res = await axios.patch(`/api/bookings/vehicles/${bookingId}/status`, {
        status: newStatus,
        note: `Booking updated to ${newStatus} by admin.`,
      });
      if (res.data.success) {
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
        showToast(`Booking #${bookingId} updated to ${newStatus}.`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating booking status');
    }
  };

  const handleDeleteMaterial = async (id, name) => {
    if (!window.confirm(`Remove material "${name}" from platform catalog?`)) return;
    try {
      const res = await axios.delete(`/api/materials/${id}`);
      if (res.data.success) {
        setMaterials(prev => prev.filter(m => m.id !== id));
        showToast('Material listing removed.');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete material');
    }
  };

  const handleDeleteVehicle = async (id, name) => {
    if (!window.confirm(`Remove machinery "${name}" from platform fleet?`)) return;
    try {
      const res = await axios.delete(`/api/vehicles/${id}`);
      if (res.data.success) {
        setVehicles(prev => prev.filter(v => v.id !== id));
        showToast('Machinery listing removed.');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete machinery');
    }
  };

  // ── Derived Data ──
  const pendingVendors = useMemo(() => vendors.filter(v => !v.is_approved), [vendors]);

  const topVendors = useMemo(() => {
    const map = {};
    for (const o of orders) {
      if (o.status === 'cancelled') continue;
      const name = o.vendor_name || 'Unassigned Quarry';
      if (!map[name]) map[name] = { name, revenue: 0, count: 0 };
      map[name].revenue += Number(o.total_amount || 0);
      map[name].count += 1;
    }
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [orders]);

  const filteredVendors = useMemo(() => {
    return vendors.filter(v => {
      if (vendorFilter === 'pending' && v.is_approved) return false;
      if (vendorFilter === 'approved' && !v.is_approved) return false;
      if (vendorSearch.trim()) {
        const q = vendorSearch.toLowerCase();
        const hay = `${v.business_name || ''} ${v.owner_name || ''} ${v.owner_email || ''} ${v.business_address || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vendors, vendorFilter, vendorSearch]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (userSearch.trim()) {
        const q = userSearch.toLowerCase();
        const hay = `${u.name || ''} ${u.email || ''} ${u.phone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, userRoleFilter, userSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        const hay = `${o.order_number || o.id} ${o.customer_name || ''} ${o.vendor_name || ''} ${o.delivery_address || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      return true;
    });
  }, [bookings, bookingStatusFilter]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (catalogType === 'materials') {
      return materials.filter(m => !q || `${m.name} ${m.vendor_name || ''} ${m.category_name || ''}`.toLowerCase().includes(q));
    }
    return vehicles.filter(v => !q || `${v.name} ${v.type || ''} ${v.vendor_name || ''}`.toLowerCase().includes(q));
  }, [catalogType, catalogSearch, materials, vehicles]);

  const totalPlatformGmv = (stats.totalRevenue || 0) + (stats.bookingRevenue || 0);
  const totalOrdersDenom = orders.length || 1;

  return (
    <div className={`page-enter ${styles.page}`}>
      <div className="container">
        {toastMsg && (
          <div className={styles.toast}>
            <span>{toastMsg}</span>
          </div>
        )}

        <header className={styles.header}>
          <div>
            <div className={styles.badgeRow}>
              <span className="badge badge-confirmed">Platform Control Console</span>
              <span className={styles.tag}>
                {user?.role === 'superadmin' ? 'Superadmin Access' : 'GitiBaluwa Administration'}
              </span>
            </div>
            <h1 className={styles.title}>System Overview &amp; Administration</h1>
            <p className={styles.subtitle}>
              Monitor platform GMV, verify quarry merchants, audit orders &amp; machinery hauls, and moderate listings.
            </p>
          </div>
          <button onClick={fetchDashboardData} className="btn btn-ghost btn-sm" title="Refresh Live Data">
            <ArrowsClockwise size={16} /> Refresh
          </button>
        </header>

        {/* Tab Bar */}
        <div className={styles.tabBar} role="tablist">
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'overview' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <ChartBar size={16} /> Overview
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'vendors' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('vendors')}
          >
            <Storefront size={16} /> Vendors ({vendors.length})
            {pendingVendors.length > 0 && <span className={styles.tabPill}>{pendingVendors.length}</span>}
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'users' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={16} /> Users ({users.length})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'orders' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <Package size={16} /> Orders ({orders.length})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'bookings' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <CalendarCheck size={16} /> Bookings ({bookings.length})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'catalog' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('catalog')}
          >
            <Truck size={16} /> Catalog &amp; Fleet
          </button>
        </div>

        {/* ══════════════════ TAB 1: OVERVIEW ══════════════════ */}
        {activeTab === 'overview' && (
          <>
            {pendingVendors.length > 0 && (
              <div className={styles.alertBanner}>
                <div className={styles.alertBannerLeft}>
                  <WarningCircle size={22} color="#B45309" />
                  <div>
                    <strong>{pendingVendors.length} Quarry Merchant(s) Awaiting Verification</strong>
                    <span>Review PAN details and approve suppliers so they can accept site orders.</span>
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => { setVendorFilter('pending'); setActiveTab('vendors'); }}>
                  Review Pending →
                </button>
              </div>
            )}

            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIconWrap}>
                  <CurrencyDollar size={22} color="var(--color-site-green)" />
                </div>
                <div>
                  <span className={styles.statLabel}>Total Platform GMV</span>
                  <div className={styles.statValue}>रू {totalPlatformGmv.toLocaleString()}</div>
                  <span className={styles.statSub}>
                    Materials रू {stats.totalRevenue.toLocaleString()} · Fleet रू {(stats.bookingRevenue || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIconWrap}>
                  <Users size={22} color="var(--color-copper)" />
                </div>
                <div>
                  <span className={styles.statLabel}>Platform Accounts</span>
                  <div className={styles.statValue}>{stats.totalUsers} Users</div>
                  <span className={styles.statSub}>
                    {stats.totalCustomers || users.filter(u => u.role === 'customer').length} customers · {vendors.length} vendors
                  </span>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIconWrap}>
                  <Storefront size={22} color="var(--color-copper)" />
                </div>
                <div>
                  <span className={styles.statLabel}>Quarries &amp; Merchants</span>
                  <div className={styles.statValueCopper}>
                    {stats.approvedVendors} Active ({stats.pendingVendors} Pending)
                  </div>
                  <span className={styles.statSub}>
                    {stats.totalMaterials || materials.length} materials · {stats.totalVehicles || vehicles.length} vehicles
                  </span>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIconWrap}>
                  <Truck size={22} color="var(--color-copper)" />
                </div>
                <div>
                  <span className={styles.statLabel}>Orders &amp; Machinery Hauls</span>
                  <div className={styles.statValue}>{stats.totalOrders + (stats.totalBookings || bookings.length)} Total</div>
                  <span className={styles.statSub}>
                    {stats.totalOrders} material orders · {stats.totalBookings || bookings.length} bookings
                  </span>
                </div>
              </div>
            </div>

            <div className={styles.analyticsGrid}>
              {/* Order Status Breakdown */}
              <div className={styles.panelCard}>
                <div className={styles.panelHead}>
                  <h3>Order Fulfillment Breakdown</h3>
                  <span className={styles.tag}>{orders.length} orders</span>
                </div>
                <div className={styles.pipelineList}>
                  {[
                    { key: 'pending', label: 'Pending', color: '#D97706' },
                    { key: 'confirmed', label: 'Confirmed', color: '#2563EB' },
                    { key: 'dispatched', label: 'Dispatched', color: '#7C3AED' },
                    { key: 'delivered', label: 'Delivered', color: '#15803D' },
                    { key: 'cancelled', label: 'Cancelled', color: '#DC2626' },
                  ].map(item => {
                    const cnt = stats.ordersByStatus?.[item.key] ?? orders.filter(o => o.status === item.key).length;
                    const pct = orders.length ? Math.round((cnt / totalOrdersDenom) * 100) : 0;
                    return (
                      <div key={item.key} className={styles.pipelineRow}>
                        <div className={styles.pipelineLabelRow}>
                          <span>{item.label}</span>
                          <strong>{cnt} ({pct}%)</strong>
                        </div>
                        <div className={styles.progressTrack}>
                          <div className={styles.progressFill} style={{ width: `${pct}%`, background: item.color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top Performing Quarries */}
              <div className={styles.panelCard}>
                <div className={styles.panelHead}>
                  <h3>Top Quarries by Order Volume</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => setActiveTab('vendors')}>
                    All Vendors
                  </button>
                </div>
                {topVendors.length === 0 ? (
                  <p style={{ color: 'var(--color-mist)', fontSize: '14px' }}>
                    No non-cancelled order volume recorded yet.
                  </p>
                ) : (
                  <div className={styles.topList}>
                    {topVendors.map((tv, idx) => (
                      <div key={tv.name} className={styles.topRow}>
                        <div className={styles.topLeft}>
                          <span className={styles.rankBadge}>#{idx + 1}</span>
                          <div>
                            <strong>{tv.name}</strong>
                            <span>{tv.count} order(s)</span>
                          </div>
                        </div>
                        <strong className={styles.topAmount}>रू {tv.revenue.toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Orders */}
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h3>Recent Platform Orders</h3>
                <button className="btn btn-ghost btn-sm" onClick={() => setActiveTab('orders')}>
                  View All Orders →
                </button>
              </div>
              {orders.length === 0 ? (
                <div className={styles.emptyState}>
                  <Package size={40} color="var(--color-mist)" />
                  <p>{loading ? 'Loading recent orders...' : 'No material orders placed yet.'}</p>
                </div>
              ) : (
                <div className={styles.tableCard}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>ORDER ID</th>
                        <th>BUYER</th>
                        <th>SUPPLIER</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                        <th>DATE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 6).map(o => (
                        <tr key={o.id}>
                          <td className={styles.idCell}>
                            <Link to={`/orders/${o.id}`}>#{o.order_number || o.id}</Link>
                          </td>
                          <td><strong>{o.customer_name}</strong></td>
                          <td>{o.vendor_name || 'Unassigned'}</td>
                          <td><strong>रू {Number(o.total_amount).toLocaleString()}</strong></td>
                          <td>
                            <span className={`badge ${
                              o.status === 'delivered' ? 'badge-confirmed' :
                              o.status === 'dispatched' ? 'badge-available' :
                              o.status === 'cancelled' ? 'badge-rejected' : 'badge-pending'
                            }`}>
                              {o.status}
                            </span>
                          </td>
                          <td className={styles.dateCell}>{new Date(o.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {/* ══════════════════ TAB 2: VENDORS MANAGEMENT ══════════════════ */}
        {activeTab === 'vendors' && (
          <section className={styles.section}>
            <div className={styles.filterBar}>
              <div className={styles.searchBox}>
                <MagnifyingGlass size={16} color="var(--color-mist)" />
                <input
                  type="text"
                  placeholder="Search business name, owner, or location..."
                  value={vendorSearch}
                  onChange={e => setVendorSearch(e.target.value)}
                />
              </div>
              <div className={styles.filterPills}>
                {[
                  { key: 'all', label: `All (${vendors.length})` },
                  { key: 'pending', label: `Pending (${pendingVendors.length})` },
                  { key: 'approved', label: `Approved (${vendors.length - pendingVendors.length})` },
                ].map(f => (
                  <button
                    key={f.key}
                    type="button"
                    className={`${styles.filterPill} ${vendorFilter === f.key ? styles.filterPillActive : ''}`}
                    onClick={() => setVendorFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredVendors.length === 0 ? (
              <div className={styles.emptyState}>
                <ShieldCheck size={40} color="var(--color-site-green)" />
                <p>{loading ? 'Loading suppliers from database...' : 'No vendors match this filter.'}</p>
              </div>
            ) : (
              <div className={styles.tableCard}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>BUSINESS / QUARRY NAME</th>
                      <th>OWNER / CONTACT</th>
                      <th>LOCATION</th>
                      <th>STATUS</th>
                      <th style={{ textAlign: 'right' }}>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVendors.map(v => (
                      <tr key={v.id}>
                        <td className={styles.idCell}>#{v.id}</td>
                        <td>
                          <strong>{v.business_name}</strong>
                          <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>PAN: {v.pan_number || 'N/A'}</div>
                        </td>
                        <td>
                          <div>{v.owner_name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{v.owner_phone || v.owner_email}</div>
                        </td>
                        <td>{v.business_address || v.location || 'Pokhara Valley'}</td>
                        <td>
                          {v.is_approved ? (
                            <span className="badge badge-confirmed">Approved</span>
                          ) : (
                            <span className="badge badge-pending">Pending Review</span>
                          )}
                        </td>
                        <td>
                          <div className={styles.actionGroup}>
                            {!v.is_approved ? (
                              <button className="btn btn-primary btn-sm" onClick={() => handleApproveVendor(v.id, true)}>
                                <Check size={14} /> Approve
                              </button>
                            ) : (
                              <button className="btn btn-ghost btn-sm" onClick={() => handleApproveVendor(v.id, false)}>
                                <X size={14} /> Revoke
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* ══════════════════ TAB 3: USERS MANAGEMENT ══════════════════ */}
        {activeTab === 'users' && (
          <section className={styles.section}>
            <div className={styles.filterBar}>
              <div className={styles.searchBox}>
                <MagnifyingGlass size={16} color="var(--color-mist)" />
                <input
                  type="text"
                  placeholder="Search users by name, email, or phone..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                />
              </div>
              <div className={styles.filterPills}>
                {USER_ROLES.map(r => (
                  <button
                    key={r}
                    type="button"
                    className={`${styles.filterPill} ${userRoleFilter === r ? styles.filterPillActive : ''}`}
                    onClick={() => setUserRoleFilter(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.tableCard}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>USER ID</th>
                    <th>FULL NAME</th>
                    <th>EMAIL / PHONE</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id}>
                      <td className={styles.idCell}>#{u.id}</td>
                      <td><strong>{u.name}</strong></td>
                      <td>
                        <div>{u.email}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{u.phone || 'No phone'}</div>
                      </td>
                      <td>
                        <span className="badge badge-available" style={{ textTransform: 'capitalize' }}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        {u.is_active ? (
                          <span className="badge badge-confirmed">Active</span>
                        ) : (
                          <span className="badge badge-rejected">Suspended</span>
                        )}
                      </td>
                      <td>
                        <div className={styles.actionGroup}>
                          {user?.role === 'superadmin' && u.role !== 'admin' && u.role !== 'superadmin' && (
                            <button className="btn btn-ghost btn-sm" onClick={() => handlePromoteToAdmin(u)}>
                              <UserPlus size={15} /> Make Admin
                            </button>
                          )}
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleToggleUserStatus(u.id, u.is_active)}
                          >
                            {u.is_active ? (
                              <ToggleRight size={18} color="var(--color-site-green)" />
                            ) : (
                              <ToggleLeft size={18} color="var(--color-mist)" />
                            )}
                            {u.is_active ? 'Suspend' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ══════════════════ TAB 4: PLATFORM ORDERS ══════════════════ */}
        {activeTab === 'orders' && (
          <section className={styles.section}>
            <div className={styles.filterBar}>
              <div className={styles.searchBox}>
                <MagnifyingGlass size={16} color="var(--color-mist)" />
                <input
                  type="text"
                  placeholder="Search order #, buyer, supplier, or address..."
                  value={orderSearch}
                  onChange={e => setOrderSearch(e.target.value)}
                />
              </div>
              <div className={styles.filterPills}>
                {ORDER_STATUSES.map(st => (
                  <button
                    key={st}
                    type="button"
                    className={`${styles.filterPill} ${orderStatusFilter === st ? styles.filterPillActive : ''}`}
                    onClick={() => setOrderStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className={styles.emptyState}>
                <Package size={40} color="var(--color-mist)" />
                <p>No material orders match this filter.</p>
              </div>
            ) : (
              <div className={styles.tableCard}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>ORDER ID</th>
                      <th>BUYER</th>
                      <th>SUPPLIER</th>
                      <th>AMOUNT</th>
                      <th>PAYMENT</th>
                      <th>STATUS</th>
                      <th>DATE</th>
                      <th style={{ textAlign: 'right' }}>ADMIN ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(o => (
                      <tr key={o.id}>
                        <td className={styles.idCell}>
                          <Link to={`/orders/${o.id}`}>#{o.order_number || o.id}</Link>
                        </td>
                        <td>
                          <strong>{o.customer_name}</strong>
                          <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{o.delivery_address}</div>
                        </td>
                        <td>{o.vendor_name || 'Unassigned'}</td>
                        <td><strong>रू {Number(o.total_amount).toLocaleString()}</strong></td>
                        <td>
                          <span style={{ textTransform: 'uppercase', fontSize: '11px', fontWeight: 600 }}>
                            {o.payment_method || 'COD'}
                          </span>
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
                        <td className={styles.dateCell}>{new Date(o.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className={styles.actionGroup}>
                            {o.status === 'pending' && (
                              <button className="btn btn-primary btn-sm" onClick={() => handleUpdateOrderStatus(o.id, 'confirmed')}>
                                <Check size={14} /> Confirm
                              </button>
                            )}
                            {o.status === 'confirmed' && (
                              <button className="btn btn-primary btn-sm" onClick={() => handleUpdateOrderStatus(o.id, 'dispatched')}>
                                <Truck size={14} /> Dispatch
                              </button>
                            )}
                            {o.status === 'dispatched' && (
                              <button className="btn btn-primary btn-sm" onClick={() => handleUpdateOrderStatus(o.id, 'delivered')}>
                                <CheckCircle size={14} /> Deliver
                              </button>
                            )}
                            {o.status !== 'delivered' && o.status !== 'cancelled' && (
                              <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateOrderStatus(o.id, 'cancelled')}>
                                <X size={14} /> Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* ══════════════════ TAB 5: MACHINERY BOOKINGS ══════════════════ */}
        {activeTab === 'bookings' && (
          <section className={styles.section}>
            <div className={styles.filterBar}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', color: 'var(--teal-deep)' }}>
                Platform Machinery Bookings ({filteredBookings.length})
              </h3>
              <div className={styles.filterPills}>
                {BOOKING_STATUSES.map(st => (
                  <button
                    key={st}
                    type="button"
                    className={`${styles.filterPill} ${bookingStatusFilter === st ? styles.filterPillActive : ''}`}
                    onClick={() => setBookingStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className={styles.emptyState}>
                <CalendarCheck size={40} color="var(--color-mist)" />
                <p>No machinery bookings found.</p>
              </div>
            ) : (
              <div className={styles.tableCard}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>BOOKING</th>
                      <th>MACHINERY</th>
                      <th>CUSTOMER</th>
                      <th>SUPPLIER</th>
                      <th>DATES</th>
                      <th>AMOUNT</th>
                      <th>STATUS</th>
                      <th style={{ textAlign: 'right' }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map(b => (
                      <tr key={b.id}>
                        <td className={styles.idCell}>#{b.booking_code || b.id}</td>
                        <td>
                          <strong>{b.vehicle_name}</strong>
                          <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{b.vehicle_type}</div>
                        </td>
                        <td>
                          <strong>{b.customer_name}</strong>
                          <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{b.delivery_address}</div>
                        </td>
                        <td>{b.vendor_name}</td>
                        <td className={styles.dateCell}>
                          {new Date(b.start_date).toLocaleDateString()} – {new Date(b.end_date).toLocaleDateString()} ({b.total_days}d)
                        </td>
                        <td><strong>रू {Number(b.total_amount).toLocaleString()}</strong></td>
                        <td>
                          <span className={`badge ${
                            b.status === 'completed' ? 'badge-confirmed' :
                            b.status === 'active' || b.status === 'confirmed' ? 'badge-available' :
                            b.status === 'cancelled' ? 'badge-rejected' : 'badge-pending'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionGroup}>
                            {b.status !== 'completed' && b.status !== 'cancelled' && (
                              <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateBookingStatus(b.id, 'cancelled')}>
                                <X size={14} /> Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* ══════════════════ TAB 6: CATALOG & FLEET OVERSIGHT ══════════════════ */}
        {activeTab === 'catalog' && (
          <section className={styles.section}>
            <div className={styles.filterBar}>
              <div className={styles.searchBox}>
                <MagnifyingGlass size={16} color="var(--color-mist)" />
                <input
                  type="text"
                  placeholder={`Search ${catalogType}...`}
                  value={catalogSearch}
                  onChange={e => setCatalogSearch(e.target.value)}
                />
              </div>
              <div className={styles.filterPills}>
                <button
                  type="button"
                  className={`${styles.filterPill} ${catalogType === 'materials' ? styles.filterPillActive : ''}`}
                  onClick={() => setCatalogType('materials')}
                >
                  Materials ({materials.length})
                </button>
                <button
                  type="button"
                  className={`${styles.filterPill} ${catalogType === 'vehicles' ? styles.filterPillActive : ''}`}
                  onClick={() => setCatalogType('vehicles')}
                >
                  Machinery Fleet ({vehicles.length})
                </button>
              </div>
            </div>

            {filteredCatalog.length === 0 ? (
              <div className={styles.emptyState}>
                <Package size={40} color="var(--color-mist)" />
                <p>No {catalogType} found.</p>
              </div>
            ) : catalogType === 'materials' ? (
              <div className={styles.tableCard}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>MATERIAL</th>
                      <th>SUPPLIER</th>
                      <th>CATEGORY</th>
                      <th>PRICE</th>
                      <th>STOCK</th>
                      <th style={{ textAlign: 'right' }}>MODERATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCatalog.map(m => (
                      <tr key={m.id}>
                        <td><strong>{m.name}</strong></td>
                        <td>{m.vendor_name || 'Unknown'}</td>
                        <td>{m.category_name || m.category || 'General'}</td>
                        <td><strong>रू {Number(m.price_per_unit).toLocaleString()}</strong> / {m.unit}</td>
                        <td>{m.stock_quantity}</td>
                        <td>
                          <div className={styles.actionGroup}>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteMaterial(m.id, m.name)}>
                              <Trash size={14} /> Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={styles.tableCard}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>MACHINERY</th>
                      <th>SUPPLIER</th>
                      <th>TYPE</th>
                      <th>DAILY RATE</th>
                      <th>STATUS</th>
                      <th style={{ textAlign: 'right' }}>MODERATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCatalog.map(v => (
                      <tr key={v.id}>
                        <td><strong>{v.name}</strong></td>
                        <td>{v.vendor_name || 'Unknown'}</td>
                        <td>{v.type}</td>
                        <td><strong>रू {Number(v.rate_per_day).toLocaleString()}</strong> / day</td>
                        <td>
                          <span className={`badge ${
                            v.availability_status === 'available' ? 'badge-confirmed' : 'badge-pending'
                          }`}>
                            {v.availability_status}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionGroup}>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteVehicle(v.id, v.name)}>
                              <Trash size={14} /> Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
