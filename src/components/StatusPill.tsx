/** Small status badge used for patients, appointments, and encounters. */
export function StatusPill({ status }: { status: string }) {
  const tone =
    status === 'Confirmed' || status === 'Active' || status === 'Completed' ? 'good'
    : status === 'Pending' || status === 'New' || status === 'In progress' ? 'warn'
    : status === 'Checked in' ? 'info'
    : status === 'Cancelled' || status === 'Inactive' ? 'muted'
    : 'muted';
  return <span className={`status-pill status-${tone}`}>{status}</span>;
}
