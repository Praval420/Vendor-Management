// frontend/app/register/RegisterForm.js
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import Link from "next/link";

export default function RegisterForm() {
  const auth = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [vendorId, setVendorId] = useState("");
  const [role, setRole] = useState("user");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await auth.register({ name, email, password, role, vendorId: vendorId || null });
      router.push("/profile");
    } catch (err) {
      alert(err?.message || "Register failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="bg-slate-800/70 backdrop-blur border border-slate-700 rounded-2xl p-8 shadow-lg">
      <h2 className="text-2xl font-bold text-white mb-4">Create your account</h2>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="block text-sm text-slate-300 mb-1">Full name</label>
          <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100" placeholder="Praval Ragh..." />
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-1">Email</label>
          <input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100" placeholder="you@company.com" />
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-1">Password</label>
          <input type="password" required value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100" placeholder="Strong password" />
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-1">Role</label>
          <select value={role} onChange={(e)=>setRole(e.target.value)} className="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100">
            <option value="user">User</option>
            <option value="reviewer">Reviewer</option>
            <option value="vendor-admin">Vendor admin</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-1">Vendor ID (optional)</label>
          <input value={vendorId} onChange={(e)=>setVendorId(e.target.value)} className="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100" placeholder="Paste vendorId if you have one" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 mt-6">
        <button disabled={busy} className="flex-1 inline-flex justify-center items-center gap-2 rounded-md bg-gradient-to-r from-emerald-500 to-sky-600 px-4 py-2 text-white font-semibold shadow">
          {busy ? "Creating..." : "Create account"}
        </button>

        <Link href="/login" className="text-sm text-slate-300 hover:text-white">Already registered?</Link>
      </div>
    </form>
  );
}
