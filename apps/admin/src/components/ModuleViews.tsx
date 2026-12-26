import React, { useState } from 'react';
import {
  ADMIN_ROLES,
  AdminModuleKey,
  AdminRoleCode,
  CommunityItem,
  MemberItem,
  PaymentItem,
  ROLE_ALLOWED_MODULES,
  ServiceItem,
  SupportTicketItem,
  formatInr,
} from '../data/adminData';

interface ModuleViewsProps {
  activeModule: AdminModuleKey;
  activeRole: AdminRoleCode;
  accessToken?: string;
  isOfflineDemo?: boolean;
  communities: CommunityItem[];
  setCommunities: React.Dispatch<React.SetStateAction<CommunityItem[]>>;
  members: MemberItem[];
  setMembers: React.Dispatch<React.SetStateAction<MemberItem[]>>;
  services: ServiceItem[];
  setServices: React.Dispatch<React.SetStateAction<ServiceItem[]>>;
  payments: PaymentItem[];
  setPayments: React.Dispatch<React.SetStateAction<PaymentItem[]>>;
  tickets: SupportTicketItem[];
  setTickets: React.Dispatch<React.SetStateAction<SupportTicketItem[]>>;
  auditLogs: Array<{ id: string; actor: string; action: string; target: string; at: string }>;
  addAudit: (action: string, target: string) => void;
  onExportCsv: () => void;
}

export const ModuleViews: React.FC<ModuleViewsProps> = ({
  activeModule,
  activeRole,
  accessToken,
  isOfflineDemo,
  communities,
  setCommunities,
  members,
  setMembers,
  services,
  setServices,
  payments,
  setPayments,
  tickets,
  setTickets,
  auditLogs,
  addAudit,
  onExportCsv,
}) => {
  const [newCommName, setNewCommName] = useState('');
  const [newCommCategory, setNewCommCategory] = useState('TRADE');
  const [newCommLocality, setNewCommLocality] = useState('');
  const [newCommCity, setNewCommCity] = useState('Bengaluru');
  const [newCommPincode, setNewCommPincode] = useState('560038');
  const [commFeedback, setCommFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [commSaving, setCommSaving] = useState(false);
  const [campaignMsg, setCampaignMsg] = useState('Reminder: Monthly Chit & Gold installment due on 5th.');
  const [campaignChannel, setCampaignChannel] = useState('WHATSAPP');
  const [campaigns, setCampaigns] = useState([
    { id: 'cmp1', title: 'Welcome & Digital Card Guide', channel: 'WHATSAPP', sent: 1240, deliveryRate: '98.4%' },
    { id: 'cmp2', title: 'GST Invoice & Receipt Dispatch', channel: 'EMAIL', sent: 980, deliveryRate: '99.1%' },
  ]);
  const [ads, setAds] = useState([
    { id: 'ad1', title: 'Zero Processing Fee on MSME Loans', placement: 'HOME_BANNER', active: true },
    { id: 'ad2', title: 'Swarna 11+1 Gold Savings Scheme', placement: 'SERVICE_PROMO', active: true },
  ]);
  const [loanApps, setLoanApps] = useState([
    { id: 'ln1', loanNo: 'LN-88201', member: 'Priya Sharma', type: 'BUSINESS', amount: 250000, tenure: 24, status: 'ELIGIBILITY_CHECK' },
    { id: 'ln2', loanNo: 'LN-88204', member: 'Abdul Rahman', type: 'PERSONAL', amount: 100000, tenure: 12, status: 'APPROVED' },
  ]);
  const [pigmyRows, setPigmyRows] = useState([
    { id: 'pg1', accountNo: 'PIG-10021', member: 'Priya Sharma', agent: 'Ramesh Field Agent', dailyTarget: 500, balance: 18500 },
    { id: 'pg2', accountNo: 'PIG-10029', member: 'Karthik Gowda', agent: 'Suresh Agent', dailyTarget: 300, balance: 9600 },
  ]);

  if (activeModule === 'communities') {
    const handleAddCommunity = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newCommName.trim()) {
        setCommFeedback({ type: 'err', text: 'Please enter a community name.' });
        return;
      }
      if (!newCommLocality.trim()) {
        setCommFeedback({ type: 'err', text: 'Please enter a locality / area.' });
        return;
      }

      setCommSaving(true);
      setCommFeedback(null);
      const uniqueSuffix = String(Date.now()).slice(-3);
      const code = `${newCommName.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-').slice(0, 12)}-${uniqueSuffix}`;

      let createdId = `c_${Date.now()}`;
      if (!isOfflineDemo && accessToken) {
        try {
          const res = await fetch('/api/v1/communities', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              code,
              name: newCommName.trim(),
              category: newCommCategory,
              locality: newCommLocality.trim(),
              city: newCommCity.trim() || 'Bengaluru',
              state: 'Karnataka',
              pincode: newCommPincode.trim() || '560001',
            }),
          });
          if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            throw new Error(errBody?.error?.message || errBody?.message || 'Failed to save community');
          }
          const saved = await res.json();
          if (saved?.id) createdId = saved.id;
        } catch (err) {
          setCommFeedback({ type: 'err', text: (err as Error).message });
          setCommSaving(false);
          return;
        }
      }

      setCommunities((prev) => [
        {
          id: createdId,
          code,
          name: newCommName.trim(),
          category: newCommCategory,
          locality: newCommLocality.trim(),
          city: newCommCity.trim() || 'Bengaluru',
          pincode: newCommPincode.trim() || '560001',
          isFreeRegistration: true,
          membersCount: 0,
          status: 'ACTIVE',
        },
        ...prev,
      ]);
      addAudit('COMMUNITY_CREATED', `${newCommName.trim()} (${newCommLocality.trim()})`);
      setCommFeedback({
        type: 'ok',
        text: `Free community "${newCommName.trim()}" saved${!isOfflineDemo && accessToken ? ' to PostgreSQL' : ''}!`,
      });
      setNewCommName('');
      setNewCommLocality('');
      setCommSaving(false);
    };

    return (
      <div className="card">
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Community Management (Free ₹0 Registration)</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            Create, approve, and manage regional, trade, and residential communities with locality details.
          </p>
        </div>

        <form
          onSubmit={handleAddCommunity}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            padding: 14,
            background: '#f8fafc',
            borderRadius: 12,
            border: '1px solid #e5eaf3',
            marginBottom: 16,
            alignItems: 'center',
          }}
        >
          <input
            placeholder="Community name (e.g. Jayanagar Traders)"
            value={newCommName}
            onChange={(e) => setNewCommName(e.target.value)}
            style={{ flex: '2 1 220px', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
          />
          <select
            value={newCommCategory}
            onChange={(e) => setNewCommCategory(e.target.value)}
            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
          >
            <option value="TRADE">TRADE</option>
            <option value="REGIONAL">REGIONAL</option>
            <option value="PROFESSIONAL">PROFESSIONAL</option>
            <option value="RESIDENTIAL">RESIDENTIAL</option>
          </select>
          <input
            placeholder="Locality / Area"
            value={newCommLocality}
            onChange={(e) => setNewCommLocality(e.target.value)}
            style={{ flex: '1 1 140px', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
          />
          <input
            placeholder="City"
            value={newCommCity}
            onChange={(e) => setNewCommCity(e.target.value)}
            style={{ width: 120, padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
          />
          <input
            placeholder="Pincode"
            value={newCommPincode}
            onChange={(e) => setNewCommPincode(e.target.value)}
            style={{ width: 100, padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
          />
          <button type="submit" disabled={commSaving} className="btn btn-primary">
            {commSaving ? 'Saving...' : '+ Add Free Community'}
          </button>
        </form>

        {commFeedback && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              marginBottom: 14,
              fontSize: 13,
              fontWeight: 600,
              background: commFeedback.type === 'ok' ? '#dcfce7' : '#fee2e2',
              color: commFeedback.type === 'ok' ? '#059669' : '#dc2626',
            }}
          >
            {commFeedback.text}
          </div>
        )}

        <table className="data-table">
          <thead>
            <tr><th>Code</th><th>Community Name</th><th>Locality & City</th><th>Fee</th><th>Members</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {communities.map((c) => (
              <tr key={c.id}>
                <td className="tabular-nums" style={{ fontWeight: 600 }}>{c.code}</td>
                <td style={{ fontWeight: 600 }}>{c.name}<div style={{ fontSize: 11.5, color: '#64748b' }}>{c.category}</div></td>
                <td>{c.locality}, {c.city} <span style={{ color: '#64748b' }}>({c.pincode})</span></td>
                <td><span className="pill pill-success">{c.isFreeRegistration ? 'FREE (₹0)' : 'PAID'}</span></td>
                <td className="tabular-nums">{c.membersCount.toLocaleString('en-IN')}</td>
                <td><span className={`pill ${c.status === 'ACTIVE' ? 'pill-success' : 'pill-warning'}`}>{c.status}</span></td>
                <td>
                  <button
                    className="btn btn-sm"
                    onClick={async () => {
                      const next = c.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
                      if (!isOfflineDemo && accessToken) {
                        await fetch(`/api/v1/communities/${c.id}/status`, {
                          method: 'PATCH',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${accessToken}`,
                          },
                          body: JSON.stringify({ status: next }),
                        }).catch(() => {});
                      }
                      setCommunities((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: next } : x)));
                      addAudit(`COMMUNITY_${next}`, c.name);
                    }}
                  >
                    {c.status === 'ACTIVE' ? 'Suspend' : 'Approve'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (activeModule === 'members' || activeModule === 'memberships') {
    return (
      <div className="card">
        <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>
          {activeModule === 'members' ? 'Member & KYC Verification Management' : 'Membership (₹2,150 Fee) & Digital Cards'}
        </h2>
        <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>
          Separate control: Membership activation grants platform entry; KYC verification unlocks regulated financial services.
        </p>
        <table className="data-table">
          <thead>
            <tr><th>Member</th><th>Mobile & Email</th><th>Community</th><th>Referral & Bonus</th><th>₹2,150 Status</th><th>KYC Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td style={{ fontWeight: 600 }}>{m.fullName}<div style={{ fontSize: 11.5, color: '#64748b' }}>{m.membershipNo}</div></td>
                <td><div className="tabular-nums">{m.mobile}</div><div style={{ fontSize: 11.5, color: '#64748b' }}>{m.email}</div></td>
                <td>{m.community}</td>
                <td><div className="tabular-nums" style={{ fontWeight: 700, color: '#1d4ed8' }}>{m.referralCode}</div><div style={{ fontSize: 11.5, color: '#059669', fontWeight: 600 }}>{m.bonusPoints} pts</div></td>
                <td><span className={`pill ${m.membershipStatus === 'ACTIVE' ? 'pill-success' : 'pill-warning'}`}>{m.membershipStatus}</span></td>
                <td><span className={`pill ${m.kycStatus === 'VERIFIED' ? 'pill-success' : m.kycStatus === 'REJECTED' ? 'pill-danger' : 'pill-warning'}`}>{m.kycStatus}</span></td>
                <td style={{ display: 'flex', gap: 6 }}>
                  {m.kycStatus !== 'VERIFIED' && (
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={async () => {
                        if (!isOfflineDemo && accessToken) {
                          await fetch(`/api/v1/users/${m.id}/kyc-review`, {
                            method: 'PATCH',
                            headers: {
                              'Content-Type': 'application/json',
                              Authorization: `Bearer ${accessToken}`,
                            },
                            body: JSON.stringify({ status: 'VERIFIED' }),
                          }).catch(() => {});
                        }
                        setMembers((prev) => prev.map((x) => (x.id === m.id ? { ...x, kycStatus: 'VERIFIED' } : x)));
                        addAudit('KYC_VERIFIED', m.fullName);
                      }}
                    >
                      Approve KYC
                    </button>
                  )}
                  {m.membershipStatus !== 'ACTIVE' && (
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setMembers((prev) => prev.map((x) => (x.id === m.id ? { ...x, membershipStatus: 'ACTIVE' } : x)));
                        addAudit('MEMBERSHIP_ACTIVATED', m.membershipNo);
                      }}
                    >
                      Activate ₹2,150
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (activeModule === 'services') {
    return (
      <div className="card">
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Dynamic Service Configurator (10 Ecosystem Verticals)</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            Enable or disable any service dynamically across the Mobile Super App without releasing a new app version.
          </p>
        </div>
        <table className="data-table">
          <thead>
            <tr><th>Service</th><th>Authorized Partner</th><th>KYC Gating</th><th>Enrolled</th><th>Regulatory Note</th><th>Live Status</th></tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 700 }}>{s.name}</td>
                <td>{s.partner}</td>
                <td><span className={`pill ${s.requiresKyc ? 'pill-warning' : 'pill-info'}`}>{s.requiresKyc ? 'Strict KYC Required' : 'Membership Only'}</span></td>
                <td className="tabular-nums">{s.enrolledCount.toLocaleString('en-IN')}</td>
                <td style={{ fontSize: 12, color: '#475569' }}>{s.regulatoryNote}</td>
                <td>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={s.enabled}
                      onChange={() => {
                        setServices((prev) => prev.map((x) => (x.id === s.id ? { ...x, enabled: !x.enabled } : x)));
                        addAudit(s.enabled ? 'SERVICE_DISABLED' : 'SERVICE_ENABLED', s.name);
                      }}
                    />
                    <span className="slider" />
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (activeModule === 'loans') {
    return (
      <div className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Loan Management (NBFC Partner Underwriting & EMI)</h2>
        <table className="data-table">
          <thead><tr><th>Loan #</th><th>Member</th><th>Type</th><th>Amount</th><th>Tenure</th><th>Status</th><th>Decision</th></tr></thead>
          <tbody>
            {loanApps.map((l) => (
              <tr key={l.id}>
                <td className="tabular-nums" style={{ fontWeight: 600 }}>{l.loanNo}</td>
                <td>{l.member}</td>
                <td>{l.type}</td>
                <td className="tabular-nums">{formatInr(l.amount)}</td>
                <td>{l.tenure} mos</td>
                <td><span className={`pill ${l.status === 'DISBURSED' || l.status === 'APPROVED' ? 'pill-success' : 'pill-warning'}`}>{l.status}</span></td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-sm btn-primary" onClick={() => {
                    setLoanApps((prev) => prev.map((x) => x.id === l.id ? { ...x, status: 'DISBURSED' } : x));
                    addAudit('LOAN_DISBURSED', l.loanNo);
                  }}>Approve & Disburse</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (activeModule === 'pigmy') {
    return (
      <div className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Pigmy Daily Collections & Agent Passbooks</h2>
        <table className="data-table">
          <thead><tr><th>Account #</th><th>Member</th><th>Assigned Agent</th><th>Daily Target</th><th>Balance</th><th>Field Action</th></tr></thead>
          <tbody>
            {pigmyRows.map((p) => (
              <tr key={p.id}>
                <td className="tabular-nums" style={{ fontWeight: 600 }}>{p.accountNo}</td>
                <td>{p.member}</td>
                <td>{p.agent}</td>
                <td className="tabular-nums">{formatInr(p.dailyTarget)}</td>
                <td className="tabular-nums" style={{ fontWeight: 700, color: '#059669' }}>{formatInr(p.balance)}</td>
                <td>
                  <button className="btn btn-sm btn-primary" onClick={() => {
                    setPigmyRows((prev) => prev.map((x) => x.id === p.id ? { ...x, balance: x.balance + x.dailyTarget } : x));
                    addAudit('PIGMY_COLLECTION_RECORDED', `${p.accountNo} +₹${p.dailyTarget}`);
                  }}>+ Collect {formatInr(p.dailyTarget)}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (activeModule === 'payments') {
    return (
      <div className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Payment Gateway Reconciliation & Refunds (Cashfree / Razorpay)</h2>
        <table className="data-table">
          <thead><tr><th>Order #</th><th>Member</th><th>Purpose</th><th>Gateway</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="tabular-nums" style={{ fontWeight: 600 }}>{p.orderNumber}</td>
                <td>{p.memberName}</td>
                <td>{p.purpose}</td>
                <td>{p.gateway}</td>
                <td className="tabular-nums">{formatInr(p.amount)}</td>
                <td><span className={`pill ${p.status === 'SUCCESS' ? 'pill-success' : p.status === 'REFUNDED' ? 'pill-danger' : 'pill-warning'}`}>{p.status}</span></td>
                <td>
                  {p.status === 'SUCCESS' && (
                    <button className="btn btn-sm" onClick={() => {
                      setPayments((prev) => prev.map((x) => x.id === p.id ? { ...x, status: 'REFUNDED' } : x));
                      addAudit('PAYMENT_REFUNDED', p.orderNumber);
                    }}>Issue Refund</button>
                  )}
                  {p.status === 'PENDING' && (
                    <button className="btn btn-sm btn-primary" onClick={() => {
                      setPayments((prev) => prev.map((x) => x.id === p.id ? { ...x, status: 'SUCCESS', invoiceNo: `INV-2026-${Date.now().toString().slice(-6)}` } : x));
                      addAudit('WEBHOOK_RECONCILED', p.orderNumber);
                    }}>Verify Webhook</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (activeModule === 'notifications') {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Omnichannel Notification Engine (SMS / WhatsApp / Email / Push)</h2>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select value={campaignChannel} onChange={(e) => setCampaignChannel(e.target.value)} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }}>
              <option value="WHATSAPP">WhatsApp Business</option>
              <option value="SMS">DLT SMS</option>
              <option value="EMAIL">Amazon SES / Email</option>
              <option value="PUSH">FCM Push</option>
            </select>
            <input value={campaignMsg} onChange={(e) => setCampaignMsg(e.target.value)} style={{ flex: 1, minWidth: 260, padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }} />
            <button className="btn btn-primary" onClick={() => {
              setCampaigns((prev) => [{ id: `cmp_${Date.now()}`, title: campaignMsg.slice(0, 42), channel: campaignChannel, sent: 1245, deliveryRate: '99.2%' }, ...prev]);
              addAudit('CAMPAIGN_DISPATCHED', campaignChannel);
            }}>Dispatch via BullMQ</button>
          </div>
        </div>
        <div className="card">
          <table className="data-table">
            <thead><tr><th>Campaign</th><th>Channel</th><th>Recipients</th><th>Delivery Rate</th></tr></thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id}><td style={{ fontWeight: 600 }}>{c.title}</td><td><span className="pill pill-info">{c.channel}</span></td><td className="tabular-nums">{c.sent}</td><td style={{ color: '#059669', fontWeight: 700 }}>{c.deliveryRate}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeModule === 'advertisements') {
    return (
      <div className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Promotional Banners & Campaigns</h2>
        <table className="data-table">
          <thead><tr><th>Banner Title</th><th>Placement</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {ads.map((a) => (
              <tr key={a.id}>
                <td style={{ fontWeight: 600 }}>{a.title}</td>
                <td>{a.placement}</td>
                <td><span className={`pill ${a.active ? 'pill-success' : 'pill-warning'}`}>{a.active ? 'ACTIVE' : 'PAUSED'}</span></td>
                <td><button className="btn btn-sm" onClick={() => setAds((prev) => prev.map((x) => x.id === a.id ? { ...x, active: !x.active } : x))}>{a.active ? 'Pause' : 'Activate'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (activeModule === 'support') {
    return (
      <div className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Customer Support & Complaint Tickets</h2>
        <table className="data-table">
          <thead><tr><th>Ticket #</th><th>Member</th><th>Category</th><th>Subject</th><th>Priority</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}>
                <td className="tabular-nums" style={{ fontWeight: 600 }}>{t.ticketNo}</td>
                <td>{t.memberName}</td>
                <td>{t.category}</td>
                <td>{t.subject}</td>
                <td><span className={`pill ${t.priority === 'HIGH' ? 'pill-danger' : 'pill-warning'}`}>{t.priority}</span></td>
                <td><span className={`pill ${t.status === 'RESOLVED' ? 'pill-success' : 'pill-info'}`}>{t.status}</span></td>
                <td>
                  {t.status !== 'RESOLVED' && (
                    <button className="btn btn-sm btn-primary" onClick={() => {
                      setTickets((prev) => prev.map((x) => x.id === t.id ? { ...x, status: 'RESOLVED' } : x));
                      addAudit('TICKET_RESOLVED', t.ticketNo);
                    }}>Mark Resolved</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (activeModule === 'reports') {
    return (
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>ERP Financial, Membership & Service Reports</h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>Export reconciled CSV reports for statutory & audit compliance.</p>
          </div>
          <button className="btn btn-primary" onClick={onExportCsv}>Download Reconciled CSV</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div className="card" style={{ background: '#f8fafc' }}><strong>Membership Collection Report</strong><div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>₹2,150 registration + GST breakdown</div></div>
          <div className="card" style={{ background: '#f8fafc' }}><strong>Chits & Gold Maturity Ledger</strong><div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>Installments, bids & 22K accumulation</div></div>
          <div className="card" style={{ background: '#f8fafc' }}><strong>BBPS & Gateway Settlement</strong><div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>Cashfree & Razorpay webhook audit</div></div>
        </div>
      </div>
    );
  }

  if (activeModule === 'roles') {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>RBAC Roles & Permissions Matrix (Active: {activeRole})</h2>
          <table className="data-table">
            <thead><tr><th>Role</th><th>Code</th><th>Access Scope</th><th>Allowed Modules</th></tr></thead>
            <tbody>
              {ADMIN_ROLES.map((r) => (
                <tr key={r.code}>
                  <td style={{ fontWeight: 700 }}>{r.name}</td>
                  <td className="tabular-nums">{r.code}</td>
                  <td>{r.access}</td>
                  <td><span className="pill pill-info">{ROLE_ALLOWED_MODULES[r.code].length} modules</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>Immutable Audit Trail</h3>
          <table className="data-table">
            <thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Entity / Target</th></tr></thead>
            <tbody>
              {auditLogs.map((a) => (
                <tr key={a.id}><td className="tabular-nums">{a.at}</td><td>{a.actor}</td><td><span className="pill pill-info">{a.action}</span></td><td>{a.target}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Remaining vertical management workspaces (Chits, Gold, Insurance, E-commerce, Recharge/FASTag, Travel)
  const verticalTitles: Record<string, { title: string; subtitle: string; rows: Array<[string, string, string, string]> }> = {
    chits: {
      title: 'Chit Fund Groups, Auctions & Member Passbooks',
      subtitle: 'Operated under State Chit Funds Act via licensed partner foreman.',
      rows: [
        ['CHIT-BLR-1L', 'Bengaluru Silver Chit ₹1,00,000', '20 / 20 Members · ₹5,000/mo', 'RUNNING'],
        ['CHIT-MSME-5L', 'Traders Growth Chit ₹5,00,000', '16 / 25 Members · ₹20,000/mo', 'OPEN'],
      ],
    },
    gold: {
      title: 'Gold Chits & 22K Gold Savings Management',
      subtitle: 'Track monthly deposits, accumulated 22K grams & maturity bonus redemptions.',
      rows: [
        ['GOLD-11M-5K', 'Swarna 11+1 Month Plan (22K 916)', '1,420 Active Enrollments · 8.5% Bonus', 'ACTIVE'],
        ['GOLD-24M-10K', 'Akshaya 24 Month Bullion Plan', '970 Active Enrollments · 10% Bonus', 'ACTIVE'],
      ],
    },
    insurance: {
      title: 'Insurance Policies, Quotes & Claim Assistance',
      subtitle: 'Distributed via IRDAI-authorized corporate agency partnerships.',
      rows: [
        ['INS-HEALTH-5L', 'Family Floater Care ₹5,00,000', '1,180 Active Policies', 'ACTIVE'],
        ['INS-SHOP-10L', 'Merchant Shop Shield Policy', '930 Active Policies', 'ACTIVE'],
      ],
    },
    ecommerce: {
      title: 'E-commerce Catalogue, Inventory & Order Tracking',
      subtitle: 'Community marketplace products, stock levels & shipment lifecycle.',
      rows: [
        ['PRD-1001', 'POS Thermal Billing Printer (₹2,499)', '45 in stock · 128 orders', 'SHIPPED'],
        ['PRD-1002', 'Organic Turmeric & Spice Pack 5kg (₹1,150)', '120 in stock · 340 orders', 'DELIVERED'],
      ],
    },
    recharge: {
      title: 'Recharge, BBPS Utility Bills & FASTag Management',
      subtitle: 'Monitor mobile, DTH, electricity BBPS settlements & NETC FASTag top-ups.',
      rows: [
        ['BBPS-MOB-991', 'Prepaid / Postpaid & DTH Instant', '99.7% Provider Uptime', 'ONLINE'],
        ['NETC-TAG-440', 'FASTag Issuer Bank Gateway', '2,640 Linked Vehicles', 'ONLINE'],
      ],
    },
    travel: {
      title: 'Travel Schemes, Packages & Installment Bookings',
      subtitle: 'Community pilgrimage & holiday group tours with flexible monthly installments.',
      rows: [
        ['TRV-KASHI-26', 'Kashi & Ayodhya Heritage Tour (6D/5N)', '₹24,500/person · 84 Bookings', 'CONFIRMED'],
        ['TRV-COORG-26', 'Coorg & Chikmagalur Guild Retreat', '₹12,900/person · 52 Bookings', 'OPEN'],
      ],
    },
  };

  const v = verticalTitles[activeModule];
  if (v) {
    return (
      <div className="card">
        <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>{v.title}</h2>
        <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>{v.subtitle}</p>
        <table className="data-table">
          <thead><tr><th>Code</th><th>Program / Item</th><th>Operational Metrics</th><th>Status</th></tr></thead>
          <tbody>
            {v.rows.map(([code, name, metrics, status]) => (
              <tr key={code}>
                <td className="tabular-nums" style={{ fontWeight: 700 }}>{code}</td>
                <td style={{ fontWeight: 600 }}>{name}</td>
                <td>{metrics}</td>
                <td><span className="pill pill-success">{status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return null;
};
