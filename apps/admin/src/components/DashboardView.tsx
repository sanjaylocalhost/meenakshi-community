import React, { useState } from 'react';
import {
  Users,
  IndianRupee,
  Crown,
  Ticket,
  Calendar,
  Zap,
  CheckCircle,
  Building2,
  Megaphone,
  Download,
  ShieldCheck,
  Clock,
  UserPlus,
  CreditCard,
  AlertCircle,
  Sliders,
  Coins,
  Gem,
  Landmark,
  PiggyBank,
  ShoppingBag,
  Smartphone,
  Plane,
  Wallet,
  Bell,
  BarChart3,
  LifeBuoy,
  UserCog,
} from 'lucide-react';
import {
  AdminModuleKey,
  CommunityItem,
  MemberItem,
  PaymentItem,
  ServiceItem,
  SupportTicketItem,
  formatInr,
} from '../data/adminData';

interface DashboardViewProps {
  communities: CommunityItem[];
  members: MemberItem[];
  payments: PaymentItem[];
  services: ServiceItem[];
  tickets: SupportTicketItem[];
  isOfflineDemo?: boolean;
  onNavigate: (mod: AdminModuleKey) => void;
  onExportCsv: () => void;
}

interface ModuleStatusCardItem {
  key: AdminModuleKey;
  group: 'CORE' | 'FINANCIAL' | 'OPS';
  title: string;
  metric: string;
  subtext: string;
  emotion: string;
  emotionLabel: string;
  emotionBg: string;
  emotionColor: string;
  accent: string;
  iconBg: string;
  progress: number;
  icon: React.ReactNode;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  communities,
  members,
  payments,
  services,
  tickets,
  onNavigate,
  onExportCsv,
}) => {
  const [groupFilter, setGroupFilter] = useState<'ALL' | 'CORE' | 'FINANCIAL' | 'OPS'>('ALL');

  const activeMemberships = members.filter((m) => m.membershipStatus === 'ACTIVE').length;
  const pendingKyc = members.filter((m) => m.kycStatus === 'PENDING').length;
  const openTickets = tickets.filter((t) => t.status !== 'RESOLVED').length;
  const pendingPayments = payments.filter((p) => p.status === 'PENDING').length;
  const activeComms = communities.filter((c) => c.status === 'ACTIVE').length;
  const enabledServices = services.filter((s) => s.enabled).length;
  const totalRevenue = payments
    .filter((p) => p.status === 'SUCCESS')
    .reduce((acc, p) => acc + p.amount, 0);

  const moduleCards: ModuleStatusCardItem[] = [
    {
      key: 'communities',
      group: 'CORE',
      title: 'Community Management',
      metric: `${activeComms} / ${communities.length} Active`,
      subtext: 'Free ₹0 locality registration',
      emotion: '🤝',
      emotionLabel: 'Growing',
      emotionBg: '#dcfce7',
      emotionColor: '#059669',
      accent: '#0284c7',
      iconBg: '#e0f2fe',
      progress: 88,
      icon: <Building2 size={18} color="#0284c7" />,
    },
    {
      key: 'members',
      group: 'CORE',
      title: 'Member & KYC Mgmt',
      metric: `${(12451 + members.length).toLocaleString('en-IN')}`,
      subtext: `${pendingKyc} KYC awaiting review`,
      emotion: pendingKyc > 0 ? '🧐' : '😊',
      emotionLabel: pendingKyc > 0 ? 'Review KYC' : 'Verified',
      emotionBg: pendingKyc > 0 ? '#fef3c7' : '#dcfce7',
      emotionColor: pendingKyc > 0 ? '#b45309' : '#059669',
      accent: '#0061df',
      iconBg: '#e8f1ff',
      progress: 92,
      icon: <Users size={18} color="#0061df" />,
    },
    {
      key: 'memberships',
      group: 'CORE',
      title: 'Membership (₹2,150)',
      metric: `${(9830 + activeMemberships).toLocaleString('en-IN')}`,
      subtext: 'QR digital cards issued',
      emotion: '🌟',
      emotionLabel: 'Thriving',
      emotionBg: '#ede9fe',
      emotionColor: '#6d28d9',
      accent: '#7c3aed',
      iconBg: '#ede9fe',
      progress: 84,
      icon: <Crown size={18} color="#7c3aed" />,
    },
    {
      key: 'services',
      group: 'CORE',
      title: 'Service Configurator',
      metric: `${enabledServices} / 10 Live`,
      subtext: 'Dynamic app toggles',
      emotion: '⚡',
      emotionLabel: 'Live',
      emotionBg: '#dcfce7',
      emotionColor: '#059669',
      accent: '#059669',
      iconBg: '#dcfce7',
      progress: enabledServices * 10,
      icon: <Sliders size={18} color="#059669" />,
    },
    {
      key: 'chits',
      group: 'FINANCIAL',
      title: 'Chit Management',
      metric: '1,840 Enrolled',
      subtext: '2 active chit groups · Auctions',
      emotion: '🔥',
      emotionLabel: 'Popular',
      emotionBg: '#ffedd5',
      emotionColor: '#c2410c',
      accent: '#ea580c',
      iconBg: '#ffedd5',
      progress: 82,
      icon: <Coins size={18} color="#ea580c" />,
    },
    {
      key: 'gold',
      group: 'FINANCIAL',
      title: 'Gold Schemes',
      metric: '2,390 Savers',
      subtext: '22K 916 · 8.5% bonus plans',
      emotion: '✨',
      emotionLabel: 'Shining',
      emotionBg: '#fef3c7',
      emotionColor: '#b45309',
      accent: '#d97706',
      iconBg: '#fef3c7',
      progress: 86,
      icon: <Gem size={18} color="#d97706" />,
    },
    {
      key: 'loans',
      group: 'FINANCIAL',
      title: 'Loan Management',
      metric: '980 Active',
      subtext: 'NBFC underwriting & EMIs',
      emotion: '💼',
      emotionLabel: 'Steady',
      emotionBg: '#e0f2fe',
      emotionColor: '#0369a1',
      accent: '#0284c7',
      iconBg: '#e0f2fe',
      progress: 72,
      icon: <Landmark size={18} color="#0284c7" />,
    },
    {
      key: 'pigmy',
      group: 'FINANCIAL',
      title: 'Pigmy Collections',
      metric: '3,150 Accounts',
      subtext: 'Field agent daily receipts',
      emotion: '🪙',
      emotionLabel: 'Daily Flow',
      emotionBg: '#dcfce7',
      emotionColor: '#047857',
      accent: '#059669',
      iconBg: '#dcfce7',
      progress: 90,
      icon: <PiggyBank size={18} color="#059669" />,
    },
    {
      key: 'insurance',
      group: 'FINANCIAL',
      title: 'Insurance Policies',
      metric: '2,110 Policies',
      subtext: 'Health, life & shop shield',
      emotion: '🛡️',
      emotionLabel: 'Protected',
      emotionBg: '#e8f1ff',
      emotionColor: '#0061df',
      accent: '#0061df',
      iconBg: '#e8f1ff',
      progress: 76,
      icon: <ShieldCheck size={18} color="#0061df" />,
    },
    {
      key: 'ecommerce',
      group: 'FINANCIAL',
      title: 'E-commerce Mart',
      metric: '4,120 Orders',
      subtext: 'Community goods & POS',
      emotion: '🛍️',
      emotionLabel: 'Active',
      emotionBg: '#fce7f3',
      emotionColor: '#be185d',
      accent: '#db2777',
      iconBg: '#fce7f3',
      progress: 79,
      icon: <ShoppingBag size={18} color="#db2777" />,
    },
    {
      key: 'recharge',
      group: 'FINANCIAL',
      title: 'Recharge & FASTag',
      metric: '9,480 Txns',
      subtext: 'BBPS bills · 99.7% uptime',
      emotion: '🚀',
      emotionLabel: 'Fast',
      emotionBg: '#dcfce7',
      emotionColor: '#059669',
      accent: '#059669',
      iconBg: '#dcfce7',
      progress: 96,
      icon: <Smartphone size={18} color="#059669" />,
    },
    {
      key: 'travel',
      group: 'FINANCIAL',
      title: 'Travel Schemes',
      metric: '740 Bookings',
      subtext: 'Kashi & Coorg group tours',
      emotion: '✈️',
      emotionLabel: 'Booking',
      emotionBg: '#e0f2fe',
      emotionColor: '#0284c7',
      accent: '#0284c7',
      iconBg: '#e0f2fe',
      progress: 64,
      icon: <Plane size={18} color="#0284c7" />,
    },
    {
      key: 'payments',
      group: 'OPS',
      title: 'Payment & Webhooks',
      metric: formatInr(5875250 + totalRevenue),
      subtext: `${pendingPayments} pending reconciliation`,
      emotion: pendingPayments > 0 ? '⚠️' : '💚',
      emotionLabel: pendingPayments > 0 ? 'Check Order' : 'Synced',
      emotionBg: pendingPayments > 0 ? '#fef3c7' : '#dcfce7',
      emotionColor: pendingPayments > 0 ? '#b45309' : '#059669',
      accent: '#059669',
      iconBg: '#dcfce7',
      progress: 94,
      icon: <Wallet size={18} color="#059669" />,
    },
    {
      key: 'notifications',
      group: 'OPS',
      title: 'Notification Engine',
      metric: '98.8% Delivered',
      subtext: 'WhatsApp, SMS, Email, Push',
      emotion: '📣',
      emotionLabel: 'Connected',
      emotionBg: '#e8f1ff',
      emotionColor: '#0061df',
      accent: '#0061df',
      iconBg: '#e8f1ff',
      progress: 98,
      icon: <Bell size={18} color="#0061df" />,
    },
    {
      key: 'advertisements',
      group: 'OPS',
      title: 'Advertisements',
      metric: '2 Live Banners',
      subtext: 'Home & service promos',
      emotion: '🎯',
      emotionLabel: 'Engaging',
      emotionBg: '#ede9fe',
      emotionColor: '#7c3aed',
      accent: '#7c3aed',
      iconBg: '#ede9fe',
      progress: 80,
      icon: <Megaphone size={18} color="#7c3aed" />,
    },
    {
      key: 'reports',
      group: 'OPS',
      title: 'Reports & Analytics',
      metric: 'CSV Ready',
      subtext: 'Statutory & GST ledgers',
      emotion: '📊',
      emotionLabel: 'Updated',
      emotionBg: '#e0f2fe',
      emotionColor: '#0284c7',
      accent: '#0284c7',
      iconBg: '#e0f2fe',
      progress: 100,
      icon: <BarChart3 size={18} color="#0284c7" />,
    },
    {
      key: 'support',
      group: 'OPS',
      title: 'Support Tickets',
      metric: `${openTickets} Open`,
      subtext: 'Member SLA & complaints',
      emotion: openTickets > 0 ? '💬' : '🎉',
      emotionLabel: openTickets > 0 ? 'Respond' : 'All Clear',
      emotionBg: openTickets > 0 ? '#fee2e2' : '#dcfce7',
      emotionColor: openTickets > 0 ? '#dc2626' : '#059669',
      accent: '#dc2626',
      iconBg: '#fee2e2',
      progress: openTickets > 0 ? 60 : 100,
      icon: <LifeBuoy size={18} color="#dc2626" />,
    },
    {
      key: 'roles',
      group: 'OPS',
      title: 'Users, RBAC & Audit',
      metric: '8 Admin Roles',
      subtext: 'Immutable audit trail active',
      emotion: '🔐',
      emotionLabel: 'Secured',
      emotionBg: '#dcfce7',
      emotionColor: '#047857',
      accent: '#0f172a',
      iconBg: '#f1f5f9',
      progress: 100,
      icon: <UserCog size={18} color="#0f172a" />,
    },
  ];

  const visibleCards =
    groupFilter === 'ALL'
      ? moduleCards
      : moduleCards.filter((c) => c.group === groupFilter);

  return (
    <div>
      {/* Dashboard Header + Module Filter Pills */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0f172a' }}>Dashboard</h1>
          <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
            Live module status cards across all 18 CRM menus — click any card to open.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {([
            ['ALL', 'All Menus (18)'],
            ['CORE', 'Core Platform'],
            ['FINANCIAL', 'Financial Services'],
            ['OPS', 'Finance & Ops'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${groupFilter === key ? 'btn-primary' : ''}`}
              onClick={() => setGroupFilter(key)}
            >
              {label}
            </button>
          ))}
          <button className="btn btn-sm" style={{ background: '#ffffff' }}>
            <Calendar size={14} color="#475569" />
            <span>Last 30 Days</span>
          </button>
        </div>
      </div>

      {/* Animated All-Module Status Cards with Emotion Micro-Interactions */}
      <div className="module-cards-grid">
        {visibleCards.map((card, index) => (
          <button
            key={card.key}
            type="button"
            className="module-status-card"
            style={{
              animationDelay: `${index * 35}ms`,
              ['--card-accent' as string]: card.accent,
            }}
            onClick={() => onNavigate(card.key)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div className="module-card-icon" style={{ background: card.iconBg }}>
                {card.icon}
              </div>
              <span
                className="emotion-pill"
                style={{ background: card.emotionBg, color: card.emotionColor }}
              >
                <span className="emotion-emoji">{card.emotion}</span>
                <span>{card.emotionLabel}</span>
              </span>
            </div>

            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>{card.title}</div>
            <div className="tabular-nums" style={{ fontSize: 19, fontWeight: 800, color: '#0f172a', marginTop: 3 }}>
              {card.metric}
            </div>
            <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 3 }}>{card.subtext}</div>

            <div className="module-progress-track">
              <div
                className="module-progress-fill"
                style={{ width: `${card.progress}%`, background: card.accent }}
              />
            </div>
          </button>
        ))}
      </div>

      {/* Middle Row: Area Chart + Donut + Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.65fr 1.15fr 0.9fr', gap: 16, marginBottom: 18 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Income vs Service Payout Overview</div>
            <span className="pill pill-info">This Month ▾</span>
          </div>
          <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#475569', marginBottom: 8 }}>
            <span><strong style={{ color: '#0061df' }}>●</strong> Gross Income</span>
            <span><strong style={{ color: '#10b981' }}>●</strong> Partner Settlements</span>
          </div>
          <svg viewBox="0 0 460 175" style={{ width: '100%', height: 175 }}>
            <defs>
              <linearGradient id="incomeArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0061df" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0061df" stopOpacity="0.01" />
              </linearGradient>
            </defs>
            <text x="4" y="28" fontSize="10" fill="#94a3b8">8L</text>
            <text x="4" y="75" fontSize="10" fill="#94a3b8">4L</text>
            <text x="4" y="118" fontSize="10" fill="#94a3b8">2L</text>
            <text x="4" y="150" fontSize="10" fill="#94a3b8">0K</text>
            <line x1="28" y1="24" x2="445" y2="24" stroke="#f1f5f9" />
            <line x1="28" y1="70" x2="445" y2="70" stroke="#f1f5f9" />
            <line x1="28" y1="114" x2="445" y2="114" stroke="#f1f5f9" />
            <line x1="28" y1="146" x2="445" y2="146" stroke="#e2e8f0" />

            <polygon
              fill="url(#incomeArea)"
              points="35,126 105,102 175,92 245,86 315,62 380,44 438,24 438,146 35,146"
            />
            <polyline
              fill="none"
              stroke="#0061df"
              strokeWidth="2.6"
              points="35,126 105,102 175,92 245,86 315,62 380,44 438,24"
            />
            {[
              [35, 126], [105, 102], [175, 92], [245, 86], [315, 62], [380, 44], [438, 24],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#0061df" stroke="#ffffff" strokeWidth="1.5" />
            ))}

            <polyline
              fill="none"
              stroke="#10b981"
              strokeWidth="2.2"
              strokeDasharray="4 4"
              points="35,134 105,118 175,112 245,106 315,92 380,78 438,68"
            />
            {[
              [35, 134], [105, 118], [175, 112], [245, 106], [315, 92], [380, 78], [438, 68],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="3" fill="#10b981" />
            ))}

            <text x="32" y="166" fontSize="10" fill="#64748b">01 Nov</text>
            <text x="165" y="166" fontSize="10" fill="#64748b">11 Nov</text>
            <text x="300" y="166" fontSize="10" fill="#64748b">21 Nov</text>
            <text x="405" y="166" fontSize="10" fill="#64748b">05 Dec</text>
          </svg>
        </div>

        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Revenue Distribution</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <svg viewBox="0 0 120 120" style={{ width: 116, height: 116, flexShrink: 0 }}>
              <circle cx="60" cy="60" r="44" fill="none" stroke="#e2e8f0" strokeWidth="16" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#0061df" strokeWidth="16" strokeDasharray="105 276" strokeDashoffset="0" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#10b981" strokeWidth="16" strokeDasharray="78 276" strokeDashoffset="-105" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#f59e0b" strokeWidth="16" strokeDasharray="55 276" strokeDashoffset="-183" />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#8b5cf6" strokeWidth="16" strokeDasharray="38 276" strokeDashoffset="-238" />
              <text x="60" y="57" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">₹58.7L</text>
              <text x="60" y="70" textAnchor="middle" fontSize="9" fill="#64748b">Total</text>
            </svg>
            <div style={{ fontSize: 12, display: 'grid', gap: 9, width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span><strong style={{ color: '#0061df' }}>●</strong> ₹2,150 Fee</span>
                <strong>38%</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span><strong style={{ color: '#10b981' }}>●</strong> Chits & Gold</span>
                <strong>28%</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span><strong style={{ color: '#f59e0b' }}>●</strong> Loans & Pigmy</span>
                <strong>20%</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span><strong style={{ color: '#8b5cf6' }}>●</strong> BBPS / Mart</span>
                <strong>14%</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>Quick Actions</div>
          <div style={{ display: 'grid', gap: 8 }}>
            <button
              className="btn btn-primary"
              style={{ justifyContent: 'flex-start', padding: '10px 14px' }}
              onClick={() => onNavigate('services')}
            >
              <Zap size={15} /> Toggle Services Live
            </button>
            <button className="btn" style={{ justifyContent: 'flex-start' }} onClick={() => onNavigate('members')}>
              <CheckCircle size={15} color="#0061df" /> Review Pending KYC ({pendingKyc})
            </button>
            <button className="btn" style={{ justifyContent: 'flex-start' }} onClick={() => onNavigate('communities')}>
              <Building2 size={15} color="#0061df" /> Create Community
            </button>
            <button className="btn" style={{ justifyContent: 'flex-start' }} onClick={() => onNavigate('notifications')}>
              <Megaphone size={15} color="#0061df" /> Broadcast Campaign
            </button>
            <button className="btn" style={{ justifyContent: 'flex-start' }} onClick={onExportCsv}>
              <Download size={15} color="#0061df" /> Export ERP CSV
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Split Row: Recent Transactions (65%) + Recent Activity Timeline (35%) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.85fr 1fr', gap: 16 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="kpi-circle-icon" style={{ width: 34, height: 34, background: '#dcfce7', color: '#059669' }}>
                <ShieldCheck size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>Recent Webhook-Verified Transactions</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Cashfree & Razorpay orders with GST invoices</div>
              </div>
            </div>
            <button className="btn btn-sm" onClick={() => onNavigate('payments')}>
              View All →
            </button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Member</th>
                <th>Purpose</th>
                <th>Gateway</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="tabular-nums" style={{ fontWeight: 700 }}>{p.orderNumber}</td>
                  <td>{p.memberName}</td>
                  <td><span className="pill pill-info">{p.purpose}</span></td>
                  <td>{p.gateway}</td>
                  <td className="tabular-nums" style={{ fontWeight: 700 }}>{formatInr(p.amount)}</td>
                  <td>
                    <span className={`pill ${p.status === 'SUCCESS' ? 'pill-success' : p.status === 'REFUNDED' ? 'pill-danger' : 'pill-warning'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="tabular-nums">{p.invoiceNo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={16} color="#475569" />
              <span style={{ fontWeight: 700, fontSize: 15 }}>Recent Activity</span>
            </div>
            <button className="btn btn-sm" onClick={() => onNavigate('roles')}>
              View All →
            </button>
          </div>

          <div>
            {[
              { icon: <UserPlus size={15} />, bg: '#e0f2fe', color: '#0284c7', title: 'New member registered', sub: 'Priya Sharma · 2 mins ago' },
              { icon: <CreditCard size={15} />, bg: '#dcfce7', color: '#059669', title: 'Payment received', sub: '₹2,150 · 5 mins ago' },
              { icon: <AlertCircle size={15} />, bg: '#fef3c7', color: '#d97706', title: 'KYC pending review', sub: 'Karthik Gowda · 10 mins ago' },
              { icon: <Building2 size={15} />, bg: '#ede9fe', color: '#7c3aed', title: 'Free community created', sub: 'Indiranagar Guild · 15 mins ago' },
            ].map((act, idx) => (
              <div key={idx} className="activity-item">
                <div className="activity-line" />
                <div
                  className="kpi-circle-icon"
                  style={{ width: 34, height: 34, background: act.bg, color: act.color, zIndex: 2 }}
                >
                  {act.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{act.title}</div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{act.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
