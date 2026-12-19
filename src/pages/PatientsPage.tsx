/** Patient directory page: quick filters, search, and patient list. */
import { useMemo, useState } from 'react';
import type { Appointment, Patient } from '../types';
import { StatusPill } from '../components/StatusPill';
import { formatDateShort, formatTime } from '../lib/date';
import { colorForPatient, displayPatientName, fullNameSort, initials, patientIdentifier } from '../lib/patient';

type PatientFilter = 'all' | 'active' | 'new' | 'inactive' | 'recent';

export function PatientsPage({
  patients,
  appointments,
  onOpenPatient,
  onCreatePatient,
}: {
  patients: Patient[];
  appointments: Appointment[];
  onOpenPatient: (patientId: string) => void;
  onCreatePatient: () => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PatientFilter>('all');

  const counts = useMemo(() => {
    const now = new Date('2026-05-14T00:00:00');
    const recentCutoff = new Date(now);
    recentCutoff.setDate(recentCutoff.getDate() - 30);
    return {
      all: patients.length,
      active: patients.filter((p) => p.status === 'Active').length,
      new: patients.filter((p) => p.status === 'New').length,
      inactive: patients.filter((p) => p.status === 'Inactive').length,
      recent: patients.filter((p) => new Date(p.lastVisit + 'T00:00:00') >= recentCutoff).length,
    };
  }, [patients]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = new Date('2026-05-14T00:00:00');
    const recentCutoff = new Date(now);
    recentCutoff.setDate(recentCutoff.getDate() - 30);
    return patients
      .slice()
      .sort(fullNameSort)
      .filter((p) => {
        if (filter === 'active') return p.status === 'Active';
        if (filter === 'new') return p.status === 'New';
        if (filter === 'inactive') return p.status === 'Inactive';
        if (filter === 'recent') return new Date(p.lastVisit + 'T00:00:00') >= recentCutoff;
        return true;
      })
      .filter((p) => {
        if (!q) return true;
        return `${p.name} ${p.preferredName || ''} ${p.email} ${p.phone} ${p.status} ${p.coverage} ${p.primaryProvider} ${patientIdentifier(p)}`.toLowerCase().includes(q);
      });
  }, [patients, query, filter]);

  const nextApptByPatient = useMemo(() => {
    const map = new Map<string, Appointment>();
    const sorted = appointments.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    for (const a of sorted) {
      if (a.date >= '2026-05-14' && !map.has(a.patientId)) map.set(a.patientId, a);
    }
    return map;
  }, [appointments]);

  const filterItems: { id: PatientFilter; label: string; count: number; note: string }[] = [
    { id: 'all', label: 'All patients', count: counts.all, note: 'Everyone in the practice' },
    { id: 'active', label: 'Active', count: counts.active, note: 'Currently active patients' },
    { id: 'new', label: 'New', count: counts.new, note: 'Recently added patients' },
    { id: 'inactive', label: 'Inactive', count: counts.inactive, note: 'No longer active' },
    { id: 'recent', label: 'Seen in last 30 days', count: counts.recent, note: 'Recent visits' },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Patients</h1>
          <p className="page-subtitle">Browse the patient list and open a chart.</p>
        </div>
        <div className="page-header-actions">
          <button className="btn-primary" onClick={onCreatePatient}>New patient</button>
        </div>
      </div>

      <div className="patients-directory-layout">
        <aside className="panel filters-panel">
          <div className="panel-header-row">
            <span className="panel-title">Quick filters</span>
          </div>
          <div className="filter-list">
            {filterItems.map((f) => (
              <button key={f.id} className={`filter-item ${filter === f.id ? 'selected' : ''}`} onClick={() => setFilter(f.id)}>
                <span className="filter-item-main">
                  <span className="filter-item-label">{f.label}</span>
                  <span className="filter-item-note">{f.note}</span>
                </span>
                <span className="filter-count">{f.count}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="panel patient-directory-panel">
          <div className="panel-header-row">
            <div>
              <span className="panel-title">Patient list</span>
              <span className="panel-subtle"> • {filterItems.find((f) => f.id === filter)?.label}</span>
            </div>
            <span className="count-badge">{filtered.length}</span>
          </div>

          <div className="patient-list-search-row">
            <div className="search-inline-wrap patient-list-search-wrap">
              <span className="search-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
              </span>
              <input className="text-input search-inline" placeholder="Search patients..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-title">No patients found</div>
              <div className="empty-text">Try a different filter or search term.</div>
            </div>
          ) : (
            <div className="patient-table">
              <div className="patient-table-head">
                <span>Patient</span>
                <span>Status</span>
                <span>Patient ID</span>
                <span>Last visit</span>
                <span>Next appointment</span>
              </div>
              {filtered.map((p) => {
                const next = nextApptByPatient.get(p.id);
                return (
                  <button key={p.id} className="patient-table-row" onClick={() => onOpenPatient(p.id)}>
                    <span className="patient-cell-name">
                      <span className="avatar-icon avatar-lg avatar-fill" style={{ backgroundColor: colorForPatient(p) }}>{initials(p.name)}</span>
                      <span>
                        <span className="patient-list-name">{displayPatientName(p)}</span>
                        <span className="patient-list-meta">ID {patientIdentifier(p)} • {p.phone}</span>
                      </span>
                    </span>
                    <span><StatusPill status={p.status} /></span>
                    <span className="table-muted">{patientIdentifier(p)}</span>
                    <span className="table-muted">{formatDateShort(p.lastVisit)}</span>
                    <span className="table-muted">{next ? `${formatDateShort(next.date)} ${formatTime(next.time)}` : '—'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

