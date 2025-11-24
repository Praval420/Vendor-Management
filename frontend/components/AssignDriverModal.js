// frontend/components/AssignDriverModal.js
"use client";
import { useEffect, useState } from "react";
import { fetchDriversByVendor } from "../hooks/useVendorAPI";

export default function AssignDriverModal({ vendorId, vehicleId, onClose }) {
  const [drivers, setDrivers] = useState([]);
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(()=> {
    fetchDriversByVendor(vendorId).then(setDrivers).catch(err=>alert("Load drivers failed: " + err.message));
  }, [vendorId]);

  async function assign() {
    setBusy(true);
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/vehicles/${vehicleId}/assign-driver`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' },
        body: JSON.stringify({ driverId: selected })
      });
      if (!res.ok) throw new Error(await res.text());
      alert('Assigned');
      onClose();
    } catch (err) { alert('Assign failed: ' + (err.message||err)); } finally { setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-slate-800 p-6 rounded shadow w-full max-w-md">
        <h4 className="text-lg font-semibold mb-3">Assign driver</h4>
        <select value={selected} onChange={e=>setSelected(e.target.value)} className="w-full p-2 rounded bg-slate-900 border border-slate-700 text-white">
          <option value="">Select driver</option>
          {drivers.map(d => <option key={d._id} value={d._id}>{d.name} — {d.phone || 'no phone'}</option>)}
        </select>

        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-3 py-1 rounded bg-slate-600 text-white">Cancel</button>
          <button onClick={assign} disabled={!selected || busy} className="px-3 py-1 rounded bg-emerald-600 text-white">{busy ? 'Saving...' : 'Assign'}</button>
        </div>
      </div>
    </div>
  );
}
