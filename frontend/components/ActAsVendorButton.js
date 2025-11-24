// frontend/components/ActAsVendorButton.js
"use client";
import { useState } from "react";

export default function ActAsVendorButton({ vendorId, onActivated }) {
  const [busy, setBusy] = useState(false);

  async function onClick() {
    if (!confirm("Act as this vendor? This will change your session to act as the vendor for a short time.")) return;
    setBusy(true);
    try {
      const token = localStorage.getItem("accessToken"); // your admin token
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vendors/${vendorId}/impersonate`, {
        method: "POST",
        headers: { Authorization: token ? `Bearer ${token}` : '' }
      });
      if (!res.ok) throw new Error(await res.text().catch(()=>res.statusText));
      const json = await res.json();
      // store impersonation token separately
      localStorage.setItem("impersonationToken", json.token);
      localStorage.setItem("vendorId", vendorId); // set active vendorId context
      alert("Acting as vendor now. Expires at: " + json.expiresAt);
      onActivated && onActivated(json);
    } catch (err) {
      alert("Impersonation failed: " + (err.message || err));
    } finally { setBusy(false); }
  }

  return (
    <button onClick={onClick} disabled={busy} className="px-3 py-1 rounded bg-indigo-600 text-white">{busy ? 'Activating...' : 'Act as vendor'}</button>
  );
}
