// Small building blocks used on many pages.
export const Loader = ({ text = 'Loading...' }) => (
  <div className="text-center py-5">
    <div className="spinner-border text-warning" role="status" />
    <p className="mt-2 text-muted">{text}</p>
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="alert alert-danger text-center my-4">
    {message}
    {onRetry && <button className="btn btn-sm btn-outline-danger ms-3" onClick={onRetry}>Try again</button>}
  </div>
);

export const EmptyState = ({ title, children }) => (
  <div className="empty-state">
    <h5>{title}</h5>
    {children}
  </div>
);

const COLORS = {
  Available: 'success', Confirmed: 'success', Paid: 'success', Active: 'success', Read: 'secondary',
  Pending: 'warning', Unpaid: 'warning', Maintenance: 'warning', Unread: 'primary',
  Cancelled: 'secondary', Completed: 'info', Refunded: 'info',
  Rejected: 'danger', Unavailable: 'danger', Inactive: 'danger',
};
export const StatusBadge = ({ status }) => <span className={`badge text-bg-${COLORS[status] || 'secondary'}`}>{status}</span>;

export function Pagination({ info, onChange }) {
  if (!info || info.pages <= 1) return null;
  return (
    <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
      <button className="btn btn-outline-navy btn-sm" disabled={info.page <= 1} onClick={() => onChange(info.page - 1)}>Previous</button>
      <span className="small">Page {info.page} of {info.pages}</span>
      <button className="btn btn-outline-navy btn-sm" disabled={info.page >= info.pages} onClick={() => onChange(info.page + 1)}>Next</button>
    </div>
  );
}

export const Modal = ({ title, onClose, children }) => (
  <div className="overlay modal-layer" role="dialog" aria-modal="true">
    <div className="dialog-box">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">{title}</h5>
        <button className="btn-close" aria-label="Close" onClick={onClose} />
      </div>
      {children}
    </div>
  </div>
);

// A labelled input with an error message under it.
export function Field({ label, error, as = 'input', children, className = 'mb-3', ...props }) {
  const Tag = as;
  const base = as === 'select' ? 'form-select' : 'form-control';
  return (
    <label className={`d-block ${className}`}>
      <span className="form-label d-block">{label}</span>
      <Tag className={`${base} ${error ? 'is-invalid' : ''}`} {...props}>{children}</Tag>
      {error && <span className="invalid-feedback d-block">{error}</span>}
    </label>
  );
}

export const PageBanner = ({ title, subtitle }) => (
  <header className="page-banner">
    <div className="container">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  </header>
);

export const SectionTitle = ({ eyebrow, title }) => (
  <div className="text-center mb-4">
    <span className="eyebrow">{eyebrow}</span>
    <h2>{title}</h2>
  </div>
);
