import { useState, useEffect } from 'react';
//import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { useNavigate } from "react-router-dom";

// import {
//   dashboardSummary, ordersData, inventoryData,
//   dailySales, monthlySales, yearlySales, adminMenuItems,
// } from '../data/adminData';
//  import {
//   getDashboardSummary,
//   getOrders,
//   getInventory,
//   getMenuItems
// } from "../api/adminapi"; 

import {
  getDashboardToday,
  getDashboardWeek,

  getAdminOrders,
  updateAdminOrderStatus,

  getTopItems,
  getCategoryRevenue,

  getKitchenOrders,
  updateKitchenStatus,

  getSalesToday,
  getSalesWeek,
  getSalesMonth,
  getSalesTopItems,
  getSalesCategories,

  getAllMenus,
  addMenu,
  updateMenu,
  deleteMenu,
  toggleAvailability,

  getAllInventory,
  createInventory,
  updateInventory,
  deleteInventory,
  getInventorySummary,

  logoutAdmin,
  getStoredUser
} from "../api/adminapi";
import styles from '../styles/AdminDashboard.module.css';



// ── Mini Bar Chart (pure SVG, zero deps) ─────────────────────────────────────
// function BarChart({ data, valueKey, labelKey, color = 'var(--primary)' }) {
//   const max = Math.max(...data.map(d => d[valueKey]), 1);
//   const W = 460, H = 110, PAD = 24;
//   const barW = Math.min(30, (W - PAD * 2) / data.length - 6);
//   const toX = i => PAD + i * ((W - PAD * 2) / (data.length - 1 || 1));
//   return (
//     <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '110px' }}>
//       {data.map((d, i) => {
//         const bh = ((d[valueKey] / max) * (H - PAD * 2));
//         const bx = toX(i) - barW / 2;
//         return (
//           <g key={i}>
//             <rect x={bx} y={H - PAD - bh} width={barW} height={bh} rx="4" fill={color} opacity="0.82" />
//             <text x={toX(i)} y={H - 4} textAnchor="middle" fontSize="9" fill="var(--muted)">{d[labelKey]}</text>
//           </g>
//         );
//       })}
//     </svg>
//   );
// }

function BarChart({
                    data = [],
                    valueKey,
                    labelKey,
                    color = 'var(--primary)'
                  }) {
  const safeData = Array.isArray(data) ? data : [];

  if (safeData.length === 0) {
    return (
        <div
            style={{
              height: '110px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0.6
            }}
        >
          No data available
        </div>
    );
  }

  const max = Math.max(
      ...safeData.map(d => Number(d[valueKey] || 0)),
      1
  );

  const W = 460;
  const H = 110;
  const PAD = 24;

  const barW = Math.min(
      30,
      (W - PAD * 2) / safeData.length - 6
  );

  const toX = i =>
      PAD +
      i * ((W - PAD * 2) / Math.max(safeData.length - 1, 1));

  return (
      <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{
            width: '100%',
            height: '110px'
          }}
      >
        {safeData.map((d, i) => {
          const value = Number(d[valueKey] || 0);

          const bh =
              (value / max) *
              (H - PAD * 2);

          const bx = toX(i) - barW / 2;

          return (
              <g key={i}>
                <rect
                    x={bx}
                    y={H - PAD - bh}
                    width={barW}
                    height={bh}
                    rx="4"
                    fill={color}
                    opacity="0.82"
                />

                <text
                    x={toX(i)}
                    y={H - 4}
                    textAnchor="middle"
                    fontSize="9"
                    fill="var(--muted)"
                >
                  {d[labelKey] || '-'}
                </text>
              </g>
          );
        })}
      </svg>
  );
}

// ── DASHBOARD TAB ─────────────────────────────────────────────────────────────
function DashboardTab({ summary }) {
  summary = summary || {
    totalOrdersToday: 0,
    totalAmountToday: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    avgOrderValue: 0,
  };

  const fmt = n => n >= 1000 ? `₹${(n / 1000).toFixed(1)}k` : `₹${n}`;
  const cards = [
    { label: 'Total Orders Today', value: summary.totalOrdersToday, icon: '📋', grad: 'linear-gradient(135deg,#FF6B35,#FF8C5A)', sub: `${summary.completedOrders} completed` },
    { label: 'Total Amount Today', value: fmt(summary.totalAmountToday), icon: '💰', grad: 'linear-gradient(135deg,#2EC4B6,#4DD6CA)', sub: `Avg ₹${summary.avgOrderValue.toFixed(0)} / order` },
    { label: 'Pending Orders', value: summary.pendingOrders, icon: '⏳', grad: 'linear-gradient(135deg,#F59E0B,#FCD34D)', sub: 'Awaiting kitchen' },
    { label: 'Cancelled Today', value: summary.cancelledOrders, icon: '✕', grad: 'linear-gradient(135deg,#EF4444,#F87171)', sub: 'Review needed' },
  ];
  const hourly = [
    { h: '8AM', v: 3 }, { h: '9AM', v: 7 }, { h: '10AM', v: 12 }, { h: '11AM', v: 9 }, { h: '12PM', v: 18 },
    { h: '1PM', v: 22 }, { h: '2PM', v: 15 }, { h: '3PM', v: 8 }, { h: '4PM', v: 5 }, { h: '5PM', v: 11 }, { h: '6PM', v: 14 }, { h: '7PM', v: 19 },
  ];
  const revenue = [
    { h: '8AM', v: 821 }, { h: '9AM', v: 1245 }, { h: '10AM', v: 1820 }, { h: '11AM', v: 1050 }, { h: '12PM', v: 2100 },
    { h: '1PM', v: 2700 }, { h: '2PM', v: 1600 }, { h: '3PM', v: 900 }, { h: '4PM', v: 600 }, { h: '5PM', v: 1200 }, { h: '6PM', v: 1500 }, { h: '7PM', v: 2200 },
  ];
  const statusPct = [
    {
      status: 'completed',
      count: summary.completedOrders,
      color: 'var(--success)'
    },
    {
      status: 'preparing',
      count: 1,
      color: 'var(--primary)'
    },
    {
      status: 'pending',
      count: summary.pendingOrders,
      color: 'var(--warning)'
    },
    {
      status: 'cancelled',
      count: summary.cancelledOrders,
      color: 'var(--danger)'
    },
  ];
  return (
      <div className={styles.dashContent}>
        <div className={styles.heroGrid}>
          {cards.map((c, i) => (
              <div key={i} className={styles.heroCard} style={{ '--hg': c.grad }}>
                <div className={styles.heroIcon}>{c.icon}</div>
                <div className={styles.heroVal}>{c.value}</div>
                <div className={styles.heroLabel}>{c.label}</div>
                <div className={styles.heroSub}>{c.sub}</div>
              </div>
          ))}
        </div>
        <div className={styles.chartRow}>
          <div className={styles.ChartCard}>
            <div className={styles.chartHead}><span className={styles.chartTitle}>📊 Hourly Orders — Today</span></div>
            <BarChart data={hourly} valueKey="v" labelKey="h" color="var(--primary)" />
          </div>
          <div className={styles.chartCard}>
            <div className={styles.chartHead}><span className={styles.chartTitle}>💹 Revenue Today (₹)</span></div>
            <BarChart data={revenue} valueKey="v" labelKey="h" color="var(--secondary)" />
          </div>
        </div>
        <div className={styles.statusRow}>
          {statusPct.map((s, i) => (
              <div key={i} className={styles.statusTile}>
                <StatusBadge status={s.status} />
                <div className={styles.statusCount}>{s.count}</div>
                <div className={styles.statusBar}>
                  <div className={styles.statusFill} style={{
                    width: `${Math.round(
                        (s.count / Math.max(summary.totalOrdersToday, 1)) * 100
                    )}%`, background: s.color
                  }} />
                </div>
                <div className={styles.statusPct}>{Math.round(
                    (s.count / Math.max(summary.totalOrdersToday, 1)) * 100
                )}%</div>
              </div>
          ))}
        </div>
      </div>
  );
}

// ── ORDER MANAGEMENT TAB ──────────────────────────────────────────────────────
// Status display mapping: backend enum → friendly label
const STATUS_LABELS = {
  PENDING_PAYMENT: 'Pending',
  PLACED: 'Confirmed',
  PREPARING: 'Preparing',
  READY: 'Ready',
  SERVED: 'Completed',
  CANCELLED: 'Cancelled',
};

// Status filter options (using backend enum values)
const STATUS_FILTERS = [
  { key: 'all', label: 'All Status' },
  { key: 'PENDING_PAYMENT', label: 'Pending' },
  { key: 'PLACED', label: 'Confirmed' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'READY', label: 'Ready' },
  { key: 'SERVED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

// Type display: backend enum → friendly label
const TYPE_LABELS = { DINE_IN: 'Dine In', TAKE_AWAY: 'Take Away' };

// Payment status display
const PAY_LABELS = { PENDING: 'Pending', SUCCESS: 'Paid', FAILED: 'Failed', CANCELLED: 'Cancelled', REFUNDED: 'Refunded' };
const PAY_ICONS  = { PENDING: '⏳', SUCCESS: '✓', FAILED: '✕', CANCELLED: '✕', REFUNDED: '↩' };

function OrdersTab({ orders, onStatusChange }) {
  const [filter, setFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = orders.filter(o => {
    if (filter !== 'all' && o.orderStatus !== filter) return false;
    if (typeFilter !== 'all' && o.orderType !== typeFilter) return false;
    if (search && !String(o.orderId).includes(search)) return false;
    return true;
  });

  const fmtDate = dt => {
    if (!dt) return '—';
    return new Date(dt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  return (
      <div>
        <div className={styles.filterBar}>
          <input className={styles.searchInput} placeholder="🔍  Search Order ID…" value={search} onChange={e => setSearch(e.target.value)} />
          <div className={styles.filterGroup}>
            {STATUS_FILTERS.map(s => (
                <button key={s.key} className={`${styles.filterBtn} ${filter === s.key ? styles.filterActive : ''}`} onClick={() => setFilter(s.key)}>
                  {s.label}
                </button>
            ))}
          </div>

          <div className={styles.filterGroup}>
            {[
              { key: 'all', label: 'All Types' },
              { key: 'DINE_IN', label: 'Dine In' },
              { key: 'TAKE_AWAY', label: 'Take Away' },
            ].map(t => (
                <button key={t.key} className={`${styles.filterBtn} ${typeFilter === t.key ? styles.filterActive : ''}`} onClick={() => setTypeFilter(t.key)}>
                  {t.label}
                </button>
            ))}
          </div>
        </div>
        <div className={styles.tableCard}>
          <div className={styles.tableHeader}>
            <h2 className={styles.tableTitle}>Order Management</h2>
            <span className={styles.tableCount}>{filtered.length} orders</span>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr>
                <th>Order ID</th><th>Date & Time</th><th>Status</th>
                <th>Type</th><th>Payment Status</th><th>Amount</th><th>Action</th>
              </tr></thead>
              <tbody>
              {filtered.map(o => (
                  <tr key={o.orderId}>
                    <td className={styles.orderId}>{o.orderId}</td>
                    {/* <td><span className={styles.dailyNo}>#{o.dailyOrderNumber || 0}</span></td> */}
                    <td className={styles.time}>{fmtDate(o.orderDateTime)}</td>
                    <td><StatusBadge status={o.orderStatus} /></td>
                    <td><span className={`${styles.typePill} ${o.orderType === 'DINE_IN' ? styles.dineIn : styles.takeAway}`}>{o.orderType === 'DINE_IN' ? '🍽️' : '📦'} {TYPE_LABELS[o.orderType] || o.orderType}</span></td>
                    <td><span className={`${styles.payStatus}`}>{PAY_ICONS[o.paymentStatus] || '⏳'} {PAY_LABELS[o.paymentStatus] || o.paymentStatus}</span></td>
                    <td>₹{Number(o.totalAmount || 0).toFixed(2)}</td>
                    <td>
                      <select className={styles.statusSelect} value={o.orderStatus} onChange={e => onStatusChange(o.orderId, e.target.value)}>
                        {[
                          { val: 'PLACED', label: 'Confirmed' },
                          { val: 'PREPARING', label: 'Preparing' },
                          { val: 'READY', label: 'Ready' },
                          { val: 'SERVED', label: 'Completed' },
                          { val: 'CANCELLED', label: 'Cancelled' },
                        ].map(s => <option key={s.val} value={s.val}>{s.label}</option>)}
                      </select>
                    </td>
                  </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  );
}

// ── INVENTORY TAB ─────────────────────────────────────────────────────────────
function InventoryTab({ items, setInventory }) {
  const { addToast } = useToast();

  const [catFilter, setCatFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    itemName: '',
    category: 'VEGETABLE',
    unitType: 'KG',
    pricePerUnit: '',
    availableStock: '',
  });

  const cats = ['all', ...new Set(items.map(i => i.category))];
  const filtered = catFilter === 'all' ? items : items.filter(i => i.category === catFilter);
  const stockLevel = s => {
    const n = parseFloat(s);
    return n <= 5 ? 'critical' : n <= 15 ? 'low' : 'ok';
  };

  const refreshInventory = async () => {
    const updated = await getAllInventory();
    setInventory(updated);
  };

  const handleAddInventory = async () => {
    try {
      await createInventory({
        itemName: form.itemName,
        category: form.category,
        unitType: form.unitType,
        pricePerUnit: Number(form.pricePerUnit),
        availableStock: Number(form.availableStock),
        receivedDate: new Date().toISOString().split('T')[0],
      });
      await refreshInventory();
      setShowForm(false);
      addToast('Inventory added', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to add inventory', 'error');
    }
  };

  const handleEditClick = (item) => {
    setIsEditing(true);
    setEditId(item.inventoryId);
    setForm({
      itemName: item.itemName,
      category: item.category,
      unitType: item.unitType,
      pricePerUnit: item.pricePerUnit,
      availableStock: item.availableStock,
    });
    setShowForm(true);
  };

  const handleUpdateInventory = async () => {
    try {
      await updateInventory(editId, {
        itemName: form.itemName,
        category: form.category,
        unitType: form.unitType,
        pricePerUnit: Number(form.pricePerUnit),
        availableStock: Number(form.availableStock),
        receivedDate: new Date().toISOString().split('T')[0],
      });
      await refreshInventory();
      setShowForm(false);
      addToast('Inventory updated', 'success');
    } catch (err) {
      console.error(err);
      addToast('Update failed', 'error');
    }
  };

  const handleDeleteInventory = async (id) => {
    if (!window.confirm('Delete this inventory item?')) return;
    try {
      await deleteInventory(id);
      await refreshInventory();
      addToast('Inventory deleted', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to delete inventory', 'error');
    }
  };


  return (
      <div>
        <div className={styles.filterBar}>
          <div className={styles.filterGroup}>
            {cats.map(c => (
                <button key={c} className={`${styles.filterBtn} ${catFilter === c ? styles.filterActive : ''}`} onClick={() => setCatFilter(c)}>
                  {c === 'all' ? 'All Categories' : c}
                </button>
            ))}
          </div>
        </div>
        <div className={styles.tableCard}>
          {/* <div className={styles.tableHeader}>
          <h2 className={styles.tableTitle}>Inventory Dashboard</h2>
          <span className={styles.tableCount}>{filtered.length} items</span>
        </div> */}
          <div className={styles.tableHeader}>
            <h2 className={styles.tableTitle}>Inventory Dashboard</h2>

            <div style={{ display: "flex", gap: "10px" }}>
            <span className={styles.tableCount}>
              {filtered.length} items
            </span>

              <button
                  className={styles.addBtn}
                  onClick={() => {
                    setShowForm(true);
                    setIsEditing(false);
                    setForm({ itemName: '', category: 'VEGETABLE', unitType: 'KG', pricePerUnit: '', availableStock: '' });
                  }}
              >
                + Add Inventory
              </button>
            </div>
          </div>
          {showForm && (
              <div className={styles.modalOverlay}>
                <div className={styles.addForm}>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h3 style={{ margin: 0 }}>
                      {isEditing ? "Edit Inventory" : "Add Inventory"}
                    </h3>
                    <button
                      style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--muted)' }}
                      onClick={() => setShowForm(false)}
                    >&times;</button>
                  </div>

                  <input
                      placeholder="Item Name"
                      value={form.itemName}
                      onChange={(e) =>
                          setForm({ ...form, itemName: e.target.value })
                      }
                  />

                  <select
                      value={form.category}
                      onChange={(e) =>
                          setForm({ ...form, category: e.target.value })
                      }
                  >
                    <option value="VEGETABLE">VEGETABLE</option>
                    <option value="FRUIT">FRUIT</option>
                    <option value="DAIRY">DAIRY</option>
                    <option value="GRAINS">GRAINS</option>
                    <option value="PULSES">PULSES</option>
                    <option value="SPICES">SPICES</option>
                    <option value="OIL">OIL</option>
                    <option value="BEVERAGE">BEVERAGE</option>
                    <option value="MEAT">MEAT</option>
                    <option value="SEAFOOD">SEAFOOD</option>
                    <option value="BAKERY">BAKERY</option>
                    <option value="FROZEN_FOOD">FROZEN FOOD</option>
                    <option value="PACKAGING">PACKAGING</option>
                    <option value="CLEANING_SUPPLIES">CLEANING SUPPLIES</option>
                    <option value="OTHER">OTHER</option>
                  </select>

                  <select
                      value={form.unitType}
                      onChange={(e) =>
                          setForm({ ...form, unitType: e.target.value })
                      }
                  >
                    <option value="KG">KG</option>
                    <option value="GRAM">GRAM</option>
                    <option value="LTR">LTR</option>
                    <option value="ML">ML</option>
                    <option value="PCS">PCS</option>
                    <option value="PACK">PACK</option>
                    <option value="BOX">BOX</option>
                    <option value="BOTTLE">BOTTLE</option>
                    <option value="TRAY">TRAY</option>
                  </select>

                  <input
                      type="number"
                      placeholder="Price per Unit"
                      value={form.pricePerUnit}
                      onChange={(e) =>
                          setForm({ ...form, pricePerUnit: e.target.value })
                      }
                  />

                  <input
                      type="number"
                      placeholder="Available Stock"
                      value={form.availableStock}
                      onChange={(e) =>
                          setForm({ ...form, availableStock: e.target.value })
                      }
                  />

                  <button
                      className={styles.submitBtn}
                      onClick={
                        isEditing
                            ? handleUpdateInventory
                            : handleAddInventory
                      }
                  >
                    {isEditing ? "💾 Update" : "✓ Add"}
                  </button>

                </div>
              </div>
          )}
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr>
                <th>Item Name</th><th>Category</th><th>Unit</th>
                <th>Price/Unit</th><th>Available Stock</th><th>Actions</th>
              </tr></thead>
              <tbody>
              {filtered.map(item => (
                  <tr key={item.inventoryId}>
                    <td className={styles.itemName}>{item.itemName}</td>
                    <td><span className={styles.catBadge}>{item.category}</span></td>
                    <td className={styles.muted}>{item.unitType}</td>
                    <td className={styles.total}>₹{item.pricePerUnit}</td>
                    <td>
                      <div className={styles.stockWrap}>
                      <span className={`${styles.stockVal} ${styles[stockLevel(item.availableStock)]}`}>
                        {item.availableStock} {item.unitType}
                      </span>
                        {stockLevel(item.availableStock) === 'critical' && <span className={styles.stockAlert}>⚠ Critical</span>}
                        {stockLevel(item.availableStock) === 'low' && <span className={styles.stockWarn}>↓ Low</span>}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>

                        <button
                            className={styles.editBtn}
                            onClick={() => handleEditClick(item)}
                        >
                          ✏ Edit
                        </button>

                        <button
                            className={styles.deleteBtn}
                            onClick={() =>
                                handleDeleteInventory(item.inventoryId)
                            }
                        >
                          🗑 Delete
                        </button>

                      </div>
                    </td>
                  </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  );
}

// ── SALES TAB ─────────────────────────────────────────────────────────────────
// function SalesTab() {
//   const [period, setPeriod] = useState('daily');
//   const datasets = { daily: dailySales, monthly: monthlySales, yearly: yearlySales };
//   const data = datasets[period];
//   const totalRevenue = data.reduce((s,d)=>s+d.revenue,0);
//   const totalOrders  = data.reduce((s,d)=>s+d.orders,0);
//   const avgOrder = totalOrders>0?(totalRevenue/totalOrders).toFixed(0):0;
//   const fmtMoney = n => n>=100000?`₹${(n/100000).toFixed(1)}L`:n>=1000?`₹${(n/1000).toFixed(1)}k`:`₹${n}`;
//   return (
//     <div className={styles.dashContent}>
//       <div className={styles.periodFilter}>
//         {[['daily','📅 Day Wise'],['monthly','📆 Monthly'],['yearly','📊 Yearly']].map(([k,l])=>(
//           <button key={k} className={`${styles.periodBtn} ${period===k?styles.periodActive:''}`} onClick={()=>setPeriod(k)}>{l}</button>
//         ))}
//       </div>
//       <div className={styles.salesKpi}>
//         <div className={styles.kpiCard}><div className={styles.kpiIcon}>💰</div><div className={styles.kpiVal}>{fmtMoney(totalRevenue)}</div><div className={styles.kpiLabel}>Total Revenue</div></div>
//         <div className={styles.kpiCard}><div className={styles.kpiIcon}>📋</div><div className={styles.kpiVal}>{totalOrders.toLocaleString()}</div><div className={styles.kpiLabel}>Total Orders</div></div>
//         <div className={styles.kpiCard}><div className={styles.kpiIcon}>📈</div><div className={styles.kpiVal}>₹{Number(avgOrder).toLocaleString()}</div><div className={styles.kpiLabel}>Avg Order Value</div></div>
//       </div>
//       <div className={styles.chartRow}>
//         <div className={styles.chartCard} style={{flex:2}}>
//           <div className={styles.chartHead}><span className={styles.chartTitle}>💰 Revenue ({period})</span></div>
//           <BarChart data={data} valueKey="revenue" labelKey="label" color="var(--primary)" />
//         </div>
//         <div className={styles.chartCard} style={{flex:1}}>
//           <div className={styles.chartHead}><span className={styles.chartTitle}>📋 Orders ({period})</span></div>
//           <BarChart data={data} valueKey="orders" labelKey="label" color="var(--secondary)" />
//         </div>
//       </div>
//       <div className={styles.tableCard}>
//         <div className={styles.tableHeader}>
//           <h2 className={styles.tableTitle}>Sales Breakdown</h2>
//           <span className={styles.tableCount}>{period}</span>
//         </div>
//         <div className={styles.tableWrap}>
//           <table className={styles.table}>
//             <thead><tr><th>Period</th><th>Revenue</th><th>Orders</th><th>Avg Value</th><th>Revenue Bar</th></tr></thead>
//             <tbody>
//               {data.map((d,i)=>(
//                 <tr key={i}>
//                   <td className={styles.itemName}>{d.label}</td>
//                   <td className={styles.total}>{fmtMoney(d.revenue)}</td>
//                   <td>{d.orders}</td>
//                   <td>₹{Math.round(d.revenue/d.orders)}</td>
//                   <td><div className={styles.barWrap}><div className={styles.bar} style={{width:`${(d.revenue/Math.max(...data.map(x=>x.revenue)))*100}%`}}/></div></td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// }
function SalesTab({ salesToday, salesWeekData, salesMonthData }) {
  const [period, setPeriod] = useState('daily');

  const datasets = {
    daily: Array.isArray(salesToday) ? salesToday : [],
    monthly: Array.isArray(salesMonthData) ? salesMonthData : [],
    yearly: Array.isArray(salesWeekData) ? salesWeekData : [],
  };

  const data = datasets[period] || [];

  const totalRevenue = data.reduce(
      (s, d) => s + (d.revenue || 0),
      0
  );

  const totalOrders = data.reduce(
      (s, d) => s + (d.orders || 0),
      0
  );

  const avgOrder =
      totalOrders > 0
          ? (totalRevenue / totalOrders).toFixed(0)
          : 0;

  const fmtMoney = n =>
      n >= 100000
          ? `₹${(n / 100000).toFixed(1)}L`
          : n >= 1000
              ? `₹${(n / 1000).toFixed(1)}k`
              : `₹${n}`;

  return (
      <div className={styles.dashContent}>
        <div className={styles.periodFilter}>
          {[
            ['daily', '📅 Day Wise'],
            ['monthly', '📆 Monthly'],
            ['yearly', '📊 Yearly']
          ].map(([k, l]) => (
              <button
                  key={k}
                  className={`${styles.periodBtn} ${period === k ? styles.periodActive : ''
                  }`}
                  onClick={() => setPeriod(k)}
              >
                {l}
              </button>
          ))}
        </div>

        <div className={styles.salesKpi}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon}>💰</div>
            <div className={styles.kpiVal}>{fmtMoney(totalRevenue)}</div>
            <div className={styles.kpiLabel}>Total Revenue</div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon}>📋</div>
            <div className={styles.kpiVal}>
              {totalOrders.toLocaleString()}
            </div>
            <div className={styles.kpiLabel}>Total Orders</div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon}>📈</div>
            <div className={styles.kpiVal}>
              ₹{Number(avgOrder).toLocaleString()}
            </div>
            <div className={styles.kpiLabel}>Avg Order Value</div>
          </div>
        </div>

        <div className={styles.chartRow}>
          <div className={styles.chartCard} style={{ flex: 2 }}>
            <div className={styles.chartHead}>
            <span className={styles.chartTitle}>
              💰 Revenue ({period})
            </span>
            </div>

            <BarChart
                data={data}
                valueKey="revenue"
                labelKey="label"
                color="var(--primary)"
            />
          </div>

          <div className={styles.chartCard} style={{ flex: 1 }}>
            <div className={styles.chartHead}>
            <span className={styles.chartTitle}>
              📋 Orders ({period})
            </span>
            </div>

            <BarChart
                data={data}
                valueKey="orders"
                labelKey="label"
                color="var(--secondary)"
            />
          </div>
        </div>

        <div className={styles.tableCard}>
          <div className={styles.tableHeader}>
            <h2 className={styles.tableTitle}>Sales Breakdown</h2>
            <span className={styles.tableCount}>{period}</span>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
              <tr>
                <th>Period</th>
                <th>Revenue</th>
                <th>Orders</th>
                <th>Avg Value</th>
                <th>Revenue Bar</th>
              </tr>
              </thead>

              <tbody>
              {data.map((d, i) => (
                  <tr key={i}>
                    <td className={styles.itemName}>
                      {d.label || d.date || d.month || '-'}
                    </td>

                    <td className={styles.total}>
                      {fmtMoney(d.revenue || 0)}
                    </td>

                    <td>{d.orders || 0}</td>

                    <td>
                      ₹
                      {Math.round(
                          (d.revenue || 0) /
                          Math.max(d.orders || 1, 1)
                      )}
                    </td>

                    <td>
                      <div className={styles.barWrap}>
                        <div
                            className={styles.bar}
                            style={{
                              width: `${((d.revenue || 0) /
                                  Math.max(
                                      ...data.map(
                                          x => x.revenue || 0
                                      ),
                                      1
                                  )) *
                              100
                              }%`
                            }}
                        />
                      </div>
                    </td>
                  </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  );
}
// ── MENU TAB ──────────────────────────────────────────────────────────────────
function MenuTab({ menuItems, setMenuItems }) {
  const { addToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  // const [form, setForm] = useState({ name: '', category: 'Breakfast', price: '', description: '', veg: true, image: '' });
  const [form, setForm] = useState({
    name: '',
    category: 'BREAKFAST',
    price: '',
    description: '',
    veg: true,
    image: ''
  });

  const cats = ['BREAKFAST',
    'SNACKS',
    'DRINKS',
    'MEALS',
    'DESSERT'];
  // const handleToggle = id => {
  //   setMenuItems(prev=>prev.map(m=>m.id===id?{...m,available:!m.available}:m));
  //   const item = menuItems.find(m=>m.id===id);
  //   addToast(`${item.name} marked as ${item.available?'unavailable':'available'}`, 'info');
  // };
  // const handleDelete = id => {
  //   const item = menuItems.find(m=>m.id===id);
  //   setMenuItems(prev=>prev.filter(m=>m.id!==id));
  //   addToast(`${item.name} removed from menu`, 'error');
  // };
  // const handleAdd = () => {
  //   if (!form.name||!form.price){addToast('Name and price are required','error');return;}
  //   const newItem = {...form,id:`m${Date.now()}`,price:parseFloat(form.price),available:true};
  //   setMenuItems(prev=>[...prev,newItem]);
  //   setForm({name:'',category:'Breakfast',price:'',description:'',veg:true,image:''});
  //   setShowForm(false);
  //   addToast(`${newItem.name} added!`, 'success');
  // };

  const handleEdit = (item) => {
    setForm({
      name: item.itemName || '',
      category: item.category || 'BREAKFAST',
      price: item.price || '',
      description: item.description || '',
      veg: true,
      image: item.imagePath || ''
    });

    setEditingId(item.menuId);
    setIsEditing(true);
    setShowForm(true);
  };

  //   const handleAdd = async () => {
  // if (!form.name || !form.price) {
  // addToast('Name and price are required', 'error');
  // return;
  // }

  // try {
  // await addMenu({
  // itemName: form.name,
  // description: form.description,
  // price: parseFloat(form.price),
  // category: form.category,
  // available: true,
  // imagePath: form.image
  // });

  // const menus = await getAllMenus();

  // setMenuItems(menus);

  // setForm({
  //   name: '',
  //   category: 'Breakfast',
  //   price: '',
  //   description: '',
  //   veg: true,
  //   image: ''
  // });

  // setShowForm(false);

  // addToast(`${form.name} added!`, 'success');

  // } catch (err) {
  // console.error(err);
  // addToast('Failed to add menu item', 'error');
  // }
  // };
  const handleAdd = async () => {
    if (!form.name || !form.price) {
      addToast('Name and price are required', 'error');
      return;
    }

    try {
      const payload = {
        itemName: form.name,
        description: form.description,
        price: parseFloat(form.price),
        category: form.category,
        available: true,
        imagePath: form.image
      };

      if (isEditing) {
        await updateMenu(editingId, payload);

        addToast(
            `${form.name} updated successfully`,
            'success'
        );
      } else {
        await addMenu(payload);

        addToast(
            `${form.name} added successfully`,
            'success'
        );
      }

      const menus = await getAllMenus();

      setMenuItems(menus);

      setForm({
        name: '',
        category: 'BREAKFAST',
        price: '',
        description: '',
        veg: true,
        image: ''
      });

      setEditingId(null);
      setIsEditing(false);
      setShowForm(false);

    } catch (err) {
      console.error(err);
      addToast(
          isEditing
              ? 'Failed to update menu item'
              : 'Failed to add menu item',
          'error'
      );
    }
  };
  const handleDelete = async (menuId) => {
    try {
      const item = menuItems.find(
          m => m.menuId === menuId
      );

      await deleteMenu(menuId);

      const menus = await getAllMenus();

      setMenuItems(menus);

      addToast(
          `${item?.itemName || 'Menu Item'} removed from menu`,
          'error'
      );

    } catch (err) {
      console.error(err);
      addToast('Delete failed', 'error');
    }
  };

  const handleToggle = async (item) => {
    try {
      await toggleAvailability(
          item.menuId,
          !item.available
      );

      const menus = await getAllMenus();

      setMenuItems(menus);

      addToast(
          `${item.itemName} marked as ${item.available
              ? 'unavailable'
              : 'available'
          }`,
          'info'
      );

    } catch (err) {
      console.error(err);
      addToast('Update failed', 'error');
    }
  };

  //   const handleAdd = async () => {
  // try {
  // console.log("Sending menu item:", {
  // itemName: form.name,
  // description: form.description,
  // price: Number(form.price),
  // category: form.category,
  // available: true,
  // imagePath: form.image
  // });

  // ```
  // const response = await addMenu({
  //   itemName: form.name,
  //   description: form.description,
  //   price: Number(form.price),
  //   category: form.category,
  //   available: true,
  //   imagePath: form.image
  // });

  // console.log("Add Menu Response:", response);

  // const menus = await getAllMenus();

  // console.log("Menus after refresh:", menus);

  // setMenuItems(menus);

  // setForm({
  //   name: '',
  //   category: 'Breakfast',
  //   price: '',
  //   description: '',
  //   veg: true,
  //   image: ''
  // });

  // setShowForm(false);

  // addToast("Menu item added", "success");
  // ```

  // } catch (err) {
  // console.error("ADD MENU ERROR:", err);
  // addToast("Failed to add menu", "error");
  // }
  // };


  //   const handleDelete = async (id) => {
  //     try {
  //       await deleteMenu(id);

  //       const menus = await getAllMenus();
  //       setMenuItems(menus);

  //       addToast("Menu item deleted", "success");
  //     } catch (err) {
  //       addToast("Delete failed", "error");
  //     }
  //   };

  //   const handleToggle = async (item) => {
  //     try {
  //       await toggleAvailability(
  //         item.itemName,
  //         !item.available
  //       );

  //       const menus = await getAllMenus();
  //       setMenuItems(menus);

  //       addToast("Availability updated", "success");
  //     } catch (err) {
  //       addToast("Update failed", "error");
  //     }
  //   };

  return (
      <div className={styles.dashContent}>
        <div className={styles.menuTopBar}>
          <span className={styles.chartTitle}>🍽️ Menu Items ({menuItems.length})</span>
          <button className={styles.addBtn} onClick={() => setShowForm(v => !v)}>{showForm ? '✕ Cancel' : '+ Add Item'}</button>
        </div>
        {showForm && (
            <div
                className={styles.modalOverlay}
                onClick={() => {
                  setShowForm(false);
                  setIsEditing(false);
                  setEditingId(null);
                }}
            >
              <div
                  className={styles.addForm}
                  onClick={(e) => e.stopPropagation()}
              >
                {/* <h3 className={styles.formTitle}>Add New Menu Item</h3> */}
                <h3 className={styles.formTitle}>
                  {isEditing
                      ? 'Edit Menu Item'
                      : 'Add New Menu Item'}
                </h3>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}><label>Item Name *</label><input className={styles.formInput} placeholder="e.g. Paneer Butter Masala" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                  <div className={styles.formGroup}><label>Category</label><select className={styles.formInput} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{cats.map(c => <option key={c}>{c}</option>)}</select></div>
                  <div className={styles.formGroup}><label>Price (₹) *</label><input className={styles.formInput} type="number" placeholder="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></div>
                  <div className={styles.formGroup}><label>Type</label><select className={styles.formInput} value={form.veg ? 'veg' : 'non-veg'} onChange={e => setForm({ ...form, veg: e.target.value === 'veg' })}><option value="veg">🟢 Veg</option><option value="non-veg">🔴 Non-Veg</option></select></div>
                  <div className={styles.formGroup} style={{ gridColumn: '1/-1' }}><label>Image URL</label><input className={styles.formInput} placeholder="https://..." value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} /></div>
                  <div className={styles.formGroup} style={{ gridColumn: '1/-1' }}><label>Description</label><input className={styles.formInput} placeholder="Short description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
                </div>
                {/* <button className={styles.submitBtn} onClick={handleAdd}>✓ Add to Menu</button> */}
                <button
                    className={styles.submitBtn}
                    onClick={handleAdd}
                >
                  {isEditing
                      ? '💾 Update Item'
                      : '✓ Add to Menu'}
                </button>
              </div>
            </div>
        )}
        <div className={styles.menuGrid}>
          {menuItems.map(item => (
              <div key={item.menuId} className={`${styles.menuCard} ${!item.available ? styles.menuUnavailable : ''}`}>
                {item.imagePath && (
                    <img
                        src={item.imagePath}
                        alt={item.itemName}
                        className={styles.menuImg}
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                    />
                )}
                {/* {item.image && <img src={item.image} alt={item.name} className={styles.menuImg} onError={e => { e.target.style.display = 'none'; }} />} */}
                <div className={styles.menuBody}>
                  <div className={styles.menuTop}>
                    <span className={styles.menuName}>{item.itemName}</span>
                    <span>{item.veg ? '🔴' : '🟢'}</span>
                  </div>
                  <span className={styles.menuCat}>{item.category}</span>
                  <div className={styles.menuPrice}>₹{item.price}</div>
                  {item.description && <p className={styles.menuDesc}>{item.description}</p>}
                  <div className={styles.menuActions}>
                    <label className={styles.toggle}>
                      <input
                          type="checkbox"
                          checked={item.available}
                          onChange={() => handleToggle(item)}
                      />
                      {/* <input type="checkbox" checked={item.available} onChange={() => handleToggle(item.id)} /> */}
                      <span className={styles.slider} />
                      <span className={styles.toggleLabel}>{item.available ? 'Available' : 'Unavailable'}</span>
                    </label>
                    <div className={styles.menuButtons}>
                      <button
                          className={styles.editBtn}
                          onClick={() => handleEdit(item)}
                      >
                        ✏️ Edit
                      </button>

                      <button
                          className={styles.deleteBtn}
                          onClick={() => handleDelete(item.menuId)}
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
          ))}
        </div>
      </div>
  );
}

// ── KITCHEN DISPLAY TAB ───────────────────────────────────────────────────────
function KitchenTab() {
  const [kitchenOrders, setKitchenOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());
  const { addToast } = useToast();

  const loadOrders = async () => {
    try {
      const data = await getKitchenOrders();
      setKitchenOrders(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const poll = setInterval(loadOrders, 10000);
    const clock = setInterval(() => setNow(new Date()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(clock);
    };
  }, []);

  const handleStatusChangeLocal = async (id, status) => {
    try {
      await updateKitchenStatus(id, status);
      addToast(`Order #${id} status updated to ${status}`, 'success');
      loadOrders();
    } catch (err) {
      console.error(err);
      addToast('Failed to update status', 'error');
    }
  };

  const COLS = [
    { key: 'PLACED', label: 'New Orders', icon: '🔔', color: 'var(--warning)' },
    { key: 'PREPARING', label: 'Preparing', icon: '🔥', color: 'var(--primary)' },
    { key: 'READY', label: 'Ready', icon: '✅', color: 'var(--secondary)' },
    { key: 'SERVED', label: 'Completed', icon: '★', color: 'var(--success)' },
  ];
  
  const NEXT = { PLACED: 'PREPARING', PREPARING: 'READY', READY: 'SERVED' };
  const NEXT_LABEL = { PREPARING: '▶ Start', READY: '✓ Ready', SERVED: '★ Done' };

  const elapsed = dt => {
    if (!dt) return '—';
    const diff = Math.floor((now - new Date(dt)) / 60000);
    return diff < 1 ? 'Just now' : diff === 1 ? '1 min ago' : `${diff} min ago`;
  };

  if (loading) {
    return (
      <div className={styles.kitchenWrap}>
        <div className={styles.kitchenEmpty}>Loading kitchen orders...</div>
      </div>
    );
  }

  return (
      <div className={styles.kitchenWrap}>
        <div className={styles.kitchenHeader}>
          <div className={styles.kitchenClock}>{now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
          <div className={styles.kitchenStats}>
            {COLS.slice(0, 3).map(col => (
                <div key={col.key} className={styles.kitchenStat}>
                  <span className={styles.kitchenStatVal} style={{ color: col.color }}>{kitchenOrders.filter(o => o.orderStatus === col.key).length}</span>
                  <span className={styles.kitchenStatLabel}>{col.label}</span>
                </div>
            ))}
          </div>
        </div>
        <div className={styles.kitchenBoard}>
          {COLS.map(col => {
            const colOrders = kitchenOrders.filter(o => o.orderStatus === col.key);
            return (
                <div key={col.key} className={styles.kitchenCol}>
                  <div className={styles.kitchenColHead} style={{ '--kc': col.color }}>
                    <span>{col.icon}</span><span>{col.label}</span>
                    <span className={styles.kitchenColCount}>{colOrders.length}</span>
                  </div>
                  <div className={styles.kitchenCards}>
                    {colOrders.length === 0 ? (
                        <div className={styles.kitchenEmpty}>No orders</div>
                    ) : colOrders.map(o => (
                        <div key={o.orderId} className={styles.kitchenCard} style={{ '--ka': col.color }}>
                          <div className={styles.kitchenCardTop}>
                            <span className={styles.kitchenOrderId}>#{o.dailyOrderNumber || 0} — {String(o.orderId).slice(-3)}</span>
                            <span className={`${styles.typePill} ${o.orderType === 'DINE_IN' ? styles.dineIn : styles.takeAway}`} style={{ fontSize: '0.7rem' }}>
                              {o.orderType === 'DINE_IN' ? '🍽️ Dine In' : '📦 Take Away'}
                            </span>
                          </div>
                          <div className={styles.kitchenItemList}>
                            {(o.items || []).map((item, i) => (
                                <div key={i} className={styles.kitchenItem}>
                                  <span className={styles.kitchenQty}>×{item.qty}</span>
                                  <span>{item.name}</span>
                                </div>
                            ))}
                          </div>
                          <div className={styles.kitchenCardBot}>
                            <span className={styles.kitchenElapsed}>{elapsed(o.orderDateTime)}</span>
                            {NEXT[o.orderStatus] && (
                                <button className={styles.kitchenBtn} style={{ '--kb': col.color }}
                                        onClick={() => handleStatusChangeLocal(o.orderId, NEXT[o.orderStatus])}>
                                  {NEXT_LABEL[NEXT[o.orderStatus]]}
                                </button>
                            )}
                          </div>
                        </div>
                    ))}
                  </div>
                </div>
            );
          })}
        </div>
      </div>
  );
}


// ── MAIN ──────────────────────────────────────────────────────────────────────
const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: '⊞' },
  { key: 'orders', label: 'Order Management', icon: '📋' },
  { key: 'inventory', label: 'Inventory', icon: '📦' },
  { key: 'sales', label: 'Sales', icon: '💹' },
  { key: 'menu', label: 'Menu', icon: '🍽️' },
  { key: 'kitchen', label: 'Kitchen Display', icon: '🍳' },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);

  const loadAdminOrders = async () => {
    try {
      const data = await getAdminOrders();
      setOrders(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAdminOrders();
    const poll = setInterval(loadAdminOrders, 10000);
    return () => clearInterval(poll);
  }, []);

  const [summary, setSummary] = useState({
    totalOrdersToday: 0,
    totalAmountToday: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    avgOrderValue: 0,
  });

  const loadDashboardSummary = async () => {
    try {
      const data = await getDashboardToday();
      setSummary({
        totalOrdersToday: data.totalOrders || 0,
        totalAmountToday: data.totalRevenue || 0,
        pendingOrders: data.pendingOrders || 0,
        completedOrders: data.completedOrders || 0,
        cancelledOrders: data.cancelledOrders || 0,
        avgOrderValue:
            data.totalOrders > 0
                ? data.totalRevenue / data.totalOrders
                : 0,
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadDashboardSummary();
    const poll = setInterval(loadDashboardSummary, 10000);
    return () => clearInterval(poll);
  }, []);


  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    getAllMenus()
        .then(setMenuItems)
        .catch(console.error);
  }, []);

  const [inventory, setInventory] = useState([]);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      const data = await getAllInventory();
      setInventory(data);
    } catch (err) {
      console.error(err);
    }
  };

  const navigate = useNavigate();
  // const handleStatusChange = (id, status) => {
  //   setOrders(prev=>prev.map(o=>o.order_id===id?{...o, order_status:status}:o));
  //   addToast(`Order ${id} → ${status}`, 'success');
  // };

  // const handleStatusChange = async (id, status) => {
  //   try {
  //     await updateAdminOrderStatus(id, status);
  //
  //     const freshOrders = await getAdminOrders();
  //     setOrders(freshOrders);
  //
  //     addToast(`Order ${id} updated`, "success");
  //   } catch (err) {
  //     console.error(err);
  //     addToast("Failed to update order", "error");
  //   }
  // };

  const handleStatusChange = async (id, status) => {
    try {
      await updateAdminOrderStatus(id, status);

      const freshOrders = await getAdminOrders();
      setOrders(freshOrders);

      await loadDashboardSummary();

      addToast(`Order ${id} updated`, "success");
    } catch (err) {
      console.error(err);
      addToast("Failed to update order", "error");
    }
  };

  const [salesToday, setSalesToday] = useState([]);
  const [salesWeekData, setSalesWeekData] = useState([]);
  const [salesMonthData, setSalesMonthData] = useState([]);

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    try {
      const today = await getSalesToday();
      const week = await getSalesWeek();
      const month = await getSalesMonth();

      setSalesToday(today || []);
      setSalesWeekData(week || []);
      setSalesMonthData(month || []);
    } catch (err) {
      console.error(err);
    }
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const activeTabInfo = TABS.find(t => t.key === activeTab);

  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarBrand}>
            <div className={styles.sidebarLogo}>CX</div>
            <span className={styles.sidebarTitle}>CounterX</span>
          </div>
          <nav className={styles.sidebarNav}>
            {TABS.map(t => (
                <button key={t.key}
                        className={`${styles.sidebarLink} ${activeTab === t.key ? styles.sidebarActive : ''}`}
                        onClick={() => setActiveTab(t.key)}>
                  <span className={styles.sidebarIcon}>{t.icon}</span>
                  <span className={styles.sidebarLabel}>{t.label}</span>
                </button>
            ))}
          </nav>
          <div className={styles.sidebarFooter}>
            <div
                className={styles.profileSection}
                onClick={() => setShowProfileMenu(!showProfileMenu)}
            >
              <div className={styles.sidebarAvatar}>A</div>

              <div>
                <div className={styles.sidebarName}>Admin</div>
                <div className={styles.sidebarRole}>Manager</div>
              </div>
            </div>

            {showProfileMenu && (
                <div className={styles.profileDropdown}>
                  <button
                      className={styles.logoutBtn}
                      onClick={() => {
                        localStorage.removeItem("cx_token");
                        localStorage.removeItem("cx_user");
                        navigate("/welcome");
                      }}
                  >
                    🚪 Logout
                  </button>
                </div>
            )}
          </div>
        </aside>

        <div className={styles.main}>
          <header className={styles.topbar}>
            <div>
              <h1 className={styles.pageTitle}>{activeTabInfo?.icon} {activeTabInfo?.label}</h1>
              <p className={styles.pageDate}>{today}</p>
            </div>
            <div className={styles.topbarRight}>
              <div className={styles.onlineIndicator}><span className={styles.dot} /> Live</div>
              <div className={styles.avatar}>A</div>
            </div>
          </header>

          <div className={styles.content}>
            {activeTab === 'dashboard' && <DashboardTab summary={summary} />}
            {activeTab === 'orders' && <OrdersTab orders={orders} onStatusChange={handleStatusChange} />}
            {activeTab === 'inventory' && <InventoryTab items={inventory} setInventory={setInventory} />}
            {/* {activeTab==='sales'      && <SalesTab />} */}
            {activeTab === 'sales' && (
                <SalesTab
                    salesToday={salesToday}
                    salesWeekData={salesWeekData}
                    salesMonthData={salesMonthData}
                />
            )}
            {activeTab === 'menu' && <MenuTab menuItems={menuItems} setMenuItems={setMenuItems} />}
            {activeTab === 'kitchen' && <KitchenTab orders={orders} onStatusChange={handleStatusChange} />}
          </div>
        </div>
      </div>
  );
}