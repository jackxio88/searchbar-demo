/** Record page: patient/appointment selection, recording controls, patient context tabs, and notepad. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Appointment, Encounter, Patient } from '../types';
import { StatusPill } from '../components/StatusPill';
import { formatDateLong, formatDateShort, formatTime } from '../lib/date';
import { colorForPatient, displayPatientName, fullNameSort, initials } from '../lib/patient';

export function RecordPage({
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
  const [appointmentType, setAppointmentType] = useState('');
  const [patientPickerOpen, setPatientPickerOpen] = useState(false);
  const [patientQuery, setPatientQuery] = useState('');
  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [typePickerOpen, setTypePickerOpen] = useState(false);
  const [typeQuery, setTypeQuery] = useState('');
  const patientPickerRef = useRef<HTMLDivElement | null>(null);
  const typePickerRef = useRef<HTMLDivElement | null>(null);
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
      const t = e.target as Node;
      if (patientPickerRef.current && !patientPickerRef.current.contains(t)) {
        setPatientPickerOpen(false);
        setCreateFormOpen(false);
      }
      if (typePickerRef.current && !typePickerRef.current.contains(t)) setTypePickerOpen(false);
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

  const filteredTypes = useMemo(() => {
    const q = typeQuery.trim().toLowerCase();
    if (!q) return appointmentTypeOptions;
    return appointmentTypeOptions.filter((t) => t.toLowerCase().includes(q));
  }, [appointmentTypeOptions, typeQuery]);

  async function createPatientFromPicker(e: React.FormEvent) {
    e.preventDefault();
    const name = newPatientName.trim();
    if (!name) return;
    setCreateFormOpen(false);
    setNewPatientName('');
    setPatientPickerOpen(false);
    setPatientQuery('');
    const id = await onCreatePatient(name, { navigateToChart: false });
    if (id) {
      setPatientId(id);
      setAppointmentId('');
    }
  }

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
                      <div className="combo-create-action">
                        <button
                          type="button"
                          className="combo-item combo-item-create"
                          onClick={() => setCreateFormOpen((v) => !v)}
                        >
                          <span className="combo-item-icon">+</span>
                          <span>
                            <span className="combo-item-label">Create new patient</span>
                            <span className="combo-item-desc">Add a new patient record</span>
                          </span>
                        </button>
                        {createFormOpen && (
                          <form className="combo-create-form" onSubmit={createPatientFromPicker}>
                            <input
                              className="text-input"
                              placeholder="Patient name"
                              value={newPatientName}
                              onChange={(e) => setNewPatientName(e.target.value)}
                              autoFocus
                            />
                            <button type="submit" className="btn-primary btn-small" disabled={!newPatientName.trim()}>Create</button>
                            <button type="button" className="btn-ghost btn-small" onClick={() => { setCreateFormOpen(false); setNewPatientName(''); }}>Cancel</button>
                          </form>
                        )}
                      </div>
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
                        {filteredPatients.length === 0 ? (
                          <div className="combo-empty">No patients found.</div>
                        ) : filteredPatients.map((p) => (
                          <button
                            type="button"
                            key={p.id}
                            className="combo-item"
                            onClick={() => { setPatientId(p.id); setAppointmentId(''); setPatientPickerOpen(false); setPatientQuery(''); setCreateFormOpen(false); }}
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

            <div className="field" ref={typePickerRef}>
              <span className="field-label">Appointment type</span>
              {appointmentType ? (
                <div className="combo-selected patient-picker-selected">
                  <span className="combo-selected-text">
                    <span className="combo-item-label">{appointmentType}</span>
                    <span className="combo-item-desc">Visit type for this encounter</span>
                  </span>
                  <button
                    type="button"
                    className="patient-picker-clear"
                    aria-label="Clear appointment type"
                    onClick={() => { setAppointmentType(''); setTypeQuery(''); setTypePickerOpen(false); }}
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
                    aria-expanded={typePickerOpen}
                    onClick={() => { setTypePickerOpen((o) => !o); }}
                  >
                    <span className="combo-placeholder">Select appointment type...</span>
                    <svg className={`chevron ${typePickerOpen ? 'open' : ''}`} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  {typePickerOpen && (
                    <div className="combo-popover" role="listbox">
                      <div className="combo-search-wrap">
                        <input
                          className="text-input combo-search"
                          placeholder="Search visit types..."
                          value={typeQuery}
                          onChange={(e) => setTypeQuery(e.target.value)}
                          autoFocus
                        />
                      </div>
                      <div className="combo-list">
                        {filteredTypes.length === 0 ? (
                          <div className="combo-empty">No matching types.</div>
                        ) : filteredTypes.map((t) => (
                          <button
                            type="button"
                            key={t}
                            className="combo-item"
                            onClick={() => { setAppointmentType(t); setTypePickerOpen(false); setTypeQuery(''); }}
                          >
                            <span className="combo-item-icon">▦</span>
                            <span>
                              <span className="combo-item-label">{t}</span>
                              <span className="combo-item-desc">Visit type</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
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

