import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { INITIAL_PRODUCTS, INITIAL_CUSTOMERS } from './data';

const CATEGORIES = ['All', 'Grocery & Daily', 'Fridge & Cold', 'Stationery', 'Home-use'];

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('m1_theme') || 'light');
  const [tab, setTab] = useState('home');
  const [products, setProducts] = useState(() => JSON.parse(localStorage.getItem('m1_products')) || INITIAL_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [sales, setSales] = useState(() => JSON.parse(localStorage.getItem('m1_sales')) || []);
  const [customers, setCustomers] = useState(() => JSON.parse(localStorage.getItem('m1_customers')) || INITIAL_CUSTOMERS);
  const [expenses, setExpenses] = useState(() => JSON.parse(localStorage.getItem('m1_expenses')) || []);
  const [invCounter, setInvCounter] = useState(() => Number(localStorage.getItem('m1_inv')) || 1001);

  // Filters, Search & Modals
  const [search, setSearch] = useState('');
  const [custSearch, setCustSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [billingOpen, setBillingOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertTab, setAlertTab] = useState('low');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanCode, setScanCode] = useState('');
  const [receiptModal, setReceiptModal] = useState(null);
  const [selectedCust, setSelectedCust] = useState(null);
  const [settleAmt, setSettleAmt] = useState('');

  // Billing Checkout Fields
  const [custName, setCustName] = useState('Walk-in Customer');
  const [custPhone, setCustPhone] = useState('');
  const [discount, setDiscount] = useState(0);
  const [payMode, setPayMode] = useState('CASH');

  // Forms & Reset
  const [newProd, setNewProd] = useState({ name: '', category: 'Grocery & Daily', price: '', stock: '10', gst: 5, barcode: '', expiry: '2027-06-30', icon: '📦', image: '' });
  const [newExp, setNewExp] = useState({ title: '', amount: '' });
  const [newCust, setNewCust] = useState({ name: '', phone: '' });
  const [resetStep, setResetStep] = useState(0);
  const [resetCode, setResetCode] = useState('');
  const [satDismissed, setSatDismissed] = useState(false);

  const videoRef = useRef(null);
  const isSaturday = new Date().getDay() === 6;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('m1_theme', theme);
  }, [theme]);

  useEffect(() => { localStorage.setItem('m1_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('m1_sales', JSON.stringify(sales)); }, [sales]);
  useEffect(() => { localStorage.setItem('m1_customers', JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem('m1_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('m1_inv', String(invCounter)); }, [invCounter]);

  useEffect(() => {
    let stream;
    let scanTimer;
    if (scannerOpen && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then((s) => {
          stream = s;
          if (videoRef.current) videoRef.current.srcObject = s;
          if ('BarcodeDetector' in window) {
            const detector = new window.BarcodeDetector({
              formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code']
            });
            scanTimer = setInterval(async () => {
              if (videoRef.current && videoRef.current.readyState === 4) {
                try {
                  const codes = await detector.detect(videoRef.current);
                  if (codes.length > 0 && codes[0].rawValue) {
                    clearInterval(scanTimer);
                    handleBarcodeSubmit(codes[0].rawValue);
                  }
                } catch {}
              }
            }, 400);
          }
        })
        .catch(() => {});
    }
    return () => {
      if (scanTimer) clearInterval(scanTimer);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [scannerOpen]);


  // Stock & Expiry Alerts
  const daysUntil = (dateStr) => Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
  const lowStockItems = products.filter((p) => p.stock <= 5);
  const expiringItems = products.filter((p) => daysUntil(p.expiry) <= 30);
  const totalAlerts = lowStockItems.length + expiringItems.length;

  const quickRestock = (id) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, stock: Number(p.stock) + 10 } : p)));
  };

  const handlePhotoUpload = (id, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (id === 'NEW') {
        setNewProd((prev) => ({ ...prev, image: reader.result }));
      } else {
        setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, image: reader.result } : p)));
      }
    };
    reader.readAsDataURL(file);
  };

  // Cart & Barcode
  const addToCart = (prod) => {
    if (prod.stock <= 0) return alert('Out of stock!');
    setCart((prev) => {
      const found = prev.find((i) => i.id === prod.id);
      if (found) {
        if (found.qty >= prod.stock) return prev;
        return prev.map((i) => (i.id === prod.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...prod, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i)).filter((i) => i.qty > 0));
  };

  const handleBarcodeSubmit = (codeVal) => {
    const code = (codeVal || scanCode).trim();
    if (!code) return;
    const item = products.find((p) => p.barcode === code || p.id.toLowerCase() === code.toLowerCase());
    if (item) {
      addToCart(item);
      setScanCode('');
      setScannerOpen(false);
      setBillingOpen(true);
    } else {
      const quickName = window.prompt(`New Barcode (${code})! Item ka naam likho:`, `Item ${code.slice(-4)}`);
      if (quickName) {
        const quickPrice = Number(window.prompt(`${quickName} ki Price (Rs) likho:`, '50')) || 50;
        const created = { id: 'P' + Date.now(), name: quickName, category: 'Grocery & Daily', price: quickPrice, stock: 20, gst: 5, barcode: code, expiry: '2027-12-31', icon: '📦', image: '' };
        setProducts((prev) => [created, ...prev]);
        addToCart(created);
        setScanCode('');
        setScannerOpen(false);
        setBillingOpen(true);
      }
    }
  };

  // GST Split Calculations
  const subTotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const totalGst = cart.reduce((acc, i) => acc + ((i.price * i.qty * i.gst) / 100), 0);
  const cgst = totalGst / 2;
  const sgst = totalGst / 2;
  const discVal = Math.min(Number(discount) || 0, subTotal);
  const grandTotal = Math.max(0, Math.round(subTotal + totalGst - discVal));

  const generateInvoice = () => {
    if (cart.length === 0) return alert('Cart is empty!');
    const invNo = `INV-${invCounter}`;
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const bill = {
      id: invNo, date: now, customer: custName || 'Walk-in Customer', phone: custPhone,
      payMode, items: cart, subTotal, cgst: Number(cgst.toFixed(2)), sgst: Number(sgst.toFixed(2)), discount: discVal, grandTotal
    };

    setProducts((prev) => prev.map((p) => {
      const c = cart.find((x) => x.id === p.id);
      return c ? { ...p, stock: Math.max(0, p.stock - c.qty) } : p;
    }));
    setSales((prev) => [bill, ...prev]);
    setInvCounter((n) => n + 1);

    if (custName && custName !== 'Walk-in Customer') {
      setCustomers((prev) => {
        const exists = prev.find((c) => c.name.toLowerCase() === custName.toLowerCase());
        const entry = { id: 'H' + Date.now(), date: now, type: payMode === 'UDHAAR' ? 'UDHAAR' : 'PAID', amount: grandTotal, note: `Invoice #${invNo}` };
        if (exists) {
          return prev.map((c) => c.id === exists.id ? { ...c, due: payMode === 'UDHAAR' ? c.due + grandTotal : c.due, history: [entry, ...c.history] } : c);
        }
        return [{ id: 'C' + Date.now(), name: custName, phone: custPhone, due: payMode === 'UDHAAR' ? grandTotal : 0, history: [entry] }, ...prev];
      });
    }

    setCart([]);
    setDiscount(0);
    setBillingOpen(false);
    setReceiptModal(bill);
  };

  const openWhatsAppReceipt = (bill) => {
    const lines = [
      `*MAHIIX ONE — YOUR BUSINESS, SIMPLIFIED.*`,
      `Tax Invoice: #${bill.id} | ${bill.date}`,
      `Customer: ${bill.customer} (${bill.payMode})`,
      `--------------------`,
      ...bill.items.map((i) => `${i.name} x${i.qty} = Rs.${i.price * i.qty}`),
      `--------------------`,
      `Subtotal: Rs.${bill.subTotal}`,
      `CGST+SGST: Rs.${(bill.cgst + bill.sgst).toFixed(2)}`,
      `Discount: Rs.${bill.discount}`,
      `*Grand Total: Rs.${bill.grandTotal}*`
    ];
    const encoded = encodeURIComponent(lines.join('\n'));
    const base = 'https://wa.me';
    const phonePart = bill.phone ? `91${bill.phone.replace(/\D/g, '').slice(-10)}` : '';
    window.open(base + phonePart + '?text=' + encoded, '_blank');
  };

  const downloadReceiptTxt = (bill) => {
    const text = [
      '====================================',
      '            MAHIIX ONE              ',
      '     YOUR BUSINESS, SIMPLIFIED.     ',
      '====================================',
      `Invoice No : #${bill.id}`,
      `Date       : ${bill.date}`,
      `Customer   : ${bill.customer}`,
      `Pay Mode   : ${bill.payMode}`,
      '------------------------------------',
      ...bill.items.map((i) => `${i.name} (x${i.qty}) - Rs.${i.price * i.qty}`),
      '------------------------------------',
      `Subtotal   : Rs.${bill.subTotal}`,
      `CGST + SGST: Rs.${(bill.cgst + bill.sgst).toFixed(2)}`,
      `Discount   : Rs.${bill.discount}`,
      `GRAND TOTAL: Rs.${bill.grandTotal}`,
      '===================================='
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `MAHIIX_ONE_${bill.id}.txt`;
    a.click();
  };

  const handleSettleDue = (custId) => {
    const amt = Number(settleAmt);
    if (!amt || amt <= 0) return;
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    setCustomers((prev) => prev.map((c) => {
      if (c.id !== custId) return c;
      const newDue = Math.max(0, c.due - amt);
      const updated = { ...c, due: newDue, history: [{ id: 'H' + Date.now(), date: now, type: 'PAID', amount: amt, note: 'Partial Khata Settlement' }, ...c.history] };
      setSelectedCust(updated);
      return updated;
    }));
    setSettleAmt('');
  };

  // Aesthetic Structured 2-Sheet Excel Export (.xlsx)
  const exportTwoSheetExcel = () => {
    const totalStockValue = products.reduce((acc, p) => acc + p.price * p.stock, 0);
    const invHeader = [
      ['MAHIIX ONE — INVENTORY & STOCK REPORT'],
      [`Generated On: ${new Date().toLocaleString('en-IN')} | Total Products: ${products.length} | Total Stock Value: Rs.${totalStockValue}`],
      [],
      ['Item Code', 'Product Name', 'Category', 'Unit Price (Rs)', 'Available Stock', 'Stock Value (Rs)', 'GST (%)', 'Barcode', 'Expiry Date']
    ];
    const invRows = products.map((p) => [p.id, p.name, p.category, p.price, p.stock, p.price * p.stock, `${p.gst}%`, p.barcode, p.expiry]);
    const ws1 = XLSX.utils.aoa_to_sheet([...invHeader, ...invRows]);
    ws1['!cols'] = [{ wch: 11 }, { wch: 36 }, { wch: 18 }, { wch: 15 }, { wch: 15 }, { wch: 17 }, { wch: 10 }, { wch: 16 }, { wch: 14 }];

    const totalBilled = sales.reduce((acc, s) => acc + s.grandTotal, 0);
    const totalPending = customers.reduce((acc, c) => acc + c.due, 0);
    const ledHeader = [
      ['MAHIIX ONE — SALES INVOICES & CUSTOMER KHATA LEDGER'],
      [`Total Sales: Rs.${totalBilled} | Pending Khata Due: Rs.${totalPending}`],
      [],
      ['Record Type', 'Reference / ID', 'Date & Time', 'Customer Name', 'Payment Mode', 'Amount (Rs)']
    ];
    const ledRows = [
      ...sales.map((s) => ['TAX INVOICE', `#${s.id}`, s.date, s.customer, s.payMode, s.grandTotal]),
      ...customers.map((c) => ['KHATA BALANCE', c.id, 'Active Account', c.name, c.phone || 'N/A', c.due])
    ];
    const ws2 = XLSX.utils.aoa_to_sheet([...ledHeader, ...ledRows]);
    ws2['!cols'] = [{ wch: 16 }, { wch: 15 }, { wch: 22 }, { wch: 24 }, { wch: 16 }, { wch: 15 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws1, 'Inventory & Products');
    XLSX.utils.book_append_sheet(wb, ws2, 'Sales & Customer Ledger');
    XLSX.writeFile(wb, `MAHIIX_ONE_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };
  const downloadBackup = () => {
    const payload = JSON.stringify({ products, sales, customers, expenses, invCounter }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `MAHIIX_ONE_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const handleRestore = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(reader.result);
        if (d.products) setProducts(d.products);
        if (d.sales) setSales(d.sales);
        if (d.customers) setCustomers(d.customers);
        if (d.expenses) setExpenses(d.expenses);
        if (d.invCounter) setInvCounter(d.invCounter);
        alert('Backup restored successfully!');
      } catch { alert('Invalid backup file'); }
    };
    reader.readAsText(file);
  };

  const executeAdminReset = () => {
    if (resetCode.trim().toUpperCase() !== 'MAHIIX') return alert('Type MAHIIX to confirm reset!');
    localStorage.clear();
    setProducts(INITIAL_PRODUCTS);
    setSales([]);
    setCustomers(INITIAL_CUSTOMERS);
    setExpenses([]);
    setInvCounter(1001);
    setCart([]);
    setResetStep(0);
    setResetCode('');
    alert('System reset completed!');
  };

  // Calculations
  const filteredProducts = products
    .filter((p) => (cat === 'All' || p.category === cat) && (p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search)))
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'low-stock') return a.stock - b.stock;
      return 0;
    });

  const filteredCustomers = customers.filter((c) => c.name.toLowerCase().includes(custSearch.toLowerCase()) || (c.phone || '').includes(custSearch));
  const totalSalesAmt = sales.reduce((s, x) => s + x.grandTotal, 0);
  const totalExpAmt = expenses.reduce((s, x) => s + Number(x.amount), 0);
  const netProfit = totalSalesAmt - totalExpAmt;
  const pendingKhataTotal = customers.reduce((s, c) => s + c.due, 0);

  const soldMap = {};
  sales.forEach((s) => s.items.forEach((i) => { soldMap[i.name] = (soldMap[i.name] || 0) + i.qty; }));
  const topSellers = Object.entries(soldMap).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <div className="app-shell">
      {/* Top App Bar */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">M</div>
          <div>
            <h1>MAHIIX ONE</h1>
            <span>Smart Kirana GST &amp; Khata POS</span>
          </div>
        </div>
        <div className="top-actions">
          {cart.length > 0 && (
            <button className="btn btn-sm btn-primary" onClick={() => setBillingOpen(true)}>
              🧾 Bill ({cart.reduce((s, i) => s + i.qty, 0)})
            </button>
          )}
          <button className="icon-btn" onClick={() => setAlertOpen(true)} title="Alerts">
            🔔 {totalAlerts > 0 && <span className="badge-dot">{totalAlerts}</span>}
          </button>
          <button className="icon-btn" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title="Theme">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      <main className="container">
        {isSaturday && !satDismissed && (
          <div className="sat-banner">
            <span>📅 Saturday Reminder: Export weekly Excel backup!</span>
            <div style={{ display: 'flex', gap: 5 }}>
              <button className="btn btn-sm" style={{ background: '#fff', color: '#133c29' }} onClick={exportTwoSheetExcel}>.xlsx</button>
              <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }} onClick={() => setSatDismissed(true)}>✕</button>
            </div>
          </div>
        )}

        {/* TAB 1: HOME DASHBOARD */}
        {tab === 'home' && (
          <>
            <div className="hero-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="hero-shop-icon">🏪</div>
                <div>
                  <div style={{ fontSize: 11, opacity: 0.85 }}>Welcome Back!</div>
                  <h2 style={{ fontSize: 20, fontWeight: 800 }}>MAHIIX ONE</h2>
                  <div style={{ fontSize: 11, opacity: 0.9 }}>YOUR BUSINESS, SIMPLIFIED.</div>
                </div>
              </div>
              <button className="hero-arrow" onClick={() => setBillingOpen(true)} title="New Bill">→</button>
            </div>

            <div className="grid-4">
              <div className="kpi-box">
                <div className="kpi-icon">🛒</div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>Total Items</div>
                <strong style={{ fontSize: 14 }}>{products.length}</strong>
              </div>
              <div className="kpi-box">
                <div className="kpi-icon">₹</div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>Total Sales</div>
                <strong style={{ fontSize: 14 }}>₹{totalSalesAmt}</strong>
              </div>
              <div className="kpi-box">
                <div className="kpi-icon">🧾</div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>Expenses</div>
                <strong style={{ fontSize: 14 }}>₹{totalExpAmt}</strong>
              </div>
              <div className="kpi-box">
                <div className="kpi-icon">📈</div>
                <div style={{ fontSize: 10, color: 'var(--muted)' }}>Net Profit</div>
                <strong style={{ fontSize: 14, color: netProfit >= 0 ? 'var(--primary)' : 'var(--danger)' }}>₹{netProfit}</strong>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: 14 }}>⊞ Quick Access</strong>
                <span style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 700, cursor: 'pointer' }} onClick={() => setTab('items')}>See All →</span>
              </div>
              <div className="grid-4">
                <div className="quick-tile" onClick={() => setTab('items')}>
                  <div className="quick-tile-icon">🧺</div>
                  <span>Products Inventory</span>
                </div>
                <div className="quick-tile" onClick={() => setBillingOpen(true)}>
                  <div className="quick-tile-icon">🧾</div>
                  <span>Billing POS</span>
                </div>
                <div className="quick-tile" onClick={() => setTab('khata')}>
                  <div className="quick-tile-icon">👥</div>
                  <span>Khata Ledger</span>
                </div>
                <div className="quick-tile" onClick={() => setTab('reports')}>
                  <div className="quick-tile-icon">📊</div>
                  <span>Invoices &amp; Reports</span>
                </div>
              </div>
            </div>

            <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(90deg, var(--card) 60%, var(--primary-soft) 100%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="quick-tile-icon">📊</div>
                <div>
                  <strong style={{ fontSize: 13 }}>Manage Your Store Smarter &amp; Easier</strong>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>With MAHIIX ONE • GST &amp; Offline POS</div>
                </div>
              </div>
              <button className="hero-arrow" style={{ background: 'var(--forest)', color: '#fff' }} onClick={() => setScannerOpen(true)}>📷</button>
            </div>
          </>
        )}

        {/* TAB 2: DEDICATED ITEMS DASHBOARD */}
        {tab === 'items' && (
          <>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <h3>➕ Add New Item</h3>
                <button className="btn btn-sm btn-outline" onClick={() => setScannerOpen(true)}>📷 Scan</button>
              </div>
              <label className="photo-upload-box">
                {newProd.image ? (
                  <img src={newProd.image} alt="Preview" style={{ height: 70, borderRadius: 10 }} />
                ) : (
                  <>
                    <span style={{ fontSize: 24 }}>📷</span>
                    <strong style={{ fontSize: 12 }}>Add Product Photo (Optional)</strong>
                  </>
                )}
                <input type="file" accept="image/*" hidden onChange={(e) => handlePhotoUpload('NEW', e.target.files[0])} />
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input className="input" placeholder="Product Name (Enter product name)" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} />
                <div className="grid-2">
                  <select className="select" value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}>
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <input className="input" type="number" placeholder="Price (₹)" value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} />
                </div>
                <div className="grid-3">
                  <select className="select" value={newProd.gst} onChange={(e) => setNewProd({ ...newProd, gst: Number(e.target.value) })}>
                    <option value={0}>GST 0%</option><option value={5}>GST 5%</option><option value={12}>GST 12%</option><option value={18}>GST 18%</option><option value={28}>GST 28%</option>
                  </select>
                  <input className="input" type="number" placeholder="Stock" value={newProd.stock} onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })} />
                  <input className="input" type="date" value={newProd.expiry} onChange={(e) => setNewProd({ ...newProd, expiry: e.target.value })} />
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => {
                  if (!newProd.name || !newProd.price) return alert('Enter product name and price');
                  setProducts([{ ...newProd, id: 'P' + Date.now(), price: Number(newProd.price), stock: Number(newProd.stock || 10), barcode: newProd.barcode || String(Math.floor(8901725000 + Math.random() * 999)) }, ...products]);
                  setNewProd({ name: '', category: 'Grocery & Daily', price: '', stock: '10', gst: 5, barcode: '', expiry: '2027-06-30', icon: '📦', image: '' });
                  alert('Saved to Catalog!');
                }}>✓ Save Item to Catalog</button>
              </div>
            </div>

            <div className="grid-2">
              <input className="input" placeholder="🔍 Search 40+ items..." value={search} onChange={(e) => setSearch(e.target.value)} />
              <select className="select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="low-stock">Low Stock First</option>
              </select>
            </div>

            <div className="chips">
              {CATEGORIES.map((c) => (
                <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>

            <div className="grid-2">
              {filteredProducts.map((p) => (
                <div key={p.id} className="prod-card">
                  <div className="prod-img">
                    {p.image ? <img src={p.image} alt={p.name} /> : <span>{p.icon}</span>}
                    <label className="photo-tag">
                      📷 Photo
                      <input type="file" accept="image/*" hidden onChange={(e) => handlePhotoUpload(p.id, e.target.files[0])} />
                    </label>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className={`pill ${p.stock <= 5 ? 'pill-red' : 'pill-green'}`}>Stock: {p.stock}</span>
                      <span style={{ fontSize: 10, color: 'var(--muted)' }}>GST {p.gst}%</span>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4 }}>{p.name}</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: 14, color: 'var(--primary)' }}>₹{p.price}</strong>
                    <button className="btn btn-sm btn-primary" onClick={() => addToCart(p)}>+ Bill</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* TAB 3: KHATA CUSTOMER */}
        {tab === 'khata' && (
          <>
            <div className="grid-2">
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="quick-tile-icon">👥</div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>Total Customers</div>
                  <strong>{customers.length}</strong>
                </div>
              </div>
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="quick-tile-icon" style={{ background: 'rgba(220,38,38,0.12)', color: 'var(--danger)' }}>💼</div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>Pending Khata</div>
                  <strong style={{ color: 'var(--danger)' }}>₹{pendingKhataTotal}</strong>
                </div>
              </div>
            </div>

            <input className="input" placeholder="🔍 Search customer name or phone number..." value={custSearch} onChange={(e) => setCustSearch(e.target.value)} />

            <div className="card">
              <div className="grid-2">
                <input className="input" placeholder="New Customer Name" value={newCust.name} onChange={(e) => setNewCust({ ...newCust, name: e.target.value })} />
                <input className="input" placeholder="Phone Number" value={newCust.phone} onChange={(e) => setNewCust({ ...newCust, phone: e.target.value })} />
              </div>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={() => {
                if (!newCust.name) return;
                setCustomers([{ id: 'C' + Date.now(), name: newCust.name, phone: newCust.phone, due: 0, history: [] }, ...customers]);
                setNewCust({ name: '', phone: '' });
              }}>+ Add Customer</button>
            </div>

            {filteredCustomers.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12 }}>
                No Khata customers yet. Add a customer above or generate an Udhaar bill.
              </div>
            ) : filteredCustomers.map((c) => {
              const hasPaid = c.history.some((h) => h.type === 'PAID');
              const statusLabel = c.due === 0 ? 'Settled' : hasPaid ? 'Partial' : `Due: ₹${c.due}`;
              const statusClass = c.due === 0 ? 'pill-green' : hasPaid ? 'pill-amber' : 'pill-red';
              return (
                <div key={c.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setSelectedCust(c)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="avatar-circle">{c.name.charAt(0).toUpperCase()}</div>
                    <div>
                      <strong style={{ fontSize: 13 }}>{c.name}</strong>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>📱 {c.phone || 'No phone'} • Due ₹{c.due}</div>
                    </div>
                  </div>
                  <span className={`pill ${statusClass}`}>{statusLabel} ›</span>
                </div>
              );
            })}
          </>
        )}

        {/* TAB 4: REPORTS, ANYTIME INVOICE HISTORY & PROFIT TRACKER */}
        {tab === 'reports' && (
          <>
            <div className="grid-3">
              <div className="card"><span style={{ fontSize: 11, color: 'var(--muted)' }}>Total Sales</span><h3>₹{totalSalesAmt}</h3></div>
              <div className="card"><span style={{ fontSize: 11, color: 'var(--muted)' }}>Expenses</span><h3 style={{ color: 'var(--danger)' }}>₹{totalExpAmt}</h3></div>
              <div className="card"><span style={{ fontSize: 11, color: 'var(--muted)' }}>Net Profit</span><h3 style={{ color: 'var(--primary)' }}>₹{netProfit}</h3></div>
            </div>

            {/* Anytime Invoice Receipt Center (Print / Download / WhatsApp Share) */}
            <div className="card">
              <h3 style={{ marginBottom: 8 }}>🧾 All Invoices (Print / Download / Share)</h3>
              {sales.length === 0 ? (
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>No invoices generated yet. Create a bill to view, print, download, or share receipts anytime.</p>
              ) : sales.map((bill) => (
                <div key={bill.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                  <div>
                    <strong>#{bill.id} • {bill.customer}</strong>
                    <div style={{ fontSize: 10, color: 'var(--muted)' }}>{bill.date} • {bill.payMode} • ₹{bill.grandTotal}</div>
                  </div>
                  <button className="btn btn-sm btn-primary" onClick={() => setReceiptModal(bill)}>View Receipt</button>
                </div>
              ))}
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 8 }}>🏆 Top-Selling Products</h3>
              {topSellers.length === 0 ? <p style={{ fontSize: 12, color: 'var(--muted)' }}>No sales recorded yet.</p> : topSellers.map(([name, qty], i) => (
                <div key={name} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                  <span><strong>#{i + 1}</strong> {name}</span>
                  <span className="pill pill-green">{qty} sold</span>
                </div>
              ))}
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 8 }}>💸 Add Store Expense</h3>
              <div className="grid-2">
                <input className="input" placeholder="Expense (Rent, Light)" value={newExp.title} onChange={(e) => setNewExp({ ...newExp, title: e.target.value })} />
                <input className="input" type="number" placeholder="Amount (₹)" value={newExp.amount} onChange={(e) => setNewExp({ ...newExp, amount: e.target.value })} />
              </div>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={() => {
                if (!newExp.title || !newExp.amount) return;
                setExpenses([{ id: 'E' + Date.now(), title: newExp.title, amount: Number(newExp.amount), date: new Date().toISOString().slice(0, 10) }, ...expenses]);
                setNewExp({ title: '', amount: '' });
              }}>+ Save Expense</button>
            </div>
          </>
        )}

        {/* TAB 5: MORE / BILLING POS & BACKUP TOOLS */}
        {tab === 'more' && (
          <>
            <div className="hero-banner" style={{ cursor: 'pointer' }} onClick={() => setBillingOpen(true)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="hero-shop-icon">🛒</div>
                <div>
                  <h3 style={{ fontSize: 17, fontWeight: 800 }}>New Bill</h3>
                  <div style={{ fontSize: 12, opacity: 0.9 }}>Create a new GST invoice (#INV-{invCounter})</div>
                </div>
              </div>
              <button className="hero-arrow">→</button>
            </div>

            <div className="grid-3">
              <label className="quick-tile">
                <div className="quick-tile-icon">⬆️</div>
                <span>Restore</span>
                <input type="file" accept=".json" hidden onChange={(e) => handleRestore(e.target.files[0])} />
              </label>
              <div className="quick-tile" onClick={downloadBackup}>
                <div className="quick-tile-icon">💾</div>
                <span>Backup</span>
              </div>
              <div className="quick-tile" onClick={exportTwoSheetExcel}>
                <div className="quick-tile-icon">📊</div>
                <span>Excel Export</span>
              </div>
            </div>

            <div className="card" style={{ borderColor: 'rgba(220,38,38,0.35)', background: 'rgba(220,38,38,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setResetStep(resetStep === 0 ? 1 : 0)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>⚠️</span>
                  <div>
                    <strong style={{ color: 'var(--danger)', fontSize: 13 }}>2-Step Admin Data Restart</strong>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>Reset store data with admin verification</div>
                  </div>
                </div>
                <span>›</span>
              </div>
              {resetStep === 1 && (
                <div style={{ marginTop: 10 }}>
                  <p style={{ fontSize: 12, marginBottom: 6 }}>Step 1/2: Download Excel report before wiping data.</p>
                  <button className="btn btn-sm btn-danger" onClick={() => setResetStep(2)}>Proceed to Step 2 →</button>
                </div>
              )}
              {resetStep === 2 && (
                <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                  <input className="input" placeholder="Type MAHIIX to confirm" value={resetCode} onChange={(e) => setResetCode(e.target.value)} />
                  <button className="btn btn-danger" onClick={executeAdminReset}>Reset</button>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* 5-TAB BOTTOM NAVIGATION */}
      <nav className="bottom-nav">
        <button className={`nav-item ${tab === 'home' ? 'active' : ''}`} onClick={() => setTab('home')}><span>🏠</span><span>Home</span></button>
        <button className={`nav-item ${tab === 'items' ? 'active' : ''}`} onClick={() => setTab('items')}><span>📦</span><span>Items</span></button>
        <button className={`nav-item ${tab === 'khata' ? 'active' : ''}`} onClick={() => setTab('khata')}><span>👥</span><span>Khata</span></button>
        <button className={`nav-item ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}><span>📊</span><span>Reports</span></button>
        <button className={`nav-item ${tab === 'more' ? 'active' : ''}`} onClick={() => setTab('more')}><span>•••</span><span>More</span></button>
      </nav>

      {/* BILLING POS MODAL */}
      {billingOpen && (
        <div className="modal-backdrop" onClick={() => setBillingOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <h3>🧾 New GST Bill (#INV-{invCounter})</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-sm btn-outline" onClick={() => { setBillingOpen(false); setScannerOpen(true); }}>📷 Scan</button>
                <button className="btn btn-sm btn-outline" onClick={() => setBillingOpen(false)}>✕</button>
              </div>
            </div>
            <select className="select" style={{ marginBottom: 8 }} onChange={(e) => {
              const p = products.find((x) => x.id === e.target.value);
              if (p) addToCart(p);
              e.target.value = '';
            }}>
              <option value="">+ Quick Select Product to Add...</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} — ₹{p.price} (Stock: {p.stock})</option>)}
            </select>

            {cart.length === 0 ? <p style={{ fontSize: 12, color: 'var(--muted)', padding: '12px 0' }}>Cart empty. Select items above or from Items tab.</p> : cart.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                <div><strong>{item.name}</strong><div style={{ color: 'var(--muted)' }}>₹{item.price} × {item.qty} (GST {item.gst}%)</div></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <button className="btn btn-sm btn-outline" onClick={() => updateQty(item.id, -1)}>-</button>
                  <strong>{item.qty}</strong>
                  <button className="btn btn-sm btn-outline" onClick={() => updateQty(item.id, 1)}>+</button>
                </div>
              </div>
            ))}

            <div className="grid-2" style={{ marginTop: 10 }}>
              <input className="input" placeholder="Customer Name" value={custName} onChange={(e) => setCustName(e.target.value)} />
              <input className="input" placeholder="Phone (WhatsApp)" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} />
              <input className="input" type="number" placeholder="Discount (₹)" value={discount || ''} onChange={(e) => setDiscount(e.target.value)} />
              <select className="select" value={payMode} onChange={(e) => setPayMode(e.target.value)}>
                <option value="CASH">Cash</option><option value="UPI">UPI / QR</option><option value="UDHAAR">Khata Udhaar</option>
              </select>
            </div>
            <div style={{ marginTop: 10, fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
              <span>CGST ₹{cgst.toFixed(1)} + SGST ₹{sgst.toFixed(1)}</span>
              <strong style={{ fontSize: 16, color: 'var(--primary)' }}>Total: ₹{grandTotal}</strong>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 10 }} onClick={generateInvoice}>✅ Generate Invoice</button>
          </div>
        </div>
      )}

      {/* ALERTS MODAL */}
      {alertOpen && (
        <div className="modal-backdrop" onClick={() => setAlertOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <h3>🔔 Stock &amp; Expiry Alerts</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setAlertOpen(false)}>✕</button>
            </div>
            <div className="grid-2" style={{ marginBottom: 10 }}>
              <button className={`btn btn-sm ${alertTab === 'low' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setAlertTab('low')}>Low Stock ({lowStockItems.length})</button>
              <button className={`btn btn-sm ${alertTab === 'exp' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setAlertTab('exp')}>Expiring ({expiringItems.length})</button>
            </div>
            {alertTab === 'low' && lowStockItems.map((p) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                <div><strong>{p.name}</strong><div style={{ fontSize: 11, color: 'var(--danger)' }}>Stock: {p.stock}</div></div>
                <button className="btn btn-sm btn-primary" onClick={() => quickRestock(p.id)}>+10 Restock</button>
              </div>
            ))}
            {alertTab === 'exp' && expiringItems.map((p) => {
              const d = daysUntil(p.expiry);
              return (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                  <div><strong>{p.name}</strong><div style={{ fontSize: 11, color: 'var(--muted)' }}>Exp: {p.expiry}</div></div>
                  <span className={`pill ${d <= 0 ? 'pill-red' : 'pill-amber'}`}>{d <= 0 ? 'Expired' : `${d}d Left`}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* BARCODE SCANNER MODAL */}
      {scannerOpen && (
        <div className="modal-backdrop" onClick={() => setScannerOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <h3>📷 Barcode Scanner</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setScannerOpen(false)}>✕</button>
            </div>
            <div className="scanner-box"><video ref={videoRef} autoPlay playsInline muted /><div className="laser-line" /></div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
              <input className="input" placeholder="Barcode (e.g. 8901725101)" value={scanCode} onChange={(e) => setScanCode(e.target.value)} />
              <button className="btn btn-primary" onClick={() => handleBarcodeSubmit()}>Add</button>
            </div>
            <div className="chips" style={{ marginTop: 8 }}>
              {products.slice(0, 5).map((p) => <button key={p.id} className="chip" onClick={() => handleBarcodeSubmit(p.barcode)}>{p.icon} {p.barcode}</button>)}
            </div>
          </div>
        </div>
      )}

      {/* RECEIPT MODAL WITH MAHIIX ONE BRAND HEADER (Print / Download / WhatsApp) */}
      {receiptModal && (
        <div className="modal-backdrop" onClick={() => setReceiptModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div id="printable-receipt" className="receipt-paper">
              <div className="receipt-brand-header">
                <h2>MAHIIX ONE</h2>
                <p>YOUR BUSINESS, SIMPLIFIED.</p>
                <div style={{ fontSize: 9, marginTop: 4, opacity: 0.75, letterSpacing: 1 }}>BILLING • INVENTORY • KHATA</div>
              </div>
              <p><strong>Invoice:</strong> #{receiptModal.id} | {receiptModal.date}</p>
              <p><strong>Customer:</strong> {receiptModal.customer} ({receiptModal.payMode})</p>
              <hr style={{ margin: '6px 0' }} />
              {receiptModal.items.map((i) => <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}><span>{i.name} x{i.qty}</span><span>₹{i.price * i.qty}</span></div>)}
              <hr style={{ margin: '6px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal:</span><span>₹{receiptModal.subTotal}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>CGST + SGST:</span><span>₹{(receiptModal.cgst + receiptModal.sgst).toFixed(2)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Discount:</span><span>-₹{receiptModal.discount}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 14, marginTop: 4 }}><span>GRAND TOTAL:</span><span>₹{receiptModal.grandTotal}</span></div>
            </div>
            <div className="grid-2" style={{ marginTop: 10 }}>
              <button className="btn btn-primary btn-sm" onClick={() => window.print()}>🖨️ Print / PDF</button>
              <button className="btn btn-outline btn-sm" onClick={() => downloadReceiptTxt(receiptModal)}>⬇️ Download</button>
              <button className="btn btn-outline btn-sm" onClick={() => openWhatsAppReceipt(receiptModal)}>📲 WhatsApp</button>
              <button className="btn btn-outline btn-sm" onClick={() => setReceiptModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* KHATA CUSTOMER TIMELINE MODAL */}
      {selectedCust && (
        <div className="modal-backdrop" onClick={() => setSelectedCust(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <h3>📒 {selectedCust.name}</h3>
              <button className="btn btn-sm btn-outline" onClick={() => setSelectedCust(null)}>✕</button>
            </div>
            <p style={{ fontSize: 13, marginBottom: 10 }}>Remaining Due: <strong style={{ color: 'var(--danger)' }}>₹{selectedCust.due}</strong></p>
            {selectedCust.due > 0 && (
              <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                <input className="input" type="number" placeholder="Paid Amount (₹)" value={settleAmt} onChange={(e) => setSettleAmt(e.target.value)} />
                <button className="btn btn-primary" onClick={() => handleSettleDue(selectedCust.id)}>Settle</button>
              </div>
            )}
            {selectedCust.history.map((h) => (
              <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 12 }}>
                <div><strong>{h.note}</strong><div style={{ fontSize: 10, color: 'var(--muted)' }}>{h.date}</div></div>
                <span className={`pill ${h.type === 'UDHAAR' ? 'pill-red' : 'pill-green'}`}>{h.type}: ₹{h.amount}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
