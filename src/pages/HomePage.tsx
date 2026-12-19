/** Landing page: greeting, prominent search, and today's upcoming sessions. */
import type React from 'react';
import type { Appointment, Patient } from '../types';
import { SearchBox } from '../components/SearchBox';
import type { SearchBoxHandle, SearchSelection } from '../components/SearchBox';
import { StatusPill } from '../components/StatusPill';
import { formatTime, greetingForHour, localDateKey } from '../lib/date';
import { displayPatientName } from '../lib/patient';

export function HomePage({ accountName, practiceName, patients, appointments, onSelect, searchRef, onOpenRecordForAppointment, onOpenPatient }: { accountName: string; practiceName: string; patients: Patient[]; appointments: Appointment[]; onSelect: (sel: SearchSelection) => void; searchRef: React.RefObject<SearchBoxHandle | null>; onOpenRecordForAppointment: (appointmentId: string) => void; onOpenPatient: (patientId: string) => void; }) {
  const now = new Date();
  const todayKey = localDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const upcoming = appointments
    .filter((a) => {
      if (a.date !== todayKey) return false;
      const [h, m] = a.time.split(':').map(Number);
      return (h * 60 + m) >= nowMinutes && a.status !== 'Completed' && a.status !== 'Cancelled';
    })
    .sort((a, b) => a.time.localeCompare(b.time))
    .slice(0, 6);

  const nameFor = (id: string) => {
    const p = patients.find((pp) => pp.id === id);
    return p ? displayPatientName(p) : 'Unknown patient';
  };

  return (
    <div className="home-page">
      <div className="home-ambient" aria-hidden="true">
        <span className="blob blob-a" />
        <span className="blob blob-b" />
      </div>
      <div className="greeting-block">
        <p className="eyebrow">{practiceName}</p>
        <h1 className="greeting-title">
          {greetingForHour(now.getHours())}, <span className="greeting-name">{accountName}.</span>
          <br />
          <span className="greeting-sub">What do you want to do?</span>
        </h1>
      </div>

      <div className="home-search-wrap">
        <SearchBox ref={searchRef} variant="hero" patients={patients} onSelect={onSelect} page="home" />
      </div>

      <section className="home-upcoming panel">
        <div className="panel-header-row">
          <div>
            <span className="panel-title">Upcoming sessions</span>
            <span className="panel-subtle"> • Later today</span>
          </div>
          <button className="btn-ghost btn-small" onClick={() => onSelect({ kind: 'action', page: 'schedule' })}>Open schedule</button>
        </div>
        {upcoming.length === 0 ? (
          <div className="empty-state small">
            <div className="empty-title">No more sessions today</div>
            <div className="empty-text">You're all caught up for today.</div>
          </div>
        ) : (
          <div className="upcoming-list">
            {upcoming.map((a) => (
              <div key={a.id} className="upcoming-item">
                <div className="upcoming-time-col">
                  <div className="upcoming-time">{formatTime(a.time)}</div>
                  <div className="upcoming-duration">{a.durationMin} min</div>
                </div>
                <div className="upcoming-main">
                  <button className="appt-patient-link" onClick={() => onOpenPatient(a.patientId)}>{nameFor(a.patientId)}</button>
                  <div className="appt-meta">{a.type}</div>
                </div>
                <div className="upcoming-actions">
                  <StatusPill status={a.status} />
                  <button className="btn-secondary btn-small" onClick={() => onOpenRecordForAppointment(a.id)}>Record</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

