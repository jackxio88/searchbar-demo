export type Coverage = 'Insurance' | 'Needs review' | 'Self pay' | 'No coverage';

export type Patient = {
  id: string;
  patientId: string; // User-facing numeric identifier, e.g. 0001
  name: string;
  coverage: Coverage;
  preferredName?: string;
  dob: string;
  phone: string;
  email: string;
  status: 'Active' | 'New' | 'Inactive';
  lastVisit: string;
  primaryProvider: string;
  avatarColor?: string;
  medications?: string[];
  diagnoses?: string[];
};

export type NewPatientInput = {
  firstName: string;
  lastName: string;
  patientId?: string;
  preferredName?: string;
  coverage?: Coverage;
  dob?: string;
  phone?: string;
  email?: string;
  status?: Patient['status'];
  avatarColor?: string;
};

export type Appointment = {
  id: string;
  patientId: string;
  patientName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMin: number;
  type: string;
  provider: string;
  status: 'Scheduled' | 'Confirmed' | 'Pending' | 'Checked in' | 'Completed' | 'Cancelled';
  encounterId?: string;
};

export type Encounter = {
  id: string;
  patientId: string;
  appointmentId?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMin: number;
  type: string;
  provider: string;
  status: 'In progress' | 'Completed';
  summary: string;
};

export type Note = {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  title: string;
  summary: string;
  author: string;
};

export type AppData = {
  patients: Patient[];
  appointments: Appointment[];
  notes: Note[];
  encounters: Encounter[];
};

export type Page = 'home' | 'schedule' | 'patients' | 'patient-chart' | 'notes' | 'record';

export type Account = {
  displayName: string;
  practiceName: string;
};
