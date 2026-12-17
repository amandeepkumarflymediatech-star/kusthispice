"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  PackageCheck,
  ShieldCheck,
  User,
} from "lucide-react";

const OAUTH_ERROR_TEXT: Record<string, string> = {
  google_not_configured:
    "Google sign-in isn’t configured yet. Please sign in with your email below.",
  google_auth_failed: "Google sign-in was cancelled or failed. Please try again.",
  google_token_failed: "Google sign-in couldn’t be completed. Please try again.",
  google_profile_failed: "We couldn’t retrieve a verified email from Google.",
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M47 24.5c0-1.6-.1-3.1-.4-4.5H24v9h13c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.5z"
      />
      <path
        fill="#FBBC05"
        d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}

const inputBase =
  "w-full h-11 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-base sm:text-sm text-[#111111] placeholder:text-[#888888] outline-none focus:border-[#111111] focus:bg-white transition-colors";

export function CustomerAuthClient({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const requested = params.get("redirect") || "";
  const redirectTo = /^\/(?![\/\\])[^\s\\]*$/.test(requested) ? requested : "/account";
  const oauthError = params.get("error");

  const sideRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [authMethod, setAuthMethod] = useState<"otp" | "password">("otp");
  const [passwordMode, setPasswordMode] = useState<"login" | "register">("login");
  const [otpStep, setOtpStep] = useState<"enter_email" | "enter_code">("enter_email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    oauthError ? OAUTH_ERROR_TEXT[oauthError] || "Sign-in failed." : null
  );
  const [loading, setLoading] = useState(false);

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
            duration: 0.52,
            stagger: 0.055,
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
            duration: 0.52,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      }
    });
    return () => ctx.revert();
  }, []);

  async function post(url: string, body: object, fallback: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) return data;
      setError(data.error || fallback);
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
    return null;
  }

  function signedIn() {
    setLoading(true);
    router.push(redirectTo);
    router.refresh();
  }

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setInfoMsg(null);
    const data = await post(
      "/api/auth/request-otp",
      { email },
      "Unable to send verification code"
    );
    if (data) {
      setOtpStep("enter_code");
      setInfoMsg(data.message);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (await post("/api/auth/verify-otp", { email, code: otpCode }, "Invalid code")) {
      signedIn();
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      mode: passwordMode,
      name: passwordMode === "register" ? name : undefined,
      email,
      password,
    };
    if (await post("/api/auth/password", body, "Authentication failed")) {
      signedIn();
    }
  }

  function switchMethod(method: "otp" | "password") {
    setAuthMethod(method);
    setError(null);
  }

  const enteringCode = authMethod === "otp" && otpStep === "enter_code";

  return (
    <div className="min-h-[100dvh] bg-[#FAFAFA] text-[#111111] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Showcase (Desktop) */}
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
                Pure Harvest Kitchen
              </div>
            </div>
          </Link>

          <div className="space-y-3 pt-4">
            <h2 className="font-serif-display text-4xl font-bold leading-tight text-white">
              Your Spices, From Our Reserve to Your Kitchen.
            </h2>
            <p className="text-sm text-[#A3A3A3] leading-relaxed max-w-md">
              Sign in to track live spice shipments, reorder your everyday pantry staples in one tap, and manage saved delivery addresses.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {[
              {
                icon: PackageCheck,
                title: "Real-Time Order Tracking",
                sub: "Check packing, dispatch & carrier tracking status",
              },
              {
                icon: MapPin,
                title: "Saved Delivery Addresses",
                sub: "Faster checkout across home and kitchen deliveries",
              },
              {
                icon: ShieldCheck,
                title: "Quick One-Tap Reorder",
                sub: "Refill your 100g & 200g spice jars effortlessly",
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

        <div className="relative z-10 text-[11px] text-[#888888]">
          ISO 22000 &amp; HACCP Certified · FSSAI Lic. 12426998000235
        </div>
      </aside>

      {/* Right Customer Sign-In Card */}
      <main className="lg:col-span-7 flex flex-col items-center justify-center px-4 py-8 sm:px-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <div
          ref={cardRef}
          className="w-full max-w-md bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-9 shadow-[0_12px_40px_rgba(0,0,0,0.06)] space-y-5"
        >
          <div className="space-y-1.5 text-center lg:text-left">
            <div className="lg:hidden flex justify-center mb-3">
              <Link href="/" aria-label="Kusthi Spice Home">
                <img
                  src="/images/kusthi-logo.png"
                  alt="Kusthi Spice"
                  className="h-16 w-auto object-contain"
                />
              </Link>
            </div>
            <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
              {enteringCode ? "Check Your Email" : "Sign In or Create Account"}
            </h1>
            <p className="text-xs sm:text-sm text-[#666666] break-words">
              {enteringCode
                ? `Enter the 6-digit verification code sent to ${email}`
                : "Track orders, manage saved addresses, and reorder pure spices."}
            </p>
          </div>

          {!enteringCode && (
            <div className="space-y-3">
              <a
                href={`/api/auth/google?redirect=${encodeURIComponent(redirectTo)}`}
                className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-[#E5E5E5] bg-white hover:border-[#111111] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold text-[#111111] transition-colors"
              >
                <GoogleIcon />
                Continue with Google
              </a>
              {!googleEnabled && process.env.NODE_ENV === "development" && (
                <p className="text-center text-[11px] text-[#888888]">
                  Dev: set GOOGLE_CLIENT_ID &amp; GOOGLE_CLIENT_SECRET in .env to enable Google OAuth.
                </p>
              )}
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#888888]">
                <span className="h-px flex-1 bg-[#EAEAEA]" />
                or
                <span className="h-px flex-1 bg-[#EAEAEA]" />
              </div>
            </div>
          )}

          {authMethod === "otp" ? (
            otpStep === "enter_email" ? (
              <div className="space-y-3">
                <form onSubmit={handleRequestOtp} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="cust-otp-email"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-3.5" />
                      <input
                        id="cust-otp-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`${inputBase} pl-10 pr-4`}
                      />
                    </div>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="p-3 rounded-xl bg-[#FCECE7] border border-[#F5C6B8] text-xs font-medium text-[#A82412]"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-full bg-[#111111] hover:bg-black text-white text-sm font-bold disabled:opacity-60 transition-colors active:scale-[0.99]"
                  >
                    {loading ? "Sending Code..." : "Email Me a Sign-In Code"}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => switchMethod("password")}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-[#E5E5E5] hover:border-[#111111] text-xs font-semibold text-[#111111] transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Sign in with Password instead
                </button>
              </div>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                {infoMsg && (
                  <p className="flex items-start gap-2 rounded-xl bg-[#F5F5F5] border border-[#E5E5E5] p-3 text-xs text-[#111111]">
                    <Mail className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{infoMsg}</span>
                  </p>
                )}

                <div>
                  <label
                    htmlFor="cust-otp-code"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5"
                  >
                    6-Digit Code
                  </label>
                  <input
                    id="cust-otp-code"
                    type="text"
                    required
                    autoFocus
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    className={`${inputBase} !h-14 text-center !text-2xl font-bold tracking-[0.4em] px-4`}
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="p-3 rounded-xl bg-[#FCECE7] border border-[#F5C6B8] text-xs font-medium text-[#A82412]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-full bg-[#111111] hover:bg-black text-white text-sm font-bold disabled:opacity-60 transition-colors"
                >
                  {loading ? "Verifying..." : "Verify & Sign In"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpStep("enter_email");
                    setOtpCode("");
                    setError(null);
                  }}
                  className="w-full py-2 text-xs font-semibold text-[#555555] hover:text-[#111111] underline underline-offset-4"
                >
                  Use a different email
                </button>
              </form>
            )
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 rounded-xl bg-[#F5F5F5] p-1 text-xs font-semibold">
                {(["login", "register"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={passwordMode === mode}
                    onClick={() => {
                      setPasswordMode(mode);
                      setError(null);
                    }}
                    className={`h-9 rounded-lg transition-all ${
                      passwordMode === mode
                        ? "bg-white text-[#111111] shadow-xs"
                        : "text-[#666666] hover:text-[#111111]"
                    }`}
                  >
                    {mode === "login" ? "Sign In" : "Create Account"}
                  </button>
                ))}
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
                {passwordMode === "register" && (
                  <div className="relative">
                    <User className="w-4 h-4 text-[#888888] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      aria-label="Full name"
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`${inputBase} pl-10 pr-4`}
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    aria-label="Email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${inputBase} pl-10 pr-4`}
                  />
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-[#888888] absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete={
                      passwordMode === "login" ? "current-password" : "new-password"
                    }
                    aria-label="Password"
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${inputBase} pl-10 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#777777] hover:text-[#111111]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="p-3 rounded-xl bg-[#FCECE7] border border-[#F5C6B8] text-xs font-medium text-[#A82412]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-full bg-[#111111] hover:bg-black text-white text-sm font-bold disabled:opacity-60 transition-colors active:scale-[0.99]"
                >
                  {loading
                    ? "Please wait..."
                    : passwordMode === "login"
                    ? "Sign In"
                    : "Create Account"}
                </button>
              </form>

              <button
                type="button"
                onClick={() => switchMethod("otp")}
                className="w-full py-2 text-xs font-semibold text-[#555555] hover:text-[#111111] underline underline-offset-4"
              >
                Use an email code instead
              </button>
            </div>
          )}

          <div className="pt-3 border-t border-[#F0F0F0] flex items-center justify-between text-xs text-[#666666]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-semibold hover:text-[#111111] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Storefront
            </Link>
            <Link
              href="/track-order"
              className="font-semibold hover:text-[#111111] underline underline-offset-4 transition-colors"
            >
              Track an order
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
