/** Global/patient-aware search box with keyboard navigation, shortcuts, and create-patient action. */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { Page, Patient } from '../types';
import { displayPatientName, initials, colorForPatient } from '../lib/patient';
import { formatDateShort } from '../lib/date';

export type SearchSelection =
  | { kind: 'action'; page: Page }
  | { kind: 'patient'; patientId: string }
  | { kind: 'chatbot'; query: string }
  | { kind: 'create-patient'; name: string }
  | { kind: 'schedule-appointment' }
  | { kind: 'record-visit' };

export type SearchBoxHandle = { focus: () => void };

const ACTIONS = [
  { key: 'action-record', label: 'Record a session', description: 'Start a visit recording', icon: '●', kind: 'action', payload: { kind: 'action', page: 'record' as Page } },
  { key: 'action-schedule', label: 'Open the schedule', description: 'See appointments and availability', icon: '▦', kind: 'action', payload: { kind: 'action', page: 'schedule' as Page } },
  { key: 'action-patients', label: 'Go to patients', description: 'Browse patient charts', icon: '☺', kind: 'action', payload: { kind: 'action', page: 'patients' as Page } },
  { key: 'action-notes', label: 'Go to notes', description: 'Review documentation', icon: '✎', kind: 'action', payload: { kind: 'action', page: 'notes' as Page } },
] as const;

type Row = {
  key: string;
  label: string;
  description: string;
  icon: string;
  kind: 'action' | 'patient' | 'chatbot' | 'create-patient';
  payload: SearchSelection;
  section: 'actions' | 'patients' | 'chatbot';
};

export const SearchBox = forwardRef<SearchBoxHandle, {
  autoFocus?: boolean;
  variant: 'hero' | 'floating';
  patients: Patient[];
  page: Page;
  onSelect: (sel: SearchSelection) => void;
}>(function SearchBox({ autoFocus, variant, patients, onSelect, page }, ref) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(variant === 'floating');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useImperativeHandle(ref, () => ({ focus: () => { inputRef.current?.focus(); setOpen(true); } }), []);

  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);

  useEffect(() => {
    function onDocDown(e: MouseEvent) {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, []);

  const rows = useMemo<Row[]>(() => {
    const q = query.trim().toLowerCase();
    const items: Row[] = [];

    const contextual: Row[] = [];
    if (page === 'patient-chart') {
      contextual.push(
        { key: 'ctx-schedule-appt', label: 'Schedule appointment', description: 'Create an appointment for this patient', icon: '▦', kind: 'action', payload: { kind: 'schedule-appointment' }, section: 'actions' },
        { key: 'ctx-record-visit', label: 'Record visit', description: 'Start a visit recording for this patient', icon: '●', kind: 'action', payload: { kind: 'record-visit' }, section: 'actions' },
      );
    }

    const globalActions = ACTIONS.filter((a) => {
      if (!q) return true;
      return a.label.toLowerCase().includes(q) || a.description.toLowerCase().includes(q);
    }).map<Row>((a) => ({
      key: a.key,
      label: a.label,
      description: a.description,
      icon: a.icon,
      kind: 'action',
      payload: a.payload,
      section: 'actions',
    }));

    const actionRows = [...contextual.filter((a) => !q || a.label.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)), ...globalActions];
    items.push(...actionRows);

    if (q) {
      const patientMatches = patients
        .filter((p) => `${p.name} ${p.preferredName || ''}`.toLowerCase().includes(q) || p.dob.includes(q) || p.phone.includes(query.trim()))
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name))
        .slice(0, 6);
      patientMatches.forEach((p) => items.push({
        key: `p-${p.id}`,
        label: displayPatientName(p),
        description: `${p.status} patient • DOB ${formatDateShort(p.dob)}`,
        icon: initials(p.name),
        kind: 'patient',
        payload: { kind: 'patient', patientId: p.id },
        section: 'patients',
      }));
    }

    items.push({
      key: 'chatbot',
      label: query.trim() ? `Ask Chatbot: "${query.trim()}"` : 'Ask Chatbot anything',
      description: 'Get help, summaries, or answers (demo)',
      icon: '✦',
      kind: 'chatbot',
      payload: { kind: 'chatbot', query: query.trim() },
      section: 'chatbot',
    });

    const trimmed = query.trim();
    const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
    const startsWithQuestionWord = /^(who|what|where|when|why|how)\b/i.test(trimmed);
    const isQuestion = startsWithQuestionWord || trimmed.includes('?');
    const canCreatePatient = !!trimmed && wordCount <= 3 && !isQuestion;
    if (canCreatePatient) {
      items.push({
        key: `create-patient-${trimmed.toLowerCase()}`,
        label: `Create new patient "${trimmed}"`,
        description: 'Add a new patient record',
        icon: '+',
        kind: 'create-patient',
        payload: { kind: 'create-patient', name: trimmed },
        section: 'patients',
      });
    }

    return items;
  }, [query, patients, page]);

  useEffect(() => { setActiveIndex(0); }, [query, open]);

  const actionRows = rows.filter((r) => r.section === 'actions');
  const patientRows = rows.filter((r) => r.section === 'patients');
  const chatbotRows = rows.filter((r) => r.section === 'chatbot');
  const flat = [...actionRows, ...patientRows, ...chatbotRows];
  const shortcutLabel = (n: number) => `Ctrl+${n}`;
  const rightHint = variant === 'hero' ? 'Ctrl+K' : 'Esc';

  function choose(sel: SearchSelection) {
    onSelect(sel);
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, flat.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const row = flat[activeIndex];
      if (row) choose(row.payload);
    } else if (e.key === 'Escape') {
      setOpen(false);
      (e.target as HTMLInputElement).blur();
    } else if (e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && /^[1-9]$/.test(e.key)) {
      if (!open || query.trim()) return;
      const idx = Number(e.key) - 1;
      const row = flat[idx];
      if (!row) return;
      e.preventDefault();
      choose(row.payload);
    }
  }

  function renderSection(title: string, sectionRows: Row[], offset: number) {
    if (sectionRows.length === 0) return null;
    return (
      <div className="search-section">
        <div className="search-section-title">{title}</div>
        {sectionRows.map((row, i) => {
          const index = offset + i;
          const active = index === activeIndex;
          const shortcut = index < 9 ? shortcutLabel(index + 1) : null;
          return (
            <button
              key={row.key}
              type="button"
              className={`search-row ${active ? 'active' : ''}`}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseDown={(e) => { e.preventDefault(); choose(row.payload); }}
            >
              <span className={`search-row-icon ${row.kind === 'patient' ? 'avatar' : ''} ${row.kind === 'chatbot' ? 'chatbot' : ''} ${row.kind === 'create-patient' ? 'create' : ''}`} style={row.kind === 'patient' ? { backgroundColor: colorForPatient(patients.find((p)=>p.id === (row.payload as any).patientId) || {id: row.key, name: row.label} as Patient) } : undefined} aria-hidden="true">
                {row.icon}
              </span>
              <span className="search-row-text">
                <span className="search-row-label">{row.label}</span>
                <span className="search-row-desc">{row.description}</span>
              </span>
              <span className="search-row-right">
                {active && <span className="search-row-enter">Enter</span>}
                {shortcut && <span className="search-row-shortcut">{shortcut}</span>}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`search-wrap ${variant}`} ref={rootRef}>
      <div className={`search-bar ${open ? 'open' : ''}`}>
        <span className="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
          </svg>
        </span>
        <input
          ref={inputRef}
          className="search-input"
          placeholder="Search patients and actions, or ask Chatbot anything"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          aria-label="Search"
          aria-expanded={open}
          aria-haspopup="listbox"
        />
        {query ? (
          <button className="search-clear" aria-label="Clear search" onMouseDown={(e) => { e.preventDefault(); setQuery(''); inputRef.current?.focus(); }}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        ) : (
          <span className="search-kbd">{rightHint}</span>
        )}
      </div>

      {open && (
        <div className="search-dropdown" role="listbox">
          {renderSection(page === 'patient-chart' ? 'Patient Actions' : 'Actions', actionRows, 0)}
          {renderSection('Patients', patientRows, actionRows.length)}
          {renderSection('Chatbot', chatbotRows, actionRows.length + patientRows.length)}
          {flat.length === 0 && <div className="search-empty">No matches. Try a patient name or ask Chatbot.</div>}
          <div className="search-footer">
            <span><kbd>↑</kbd><kbd>↓</kbd> to move</span>
            <span><kbd>Enter</kbd> to open</span>
            <span><kbd>Ctrl</kbd>+<kbd>1</kbd>-<kbd>9</kbd> to pick</span>
            <span><kbd>Esc</kbd> to close</span>
          </div>
        </div>
      )}
    </div>
  );
});
