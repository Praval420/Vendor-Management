// frontend/app/vendors/[vendorId]/page.js
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import SubVendorForm from "../../../components/SubVendorForm";
import ActAsVendorButton from "../../../components/ActAsVendorButton";
import PermissionEditor from "../../../components/PermissionEditor";
import AuditLogList from "../../../components/AuditLogList";
import apiClient from "../../../lib/apiClient";

export default function VendorPage() {
  const params = useParams();              // <- use the hook
  const vendorId = params?.vendorId ?? ""; // safe access
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadVendor() {
    setLoading(true);
    setError("");
    try {
      const v = await apiClient(`/vendors/${vendorId}`, { method: "GET" });
      setVendor(v);
    } catch (err) {
      console.error("Vendor load failed", err);
      setError(err?.message || "Failed to load vendor");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!vendorId) {
      setError("Vendor id missing in URL");
      setLoading(false);
      return;
    }
    loadVendor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vendorId]);

  if (loading) return <div className="p-6 text-white">Loading vendor...</div>;
  if (error) return (
    <div className="container mx-auto p-6">
      <div className="text-rose-400 mb-4">Error: {error}</div>
      <div className="mt-4">
        <Link href="/vendors" className="text-sky-400">← Back to vendors</Link>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl text-white font-bold">{vendor?.name}</h1>
          <div className="text-sm text-slate-400 mt-1">
            Vendor id: <code className="bg-slate-900 px-2 py-1 rounded text-sky-300">{vendorId}</code>
          </div>
          <div className="text-sm text-slate-400 mt-1">
            Level: <span className="text-white font-medium">{vendor?.level}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ActAsVendorButton vendorId={vendorId} onActivated={() => { /* optional reload to reflect impersonation */ alert("Now acting as vendor"); }} />
          <button onClick={loadVendor} className="px-3 py-1 rounded bg-slate-700 text-white">Refresh</button>
          <Link href="/vendors" className="text-slate-300 hover:text-white text-sm">Back</Link>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg text-white font-semibold mb-2">Permissions</h3>
            <PermissionEditor vendor={vendor} onSaved={(updated) => setVendor(updated)} />
          </div>

          <div>
            <h3 className="text-lg text-white font-semibold mb-2">Create Sub-Vendor</h3>
            <SubVendorForm parentVendorId={vendorId} onCreated={() => loadVendor()} />
          </div>

          <div className="p-3 border border-slate-700 rounded bg-slate-800/40">
            <div className="text-sm text-slate-300">Design spec</div>
            <a href="/mnt/data/movinSync.pdf" target="_blank" rel="noreferrer" className="text-sky-400 text-sm">Open MoveInSync spec</a>
          </div>
        </div>

        {/* MIDDLE + RIGHT */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-4 border border-slate-700 rounded bg-slate-800/40">
            <h3 className="text-lg text-white font-semibold mb-2">Quick actions</h3>
            <div className="flex flex-wrap gap-3">
              <Link href={`/vendors/${vendorId}/vehicles`} className="px-3 py-2 rounded bg-sky-600 text-white">Vehicles</Link>
              <Link href={`/vendors/${vendorId}/drivers`} className="px-3 py-2 rounded bg-emerald-600 text-white">Drivers</Link>
              <Link href={`/vendors/${vendorId}/subvendors/new`} className="px-3 py-2 rounded bg-indigo-600 text-white">Create Sub-vendor</Link>
              <Link href={`/dashboard`} className="px-3 py-2 rounded bg-slate-600 text-white">Dashboard</Link>
            </div>
          </div>

          <div className="p-4 border border-slate-700 rounded bg-slate-800/30">
            <h3 className="text-lg text-white font-semibold mb-2">Details</h3>
            <div className="text-slate-300 text-sm">
              <div><strong>Status:</strong> <span className="text-white ml-2">{vendor?.status}</span></div>
              <div className="mt-2"><strong>Permissions:</strong> <span className="ml-2 text-slate-200">{(vendor?.permissions || []).join(', ') || '—'}</span></div>
              <div className="mt-2"><strong>Created:</strong> <span className="ml-2 text-slate-400">{vendor?.createdAt ? new Date(vendor.createdAt).toLocaleString() : '—'}</span></div>
            </div>
          </div>

          <div>
            <h3 className="text-lg text-white font-semibold mb-2">Recent audits</h3>
            <AuditLogList vendorId={vendorId} />
          </div>
        </div>
      </div>
    </div>
  );
}
