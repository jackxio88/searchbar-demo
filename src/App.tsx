import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import './App.css';
import type { Account, AppData, Appointment, Encounter, Note, Page, Patient } from './types';
import {
  getAccount,
  getAppointments,
  getEncounters,
  getPatients,
  resetDemoData,
  saveAppointments,
  saveEncounters,
  savePatients,
  updateAccount,
} from './services/backend';

const AVATAR_COLORS = ['#4f8f8b', '#6a8caf', '#8a7ab5', '#c97c7c', '#d2a05f', '#5f9a7a', '#7a8b6f', '#b07c9e'];

const FALLBACK_DATA: AppData = {
  patients: [
    { id: 'p1', name: 'Avery Johnson', preferredName: 'Avery', dob: '1984-03-12', phone: '(415) 555-0142', email: 'avery.johnson@example.com', status: 'Active', lastVisit: '2026-04-28', primaryProvider: 'Dr. Maya Patel', avatarColor: AVATAR_COLORS[0], medications: ['Lisinopril 10 mg daily', 'Atorvastatin 20 mg nightly'], diagnoses: ['Hypertension', 'Hyperlipidemia'] },
    { id: 'p2', name: 'Benjamin Lee', preferredName: 'Ben', dob: '1991-07-25', phone: '(415) 555-0198', email: 'ben.lee@example.com', status: 'Active', lastVisit: '2026-05-02', primaryProvider: 'Dr. James Carter', avatarColor: AVATAR_COLORS[1], medications: ['Albuterol inhaler as needed'], diagnoses: ['Mild intermittent asthma'] },
    { id: 'p3', name: 'Carla Mendes', dob: '1976-11-02', phone: '(415) 555-0117', email: 'carla.mendes@example.com', status: 'New', lastVisit: '2026-05-10', primaryProvider: 'Dr. Maya Patel', avatarColor: AVATAR_COLORS[2], medications: [], diagnoses: ['No active diagnoses documented'] },
    { id: 'p4', name: 'David Nguyen', dob: '2001-01-19', phone: '(415) 555-0163', email: 'david.nguyen@example.com', status: 'Active', lastVisit: '2026-04-15', primaryProvider: 'Dr. Sofia Ramirez', avatarColor: AVATAR_COLORS[3], medications: ['Sertraline 50 mg daily'], diagnoses: ['Anxiety disorder'] },
    { id: 'p5', name: 'Elena Park', dob: '1989-09-08', phone: '(415) 555-0134', email: 'elena.park@example.com', status: 'Inactive', lastVisit: '2025-12-03', primaryProvider: 'Dr. James Carter', avatarColor: AVATAR_COLORS[4], medications: ['Levothyroxine 75 mcg daily'], diagnoses: ['Hypothyroidism'] },
    { id: 'p6', name: 'Frank Osei', dob: '1968-05-30', phone: '(415) 555-0181', email: 'frank.osei@example.com', status: 'Active', lastVisit: '2026-05-06', primaryProvider: 'Dr. Sofia Ramirez', avatarColor: AVATAR_COLORS[5], medications: ['Metformin 500 mg twice daily'], diagnoses: ['Type 2 diabetes', 'Hyperlipidemia'] },
    { id: 'p7', name: 'Grace Kim', dob: '1995-02-14', phone: '(415) 555-0129', email: 'grace.kim@example.com', status: 'Active', lastVisit: '2026-05-12', primaryProvider: 'Dr. Maya Patel', avatarColor: AVATAR_COLORS[6], medications: [], diagnoses: ['Seasonal allergies'] },
    { id: 'p8', name: 'Henry Walsh', dob: '1959-12-21', phone: '(415) 555-0175', email: 'henry.walsh@example.com', status: 'Active', lastVisit: '2026-04-30', primaryProvider: 'Dr. James Carter', avatarColor: AVATAR_COLORS[7], medications: ['Amlodipine 5 mg daily', 'Aspirin 81 mg daily'], diagnoses: ['Hypertension', 'Coronary artery disease'] },
  ],
  appointments: [
    { id: 'a1', patientId: 'p1', patientName: 'Avery Johnson', date: '2026-05-14', time: '09:00', durationMin: 30, type: 'Follow-up', provider: 'Dr. Maya Patel', status: 'Confirmed', encounterId: 'e1' },
    { id: 'a2', patientId: 'p3', patientName: 'Carla Mendes', date: '2026-05-14', time: '09:30', durationMin: 45, type: 'New patient intake', provider: 'Dr. Maya Patel', status: 'Checked in' },
    { id: 'a3', patientId: 'p2', patientName: 'Benjamin Lee', date: '2026-05-14', time: '11:00', durationMin: 30, type: 'Annual physical', provider: 'Dr. James Carter', status: 'Pending' },
    { id: 'a4', patientId: 'p6', patientName: 'Frank Osei', date: '2026-05-14', time: '14:00', durationMin: 30, type: 'Lab review', provider: 'Dr. Sofia Ramirez', status: 'Confirmed' },
    { id: 'a5', patientId: 'p7', patientName: 'Grace Kim', date: '2026-05-15', time: '10:00', durationMin: 30, type: 'Follow-up', provider: 'Dr. Maya Patel', status: 'Confirmed' },
    { id: 'a6', patientId: 'p4', patientName: 'David Nguyen', date: '2026-05-15', time: '13:30', durationMin: 30, type: 'Telehealth consult', provider: 'Dr. Sofia Ramirez', status: 'Pending' },
    { id: 'a7', patientId: 'p8', patientName: 'Henry Walsh', date: '2026-05-16', time: '08:30', durationMin: 45, type: 'Medication review', provider: 'Dr. James Carter', status: 'Confirmed' },
    { id: 'a8', patientId: 'p1', patientName: 'Avery Johnson', date: '2026-05-16', time: '15:00', durationMin: 30, type: 'Care plan check-in', provider: 'Dr. Maya Patel', status: 'Pending' },
  ],
  notes: [
    { id: 'n1', patientId: 'p1', patientName: 'Avery Johnson', date: '2026-04-28', title: 'Follow-up visit note', summary: 'Blood pressure improving. Continue current medication and follow up in 2 weeks.', author: 'Dr. Maya Patel' },
    { id: 'n2', patientId: 'p2', patientName: 'Benjamin Lee', date: '2026-05-02', title: 'Annual physical note', summary: 'Overall healthy. Ordered routine labs and recommended increased activity.', author: 'Dr. James Carter' },
    { id: 'n3', patientId: 'p3', patientName: 'Carla Mendes', date: '2026-05-10', title: 'New patient intake', summary: 'Initial intake completed. Reviewed history, allergies, and current medications.', author: 'Dr. Maya Patel' },
    { id: 'n4', patientId: 'p6', patientName: 'Frank Osei', date: '2026-05-06', title: 'Lab review note', summary: 'Cholesterol slightly elevated. Discussed diet changes and scheduled recheck.', author: 'Dr. Sofia Ramirez' },
    { id: 'n5', patientId: 'p7', patientName: 'Grace Kim', date: '2026-05-12', title: 'Follow-up visit note', summary: 'Symptoms resolved. No further treatment needed at this time.', author: 'Dr. Maya Patel' },
  ],
  encounters: [
    { id: 'e1', patientId: 'p1', appointmentId: 'a1', date: '2026-04-28', time: '09:10', durationMin: 25, type: 'Follow-up', provider: 'Dr. Maya Patel', status: 'Completed', summary: 'Blood pressure follow-up. Medication continued.' },
    { id: 'e2', patientId: 'p2', appointmentId: '', date: '2026-05-02', time: '11:05', durationMin: 40, type: 'Annual physical', provider: 'Dr. James Carter', status: 'Completed', summary: 'Annual physical completed. Routine labs ordered.' },
    { id: 'e3', patientId: 'p3', appointmentId: '', date: '2026-05-10', time: '09:40', durationMin: 45, type: 'New patient intake', provider: 'Dr. Maya Patel', status: 'Completed', summary: 'Initial intake and history review completed.' },
    { id: 'e4', patientId: 'p6', appointmentId: '', date: '2026-05-06', time: '14:10', durationMin: 20, type: 'Lab review', provider: 'Dr. Sofia Ramirez', status: 'Completed', summary: 'Lab results reviewed with patient.' },
  ],
};

const ACTIONS = [
  { id: 'record', label: 'Record a session', description: 'Start a visit recording', icon: '●', page: 'record' as Page, keywords: 'record session mic microphone visit encounter' },
  { id: 'schedule', label: 'Open the schedule', description: 'See appointments on the calendar', icon: '▦', page: 'schedule' as Page, keywords: 'schedule calendar appointments' },
  { id: 'patients', label: 'Go to patients', description: 'Browse and find patient records', icon: '☺', page: 'patients' as Page, keywords: 'patients people records list chart' },
  { id: 'notes', label: 'Go to notes', description: 'Review documentation and notes', icon: '✎', page: 'notes' as Page, keywords: 'notes documentation docs chart' },
];

function formatDateLong(iso: string) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}
function formatDateShort(iso: string) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
function monthLabel(year: number, month: number) {
  return new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
function dayKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function buildCalendar(year: number, month: number) {
  const first = new Date(year, month, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<{ date: Date; inMonth: boolean }> = [];
  const prevDays = new Date(year, month, 0).getDate();
  for (let i = startDay - 1; i >= 0; i--) cells.push({ date: new Date(year, month - 1, prevDays - i), inMonth: false });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(year, month, d), inMonth: true });
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) cells.push({ date: new Date(year, month + 1, d), inMonth: false });
  return cells;
}
function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || 'U';
}
function displayPatientName(p: Patient) {
  return p.preferredName?.trim() ? `${p.name} (${p.preferredName})` : p.name;
}
function fullNameSort(a: Patient, b: Patient) { return a.name.localeCompare(b.name); }
function nowParts() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
}
function localDateKey(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function addDays(dateKey: string, days: number) {
  const d = new Date(dateKey + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return localDateKey(d);
}
function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
function hashString(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}
function colorForPatient(p: Patient) {
  if (p.avatarColor) return p.avatarColor;
  return AVATAR_COLORS[hashString(p.id || p.name) % AVATAR_COLORS.length];
}
function normalizePatient(p: Patient): Patient {
  return {
    ...p,
    preferredName: p.preferredName?.trim() || '',
    avatarColor: p.avatarColor || AVATAR_COLORS[hashString(p.id || p.name) % AVATAR_COLORS.length],
  };
}
function normalizeData(data: AppData): AppData {
  return {
    ...data,
    patients: (data.patients || []).map(normalizePatient),
    appointments: data.appointments || [],
    notes: data.notes || [],
    encounters: data.encounters || [],
  };
}
function seedAppointmentsFromToday(appts: Appointment[], todayKey: string) {
  if (appts.length === 0) return appts;
  const minDate = appts.reduce((min, a) => (a.date < min ? a.date : min), appts[0].date);
  const anchor = new Date(minDate + 'T00:00:00');
  const today = new Date(todayKey + 'T00:00:00');
  const diffDays = Math.round((today.getTime() - anchor.getTime()) / 86400000);
  return appts.map((a) => ({ ...a, date: addDays(a.date, diffDays) }));
}

type SearchSelection =
  | { kind: 'action'; page: Page }
  | { kind: 'patient'; patientId: string }
  | { kind: 'chatbot'; query: string }
  | { kind: 'create-patient'; name: string }
  | { kind: 'schedule-appointment' }
  | { kind: 'record-visit' };

export type SearchBoxHandle = { focus: () => void };

const SearchBox = forwardRef<SearchBoxHandle, {
  variant: 'hero' | 'floating';
  patients: Patient[];
  autoFocus?: boolean;
  page: Page;
  contextPatient?: Patient | null;
  onSelect: (sel: SearchSelection) => void;
  onClose?: () => void;
}>(function SearchBox({ variant, patients, autoFocus, page, contextPatient, onSelect, onClose }, ref) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform);
  const modKeyLabel = isMac ? '⌘K' : 'Ctrl K';

  useImperativeHandle(ref, () => ({
    focus() {
      inputRef.current?.focus();
      setOpen(true);
      rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
  }));

  const q = query.trim().toLowerCase();
  const actionMatches = useMemo(() => {
    if (!q) return ACTIONS;
    return ACTIONS.filter((a) => a.label.toLowerCase().includes(q) || a.keywords.includes(q) || a.description.toLowerCase().includes(q));
  }, [q]);
  const patientMatches = useMemo(() => {
    if (!q) return [] as Patient[];
    return patients.filter((p) => {
      const hay = `${p.name} ${p.preferredName || ''} ${p.email} ${p.phone} ${p.dob}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 5);
  }, [patients, q]);

  const contextualActions = useMemo(() => {
    if (page === 'patient-chart' && contextPatient) {
      const items = [
        { id: 'ctx-schedule', label: 'Schedule appointment', description: `For ${contextPatient.name}`, icon: '▦', payload: { kind: 'schedule-appointment' } as SearchSelection, keywords: 'schedule appointment book visit' },
        { id: 'ctx-record', label: 'Record visit', description: `For ${contextPatient.name}`, icon: '●', payload: { kind: 'record-visit' } as SearchSelection, keywords: 'record visit session encounter' },
      ];
      if (!q) return items;
      return items.filter((i) => `${i.label} ${i.description} ${i.keywords}`.toLowerCase().includes(q));
    }
    return [];
  }, [q, page, contextPatient]);

  const canCreatePatient = useMemo(() => {
    const raw = query.trim();
    if (!raw) return false;
    if (raw.includes('?')) return false;
    const words = raw.split(/\s+/).filter(Boolean);
    if (words.length === 0 || words.length > 3) return false;
    const first = words[0].toLowerCase();
    if (['who', 'what', 'where', 'when', 'why', 'how'].includes(first)) return false;
    return true;
  }, [query]);

  type Row = { key: string; label: string; description: string; icon: string; kind: 'action' | 'patient' | 'chatbot' | 'create'; payload: SearchSelection; section: 'context' | 'actions' | 'patients' | 'chatbot' };
  const rows: Row[] = [];
  contextualActions.forEach((a) => rows.push({ key: `ctx-${a.id}`, label: a.label, description: a.description, icon: a.icon, kind: 'action', payload: a.payload, section: 'context' }));
  actionMatches.forEach((a) => rows.push({ key: `a-${a.id}`, label: a.label, description: a.description, icon: a.icon, kind: 'action', payload: { kind: 'action', page: a.page }, section: 'actions' }));
  patientMatches.forEach((p) => rows.push({ key: `p-${p.id}`, label: displayPatientName(p), description: `${p.status} patient • DOB ${formatDateShort(p.dob)}`, icon: initials(p.name), kind: 'patient', payload: { kind: 'patient', patientId: p.id }, section: 'patients' }));
  if (canCreatePatient) {
    const name = query.trim();
    rows.push({ key: `create-${name.toLowerCase()}`, label: `Create new patient "${name}"`, description: 'Add a new patient record', icon: '+', kind: 'create', payload: { kind: 'create-patient', name }, section: 'patients' });
  }
  rows.push({ key: 'chatbot', label: query.trim() ? `Ask Chatbot: "${query.trim()}"` : 'Ask Chatbot anything', description: 'Get help with a question (demo stub)', icon: '✦', kind: 'chatbot', payload: { kind: 'chatbot', query: query.trim() }, section: 'chatbot' });

  useEffect(() => { setActiveIndex(0); }, [query, open]);

  useEffect(() => {
    function onDocDown(e: MouseEvent) {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) {
        if (variant === 'floating') onClose?.();
        else setOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [variant, onClose]);

  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);

  function pick(sel: SearchSelection) {
    onSelect(sel);
    if (variant === 'floating') onClose?.();
    else {
      setOpen(false);
      if (sel.kind !== 'chatbot') setQuery('');
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActiveIndex((i) => Math.min(i + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { if (open && rows[activeIndex]) { e.preventDefault(); pick(rows[activeIndex].payload); } }
    else if (e.key === 'Escape') { if (variant === 'floating') onClose?.(); else setOpen(false); }
    else if (!e.metaKey && !e.ctrlKey && !e.altKey && /^[1-9]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      // Use number shortcuts when dropdown is open and the user hasn't typed a query,
      // so numeric search (e.g. phone/DOB) still works while typing.
      if (showDropdown && !query.trim() && idx < rows.length) { e.preventDefault(); pick(rows[idx].payload); }
    }
  }

  const showDropdown = variant === 'floating' ? true : open;
  const contextRows = rows.filter((r) => r.section === 'context');
  const actionRows = rows.filter((r) => r.section === 'actions');
  const patientRows = rows.filter((r) => r.section === 'patients');
  const chatbotRows = rows.filter((r) => r.section === 'chatbot');

  const renderRow = (row: Row) => {
    const idx = rows.indexOf(row);
    const shortcut = idx < 9 ? String(idx + 1) : null;
    return (
      <button key={row.key} role="option" aria-selected={idx === activeIndex} className={`search-row ${idx === activeIndex ? 'active' : ''}`}
        onMouseEnter={() => setActiveIndex(idx)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(row.payload)}>
        {row.kind === 'patient' ? (() => {
          const p = patients.find((pp) => pp.id === (row.payload as any).patientId);
          return <span className="row-icon avatar-icon avatar-fill" style={{ backgroundColor: p ? colorForPatient(p) : '#7a8b99' }}>{row.icon}</span>;
        })() : (
          <span className={`row-icon ${row.kind === 'chatbot' ? 'chatbot-icon' : 'action-icon'}`}>{row.icon}</span>
        )}
        <span className="row-body">
          <span className="row-label">{row.label}</span>
          <span className="row-desc">{row.description}</span>
        </span>
        {row.kind === 'patient' && (() => {
          const p = patients.find((pp) => pp.id === (row.payload as any).patientId);
          return p ? <span className={`pill pill-${p.status.toLowerCase()}`}>{p.status}</span> : null;
        })()}
        <span className="row-shortcut">
          <span className="kbd-slot">{idx === activeIndex ? <kbd>↵</kbd> : <span className="kbd-placeholder" />}</span>
          <span className="kbd-slot">{shortcut ? <kbd>{shortcut}</kbd> : <span className="kbd-placeholder" />}</span>
        </span>
      </button>
    );
  };

  return (
    <div className={`searchbox searchbox-${variant}`} ref={rootRef}>
      <div className="search-input-wrap">
        <span className="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        </span>
        <input
          ref={inputRef}
          className="search-input"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search patients and actions, or ask Chatbot anything"
          aria-label="Search patients and actions"
          aria-expanded={showDropdown}
          aria-haspopup="listbox"
        />
        {query && <button className="search-clear" aria-label="Clear search" onClick={() => { setQuery(''); inputRef.current?.focus(); }}>×</button>}
        <span className="search-kbd-hint" aria-hidden="true">
          <kbd>{variant === 'floating' ? 'Esc' : modKeyLabel}</kbd>
        </span>
      </div>

      {showDropdown && (
        <div className="search-dropdown" role="listbox">
          {contextRows.length > 0 && (
            <div className="search-section">
              <div className="search-section-title">{page === 'patient-chart' ? 'Patient Actions' : 'This page'}</div>
              {contextRows.map(renderRow)}
            </div>
          )}

          {actionRows.length > 0 && (
            <div className="search-section">
              <div className="search-section-title">Actions</div>
              {actionRows.map(renderRow)}
            </div>
          )}

          {patientRows.length > 0 && (
            <div className="search-section">
              <div className="search-section-title">Patients</div>
              {patientRows.map(renderRow)}
            </div>
          )}

          {chatbotRows.length > 0 && (
            <div className="search-section">
              <div className="search-section-title">Chatbot</div>
              {chatbotRows.map(renderRow)}
            </div>
          )}

          {actionRows.length === 0 && patientRows.length === 0 && contextRows.length === 0 && (
            <div className="search-empty">No matching actions or patients. You can still ask Chatbot.</div>
          )}

          <div className="search-footer">
            <span className="search-footer-hint"><kbd>↑</kbd><kbd>↓</kbd> to move</span>
            <span className="search-footer-hint"><kbd>↵</kbd> to open</span>
            <span className="search-footer-hint"><kbd>1</kbd>-<kbd>9</kbd> to pick</span>
            <span className="search-footer-hint"><kbd>Esc</kbd> to close</span>
          </div>
        </div>
      )}
    </div>
  );
});

function StatusPill({ status }: { status: string }) {
  const cls = status.toLowerCase().replace(/\s+/g, '-');
  return <span className={`pill pill-${cls}`}>{status}</span>;
}

function ModalFrame({ title, subtitle, onClose, children, wide }: { title: string; subtitle?: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal-panel ${wide ? 'modal-wide' : ''}`}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{title}</h2>
            {subtitle && <p className="modal-subtitle">{subtitle}</p>}
          </div>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function ChatbotPanel({ query, onClose }: { query: string; onClose: () => void }) {
  return (
    <div className="chatbot-drawer" role="dialog" aria-modal="true" aria-label="Chatbot">
      <div className="chatbot-header">
        <div className="chatbot-heading">
          <span className="chatbot-badge">✦</span>
          <div>
            <div className="chatbot-title">Chatbot</div>
            <div className="chatbot-sub">Practice assistant</div>
          </div>
        </div>
        <button className="icon-btn" aria-label="Close chatbot" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <div className="chatbot-messages">
        {query && <div className="chat-msg chat-msg-user"><div className="chat-bubble">{query}</div></div>}
        <div className="chat-msg chat-msg-bot">
          <div className="chat-avatar">✦</div>
          <div className="chat-bubble chat-bubble-bot">
            <strong>Chatbot not connected</strong>
            <p>This is a demo stub. In a real version, the assistant would help with scheduling, patient lookups, and documentation tasks.</p>
          </div>
        </div>
      </div>
      <div className="chatbot-input-row">
        <input className="chatbot-input" placeholder="Chatbot is not connected" disabled />
        <button className="btn-primary btn-small" disabled>Send</button>
      </div>
    </div>
  );
}

function AccountSettings({ account, onSave, onReset, onClose }: { account: Account; onSave: (account: Account) => void; onReset: () => void; onClose: () => void; }) {
  const [name, setName] = useState(account.displayName);
  const [practiceName, setPracticeName] = useState(account.practiceName);
  return (
    <div className="account-popover" role="dialog" aria-label="Account settings">
      <div className="account-popover-header">
        <div>
          <div className="account-popover-title">Account settings</div>
          <div className="account-popover-sub">Personalize your workspace</div>
        </div>
      </div>
      <label className="field-label" htmlFor="displayName">Display name</label>
      <input id="displayName" className="text-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <p className="field-hint">This name is shown on your home greeting.</p>

      <label className="field-label" htmlFor="practiceName" style={{ marginTop: 12, display: 'block' }}>Practice name</label>
      <input id="practiceName" className="text-input" value={practiceName} onChange={(e) => setPracticeName(e.target.value)} placeholder="Practice name" />
      <p className="field-hint">Shown on the home page and workspace.</p>

      <div className="account-actions">
        <button className="btn-primary" onClick={() => { onSave({ displayName: name, practiceName }); onClose(); }}>Save</button>
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
      </div>
      <div className="account-divider" />
      <button className="btn-danger-link" onClick={onReset}>Reset demo data</button>
      <p className="field-hint">Clears saved name, practice name, patients, appointments, and encounters from this browser.</p>
    </div>
  );
}

function HomePage({ accountName, practiceName, patients, appointments, onSelect, searchRef, onOpenRecordForAppointment, onOpenPatient }: { accountName: string; practiceName: string; patients: Patient[]; appointments: Appointment[]; onSelect: (sel: SearchSelection) => void; searchRef: React.RefObject<SearchBoxHandle | null>; onOpenRecordForAppointment: (appointmentId: string) => void; onOpenPatient: (patientId: string) => void; }) {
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
          Good morning, <span className="greeting-name">{accountName}.</span>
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

function SchedulePage({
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
            <label className="field"><span className="field-label">Type</span><input className="text-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} placeholder="e.g. Follow-up" /></label>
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

type PatientFilter = 'all' | 'active' | 'new' | 'inactive' | 'recent';

function PatientsPage({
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
        return `${p.name} ${p.preferredName || ''} ${p.email} ${p.phone} ${p.status} ${p.primaryProvider} ${p.dob}`.toLowerCase().includes(q);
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
          <div className="search-inline-wrap">
            <span className="search-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
            </span>
            <input className="text-input search-inline" placeholder="Search patients..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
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
                <span>DOB</span>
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
                        <span className="patient-list-meta">DOB {formatDateShort(p.dob)} • {p.phone}</span>
                      </span>
                    </span>
                    <span><StatusPill status={p.status} /></span>
                    <span className="table-muted">{formatDateShort(p.dob)}</span>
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

function PatientChartPage({
  patient,
  appointments,
  encounters,
  notes,
  onBack,
  onSavePatient,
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
    await onSavePatient({ ...draft, preferredName: (draft.preferredName || '').trim(), avatarColor: draft.avatarColor || colorForPatient(patient) });
    setSaving(false);
    setEditing(false);
  }

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const chartSections = [
    { id: 'section-profile', label: 'Profile & contacts', count: null as number | null, keywords: 'profile contacts demographics personal info name dob phone email status' },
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
              <span><strong>DOB</strong> {formatDateShort(patient.dob)}</span>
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
                <div className="detail-field"><span className="detail-label">Full name</span><span className="detail-value">{patient.name}</span></div>
                <div className="detail-field"><span className="detail-label">Preferred name</span><span className="detail-value">{patient.preferredName || '—'}</span></div>
                <div className="detail-field"><span className="detail-label">Date of birth</span><span className="detail-value">{formatDateShort(patient.dob)}</span></div>
                <div className="detail-field"><span className="detail-label">Phone</span><span className="detail-value">{patient.phone || '—'}</span></div>
                <div className="detail-field"><span className="detail-label">Email</span><span className="detail-value">{patient.email || '—'}</span></div>
                <div className="detail-field"><span className="detail-label">Status</span><span className="detail-value">{patient.status}</span></div>
                <div className="detail-field"><span className="detail-label">Last visit</span><span className="detail-value">{formatDateShort(patient.lastVisit)}</span></div>
                <div className="detail-field"><span className="detail-label">Avatar color</span><span className="detail-value"><span className="color-swatch" style={{ backgroundColor: colorForPatient(patient) }} /> {colorForPatient(patient)}</span></div>
              </div>
            ) : (
              <div className="edit-grid profile-edit-grid">
                <label className="field"><span className="field-label">Full name</span><input className="text-input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
                <label className="field"><span className="field-label">Preferred name (optional)</span><input className="text-input" value={draft.preferredName || ''} onChange={(e) => setDraft({ ...draft, preferredName: e.target.value })} placeholder="e.g. Ben" /></label>
                <label className="field"><span className="field-label">Date of birth</span><input className="text-input" type="date" value={draft.dob} onChange={(e) => setDraft({ ...draft, dob: e.target.value })} /></label>
                <label className="field"><span className="field-label">Phone</span><input className="text-input" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></label>
                <label className="field"><span className="field-label">Email</span><input className="text-input" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></label>
                <label className="field"><span className="field-label">Status</span>
                  <select className="select-input" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Patient['status'] })}>
                    <option value="Active">Active</option>
                    <option value="New">New</option>
                    <option value="Inactive">Inactive</option>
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

function NotesPage({ notes, patients }: { notes: Note[]; patients: Patient[] }) {
  const [query, setQuery] = useState('');
  const [patientFilter, setPatientFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id || null);
  const nameFor = (id: string) => patients.find((p) => p.id === id)?.name || 'Unknown patient';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes
      .map((n) => ({ ...n, patientName: nameFor(n.patientId) }))
      .filter((n) => (patientFilter === 'all' ? true : n.patientId === patientFilter))
      .filter((n) => {
        if (!q) return true;
        return `${n.title} ${n.summary} ${n.patientName} ${n.author} ${n.date}`.toLowerCase().includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [notes, patients, query, patientFilter]);

  useEffect(() => {
    if (!selectedId || !filtered.some((n) => n.id === selectedId)) setSelectedId(filtered[0]?.id || null);
  }, [filtered, selectedId]);

  const selected = filtered.find((n) => n.id === selectedId) || null;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Notes</h1>
          <p className="page-subtitle">Review visit notes and documentation.</p>
        </div>
        <div className="page-header-actions notes-filters">
          <div className="search-inline-wrap">
            <span className="search-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
            </span>
            <input className="text-input search-inline" placeholder="Search notes..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <label className="inline-filter">
            <span>Patient</span>
            <select className="select-input" value={patientFilter} onChange={(e) => setPatientFilter(e.target.value)}>
              <option value="all">All patients</option>
              {patients.slice().sort(fullNameSort).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="notes-layout">
        <div className="panel notes-list-panel">
          <div className="panel-header-row">
            <span className="panel-title">Recent notes</span>
            <span className="count-badge">{filtered.length}</span>
          </div>
          <div className="notes-list">
            {filtered.length === 0 ? (
              <div className="empty-state small">
                <div className="empty-title">No notes found</div>
                <div className="empty-text">Try clearing the filter or searching for another term.</div>
              </div>
            ) : filtered.map((n) => (
              <button key={n.id} className={`note-list-item ${selectedId === n.id ? 'selected' : ''}`} onClick={() => setSelectedId(n.id)}>
                <div className="note-list-top">
                  <span className="note-list-title">{n.title}</span>
                  <span className="note-list-date">{formatDateShort(n.date)}</span>
                </div>
                <div className="note-list-meta">{n.patientName} • {n.author}</div>
                <div className="note-list-snippet">{n.summary}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="panel note-detail-panel">
          {!selected ? (
            <div className="empty-state"><div className="empty-title">Select a note</div></div>
          ) : (
            <div className="note-detail">
              <div className="note-detail-kicker">Clinical note</div>
              <h2 className="note-detail-title">{selected.title}</h2>
              <div className="note-detail-meta">
                <span><strong>Patient:</strong> {nameFor(selected.patientId)}</span>
                <span><strong>Date:</strong> {formatDateLong(selected.date)}</span>
                <span><strong>Author:</strong> {selected.author}</span>
              </div>
              <div className="note-detail-body">
                <p>{selected.summary}</p>
                <div className="note-demo-box">
                  <div className="note-demo-label">Demo note</div>
                  <p>This is sample documentation content. In a full product, this view would show the complete note, structured sections, and editing tools.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RecordPage({
  patients,
  appointments,
  encounters,
  initialPatientId,
  initialAppointmentId,
  onCreateEncounter,
  onCompleteEncounter,
  onOpenPatient,
  onCreatePatient,
}: {
  patients: Patient[];
  appointments: Appointment[];
  encounters: Encounter[];
  initialPatientId: string | null;
  initialAppointmentId: string | null;
  onCreateEncounter: (input: { patientId: string; appointmentId?: string; type?: string }) => Promise<Encounter>;
  onCompleteEncounter: (encounterId: string, durationMin: number) => Promise<void>;
  onOpenPatient: (patientId: string) => void;
  onCreatePatient: (name: string, opts?: { navigateToChart?: boolean }) => Promise<string | void>;
}) {
  const [patientId, setPatientId] = useState(initialPatientId || '');
  const [appointmentId, setAppointmentId] = useState(initialAppointmentId || '');
  const [appointmentType, setAppointmentType] = useState('Follow-up');
  const [patientPickerOpen, setPatientPickerOpen] = useState(false);
  const [patientQuery, setPatientQuery] = useState('');
  const patientPickerRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'recording' | 'recorded' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [currentEncounterId, setCurrentEncounterId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'previous' | 'demographics' | 'medications' | 'diagnoses'>('previous');
  const [notepad, setNotepad] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => { if (initialPatientId) setPatientId(initialPatientId); }, [initialPatientId]);
  useEffect(() => { if (initialAppointmentId) setAppointmentId(initialAppointmentId); }, [initialAppointmentId]);

  useEffect(() => {
    function onDocDown(e: MouseEvent) {
      if (patientPickerRef.current && !patientPickerRef.current.contains(e.target as Node)) setPatientPickerOpen(false);
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, []);

  const patientAppointments = useMemo(() => {
    if (!patientId) return [];
    return appointments
      .filter((a) => a.patientId === patientId)
      .slice()
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  }, [appointments, patientId]);

  const filteredPatients = useMemo(() => {
    const q = patientQuery.trim().toLowerCase();
    const sorted = patients.slice().sort(fullNameSort);
    if (!q) return sorted;
    return sorted.filter((p) => `${p.name} ${p.preferredName || ''} ${p.dob} ${p.phone}`.toLowerCase().includes(q));
  }, [patients, patientQuery]);

  const appointmentTypeOptions = useMemo(() => {
    const base = ['New patient intake', 'Follow-up', 'Annual physical', 'Telehealth consult', 'Medication review', 'Lab review', 'Care plan check-in', 'Urgent visit', 'Procedure'];
    const fromData = appointments.map((a) => a.type).filter(Boolean);
    return Array.from(new Set([...base, ...fromData]));
  }, [appointments]);

  useEffect(() => {
    if (appointmentId && !patientAppointments.some((a) => a.id === appointmentId)) {
      const appt = appointments.find((a) => a.id === appointmentId);
      if (!appt || appt.patientId !== patientId) setAppointmentId('');
    }
  }, [patientId, patientAppointments, appointmentId, appointments]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  function formatElapsed(sec: number) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  const selectedPatient = patients.find((p) => p.id === patientId);
  const selectedAppointment = appointments.find((a) => a.id === appointmentId);
  const appointmentHasEncounter = Boolean(selectedAppointment?.encounterId);

  async function startRecording() {
    setError(null);
    if (!patientId) { setError('Please select a patient before starting a recording.'); return; }
    if (appointmentHasEncounter) { setError('This appointment already has an encounter linked. Choose a different appointment.'); return; }
    let encounterId: string | null = null;
    try {
      const encounter = await onCreateEncounter({ patientId, appointmentId: appointmentId || undefined, type: appointmentType });
      encounterId = encounter.id;
      setCurrentEncounterId(encounter.id);
      if (encounter.appointmentId) setAppointmentId(encounter.appointmentId);
    } catch {
      setError('Could not create encounter. Please try again.');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatus('error');
      setError('Microphone recording is not available in this browser. An encounter was created, but audio could not be captured.');
      if (encounterId) await onCompleteEncounter(encounterId, 1);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return url; });
        setStatus('recorded');
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setElapsed(0);
      setStatus('recording');
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    } catch {
      setStatus('error');
      setError('Microphone access was denied or unavailable. An encounter was created, but audio could not be captured.');
    }
  }

  async function stopRecording() {
    if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      setStatus('recorded');
    }
    if (currentEncounterId) {
      await onCompleteEncounter(currentEncounterId, Math.max(1, Math.round(elapsed / 60)));
    }
  }

  const previousEncounter = useMemo(() => {
    const list = encounters
      .filter((e) => e.patientId === patientId && e.id !== currentEncounterId)
      .slice()
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    return list[0] || null;
  }, [encounters, patientId, currentEncounterId]);

  const tabs: { id: typeof activeTab; label: string }[] = [
    { id: 'previous', label: 'Previous visit' },
    { id: 'demographics', label: 'Demographics' },
    { id: 'medications', label: 'Medications' },
    { id: 'diagnoses', label: 'Diagnoses' },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Record a session</h1>
          <p className="page-subtitle">Start a visit recording and create an encounter for the patient chart.</p>
        </div>
      </div>

      <div className="record-layout">
        <div className="panel record-panel">
          <div className="record-form-grid record-form-grid-3">
            <div className="field" ref={patientPickerRef}>
              <span className="field-label">Patient <span className="field-label-hint">(select a patient)</span></span>
              {selectedPatient ? (
                <div className="patient-picker-selected">
                  <button type="button" className="patient-picker-link" onClick={() => onOpenPatient(selectedPatient.id)}>
                    <span className="avatar-icon avatar-sm avatar-fill" style={{ backgroundColor: colorForPatient(selectedPatient) }}>{initials(selectedPatient.name)}</span>
                    <span className="patient-picker-link-text">
                      <span className="patient-picker-name">{displayPatientName(selectedPatient)}</span>
                      <span className="patient-picker-meta">DOB {formatDateShort(selectedPatient.dob)}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="patient-picker-clear"
                    aria-label="Deselect patient"
                    onClick={() => { setPatientId(''); setAppointmentId(''); setPatientQuery(''); setPatientPickerOpen(false); }}
                  >
                    ×
                  </button>
                </div>
              ) : (
                <div className="combo-wrap">
                  <button
                    type="button"
                    className="text-input combo-trigger"
                    aria-haspopup="listbox"
                    aria-expanded={patientPickerOpen}
                    onClick={() => { setPatientPickerOpen((o) => !o); }}
                  >
                    <span className="combo-placeholder">Select a patient...</span>
                    <svg className={`chevron ${patientPickerOpen ? 'open' : ''}`} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  {patientPickerOpen && (
                    <div className="combo-popover" role="listbox">
                      <div className="combo-search-wrap">
                        <input
                          className="text-input combo-search"
                          placeholder="Search patients..."
                          value={patientQuery}
                          onChange={(e) => setPatientQuery(e.target.value)}
                          autoFocus
                        />
                      </div>
                      <div className="combo-list">
                        {patientQuery.trim() && (
                          <button
                            type="button"
                            className="combo-item combo-item-create"
                            onClick={async () => { const name = patientQuery.trim(); setPatientPickerOpen(false); setPatientQuery(''); const id = await onCreatePatient(name, { navigateToChart: false }); if (id) { setPatientId(id); setAppointmentId(''); } }}
                          >
                            <span className="combo-item-icon">+</span>
                            <span>
                              <span className="combo-item-label">Create new patient "{patientQuery.trim()}"</span>
                              <span className="combo-item-desc">Add and select this patient</span>
                            </span>
                          </button>
                        )}
                        {filteredPatients.length === 0 ? (
                          <div className="combo-empty">No patients found.</div>
                        ) : filteredPatients.map((p) => (
                          <button
                            type="button"
                            key={p.id}
                            className="combo-item"
                            onClick={() => { setPatientId(p.id); setAppointmentId(''); setPatientPickerOpen(false); setPatientQuery(''); }}
                          >
                            <span className="avatar-icon avatar-sm avatar-fill" style={{ backgroundColor: colorForPatient(p) }}>{initials(p.name)}</span>
                            <span>
                              <span className="combo-item-label">{displayPatientName(p)}</span>
                              <span className="combo-item-desc">DOB {formatDateShort(p.dob)} • {p.status}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <label className="field">
              <span className="field-label">Appointment (optional)</span>
              <select className="select-input select-large" value={appointmentId} onChange={(e) => {
                const nextId = e.target.value;
                setAppointmentId(nextId);
                const appt = appointments.find((a) => a.id === nextId);
                if (appt?.type) setAppointmentType(appt.type);
              }} disabled={!patientId}>
                <option value="">{patientId ? 'Walk-in / no appointment (create one)' : 'Select a patient first'}</option>
                {patientAppointments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {formatDateShort(a.date)} {formatTime(a.time)} — {a.type} {a.encounterId ? '(encounter linked)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">Appointment type</span>
              <input
                className="text-input select-large"
                list="appointment-type-options"
                value={appointmentType}
                onChange={(e) => setAppointmentType(e.target.value)}
                placeholder="Type or choose a visit type..."
              />
              <datalist id="appointment-type-options">
                {appointmentTypeOptions.map((t) => <option key={t} value={t} />)}
              </datalist>
            </label>
          </div>

          {selectedAppointment && (
            <div className={`selected-appt-banner ${appointmentHasEncounter ? 'warning' : ''}`}>
              <span>
                <strong>Linked appointment:</strong> {selectedAppointment.type} • {formatDateLong(selectedAppointment.date)} at {formatTime(selectedAppointment.time)}
                {appointmentHasEncounter ? ' • This appointment already has an encounter linked.' : ''}
              </span>
              <StatusPill status={selectedAppointment.status} />
            </div>
          )}

          <div className="record-context-panel">
            <div className="panel-header-row record-context-header">
              <div>
                <span className="panel-title">Patient context</span>
                <span className="panel-subtle"> • Relevant details for this visit</span>
              </div>
            </div>
            <div className="record-tabs" role="tablist" aria-label="Patient context">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={activeTab === t.id}
                  className={`record-tab ${activeTab === t.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="record-tab-body">
              {!selectedPatient ? (
                <div className="muted">Select a patient to view details.</div>
              ) : activeTab === 'previous' ? (
                previousEncounter ? (
                  <div className="context-card">
                    <div className="context-card-top">
                      <span className="context-card-title">{previousEncounter.type}</span>
                      <span className="table-muted">{formatDateShort(previousEncounter.date)} • {formatTime(previousEncounter.time)}</span>
                    </div>
                    <div className="context-card-meta">{previousEncounter.durationMin} min • {previousEncounter.status}</div>
                    <p className="context-card-body">{previousEncounter.summary}</p>
                  </div>
                ) : (
                  <div className="muted">No previous visit on record for this patient.</div>
                )
              ) : activeTab === 'demographics' ? (
                <div className="detail-grid compact record-detail-grid">
                  <div className="detail-field"><span className="detail-label">Name</span><span className="detail-value">{selectedPatient.name}</span></div>
                  <div className="detail-field"><span className="detail-label">Preferred name</span><span className="detail-value">{selectedPatient.preferredName || '—'}</span></div>
                  <div className="detail-field"><span className="detail-label">DOB</span><span className="detail-value">{formatDateShort(selectedPatient.dob)}</span></div>
                  <div className="detail-field"><span className="detail-label">Status</span><span className="detail-value">{selectedPatient.status}</span></div>
                  <div className="detail-field"><span className="detail-label">Phone</span><span className="detail-value">{selectedPatient.phone || '—'}</span></div>
                  <div className="detail-field"><span className="detail-label">Email</span><span className="detail-value">{selectedPatient.email || '—'}</span></div>
                </div>
              ) : activeTab === 'medications' ? (
                (selectedPatient.medications && selectedPatient.medications.length > 0) ? (
                  <ul className="context-list">
                    {selectedPatient.medications.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                ) : (
                  <div className="muted">No medications documented.</div>
                )
              ) : (
                (selectedPatient.diagnoses && selectedPatient.diagnoses.length > 0) ? (
                  <ul className="context-list">
                    {selectedPatient.diagnoses.map((d, i) => <li key={i}>{d}</li>)}
                  </ul>
                ) : (
                  <div className="muted">No diagnoses documented.</div>
                )
              )}
            </div>
          </div>

          <div className="record-notepad">
            <div className="panel-header-row">
              <div>
                <span className="panel-title">Notepad</span>
                <span className="panel-subtle"> • Jot notes during the visit</span>
              </div>
            </div>
            <textarea
              className="text-input notepad-textarea"
              placeholder="Type visit notes here..."
              value={notepad}
              onChange={(e) => setNotepad(e.target.value)}
              rows={8}
            />
            <p className="field-hint">Demo notepad — notes here are not saved.</p>
          </div>

          <p className="record-disclaimer">
            <strong>Demo only.</strong> Audio stays in your browser for this session and is not saved or uploaded. The encounter and appointment are saved to this demo workspace.
          </p>
        </div>

        <div className="panel record-side-panel record-side-panel-recording">
          <div className="panel-title">Recording</div>

          <div className="record-controls record-controls-stack">
            <div className={`record-indicator ${status === 'recording' ? 'is-recording' : ''}`}>
              <span className="record-dot" />
              <span className="record-status-text">
                {status === 'recording' ? 'Recording in progress' : status === 'recorded' ? 'Recording captured' : status === 'error' ? 'Recording issue' : 'Ready to record'}
              </span>
            </div>
            <div className="record-timer record-timer-large">{formatElapsed(elapsed)}</div>
            <div className="record-mic-note">Microphone capture {status === 'recording' ? 'active' : 'off'} • Length {formatElapsed(elapsed)}</div>
          </div>

          <div className="record-buttons record-buttons-stack">
            {status !== 'recording' ? (
              <button className="btn-record btn-record-large" onClick={startRecording} disabled={!patientId || appointmentHasEncounter}>
                <span className="btn-record-dot" />
                {status === 'recorded' ? 'Start new recording' : 'Start recording'}
              </button>
            ) : (
              <button className="btn-stop btn-record-large" onClick={stopRecording}>
                <span className="btn-stop-square" />
                Stop recording
              </button>
            )}
          </div>

          {!patientId && <div className="record-side-hint">Select a patient to enable recording.</div>}
          {appointmentHasEncounter && <div className="record-side-hint warning">This appointment already has an encounter. Recording is disabled.</div>}
          {error && <div className="inline-error">{error}</div>}

          {audioUrl && status === 'recorded' && (
            <div className="recording-result">
              <div className="recording-result-label">Recording preview</div>
              <audio controls src={audioUrl} className="audio-player" />
              <p className="field-hint">Demo only — recording is not uploaded.</p>
            </div>
          )}

          {currentEncounterId && (
            <div className="encounter-created-note">
              <strong>Encounter created:</strong> {currentEncounterId.toUpperCase()} {selectedAppointment ? `for appointment ${selectedAppointment.id.toUpperCase()}` : 'with a new appointment'}.
            </div>
          )}

          <div className="tip-box">
            <div className="tip-title">What happens when you record</div>
            <p>Pressing Start recording creates an encounter for the selected patient. If an appointment is selected, the encounter is linked to it; otherwise a new appointment is created automatically.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [data, setData] = useState<AppData>(normalizeData(FALLBACK_DATA));
  const [account, setAccount] = useState<Account>({ displayName: 'Dr. Rivera', practiceName: 'Willow Grove Medical Practice' });
  const [accountOpen, setAccountOpen] = useState(false);
  const [docMenuOpen, setDocMenuOpen] = useState(false);
  const [floatingSearchOpen, setFloatingSearchOpen] = useState(false);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [chatbotQuery, setChatbotQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [recordContext, setRecordContext] = useState<{ patientId: string | null; appointmentId: string | null }>({ patientId: null, appointmentId: null });
  const [scheduleDraftDate, setScheduleDraftDate] = useState<string | null>(null);

  const docMenuRef = useRef<HTMLDivElement | null>(null);
  const accountRef = useRef<HTMLDivElement | null>(null);
  const homeSearchRef = useRef<SearchBoxHandle | null>(null);
  const pageRef = useRef<Page>(page);
  const dataRef = useRef<AppData>(data);

  useEffect(() => { pageRef.current = page; }, [page]);
  useEffect(() => { dataRef.current = data; }, [data]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [acct, storedPatients, storedAppointments, storedEncounters] = await Promise.all([
        getAccount(),
        getPatients(),
        getAppointments(),
        getEncounters(),
      ]);
      if (cancelled) return;
      setAccount(acct);

      let base: AppData = normalizeData(FALLBACK_DATA);
      try {
        const res = await fetch('/api/data');
        if (res.ok) {
          const json = (await res.json()) as AppData;
          if (json && Array.isArray(json.patients) && Array.isArray(json.appointments) && Array.isArray(json.notes)) {
            base = normalizeData({ ...FALLBACK_DATA, ...json, encounters: Array.isArray(json.encounters) ? json.encounters : FALLBACK_DATA.encounters });
              }
        }
      } catch {
        // fallback stays
      }

      const todayKey = localDateKey(new Date());
      const hasStoredAppointments = Array.isArray(storedAppointments);
      const seededAppointments = hasStoredAppointments ? (storedAppointments as Appointment[]) : seedAppointmentsFromToday(base.appointments, todayKey);

      const merged: AppData = {
        ...base,
        patients: normalizeData({ ...base, patients: (storedPatients && Array.isArray(storedPatients) ? storedPatients : base.patients) }).patients,
        appointments: seededAppointments,
        encounters: storedEncounters && Array.isArray(storedEncounters) ? storedEncounters : (base.encounters || []),
      };
      // Persist seeded appointments on first open so the schedule stays stable after reload.
      if (!hasStoredAppointments) {
        await saveAppointments(seededAppointments);
      }
      if (!cancelled) setData(merged);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    function onDocDown(e: MouseEvent) {
      const t = e.target as Node;
      if (docMenuRef.current && !docMenuRef.current.contains(t)) setDocMenuOpen(false);
      if (accountRef.current && !accountRef.current.contains(t)) setAccountOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setDocMenuOpen(false);
        setAccountOpen(false);
        setFloatingSearchOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleTopSearch();
      }
    }
    document.addEventListener('mousedown', onDocDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      window.removeEventListener('keydown', onKey);
    };
  }); // intentionally no deps: uses latest page/ref

  function navigate(next: Page) {
    setPage(next);
    setDocMenuOpen(false);
    setAccountOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleTopSearch() {
    if (page === 'home') {
      homeSearchRef.current?.focus();
      return;
    }
    setFloatingSearchOpen(true);
  }

  function handleSearchSelect(sel: SearchSelection) {
    if (sel.kind === 'action') {
      if (sel.page === 'record') setRecordContext({ patientId: null, appointmentId: null });
      navigate(sel.page);
      return;
    }
    if (sel.kind === 'patient') {
      setSelectedPatientId(sel.patientId);
      navigate('patient-chart');
      return;
    }
    if (sel.kind === 'chatbot') {
      setChatbotQuery(sel.query);
      setChatbotOpen(true);
      return;
    }
    if (sel.kind === 'create-patient') {
      void handleCreatePatient(sel.name);
      return;
    }
    if (sel.kind === 'schedule-appointment') {
      if (selectedPatientId) setScheduleDraftDate(localDateKey(new Date()));
      navigate('schedule');
      return;
    }
    if (sel.kind === 'record-visit') {
      if (selectedPatientId) openRecordForPatient(selectedPatientId);
      else navigate('record');
    }
  }

  async function handleSaveAccount(nextAccount: Account) {
    const next = await updateAccount(nextAccount);
    setAccount(next);
  }

  async function handleCreatePatient(name: string, opts?: { navigateToChart?: boolean }) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const { date } = nowParts();
    const patient: Patient = {
      id: makeId('p'),
      name: trimmed,
      preferredName: '',
      dob: '1990-01-01',
      phone: '',
      email: '',
      status: 'New',
      lastVisit: date,
      primaryProvider: 'Dr. Maya Patel',
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    };
    const nextPatients = [...data.patients, patient];
    setData((d) => ({ ...d, patients: nextPatients }));
    await savePatients(nextPatients);
    setSelectedPatientId(patient.id);
    if (opts?.navigateToChart !== false) navigate('patient-chart');
    return patient.id;
  }

  async function persistAppointments(nextAppointments: Appointment[]) {
    setData((d) => ({ ...d, appointments: nextAppointments }));
    await saveAppointments(nextAppointments);
  }

  async function handleSavePatient(patient: Patient) {
    const nextPatients = data.patients.map((p) => (p.id === patient.id ? patient : p));
    // also keep denormalized patientName in sync for appointments
    const nextAppointments = data.appointments.map((a) => (a.patientId === patient.id ? { ...a, patientName: patient.name } : a));
    const nextNotes = data.notes.map((n) => (n.patientId === patient.id ? { ...n, patientName: patient.name } : n));
    setData((d) => ({ ...d, patients: nextPatients, appointments: nextAppointments, notes: nextNotes }));
    await Promise.all([savePatients(nextPatients), saveAppointments(nextAppointments)]);
    // notes are not persisted separately in this demo but keep in-memory consistent
  }

  async function handleCreateAppointment(input: Omit<Appointment, 'id' | 'patientName'>) {
    const patient = data.patients.find((p) => p.id === input.patientId);
    const appt: Appointment = {
      id: makeId('a'),
      patientName: patient?.name || 'Unknown patient',
      ...input,
    };
    const next = [...data.appointments, appt];
    await persistAppointments(next);
  }

  async function handleCreateEncounter(input: { patientId: string; appointmentId?: string; type?: string }): Promise<Encounter> {
    const patient = data.patients.find((p) => p.id === input.patientId);
    const provider = 'Practice';
    const { date, time } = nowParts();
    let appointmentId = input.appointmentId;
    let nextAppointments = data.appointments;
    const encounterType = (input.type || 'Visit').trim() || 'Visit';

    if (appointmentId) {
      const existing = nextAppointments.find((a) => a.id === appointmentId);
      if (existing?.encounterId) {
        throw new Error('Appointment already has an encounter');
      }
      nextAppointments = nextAppointments.map((a) =>
        a.id === appointmentId ? { ...a, status: 'Checked in' as const, patientName: patient?.name || a.patientName } : a
      );
    } else {
      const newAppt: Appointment = {
        id: makeId('a'),
        patientId: input.patientId,
        patientName: patient?.name || 'Unknown patient',
        date,
        time,
        durationMin: 30,
        type: encounterType,
        provider,
        status: 'Checked in',
      };
      appointmentId = newAppt.id;
      nextAppointments = [...nextAppointments, newAppt];
    }

    const encounter: Encounter = {
      id: makeId('e'),
      patientId: input.patientId,
      appointmentId,
      date,
      time,
      durationMin: 0,
      type: nextAppointments.find((a) => a.id === appointmentId)?.type || encounterType,
      provider,
      status: 'In progress',
      summary: 'Recording in progress (demo).',
    };

    // link encounter to appointment
    nextAppointments = nextAppointments.map((a) => (a.id === appointmentId ? { ...a, encounterId: encounter.id } : a));

    const nextEncounters = [encounter, ...data.encounters];
    setData((d) => ({ ...d, appointments: nextAppointments, encounters: nextEncounters }));
    await Promise.all([saveAppointments(nextAppointments), saveEncounters(nextEncounters)]);
    return encounter;
  }

  async function handleCompleteEncounter(encounterId: string, durationMin: number) {
    const nextEncounters = data.encounters.map((e) =>
      e.id === encounterId ? { ...e, status: 'Completed' as const, durationMin: Math.max(1, durationMin), summary: 'Visit recorded and encounter completed.' } : e
    );
    const encounter = data.encounters.find((e) => e.id === encounterId);
    const nextAppointments = encounter?.appointmentId
      ? data.appointments.map((a) => (a.id === encounter.appointmentId ? { ...a, status: 'Completed' as const, encounterId } : a))
      : data.appointments;

    setData((d) => ({ ...d, encounters: nextEncounters, appointments: nextAppointments }));
    await Promise.all([saveEncounters(nextEncounters), saveAppointments(nextAppointments)]);
  }

  function openRecordForPatient(patientId: string) {
    setRecordContext({ patientId, appointmentId: null });
    navigate('record');
  }
  function openRecordForAppointment(appointmentId: string) {
    const appt = data.appointments.find((a) => a.id === appointmentId);
    setRecordContext({ patientId: appt?.patientId || null, appointmentId });
    navigate('record');
  }
  function openPatientChart(patientId: string) {
    setSelectedPatientId(patientId);
    navigate('patient-chart');
  }

  async function handleResetDemo() {
    await resetDemoData();
    let base: AppData = normalizeData(FALLBACK_DATA);
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const json = (await res.json()) as AppData;
        if (json && Array.isArray(json.patients)) {
          base = normalizeData({ ...FALLBACK_DATA, ...json, encounters: Array.isArray(json.encounters) ? json.encounters : FALLBACK_DATA.encounters });
        } else {
        }
      } else {
      }
    } catch {
    }
    const seeded = { ...base, appointments: seedAppointmentsFromToday(base.appointments, localDateKey(new Date())) };
    await saveAppointments(seeded.appointments);
    setData(seeded);
    setAccount({ displayName: 'Dr. Rivera', practiceName: 'Willow Grove Medical Practice' });
    setSelectedPatientId(null);
    setRecordContext({ patientId: null, appointmentId: null });
    setAccountOpen(false);
    setPage('home');
  }

  const selectedPatient = data.patients.find((p) => p.id === selectedPatientId) || null;

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-left">
          <button className="top-search-btn" aria-label="Open search" onClick={handleTopSearch} title="Search (Ctrl/Cmd+K)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          </button>
          <button className="brand" onClick={() => navigate('home')} aria-label="Go to home">
            <span className="brand-name">Searchbar Demo</span>
          </button>
        </div>

        <nav className="topnav" aria-label="Primary">
          <button className={`nav-btn ${page === 'schedule' ? 'active' : ''}`} onClick={() => navigate('schedule')}>
            <span className="nav-icon" aria-hidden="true">▦</span>Schedule
          </button>
          <button className={`nav-btn ${page === 'patients' || page === 'patient-chart' ? 'active' : ''}`} onClick={() => navigate('patients')}>
            <span className="nav-icon" aria-hidden="true">☺</span>Patients
          </button>
          <div className="nav-dropdown-wrap" ref={docMenuRef}>
            <button className={`nav-btn ${page === 'notes' ? 'active' : ''}`} aria-haspopup="menu" aria-expanded={docMenuOpen} onClick={() => { setDocMenuOpen((o) => !o); setAccountOpen(false); }}>
              <span className="nav-icon" aria-hidden="true">✎</span>Documentation
              <svg className={`chevron ${docMenuOpen ? 'open' : ''}`} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            {docMenuOpen && (
              <div className="menu" role="menu">
                <button role="menuitem" className="menu-item" onClick={() => navigate('notes')}>
                  <span className="menu-item-icon">✎</span>
                  <span>
                    <span className="menu-item-label">Notes</span>
                    <span className="menu-item-desc">Visit notes and documentation</span>
                  </span>
                </button>
              </div>
            )}
          </div>
          <button className={`nav-btn nav-btn-record ${page === 'record' ? 'active' : ''}`} onClick={() => { setRecordContext({ patientId: null, appointmentId: null }); navigate('record'); }}>
            <span className="record-dot-small" aria-hidden="true" />
            Record
          </button>
        </nav>

        <div className="topbar-right">
          <div className="account-wrap" ref={accountRef}>
            <button className="account-btn" aria-haspopup="dialog" aria-expanded={accountOpen} onClick={() => { setAccountOpen((o) => !o); setDocMenuOpen(false); }}>
              <span className="account-avatar">{initials(account.displayName)}</span>
              <span className="account-name">{account.displayName}</span>
              <svg className={`chevron ${accountOpen ? 'open' : ''}`} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            {accountOpen && <AccountSettings account={account} onSave={handleSaveAccount} onReset={handleResetDemo} onClose={() => setAccountOpen(false)} />}
          </div>
        </div>
      </header>

      <main className="main">

        {page === 'home' && <HomePage accountName={account.displayName} practiceName={account.practiceName} patients={data.patients} appointments={data.appointments} onSelect={handleSearchSelect} searchRef={homeSearchRef} onOpenRecordForAppointment={openRecordForAppointment} onOpenPatient={openPatientChart} />}
        {page === 'schedule' && (
          <SchedulePage
            appointments={data.appointments}
            patients={data.patients}
            focusPatientId={selectedPatientId}
            initialDraftDate={scheduleDraftDate}
            onDraftDateConsumed={() => setScheduleDraftDate(null)}
            onOpenRecord={openRecordForAppointment}
            onCreateAppointment={handleCreateAppointment}
            onOpenPatient={openPatientChart}
          />
        )}
        {page === 'patients' && (
          <PatientsPage patients={data.patients} appointments={data.appointments} onOpenPatient={openPatientChart} onCreatePatient={() => { const name = window.prompt('New patient name'); if (name && name.trim()) void handleCreatePatient(name.trim()); }} />
        )}
        {page === 'patient-chart' && selectedPatient && (
          <PatientChartPage
            patient={selectedPatient}
            appointments={data.appointments}
            encounters={data.encounters}
            notes={data.notes}
            onBack={() => navigate('patients')}
            onSavePatient={handleSavePatient}
            onOpenRecord={openRecordForPatient}
            onOpenRecordForAppointment={openRecordForAppointment}
            onScheduleAppointment={(patientId) => { setSelectedPatientId(patientId); setScheduleDraftDate(localDateKey(new Date())); navigate('schedule'); }}
          />
        )}
        {page === 'patient-chart' && !selectedPatient && (
          <div className="page"><div className="panel empty-state"><div className="empty-title">No patient selected</div><div className="empty-text">Go back to the patients list and choose a patient.</div><button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('patients')}>Go to patients</button></div></div>
        )}
        {page === 'notes' && <NotesPage notes={data.notes} patients={data.patients} />}
        {page === 'record' && (
          <RecordPage
            patients={data.patients}
            appointments={data.appointments}
            encounters={data.encounters}
            initialPatientId={recordContext.patientId || selectedPatientId}
            initialAppointmentId={recordContext.appointmentId}
            onCreateEncounter={handleCreateEncounter}
            onCompleteEncounter={handleCompleteEncounter}
            onOpenPatient={(id) => { setSelectedPatientId(id); navigate('patient-chart'); }}
            onCreatePatient={handleCreatePatient}
          />
        )}
      </main>

      <footer className="footer">
        <span>{account.practiceName}</span>
        <span className="footer-dot">•</span>
        <span>Searchbar Demo</span>
      </footer>

      {floatingSearchOpen && (
        <ModalFrame title="Search" subtitle="Find patients, actions, or ask Chatbot" onClose={() => setFloatingSearchOpen(false)} wide>
          <div className="floating-search-wrap">
            <SearchBox
              variant="floating"
              patients={data.patients}
              autoFocus
              page={page}
              contextPatient={page === 'patient-chart' ? selectedPatient : null}
              onSelect={handleSearchSelect}
              onClose={() => setFloatingSearchOpen(false)}
            />
            <p className="floating-hint">Tip: You can also press <kbd>Ctrl</kbd> + <kbd>K</kbd> to open search.</p>
          </div>
        </ModalFrame>
      )}

      {chatbotOpen && <ChatbotPanel query={chatbotQuery} onClose={() => setChatbotOpen(false)} />}
    </div>
  );
}
