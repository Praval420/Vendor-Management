// frontend/app/vendors/[vendorId]/vehicles/page.js

"use client";
import { useEffect, useState } from "react";
import { fetchVehiclesByVendor } from "../../../../hooks/useVendorAPI";
import Link from "next/link";

export default function VehiclesListPage({ params }) {
  // Destructure vendorId safely
  const vendorId = params?.vendorId;

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only fetch if vendorId actually exists
    if (!vendorId) {
      setLoading(false);
      return;
    }
    fetchVehiclesByVendor(vendorId)
      .then(setVehicles)
      .catch(err => alert("Load failed: " + err.message))
      .finally(() => setLoading(false));
  }, [vendorId]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Vehicles</h2>
        <Link href={`/vendors/${vendorId}/vehicles/onboard`} className="bg-sky-600 px-3 py-2 rounded text-white">
          Onboard vehicle
        </Link>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid gap-3">
          {vehicles.map(v => (
            <div key={v._id} className="p-3 border border-slate-700 rounded bg-slate-800/40 flex justify-between items-center">
              <div>
                <div className="text-white font-medium">{v.registrationNumber}</div>
                <div className="text-slate-400 text-sm">{v.model} • {v.seatingCapacity} seats</div>
              </div>
              <div>
                <Link href={`/vehicles/${v._id}`} className="text-sky-400">
                  Open
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
