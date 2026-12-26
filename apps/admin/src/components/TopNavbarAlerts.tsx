import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  ShieldAlert,
  Wallet,
  Building2,
  LifeBuoy,
  UserPlus,
} from 'lucide-react';
import {
  AdminModuleKey,
  CommunityItem,
  MemberItem,
  PaymentItem,
  SupportTicketItem,
} from '../data/adminData';

interface LiveAlert {
  id: string;
  severity: 'HIGH' | 'MEDIUM' | 'INFO';
  title: string;
  detail: string;
  targetModule: AdminModuleKey;
  actionLabel: string;
}

interface Props {
  members: MemberItem[];
  payments: PaymentItem[];
  communities: CommunityItem[];
  tickets: SupportTicketItem[];
  onNavigate: (mod: AdminModuleKey) => void;
}

export const TopNavbarAlerts: React.FC<Props> = ({
  members,
  payments,
  communities,
  tickets,
  onNavigate,
}) => {
  const [openPanel, setOpenPanel] = useState<'NONE' | 'ALERTS' | 'MEMBERS'>('NONE');
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const pendingKycCount = members.filter((m) => m.kycStatus === 'PENDING').length;
  const pendingWebhookCount = payments.filter((p) => p.status === 'PENDING').length;
  const pendingCommCount = communities.filter((c) => c.status === 'PENDING_APPROVAL').length;
  const openTicketsCount = tickets.filter((t) => t.status !== 'RESOLVED').length;

  const alerts: LiveAlert[] = [
    ...(pendingKycCount > 0
      ? [
          {
            id: 'kyc-alert',
            severity: 'HIGH' as const,
            title: `${pendingKycCount} KYC Verification Pending`,
            detail: 'Regulated financial services blocked until admin reviews PAN/Aadhaar.',
            targetModule: 'members' as AdminModuleKey,
            actionLabel: 'Review KYC',
          },
        ]
      : []),
    ...(pendingWebhookCount > 0
      ? [
          {
            id: 'webhook-alert',
            severity: 'HIGH' as const,
            title: `${pendingWebhookCount} Unreconciled Payment Order`,
            detail: 'Cashfree/Razorpay order awaiting backend webhook confirmation.',
            targetModule: 'payments' as AdminModuleKey,
            actionLabel: 'Reconcile',
          },
        ]
      : []),
    ...(pendingCommCount > 0
      ? [
          {
            id: 'comm-alert',
            severity: 'MEDIUM' as const,
            title: `${pendingCommCount} Community Awaiting Approval`,
            detail: 'New locality community registered and waiting for verification.',
            targetModule: 'communities' as AdminModuleKey,
            actionLabel: 'Approve',
          },
        ]
      : []),
    ...(openTicketsCount > 0
      ? [
          {
            id: 'ticket-alert',
            severity: 'INFO' as const,
            title: `${openTicketsCount} Open Support Tickets`,
            detail: 'Member queries requiring Customer Support resolution.',
            targetModule: 'support' as AdminModuleKey,
            actionLabel: 'Resolve',
          },
        ]
      : []),
  ].filter((a) => !dismissedIds.includes(a.id));

  const isClear = alerts.length === 0;
  const recentMembers = members.slice(0, 6);

  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
      {/* New Community Members Joined Indicator */}
      <button
        type="button"
        className="bell-alert-btn"
        onClick={() => setOpenPanel((p) => (p === 'MEMBERS' ? 'NONE' : 'MEMBERS'))}
        title={`${members.length} Community Members Joined`}
      >
        <UserPlus size={18} color="#0061df" />
        <span className="bell-count-badge" style={{ background: '#059669', animation: 'none' }}>
          {members.length}
        </span>
      </button>

      {/* Ops Notifications Bell */}
      <button
        type="button"
        className="bell-alert-btn"
        onClick={() => setOpenPanel((p) => (p === 'ALERTS' ? 'NONE' : 'ALERTS'))}
        title={isClear ? 'All Systems Clear' : `${alerts.length} Live Ops Alerts`}
      >
        <Bell size={18} />
        {!isClear && <span className="bell-count-badge">{alerts.length}</span>}
      </button>

      {/* New Community Members Joined Popover */}
      {openPanel === 'MEMBERS' && (
        <div className="alert-popover">
          <div
            style={{
              padding: '12px 16px',
              background: '#f8fafc',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: 13.5 }}>New Community Members</div>
              <div style={{ fontSize: 11.5, color: '#059669', fontWeight: 600 }}>
                {members.length} total members · {communities.length} communities
              </div>
            </div>
            <button
              className="btn btn-sm btn-primary"
              onClick={() => {
                onNavigate('members');
                setOpenPanel('NONE');
              }}
            >
              View All <ChevronRight size={12} />
            </button>
          </div>

          <div style={{ maxHeight: 340, overflowY: 'auto' }}>
            {recentMembers.map((m) => (
              <div
                key={m.id}
                style={{
                  padding: '11px 16px',
                  borderBottom: '1px solid #f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{m.fullName}</div>
                  <div style={{ fontSize: 11.5, color: '#64748b' }}>
                    {m.community} · {m.email !== '—' ? m.email : m.mobile}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="pill pill-info">{m.bonusPoints} pts</span>
                  <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 2 }}>{m.joinedAt}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Command Alert Center Popover */}
      {openPanel === 'ALERTS' && (
        <div className="alert-popover">
          <div
            style={{
              padding: '12px 16px',
              background: '#f8fafc',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: 13.5 }}>Command Alert Center</div>
              <div style={{ fontSize: 11.5, color: '#64748b' }}>Real-time KYC, Webhook & Ticket triggers</div>
            </div>
            {!isClear && (
              <button
                className="btn btn-sm"
                onClick={() => setDismissedIds(alerts.map((a) => a.id))}
              >
                Acknowledge all
              </button>
            )}
          </div>

          <div style={{ maxHeight: 340, overflowY: 'auto' }}>
            {isClear ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#059669', fontSize: 13, fontWeight: 600 }}>
                <CheckCircle2 size={24} style={{ marginBottom: 6 }} />
                <div>Zero pending escalations across KYC, Webhooks, and Tickets.</div>
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid #f1f5f9',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div style={{ marginTop: 2 }}>
                    {alert.targetModule === 'members' ? (
                      <ShieldAlert size={16} color="#d97706" />
                    ) : alert.targetModule === 'payments' ? (
                      <Wallet size={16} color="#dc2626" />
                    ) : alert.targetModule === 'communities' ? (
                      <Building2 size={16} color="#0061df" />
                    ) : (
                      <LifeBuoy size={16} color="#0284c7" />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{alert.title}</div>
                    <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2, lineHeight: 1.4 }}>
                      {alert.detail}
                    </div>
                  </div>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      onNavigate(alert.targetModule);
                      setOpenPanel('NONE');
                    }}
                  >
                    {alert.actionLabel} <ChevronRight size={12} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
