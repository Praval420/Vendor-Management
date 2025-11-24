// frontend/app/layout.js
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import SiteHeader from "../components/SiteHeader";

export const metadata = {
  title: "MoveInSync",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-950 to-black text-slate-100">
        {/* AuthProvider is a client component — it's OK to render client components from here */}
        <AuthProvider>
          <SiteHeader />
          <main className="min-h-[calc(100vh-56px)]">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
