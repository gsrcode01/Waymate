"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { waymateApi, WaymateApiError } from "@/lib/waymate-api";

type AccountResponse = { user: { profile: { displayName: string }; identityStatus: string } };

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await waymateApi<AccountResponse>("/auth/login/password", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      setName(result.user.profile.displayName);
    } catch (caught) {
      setError(caught instanceof WaymateApiError ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-topbar">
        <Link className="brand" href="/" aria-label="Waymate home"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span>waymate</span></Link>
        <span>New to Waymate? <Link href="/signup">Create an account</Link></span>
      </div>
      <section className="auth-card login-card">
        {name ? <div className="signup-complete">
          <span className="complete-mark" aria-hidden="true">✓</span>
          <span className="eyebrow section-eyebrow">SIGNED IN</span>
          <h1 className="auth-title">Good to see<br /><em>you, {name}.</em></h1>
          <p className="auth-intro">Your Waymate session is active. Create a route manifest or manage your planned journeys.</p>
          <Link className="button button-primary auth-submit" href="/trips">Go to my trips</Link>
        </div> : <>
          <span className="eyebrow section-eyebrow">WELCOME BACK</span>
          <h1 className="auth-title">Pick up<br /><em>where you left off.</em></h1>
          <p className="auth-intro">Sign in to continue to your Waymate profile.</p>
          <form className="auth-form" onSubmit={login}>
            <label>Email address<input autoComplete="email" type="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
            <label>Password<input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" /></label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          </form>
        </>}
      </section>
      <p className="auth-footer">Waymate is for adults 18 and over · <Link href="/#trust">Trust &amp; privacy</Link></p>
    </main>
  );
}
