import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard, Building2, Users, CreditCard, Sliders, Coins, Gem, Landmark,
  PiggyBank, ShieldCheck, ShoppingBag, Smartphone, Plane, Wallet, Bell, Megaphone,
  BarChart3, LifeBuoy, UserCog, Search, Shield, LogOut, ChevronDown,
} from 'lucide-react';
import {
  ADMIN_ROLES,
  AdminModuleKey,
  AdminRoleCode,
  INITIAL_COMMUNITIES,
  INITIAL_MEMBERS,
  INITIAL_PAYMENTS,
  INITIAL_SERVICES,
  INITIAL_TICKETS,
  ROLE_ALLOWED_MODULES,
} from './data/adminData';
import { AdminLoginScreen, AdminSession } from './components/AdminLoginScreen';
import { DashboardView } from './components/DashboardView';
import { ModuleViews } from './components/ModuleViews';
import { TopNavbarAlerts } from './components/TopNavbarAlerts';
import mcLogo from './assets/MC_logo2.png';

const NAV_GROUPS: Array<{
  group: string;
  items: Array<{ key: AdminModuleKey; label: string; icon: React.ReactNode }>;
}> = [
  {
    group: 'Core Platform',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
      { key: 'communities', label: 'Community Management', icon: <Building2 size={17} /> },
      { key: 'members', label: 'Member & KYC Mgmt', icon: <Users size={17} /> },
      { key: 'memberships', label: 'Membership (₹2,150)', icon: <CreditCard size={17} /> },
      { key: 'services', label: 'Service Configurator', icon: <Sliders size={17} /> },
    ],
  },
  {
    group: 'Financial & Ecosystem',
    items: [
      { key: 'chits', label: 'Chit Management', icon: <Coins size={17} /> },
      { key: 'gold', label: 'Gold Schemes', icon: <Gem size={17} /> },
      { key: 'loans', label: 'Loan Management', icon: <Landmark size={17} /> },
      { key: 'pigmy', label: 'Pigmy Collections', icon: <PiggyBank size={17} /> },
      { key: 'insurance', label: 'Insurance Policies', icon: <ShieldCheck size={17} /> },
      { key: 'ecommerce', label: 'E-commerce Mart', icon: <ShoppingBag size={17} /> },
      { key: 'recharge', label: 'Recharge & FASTag', icon: <Smartphone size={17} /> },
      { key: 'travel', label: 'Travel Schemes', icon: <Plane size={17} /> },
    ],
  },
  {
    group: 'Finance, Ops & RBAC',
    items: [
      { key: 'payments', label: 'Payment & Webhooks', icon: <Wallet size={17} /> },
      { key: 'notifications', label: 'Notification Engine', icon: <Bell size={17} /> },
      { key: 'advertisements', label: 'Advertisements', icon: <Megaphone size={17} /> },
      { key: 'reports', label: 'Reports & Analytics', icon: <BarChart3 size={17} /> },
      { key: 'support', label: 'Support Tickets', icon: <LifeBuoy size={17} /> },
      { key: 'roles', label: 'Users, RBAC & Audit', icon: <UserCog size={17} /> },
    ],
  },
];

export function App() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [activeRole, setActiveRole] = useState<AdminRoleCode>(() => session?.role || 'SUPER_ADMIN');
  const [activeModule, setActiveModule] = useState<AdminModuleKey>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Pull-to-close / Pull-to-open sidebar state & profile dropdown
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDraggingSidebar, setIsDraggingSidebar] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const dragStartXRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const [communities, setCommunities] = useState(INITIAL_COMMUNITIES);
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [auditLogs, setAuditLogs] = useState([
    { id: 'al1', actor: 'Vikram Rao (SUPER_ADMIN)', action: 'SYSTEM_SEED_VERIFIED', target: '10 Ecosystem Services', at: '2026-12-05 09:00' },
    { id: 'al2', actor: 'Finance Webhook', action: 'PAYMENT_CAPTURED_RAZORPAY', target: 'ORD-1733391001 (₹2,150)', at: '2026-12-04 10:15' },
  ]);

  useEffect(() => {
    if (!session || session.isOfflineDemo || !session.accessToken) return;
    const headers = { Authorization: `Bearer ${session.accessToken}` };
    Promise.all([
      fetch('/api/v1/communities/admin/all', { headers }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/v1/members/admin/list', { headers }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([commData, memData]) => {
        if (Array.isArray(commData) && commData.length > 0) {
          setCommunities(
            commData.map((c: Record<string, unknown>) => ({
              id: String(c.id),
              code: String(c.code),
              name: String(c.name),
              category: String(c.category || 'TRADE'),
              locality: String(c.locality || 'Central'),
              city: String(c.city || ''),
              pincode: String(c.pincode || ''),
              isFreeRegistration: Boolean(c.isFreeRegistration ?? true),
              membersCount: Number((c._count as Record<string, number> | undefined)?.members || 0),
              status: (c.status as 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED') || 'ACTIVE',
            })),
          );
        }
        if (Array.isArray(memData) && memData.length > 0) {
          setMembers(
            memData.map((u: Record<string, unknown>) => {
              const prof = u.profile as Record<string, unknown> | undefined;
              const mems = (u.memberships as Array<Record<string, unknown>>) || [];
              const comms = (u.communityMemberships as Array<{ community?: { name?: string } }>) || [];
              return {
                id: String(u.id),
                fullName: String(prof?.fullName || u.email || u.mobile || 'Member'),
                mobile: String(u.mobile || '—'),
                email: String(u.email || '—'),
                community: String(comms[0]?.community?.name || 'Unassigned'),
                membershipNo: String(mems[0]?.membershipNumber || '—'),
                referralCode: String(u.referralCode || '—'),
                bonusPoints: Number(u.bonusPoints || 0),
                membershipStatus: (mems[0]?.status as 'ACTIVE' | 'PENDING_PAYMENT' | 'EXPIRED') || 'PENDING_PAYMENT',
                kycStatus: (u.kycStatus as 'VERIFIED' | 'PENDING' | 'NOT_SUBMITTED' | 'REJECTED') || 'NOT_SUBMITTED',
                joinedAt: String(u.createdAt || '').slice(0, 10),
              };
            }),
          );
        }
      })
      .catch(() => {});
  }, [session]);

  useEffect(() => {
    if (!isDraggingSidebar) return;
    const handlePointerMove = (e: PointerEvent) => {
      if (dragStartXRef.current === null) return;
      const deltaX = e.clientX - dragStartXRef.current;
      if (Math.abs(deltaX) > 8) didDragRef.current = true;
      if (deltaX < -35) {
        setSidebarCollapsed(true);
      } else if (deltaX > 35) {
        setSidebarCollapsed(false);
      }
    };
    const handlePointerUp = () => {
      dragStartXRef.current = null;
      setIsDraggingSidebar(false);
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDraggingSidebar]);

  const filteredMembers = useMemo(() => {
    if (!searchQuery.trim()) return members;
    const q = searchQuery.toLowerCase();
    return members.filter(
      (m) => m.fullName.toLowerCase().includes(q) || m.membershipNo.toLowerCase().includes(q) || m.mobile.includes(q),
    );
  }, [members, searchQuery]);

  if (!session) {
    return (
      <AdminLoginScreen
        onLogin={(s) => {
          setSession(s);
          setActiveRole(s.role);
        }}
      />
    );
  }

  const allowedModules = ROLE_ALLOWED_MODULES[activeRole];
  const pendingKycCount = members.filter((m) => m.kycStatus === 'PENDING').length;
  const openTicketsCount = tickets.filter((t) => t.status !== 'RESOLVED').length;
  const pendingPayCount = payments.filter((p) => p.status === 'PENDING').length;

  const badgeByModule: Partial<Record<AdminModuleKey, number>> = {
    members: pendingKycCount,
    support: openTicketsCount,
    payments: pendingPayCount,
  };

  const handleRoleChange = (role: AdminRoleCode) => {
    setActiveRole(role);
    if (!ROLE_ALLOWED_MODULES[role].includes(activeModule)) {
      setActiveModule('dashboard');
    }
  };

  const addAudit = (action: string, target: string) => {
    const roleLabel = ADMIN_ROLES.find((r) => r.code === activeRole)?.name || activeRole;
    setAuditLogs((prev) => [
      { id: `al_${Date.now()}`, actor: `${roleLabel}`, action, target, at: new Date().toISOString().slice(0, 16).replace('T', ' ') },
      ...prev,
    ]);
  };

  const exportCsv = () => {
    const header = 'OrderNumber,Member,Purpose,Gateway,AmountINR,Status,Invoice\n';
    const rows = payments
      .map((p) => `${p.orderNumber},"${p.memberName}",${p.purpose},${p.gateway},${p.amount},${p.status},${p.invoiceNo}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meenakshi-community-erp-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addAudit('REPORT_CSV_EXPORTED', 'Payments & Memberships');
  };

  return (
    <div className="layout-shell">
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${isDraggingSidebar ? 'dragging' : ''}`}>
        <div className="sidebar-brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src={mcLogo}
              alt="Meenakshi Community Logo"
              style={{
                width: sidebarCollapsed ? 38 : 44,
                height: 36,
                objectFit: 'contain',
                flexShrink: 0,
                mixBlendMode: 'multiply',
              }}
            />
            {!sidebarCollapsed && (
              <div>
                <div style={{ fontWeight: 800, fontSize: 15, color: '#0f172a', lineHeight: 1.15 }}>
                  Meenakshi Community
                </div>
                <div style={{ fontSize: 11, color: '#0061df', fontWeight: 800, letterSpacing: '0.04em' }}>CRM</div>
              </div>
            )}
          </div>
        </div>

        <div className="sidebar-scroll">
          {NAV_GROUPS.map((grp) => {
            const visibleItems = grp.items.filter((i) => allowedModules.includes(i.key));
            if (visibleItems.length === 0) return null;
            return (
              <div key={grp.group}>
                <div className="nav-section-label">{grp.group}</div>
                {visibleItems.map((item) => {
                  const badgeCount = badgeByModule[item.key] || 0;
                  return (
                    <button
                      key={item.key}
                      className={`nav-item ${activeModule === item.key ? 'active' : ''}`}
                      onClick={() => setActiveModule(item.key)}
                      title={sidebarCollapsed ? item.label : undefined}
                    >
                      <span style={{ display: 'inline-flex', flexShrink: 0 }}>{item.icon}</span>
                      {!sidebarCollapsed && <span>{item.label}</span>}
                      {!sidebarCollapsed && badgeCount > 0 && (
                        <span className="nav-badge">{badgeCount}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="sidebar-footer-wave">
          <div style={{ fontSize: 12, fontWeight: 700, color: '#e0f2fe', lineHeight: 1.45 }}>
            Build Stronger{'\n'}Communities Together
          </div>
        </div>

        {/* Pull-to-close / Pull-to-open interactive edge rail */}
        <div
          className="sidebar-pull-handle"
          title="Drag or click to collapse / expand sidebar"
          onPointerDown={(e) => {
            dragStartXRef.current = e.clientX;
            didDragRef.current = false;
            setIsDraggingSidebar(true);
          }}
          onClick={() => {
            if (!didDragRef.current) setSidebarCollapsed((c) => !c);
          }}
        >
          <div className="sidebar-pull-pill" />
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="search-box">
            <Search size={16} color="#64748b" />
            <input
              placeholder="Search members, contacts, or communities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <TopNavbarAlerts
              members={members}
              payments={payments}
              communities={communities}
              tickets={tickets}
              onNavigate={setActiveModule}
            />

            {/* Profile Dropdown Trigger (Name, Email, Role Switcher, Logout) */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="profile-trigger-btn"
                onClick={() => setProfileMenuOpen((o) => !o)}
              >
                <div className="profile-avatar">
                  {session.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>{session.fullName}</div>
                  <div style={{ fontSize: 11.5, color: '#64748b' }}>
                    {ADMIN_ROLES.find((r) => r.code === activeRole)?.name || activeRole}
                  </div>
                </div>
                <ChevronDown size={15} color="#64748b" />
              </button>

              {profileMenuOpen && (
                <div className="profile-popover">
                  <div style={{ padding: '12px 14px', borderBottom: '1px solid #e5eaf3' }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>{session.fullName}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{session.email}</div>
                    {/* <div style={{ fontSize: 11, color: '#0061df', fontWeight: 700, marginTop: 4 }}>
                      {session.isOfflineDemo ? 'Demo Mode' : 'Live PostgreSQL DB'}
                    </div> */}
                  </div>

                  <div style={{ padding: '10px 14px', borderBottom: '1px solid #f1f5f9' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                      <Shield size={13} color="#0061df" /> Switch RBAC Role
                    </label>
                    <select
                      value={activeRole}
                      onChange={(e) => handleRoleChange(e.target.value as AdminRoleCode)}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5, fontWeight: 600, color: '#0f172a', background: '#f8fafc' }}
                    >
                      {ADMIN_ROLES.map((r) => (
                        <option key={r.code} value={r.code}>{r.name}</option>
                      ))}
                    </select>
                  </div>

                  <div style={{ padding: 8 }}>
                    <button
                      type="button"
                      className="btn"
                      style={{ width: '100%', justifyContent: 'flex-start', color: '#dc2626', border: 'none', background: '#fef2f2' }}
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setSession(null);
                      }}
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content-pad">
          {activeModule === 'dashboard' ? (
            <DashboardView
              communities={communities}
              members={filteredMembers}
              payments={payments}
              services={services}
              tickets={tickets}
              isOfflineDemo={session.isOfflineDemo}
              onNavigate={setActiveModule}
              onExportCsv={exportCsv}
            />
          ) : (
            <ModuleViews
              activeModule={activeModule}
              activeRole={activeRole}
              accessToken={session.accessToken}
              isOfflineDemo={session.isOfflineDemo}
              communities={communities}
              setCommunities={setCommunities}
              members={filteredMembers}
              setMembers={setMembers}
              services={services}
              setServices={setServices}
              payments={payments}
              setPayments={setPayments}
              tickets={tickets}
              setTickets={setTickets}
              auditLogs={auditLogs}
              addAudit={addAudit}
              onExportCsv={exportCsv}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
