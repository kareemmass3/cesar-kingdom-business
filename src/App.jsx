
import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Users, Plane, Hotel, Wallet,
  FileText, CalendarDays, Settings, Search,
  Bell, Plus, TrendingUp, Globe, ShieldCheck,
  LogOut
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
                onClick={() => setActive(item.id)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">CESAR KINGDOM © 2026</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h2>مرحباً بك في CESAR KINGDOM</h2>
            <p>نظام إدارة أعمالك في مكان واحد</p>
          </div>

          <div className="top-actions">
            <button className="icon-btn"><Bell /></button>
            <span className="admin">
              {session.user.email}
            </span>
            <button className="icon-btn" onClick={handleLogout} title="تسجيل الخروج">
              <LogOut />
            </button>
          </div>
        </header>

        <div className="content">
          <div className="welcome">
            <div>
              <span>لوحة الإدارة الرئيسية</span>
              <h1>{sections.find(s => s.id === active)?.name}</h1>
              <p>إدارة ومتابعة جميع عمليات الشركة</p>
            </div>

            <button className="add-btn">
              <Plus size={18} /> إضافة جديد
            </button>
          </div>

          {active === 'dashboard' ? (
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
          ) : (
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
              <p>القسم جاهز لربط البيانات وقواعد العمل.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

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

