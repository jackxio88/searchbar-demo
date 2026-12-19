/** Data normalization and demo seeding helpers. */
import type { AppData, Appointment } from '../types';
import { addDays } from './date';
import { normalizePatient } from './patient';

export function normalizeData(data: AppData): AppData {
  return {
    ...data,
    patients: (data.patients || []).map((p, i) => normalizePatient(p, i)),
    appointments: data.appointments || [],
    notes: data.notes || [],
    encounters: data.encounters || [],
  };
}

// When the app opens for the first time (no stored appointments), shift the sample
// appointments so they start on the current local day while preserving spacing/times.
export function seedAppointmentsFromToday(appts: Appointment[], todayKey: string) {
  if (!appts.length) return appts;
  const minDate = appts.reduce((min, a) => (a.date < min ? a.date : min), appts[0].date);
  return appts.map((a) => {
    const offset = Math.round((new Date(a.date + 'T00:00:00').getTime() - new Date(minDate + 'T00:00:00').getTime()) / 86400000);
    return { ...a, date: addDays(todayKey, offset) };
  });
}
