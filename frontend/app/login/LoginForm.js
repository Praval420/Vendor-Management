// frontend/app/login/LoginForm.js
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import Link from "next/link";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const auth = useAuth();
  const router = useRouter();

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await auth.login(email, password);
      if (user?.vendorId) localStorage.setItem("vendorId", user.vendorId);
      router.push("/profile");
    } catch (err) {
      // friendly error
      const msg = err?.message || "Login failed";
      alert(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="bg-slate-800/70 backdrop-blur border border-slate-700 rounded-2xl p-8 shadow-lg">
      <h2 className="text-2xl font-bold text-white mb-4">Sign in to MoveInSync</h2>

      <label className="block text-sm text-slate-300 mb-1">Email</label>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full mb-4 rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
        placeholder="you@company.com"
      />

      <label className="block text-sm text-slate-300 mb-1">Password</label>
      <input
        type="password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full mb-6 rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
        placeholder="••••••••"
      />

      <div className="flex items-center justify-between gap-4">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 inline-flex justify-center items-center gap-2 rounded-md bg-gradient-to-r from-sky-500 to-indigo-600 px-4 py-2 text-white font-semibold shadow"
        >
          {busy ? "Signing in..." : "Sign in"}
        </button>

        <Link href="/register" className="text-sm text-slate-300 hover:text-white">
          Create account
        </Link>
      </div>
    </form>
  );
}
