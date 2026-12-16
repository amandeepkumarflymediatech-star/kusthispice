"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@kusthispice.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid login");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B1F14] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-[#FAF7F0] rounded-3xl border border-[#D4A24C]/50 p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/images/kusthi-logo.png"
            alt="Kusthi Spice"
            className="w-20 h-20 mx-auto rounded-full bg-white p-1 border border-[#D4A24C]"
          />
          <h1 className="font-serif-display text-3xl font-bold text-[#143322]">
            Kusthi Admin Portal
          </h1>
          <p className="text-xs text-[#5A665E]">
            Sign in to manage products, Stripe orders, blog posts, and SEO.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5A665E] mb-1">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#E4DCCB] bg-white text-sm outline-none focus:border-[#143322]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5A665E] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Default from .env (ChangeMe123!)"
              className="w-full px-4 py-3 rounded-xl border border-[#E4DCCB] bg-white text-sm outline-none focus:border-[#143322]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FCECE7] text-[#A82412] text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full btn-primary font-bold text-sm"
          >
            <Lock className="w-4 h-4 text-[#D4A24C]" />
            {loading ? "Signing In..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="text-center">
          <Link href="/" className="text-xs font-semibold text-[#9A7129] hover:underline">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
