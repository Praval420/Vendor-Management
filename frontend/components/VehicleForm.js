// frontend/components/VehicleForm.js
"use client";
import { useState } from "react";
import { createVehicle } from "../hooks/useVendorAPI";
import { useRouter } from "next/navigation";

export default function VehicleForm({ vendorId }) {
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [model, setModel] = useState("");
  const [capacity, setCapacity] = useState("");
  const [fuelType, setFuelType] = useState("petrol");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        registrationNumber, model, seatingCapacity: Number(capacity), fuelType, status: "active"
      };
      await createVehicle(vendorId, payload);
      alert("Vehicle created");
      router.push(`/vendors/${vendorId}`);
    } catch (err) {
      alert("Create vehicle failed: " + (err.message || err));
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={onSubmit} className="bg-slate-800/60 p-6 rounded-lg border border-slate-700">
      <div className="grid grid-cols-1 gap-3">
        <label className="text-sm text-slate-300">Registration Number</label>
        <input value={registrationNumber} onChange={e=>setRegistrationNumber(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white" required />

        <label className="text-sm text-slate-300">Model</label>
        <input value={model} onChange={e=>setModel(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white" />

        <label className="text-sm text-slate-300">Seating capacity</label>
        <input value={capacity} onChange={e=>setCapacity(e.target.value)} type="number" className="p-2 rounded bg-slate-900 border border-slate-700 text-white" />

        <label className="text-sm text-slate-300">Fuel type</label>
        <select value={fuelType} onChange={e=>setFuelType(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white">
          <option value="petrol">Petrol</option>
          <option value="diesel">Diesel</option>
          <option value="cng">CNG</option>
          <option value="electric">Electric</option>
        </select>

        <div className="pt-3">
          <button disabled={busy} className="bg-gradient-to-r from-emerald-500 to-sky-500 px-4 py-2 rounded text-white font-semibold">
            {busy ? "Creating..." : "Onboard Vehicle"}
          </button>
        </div>
      </div>
    </form>
  );
}
