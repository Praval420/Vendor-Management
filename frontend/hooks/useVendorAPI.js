// frontend/hooks/useVendorAPI.js
"use client";
import apiClient from "../lib/apiClient";

export async function fetchVendors() {
  return apiClient("/vendors", { method: "GET" });
}

export async function fetchVendorById(id) {
  return apiClient(`/vendors/${id}`, { method: "GET" });
}

export async function createVendor(payload) {
  // payload example: { name: "Vendor A", parentVendorId: "..." , level: "local", permissions: [] }
  if (!payload || !payload.name) {
    throw new Error('name required');
  }
  // POST to /vendors
  return apiClient('/vendors', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function createVehicle(vendorId, payload) {
  return apiClient(`/vendors/${vendorId}/vehicles`, { method: "POST", body: JSON.stringify(payload) });
}

export async function createDriver(vendorId, payload) {
  return apiClient(`/vendors/${vendorId}/drivers`, { method: "POST", body: JSON.stringify(payload) });
}
export async function fetchVehiclesByVendor(vendorId) {
  if (!vendorId) return [];
  return apiClient(`/vendors/${vendorId}/vehicles`, { method: "GET" });
}

export async function uploadDocumentForVehicle(vehicleId, formData) {
  // formData should be FormData instance (includes file and docType, validFrom, validUntil)
  const url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/vehicles/${vehicleId}/documents`;
  const token = localStorage.getItem("accessToken");
  const res = await fetch(url, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData
  });
  if (!res.ok) {
    const txt = await res.text().catch(()=>"upload failed");
    throw new Error(txt || `Upload failed ${res.status}`);
  }
  return res.json();
}

export async function uploadDocumentForDriver(driverId, formData) {
  const url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/drivers/${driverId}/documents`;
  const token = localStorage.getItem("accessToken");
  const res = await fetch(url, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData
  });
  if (!res.ok) {
    const txt = await res.text().catch(()=>"upload failed");
    throw new Error(txt || `Upload failed ${res.status}`);
  }
  return res.json();
}

export async function getDashboardOverview(vendorId) {
  return apiClient(`/dashboard/vendor/${vendorId}/overview`, { method: "GET" });
}
