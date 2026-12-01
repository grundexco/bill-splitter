"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";

type Mode = "login" | "signup";

/** Only allow redirects back into this app (e.g. "/history"), never to another site. */
function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const { loading, session } = useSession();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in (or just signed in): go where the user was headed.
  useEffect(() => {
    if (session) router.replace(next);
  }, [session, next, router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
      } else if (!data.session) {
        // Supabase only skips this when "Confirm email" is turned off for the project.
        setError(
          "Account created, but Supabase is still asking for email confirmation. " +
            'Turn off "Confirm email" in Supabase → Authentication → Sign In / Providers, then log in.',
        );
      }
    }
    setBusy(false);
  }

  if (!supabase) {
    return (
      <p className="notice">
        Login isn&apos;t set up yet. Add your Supabase URL and publishable key to <code>.env.local</code> (see
        README), then restart the app.
      </p>
    );
  }

  if (loading || session) return <p className="muted">Checking your sign-in…</p>;

  const isLogin = mode === "login";

  return (
    <form className="card auth-card" onSubmit={submit}>
      <div className="tabs" role="tablist" aria-label="Log in or create an account">
        <button type="button" role="tab" aria-selected={isLogin} className={isLogin ? "active" : ""} onClick={() => { setMode("login"); setError(null); }}>
          Log in
        </button>
        <button type="button" role="tab" aria-selected={!isLogin} className={!isLogin ? "active" : ""} onClick={() => { setMode("signup"); setError(null); }}>
          Create account
        </button>
      </div>

      <label className="field">
        <span className="label">Email</span>
        <input className="text-input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>

      <label className="field">
        <span className="label">Password</span>
        <input
          className="text-input"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          minLength={6}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {!isLogin && <span className="muted small">At least 6 characters.</span>}
      </label>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="primary-button" disabled={busy}>
        {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="page narrow">
      <header className="masthead">
        <h1>Log in</h1>
        <p>Use your email and password. New here? Create an account — no email confirmation needed.</p>
      </header>
      {/* useSearchParams needs a Suspense boundary so the page can still be pre-rendered. */}
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
