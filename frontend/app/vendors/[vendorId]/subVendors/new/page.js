// frontend/app/vendors/[vendorId]/subvendors/new/page.js
"use client";
import SubVendorForm from "../../../../components/SubVendorForm";
import { useRouter } from "next/navigation";

export default function NewSubVendorPage({ params }) {
  const parentVendorId = params.vendorId;
  const router = useRouter();

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl text-white mb-4">Create Sub-Vendor</h2>
      <SubVendorForm parentVendorId={parentVendorId} onCreated={(v)=>{ router.push(`/vendors/${parentVendorId}`); }} />
    </div>
  );
}
