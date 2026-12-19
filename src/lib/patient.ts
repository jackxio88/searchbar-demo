/** Patient display and identity helpers. */
import type { Coverage, Patient } from '../types';

export const AVATAR_COLORS = ['#4f8f8b', '#6a8caf', '#8a7ab5', '#c97c7c', '#d2a05f', '#5f9a7a', '#7a8b6f', '#b07c9e'];
export const COVERAGE_OPTIONS: Coverage[] = ['Insurance', 'Needs review', 'Self pay', 'No coverage'];

export function formatPatientId(value: string) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return digits.padStart(4, '0');
}

export function patientIdentifier(p: Patient) {
  return p.patientId || formatPatientId(p.id) || '';
}

export function nextPatientId(patients: Patient[]) {
  const max = patients.reduce((highest, p) => {
    const value = Number(patientIdentifier(p));
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 0);
  return String(max + 1).padStart(4, '0');
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('');
}

export function displayPatientName(p: Patient) {
  return p.preferredName ? `${p.name} (${p.preferredName})` : p.name;
}

export function fullNameSort(a: Patient, b: Patient) {
  return a.name.localeCompare(b.name);
}

export function hashString(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function colorForPatient(p: Patient) {
  if (p.avatarColor) return p.avatarColor;
  return AVATAR_COLORS[hashString(p.id || p.name) % AVATAR_COLORS.length];
}

export function normalizePatient(p: Patient, index = 0): Patient {
  const fallbackId = formatPatientId(p.id) || String(index + 1).padStart(4, '0');
  return {
    ...p,
    patientId: formatPatientId(p.patientId || fallbackId) || fallbackId,
    coverage: p.coverage || 'Needs review',
    status: p.status === 'Inactive' ? 'Inactive' : 'Active',
    preferredName: p.preferredName || '',
    avatarColor: p.avatarColor || AVATAR_COLORS[hashString(p.id || p.name) % AVATAR_COLORS.length],
  };
}
