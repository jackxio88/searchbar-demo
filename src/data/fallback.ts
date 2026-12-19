/** Bundled fallback mock data used when /api/data is unavailable. */
import type { AppData } from '../types';
import { AVATAR_COLORS } from '../lib/patient';

export const FALLBACK_DATA: AppData = {
  patients: [
    { id: 'p1', patientId: '0001', coverage: 'Insurance', name: 'Avery Johnson', preferredName: 'Avery', dob: '1984-03-12', phone: '(415) 555-0142', email: 'avery.johnson@example.com', status: 'Active', lastVisit: '2026-04-28', primaryProvider: 'Dr. Maya Patel', avatarColor: AVATAR_COLORS[0], medications: ['Lisinopril 10 mg daily', 'Atorvastatin 20 mg nightly'], diagnoses: ['Hypertension', 'Hyperlipidemia'] },
    { id: 'p2', patientId: '0002', coverage: 'Insurance', name: 'Benjamin Lee', preferredName: 'Ben', dob: '1991-07-25', phone: '(415) 555-0198', email: 'ben.lee@example.com', status: 'Active', lastVisit: '2026-05-02', primaryProvider: 'Dr. James Carter', avatarColor: AVATAR_COLORS[1], medications: ['Albuterol inhaler as needed'], diagnoses: ['Mild intermittent asthma'] },
    { id: 'p3', patientId: '0003', coverage: 'Needs review', name: 'Carla Mendes', dob: '1976-11-02', phone: '(415) 555-0117', email: 'carla.mendes@example.com', status: 'Active', lastVisit: '2026-05-10', primaryProvider: 'Dr. Maya Patel', avatarColor: AVATAR_COLORS[2], medications: [], diagnoses: ['No active diagnoses documented'] },
    { id: 'p4', patientId: '0004', coverage: 'Self pay', name: 'David Nguyen', dob: '2001-01-19', phone: '(415) 555-0163', email: 'david.nguyen@example.com', status: 'Active', lastVisit: '2026-04-15', primaryProvider: 'Dr. Sofia Ramirez', avatarColor: AVATAR_COLORS[3], medications: ['Sertraline 50 mg daily'], diagnoses: ['Anxiety disorder'] },
    { id: 'p5', patientId: '0005', coverage: 'Insurance', name: 'Elena Park', dob: '1989-09-08', phone: '(415) 555-0134', email: 'elena.park@example.com', status: 'Inactive', lastVisit: '2025-12-03', primaryProvider: 'Dr. James Carter', avatarColor: AVATAR_COLORS[4], medications: ['Levothyroxine 75 mcg daily'], diagnoses: ['Hypothyroidism'] },
    { id: 'p6', patientId: '0006', coverage: 'No coverage', name: 'Frank Osei', dob: '1968-05-30', phone: '(415) 555-0181', email: 'frank.osei@example.com', status: 'Active', lastVisit: '2026-05-06', primaryProvider: 'Dr. Sofia Ramirez', avatarColor: AVATAR_COLORS[5], medications: ['Metformin 500 mg twice daily'], diagnoses: ['Type 2 diabetes', 'Hyperlipidemia'] },
    { id: 'p7', patientId: '0007', coverage: 'Self pay', name: 'Grace Kim', dob: '1995-02-14', phone: '(415) 555-0129', email: 'grace.kim@example.com', status: 'Active', lastVisit: '2026-05-12', primaryProvider: 'Dr. Maya Patel', avatarColor: AVATAR_COLORS[6], medications: [], diagnoses: ['Seasonal allergies'] },
    { id: 'p8', patientId: '0008', coverage: 'Insurance', name: 'Henry Walsh', dob: '1959-12-21', phone: '(415) 555-0175', email: 'henry.walsh@example.com', status: 'Active', lastVisit: '2026-04-30', primaryProvider: 'Dr. James Carter', avatarColor: AVATAR_COLORS[7], medications: ['Amlodipine 5 mg daily', 'Aspirin 81 mg daily'], diagnoses: ['Hypertension', 'Coronary artery disease'] },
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
