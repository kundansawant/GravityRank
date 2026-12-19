import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import StudioShell from "../components/StudioShell";
import { useSignUp, useAuth } from "@clerk/clerk-react";
import { User } from "lucide-react";
import { safeInternalRedirect, signInHref } from "../lib/authRedirect";

export default function SignUpPage() {
  const { isSignedIn, isLoaded: isAuthLoaded } = useAuth();
  const { isLoaded: isSignUpLoaded, signUp, setActive } = useSignUp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const redirectUrl = safeInternalRedirect(searchParams.get("redirect_url"));

  useEffect(() => {
    if (isAuthLoaded && isSignedIn) {
      navigate(redirectUrl);
    }
  }, [isAuthLoaded, isSignedIn, navigate, redirectUrl]);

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
        navigate(redirectUrl);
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
    <StudioShell allowScroll={true}>
      <div className="hero" style={{ paddingTop: "16px", paddingBottom: "16px" }}>
        <div className="relative z-10 w-full max-w-[400px] text-left">
          <div className="bg-black/45 backdrop-blur-xl rounded-[24px] shadow-2xl border border-white/20 p-5 sm:p-6 text-white">
          
          {/* Header */}
          <h1 className="text-[22px] sm:text-[24px] font-semibold text-white text-center tracking-tight">
            Create an Account
          </h1>
          <p className="text-xs text-zinc-300 text-center mt-1 font-normal">
            Start tracking and growing your AI visibility
          </p>

          {!pendingVerification ? (
            <>
              {/* Google SSO Button */}
              <button
                type="button"
                onClick={signUpWithGoogle}
                disabled={loading}
                className="mt-4 w-full flex items-center justify-center gap-2.5 rounded-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-black hover:bg-zinc-200 transition-all bg-white active:scale-[0.99] disabled:opacity-50"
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
              <div className="flex items-center gap-3 my-3.5">
                <div className="h-px bg-white/15 flex-1" />
                <span className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase">or</span>
                <div className="h-px bg-white/15 flex-1" />
              </div>

              {/* Sign Up Form */}
              <form onSubmit={handleSignUpSubmit} className="space-y-2.5">
                {/* Username Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="signup-username" className="text-[10px] font-semibold tracking-wider text-zinc-300 uppercase flex items-center gap-1">
                      <User size={11} className="text-zinc-400" /> USERNAME
                    </label>
                    <span className="text-[10px] text-zinc-400 font-normal">
                      Can be shared by anyone
                    </span>
                  </div>
                  <input
                    id="signup-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your display name (e.g. Alex)"
                    disabled={loading}
                    className="min-h-11 w-full border border-white/15 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-zinc-400 bg-white/10 focus:outline-none focus:border-white/50 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="signup-email" className="text-[10px] font-semibold tracking-wider text-zinc-300 uppercase mb-1 block">
                    EMAIL ADDRESS
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    disabled={loading}
                    className="min-h-11 w-full border border-white/15 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-zinc-400 bg-white/10 focus:outline-none focus:border-white/50 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="signup-password" className="text-[10px] font-semibold tracking-wider text-zinc-300 uppercase mb-1 block">
                    PASSWORD
                  </label>
                  <input
                    id="signup-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password (min 8 chars)"
                    required
                    disabled={loading}
                    className="min-h-11 w-full border border-white/15 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder:text-zinc-400 bg-white/10 focus:outline-none focus:border-white/50 transition-all"
                  />
                </div>

                {error && (
                  <p className="text-rose-400 text-xs font-medium">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 min-h-11 w-full flex items-center justify-center gap-1.5 bg-white hover:bg-zinc-200 active:scale-[0.99] transition-all text-black font-semibold rounded-full py-2.5 text-xs sm:text-sm disabled:opacity-50"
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
            <form onSubmit={handleVerifyCode} className="mt-4 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="signup-code" className="text-[10px] font-semibold tracking-wider text-zinc-300 uppercase">
                  ENTER VERIFICATION CODE
                </label>
                <button
                  type="button"
                  onClick={() => { setPendingVerification(false); setError(""); }}
                  className="inline-flex min-h-11 items-center px-2 text-[10px] text-zinc-400 hover:text-white transition-colors"
                >
                  Edit email
                </button>
              </div>
              <p className="text-xs text-zinc-400 mb-2">
                We sent a 6-digit confirmation code to <span className="font-semibold text-white">{email}</span>.
              </p>
              <input
                id="signup-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
                required
                autoFocus
                disabled={loading}
                className="min-h-11 w-full border border-white/15 rounded-xl px-4 py-2.5 text-center text-sm font-mono tracking-widest text-white placeholder:text-zinc-500 bg-white/10 focus:outline-none focus:border-white/50 transition-all shadow-none"
              />
              {error && (
                <p className="mt-1 text-rose-400 text-xs font-medium">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="mt-3 min-h-11 w-full flex items-center justify-center gap-1.5 bg-white hover:bg-zinc-200 active:scale-[0.99] transition-all text-black font-semibold rounded-full py-2.5 text-xs sm:text-sm disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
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
          <p className="text-center text-xs text-zinc-300 mt-4">
            Already have an account?{" "}
            <Link
              to={signInHref(redirectUrl)}
              className="inline-flex min-h-11 items-center px-2 text-white font-semibold hover:underline transition-colors"
            >
              Log in
            </Link>
          </p>
        </div>

        {/* Secured by Clerk below card */}
        <p className="text-center text-[11px] text-zinc-400 mt-2.5">
          Secured by <span className="font-semibold text-white">Clerk</span>
        </p>
        </div>
      </div>
    </StudioShell>
  );
}
