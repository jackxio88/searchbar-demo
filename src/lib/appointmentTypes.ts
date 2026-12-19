/** Shared visit-type options for appointment creation and the Record page. */
import type { Appointment } from '../types';

const BASE_APPOINTMENT_TYPES = [
  'New patient intake',
  'Follow-up',
  'Annual physical',
  'Telehealth consult',
  'Medication review',
  'Lab review',
  'Care plan check-in',
  'Urgent visit',
  'Procedure',
];

export function getAppointmentTypeOptions(appointments: Appointment[]) {
  const fromData = appointments.map((a) => a.type).filter(Boolean);
  return Array.from(new Set([...BASE_APPOINTMENT_TYPES, ...fromData]));
}
