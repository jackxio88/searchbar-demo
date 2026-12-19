/** Modal form for creating a new patient from the Record page. */
import { useState } from 'react';
import type React from 'react';
import type { NewPatientInput, Patient } from '../types';
import { AVATAR_COLORS, COVERAGE_OPTIONS } from '../lib/patient';
import { ModalFrame } from './ModalFrame';

export function CreatePatientModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (input: NewPatientInput) => Promise<void>;
}) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [preferredName, setPreferredName] = useState('');
  const [dob, setDob] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Patient['status']>('New');
  const [coverage, setCoverage] = useState<Patient['coverage']>('Needs review');
  const [avatarColor, setAvatarColor] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;
    await onSubmit({
      firstName,
      lastName,
      preferredName,
      dob,
      phone,
      email,
      status,
      coverage,
      avatarColor: avatarColor || undefined,
    });
  }

  return (
    <ModalFrame title="Create new patient" subtitle="Add a patient and assign them to this encounter" onClose={onClose} wide>
      <form className="new-patient-form" onSubmit={submit}>
        <label className="field" htmlFor="new-patient-first-name">
          <span className="field-label">First name</span>
          <input
            id="new-patient-first-name"
            className="text-input"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="First name"
            autoFocus
            required
          />
        </label>
        <label className="field" htmlFor="new-patient-last-name">
          <span className="field-label">Last name</span>
          <input
            id="new-patient-last-name"
            className="text-input"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Last name"
            required
          />
        </label>

        <label className="field field-wide" htmlFor="new-patient-preferred-name">
          <span className="field-label">Preferred name (optional)</span>
          <input
            id="new-patient-preferred-name"
            className="text-input"
            value={preferredName}
            onChange={(e) => setPreferredName(e.target.value)}
            placeholder="e.g. Ben"
          />
        </label>

        <label className="field" htmlFor="new-patient-dob">
          <span className="field-label">Date of birth (optional)</span>
          <input
            id="new-patient-dob"
            className="text-input"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
          />
        </label>
        <label className="field" htmlFor="new-patient-phone">
          <span className="field-label">Phone (optional)</span>
          <input
            id="new-patient-phone"
            className="text-input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(555) 555-5555"
          />
        </label>
        <label className="field field-wide" htmlFor="new-patient-email">
          <span className="field-label">Email (optional)</span>
          <input
            id="new-patient-email"
            className="text-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </label>

        <label className="field" htmlFor="new-patient-status">
          <span className="field-label">Status (optional)</span>
          <select
            id="new-patient-status"
            className="select-input"
            value={status}
            onChange={(e) => setStatus(e.target.value as Patient['status'])}
          >
            <option value="New">New</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </label>
        <label className="field" htmlFor="new-patient-coverage">
          <span className="field-label">Coverage (optional)</span>
          <select
            id="new-patient-coverage"
            className="select-input"
            value={coverage}
            onChange={(e) => setCoverage(e.target.value as Patient['coverage'])}
          >
            {COVERAGE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label className="field" htmlFor="new-patient-avatar-color">
          <span className="field-label">Avatar color (optional)</span>
          <div className="color-picker-row">
            <input
              id="new-patient-avatar-color"
              className="color-input"
              type="color"
              value={avatarColor || AVATAR_COLORS[0]}
              onChange={(e) => setAvatarColor(e.target.value)}
            />
            <span className="color-picker-value">{avatarColor || 'Default'}</span>
          </div>
        </label>

        <div className="new-patient-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={!firstName.trim() || !lastName.trim()}>Create patient</button>
        </div>
      </form>
    </ModalFrame>
  );
}
