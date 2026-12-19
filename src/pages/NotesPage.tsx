/** Notes page: searchable list of visit notes. */
import { useEffect, useMemo, useState } from 'react';
import type { Note, Patient } from '../types';
import { formatDateLong, formatDateShort } from '../lib/date';
import { fullNameSort } from '../lib/patient';

export function NotesPage({ notes, patients }: { notes: Note[]; patients: Patient[] }) {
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

