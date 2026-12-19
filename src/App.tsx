/**
 * App composition root.
 * Owns app state/navigation, loads mock+persisted data via the backend service layer,
 * and wires pages/components together.
 */
import { useEffect, useRef, useState } from 'react';
import './App.css';
import { getAccount, getAppointments, getEncounters, getPatients, saveAppointments, saveEncounters, savePatients, updateAccount, resetDemoData } from './services/backend';
import type { Account, AppData, Appointment, Encounter, NewPatientInput, Page, Patient } from './types';
import { FALLBACK_DATA } from './data/fallback';
import { localDateKey, nowParts } from './lib/date';
import { makeId } from './lib/id';
import { AVATAR_COLORS, formatPatientId, nextPatientId } from './lib/patient';
import { normalizeData, seedAppointmentsFromToday } from './lib/data';
import { SearchBox } from './components/SearchBox';
import type { SearchBoxHandle, SearchSelection } from './components/SearchBox';
import { ChatbotPanel } from './components/ChatbotPanel';
import { AccountSettings } from './components/AccountSettings';
import { CreatePatientModal } from './components/CreatePatientModal';
import { ModalFrame } from './components/ModalFrame';
import { SearchHotkeys } from './components/SearchHotkeys';
import { HomePage } from './pages/HomePage';
import { SchedulePage } from './pages/SchedulePage';
import { PatientsPage } from './pages/PatientsPage';
import { PatientChartPage } from './pages/PatientChartPage';
import { NotesPage } from './pages/NotesPage';
import { RecordPage } from './pages/RecordPage';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [data, setData] = useState<AppData>(normalizeData(FALLBACK_DATA));
  const [account, setAccount] = useState<Account>({ displayName: 'Dr. Rivera', practiceName: 'Willow Grove Medical Practice' });
  const [accountOpen, setAccountOpen] = useState(false);
  const [docMenuOpen, setDocMenuOpen] = useState(false);
  const [floatingSearchOpen, setFloatingSearchOpen] = useState(false);
  const [createPatientModalOpen, setCreatePatientModalOpen] = useState(false);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [chatbotQuery, setChatbotQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [recordContext, setRecordContext] = useState<{ patientId: string | null; appointmentId: string | null }>({ patientId: null, appointmentId: null });
  const [scheduleDraftDate, setScheduleDraftDate] = useState<string | null>(null);
  const [pageKey, setPageKey] = useState(0);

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

      const mergedPatients = normalizeData({ ...base, patients: (storedPatients && Array.isArray(storedPatients) ? storedPatients : base.patients) }).patients;
      const merged: AppData = {
        ...base,
        patients: mergedPatients,
        appointments: seededAppointments,
        encounters: storedEncounters && Array.isArray(storedEncounters) ? storedEncounters : (base.encounters || []),
        notes: base.notes.filter((n) => mergedPatients.some((p) => p.id === n.patientId)),
      };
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
  });

  function navigate(next: Page) {
    setPage(next);
    setPageKey((k) => k + 1);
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

  async function handleCreatePatient(input: string | NewPatientInput, opts?: { navigateToChart?: boolean }) {
    const { date } = nowParts();
    const draft: NewPatientInput = typeof input === 'string'
      ? { firstName: input.trim(), lastName: '' }
      : input;
    const fullName = `${draft.firstName.trim()} ${draft.lastName.trim()}`.trim();
    if (!fullName) return;
    const patient: Patient = {
      id: makeId('p'),
      patientId: formatPatientId(draft.patientId || '') || nextPatientId(data.patients),
      name: fullName,
      coverage: draft.coverage || 'Needs review',
      preferredName: (draft.preferredName || '').trim(),
      dob: draft.dob || '1990-01-01',
      phone: draft.phone || '',
      email: draft.email || '',
      status: draft.status || 'Active',
      lastVisit: date,
      primaryProvider: 'Practice',
      avatarColor: draft.avatarColor || AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      medications: [],
      diagnoses: [],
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
    const nextAppointments = data.appointments.map((a) => (a.patientId === patient.id ? { ...a, patientName: patient.name } : a));
    const nextNotes = data.notes.map((n) => (n.patientId === patient.id ? { ...n, patientName: patient.name } : n));
    setData((d) => ({ ...d, patients: nextPatients, appointments: nextAppointments, notes: nextNotes }));
    await Promise.all([savePatients(nextPatients), saveAppointments(nextAppointments)]);
  }

  async function handleSetPatientStatus(patientId: string, status: Patient['status']) {
    const nextPatients = data.patients.map((p) => (p.id === patientId ? { ...p, status } : p));
    setData((d) => ({ ...d, patients: nextPatients }));
    await savePatients(nextPatients);
  }

  async function handleDeletePatient(patientId: string) {
    const nextPatients = data.patients.filter((p) => p.id !== patientId);
    const nextAppointments = data.appointments.filter((a) => a.patientId !== patientId);
    const nextEncounters = data.encounters.filter((e) => e.patientId !== patientId);
    const nextNotes = data.notes.filter((n) => n.patientId !== patientId);
    setData((d) => ({
      ...d,
      patients: nextPatients,
      appointments: nextAppointments,
      encounters: nextEncounters,
      notes: nextNotes,
    }));
    setSelectedPatientId(null);
    setRecordContext({ patientId: null, appointmentId: null });
    await Promise.all([
      savePatients(nextPatients),
      saveAppointments(nextAppointments),
      saveEncounters(nextEncounters),
    ]);
    navigate('patients');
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

    nextAppointments = nextAppointments.map((a) => (a.id === appointmentId ? { ...a, encounterId: encounter.id } : a));

    const nextEncounters = [encounter, ...data.encounters];
    setData((d) => ({ ...d, appointments: nextAppointments, encounters: nextEncounters }));
    await Promise.all([saveAppointments(nextAppointments), saveEncounters(nextEncounters)]);
    return encounter;
  }

  async function handleCompleteEncounter(encounterId: string, durationMin: number) {
    const nextEncounters = data.encounters.map((e) =>
      e.id === encounterId ? { ...e, status: 'Completed' as const, durationMin, summary: e.summary === 'Recording in progress (demo).' ? 'Visit recorded (demo).' : e.summary } : e
    );
    const enc = nextEncounters.find((e) => e.id === encounterId);
    const nextAppointments = data.appointments.map((a) =>
      enc?.appointmentId && a.id === enc.appointmentId ? { ...a, status: 'Completed' as const, encounterId } : a
    );
    setData((d) => ({ ...d, encounters: nextEncounters, appointments: nextAppointments }));
    await Promise.all([saveEncounters(nextEncounters), saveAppointments(nextAppointments)]);
  }

  function openRecordForPatient(patientId: string) {
    setRecordContext({ patientId, appointmentId: null });
    setSelectedPatientId(patientId);
    navigate('record');
  }

  function openRecordForAppointment(appointmentId: string) {
    const appt = data.appointments.find((a) => a.id === appointmentId);
    setRecordContext({ patientId: appt?.patientId || null, appointmentId });
    if (appt?.patientId) setSelectedPatientId(appt.patientId);
    navigate('record');
  }

  async function handleResetDemo() {
    await resetDemoData();
    window.location.reload();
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
              <span className="account-avatar">{account.displayName.split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0].toUpperCase()).join('')}</span>
              <span className="account-name">{account.displayName}</span>
              <svg className={`chevron ${accountOpen ? 'open' : ''}`} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            {accountOpen && (
              <div className="account-popover">
                <AccountSettings
                  account={account}
                  onSave={async (next) => { await handleSaveAccount(next); setAccountOpen(false); }}
                  onReset={handleResetDemo}
                  onClose={() => setAccountOpen(false)}
                />
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="main" key={pageKey}>
        {page === 'home' && (
          <HomePage
            accountName={account.displayName}
            practiceName={account.practiceName}
            patients={data.patients}
            appointments={data.appointments}
            searchRef={homeSearchRef}
            onSelect={handleSearchSelect}
            onOpenRecordForAppointment={openRecordForAppointment}
            onOpenPatient={(id: string) => { setSelectedPatientId(id); navigate('patient-chart'); }}
          />
        )}
        {page === 'schedule' && (
          <SchedulePage
            appointments={data.appointments}
            patients={data.patients}
            focusPatientId={selectedPatientId}
            initialDraftDate={scheduleDraftDate}
            onDraftDateConsumed={() => setScheduleDraftDate(null)}
            onOpenRecord={openRecordForAppointment}
            onCreateAppointment={handleCreateAppointment}
            onOpenPatient={(id: string) => { setSelectedPatientId(id); navigate('patient-chart'); }}
          />
        )}
        {page === 'patients' && (
          <PatientsPage
            patients={data.patients}
            appointments={data.appointments}
            onOpenPatient={(id: string) => { setSelectedPatientId(id); navigate('patient-chart'); }}
            onCreatePatient={() => setCreatePatientModalOpen(true)}
          />
        )}
        {page === 'patient-chart' && selectedPatient && (
          <PatientChartPage
            patient={selectedPatient}
            appointments={data.appointments}
            encounters={data.encounters}
            notes={data.notes}
            onBack={() => navigate('patients')}
            onSavePatient={handleSavePatient}
            onSetPatientStatus={handleSetPatientStatus}
            onDeletePatient={handleDeletePatient}
            onOpenRecord={openRecordForPatient}
            onOpenRecordForAppointment={openRecordForAppointment}
            onScheduleAppointment={(patientId: string) => { setSelectedPatientId(patientId); setScheduleDraftDate(localDateKey(new Date())); navigate('schedule'); }}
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
            onOpenPatient={(id: string) => { setSelectedPatientId(id); navigate('patient-chart'); }}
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
            <SearchHotkeys />
          </div>
        </ModalFrame>
      )}

      {chatbotOpen && <ChatbotPanel query={chatbotQuery} onClose={() => setChatbotOpen(false)} />}

      {createPatientModalOpen && (
        <CreatePatientModal
          onClose={() => setCreatePatientModalOpen(false)}
          onSubmit={async (input) => {
            await handleCreatePatient(input);
            setCreatePatientModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
