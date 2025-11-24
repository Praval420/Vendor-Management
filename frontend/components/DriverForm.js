// frontend/components/DriverForm.js
"use client";
import { useState } from "react";
import { createDriver } from "../hooks/useVendorAPI";
import { useRouter } from "next/navigation";

export default function DriverForm({ vendorId }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseExpiry, setLicenseExpiry] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = { name, phone, licenseNumber, licenseExpiry };
      await createDriver(vendorId, payload);
      alert("Driver created");
      router.push(`/vendors/${vendorId}`);
    } catch (err) {
      alert("Create driver failed: " + (err.message || err));
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={onSubmit} className="bg-slate-800/60 p-6 rounded-lg border border-slate-700">
      <div className="grid grid-cols-1 gap-3">
        <label className="text-sm text-slate-300">Full name</label>
        <input value={name} onChange={e=>setName(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white" required />

        <label className="text-sm text-slate-300">Phone</label>
        <input value={phone} onChange={e=>setPhone(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white" />

        <label className="text-sm text-slate-300">License number</label>
        <input value={licenseNumber} onChange={e=>setLicenseNumber(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white" />

        <label className="text-sm text-slate-300">License expiry</label>
        <input type="date" value={licenseExpiry} onChange={e=>setLicenseExpiry(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white" />

        <div className="pt-3">
          <button disabled={busy} className="bg-gradient-to-r from-emerald-500 to-sky-500 px-4 py-2 rounded text-white font-semibold">
            {busy ? "Creating..." : "Onboard Driver"}
          </button>
        </div>
      </div>
    </form>
  );
}
