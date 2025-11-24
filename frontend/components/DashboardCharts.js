// frontend/components/DashboardCharts.js
"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";

export default function DashboardCharts({ data }) {
  const prepared = Array.isArray(data) ? data : [];
  return (
    <div className="bg-slate-800/40 border border-slate-700 rounded p-4">
      <h3 className="text-lg font-semibold text-white mb-2">Active vs Inactive</h3>
      <div style={{ width: "100%", height: 320 }}>
        <ResponsiveContainer>
          <BarChart data={prepared} margin={{ top: 10, right: 16, left: -8, bottom: 8 }}>
            <CartesianGrid stroke="#0f1724" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip />
            <Legend />
            <Bar dataKey="active" name="Active" stackId="a" fill="#06b6d4" />
            <Bar dataKey="inactive" name="Inactive" stackId="a" fill="#475569" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
