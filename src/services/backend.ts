import type { Account, Appointment, Encounter, Patient } from '../types';

/**
 * Demo "backend" service.
 *
 * The app is intentionally client-only, but these functions are shaped like
 * async backend calls so the UI can be swapped to real APIs later.
 * Persistence is implemented with localStorage under the hood.
 */

const ACCOUNT_KEY = 'searchbar-demo.account';
const PATIENTS_KEY = 'searchbar-demo.patients';
const APPOINTMENTS_KEY = 'searchbar-demo.appointments';
const ENCOUNTERS_KEY = 'searchbar-demo.encounters';

const DEFAULT_ACCOUNT: Account = { displayName: 'Dr. Rivera', practiceName: 'Willow Grove Medical Practice' };

function delay<T>(value: T, ms = 120): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function readJson<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export async function getAccount(): Promise<Account> {
  const stored = readJson<Partial<Account>>(ACCOUNT_KEY);
  if (stored && typeof stored.displayName === 'string' && stored.displayName.trim()) {
    return delay({
      displayName: stored.displayName,
      practiceName:
        typeof stored.practiceName === 'string' && stored.practiceName.trim()
          ? stored.practiceName
          : DEFAULT_ACCOUNT.practiceName,
    });
  }
  return delay({ ...DEFAULT_ACCOUNT });
}

export async function updateAccount(account: Account): Promise<Account> {
  const next: Account = {
    displayName: account.displayName.trim() || DEFAULT_ACCOUNT.displayName,
    practiceName: account.practiceName.trim() || DEFAULT_ACCOUNT.practiceName,
  };
  writeJson(ACCOUNT_KEY, next);
  return delay(next);
}

export async function getPatients(): Promise<Patient[] | null> {
  const stored = readJson<Patient[]>(PATIENTS_KEY);
  if (Array.isArray(stored)) return delay(stored);
  return delay(null);
}

export async function savePatients(patients: Patient[]): Promise<Patient[]> {
  writeJson(PATIENTS_KEY, patients);
  return delay(patients);
}

export async function getAppointments(): Promise<Appointment[] | null> {
  const stored = readJson<Appointment[]>(APPOINTMENTS_KEY);
  if (Array.isArray(stored)) return delay(stored);
  return delay(null);
}

export async function saveAppointments(appointments: Appointment[]): Promise<Appointment[]> {
  writeJson(APPOINTMENTS_KEY, appointments);
  return delay(appointments);
}

export async function getEncounters(): Promise<Encounter[] | null> {
  const stored = readJson<Encounter[]>(ENCOUNTERS_KEY);
  if (Array.isArray(stored)) return delay(stored);
  return delay(null);
}

export async function saveEncounters(encounters: Encounter[]): Promise<Encounter[]> {
  writeJson(ENCOUNTERS_KEY, encounters);
  return delay(encounters);
}

export async function resetDemoData(): Promise<void> {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(ACCOUNT_KEY);
  window.localStorage.removeItem(PATIENTS_KEY);
  window.localStorage.removeItem(APPOINTMENTS_KEY);
  window.localStorage.removeItem(ENCOUNTERS_KEY);
  return delay(undefined);
}
