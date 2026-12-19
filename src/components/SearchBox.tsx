/** Global/patient-aware search box with keyboard navigation, shortcuts, and create-patient action. */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { Page, Patient } from '../types';
import { colorForPatient, displayPatientName, initials } from '../lib/patient';
import { formatDateShort } from '../lib/date';

const ACTIONS = [
  { id: 'record', label: 'Record a session', description: 'Start a visit recording', icon: '●', page: 'record' as Page, keywords: 'record session mic microphone visit encounter' },
  { id: 'schedule', label: 'Open the schedule', description: 'See appointments on the calendar', icon: '▦', page: 'schedule' as Page, keywords: 'schedule calendar appointments' },
  { id: 'patients', label: 'Go to patients', description: 'Browse and find patient records', icon: '☺', page: 'patients' as Page, keywords: 'patients people records list chart' },
  { id: 'notes', label: 'Go to notes', description: 'Review documentation and notes', icon: '✎', page: 'notes' as Page, keywords: 'notes documentation docs chart' },
];

export type SearchSelection =
  | { kind: 'action'; page: Page }
  | { kind: 'patient'; patientId: string }
  | { kind: 'chatbot'; query: string }
  | { kind: 'create-patient'; name: string }
  | { kind: 'schedule-appointment' }
  | { kind: 'record-visit' };

export type SearchBoxHandle = { focus: () => void };

export const SearchBox = forwardRef<SearchBoxHandle, {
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

