const BADGE_STYLES = {
  COMPLETED: { label: 'COMPLETED', className: 'badge badge-success' },
  PENDING: { label: 'PENDING', className: 'badge badge-warning' },
  ELIGIBLE: { label: 'READY TO EXECUTE', className: 'badge badge-info' },
  BLOCKED: { label: 'BLOCKED BY DEPENDENCY', className: 'badge badge-danger' },
  CREATOR: { label: 'CREATOR', className: 'badge badge-purple' },
  EXECUTOR: { label: 'EXECUTOR', className: 'badge badge-teal' }
};

export default function StatusBadge({ value, customLabel }) {
  const cfg = BADGE_STYLES[value] || { label: value, className: 'badge badge-neutral' };
  return <span className={cfg.className}>{customLabel || cfg.label}</span>;
}
