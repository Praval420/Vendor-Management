// frontend/components/PermissionEditor.js
"use client";
import { useState } from "react";

export default function PermissionEditor({ vendor, onSaved }) {
  const [perms, setPerms] = useState(() => {
    const p = {};
    (vendor?.permissions || []).forEach(k => p[k] = true);
    // offer known perms by default
    const known = ['vehicles:create','drivers:create','documents:upload','documents:verify','vendors:create'];
    known.forEach(k => { if (!(k in p)) p[k] = false; });
    return p;
  });
  const [busy, setBusy] = useState(false);

  function toggle(k) { setPerms(prev => ({ ...prev, [k]: !prev[k] })); }
  async function save() {
    setBusy(true);
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vendors/${vendor._id}/permissions`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' },
        body: JSON.stringify({ permissions: Object.keys(perms).filter(k => perms[k]) })
      });
      if (!res.ok) throw new Error(await res.text().catch(()=>res.statusText));
      const updated = await res.json();
      alert('Saved');
      onSaved && onSaved(updated);
    } catch (err) {
      alert('Save failed: ' + (err.message || err));
    } finally { setBusy(false); }
  }

  return (
    <div className="bg-slate-800 p-3 rounded border border-slate-700">
      <div className="text-sm text-slate-300 mb-2">Edit permissions</div>
      {Object.keys(perms).map(k => (
        <label key={k} className="block text-sm mb-1">
          <input type="checkbox" checked={perms[k]} onChange={()=>toggle(k)} /> <span className="ml-2 text-slate-300">{k}</span>
        </label>
      ))}
      <div className="mt-3 flex justify-end">
        <button disabled={busy} onClick={save} className="px-3 py-1 bg-sky-600 rounded text-white">{busy ? 'Saving...' : 'Save'}</button>
      </div>
    </div>
  );
}
