import type { DocumentStatus } from '@/types';

type ComplianceStatus = DocumentStatus | 'compliant' | 'action_required';

const STATUS_CONFIG: Record<string, { label: string; dotClass: string; textClass: string; bgClass: string }> = {
  compliant:      { label: 'Compliant',       dotClass: 'bg-status-compliant', textClass: 'text-status-compliant', bgClass: 'bg-status-compliant-bg' },
  valid:          { label: 'Valid',            dotClass: 'bg-status-compliant', textClass: 'text-status-compliant', bgClass: 'bg-status-compliant-bg' },
  verified:       { label: 'Verified',         dotClass: 'bg-status-compliant', textClass: 'text-status-compliant', bgClass: 'bg-status-compliant-bg' },
  action_required:{ label: 'Action Required',  dotClass: 'bg-status-action',   textClass: 'text-status-action',   bgClass: 'bg-status-action-bg' },
  expiring:       { label: 'Expiring',         dotClass: 'bg-status-action',   textClass: 'text-status-action',   bgClass: 'bg-status-action-bg' },
  pending_review: { label: 'Pending Review',   dotClass: 'bg-status-pending',  textClass: 'text-status-pending',  bgClass: 'bg-status-pending-bg' },
  expired:        { label: 'Expired',          dotClass: 'bg-status-expired',  textClass: 'text-status-expired',  bgClass: 'bg-status-expired-bg' },
  missing:        { label: 'Missing',          dotClass: 'bg-status-expired',  textClass: 'text-status-expired',  bgClass: 'bg-status-expired-bg' },
};

interface StatusBadgeProps {
  status: ComplianceStatus;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending_review;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${config.bgClass} ${config.textClass} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      {config.label}
    </span>
  );
}
