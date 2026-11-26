import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  Package,
  Truck,
  Plus,
  Check,
  CheckCircle,
  X,
  ArrowsClockwise,
  Image as ImageIcon,
  PencilSimple,
  Trash,
  UploadSimple,
  CurrencyDollar,
  ClockCountdown,
  WarningCircle,
  ChartBar,
  MagnifyingGlass,
  Wrench,
  CalendarCheck,
} from '@phosphor-icons/react';
import styles from './VendorDashboardPage.module.css';

const EMPTY_MATERIAL_FORM = {
  name: '',
  category_id: '',
  price_per_unit: '',
  unit: 'tipper trip',
  stock_quantity: '50',
  tag: '',
  description: '',
};

const EMPTY_VEHICLE_FORM = {
  name: '',
  type: 'Tipper Truck',
  rate_per_day: '',
  capacity: '',
  driver_included: true,
  availability_status: 'available',
  description: '',
};

const VEHICLE_TYPES = [
  'Tipper Truck',
  'Excavator',
  'Hydraulic Crane',
  'Road Compactor',
  'Concrete Mixer',
  'Backhoe Loader',
];

const ORDER_STATUSES = ['all', 'pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];

export default function VendorDashboardPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  const setActiveTab = (tab) => setSearchParams({ tab });

  const [orders, setOrders] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [materialSearch, setMaterialSearch] = useState('');

  // Add / Edit Material Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_MATERIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Add / Edit Vehicle Modal state
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState(null);
  const [vehicleForm, setVehicleForm] = useState(EMPTY_VEHICLE_FORM);
  const [vehicleImageFile, setVehicleImageFile] = useState(null);
  const [vehicleImagePreview, setVehicleImagePreview] = useState('');
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [vehicleFormError, setVehicleFormError] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const vendorId = user?.vendorProfile?.id;
      const [ordersRes, matsRes, catsRes, bookingsRes, vehiclesRes] = await Promise.allSettled([
        axios.get('/api/orders/materials'),
        axios.get('/api/materials/my'),
        axios.get('/api/materials/categories'),
        axios.get('/api/bookings/vehicles'),
        axios.get(vendorId ? `/api/vehicles?vendor_id=${vendorId}` : '/api/vehicles'),
      ]);

      if (ordersRes.status === 'fulfilled' && ordersRes.value.data.success) {
        setOrders(ordersRes.value.data.orders);
      }
      if (matsRes.status === 'fulfilled' && matsRes.value.data.success) {
        setMaterials(matsRes.value.data.materials);
      }
      if (catsRes.status === 'fulfilled' && catsRes.value.data.success) {
        setCategories(catsRes.value.data.categories);
      }
      if (bookingsRes.status === 'fulfilled' && bookingsRes.value.data.success) {
        setBookings(bookingsRes.value.data.bookings);
      }
      if (vehiclesRes.status === 'fulfilled' && vehiclesRes.value.data.success) {
        const list = vehiclesRes.value.data.vehicles || [];
        setVehicles(vendorId ? list.filter(v => v.vendor_id === vendorId) : list);
      }
    } catch (err) {
      console.error('Error fetching vendor dashboard data:', err);
      showToast('Could not load dashboard data from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user?.vendorProfile?.id]);

  // ── Order Actions ──
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await axios.patch(`/api/orders/materials/${orderId}/status`, {
        status: newStatus,
        notes: `Status updated to ${newStatus} by vendor.`,
      });
      if (res.data.success) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        showToast(`Order #${orderId} marked as ${newStatus}.`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating order status');
    }
  };

  // ── Booking Actions ──
  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      const res = await axios.patch(`/api/bookings/vehicles/${bookingId}/status`, {
        status: newStatus,
        note: `Booking updated to ${newStatus} by vendor.`,
      });
      if (res.data.success) {
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
        showToast(`Booking #${bookingId} marked as ${newStatus}.`);
        fetchDashboardData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating booking status');
    }
  };

  // ── Material CRUD ──
  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_MATERIAL_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setImageFile(null);
    setImagePreview('');
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (mat) => {
    setEditingId(mat.id);
    setForm({
      name: mat.name || '',
      category_id: mat.category_id ? String(mat.category_id) : '',
      price_per_unit: mat.price_per_unit !== undefined ? String(mat.price_per_unit) : '',
      unit: mat.unit || 'tipper trip',
      stock_quantity: mat.stock_quantity !== undefined ? String(mat.stock_quantity) : '50',
      tag: mat.tag || '',
      description: mat.description || '',
    });
    setImageFile(null);
    setImagePreview(mat.image_url || '');
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    if (!saving) setShowModal(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image must be smaller than 5 MB.');
      return;
    }
    setFormError('');
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.price_per_unit) {
      setFormError('Material name and price per unit are required.');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      if (form.category_id) fd.append('category_id', form.category_id);
      fd.append('price_per_unit', form.price_per_unit);
      fd.append('unit', form.unit.trim() || 'unit');
      fd.append('stock_quantity', form.stock_quantity || '50');
      if (form.tag.trim()) fd.append('tag', form.tag.trim());
      fd.append('description', form.description.trim());
      if (imageFile) fd.append('image', imageFile);

      if (editingId) {
        const res = await axios.put(`/api/materials/${editingId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data.success) {
          if (res.data.material) {
            setMaterials(prev => prev.map(m => m.id === editingId ? res.data.material : m));
          } else {
            fetchDashboardData();
          }
          showToast('Material listing updated!');
          setShowModal(false);
        }
      } else {
        const res = await axios.post('/api/materials', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data.success) {
          if (res.data.material) {
            setMaterials(prev => [res.data.material, ...prev]);
          } else {
            fetchDashboardData();
          }
          showToast('New material listed!');
          setShowModal(false);
        }
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save material listing.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMaterial = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from your listings?`)) return;
    try {
      const res = await axios.delete(`/api/materials/${id}`);
      if (res.data.success) {
        setMaterials(prev => prev.filter(m => m.id !== id));
        showToast('Material listing deleted.');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete material.');
    }
  };

  // ── Vehicle CRUD ──
  const openAddVehicleModal = () => {
    setEditingVehicleId(null);
    setVehicleForm(EMPTY_VEHICLE_FORM);
    setVehicleImageFile(null);
    setVehicleImagePreview('');
    setVehicleFormError('');
    setShowVehicleModal(true);
  };

  const openEditVehicleModal = (veh) => {
    setEditingVehicleId(veh.id);
    setVehicleForm({
      name: veh.name || '',
      type: veh.type || 'Tipper Truck',
      rate_per_day: veh.rate_per_day !== undefined ? String(veh.rate_per_day) : '',
      capacity: veh.capacity || '',
      driver_included: Boolean(veh.driver_included),
      availability_status: veh.availability_status || 'available',
      description: veh.description || '',
    });
    setVehicleImageFile(null);
    setVehicleImagePreview(veh.image_url || '');
    setVehicleFormError('');
    setShowVehicleModal(true);
  };

  const handleVehicleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setVehicleFormError('Image must be smaller than 5 MB.');
      return;
    }
    setVehicleFormError('');
    setVehicleImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setVehicleImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveVehicle = async (e) => {
    e.preventDefault();
    setVehicleFormError('');
    if (!vehicleForm.name.trim() || !vehicleForm.rate_per_day || !vehicleForm.type) {
      setVehicleFormError('Vehicle name, type, and daily rate are required.');
      return;
    }
    setSavingVehicle(true);
    try {
      const fd = new FormData();
      fd.append('name', vehicleForm.name.trim());
      fd.append('type', vehicleForm.type);
      fd.append('rate_per_day', vehicleForm.rate_per_day);
      if (vehicleForm.capacity.trim()) fd.append('capacity', vehicleForm.capacity.trim());
      fd.append('driver_included', vehicleForm.driver_included ? '1' : '0');
      fd.append('availability_status', vehicleForm.availability_status);
      fd.append('description', vehicleForm.description.trim());
      if (vehicleImageFile) fd.append('image', vehicleImageFile);

      if (editingVehicleId) {
        const res = await axios.put(`/api/vehicles/${editingVehicleId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data.success) {
          showToast('Machinery unit updated!');
          setShowVehicleModal(false);
          fetchDashboardData();
        }
      } else {
        const res = await axios.post('/api/vehicles', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data.success) {
          showToast('Machinery unit added to fleet!');
          setShowVehicleModal(false);
          fetchDashboardData();
        }
      }
    } catch (err) {
      setVehicleFormError(err.response?.data?.message || 'Failed to save machinery unit.');
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleToggleVehicleAvailability = async (veh) => {
    const nextStatus = veh.availability_status === 'available' ? 'maintenance' : 'available';
    try {
      const res = await axios.put(`/api/vehicles/${veh.id}`, { availability_status: nextStatus });
      if (res.data.success) {
        setVehicles(prev => prev.map(v => v.id === veh.id ? { ...v, availability_status: nextStatus } : v));
        showToast(`${veh.name} marked as ${nextStatus}.`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update vehicle status.');
    }
  };

  const handleDeleteVehicle = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from your machinery fleet?`)) return;
    try {
      const res = await axios.delete(`/api/vehicles/${id}`);
      if (res.data.success) {
        setVehicles(prev => prev.filter(v => v.id !== id));
        showToast('Machinery unit removed.');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete machinery unit.');
    }
  };

  // ── Derived Analytics ──
  const stats = useMemo(() => {
    const materialRevenue = orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const bookingRevenue = bookings
      .filter(b => b.status !== 'cancelled')
      .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);

    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'confirmed').length;
    const pendingBookings = bookings.filter(b => b.status === 'pending' || b.status === 'confirmed').length;
    const deliveredOrders = orders.filter(o => o.status === 'delivered').length;
    const lowStock = materials.filter(m => Number(m.stock_quantity) <= 10);
    const availableVehicles = vehicles.filter(v => v.availability_status === 'available').length;

    const statusCounts = {
      pending: orders.filter(o => o.status === 'pending').length,
      confirmed: orders.filter(o => o.status === 'confirmed').length,
      dispatched: orders.filter(o => o.status === 'dispatched').length,
      delivered: deliveredOrders,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
    };

    return {
      totalRevenue: materialRevenue + bookingRevenue,
      materialRevenue,
      bookingRevenue,
      pendingOrders,
      pendingBookings,
      deliveredOrders,
      lowStock,
      availableVehicles,
      statusCounts,
    };
  }, [orders, bookings, materials, vehicles]);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        const hay = `${o.order_number || o.id} ${o.customer_name || ''} ${o.delivery_address || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const filteredMaterials = useMemo(() => {
    if (!materialSearch.trim()) return materials;
    const q = materialSearch.toLowerCase();
    return materials.filter(m =>
      `${m.name} ${m.category_name || ''} ${m.tag || ''}`.toLowerCase().includes(q)
    );
  }, [materials, materialSearch]);

  const totalOrderCount = orders.length || 1;

  return (
    <div className={`page-enter ${styles.page}`}>
      <div className="container">
        {toast && <div className={styles.toast}>{toast}</div>}

        {/* Header */}
        <header className={styles.header}>
          <div>
            <div className={styles.badgeRow}>
              <span className="badge badge-available">Quarry Yard Dispatch Online</span>
              <span className={styles.yardId}>
                {user?.vendorProfile?.business_name || 'Merchant Dispatch Console'}
              </span>
            </div>
            <h1 className={styles.title}>Quarry &amp; Fleet Merchant Portal</h1>
            <p className={styles.subtitle}>
              Track quarry revenue, fulfill site requisitions, manage material stock, and dispatch heavy machinery.
            </p>
          </div>

          <div className={styles.headerActions}>
            <button onClick={fetchDashboardData} className="btn btn-ghost btn-sm" title="Refresh">
              <ArrowsClockwise size={16} /> Refresh
            </button>
            <button onClick={openAddModal} className="btn btn-primary btn-sm">
              <Plus size={16} /> Add Material
            </button>
            <button onClick={openAddVehicleModal} className="btn btn-ghost btn-sm">
              <Truck size={16} /> Add Machinery
            </button>
          </div>
        </header>

        {/* Portal Tab Bar */}
        <div className={styles.tabBar} role="tablist">
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'overview' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <ChartBar size={16} /> Overview &amp; Stats
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'orders' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <Package size={16} /> Material Orders
            {stats.pendingOrders > 0 && <span className={styles.tabPill}>{stats.pendingOrders}</span>}
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'materials' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('materials')}
          >
            <ImageIcon size={16} /> Material Inventory ({materials.length})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'fleet' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('fleet')}
          >
            <Truck size={16} /> Fleet &amp; Bookings ({vehicles.length})
            {stats.pendingBookings > 0 && <span className={styles.tabPill}>{stats.pendingBookings}</span>}
          </button>
        </div>

        {/* ══════════════════ TAB 1: OVERVIEW & STATS ══════════════════ */}
        {activeTab === 'overview' && (
          <>
            <div className={styles.statsGrid4}>
              <div className={styles.statCard}>
                <div className={styles.statTop}>
                  <span className={styles.statLabel}>Total Merchant Revenue</span>
                  <CurrencyDollar size={20} color="var(--color-site-green)" />
                </div>
                <div className={styles.statNum}>रू {stats.totalRevenue.toLocaleString()}</div>
                <span className={styles.statSub}>
                  Materials: रू {stats.materialRevenue.toLocaleString()} · Fleet: रू {stats.bookingRevenue.toLocaleString()}
                </span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statTop}>
                  <span className={styles.statLabel}>Action Required</span>
                  <ClockCountdown size={20} color="var(--accent)" />
                </div>
                <div className={styles.statNumCopper}>
                  {stats.pendingOrders + stats.pendingBookings} Pending
                </div>
                <span className={styles.statSub}>
                  {stats.pendingOrders} material orders · {stats.pendingBookings} machinery bookings
                </span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statTop}>
                  <span className={styles.statLabel}>Active Material Listings</span>
                  <Package size={20} color="var(--teal-deep)" />
                </div>
                <div className={styles.statNum}>{materials.length} Products</div>
                <span className={styles.statSub}>
                  {stats.lowStock.length > 0
                    ? `${stats.lowStock.length} low-stock alert(s)`
                    : 'All stock levels healthy'}
                </span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statTop}>
                  <span className={styles.statLabel}>Machinery Fleet</span>
                  <Truck size={20} color="var(--teal-deep)" />
                </div>
                <div className={styles.statNum}>{vehicles.length} Units</div>
                <span className={styles.statSub}>
                  {stats.availableVehicles} available · {vehicles.length - stats.availableVehicles} busy/maint.
                </span>
              </div>
            </div>

            <div className={styles.analyticsGrid}>
              {/* Order Fulfillment Pipeline */}
              <div className={styles.panelCard}>
                <div className={styles.panelHead}>
                  <h3>Order Fulfillment Pipeline</h3>
                  <span className={styles.subHint}>{orders.length} total orders</span>
                </div>
                <div className={styles.pipelineList}>
                  {[
                    { key: 'pending', label: 'Pending Confirmation', color: '#D97706' },
                    { key: 'confirmed', label: 'Confirmed (Loading)', color: '#2563EB' },
                    { key: 'dispatched', label: 'Dispatched / In Transit', color: '#7C3AED' },
                    { key: 'delivered', label: 'Delivered to Site', color: '#15803D' },
                    { key: 'cancelled', label: 'Cancelled', color: '#DC2626' },
                  ].map(item => {
                    const cnt = stats.statusCounts[item.key] || 0;
                    const pct = orders.length ? Math.round((cnt / totalOrderCount) * 100) : 0;
                    return (
                      <div key={item.key} className={styles.pipelineRow}>
                        <div className={styles.pipelineLabelRow}>
                          <span>{item.label}</span>
                          <strong>{cnt} ({pct}%)</strong>
                        </div>
                        <div className={styles.progressTrack}>
                          <div
                            className={styles.progressFill}
                            style={{ width: `${pct}%`, background: item.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Low Stock & Fleet Alerts */}
              <div className={styles.panelCard}>
                <div className={styles.panelHead}>
                  <h3>Inventory &amp; Yard Alerts</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => setActiveTab('materials')}>
                    Manage Stock
                  </button>
                </div>

                {stats.lowStock.length === 0 ? (
                  <div className={styles.healthyBox}>
                    <CheckCircle size={28} color="var(--color-site-green)" />
                    <div>
                      <strong>All materials well stocked</strong>
                      <p>No items are below the 10-unit threshold.</p>
                    </div>
                  </div>
                ) : (
                  <div className={styles.alertList}>
                    {stats.lowStock.slice(0, 4).map(m => (
                      <div key={m.id} className={styles.alertItem}>
                        <div className={styles.alertInfo}>
                          <WarningCircle size={18} color="#D97706" />
                          <div>
                            <strong>{m.name}</strong>
                            <span>Only {m.stock_quantity} {m.unit} left</span>
                          </div>
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(m)}>
                          Restock
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className={styles.quickActionRow}>
                  <button className="btn btn-primary btn-sm" onClick={() => setActiveTab('orders')}>
                    Review Incoming Orders ({stats.pendingOrders})
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setActiveTab('fleet')}>
                    Manage Fleet ({vehicles.length})
                  </button>
                </div>
              </div>
            </div>

            {/* Recent Orders Snapshot */}
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h3>Recent Incoming Requisitions</h3>
                <button className="btn btn-ghost btn-sm" onClick={() => setActiveTab('orders')}>
                  View All Orders →
                </button>
              </div>
              {orders.length === 0 ? (
                <div className={styles.emptyBox}>
                  <Package size={36} color="var(--color-mist)" />
                  <p style={{ marginTop: '10px', color: 'var(--color-mist)' }}>
                    {loading ? 'Fetching incoming requisitions...' : 'No incoming material orders yet.'}
                  </p>
                </div>
              ) : (
                <div className={styles.tableCard}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>ORDER</th>
                        <th>BUYER</th>
                        <th>DELIVERY SITE</th>
                        <th>TOTAL</th>
                        <th>STATUS</th>
                        <th style={{ textAlign: 'right' }}>QUICK ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map(order => (
                        <tr key={order.id}>
                          <td className={styles.orderId}>
                            <Link to={`/orders/${order.id}`}>#{order.order_number || order.id}</Link>
                          </td>
                          <td><strong>{order.customer_name || 'Buyer'}</strong></td>
                          <td>{order.delivery_address}</td>
                          <td className={styles.priceCell}>रू {Number(order.total_amount).toLocaleString()}</td>
                          <td>
                            <span className={`badge ${
                              order.status === 'delivered' ? 'badge-confirmed' :
                              order.status === 'dispatched' ? 'badge-available' :
                              order.status === 'cancelled' ? 'badge-rejected' : 'badge-pending'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td>
                            <div className={styles.actionBtns}>
                              {order.status === 'pending' && (
                                <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(order.id, 'confirmed')}>
                                  <Check size={14} /> Confirm
                                </button>
                              )}
                              {order.status === 'confirmed' && (
                                <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(order.id, 'dispatched')}>
                                  <Truck size={14} /> Dispatch
                                </button>
                              )}
                              {order.status === 'dispatched' && (
                                <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(order.id, 'delivered')}>
                                  <CheckCircle size={14} /> Deliver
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
          </>
        )}

        {/* ══════════════════ TAB 2: INCOMING ORDERS ══════════════════ */}
        {activeTab === 'orders' && (
          <section className={styles.section}>
            <div className={styles.filterBar}>
              <div className={styles.searchBox}>
                <MagnifyingGlass size={16} color="var(--color-mist)" />
                <input
                  type="text"
                  placeholder="Search order #, buyer, or delivery address..."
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
              <div className={styles.emptyBox}>
                <Package size={40} color="var(--color-mist)" />
                <p style={{ marginTop: '12px', color: 'var(--color-mist)' }}>
                  {loading ? 'Fetching incoming requisitions...' : 'No orders match the current filter.'}
                </p>
              </div>
            ) : (
              <div className={styles.tableCard}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>ORDER ID</th>
                      <th>BUYER / JOB-SITE</th>
                      <th>DELIVERY SITE</th>
                      <th>TOTAL</th>
                      <th>STATUS</th>
                      <th style={{ textAlign: 'right' }}>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr key={order.id}>
                        <td className={styles.orderId}>
                          <Link to={`/orders/${order.id}`}>#{order.order_number || order.id}</Link>
                        </td>
                        <td>
                          <strong>{order.customer_name || 'Buyer'}</strong>
                          <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>
                            {order.customer_phone || ''}
                          </div>
                        </td>
                        <td>
                          <div>{order.delivery_address}</div>
                          <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>
                            {new Date(order.created_at).toLocaleString()}
                          </div>
                        </td>
                        <td className={styles.priceCell}>
                          रू {Number(order.total_amount).toLocaleString()}
                        </td>
                        <td>
                          <span className={`badge ${
                            order.status === 'delivered' ? 'badge-confirmed' :
                            order.status === 'dispatched' ? 'badge-available' :
                            order.status === 'cancelled' ? 'badge-rejected' : 'badge-pending'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionBtns}>
                            {order.status === 'pending' && (
                              <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(order.id, 'confirmed')}>
                                <Check size={14} /> Confirm
                              </button>
                            )}
                            {order.status === 'confirmed' && (
                              <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(order.id, 'dispatched')}>
                                <Truck size={14} /> Dispatch
                              </button>
                            )}
                            {order.status === 'dispatched' && (
                              <button className="btn btn-primary btn-sm" onClick={() => handleUpdateStatus(order.id, 'delivered')}>
                                <CheckCircle size={14} /> Deliver
                              </button>
                            )}
                            {order.status !== 'delivered' && order.status !== 'cancelled' && (
                              <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateStatus(order.id, 'cancelled')}>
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

        {/* ══════════════════ TAB 3: MATERIAL INVENTORY ══════════════════ */}
        {activeTab === 'materials' && (
          <section className={styles.section}>
            <div className={styles.filterBar}>
              <div className={styles.searchBox}>
                <MagnifyingGlass size={16} color="var(--color-mist)" />
                <input
                  type="text"
                  placeholder="Search your material listings..."
                  value={materialSearch}
                  onChange={e => setMaterialSearch(e.target.value)}
                />
              </div>
              <button onClick={openAddModal} className="btn btn-primary btn-sm">
                <Plus size={14} /> Upload New Product
              </button>
            </div>

            {filteredMaterials.length === 0 ? (
              <div className={styles.emptyBox}>
                <ImageIcon size={40} color="var(--color-mist)" />
                <p style={{ marginTop: '12px', color: 'var(--color-mist)' }}>
                  {loading ? 'Loading your material listings...' : 'No products found. Click "Add Material" to upload a product.'}
                </p>
              </div>
            ) : (
              <div className={styles.tableCard}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>PRODUCT</th>
                      <th>CATEGORY</th>
                      <th>PRICE</th>
                      <th>STOCK</th>
                      <th style={{ textAlign: 'right' }}>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMaterials.map(mat => (
                      <tr key={mat.id}>
                        <td>
                          <div className={styles.productCell}>
                            {mat.image_url ? (
                              <img src={mat.image_url} alt={mat.name} className={styles.productThumb} />
                            ) : (
                              <div className={styles.productThumbPlaceholder}>
                                <ImageIcon size={20} color="var(--color-mist)" />
                              </div>
                            )}
                            <div>
                              <strong>{mat.name}</strong>
                              {mat.tag && <div className={styles.productTag}>{mat.tag}</div>}
                            </div>
                          </div>
                        </td>
                        <td>{mat.category_name || 'Uncategorized'}</td>
                        <td className={styles.priceCell}>
                          रू {Number(mat.price_per_unit).toLocaleString()}{' '}
                          <span style={{ fontWeight: 400, fontSize: 12, color: 'var(--color-mist)' }}>
                            / {mat.unit}
                          </span>
                        </td>
                        <td>
                          <span className={Number(mat.stock_quantity) <= 10 ? styles.lowStockBadge : ''}>
                            {mat.stock_quantity}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionBtns}>
                            <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(mat)}>
                              <PencilSimple size={14} /> Edit
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteMaterial(mat.id, mat.name)}>
                              <Trash size={14} />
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

        {/* ══════════════════ TAB 4: FLEET & BOOKINGS ══════════════════ */}
        {activeTab === 'fleet' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
            {/* Fleet Management */}
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h3>My Machinery Fleet ({vehicles.length})</h3>
                <button onClick={openAddVehicleModal} className="btn btn-primary btn-sm">
                  <Plus size={14} /> Add Machinery Unit
                </button>
              </div>

              {vehicles.length === 0 ? (
                <div className={styles.emptyBox}>
                  <Truck size={40} color="var(--color-mist)" />
                  <p style={{ marginTop: '12px', color: 'var(--color-mist)' }}>
                    No machinery units listed yet. Add your tippers, excavators, or cranes to accept bookings.
                  </p>
                </div>
              ) : (
                <div className={styles.tableCard}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>VEHICLE / UNIT</th>
                        <th>TYPE &amp; CAPACITY</th>
                        <th>DAILY RATE</th>
                        <th>STATUS</th>
                        <th style={{ textAlign: 'right' }}>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vehicles.map(veh => (
                        <tr key={veh.id}>
                          <td>
                            <div className={styles.productCell}>
                              {veh.image_url ? (
                                <img src={veh.image_url} alt={veh.name} className={styles.productThumb} />
                              ) : (
                                <div className={styles.productThumbPlaceholder}>
                                  <Truck size={20} color="var(--color-mist)" />
                                </div>
                              )}
                              <div>
                                <strong>{veh.name}</strong>
                                <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>
                                  {veh.driver_included ? 'Driver included' : 'Self-operated'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div>{veh.type}</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{veh.capacity || 'Standard'}</div>
                          </td>
                          <td className={styles.priceCell}>
                            रू {Number(veh.rate_per_day).toLocaleString()} / day
                          </td>
                          <td>
                            <span className={`badge ${
                              veh.availability_status === 'available' ? 'badge-confirmed' :
                              veh.availability_status === 'booked' ? 'badge-available' : 'badge-pending'
                            }`}>
                              {veh.availability_status}
                            </span>
                          </td>
                          <td>
                            <div className={styles.actionBtns}>
                              <button
                                className="btn btn-ghost btn-sm"
                                onClick={() => handleToggleVehicleAvailability(veh)}
                                title="Toggle Available / Maintenance"
                              >
                                <Wrench size={14} />
                                {veh.availability_status === 'available' ? 'Maintenance' : 'Set Available'}
                              </button>
                              <button className="btn btn-ghost btn-sm" onClick={() => openEditVehicleModal(veh)}>
                                <PencilSimple size={14} /> Edit
                              </button>
                              <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteVehicle(veh.id, veh.name)}>
                                <Trash size={14} />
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

            {/* Incoming Machinery Bookings */}
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h3>Incoming Machinery Bookings ({bookings.length})</h3>
                <span className={styles.subHint}>Confirm, activate, or complete site rentals</span>
              </div>

              {bookings.length === 0 ? (
                <div className={styles.emptyBox}>
                  <CalendarCheck size={40} color="var(--color-mist)" />
                  <p style={{ marginTop: '12px', color: 'var(--color-mist)' }}>
                    No machinery bookings received yet.
                  </p>
                </div>
              ) : (
                <div className={styles.tableCard}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>BOOKING</th>
                        <th>MACHINERY</th>
                        <th>CUSTOMER &amp; SITE</th>
                        <th>DATES</th>
                        <th>TOTAL</th>
                        <th>STATUS</th>
                        <th style={{ textAlign: 'right' }}>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map(b => (
                        <tr key={b.id}>
                          <td className={styles.orderId}>#{b.booking_code || b.id}</td>
                          <td>
                            <strong>{b.vehicle_name}</strong>
                            <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{b.vehicle_type}</div>
                          </td>
                          <td>
                            <strong>{b.customer_name}</strong>
                            <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{b.delivery_address}</div>
                          </td>
                          <td>
                            <div>{new Date(b.start_date).toLocaleDateString()} – {new Date(b.end_date).toLocaleDateString()}</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-mist)' }}>{b.total_days} day(s)</div>
                          </td>
                          <td className={styles.priceCell}>रू {Number(b.total_amount).toLocaleString()}</td>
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
                            <div className={styles.actionBtns}>
                              {b.status === 'pending' && (
                                <button className="btn btn-primary btn-sm" onClick={() => handleUpdateBookingStatus(b.id, 'confirmed')}>
                                  <Check size={14} /> Confirm
                                </button>
                              )}
                              {b.status === 'confirmed' && (
                                <button className="btn btn-primary btn-sm" onClick={() => handleUpdateBookingStatus(b.id, 'active')}>
                                  <Truck size={14} /> Start Job
                                </button>
                              )}
                              {b.status === 'active' && (
                                <button className="btn btn-primary btn-sm" onClick={() => handleUpdateBookingStatus(b.id, 'completed')}>
                                  <CheckCircle size={14} /> Complete
                                </button>
                              )}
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
          </div>
        )}
      </div>

      {/* Add / Edit Material Modal */}
      {showModal && (
        <div className={styles.modalBackdrop} onClick={closeModal}>
          <div className={styles.modalCard} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{editingId ? 'Edit Material Listing' : 'Add Material Listing'}</h2>
              <button type="button" className={styles.modalClose} onClick={closeModal} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            {formError && <div className={styles.formError}>{formError}</div>}

            <form onSubmit={handleSaveMaterial} className={styles.modalForm}>
              <div className={styles.formGroup}>
                <label>Product Photo</label>
                <label className={styles.uploadBox}>
                  {imagePreview ? (
                    <div className={styles.previewWrap}>
                      <img src={imagePreview} alt="Product preview" className={styles.previewImg} />
                      <span className={styles.changePhotoHint}>Click to change picture</span>
                    </div>
                  ) : (
                    <div className={styles.uploadPlaceholder}>
                      <UploadSimple size={28} color="var(--accent)" />
                      <span>Click to upload product picture</span>
                      <small>JPG, PNG, WEBP or SVG (max 5 MB)</small>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/svg+xml"
                    onChange={handleImageChange}
                    className={styles.fileInput}
                  />
                </label>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Material Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Washed River Sand (Baluwa)"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Category</label>
                  <select
                    value={form.category_id}
                    onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                  >
                    <option value="">Select category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Price per Unit (NPR) *</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    placeholder="3200"
                    value={form.price_per_unit}
                    onChange={e => setForm(f => ({ ...f, price_per_unit: e.target.value }))}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Unit</label>
                  <input
                    type="text"
                    placeholder="tipper trip, bag (50kg), kg"
                    value={form.unit}
                    onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock_quantity}
                    onChange={e => setForm(f => ({ ...f, stock_quantity: e.target.value }))}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Quality Badge / Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. NS Certified, Silt Free"
                    value={form.tag}
                    onChange={e => setForm(f => ({ ...f, tag: e.target.value }))}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe grading, quarry source, or delivery notes..."
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>

              <div className={styles.modalActions}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={closeModal} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Machinery Modal */}
      {showVehicleModal && (
        <div className={styles.modalBackdrop} onClick={() => !savingVehicle && setShowVehicleModal(false)}>
          <div className={styles.modalCard} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{editingVehicleId ? 'Edit Machinery Unit' : 'Add Machinery Unit'}</h2>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => !savingVehicle && setShowVehicleModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {vehicleFormError && <div className={styles.formError}>{vehicleFormError}</div>}

            <form onSubmit={handleSaveVehicle} className={styles.modalForm}>
              <div className={styles.formGroup}>
                <label>Machinery Photo</label>
                <label className={styles.uploadBox}>
                  {vehicleImagePreview ? (
                    <div className={styles.previewWrap}>
                      <img src={vehicleImagePreview} alt="Machinery preview" className={styles.previewImg} />
                      <span className={styles.changePhotoHint}>Click to change picture</span>
                    </div>
                  ) : (
                    <div className={styles.uploadPlaceholder}>
                      <UploadSimple size={28} color="var(--accent)" />
                      <span>Click to upload machinery photo</span>
                      <small>JPG, PNG, WEBP or SVG (max 5 MB)</small>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/svg+xml"
                    onChange={handleVehicleImageChange}
                    className={styles.fileInput}
                  />
                </label>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Unit Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TATA Prima 10-Wheeler Tipper"
                    value={vehicleForm.name}
                    onChange={e => setVehicleForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Machinery Type *</label>
                  <select
                    value={vehicleForm.type}
                    onChange={e => setVehicleForm(f => ({ ...f, type: e.target.value }))}
                  >
                    {VEHICLE_TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Daily Rate (NPR) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="12000"
                    value={vehicleForm.rate_per_day}
                    onChange={e => setVehicleForm(f => ({ ...f, rate_per_day: e.target.value }))}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Capacity / Spec</label>
                  <input
                    type="text"
                    placeholder="e.g. 16 Ton / 20 Ton"
                    value={vehicleForm.capacity}
                    onChange={e => setVehicleForm(f => ({ ...f, capacity: e.target.value }))}
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Availability</label>
                  <select
                    value={vehicleForm.availability_status}
                    onChange={e => setVehicleForm(f => ({ ...f, availability_status: e.target.value }))}
                  >
                    <option value="available">Available</option>
                    <option value="booked">Booked</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                <div className={styles.formGroup} style={{ justifyContent: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '20px' }}>
                    <input
                      type="checkbox"
                      checked={vehicleForm.driver_included}
                      onChange={e => setVehicleForm(f => ({ ...f, driver_included: e.target.checked }))}
                    />
                    Operator / Driver Included
                  </label>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe model year, fuel terms, or operating area..."
                  value={vehicleForm.description}
                  onChange={e => setVehicleForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>

              <div className={styles.modalActions}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowVehicleModal(false)} disabled={savingVehicle}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingVehicle}>
                  {savingVehicle ? 'Saving...' : editingVehicleId ? 'Save Changes' : 'Add to Fleet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
