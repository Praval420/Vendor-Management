"use client";
import { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.loading && !auth.isAuthenticated) {
      router.push('/login');
    }
  }, [auth.loading, auth.isAuthenticated, router]);

  if (auth.loading) return <div className="p-6">Loading...</div>;
  if (!auth.user) return null;

  const user = auth.user;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-lg w-full">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">User Profile</h2>
        <div className="space-y-4">
          <div className="flex items-center">
            <span className="font-semibold text-gray-600 w-36">Email:</span>
            <span className="text-gray-900">{user.email}</span>
          </div>
          <div className="flex items-center">
            <span className="font-semibold text-gray-600 w-36">Name:</span>
            <span className="text-gray-900">{user.name}</span>
          </div>
          <div className="flex items-center">
            <span className="font-semibold text-gray-600 w-36">Role:</span>
            <span className="capitalize px-2 py-1 rounded bg-blue-50 text-blue-600">{user.role}</span>
          </div>
          <div className="flex items-center">
            <span className="font-semibold text-gray-600 w-36">Vendor ID:</span>
            <span className="text-gray-900">{user.vendorId || "—"}</span>
          </div>
          <div className="flex items-center">
            <span className="font-semibold text-gray-600 w-36">Disabled:</span>
            <span className={`px-2 py-1 rounded ${user.disabled ? "bg-red-100 text-red-500" : "bg-green-100 text-green-700"}`}>
              {user.disabled ? "Yes" : "No"}
            </span>
          </div>
          <div className="flex items-center">
            <span className="font-semibold text-gray-600 w-36">Created At:</span>
            <span className="text-gray-900">{new Date(user.createdAt).toLocaleString()}</span>
          </div>
          <div className="flex items-center">
            <span className="font-semibold text-gray-600 w-36">Updated At:</span>
            <span className="text-gray-900">{new Date(user.updatedAt).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
