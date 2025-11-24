// frontend/app/vendors/page.js
"use client";
import { useEffect, useState } from "react";
import { fetchVendors, createVendor } from "../../hooks/useVendorAPI";
import Link from "next/link";

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(()=> {
    fetchVendors().then(setVendors).catch(err=>console.error(err));
  }, []);

  async function onCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const newV = await createVendor({ name, level: "local" });
      setVendors(prev => [newV, ...prev]);
      setName("");
    } catch (err) {
      alert("Create vendor failed: " + (err.message || err));
    } finally { setCreating(false); }
  }

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Vendors</h2>
      <form onSubmit={onCreate} className="mb-6 flex gap-2">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Vendor name" className="p-2 rounded bg-slate-900 border border-slate-700 text-white" />
        <button disabled={!name || creating} className="px-3 py-2 rounded bg-sky-600 text-white">{creating ? "Creating..." : "Create vendor"}</button>
      </form>

      <div className="grid gap-3">
        {vendors.map(v => (
          <div key={v._id} className="p-3 border border-slate-700 rounded bg-slate-800/40 flex justify-between items-center">
            <div>
              <div className="text-white font-medium">{v.name}</div>
              <div className="text-slate-400 text-sm">{v.level} • {v._id}</div>
            </div>
            <div>
              <Link href={`/vendors/${v._id}`} className="text-sky-400">Open</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
