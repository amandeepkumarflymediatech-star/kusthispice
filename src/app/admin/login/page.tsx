"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLDivElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const ctx = gsap.context(() => {
      if (sideRef.current) {
        gsap.fromTo(
          sideRef.current.children,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }
    });
    return () => ctx.revert();
  }, []);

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
        setError(data.error || "Invalid credentials");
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
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand / Overview Column */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#0B0B0B] text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(227,185,103,0.12),transparent_55%)]" />
        <div ref={sideRef} className="relative z-10 space-y-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <img
              src="/images/kusthi-logo.png"
              alt="Kusthi Spice"
              className="w-12 h-12 object-contain shrink-0"
            />
            <div>
              <div className="font-serif-display text-xl font-bold text-white">
                Kusthi Spice
              </div>
              <div className="text-[11px] uppercase tracking-[0.2em] text-[#A3A3A3]">
                Storefront Operations
              </div>
            </div>
          </Link>

          <div className="space-y-3 pt-4">
            <h2 className="font-serif-display text-4xl font-bold leading-tight text-white">
              Manage Your Spice Catalog, Orders &amp; Content.
            </h2>
            <p className="text-sm text-[#A3A3A3] leading-relaxed max-w-md">
              Central workspace for products, clickable hero banners, Stripe fulfillment, recipe journal posts, and per-route SEO.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {[
              {
                icon: Package,
                title: "Catalog & Multi-Image Jars",
                sub: "Manage SKUs, pack variants & galleries",
              },
              {
                icon: ShoppingCart,
                title: "Stripe Orders & Dispatch",
                sub: "Update fulfillment & tracking emails",
              },
              {
                icon: Settings,
                title: "Hero Banners & Dynamic SEO",
                sub: "Control homepage shelves & metadata",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.04] p-3.5"
              >
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4 text-[#E3B967]" />
                </span>
                <div>
                  <div className="text-xs font-bold text-white">{item.title}</div>
                  <div className="text-[11px] text-[#A3A3A3] mt-0.5">{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-[11px] text-[#888888]">
          <ShieldCheck className="w-4 h-4 text-[#E3B967]" />
          Protected admin portal · Session secured via HTTP-only JWT
        </div>
      </aside>

      {/* Right Sign-In Column */}
      <main className="lg:col-span-7 flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div
          ref={cardRef}
          className="w-full max-w-md bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-9 shadow-[0_12px_40px_rgba(0,0,0,0.06)] space-y-6"
        >
          <div className="space-y-2 text-center lg:text-left">
            <div className="lg:hidden flex justify-center mb-3">
              <img
                src="/images/kusthi-logo.png"
                alt="Kusthi Spice"
                className="h-16 w-auto object-contain"
              />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F5] border border-[#EAEAEA] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#555555]">
              <Lock className="w-3 h-3 text-[#111111]" />
              Admin Access
            </div>
            <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
              Sign In to Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-[#666666]">
              Enter your administrator email and password to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-3.5" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm text-[#111111] outline-none focus:border-[#111111] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#888888] absolute left-3.5 top-3.5" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm text-[#111111] outline-none focus:border-[#111111] focus:bg-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-3 text-[#777777] hover:text-[#111111]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-[#FCECE7] border border-[#F5C6B8] text-[#A82412] text-xs font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#111111] hover:bg-black text-white font-bold text-sm disabled:opacity-60 transition-colors active:scale-[0.99]"
            >
              <Lock className="w-4 h-4 text-[#E3B967]" />
              {loading ? "Signing In..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="pt-2 border-t border-[#F0F0F0] flex items-center justify-between text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-semibold text-[#555555] hover:text-[#111111] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Storefront
            </Link>
            <span className="text-[#888888]">Kusthi Spice</span>
          </div>
        </div>
      </main>
    </div>
  );
}
