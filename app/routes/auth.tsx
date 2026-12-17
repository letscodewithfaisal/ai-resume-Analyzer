
import { useEffect, useState, type FormEvent } from "react";
import { redirect, useLocation, useNavigate } from "react-router";
import type { Route } from "./+types/auth";
import { supabase } from "~/lib/supabase";
import { createSupabaseServerClient } from "~/lib/supabase.server";

type AuthMode = "login" | "signup" | "verify" | "forgot" | "reset";

export const meta = () => [
  { title: "HammerCV | Account Access" },
  {
    name: "description",
    content: "Sign in or create your HammerCV account.",
  },
];

function getSafeNextPath(value: string | null): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return "/";
  }

  try {
    const baseUrl = "https://hammercv.local";
    const target = new URL(value, baseUrl);

    if (target.origin !== baseUrl) {
      return "/";
    }

    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/";
  }
}

// Handles Google OAuth and password-recovery callbacks on the server.
export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  if (!code) {
    return null;
  }

  const { supabase: serverSupabase, headers } =
    createSupabaseServerClient(request);

  const { error } =
    await serverSupabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Authentication callback failed:", error.message);

    return redirect(
      "/auth?error=callback_failed",
      { headers },
    );
  }

  // Keep password recovery users on the password-reset screen.
  if (url.searchParams.get("type") === "recovery") {
    return redirect("/auth?mode=reset", { headers });
  }

  const nextPath = getSafeNextPath(
    url.searchParams.get("next"),
  );

  return redirect(nextPath, { headers });
}

const Auth = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const next = getSafeNextPath(searchParams.get("next"));

  const requestedMode = searchParams.get("mode");

  const [mode, setMode] = useState<AuthMode>(() => {
    if (requestedMode === "reset") return "reset";
    return location.pathname === "/signup" ? "signup" : "login";
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
if (params.get("mode") === "reset") {
  setMode("reset");
} else if (params.get("mode") === "forgot") {
  setMode("forgot");
} else if (location.pathname === "/signup") {
  setMode("signup");
} else if (
  location.pathname === "/login" ||
  location.pathname === "/auth"
) {
  setMode("login");
}

    if (params.get("error") === "callback_failed") {
      setError(
        "Authentication could not be completed. Please try again.",
      );
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("reset");
        setError("");
        setMessage("Choose a new password for your account.");
        return;
      }

      if (session && event !== "INITIAL_SESSION") {
        navigate(next, { replace: true });
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, next]);

  const clearFeedback = () => {
    setError("");
    setMessage("");
  };

  const getErrorMessage = (err: unknown) => {
    return err instanceof Error
      ? err.message
      : "Something went wrong. Please try again.";
  };

  const handleSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const normalizedEmail = email.trim().toLowerCase();

      const { data, error: signupError } =
        await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              full_name: name.trim(),
            },
          },
        });

      if (signupError) throw signupError;

      if (data.session) {
        navigate(next, { replace: true });
        return;
      }

      setEmail(normalizedEmail);
      setPassword("");
      setConfirmPassword("");
      setOtp("");
      setMode("verify");
      setMessage(
        "We've sent a verification code to your email address. Enter the six-digit code to activate your account.",
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the six-digit verification code.");
      return;
    }

    try {
      setLoading(true);

      const { data, error: verifyError } =
        await supabase.auth.verifyOtp({
          email: email.trim().toLowerCase(),
          token: otp,
          type: "signup",
        });

      if (verifyError) throw verifyError;

      if (data.session) {
        navigate(next, { replace: true });
      } else {
        setMode("login");
        setMessage(
          "Your email has been verified. You can now log in.",
        );
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    clearFeedback();

    try {
      setLoading(true);

      const { error: resendError } =
        await supabase.auth.resend({
          type: "signup",
          email: email.trim().toLowerCase(),
        });

      if (resendError) throw resendError;

      setMessage("A new verification code has been sent to your email.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    try {
      setLoading(true);

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) throw loginError;

      navigate(next, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    clearFeedback();

    try {
      setLoading(true);

      const callbackUrl = new URL("/auth", window.location.origin);
      callbackUrl.searchParams.set("next", next);

      const { data, error: oauthError } =
        await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: callbackUrl.toString(),
          },
        });

      if (oauthError) throw oauthError;

      if (!data.url) {
        throw new Error(
          "Google login URL was not generated. Check your Supabase Google provider configuration.",
        );
      }

      window.location.assign(data.url);
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  const handleForgotPassword = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    clearFeedback();

    try {
      setLoading(true);

      const redirectTo = new URL("/auth?mode=reset", window.location.origin);

      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          {
            redirectTo: redirectTo.toString(),
          },
        );

      if (resetError) throw resetError;

      setMessage(
        "If an account exists for this email, a password-reset link has been sent.",
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    clearFeedback();

    if (password.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const { error: updateError } =
        await supabase.auth.updateUser({ password });

      if (updateError) throw updateError;

      setPassword("");
      setConfirmPassword("");
      setMode("login");
      setMessage("Your password has been updated. Please log in.");
      navigate("/login", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode: AuthMode) => {
    clearFeedback();
    setPassword("");
    setConfirmPassword("");
    setOtp("");
    setMode(newMode);

    if (newMode === "signup") {
      navigate("/signup", { replace: true });
    } else if (newMode === "login") {
      navigate("/login", { replace: true });
    } else if (newMode === "forgot") {
      navigate("/auth?mode=forgot", { replace: true });
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200";

  const primaryButtonClass =
    "w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 font-semibold text-white shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60";

  const isSignup = mode === "signup";
  const isLogin = mode === "login";
  const isVerify = mode === "verify";
  const isForgot = mode === "forgot";
  const isReset = mode === "reset";

  let heading = "Welcome back to HammerCV";
  let subtitle = "Log in to continue your career journey.";

  if (isSignup) {
    heading = "Create your HammerCV account";
    subtitle = "Start building a stronger career profile.";
  } else if (isVerify) {
    heading = "Verify your email";
    subtitle = `Enter the six-digit code sent to ${email}.`;
  } else if (isForgot) {
    heading = "Forgot your password?";
    subtitle = "We'll send you a link to reset your password.";
  } else if (isReset) {
    heading = "Create a new password";
    subtitle = "Choose a secure password for your account.";
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[url('/images/bg-auth.svg')] bg-cover bg-center p-4">
      <div className="gradient-border w-full max-w-md shadow-2xl">
        <section className="flex flex-col gap-6 rounded-2xl bg-white p-6 sm:p-9">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold text-gray-900">
              {heading}
            </h1>
            <p className="text-sm text-gray-500">{subtitle}</p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <p className="font-semibold">Something went wrong</p>
              <p className="mt-1 wrap-break-words">{error}</p>
            </div>
          )}

          {message && (
            <div
              role="status"
              className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
            >
              {message}
            </div>
          )}

          {isSignup && (
            <form onSubmit={handleSignup} className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Full name
                </label>
                <input
                  className={inputClass}
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  maxLength={100}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <input
                  className={inputClass}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    className={`${inputClass} pr-20`}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-violet-700"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    className={`${inputClass} pr-20`}
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-violet-700"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                className={primaryButtonClass}
                type="submit"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}

          {isVerify && (
            <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Six-digit verification code
                </label>
                <input
                  className={`${inputClass} text-center text-xl tracking-[0.4em]`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="000000"
                  value={otp}
                  onChange={(event) =>
                    setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  maxLength={6}
                  required
                />
              </div>

              <button
                className={primaryButtonClass}
                type="submit"
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify email"}
              </button>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading}
                className="text-sm font-semibold text-violet-700 hover:text-fuchsia-700 disabled:opacity-50"
              >
                Resend verification code
              </button>

              <button
                type="button"
                onClick={() => switchMode("signup")}
                className="text-sm text-gray-500 hover:text-gray-800"
              >
                Back to sign up
              </button>
            </form>
          )}

          {isLogin && (
            <>
              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Email address
                  </label>
                  <input
                    className={inputClass}
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      className={`${inputClass} pr-20`}
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-violet-700"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-sm font-semibold text-violet-700 hover:text-fuchsia-700"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  className={primaryButtonClass}
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Logging in..." : "Log in"}
                </button>
              </form>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-gray-200" />
                <span className="text-xs text-gray-400">OR</span>
                <div className="h-px flex-1 bg-gray-200" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full rounded-xl border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
              >
                Continue with Google
              </button>
            </>
          )}

          {isForgot && (
            <form
              onSubmit={handleForgotPassword}
              className="flex flex-col gap-4"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <input
                  className={inputClass}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <button
                className={primaryButtonClass}
                type="submit"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send reset link"}
              </button>

              <button
                type="button"
                onClick={() => switchMode("login")}
                className="text-sm font-semibold text-violet-700"
              >
                Back to login
              </button>
            </form>
          )}

          {isReset && (
            <form
              onSubmit={handleUpdatePassword}
              className="flex flex-col gap-4"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  New password
                </label>
                <div className="relative">
                  <input
                    className={`${inputClass} pr-20`}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-violet-700"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Confirm new password
                </label>
                <div className="relative">
                  <input
                    className={`${inputClass} pr-20`}
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter your new password again"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-violet-700"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                className={primaryButtonClass}
                type="submit"
                disabled={loading}
              >
                {loading ? "Updating password..." : "Update password"}
              </button>
            </form>
          )}

          {(isSignup || isVerify || isForgot || isReset) && (
            <div className="text-center text-sm text-gray-500">
              {isSignup && (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="font-semibold text-violet-700 hover:text-fuchsia-700"
                  >
                    Log in
                  </button>
                </>
              )}

              {isForgot && null}
            </div>
          )}

          {isLogin && (
            <p className="text-center text-sm text-gray-500">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className="font-semibold text-violet-700 hover:text-fuchsia-700"
              >
                Sign up
              </button>
            </p>
          )}

          <p className="text-center text-xs text-gray-400">
            Secure authentication powered by Supabase.
          </p>
        </section>
      </div>
    </main>
  );
};

export default Auth;
