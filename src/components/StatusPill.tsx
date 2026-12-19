/** Small status badge used for patients, appointments, and encounters. */
export function StatusPill({ status }: { status: string }) {
  const cls = status.toLowerCase().replace(/\s+/g, '-');
  return <span className={`pill pill-${cls}`}>{status}</span>;
}

