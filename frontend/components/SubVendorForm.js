// frontend/components/SubVendorForm.js
"use client";
import { useState } from "react";

export default function SubVendorForm({ parentVendorId, onCreated }) {
  const [name, setName] = useState("");
  const [level, setLevel] = useState("sub");
  const [busy, setBusy] = useState(false);
  const [perms, setPerms] = useState({
    "vehicles:create": true,
    "drivers:create": true,
    "documents:upload": true,
    "documents:verify": false
  });

  function toggle(k) {
    setPerms(prev => ({ ...prev, [k]: !prev[k] }));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vendors`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
        body: JSON.stringify({ name, parentVendorId, level, permissions: Object.keys(perms).filter(k => perms[k]) })
      });
      if (!res.ok) throw new Error(await res.text().catch(()=>res.statusText));
      const json = await res.json();
      alert("Sub-vendor created");
      onCreated && onCreated(json);
    } catch (err) {
      alert("Create failed: " + (err.message || err));
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="bg-slate-800 p-4 rounded border border-slate-700">
      <div className="mb-2">
        <label className="text-sm text-slate-300">Name</label>
        <input value={name} onChange={e=>setName(e.target.value)} className="w-full p-2 rounded bg-slate-900 border text-white mt-1" required />
      </div>

      <div className="mb-2">
        <div className="text-sm text-slate-300 mb-1">Permissions</div>
        {Object.keys(perms).map(k => (
          <label key={k} className="flex items-center gap-2 text-sm mb-1">
            <input type="checkbox" checked={perms[k]} onChange={()=>toggle(k)} />
            <span className="text-slate-300">{k}</span>
          </label>
        ))}
      </div>

      <div className="flex justify-end">
        <button disabled={busy} className="px-3 py-2 bg-emerald-600 rounded text-white">{busy ? "Creating..." : "Create sub-vendor"}</button>
      </div>
    </form>
  );
}
