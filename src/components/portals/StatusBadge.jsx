const BOOKING_STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  accepted: 'bg-blue-100 text-blue-800 border-blue-200',
  in_transit: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  cancelled: 'bg-slate-200 text-slate-700 border-slate-300',
};

const BOOKING_STATUS_LABELS = {
  pending: 'Pending',
  accepted: 'Accepted',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const ROLE_STYLES = {
  admin: 'bg-purple-100 text-purple-800 border-purple-200',
  shipper: 'bg-orange-100 text-orange-800 border-orange-200',
  trucker: 'bg-sky-100 text-sky-800 border-sky-200',
};

export function BookingStatusBadge({ status }) {
  const style = BOOKING_STATUS_STYLES[status] || BOOKING_STATUS_STYLES.pending;
  const label = BOOKING_STATUS_LABELS[status] || status;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {label}
    </span>
  );
}

export function RoleBadge({ role }) {
  const style = ROLE_STYLES[role] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${style}`}
    >
      {role}
    </span>
  );
}
