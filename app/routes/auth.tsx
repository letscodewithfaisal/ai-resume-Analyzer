
import { useEffect, useState } from "react";
import { redirect, useLocation, useNavigate } from "react-router";
import type { Route } from "./+types/auth";
import { supabase } from "~/lib/supabase";
import { createSupabaseServerClient } from "~/lib/supabase.server";

export const meta = () => [
  { title: "HammerCV | Login" },
  { name: "description", content: "Log into your HammerCV account" },
];

// Validate the destination to prevent external redirects.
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

// Server-side Google OAuth callback.
export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  // No authorization code means this is a normal login page visit.
  if (!code) {
    return null;
  }

  const { supabase: serverSupabase, headers } =
    createSupabaseServerClient(request);

  // Exchange the authorization code for a cookie-based session.
  const { error } =
    await serverSupabase.auth.exchangeCodeForSession(code);

  const nextPath = getSafeNextPath(
    url.searchParams.get("next"),
  );

  if (error) {
    console.error("OAuth callback failed:", error.message);

    const params = new URLSearchParams({
      error: "oauth_callback_failed",
      next: nextPath,
    });

    return redirect(`/auth?${params.toString()}`, {
      headers,
    });
  }

  // Preserve session cookies while redirecting.
  return redirect(nextPath, {
    headers,
  });
}

const Auth = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const requestedNext = searchParams.get("next");
  const next = getSafeNextPath(requestedNext);

  useEffect(() => {
    if (searchParams.get("error") === "oauth_callback_failed") {
      setError(
        "Google login could not be completed. Please try again.",
      );
    }
  }, [location.search]);

  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!isMounted) return;

        if (error) {
          setError(error.message);
        }

        const session = data.session;

        setIsAuthenticated(!!session);
        setIsLoading(false);

        if (session) {
          navigate(next, { replace: true });
        }
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to check your login session.",
        );

        setIsLoading(false);
      }
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;

      setIsAuthenticated(!!session);
      setIsLoading(false);

      if (session) {
        navigate(next, { replace: true });
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [navigate, next]);

  const handleLogin = async () => {
    try {
      setError("");
      setIsLoading(true);

      const { data, error } =
        await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/auth?next=${encodeURIComponent(next)}`,
          },
        });

      if (error) {
        throw error;
      }

      if (!data.url) {
        throw new Error(
          "Google login URL was not generated. Please check your Supabase Google provider configuration.",
        );
      }

      window.location.assign(data.url);
    } catch (err) {
      console.error("Google login error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );

      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setError("");
      setIsLoading(true);

      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setIsAuthenticated(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to log out.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="bg-[url('/images/bg-auth.svg')] bg-cover min-h-screen flex items-center justify-center p-4">
      <div className="gradient-border shadow-lg w-full max-w-md">
        <section className="flex flex-col gap-8 bg-white rounded-2xl p-10">
          <div className="flex flex-col items-center gap-2 text-center">
            <h1>Welcome to HammerCV</h1>
            <h2>Log in to continue your job journey</h2>
          </div>

          {error && (
            <div className="bg-red-100 text-red-700 p-4 rounded-lg text-sm">
              <p className="font-semibold">Login failed</p>
              <p>{error}</p>
            </div>
          )}

          <div>
            {isLoading ? (
              <button
                type="button"
                className="auth-button animate-pulse"
                disabled
              >
                Please wait...
              </button>
            ) : isAuthenticated ? (
              <button
                type="button"
                className="auth-button"
                onClick={handleLogout}
              >
                Log Out
              </button>
            ) : (
              <button
                type="button"
                className="auth-button"
                onClick={handleLogin}
              >
                Continue with Google
              </button>
            )}
          </div>

          <p className="text-center text-sm text-gray-500">
            Secure authentication powered by Supabase.
          </p>
        </section>
      </div>
    </main>
  );
};

export default Auth;
