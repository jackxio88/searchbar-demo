/** Schedule page: calendar, day agenda, and appointment creation. */
import { useEffect, useMemo, useState } from 'react';
import type { Appointment, Patient } from '../types';
import { StatusPill } from '../components/StatusPill';
import { buildCalendar, dayKey, formatDateLong, formatTime, localDateKey, monthLabel } from '../lib/date';
import { fullNameSort } from '../lib/patient';
import { getAppointmentTypeOptions } from '../lib/appointmentTypes';

export function SchedulePage({
  appointments,
  patients,
  focusPatientId,
  initialDraftDate,
  onDraftDateConsumed,
  onOpenRecord,
  onCreateAppointment,
  onOpenPatient,
}: {
  appointments: Appointment[];
  patients: Patient[];
  focusPatientId: string | null;
  initialDraftDate: string | null;
  onDraftDateConsumed: () => void;
  onOpenRecord: (appointmentId: string) => void;
  onCreateAppointment: (appt: Omit<Appointment, 'id' | 'patientName'>) => Promise<void>;
  onOpenPatient: (patientId: string) => void;
}) {
  const today = new Date();
  const todayKey = localDateKey(today);
  const [monthOffset, setMonthOffset] = useState(0);
  const base = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const year = base.getFullYear();
  const month = base.getMonth();
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [patientFilter, setPatientFilter] = useState<string>('all');
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    patientId: patients[0]?.id || '',
    date: todayKey,
    time: '09:00',
    durationMin: 30,
    type: 'Follow-up',
    status: 'Scheduled' as Appointment['status'],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (focusPatientId) { setForm((f) => ({ ...f, patientId: focusPatientId })); } }, [focusPatientId]);
  useEffect(() => { if (!form.patientId && patients[0]) setForm((f) => ({ ...f, patientId: patients[0].id })); }, [patients, form.patientId]);
  useEffect(() => {
    if (initialDraftDate) {
      setShowNew(true);
      setSelectedDay(initialDraftDate);
      setForm((f) => ({ ...f, date: initialDraftDate }));
      onDraftDateConsumed();
    }
  }, [initialDraftDate, onDraftDateConsumed]);

  const patientName = (id: string) => patients.find((p) => p.id === id)?.name || 'Unknown patient';
  const appointmentTypes = useMemo(() => getAppointmentTypeOptions(appointments), [appointments]);
  const filteredAppointments = useMemo(() => {
    return appointments
      .filter((a) => (patientFilter === 'all' ? true : a.patientId === patientFilter))
      .map((a) => ({ ...a, patientName: patientName(a.patientId) }));
  }, [appointments, patientFilter, patients]);

  const apptsByDay = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    filteredAppointments.forEach((a) => { const list = map.get(a.date) || []; list.push(a); map.set(a.date, list); });
    for (const list of map.values()) list.sort((a, b) => a.time.localeCompare(b.time));
    return map;
  }, [filteredAppointments]);

  const cells = buildCalendar(year, month);
  const selectedAppts = apptsByDay.get(selectedDay) || [];
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  async function submitNew(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patientId) return;
    setSaving(true);
    await onCreateAppointment({ ...form, provider: 'Practice' });
    setSaving(false);
    setShowNew(false);
    setSelectedDay(form.date);
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Schedule</h1>
          <p className="page-subtitle">See patient appointments and plan the day.</p>
        </div>
        <div className="page-header-actions">
          <label className="inline-filter">
            <span>Patient</span>
            <select className="select-input" value={patientFilter} onChange={(e) => setPatientFilter(e.target.value)}>
              <option value="all">All patients</option>
              {patients.slice().sort(fullNameSort).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <button className="btn-primary" onClick={() => { setForm((f) => ({ ...f, date: selectedDay })); setShowNew((v) => !v); }}>
            {showNew ? 'Close' : 'New appointment'}
          </button>
        </div>
      </div>

      {showNew && (
        <div className="panel new-appt-panel">
          <div className="panel-header-row">
            <span className="panel-title">Create appointment</span>
            <span className="muted small-text">Adds to the schedule and patient chart</span>
          </div>
          <form className="new-appt-form" onSubmit={submitNew}>
            <label className="field"><span className="field-label">Patient</span>
              <select className="select-input" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })}>
                {patients.slice().sort(fullNameSort).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="field"><span className="field-label">Date</span><input className="text-input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></label>
            <label className="field"><span className="field-label">Time</span><input className="text-input" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required /></label>
            <label className="field"><span className="field-label">Duration (min)</span><input className="text-input" type="number" min={10} step={5} value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: Number(e.target.value) })} /></label>
            <label className="field"><span className="field-label">Type</span>
              <input className="text-input" list="appointment-type-options" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} placeholder="Type or choose a visit type..." />
              <datalist id="appointment-type-options">
                {appointmentTypes.map((type) => <option key={type} value={type} />)}
              </datalist>
            </label>
            <div className="new-appt-actions">
              <button type="submit" className="btn-primary" disabled={saving || !form.patientId}>{saving ? 'Saving...' : 'Create appointment'}</button>
              <button type="button" className="btn-ghost" onClick={() => setShowNew(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="schedule-layout">
        <div className="panel calendar-panel">
          <div className="calendar-header">
            <div>
              <div className="calendar-month">{monthLabel(year, month)}</div>
              <div className="calendar-meta">{filteredAppointments.length} appointment{filteredAppointments.length === 1 ? '' : 's'} shown</div>
            </div>
            <div className="calendar-nav">
              <button className="icon-btn" aria-label="Previous month" onClick={() => setMonthOffset((m) => m - 1)}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6"/></svg></button>
              <button className="btn-ghost btn-small" onClick={() => { setMonthOffset(0); setSelectedDay(todayKey); }}>Today</button>
              <button className="icon-btn" aria-label="Next month" onClick={() => setMonthOffset((m) => m + 1)}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 6 6 6-6 6"/></svg></button>
            </div>
          </div>
          <div className="calendar-grid calendar-weekdays">{weekDays.map((d) => <div key={d} className="calendar-weekday">{d}</div>)}</div>
          <div className="calendar-grid">
            {cells.map((cell) => {
              const key = dayKey(cell.date);
              const dayAppts = apptsByDay.get(key) || [];
              const isSelected = key === selectedDay;
              const isToday = key === todayKey;
              return (
                <button key={key + (cell.inMonth ? 'm' : 'o')} className={`calendar-cell ${cell.inMonth ? '' : 'outside'} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`} onClick={() => setSelectedDay(key)}>
                  <span className="calendar-daynum">{cell.date.getDate()}</span>
                  <span className="calendar-dots">{dayAppts.slice(0, 3).map((a) => <span key={a.id} className={`dot dot-${a.status.toLowerCase().replace(/\s+/g, '-')}`} />)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="panel day-panel">
          <div className="day-panel-header">
            <div>
              <div className="day-panel-label">Appointments</div>
              <div className="day-panel-date">{formatDateLong(selectedDay)}</div>
            </div>
            <span className="count-badge">{selectedAppts.length}</span>
          </div>
          <div className="appt-list">
            {selectedAppts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">▦</div>
                <div className="empty-title">No appointments for this day</div>
                <div className="empty-text">Try another day or create a new appointment.</div>
              </div>
            ) : selectedAppts.map((a) => (
              <div key={a.id} className="appt-card">
                <div className="appt-time-col">
                  <div className="appt-time">{formatTime(a.time)}</div>
                  <div className="appt-duration">{a.durationMin} min</div>
                </div>
                <div className="appt-main">
                  <div className="appt-top">
                    <button className="appt-patient-link" onClick={() => onOpenPatient(a.patientId)}>{a.patientName}</button>
                    <StatusPill status={a.status} />
                  </div>
                  <div className="appt-meta">{a.type}</div>
                  <div className="appt-actions">
                    <button className="btn-secondary btn-small" onClick={() => onOpenRecord(a.id)}>
                      <span className="record-dot-inline" /> Record visit
                    </button>
                    {a.encounterId && <span className="linked-note">Encounter linked</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

