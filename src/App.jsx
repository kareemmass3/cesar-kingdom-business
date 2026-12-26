
import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Users, Plane, Hotel, Wallet,
  FileText, CalendarDays, Settings, Search,
  Bell, Plus, TrendingUp, Globe, ShieldCheck,
  LogOut, X, UserPlus
} from 'lucide-react';

import { supabase } from './supabase';

const sections = [
  { id: 'dashboard', name: 'لوحة التحكم', icon: LayoutDashboard },
  { id: 'clients', name: 'العملاء', icon: Users },
  { id: 'visas', name: 'ملفات التأشيرات', icon: Globe },
  { id: 'bookings', name: 'حجوزات الطيران والفنادق', icon: Plane },
  { id: 'hotels', name: 'الفنادق', icon: Hotel },
  { id: 'finance', name: 'الحسابات المالية', icon: Wallet },
  { id: 'contracts', name: 'العقود والإيصالات', icon: FileText },
  { id: 'appointments', name: 'المواعيد', icon: CalendarDays },
  { id: 'employees', name: 'الموظفون والصلاحيات', icon: ShieldCheck },
  { id: 'settings', name: 'الإعدادات', icon: Settings },
];

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState('');

  const [active, setActive] = useState('dashboard');
  const [search, setSearch] = useState('');

  // Customer states
  const [customers, setCustomers] = useState([]);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [customerError, setCustomerError] = useState('');
  const [customerSuccess, setCustomerSuccess] = useState('');

  const [customerForm, setCustomerForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    nationality: '',
    notes: ''
  });

  // Load customers from Supabase
  async function loadCustomers() {
    setCustomerError('');

    const { data, error } = await supabase
      .from('customers')
      .select('*');

    if (error) {
      setCustomerError(error.message);
      return;
    }

    setCustomers(data || []);
  }

  // Add customer to Supabase
  async function handleAddCustomer(e) {
    e.preventDefault();

    setSaving(true);
    setCustomerError('');
    setCustomerSuccess('');

    const { data, error } = await supabase
      .from('customers')
      .insert([customerForm])
      .select()
      .single();

    if (error) {
      setCustomerError(error.message);
    } else {
      setCustomers(prev => [data, ...prev]);

      setCustomerSuccess('تم حفظ العميل بنجاح');

      setCustomerForm({
        full_name: '',
        phone: '',
        email: '',
        nationality: '',
        notes: ''
      });

      setShowCustomerForm(false);
    }

    setSaving(false);
  }

  // Authentication
  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setError(error.message);

      setSession(data?.session ?? null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  // Load customers when opening clients section
  useEffect(() => {
    if (session && active === 'clients') {
      loadCustomers();
    }
  }, [active, session]);

  async function handleLogin(e) {
    e.preventDefault();

    setError('');
    setLoginLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    if (error) {
      setError('الإيميل أو كلمة المرور غير صحيحة.');
    } else {
      setSession(data.session);
    }

    setLoginLoading(false);
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError('تعذر تسجيل الخروج. حاول مرة أخرى.');
    } else {
      setSession(null);
      setPassword('');
    }
  }

  if (loading) {
    return (
      <div style={centerStyle}>
        <h2 style={{ color: '#d4af37' }}>CESAR KINGDOM</h2>
        <p>جاري التحقق من تسجيل الدخول...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div style={loginStyle} dir="rtl">
        <form onSubmit={handleLogin} style={loginCard}>
          <div style={{ fontSize: 42, color: '#d4af37' }}>♛</div>

          <h1 style={{ color: '#d4af37', marginBottom: 5 }}>
            CESAR KINGDOM
          </h1>

          <p style={{ color: '#aaa', marginBottom: 30 }}>
            BUSINESS MANAGEMENT SYSTEM
          </p>

          <h3 style={{ marginBottom: 20 }}>تسجيل دخول المدير</h3>

          <input
            type="email"
            placeholder="البريد الإلكتروني"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={loginInput}
          />

          <input
            type="password"
            placeholder="كلمة المرور"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={loginInput}
          />

          {error && (
            <p style={{ color: '#ff6868', fontSize: 14 }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loginLoading}
            style={loginButton}
          >
            {loginLoading ? 'جاري تسجيل الدخول...' : 'دخول إلى النظام'}
          </button>

          <p style={{ color: '#777', fontSize: 12, marginTop: 25 }}>
            CESAR KINGDOM © 2026
          </p>
        </form>
      </div>
    );
  }

  const filteredCustomers = customers.filter(customer => {
    const term = search.toLowerCase();

    return (
      (customer.full_name || '').toLowerCase().includes(term) ||
      (customer.phone || '').toLowerCase().includes(term) ||
      (customer.email || '').toLowerCase().includes(term) ||
      (customer.nationality || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="app" dir="rtl">

      <aside className="sidebar">
        <div className="brand">
          <div className="crown">♛</div>
          <h2>CESAR <span>KINGDOM</span></h2>
          <small>BUSINESS MANAGEMENT</small>
        </div>

        <nav>
          {sections.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={active === item.id ? 'nav active' : 'nav'}
                onClick={() => {
                  setActive(item.id);
                  setSearch('');
                }}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          CESAR KINGDOM © 2026
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <div>
            <h2>مرحباً بك في CESAR KINGDOM</h2>
            <p>نظام إدارة أعمالك في مكان واحد</p>
          </div>

          <div className="top-actions">
            <button className="icon-btn">
              <Bell />
            </button>

            <span className="admin">
              {session.user.email}
            </span>

            <button
              className="icon-btn"
              onClick={handleLogout}
              title="تسجيل الخروج"
            >
              <LogOut />
            </button>
          </div>
        </header>

        <div className="content">

          <div className="welcome">
            <div>
              <span>لوحة الإدارة الرئيسية</span>
              <h1>
                {sections.find(s => s.id === active)?.name}
              </h1>
              <p>إدارة ومتابعة جميع عمليات الشركة</p>
            </div>

            <button
              className="add-btn"
              onClick={() => {
                setCustomerError('');
                setCustomerSuccess('');
                setShowCustomerForm(true);
              }}
            >
              <Plus size={18} />
              إضافة عميل
            </button>
          </div>

          {/* Dashboard */}
          {active === 'dashboard' && (
            <>
              <div className="stats">
                {[
                  ['إجمالي العملاء', '0', Users],
                  ['طلبات التأشيرات', '0', Globe],
                  ['الحجوزات', '0', Plane],
                  ['إجمالي الإيرادات', '0 EGP', TrendingUp],
                ].map(([label, value, Icon]) => (
                  <div className="stat" key={label}>
                    <Icon />
                    <p>{label}</p>
                    <h2>{value}</h2>
                  </div>
                ))}
              </div>

              <div className="panel">
                <h3>نظرة عامة على الشركة</h3>
                <p>مرحباً بك في نظام إدارة CESAR KINGDOM.</p>
                <p>ابدأ بإضافة العملاء وملفات التأشيرات والحجوزات.</p>
              </div>
            </>
          )}

          {/* Customers */}
          {active === 'clients' && (
            <div className="panel">

              <div className="search">
                <Search size={18} />

                <input
                  placeholder="ابحث بالاسم أو الهاتف أو الجنسية..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <div style={sectionHeader}>
                <h3>قائمة العملاء</h3>
                <span style={{ color: '#d4af37' }}>
                  إجمالي العملاء: {customers.length}
                </span>
              </div>

              {customerError && (
                <p style={errorStyle}>{customerError}</p>
              )}

              {customerSuccess && (
                <p style={successStyle}>{customerSuccess}</p>
              )}

              {filteredCustomers.length === 0 ? (
                <div style={emptyStyle}>
                  <Users size={40} color="#b89535" />
                  <h3>لا يوجد عملاء حتى الآن</h3>
                  <p>اضغط إضافة عميل لتسجيل أول عميل في النظام.</p>

                  <button
                    className="add-btn"
                    onClick={() => setShowCustomerForm(true)}
                  >
                    <UserPlus size={18} />
                    إضافة أول عميل
                  </button>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th>الاسم</th>
                        <th>رقم الهاتف</th>
                        <th>البريد الإلكتروني</th>
                        <th>الجنسية</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredCustomers.map((customer, index) => (
                        <tr key={customer.id || index}>
                          <td>{customer.full_name}</td>
                          <td>{customer.phone || '-'}</td>
                          <td>{customer.email || '-'}</td>
                          <td>{customer.nationality || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          )}

          {/* Other sections */}
          {active !== 'dashboard' && active !== 'clients' && (
            <div className="panel">
              <div className="search">
                <Search size={18} />
                <input
                  placeholder="ابحث هنا..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <h3>{sections.find(s => s.id === active)?.name}</h3>
              <p>القسم جاهز لاستكمال ربط البيانات وقواعد العمل.</p>
            </div>
          )}

        </div>
      </main>

      {/* Add Customer Modal */}
      {showCustomerForm && (
        <div style={modalOverlay}>

          <div style={modalCard} dir="rtl">

            <div style={modalHeader}>
              <div>
                <h2 style={{ color: '#d4af37', margin: 0 }}>
                  إضافة عميل جديد
                </h2>
                <p style={{ color: '#aaa', marginTop: 8 }}>
                  تسجيل بيانات العميل في قاعدة البيانات
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCustomerForm(false)}
                style={closeButton}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleAddCustomer}>

              <label style={fieldLabel}>اسم العميل *</label>
              <input
                style={formInput}
                placeholder="الاسم بالكامل"
                value={customerForm.full_name}
                onChange={e => setCustomerForm({
                  ...customerForm,
                  full_name: e.target.value
                })}
                required
              />

              <label style={fieldLabel}>رقم الهاتف</label>
              <input
                style={formInput}
                type="tel"
                placeholder="رقم الهاتف"
                value={customerForm.phone}
                onChange={e => setCustomerForm({
                  ...customerForm,
                  phone: e.target.value
                })}
              />

              <label style={fieldLabel}>البريد الإلكتروني</label>
              <input
                style={formInput}
                type="email"
                placeholder="example@email.com"
                value={customerForm.email}
                onChange={e => setCustomerForm({
                  ...customerForm,
                  email: e.target.value
                })}
              />

              <label style={fieldLabel}>الجنسية</label>
              <input
                style={formInput}
                placeholder="الجنسية"
                value={customerForm.nationality}
                onChange={e => setCustomerForm({
                  ...customerForm,
                  nationality: e.target.value
                })}
              />

              <label style={fieldLabel}>ملاحظات</label>
              <textarea
                style={{ ...formInput, minHeight: 85, resize: 'vertical' }}
                placeholder="ملاحظات عن العميل..."
                value={customerForm.notes}
                onChange={e => setCustomerForm({
                  ...customerForm,
                  notes: e.target.value
                })}
              />

              {customerError && (
                <p style={errorStyle}>{customerError}</p>
              )}

              <div style={modalActions}>
                <button
                  type="button"
                  onClick={() => setShowCustomerForm(false)}
                  style={cancelButton}
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={saveButton}
                >
                  {saving ? 'جاري الحفظ...' : 'حفظ العميل'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// Styles

const centerStyle = {
  background: '#090909',
  color: '#fff',
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
};

const loginStyle = {
  minHeight: '100vh',
  background: '#090909',
  color: '#fff',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: 20,
};

const loginCard = {
  width: '100%',
  maxWidth: 400,
  background: '#141414',
  border: '1px solid #70551c',
  borderRadius: 15,
  padding: 35,
  textAlign: 'center',
  boxShadow: '0 10px 40px #000',
};

const loginInput = {
  width: '100%',
  padding: 14,
  marginBottom: 15,
  background: '#090909',
  border: '1px solid #444',
  borderRadius: 7,
  color: '#fff',
  fontSize: 15,
  boxSizing: 'border-box',
};

const loginButton = {
  width: '100%',
  padding: 14,
  background: '#b89535',
  color: '#090909',
  border: 'none',
  borderRadius: 7,
  fontWeight: 'bold',
  fontSize: 16,
  cursor: 'pointer',
};

const modalOverlay = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.85)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 15,
  zIndex: 1000,
  overflowY: 'auto',
};

const modalCard = {
  background: '#141414',
  border: '1px solid #70551c',
  borderRadius: 15,
  padding: 25,
  width: '100%',
  maxWidth: 480,
  maxHeight: '90vh',
  overflowY: 'auto',
  color: '#fff',
};

const modalHeader = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: 20,
};

const closeButton = {
  background: 'transparent',
  border: 'none',
  color: '#aaa',
  cursor: 'pointer',
};

const fieldLabel = {
  display: 'block',
  color: '#d4af37',
  marginBottom: 7,
  marginTop: 12,
  fontSize: 14,
};

const formInput = {
  display: 'block',
  width: '100%',
  padding: 12,
  background: '#090909',
  border: '1px solid #444',
  borderRadius: 7,
  color: '#fff',
  fontSize: 15,
  boxSizing: 'border-box',
};

const modalActions = {
  display: 'flex',
  gap: 10,
  marginTop: 20,
};

const saveButton = {
  flex: 1,
  padding: 13,
  background: '#b89535',
  color: '#090909',
  border: 'none',
  borderRadius: 7,
  fontWeight: 'bold',
  cursor: 'pointer',
};

const cancelButton = {
  flex: 1,
  padding: 13,
  background: '#292929',
  color: '#fff',
  border: '1px solid #555',
  borderRadius: 7,
  cursor: 'pointer',
};

const sectionHeader = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
  marginTop: 25,
  marginBottom: 20,
};

const emptyStyle = {
  textAlign: 'center',
  padding: '45px 15px',
  color: '#aaa',
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  color: '#eee',
  textAlign: 'right',
  minWidth: 550,
};

const errorStyle = {
  color: '#ff6868',
  background: '#301717',
  padding: 12,
  borderRadius: 7,
  marginTop: 12,
  overflowWrap: 'anywhere',
};

const successStyle = {
  color: '#71d69b',
  background: '#142b1c',
  padding: 12,
  borderRadius: 7,
};
