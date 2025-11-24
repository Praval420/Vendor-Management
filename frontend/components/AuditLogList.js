// frontend/components/AuditLogList.js
"use client";
import { useEffect, useState } from "react";

export default function AuditLogList({ vendorId }) {
  const [logs, setLogs] = useState([]);

  useEffect(()=> {
    async function load() {
      try {
        const token = localStorage.getItem('accessToken');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vendors/${vendorId}/audit`, {
          headers: { Authorization: token ? `Bearer ${token}` : '' }
        });
        if (!res.ok) throw new Error(await res.text().catch(()=>res.statusText));
        const json = await res.json();
        setLogs(json);
      } catch (err) {
        console.error('audit load failed', err);
      }
    }
    if (vendorId) load();
  }, [vendorId]);

  return (
    <div className="bg-slate-800/40 p-3 rounded border border-slate-700">
      <h4 className="text-sm text-white mb-2">Recent Audit</h4>
      <div className="text-sm text-slate-300">
        {logs.length === 0 && <div className="text-slate-500">No recent audit logs</div>}
        {logs.map(l => (
          <div key={l._id} className="mb-2">
            <div><span className="text-slate-300 font-medium">{l.action}</span> — <span className="text-slate-400 text-xs">{new Date(l.createdAt).toLocaleString()}</span></div>
            <div className="text-slate-400 text-xs">{l.actorName || 'system'} • {JSON.stringify(l.details || {})}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
