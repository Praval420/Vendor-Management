// frontend/app/dashboard/page.js
"use client";

import { useEffect, useMemo, useState } from "react";
import { getDashboardOverview, fetchVendors } from "../../hooks/useVendorAPI";
import DashboardCard from "./DashboardCard";
import DashboardCharts from "../../components/DashboardCharts";

export default function DashboardPage() {
  const [vendorId, setVendorId] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("vendorId") || "";
    return "";
  });
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [vendors, setVendors] = useState([]);
  const [error, setError] = useState("");

  // load vendor list for quick selection (optional)
  useEffect(() => {
    let mounted = true;
    fetchVendors()
      .then(list => { if (mounted) setVendors(list || []); })
      .catch(() => { /* ignore */ })
    return () => { mounted = false; };
  }, []);

  async function loadOverview(vId = vendorId) {
    if (!vId) {
      setOverview(null);
      setError("Paste or select a vendor ID to load the dashboard.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await getDashboardOverview(vId);
      setOverview(data);
      // persist chosen vendor for convenience
      if (typeof window !== "undefined") localStorage.setItem("vendorId", vId);
    } catch (err) {
      console.error("Dashboard load failed", err);
      setError(err?.message || "Failed to load dashboard");
      setOverview(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // auto-load if vendorId present
    if (vendorId) loadOverview(vendorId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chartData = useMemo(() => {
    if (!overview) return [];
    const totalDrivers = Number(overview.totalDrivers || 0);
    const totalVehicles = Number(overview.totalVehicles || 0);
    const activeDrivers = Number(overview.activeDrivers || 0);
    const activeVehicles = Number(overview.activeVehicles || 0);
    return [
      { name: "Drivers", active: activeDrivers, inactive: Math.max(0, totalDrivers - activeDrivers) },
      { name: "Vehicles", active: activeVehicles, inactive: Math.max(0, totalVehicles - activeVehicles) }
    ];
  }, [overview]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Vendor Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Overview and monitoring for the selected vendor.</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={vendorId}
            onChange={(e)=>setVendorId(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-white rounded px-3 py-2"
          >
            <option value="">-- Select vendor (or paste ID) --</option>
            {vendors.map(v => <option key={v._id} value={v._id}>{v.name} — {v.level}</option>)}
          </select>

          <input
            value={vendorId}
            onChange={(e)=>setVendorId(e.target.value)}
            placeholder="Or paste vendor id"
            className="bg-slate-900 border border-slate-700 text-white rounded px-3 py-2 w-72"
          />

          <button
            onClick={()=>loadOverview(vendorId)}
            className="bg-gradient-to-r from-sky-500 to-indigo-600 text-white px-4 py-2 rounded"
            disabled={loading}
          >
            {loading ? "Loading..." : "Load"}
          </button>

          <a
            href="/mnt/data/movinSync.pdf"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-slate-300 ml-2 underline"
            title="Open design spec (local file)"
          >
            Design spec
          </a>
        </div>
      </div>

      {error && <div className="mb-4 text-sm text-rose-400">{error}</div>}

      {!overview && !loading ? (
        <div className="text-slate-400">No overview data. Paste a vendor id or select one and click Load.</div>
      ) : null}

      {overview && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <DashboardCard title="Total Drivers" value={overview.totalDrivers ?? 0} />
            <DashboardCard title="Active Drivers" value={overview.activeDrivers ?? 0} />
            <DashboardCard title="Inactive Drivers" value={(overview.totalDrivers ?? 0) - (overview.activeDrivers ?? 0)} />

            <DashboardCard title="Total Vehicles" value={overview.totalVehicles ?? 0} />
            <DashboardCard title="Active Vehicles" value={overview.activeVehicles ?? 0} />
            <DashboardCard title="Inactive Vehicles" value={(overview.totalVehicles ?? 0) - (overview.activeVehicles ?? 0)} />

            <DashboardCard title="Pending Documents" value={overview.pendingDocuments ?? 0} />
            <DashboardCard title="Expiring (30d)" value={overview.expiringDocs ?? 0} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2">
              <DashboardCharts data={chartData} />
            </div>

            <div className="p-4 border border-slate-700 rounded bg-slate-800/40">
              <h3 className="text-lg font-semibold text-white">Quick metrics</h3>
              <div className="mt-3 text-sm text-slate-300">
                <div>Expired documents: <span className="text-white font-medium">{overview.expiredDocs ?? 0}</span></div>
                <div className="mt-2">Blocked vehicles: <span className="text-white font-medium">{overview.blockedVehicles ?? 0}</span></div>
                <div className="mt-2">Pending verification: <span className="text-white font-medium">{overview.pendingDocuments ?? 0}</span></div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-lg font-semibold text-white mb-2">Recent issues / expiring documents</h3>
            <div className="p-4 border border-slate-700 rounded bg-slate-800/30 text-slate-300">
              Use the Documents & Vehicles pages to view lists and take action. (This area can be extended to show the actual list.)
            </div>
          </div>
        </>
      )}
    </div>
  );
}
