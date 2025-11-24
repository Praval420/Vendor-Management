// frontend/app/vendors/VendorForm.js
"use client";
import { useState, useEffect } from "react";

export default function VendorForm({ onCreated }) {
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [parents, setParents] = useState([]);
  const API = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API}/vendors`);
        if (!res.ok) return;
        const list = await res.json();
        setParents(list);
      } catch (e) { /* ignore */ }
    }
    load();
  }, [API]);

  async function submit(e) {
    e.preventDefault();
    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(`${API}/vendors`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({ name, parentVendorId: parentId || null })
      });
      if (!res.ok) throw new Error("create failed");
      const j = await res.json();
      setName("");
      setParentId("");
      if (onCreated) onCreated(j);
    } catch (err) {
      alert("Create failed: " + err.message);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <div>
        <label className="block text-sm">Name</label>
        <input value={name} onChange={e=>setName(e.target.value)} className="border p-2 rounded w-full" required />
      </div>

      <div>
        <label className="block text-sm">Parent Vendor (optional)</label>
        <select value={parentId} onChange={e=>setParentId(e.target.value)} className="border p-2 rounded w-full">
          <option value="">— none —</option>
          {parents.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </div>

      <div><button className="bg-blue-600 text-white px-4 py-2 rounded">Create vendor</button></div>
    </form>
  );
}
