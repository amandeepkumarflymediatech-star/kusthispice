// "use client";

// import React, { useState } from "react";
// import Link from "next/link";
// import { useRouter, useSearchParams } from "next/navigation";
// import { ArrowLeft, CheckCircle2, KeyRound, Mail } from "lucide-react";

// const OAUTH_ERROR_TEXT: Record<string, string> = {
//   google_not_configured:
//     "Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env (callback URL: /api/auth/google/callback), or sign in with Email below.",
//   google_auth_failed: "Google sign-in was cancelled or failed. Please try again.",
//   google_token_failed: "Could not complete Google token exchange. Check your Google client secret.",
//   google_profile_failed: "Could not retrieve your verified email from Google.",
// };

// function GoogleIcon() {
//   return (
//     <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
//       <path
//         fill="#4285F4"
//         d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
//       />
//       <path
//         fill="#34A853"
//         d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.08.72-2.46 1.15-4.225 1.15-3.25 0-6-2.19-6.985-5.14H1.01v3.14C3.02 21.14 7.21 24 12 24z"
//       />
//       <path
//         fill="#FBBC05"
//         d="M5.015 14c-.25-.72-.39-1.49-.39-2.29s.14-1.57.39-2.29V6.28H1.01C.37 7.56 0 9.01 0 11.71s.37 4.15 1.01 5.43L5.015 14z"
//       />
//       <path
//         fill="#EA4335"
//         d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.075 1.19 15.3 0 12 0 7.21 0 3.02 2.86 1.01 6.28l4.005 3.14C6 6.94 8.75 4.75 12 4.75z"
//       />
//     </svg>
//   );
// }

// export function CustomerAuthClient({ googleEnabled = false }: { googleEnabled?: boolean }) {
//   const router = useRouter();
//   const params = useSearchParams();
//   const redirectTo = params.get("redirect") || "/account";
//   const oauthErrorParam = params.get("error");

//   const [authMethod, setAuthMethod] = useState<"otp" | "password">("otp");
//   const [passwordMode, setPasswordMode] = useState<"login" | "register">("login");

//   const [email, setEmail] = useState("");
//   const [name, setName] = useState("");
//   const [password, setPassword] = useState("");

//   const [otpStep, setOtpStep] = useState<"enter_email" | "enter_code">("enter_email");
//   const [otpCode, setOtpCode] = useState("");
//   const [infoMsg, setInfoMsg] = useState<string | null>(null);
//   const [error, setError] = useState<string | null>(
//     oauthErrorParam ? OAUTH_ERROR_TEXT[oauthErrorParam] || "Sign-in failed." : null
//   );
//   const [loading, setLoading] = useState(false);

//   async function handleRequestOtp(e: React.FormEvent) {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);
//     setInfoMsg(null);
//     try {
//       const res = await fetch("/api/auth/request-otp", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email }),
//       });
//       const data = await res.json();
//       if (!res.ok) {
//         setError(data.error || "Unable to send verification code");
//       } else {
//         setOtpStep("enter_code");
//         setInfoMsg(data.message);
//       }
//     } finally {
//       setLoading(false);
//     }
//   }

//   async function handleVerifyOtp(e: React.FormEvent) {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await fetch("/api/auth/verify-otp", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, code: otpCode }),
//       });
//       const data = await res.json();
//       if (!res.ok) {
//         setError(data.error || "Invalid code");
//         setLoading(false);
//         return;
//       }
//       router.push(redirectTo);
//       router.refresh();
//     } catch {
//       setError("Network error while verifying code.");
//       setLoading(false);
//     }
//   }

//   async function handlePasswordSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await fetch("/api/auth/password", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           mode: passwordMode,
//           name: passwordMode === "register" ? name : undefined,
//           email,
//           password,
//         }),
//       });
//       const data = await res.json();
//       if (!res.ok) {
//         setError(data.error || "Authentication failed");
//         setLoading(false);
//         return;
//       }
//       router.push(redirectTo);
//       router.refresh();
//     } catch {
//       setError("Network error while signing in.");
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="min-h-screen bg-[#F7F7F7] flex flex-col items-center justify-center px-4 py-12">
//       <div className="w-full max-w-[440px] bg-white rounded-2xl border border-[#E5E5E5] p-7 sm:p-9 shadow-xs space-y-6">
//         <div className="flex justify-center">
//           <Link href="/" aria-label="Kusthi Spice Home">
//             <img
//               src="/images/kusthi-logo.png"
//               alt="Kusthi Spice"
//               className="h-16 w-auto object-contain"
//             />
//           </Link>
//         </div>

//         <div className="space-y-1">
//           <h1 className="text-xl font-bold text-[#111111]">
//             Sign in or create account
//           </h1>
//           <p className="text-xs text-[#666666]">
//             Access your Kusthi Spice dashboard, live order tracking, and saved addresses.
//           </p>
//         </div>

//         {/* Google Sign-In + Divider */}
//         {otpStep === "enter_email" && (
//           <div className="space-y-3">
//             <a
//               href={`/api/auth/google?redirect=${encodeURIComponent(redirectTo)}`}
//               className="w-full inline-flex items-center justify-center gap-3 py-3 px-4 rounded-lg border border-[#D9D9D9] bg-white hover:bg-[#F7F7F7] text-sm font-semibold text-[#111111] transition-colors"
//             >
//               <GoogleIcon />
//               <span>Continue with Google</span>
//             </a>
//             {!googleEnabled && (
//               <p className="text-[11px] text-[#888888] text-center">
//                 Set <code className="bg-[#F5F5F5] px-1 rounded">GOOGLE_CLIENT_ID</code> &amp;{" "}
//                 <code className="bg-[#F5F5F5] px-1 rounded">GOOGLE_CLIENT_SECRET</code> in{" "}
//                 <code className="bg-[#F5F5F5] px-1 rounded">.env</code> to activate Google OAuth.
//               </p>
//             )}

//             <div className="relative flex items-center justify-center pt-1">
//               <span className="border-t border-[#E5E5E5] w-full" />
//               <span className="bg-white px-3 text-[11px] uppercase tracking-wider text-[#888888] font-medium">
//                 OR
//               </span>
//               <span className="border-t border-[#E5E5E5] w-full" />
//             </div>
//           </div>
//         )}

//         {authMethod === "otp" ? (
//           otpStep === "enter_email" ? (
//             <div className="space-y-4">
//               <form onSubmit={handleRequestOtp} className="space-y-3">
//                 <div className="space-y-1.5">
//                   <label className="block text-xs font-medium text-[#333333]">
//                     Email
//                   </label>
//                   <input
//                     type="email"
//                     required
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="you@example.com"
//                     className="w-full px-3.5 py-3 rounded-lg border border-[#D9D9D9] bg-white text-sm text-[#111111] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
//                   />
//                 </div>

//                 {error && <p className="text-xs text-[#C65328]">{error}</p>}

//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full py-3 rounded-lg bg-[#111111] hover:bg-black text-white text-sm font-semibold transition-colors disabled:opacity-60"
//                 >
//                   {loading ? "Sending code..." : "Continue with Email Code"}
//                 </button>
//               </form>

//               <button
//                 type="button"
//                 onClick={() => {
//                   setAuthMethod("password");
//                   setError(null);
//                 }}
//                 className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-[#E5E5E5] hover:border-[#111111] text-xs font-semibold text-[#111111] transition-colors"
//               >
//                 <KeyRound className="w-3.5 h-3.5" />
//                 Sign in with Password instead
//               </button>
//             </div>
//           ) : (
//             <form onSubmit={handleVerifyOtp} className="space-y-4">
//               {infoMsg && (
//                 <div className="p-3 rounded-lg bg-[#F7F7F7] border border-[#E5E5E5] text-xs text-[#111111] flex items-start gap-2">
//                   <Mail className="w-4 h-4 shrink-0 mt-0.5" />
//                   <span>{infoMsg}</span>
//                 </div>
//               )}

//               <div className="space-y-1.5">
//                 <label className="block text-xs font-medium text-[#333333]">
//                   Enter 6-digit code
//                 </label>
//                 <input
//                   type="text"
//                   required
//                   autoFocus
//                   value={otpCode}
//                   onChange={(e) => setOtpCode(e.target.value)}
//                   placeholder="123456"
//                   className="w-full px-3.5 py-3 rounded-lg border border-[#D9D9D9] bg-white text-center text-lg tracking-[0.3em] font-bold text-[#111111] outline-none focus:border-[#111111]"
//                 />
//               </div>

//               {error && <p className="text-xs text-[#C65328]">{error}</p>}

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full py-3 rounded-lg bg-[#111111] hover:bg-black text-white text-sm font-semibold transition-colors disabled:opacity-60"
//               >
//                 {loading ? "Verifying..." : "Verify & Sign in"}
//               </button>

//               <button
//                 type="button"
//                 onClick={() => {
//                   setOtpStep("enter_email");
//                   setOtpCode("");
//                   setError(null);
//                 }}
//                 className="w-full text-xs text-[#666666] hover:text-[#111111] underline"
//               >
//                 Use a different email
//               </button>
//             </form>
//           )
//         ) : (
//           <div className="space-y-4">
//             <div className="grid grid-cols-2 bg-[#F5F5F5] p-1 rounded-lg text-xs font-semibold">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setPasswordMode("login");
//                   setError(null);
//                 }}
//                 className={`py-2 rounded-md transition-colors ${passwordMode === "login"
//                     ? "bg-white text-[#111111] shadow-xs"
//                     : "text-[#666666]"
//                   }`}
//               >
//                 Sign in
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   setPasswordMode("register");
//                   setError(null);
//                 }}
//                 className={`py-2 rounded-md transition-colors ${passwordMode === "register"
//                     ? "bg-white text-[#111111] shadow-xs"
//                     : "text-[#666666]"
//                   }`}
//               >
//                 Create account
//               </button>
//             </div>

//             <form onSubmit={handlePasswordSubmit} className="space-y-3">
//               {passwordMode === "register" && (
//                 <input
//                   type="text"
//                   required
//                   placeholder="Full name"
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   className="w-full px-3.5 py-3 rounded-lg border border-[#D9D9D9] bg-white text-sm outline-none focus:border-[#111111]"
//                 />
//               )}
//               <input
//                 type="email"
//                 required
//                 placeholder="Email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className="w-full px-3.5 py-3 rounded-lg border border-[#D9D9D9] bg-white text-sm outline-none focus:border-[#111111]"
//               />
//               <input
//                 type="password"
//                 required
//                 minLength={6}
//                 placeholder="Password (min 6 characters)"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className="w-full px-3.5 py-3 rounded-lg border border-[#D9D9D9] bg-white text-sm outline-none focus:border-[#111111]"
//               />

//               {error && <p className="text-xs text-[#C65328]">{error}</p>}

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full py-3 rounded-lg bg-[#111111] hover:bg-black text-white text-sm font-semibold transition-colors disabled:opacity-60"
//               >
//                 {loading
//                   ? "Please wait..."
//                   : passwordMode === "login"
//                     ? "Sign in"
//                     : "Create account"}
//               </button>
//             </form>

//             <button
//               type="button"
//               onClick={() => {
//                 setAuthMethod("otp");
//                 setOtpStep("enter_email");
//                 setError(null);
//               }}
//               className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-[#666666] hover:text-[#111111] underline"
//             >
//               <CheckCircle2 className="w-3.5 h-3.5" />
//               Sign in with one-time email code instead
//             </button>
//           </div>
//         )}

//         <div className="pt-4 border-t border-[#E5E5E5] flex items-center justify-between text-xs text-[#666666]">
//           <Link href="/" className="inline-flex items-center gap-1 hover:text-[#111111]">
//             <ArrowLeft className="w-3.5 h-3.5" />
//             Storefront
//           </Link>
//           <Link href="/track-order" className="hover:text-[#111111] underline">
//             Orders lookup
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// }




"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Mail, MapPin, PackageCheck } from "lucide-react";

const OAUTH_ERROR_TEXT: Record<string, string> = {
  google_not_configured: "Google sign-in isn’t available right now. Use your email instead.",
  google_auth_failed: "Google sign-in was cancelled or failed. Please try again.",
  google_token_failed: "Google sign-in couldn’t be completed. Please try again.",
  google_profile_failed: "We couldn’t get a verified email from Google.",
};

// text-base (16px) stops iOS from zooming in when an input is focused
const inputClass =
  "w-full h-12 px-4 rounded-xl border border-[#D8CFC8] bg-white text-base text-[#2A140E] placeholder:text-[#9A8C84] outline-none focus:border-[#8E2416] focus:ring-2 focus:ring-[#8E2416]/25";
const primaryClass =
  "w-full h-12 rounded-xl bg-[#8E2416] hover:bg-[#741C10] text-white text-sm font-semibold transition-colors disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2416]";
const linkClass =
  "w-full min-h-11 text-sm font-medium text-[#8E2416] hover:underline underline-offset-4";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M47 24.5c0-1.6-.1-3.1-.4-4.5H24v9h13c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.5z" />
      <path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export function CustomerAuthClient({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  // Only allow paths on this site, so ?redirect= can't send people elsewhere
  const requested = params.get("redirect") || "";
  const redirectTo = /^\/(?![\/\\])[^\s\\]*$/.test(requested) ? requested : "/account";
  const oauthError = params.get("error");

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
    const data = await post("/api/auth/request-otp", { email }, "Unable to send verification code");
    if (data) {
      setOtpStep("enter_code");
      setInfoMsg(data.message);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (await post("/api/auth/verify-otp", { email, code: otpCode }, "Invalid code")) signedIn();
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      mode: passwordMode,
      name: passwordMode === "register" ? name : undefined,
      email,
      password,
    };
    if (await post("/api/auth/password", body, "Authentication failed")) signedIn();
  }

  function switchMethod(method: "otp" | "password") {
    setAuthMethod(method);
    setError(null);
  }

  const enteringCode = authMethod === "otp" && otpStep === "enter_code";
  const errorMsg = error && (
    <p role="alert" className="rounded-lg bg-[#FDF0EC] px-3 py-2 text-sm text-[#9B2C12]">
      {error}
    </p>
  );
  const emailInput = (
    <input
      type="email"
      required
      autoComplete="email"
      aria-label="Email"
      placeholder="Email address"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      className={inputClass}
    />
  );

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#8E2416] md:items-center md:justify-center md:bg-[#F6F1ED] md:p-8">
      <div className="flex flex-1 flex-col w-full md:flex-none md:max-w-[480px] md:overflow-hidden md:rounded-3xl md:shadow-xl lg:grid lg:grid-cols-2 lg:max-w-[980px]">
        {/* Brand panel: header on phone and tablet, side panel on desktop */}
        <aside className="flex flex-col items-center gap-4 bg-[#8E2416] px-6 py-7 text-white lg:items-start lg:justify-between lg:p-12">
          <Link href="/" aria-label="Kusthi Spice home" className="rounded-2xl bg-white px-4 py-2">
            <img src="/images/kusthi-logo.png" alt="Kusthi Spice" className="h-12 w-auto lg:h-16" />
          </Link>
          <div className="hidden lg:block space-y-6">
            <h2 className="text-4xl font-bold leading-tight">Your spices, from our store to your kitchen.</h2>
            <ul className="space-y-3 text-[#FBE3C0]">
              <li className="flex items-center gap-3"><PackageCheck className="w-5 h-5 text-[#F2B233]" />Live order tracking</li>
              <li className="flex items-center gap-3"><MapPin className="w-5 h-5 text-[#F2B233]" />Saved delivery addresses</li>
            </ul>
          </div>
          <div aria-hidden="true" className="hidden lg:block h-1.5 w-20 rounded-full bg-[#F2B233]" />
        </aside>

        <main className="flex-1 rounded-t-3xl bg-white px-5 pt-7 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-10 md:rounded-none lg:p-12">
          <div className="mx-auto w-full max-w-[400px] space-y-5">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-[#2A140E]">
                {enteringCode ? "Check your email" : "Sign in or create account"}
              </h1>
              <p className="text-sm text-[#6F605A] break-words">
                {enteringCode ? `Enter the code for ${email}` : "Track orders and manage your addresses."}
              </p>
            </div>

            {!enteringCode && (
              <>
                <a
                  href={`/api/auth/google?redirect=${encodeURIComponent(redirectTo)}`}
                  className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#D8CFC8] text-sm font-semibold text-[#2A140E] hover:bg-[#F9F5F2]"
                >
                  <GoogleIcon />
                  Continue with Google
                </a>
                {!googleEnabled && process.env.NODE_ENV === "development" && (
                  <p className="text-center text-xs text-[#6F605A]">
                    Dev: add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env (callback /api/auth/google/callback).
                  </p>
                )}
                <div className="flex items-center gap-3 text-xs text-[#6F605A]">
                  <span className="h-px flex-1 bg-[#E8E0DA]" />
                  or
                  <span className="h-px flex-1 bg-[#E8E0DA]" />
                </div>
              </>
            )}

            {authMethod === "otp" ? (
              otpStep === "enter_email" ? (
                <div className="space-y-2">
                  <form onSubmit={handleRequestOtp} className="space-y-3">
                    {emailInput}
                    {errorMsg}
                    <button type="submit" disabled={loading} className={primaryClass}>
                      {loading ? "Sending code..." : "Email me a code"}
                    </button>
                  </form>
                  <button type="button" onClick={() => switchMethod("password")} className={linkClass}>
                    Use a password instead
                  </button>
                </div>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  {infoMsg && (
                    <p className="flex items-start gap-2 rounded-lg bg-[#E7F5EE] p-3 text-sm text-[#143322]">
                      <Mail className="w-4 h-4 shrink-0 mt-0.5" />
                      {infoMsg}
                    </p>
                  )}
                  <input
                    type="text"
                    required
                    autoFocus
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    aria-label="6-digit code"
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    className={`${inputClass} !h-14 text-center !text-2xl font-bold tracking-[0.4em]`}
                  />
                  {errorMsg}
                  <button type="submit" disabled={loading} className={primaryClass}>
                    {loading ? "Verifying..." : "Verify and sign in"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep("enter_email");
                      setOtpCode("");
                      setError(null);
                    }}
                    className={linkClass}
                  >
                    Use a different email
                  </button>
                </form>
              )
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 rounded-xl bg-[#F6F1ED] p-1 text-sm font-semibold">
                  {(["login", "register"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={passwordMode === mode}
                      onClick={() => {
                        setPasswordMode(mode);
                        setError(null);
                      }}
                      className={`h-10 rounded-lg ${passwordMode === mode ? "bg-white text-[#2A140E] shadow-sm" : "text-[#6F605A]"}`}
                    >
                      {mode === "login" ? "Sign in" : "Create account"}
                    </button>
                  ))}
                </div>
                <form onSubmit={handlePasswordSubmit} className="space-y-3">
                  {passwordMode === "register" && (
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      aria-label="Full name"
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                    />
                  )}
                  {emailInput}
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete={passwordMode === "login" ? "current-password" : "new-password"}
                      aria-label="Password"
                      placeholder="Password (min 6 characters)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#6F605A]"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errorMsg}
                  <button type="submit" disabled={loading} className={primaryClass}>
                    {loading ? "Please wait..." : passwordMode === "login" ? "Sign in" : "Create account"}
                  </button>
                </form>
                <button type="button" onClick={() => switchMethod("otp")} className={linkClass}>
                  Use an email code instead
                </button>
              </div>
            )}

            {/* <div className="flex items-center justify-between border-t border-[#E8E0DA] pt-3 text-sm text-[#6F605A]">
              <Link href="/" className="inline-flex min-h-11 items-center gap-1 hover:text-[#2A140E]">
                <ArrowLeft className="w-4 h-4" />
                Storefront
              </Link>
              <Link href="/track-order" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-[#2A140E]">
                Track an order
              </Link>
            </div> */}
          </div>
        </main>
      </div>
    </div>
  );
}