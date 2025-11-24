// frontend/components/DocumentUpload.js
"use client";
import { useState } from "react";
import { uploadDocumentForVehicle, uploadDocumentForDriver } from "../hooks/useVendorAPI";

export default function DocumentUpload({ ownerType, ownerId }) {
  // ownerType: 'vehicle' | 'driver'
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState("");
  const [validFrom, setValidFrom] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (!file) return alert("Select a file");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("docType", docType || "document");
      if (validFrom) form.append("validFrom", validFrom);
      if (validUntil) form.append("validUntil", validUntil);

      const res = ownerType === "vehicle"
        ? await uploadDocumentForVehicle(ownerId, form)
        : await uploadDocumentForDriver(ownerId, form);

      alert("Uploaded: " + (res._id || "ok"));
    } catch (err) {
      alert("Upload failed: " + (err.message || err));
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={onSubmit} className="bg-slate-800/60 p-4 rounded border border-slate-700">
      <div className="grid gap-3">
        <label className="text-sm text-slate-300">Document type</label>
        <select value={docType} onChange={e=>setDocType(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white">
          <option value="">Select type</option>
          <option value="RC">Registration Certificate (RC)</option>
          <option value="DL">Driving License (DL)</option>
          <option value="permit">Permit</option>
          <option value="pollution">Pollution Certificate</option>
          <option value="insurance">Insurance</option>
        </select>

        <label className="text-sm text-slate-300">File</label>
        <input type="file" onChange={e=>setFile(e.target.files[0])} className="text-slate-200" />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-sm text-slate-300">Valid from</label>
            <input type="date" value={validFrom} onChange={e=>setValidFrom(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="text-sm text-slate-300">Valid until</label>
            <input type="date" value={validUntil} onChange={e=>setValidUntil(e.target.value)} className="p-2 rounded bg-slate-900 border border-slate-700 text-white" />
          </div>
        </div>

        <div className="pt-2">
          <button disabled={busy} className="bg-gradient-to-r from-sky-500 to-indigo-600 px-3 py-2 rounded text-white">
            {busy ? "Uploading..." : "Upload document"}
          </button>
        </div>
      </div>
    </form>
  );
}
