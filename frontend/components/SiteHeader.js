// frontend/components/SiteHeader.js
"use client";

import Link from "next/link";
import { useAuth } from "../context/AuthContext";

export default function SiteHeader() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="bg-slate-900/60 backdrop-blur border-b border-slate-800">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/" className="text-white font-semibold text-lg">MoveInSync</Link>
            <nav className="hidden sm:flex space-x-3">
              <Link href="/dashboard" className="text-slate-300 hover:text-white text-sm">Dashboard</Link>
              <Link href="/vendors" className="text-slate-300 hover:text-white text-sm">Vendors</Link>
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <span className="text-slate-300 text-sm hidden md:inline">Signed in as <span className="text-white ml-1 font-medium">{user?.email}</span></span>
                <Link href="/profile" className="text-slate-300 hover:text-white text-sm">Profile</Link>
                <button
                  onClick={() => logout()}
                  className="text-sm bg-slate-700 hover:bg-slate-600 text-white px-3 py-1 rounded"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-slate-300 hover:text-white text-sm">Login</Link>
                <Link href="/register" className="text-slate-300 hover:text-white text-sm">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
