// frontend/app/vehicles/[id]/page.js
"use client";
import { useEffect, useState } from "react";
import { fetchVehicleById, fetchDriversByVendor, documentFileUrl, verifyDocument } from "../../hooks/useVendorAPI";
import AssignDriverModal from "../../components/AssignDriverModal";
import DocumentList from "../../components/DocumentList";
import Link from "next/link";

export default function VehicleDetail({ params }) {
  const vehicleId = params.id;
  const [vehicle, setVehicle] = useState(null);
  const [showAssign, setShowAssign] = useState(false);

  useEffect(() => {
    fetchVehicleById(vehicleId).then(setVehicle).catch(err=>alert("Load failed: " + (err.message||err)));
  }, [vehicleId]);

  if (!vehicle) return <div className="p-6">Loading...</div>;

  return (
    <div className="container mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="col-span-1 p-4 border border-slate-700 rounded bg-slate-800/40">
        <h3 className="text-xl font-semibold">{vehicle.registrationNumber}</h3>
        <div className="text-slate-300 mt-2">{vehicle.model}</div>
        <div className="text-slate-400 mt-1">Seats: {vehicle.seatingCapacity}</div>
        <div className="mt-3">
          <button onClick={()=>setShowAssign(true)} className="px-3 py-1 bg-emerald-600 rounded text-white">Assign Driver</button>
        </div>

        <div className="mt-3">
          <h4 className="text-sm text-slate-400">Assigned driver</h4>
          {vehicle.assignedDriverId ? (
            <div className="text-white mt-1">{vehicle.assignedDriverId.name} • <Link href={`/drivers/${vehicle.assignedDriverId._id}`} className="text-sky-400">view</Link></div>
          ) : <div className="text-slate-500">None</div>}
        </div>
      </div>

      <div className="col-span-2">
        <h3 className="text-lg font-semibold">Documents</h3>
        <DocumentList docs={vehicle.documents || []} />
      </div>

      {showAssign && <AssignDriverModal vendorId={vehicle.vendorId} vehicleId={vehicle._id} onClose={()=>{ setShowAssign(false); fetchVehicleById(vehicleId).then(setVehicle); }} />}
    </div>
  );
}
