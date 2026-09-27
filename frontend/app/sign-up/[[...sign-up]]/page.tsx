"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Logo from "../../../components/Logo";
import { useSignUp, useAuth } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { User } from "lucide-react";

export default function SignUpPage() {
  const { isSignedIn, isLoaded: isAuthLoaded } = useAuth();
  const { isLoaded: isSignUpLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const redirectUrl = searchParams.get("redirect_url") || "/dashboard";

  useEffect(() => {
    if (isAuthLoaded && isSignedIn) {
      router.push(redirectUrl);
    }
  }, [isAuthLoaded, isSignedIn, router, redirectUrl]);

  const persistUsername = () => {
    if (username.trim()) {
      localStorage.setItem("gravityrank_user_name", username.trim());
      window.dispatchEvent(new Event("profile-updated"));
    }
  };

  const signUpWithGoogle = async () => {
    if (!isSignUpLoaded || !signUp) return;
    persistUsername();
    setLoading(true);
    setError("");
    try {
      await signUp.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "/sso-callback",
        redirectUrlComplete: redirectUrl,
      });
    } catch (err: any) {
      setError(err.errors?.[0]?.message || "Failed to sign up with Google");
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignUpLoaded || !signUp || !email || !password) return;
    persistUsername();
    setLoading(true);
    setError("");

    try {
      await signUp.create({
        emailAddress: email,
        password: password,
        firstName: username.trim() || undefined,
      });

      // Send verification code to user email
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
      setLoading(false);
    } catch (err: any) {
      const msg = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || "Failed to create account. Please try again.";
      setError(msg);
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignUpLoaded || !signUp || !code) return;
    persistUsername();
    setLoading(true);
    setError("");

    try {
      const res = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (res.status === "complete") {
        await setActive({ session: res.createdSessionId });
        router.push(redirectUrl);
      } else {
        setError("Verification was not completed. Please try again.");
        setLoading(false);
      }
    } catch (err: any) {
      const msg = err.errors?.[0]?.longMessage || err.errors?.[0]?.message || "Invalid verification code.";
      setError(msg);
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-sky-100 via-sky-50 to-white text-slate-800 flex flex-col items-center justify-center p-4 sm:p-6 selection:bg-emerald-200">
      {/* Geometric Dotted Grid Background */}
      <div
        className="absolute inset-0 opacity-[0.15] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle, #1e293b 1.2px, transparent 1.2px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* Ambient Atmospheric Glow Orbs from Hero */}
      <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-indigo-300/30 blur-3xl pointer-events-none" />
      <div className="absolute top-40 right-0 w-[380px] h-[380px] rounded-full bg-emerald-300/30 blur-3xl pointer-events-none" />
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full bg-orange-200/30 blur-3xl pointer-events-none" />

      {/* Top Brand Logo */}
      <div className="relative z-10 mb-6">
        <Link href="/" className="hover:opacity-90 transition-opacity">
          <Logo size={20} />
        </Link>
      </div>

      {/* Single Pristine White Card */}
      <div className="relative z-10 w-full max-w-[440px]">
        <div className="bg-white rounded-[2rem] sm:rounded-[2.25rem] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.08),0_0_1px_1px_rgba(0,0,0,0.03)] border border-slate-100 p-8 sm:p-10">
          
          {/* Header */}
          <h1 className="text-[28px] sm:text-[30px] font-serif font-normal text-slate-800 text-center tracking-tight">
            Create an Account
          </h1>
          <p className="text-sm text-slate-500 text-center mt-1.5 font-normal">
            Start tracking and growing your AI visibility
          </p>

          {!pendingVerification ? (
            <>
              {/* Google SSO Button */}
              <button
                type="button"
                onClick={signUpWithGoogle}
                disabled={loading}
                className="mt-7 w-full flex items-center justify-center gap-3 border border-slate-200/90 rounded-full py-3.5 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50/90 hover:border-slate-300 transition-all bg-white shadow-none active:scale-[0.99] disabled:opacity-50"
              >
                <svg width="18" height="18" viewBox="0 0 18 18">
                  <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62z" />
                  <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.96v2.33A9 9 0 0 0 9 18z" />
                  <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.03l2.99-2.33z" />
                  <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.46 3.44 1.35l2.58-2.58C13.46.9 11.43 0 9 0A9 9 0 0 0 .96 4.97l2.99 2.33C4.66 5.17 6.65 3.58 9 3.58z" />
                </svg>
                Continue with Google
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="h-px bg-slate-100 flex-1" />
                <span className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">or</span>
                <div className="h-px bg-slate-100 flex-1" />
              </div>

              {/* Sign Up Form */}
              <form onSubmit={handleSignUpSubmit} className="space-y-4">
                {/* Username Input */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase flex items-center gap-1">
                      <User size={12} className="text-slate-400" /> USERNAME
                    </label>
                    <span className="text-[10px] text-slate-400 font-normal">
                      Can be shared by anyone
                    </span>
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your display name (e.g. Alex)"
                    disabled={loading}
                    className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase mb-2 block">
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    disabled={loading}
                    className="w-full border border-slate-200 rounded-2xl px-4 py-3.5 text-sm text-slate-800 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase mb-2 block">
                    PASSWORD
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password (min 8 chars)"
                    required
                    disabled={loading}
                    className="w-full border border-slate-200 rounded-2xl px-4 py-3.5 text-sm text-slate-800 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-none"
                  />
                </div>

                {error && (
                  <p className="text-rose-500 text-xs font-medium">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 w-full flex items-center justify-center gap-1.5 bg-[#00875a] hover:bg-[#00754e] active:scale-[0.99] transition-all text-white font-medium rounded-2xl py-3.5 shadow-lg shadow-emerald-700/20 text-sm disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      Create Account
                      <span className="text-base font-normal">↗</span>
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleVerifyCode} className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  ENTER VERIFICATION CODE
                </label>
                <button
                  type="button"
                  onClick={() => { setPendingVerification(false); setError(""); }}
                  className="text-[11px] text-emerald-600 font-medium hover:underline"
                >
                  Edit email
                </button>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                We sent a 6-digit confirmation code to <span className="font-semibold text-slate-700">{email}</span>.
              </p>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
                required
                autoFocus
                disabled={loading}
                className="w-full border border-slate-200 rounded-2xl px-4 py-3.5 text-center text-sm font-mono tracking-widest text-slate-800 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-none"
              />
              {error && (
                <p className="mt-2 text-rose-500 text-xs font-medium">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="mt-6 w-full flex items-center justify-center gap-1.5 bg-[#00875a] hover:bg-[#00754e] active:scale-[0.99] transition-all text-white font-medium rounded-2xl py-3.5 shadow-lg shadow-emerald-700/20 text-sm disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Verify & Finish
                    <span className="text-base font-normal">↗</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Card Footer Link */}
          <p className="text-center text-sm text-slate-500 mt-7">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="text-emerald-600 font-medium hover:text-emerald-700 transition-colors"
            >
              Log in
            </Link>
          </p>
        </div>

        {/* Secured by Clerk below card */}
        <p className="text-center text-xs text-slate-400 mt-5">
          Secured by <span className="font-semibold text-slate-600">Clerk</span>
        </p>
      </div>
    </div>
  );
}
