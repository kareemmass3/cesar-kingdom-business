import React, { useState } from 'react';
import {
  LayoutDashboard, Users, Plane, Hotel, Wallet,
  FileText, CalendarDays, Settings, Menu, Search,
  Bell, Plus, TrendingUp, Globe, ShieldCheck
} from 'lucide-react';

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
  const [active, setActive] = useState('dashboard');
  const [search, setSearch] = useState('');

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
            <span className="admin">ADMIN</span>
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
