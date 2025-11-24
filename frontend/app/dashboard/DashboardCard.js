// frontend/components/DashboardCard.js
"use client";
export default function DashboardCard({ title, value }) {
  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4">
      <div className="text-sm text-slate-300">{title}</div>
      <div className="mt-2 text-3xl font-semibold text-white">{value ?? 0}</div>
    </div>
  );
}
