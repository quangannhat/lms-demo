import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Tutor Center",
  description: "Tutor center management app",
};

const navLinks = [
  { href: "/", label: "Dashboard" },
  { href: "/parents", label: "Parents" },
  { href: "/students", label: "Students" },
  { href: "/schedule", label: "Schedule" },
  { href: "/register", label: "Register" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="min-h-full flex bg-slate-50 antialiased">
        <aside className="w-60 shrink-0 flex flex-col bg-slate-900">
          <div className="px-6 py-5 border-b border-slate-700">
            <span className="text-white font-semibold tracking-tight">Tutor Center</span>
          </div>
          <nav className="flex-1 px-3 py-5 space-y-1">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="px-6 py-4 border-t border-slate-700">
            <p className="text-xs text-slate-500">v0.1.0</p>
          </div>
        </aside>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </body>
    </html>
  );
}
