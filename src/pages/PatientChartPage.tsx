/** Patient chart page: highlights, chart index navigation, profile, encounters, appointments, notes. */
import { useEffect, useRef, useState } from 'react';
import type { Appointment, Encounter, Note, Patient } from '../types';
import { StatusPill } from '../components/StatusPill';
import { formatDateLong, formatDateShort, formatTime, localDateKey } from '../lib/date';
import { COVERAGE_OPTIONS, colorForPatient, displayPatientName, formatPatientId, initials, patientIdentifier } from '../lib/patient';

export function PatientChartPage({
  patient,
  appointments,
  encounters,
  notes,
  onBack,
  onSavePatient,
  onSetPatientStatus,
  onDeletePatient,
  onOpenRecord,
  onOpenRecordForAppointment,
  onScheduleAppointment,
}: {
  patient: Patient;
  appointments: Appointment[];
  encounters: Encounter[];
  notes: Note[];
  onBack: () => void;
  onSavePatient: (patient: Patient) => Promise<void>;
  onSetPatientStatus: (patientId: string, status: Patient['status']) => Promise<void>;
  onDeletePatient: (patientId: string) => Promise<void>;
  onOpenRecord: (patientId: string) => void;
  onOpenRecordForAppointment: (appointmentId: string) => void;
  onScheduleAppointment: (patientId: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Patient>(patient);
  const [saving, setSaving] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [sectionQuery, setSectionQuery] = useState('');
  const actionsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { setDraft(patient); setEditing(false); setActionsOpen(false); }, [patient.id]);
  useEffect(() => {
    function onDocDown(e: MouseEvent) {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) setActionsOpen(false);
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, []);

  const patientAppointments = appointments
    .filter((a) => a.patientId === patient.id)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const patientEncounters = encounters
    .filter((e) => e.patientId === patient.id)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const patientNotes = notes
    .filter((n) => n.patientId === patient.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const now = new Date();
  const todayKey = localDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nextVisit = appointments
    .filter((a) => a.patientId === patient.id && a.status !== 'Cancelled' && a.status !== 'Completed')
    .filter((a) => {
      if (a.date > todayKey) return true;
      if (a.date < todayKey) return false;
      const [h, m] = a.time.split(':').map(Number);
      return (h * 60 + m) >= nowMinutes;
    })
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0] || null;

  async function save() {
    setSaving(true);
    await onSavePatient({
      ...draft,
      patientId: formatPatientId(draft.patientId) || patientIdentifier(patient),
      preferredName: (draft.preferredName || '').trim(),
      avatarColor: draft.avatarColor || colorForPatient(patient),
    });
    setSaving(false);
    setEditing(false);
  }

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const chartSections = [
    { id: 'section-profile', label: 'Profile & contacts', count: null as number | null, keywords: 'profile contacts demographics personal info name patient id dob phone email status' },
    { id: 'section-coverage', label: 'Coverage', count: null as number | null, keywords: 'coverage insurance needs review self pay no coverage billing payment' },
    { id: 'section-encounters', label: 'Encounters', count: patientEncounters.length, keywords: 'encounters visits sessions records' },
    { id: 'section-appointments', label: 'Appointments', count: patientAppointments.length, keywords: 'appointments schedule visits upcoming' },
    { id: 'section-notes', label: 'Notes', count: patientNotes.length, keywords: 'notes documentation summaries' },
  ];
  const sectionQ = sectionQuery.trim().toLowerCase();
  const visibleChartSections = chartSections.filter((s) => !sectionQ || `${s.label} ${s.keywords}`.toLowerCase().includes(sectionQ));

  return (
    <div className="page patient-chart-page">
      <button className="back-link" onClick={onBack}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6"/></svg>
        Back to patients
      </button>

      <div className="panel chart-topbar">
        <div className="chart-topbar-left">
          <span className="avatar-icon avatar-xl avatar-fill" style={{ backgroundColor: colorForPatient(patient) }}>{initials(patient.name)}</span>
          <div className="chart-topbar-ident">
            <div className="chart-name-row">
              <h1 className="chart-patient-name">{displayPatientName(patient)}</h1>
              <StatusPill status={patient.status} />
            </div>
            <div className="chart-topbar-meta">
              <span><strong>ID</strong> {patientIdentifier(patient)}</span>
              <span><strong>Phone</strong> {patient.phone || '—'}</span>
              <span><strong>Email</strong> {patient.email || '—'}</span>
              <span><strong>Next visit</strong> {nextVisit ? `${formatDateShort(nextVisit.date)} ${formatTime(nextVisit.time)}` : 'No upcoming visit'}</span>
            </div>
          </div>
        </div>

        <div className="chart-topbar-right" ref={actionsRef}>
          <button className="btn-secondary" onClick={() => setActionsOpen((o) => !o)} aria-haspopup="menu" aria-expanded={actionsOpen}>
            Actions
            <svg className={`chevron ${actionsOpen ? 'open' : ''}`} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          {actionsOpen && (
            <div className="menu chart-actions-menu" role="menu">
              <button role="menuitem" className="menu-item" onClick={() => { onScheduleAppointment(patient.id); setActionsOpen(false); }}>
                <span className="menu-item-icon">▦</span>
                <span>
                  <span className="menu-item-label">Schedule appointment</span>
                  <span className="menu-item-desc">Create an appointment for this patient</span>
                </span>
              </button>
              <button role="menuitem" className="menu-item" onClick={() => { onOpenRecord(patient.id); setActionsOpen(false); }}>
                <span className="menu-item-icon">●</span>
                <span>
                  <span className="menu-item-label">Record visit</span>
                  <span className="menu-item-desc">Start a visit recording for this patient</span>
                </span>
              </button>
              <button role="menuitem" className="menu-item" onClick={() => {
                void onSetPatientStatus(patient.id, patient.status === 'Active' ? 'Inactive' : 'Active');
                setActionsOpen(false);
              }}>
                <span className="menu-item-icon">{patient.status === 'Active' ? '⊘' : '✓'}</span>
                <span>
                  <span className="menu-item-label">Mark {patient.status === 'Active' ? 'inactive' : 'active'}</span>
                  <span className="menu-item-desc">Update this patient's status</span>
                </span>
              </button>
              <button role="menuitem" className="menu-item danger" onClick={() => {
                if (window.confirm(`Delete ${patient.name} and all related records?`)) void onDeletePatient(patient.id);
                setActionsOpen(false);
              }}>
                <span className="menu-item-icon">×</span>
                <span>
                  <span className="menu-item-label">Delete patient</span>
                  <span className="menu-item-desc">Remove this patient and related records</span>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="chart-sections-layout">
        <aside className="panel chart-section-nav">
          <div className="panel-header-row"><span className="panel-title">Chart Index</span></div>
          <div className="chart-index-search-wrap">
            <input
              className="text-input chart-index-search"
              placeholder="Search sections..."
              value={sectionQuery}
              onChange={(e) => setSectionQuery(e.target.value)}
              aria-label="Search chart sections"
            />
          </div>
          <div className="chart-section-nav-list">
            {visibleChartSections.length === 0 ? (
              <div className="chart-index-empty">No matching sections.</div>
            ) : visibleChartSections.map((s) => (
              <button key={s.id} className="chart-section-nav-item" onClick={() => scrollToSection(s.id)}>
                <span>{s.label}</span>
                {s.count !== null && <span className="nav-count">{s.count}</span>}
              </button>
            ))}
          </div>
        </aside>

        <div className="chart-sections-main">
          <section className="panel chart-section" id="section-profile">
            <div className="panel-header-row">
              <div>
                <span className="panel-title">Profile & contacts</span>
                <span className="panel-subtle"> • Personal and contact information</span>
              </div>
              {!editing ? (
                <button className="btn-secondary btn-small" onClick={() => { setDraft(patient); setEditing(true); }}>Edit profile</button>
              ) : (
                <div className="edit-actions">
                  <button className="btn-primary btn-small" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                  <button className="btn-ghost btn-small" onClick={() => { setDraft(patient); setEditing(false); }}>Cancel</button>
                </div>
              )}
            </div>

            {!editing ? (
              <div className="detail-grid profile-grid">
                <div className="detail-field"><span className="detail-label">Patient ID</span><span className="detail-value">{patientIdentifier(patient)}</span></div>
                <div className="detail-field"><span className="detail-label">Full name</span><span className="detail-value">{patient.name}</span></div>
                <div className="detail-field"><span className="detail-label">Preferred name</span><span className="detail-value">{patient.preferredName || '—'}</span></div>
                <div className="detail-field"><span className="detail-label">Date of birth</span><span className="detail-value">{formatDateShort(patient.dob)}</span></div>
                <div className="detail-field"><span className="detail-label">Phone</span><span className="detail-value">{patient.phone || '—'}</span></div>
                <div className="detail-field"><span className="detail-label">Email</span><span className="detail-value">{patient.email || '—'}</span></div>
                <div className="detail-field"><span className="detail-label">Status</span><span className="detail-value">{patient.status}</span></div>
                <div className="detail-field"><span className="detail-label">Coverage</span><span className="detail-value">{patient.coverage}</span></div>
                <div className="detail-field"><span className="detail-label">Last visit</span><span className="detail-value">{formatDateShort(patient.lastVisit)}</span></div>
                <div className="detail-field"><span className="detail-label">Avatar color</span><span className="detail-value"><span className="color-swatch" style={{ backgroundColor: colorForPatient(patient) }} /> {colorForPatient(patient)}</span></div>
              </div>
            ) : (
              <div className="edit-grid profile-edit-grid">
                <label className="field"><span className="field-label">Patient ID</span><input className="text-input" inputMode="numeric" value={draft.patientId || ''} onChange={(e) => setDraft({ ...draft, patientId: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="0001" /></label>
                <label className="field"><span className="field-label">Full name</span><input className="text-input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
                <label className="field"><span className="field-label">Preferred name (optional)</span><input className="text-input" value={draft.preferredName || ''} onChange={(e) => setDraft({ ...draft, preferredName: e.target.value })} placeholder="e.g. Ben" /></label>
                <label className="field"><span className="field-label">Date of birth</span><input className="text-input" type="date" value={draft.dob} onChange={(e) => setDraft({ ...draft, dob: e.target.value })} /></label>
                <label className="field"><span className="field-label">Phone</span><input className="text-input" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></label>
                <label className="field"><span className="field-label">Email</span><input className="text-input" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></label>
                <label className="field"><span className="field-label">Status</span>
                  <select className="select-input" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Patient['status'] })}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </label>
                <label className="field"><span className="field-label">Coverage</span>
                  <select className="select-input" value={draft.coverage} onChange={(e) => setDraft({ ...draft, coverage: e.target.value as Patient['coverage'] })}>
                    {COVERAGE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </label>
                <label className="field"><span className="field-label">Avatar color</span>
                  <div className="color-picker-row">
                    <input className="color-input" type="color" value={draft.avatarColor || colorForPatient(patient)} onChange={(e) => setDraft({ ...draft, avatarColor: e.target.value })} />
                    <span className="color-picker-value">{draft.avatarColor || colorForPatient(patient)}</span>
                  </div>
                </label>
              </div>
            )}
          </section>

          <section className="panel chart-section" id="section-coverage">
            <div className="panel-header-row">
              <div>
                <span className="panel-title">Coverage</span>
                <span className="panel-subtle"> • Billing and payment arrangement</span>
              </div>
            </div>
            <div className="detail-grid profile-grid">
              <div className="detail-field"><span className="detail-label">Coverage type</span><span className="detail-value"><StatusPill status={patient.coverage} /></span></div>
              <div className="detail-field"><span className="detail-label">Patient ID</span><span className="detail-value">{patientIdentifier(patient)}</span></div>
            </div>
            <p className="field-hint">Change coverage from Profile & contacts.</p>
          </section>

          <section className="panel chart-section" id="section-encounters">
            <div className="panel-header-row">
              <div>
                <span className="panel-title">Encounters</span>
                <span className="panel-subtle"> • Visit records created from sessions</span>
              </div>
              <button className="btn-secondary btn-small" onClick={() => onOpenRecord(patient.id)}>New encounter</button>
            </div>
            {patientEncounters.length === 0 ? (
              <div className="empty-state small">
                <div className="empty-title">No encounters yet</div>
                <div className="empty-text">Press Record to create an encounter for this patient.</div>
              </div>
            ) : (
              <div className="chart-list">
                {patientEncounters.map((enc) => (
                  <div key={enc.id} className="chart-list-item">
                    <div className="chart-list-main">
                      <div className="chart-list-top">
                        <span className="chart-list-title">{enc.type}</span>
                        <StatusPill status={enc.status} />
                      </div>
                      <div className="chart-list-meta">{formatDateLong(enc.date)} • {formatTime(enc.time)} • {enc.durationMin} min • {enc.provider}</div>
                      <div className="chart-list-body">{enc.summary}</div>
                      {enc.appointmentId && <div className="chart-list-link">Linked appointment: {enc.appointmentId.toUpperCase()}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel chart-section" id="section-appointments">
            <div className="panel-header-row">
              <div>
                <span className="panel-title">Appointments</span>
                <span className="panel-subtle"> • Scheduled care for this patient</span>
              </div>
              <button className="btn-secondary btn-small" onClick={() => onScheduleAppointment(patient.id)}>Schedule appointment</button>
            </div>
            {patientAppointments.length === 0 ? (
              <div className="empty-state small">
                <div className="empty-title">No appointments</div>
                <div className="empty-text">Schedule an appointment for this patient.</div>
              </div>
            ) : (
              <div className="chart-list">
                {patientAppointments.map((a) => (
                  <div key={a.id} className="chart-list-item">
                    <div className="chart-list-main">
                      <div className="chart-list-top">
                        <span className="chart-list-title">{a.type}</span>
                        <StatusPill status={a.status} />
                      </div>
                      <div className="chart-list-meta">{formatDateLong(a.date)} • {formatTime(a.time)} • {a.durationMin} min • {a.provider}</div>
                      <div className="chart-list-actions">
                        <button className="btn-secondary btn-small" onClick={() => onOpenRecordForAppointment(a.id)}>
                          <span className="record-dot-inline" /> Record visit
                        </button>
                        {a.encounterId && <span className="linked-note">Encounter: {a.encounterId.toUpperCase()}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel chart-section" id="section-notes">
            <div className="panel-header-row">
              <span className="panel-title">Notes</span>
            </div>
            {patientNotes.length === 0 ? (
              <div className="empty-state small"><div className="empty-title">No notes</div></div>
            ) : (
              <div className="chart-list">
                {patientNotes.map((n) => (
                  <div key={n.id} className="chart-list-item">
                    <div className="chart-list-main">
                      <div className="chart-list-top">
                        <span className="chart-list-title">{n.title}</span>
                        <span className="table-muted">{formatDateShort(n.date)}</span>
                      </div>
                      <div className="chart-list-meta">{n.author}</div>
                      <div className="chart-list-body">{n.summary}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

