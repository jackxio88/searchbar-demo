/** Account settings modal for display/practice name (persisted via backend service). */
import { useState } from 'react';
import type { Account } from '../types';

export function AccountSettings({ account, onSave, onReset, onClose }: { account: Account; onSave: (account: Account) => void | Promise<void>; onReset: () => void; onClose: () => void; }) {
  const [name, setName] = useState(account.displayName);
  const [practiceName, setPracticeName] = useState(account.practiceName);
  return (
    <div className="account-popover" role="dialog" aria-label="Account settings">
      <div className="account-popover-header">
        <div>
          <div className="account-popover-title">Account settings</div>
          <div className="account-popover-sub">Personalize your workspace</div>
        </div>
      </div>
      <label className="field-label" htmlFor="displayName">Display name</label>
      <input id="displayName" className="text-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <p className="field-hint">This name is shown on your home greeting.</p>

      <label className="field-label" htmlFor="practiceName" style={{ marginTop: 12, display: 'block' }}>Practice name</label>
      <input id="practiceName" className="text-input" value={practiceName} onChange={(e) => setPracticeName(e.target.value)} placeholder="Practice name" />
      <p className="field-hint">Shown on the home page and workspace.</p>

      <div className="account-actions">
        <button className="btn-primary" onClick={() => { onSave({ displayName: name, practiceName }); onClose(); }}>Save</button>
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
      </div>
      <div className="account-divider" />
      <button className="btn-danger-link" onClick={onReset}>Reset demo data</button>
      <p className="field-hint">Clears saved name, practice name, patients, appointments, and encounters from this browser.</p>
    </div>
  );
}

