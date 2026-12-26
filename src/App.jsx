
import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Users, Plane, Hotel, Wallet,
  FileText, CalendarDays, Settings, Search,
  Bell, Plus, TrendingUp, Globe, ShieldCheck,
  LogOut, X, UserPlus, UserCog, KeyRound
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
  const [role, setRole] = useState('');
  const [roleLoading, setRoleLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState('');

  const [active, setActive] = useState('dashboard');
  const [search, setSearch] = useState('');

  // Customers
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

  // Employees
  const [employees, setEmployees] = useState([]);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [employeeSaving, setEmployeeSaving] = useState(false);
  const [employeeError, setEmployeeError] = useState('');
  const [employeeSuccess, setEmployeeSuccess] = useState('');

  const [employeeForm, setEmployeeForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: ''
  });

  // Change employee password
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [newEmployeePassword, setNewEmployeePassword] = useState('');
  const [confirmEmployeePassword, setConfirmEmployeePassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Load user role
  async function loadUserRole(userId) {
    setRoleLoading(true);

    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      setRole('');
      setError('تعذر التحقق من صلاحيات الحساب.');
    } else {
      setRole(data?.role || '');
    }

    setRoleLoading(false);
  }

  // Load customers
  async function loadCustomers() {
    setCustomerError('');

    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setCustomerError(error.message);
      return;
    }

    setCustomers(data || []);
  }

  // Add customer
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

  // Load employees
  async function loadEmployees() {
    setEmployeeError('');

    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setEmployeeError(error.message);
      return;
    }

    setEmployees(data || []);
  }

  // Add employee
  async function handleAddEmployee(e) {
    e.preventDefault();

    setEmployeeSaving(true);
    setEmployeeError('');
    setEmployeeSuccess('');

    try {
      const { data, error } = await supabase.functions.invoke(
        'create-employee',
        {
          body: {
            full_name: employeeForm.full_name.trim(),
            email: employeeForm.email.trim(),
            phone: employeeForm.phone.trim(),
            password: employeeForm.password
          }
        }
      );

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.error || 'تعذر إنشاء الموظف');
      }

      setEmployeeSuccess('تم إنشاء حساب الموظف بنجاح');

      setEmployeeForm({
        full_name: '',
        email: '',
        phone: '',
        password: ''
      });

      setShowEmployeeForm(false);
      await loadEmployees();

    } catch (err) {
      setEmployeeError(err.message || 'حدث خطأ أثناء إنشاء الموظف');
    } finally {
      setEmployeeSaving(false);
    }
  }

  // Change employee password
  async function handleChangeEmployeePassword(e) {
    e.preventDefault();

    setPasswordError('');
    setPasswordSuccess('');

    if (newEmployeePassword.length < 8) {
      setPasswordError('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
      return;
    }

    if (newEmployeePassword !== confirmEmployeePassword) {
      setPasswordError('كلمتا المرور غير متطابقتين');
      return;
    }

    if (!selectedEmployee?.user_id) {
      setPasswordError('لم يتم العثور على حساب الموظف');
      return;
    }

    setPasswordSaving(true);

    try {
      const { data, error } = await supabase.functions.invoke(
        'set-employee-password',
        {
          body: {
            user_id: selectedEmployee.user_id,
            password: newEmployeePassword
          }
        }
      );

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.error || 'تعذر تغيير كلمة المرور');
      }

      setPasswordSuccess('تم تغيير كلمة مرور الموظف بنجاح');

      setNewEmployeePassword('');
      setConfirmEmployeePassword('');

      setTimeout(() => {
        setShowPasswordForm(false);
        setSelectedEmployee(null);
        setPasswordSuccess('');
      }, 1500);

    } catch (err) {
      setPasswordError(err.message || 'حدث خطأ أثناء تغيير كلمة المرور');
    } finally {
      setPasswordSaving(false);
    }
  }

  // Authentication
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) setError(error.message);

      setSession(data?.session ?? null);
      setLoading(false);
    }

    initialize();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (mounted) {
          setSession(currentSession);
          setRole('');
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load role after login
  useEffect(() => {
    if (session?.user?.id) {
      loadUserRole(session.user.id);
    } else {
      setRole('');
    }
  }, [session]);

  // Load data
  useEffect(() => {
    if (!session || roleLoading) return;

    if (active === 'clients') {
      loadCustomers();
    }

    if (active === 'employees' && role === 'admin') {
      loadEmployees();
    }
  }, [active, session, role, roleLoading]);

  // Login
  async function handleLogin(e) {
    e.preventDefault();

    setError('');
    setLoginLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) {
      setError('الإيميل أو كلمة المرور غير صحيحة.');
    } else {
      setSession(data.session);
      setPassword('');
    }

    setLoginLoading(false);
  }

  // Logout
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError('تعذر تسجيل الخروج. حاول مرة أخرى.');
    } else {
      setSession(null);
      setRole('');
      setPassword('');
      setActive('dashboard');
    }
  }

  // Loading
  if (loading || (session && roleLoading)) {
    return (
      <div style={centerStyle}>
        <h2 style={{ color: '#d4af37' }}>CESAR KINGDOM</h2>
        <p>جاري التحقق من الحساب والصلاحيات...</p>
      </div>
    );
  }

  // Login screen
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

          <h3 style={{ marginBottom: 20 }}>تسجيل الدخول</h3>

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

          {error && <p style={errorStyle}>{error}</p>}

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

  const isAdmin = role === 'admin';

  const visibleSections = sections.filter(item =>
    item.id !== 'employees' || isAdmin
  );

  const filteredCustomers = customers.filter(customer => {
    const term = search.toLowerCase();

    return (
      (customer.full_name || '').toLowerCase().includes(term) ||
      (customer.phone || '').toLowerCase().includes(term) ||
      (customer.email || '').toLowerCase().includes(term) ||
      (customer.nationality || '').toLowerCase().includes(term)
    );
  });

  const filteredEmployees = employees.filter(employee => {
    const term = search.toLowerCase();

    return (
      (employee.full_name || '').toLowerCase().includes(term) ||
      (employee.email || '').toLowerCase().includes(term) ||
      (employee.phone || '').toLowerCase().includes(term)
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
          {visibleSections.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={active === item.id ? 'nav active' : 'nav'}
                onClick={() => {
                  setActive(item.id);
                  setSearch('');
                  setEmployeeError('');
                  setEmployeeSuccess('');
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
            <button className="icon-btn" type="button">
              <Bell />
            </button>

            <span className="admin">
              {session.user.email} ({isAdmin ? 'مدير' : 'موظف'})
            </span>

            <button
              className="icon-btn"
              onClick={handleLogout}
              title="تسجيل الخروج"
              type="button"
            >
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

            {active === 'clients' && (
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
            )}

            {active === 'employees' && isAdmin && (
              <button
                className="add-btn"
                onClick={() => {
                  setEmployeeError('');
                  setEmployeeSuccess('');
                  setShowEmployeeForm(true);
                }}
              >
                <UserPlus size={18} />
                إضافة موظف
              </button>
            )}
          </div>

          {/* Dashboard */}
          {active === 'dashboard' && (
            <>
              <div className="stats">
                {[
                  ['إجمالي العملاء', customers.length, Users],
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

          {/* Employees */}
          {active === 'employees' && isAdmin && (
            <div className="panel">

              <div className="search">
                <Search size={18} />
                <input
                  placeholder="ابحث عن موظف بالاسم أو الهاتف أو البريد..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <div style={sectionHeader}>
                <h3>
                  <UserCog size={20} />
                  قائمة الموظفين
                </h3>

                <span style={{ color: '#d4af37' }}>
                  إجمالي الموظفين: {employees.length}
                </span>
              </div>

              {employeeError && (
                <p style={errorStyle}>{employeeError}</p>
              )}

              {employeeSuccess && (
                <p style={successStyle}>{employeeSuccess}</p>
              )}

              {filteredEmployees.length === 0 ? (
                <div style={emptyStyle}>
                  <Users size={42} color="#b89535" />
                  <h3>لا يوجد موظفون حتى الآن</h3>
                  <p>يمكنك إضافة موظف جديد من لوحة المدير.</p>

                  <button
                    className="add-btn"
                    onClick={() => setShowEmployeeForm(true)}
                  >
                    <UserPlus size={18} />
                    إضافة أول موظف
                  </button>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th>اسم الموظف</th>
                        <th>الهاتف</th>
                        <th>البريد الإلكتروني</th>
                        <th>الدور</th>
                        <th>الحالة</th>
                        <th>إدارة الحساب</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredEmployees.map(employee => (
                        <tr key={employee.id}>
                          <td>{employee.full_name}</td>
                          <td>{employee.phone || '-'}</td>
                          <td>{employee.email || '-'}</td>
                          <td>موظف</td>
                          <td>
                            <span style={{
                              color: employee.is_active
                                ? '#71d69b'
                                : '#ff6868'
                            }}>
                              {employee.is_active ? 'نشط' : 'غير نشط'}
                            </span>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="add-btn"
                              onClick={() => {
                                setSelectedEmployee(employee);
                                setNewEmployeePassword('');
                                setConfirmEmployeePassword('');
                                setPasswordError('');
                                setPasswordSuccess('');
                                setShowPasswordForm(true);
                              }}
                            >
                              <KeyRound size={16} />
                              تغيير كلمة المرور
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          )}

          {/* Other sections */}
          {active !== 'dashboard' &&
            active !== 'clients' &&
            active !== 'employees' && (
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

      {/* Change Employee Password Modal */}
      {showPasswordForm && isAdmin && selectedEmployee && (
        <div style={modalOverlay}>
          <div style={modalCard} dir="rtl">

            <div style={modalHeader}>
              <div>
                <h2 style={{ color: '#d4af37', margin: 0 }}>
                  تغيير كلمة المرور
                </h2>
                <p style={{ color: '#aaa', marginTop: 8 }}>
                  {selectedEmployee.full_name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm(false);
                  setSelectedEmployee(null);
                }}
                style={closeButton}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleChangeEmployeePassword}>

              <label style={fieldLabel}>كلمة المرور الجديدة</label>
              <input
                style={formInput}
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={newEmployeePassword}
                onChange={e => setNewEmployeePassword(e.target.value)}
                placeholder="8 أحرف على الأقل"
                required
              />

              <label style={fieldLabel}>تأكيد كلمة المرور</label>
              <input
                style={formInput}
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={confirmEmployeePassword}
                onChange={e => setConfirmEmployeePassword(e.target.value)}
                placeholder="أعد كتابة كلمة المرور"
                required
              />

              {passwordError && (
                <p style={errorStyle}>{passwordError}</p>
              )}

              {passwordSuccess && (
                <p style={successStyle}>{passwordSuccess}</p>
              )}

              <div style={modalActions}>
                <button
                  type="button"
                  style={cancelButton}
                  onClick={() => {
                    setShowPasswordForm(false);
                    setSelectedEmployee(null);
                  }}
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  style={saveButton}
                  disabled={passwordSaving}
                >
                  {passwordSaving
                    ? 'جاري التغيير...'
                    : 'حفظ كلمة المرور'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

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
                style={{
                  ...formInput,
                  minHeight: 85,
                  resize: 'vertical'
                }}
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

      {/* Add Employee Modal */}
      {showEmployeeForm && isAdmin && (
        <div style={modalOverlay}>
          <div style={modalCard} dir="rtl">

            <div style={modalHeader}>
              <div>
                <h2 style={{ color: '#d4af37', margin: 0 }}>
                  إضافة موظف جديد
                </h2>
                <p style={{ color: '#aaa', marginTop: 8 }}>
                  إنشاء حساب دخول للموظف
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEmployeeForm(false)}
                style={closeButton}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleAddEmployee}>

              <label style={fieldLabel}>اسم الموظف *</label>
              <input
                style={formInput}
                placeholder="الاسم بالكامل"
                value={employeeForm.full_name}
                onChange={e => setEmployeeForm({
                  ...employeeForm,
                  full_name: e.target.value
                })}
                required
              />

              <label style={fieldLabel}>البريد الإلكتروني *</label>
              <input
                style={formInput}
                type="email"
                placeholder="employee@email.com"
                value={employeeForm.email}
                onChange={e => setEmployeeForm({
                  ...employeeForm,
                  email: e.target.value
                })}
                required
              />

              <label style={fieldLabel}>رقم الهاتف</label>
              <input
                style={formInput}
                type="tel"
                placeholder="رقم الهاتف"
                value={employeeForm.phone}
                onChange={e => setEmployeeForm({
                  ...employeeForm,
                  phone: e.target.value
                })}
              />

              <label style={fieldLabel}>كلمة مرور الموظف *</label>
              <input
                style={formInput}
                type="password"
                placeholder="8 أحرف على الأقل"
                minLength={8}
                autoComplete="new-password"
                value={employeeForm.password}
                onChange={e => setEmployeeForm({
                  ...employeeForm,
                  password: e.target.value
                })}
                required
              />

              <div style={{
                background: '#202018',
                border: '1px solid #70551c',
                borderRadius: 8,
                padding: 12,
                marginTop: 18,
                color: '#ddd',
                fontSize: 13,
                lineHeight: 1.8
              }}>
                <ShieldCheck size={18} color="#d4af37" />
                <p style={{ margin: 5 }}>
                  سيتم إنشاء الموظف بصلاحية مشاهدة الأقسام فقط.
                  الإضافة والتعديل والحذف غير مسموحة مبدئيًا.
                </p>
              </div>

              {employeeError && (
                <p style={errorStyle}>{employeeError}</p>
              )}

              <div style={modalActions}>
                <button
                  type="button"
                  onClick={() => setShowEmployeeForm(false)}
                  style={cancelButton}
                >
                  إلغاء
                </button>

                <button
                  type="submit"
                  disabled={employeeSaving}
                  style={saveButton}
                >
                  {employeeSaving
                    ? 'جاري إنشاء الحساب...'
                    : 'إنشاء الموظف'}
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
  minWidth: 650,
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
