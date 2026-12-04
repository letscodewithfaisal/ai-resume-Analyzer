
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { supabase } from "~/lib/supabase";

export const meta = () => [
  { title: "NextCV | Login" },
  { name: "description", content: "Log into your NextCV account" },
];

const Auth = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const requestedNext = searchParams.get("next");

  const next =
    requestedNext?.startsWith("/") &&
    !requestedNext.startsWith("//")
      ? requestedNext
      : "/";

  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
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
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;

      setIsAuthenticated(!!session);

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
    setError("");
    setIsLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth?next=${encodeURIComponent(next)}`,
      },
    });

    if (error) {
      setError(error.message);
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setError("");
    setIsLoading(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
    }

    setIsAuthenticated(false);
    setIsLoading(false);
  };

  return (
    <main className="bg-[url('/images/bg-auth.svg')] bg-cover min-h-screen flex items-center justify-center p-4">
      <div className="gradient-border shadow-lg w-full max-w-md">
        <section className="flex flex-col gap-8 bg-white rounded-2xl p-10">

          <div className="flex flex-col items-center gap-2 text-center">
            <h1>Welcome to NextCV</h1>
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
              <button className="auth-button animate-pulse" disabled>
                Please wait...
              </button>
            ) : isAuthenticated ? (
              <button className="auth-button" onClick={handleLogout}>
                Log Out
              </button>
            ) : (
              <button className="auth-button" onClick={handleLogin}>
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
