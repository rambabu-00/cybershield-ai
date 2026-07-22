import { useState, type FormEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import ErrorAlert from "@/components/ErrorAlert";

export default function Login() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/analyzer";

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = mode === "signin" ? await signIn(email, password) : await signUp(email, password);

    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (mode === "signup") {
      setSignupSuccess(true);
    } else {
      navigate(redirectTo, { replace: true });
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-12">
      <div className="rounded-xl border border-base-700 bg-base-850 p-8">
        <h1 className="mb-1 font-display text-2xl font-bold text-ink-100">
          {mode === "signin" ? "Sign in" : "Create an account"}
        </h1>
        <p className="mb-6 text-sm text-ink-300">
          {mode === "signin" ? "Access your scan history and run new analyses." : "Sign up to start analyzing emails."}
        </p>

        {signupSuccess ? (
          <div className="rounded-md border border-trust/30 bg-trust-dim/20 p-4 text-sm text-ink-100">
            Account created. Check your email to confirm your address, then sign in.
            <button
              onClick={() => {
                setMode("signin");
                setSignupSuccess(false);
              }}
              className="mt-3 block text-trust hover:underline"
            >
              Back to sign in
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

            <div>
              <label htmlFor="email" className="mb-1.5 block font-mono text-xs uppercase tracking-wide text-ink-500">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-base-700 bg-base-900 px-3.5 py-2.5 text-sm text-ink-100 focus:outline-none focus:ring-1 focus:ring-trust"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block font-mono text-xs uppercase tracking-wide text-ink-500">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-base-700 bg-base-900 px-3.5 py-2.5 text-sm text-ink-100 focus:outline-none focus:ring-1 focus:ring-trust"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-trust px-6 py-2.5 font-medium text-base-950 transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Sign up"}
            </button>
          </form>
        )}

        {!signupSuccess && (
          <p className="mt-5 text-center text-sm text-ink-500">
            {mode === "signin" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="text-trust hover:underline"
            >
              {mode === "signin" ? "Sign up" : "Sign in"}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
