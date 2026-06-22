export default function StatusBadge({ status }) {
  // Map backend enum values to display labels
  // Handles both backend UPPER_CASE enum names and legacy lowercase names
  const labels = {
    // Backend enum values
    PENDING_PAYMENT: 'Pending',
    PLACED: 'Confirmed',
    PREPARING: 'Preparing',
    READY: 'Ready',
    SERVED: 'Completed',
    CANCELLED: 'Cancelled',
    // Legacy lowercase (for backward compat)
    pending: 'Pending',
    preparing: 'Preparing',
    ready: 'Ready',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };

  // Normalize status for CSS class (always lowercase)
  const cssMap = {
    PENDING_PAYMENT: 'pending',
    PLACED: 'pending',
    PREPARING: 'preparing',
    READY: 'ready',
    SERVED: 'completed',
    CANCELLED: 'cancelled',
  };

  const cssClass = cssMap[status] || (status || '').toLowerCase();

  const icons = {
    PENDING_PAYMENT: '⏳ ',
    PLACED: '✓ ',
    PREPARING: '🔥 ',
    READY: '✓ ',
    SERVED: '★ ',
    CANCELLED: '✕ ',
    pending: '⏳ ',
    preparing: '🔥 ',
    ready: '✓ ',
    completed: '★ ',
    cancelled: '✕ ',
  };

  return (
    <span className={`badge ${cssClass}`}>
      {icons[status] || ''}
      {labels[status] || status}
    </span>
  );
}
