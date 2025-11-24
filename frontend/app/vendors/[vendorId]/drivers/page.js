// frontend/app/vendors/[vendorId]/drivers/onboard/page.js
"use client";
import DriverForm from "../../../../components/DriverForm";

export default function Page({ params }) {
  const vendorId = params.vendorId;
  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl mb-4">Onboard driver for vendor</h2>
      <DriverForm vendorId={vendorId} />
    </div>
  );
}
