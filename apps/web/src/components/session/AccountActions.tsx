"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "./AccountBoundary";
import { waymateApi } from "@/lib/waymate-api";

export default function AccountActions({ onTrips = false }) {
  const status = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    setBusy(true);
    try {
      await waymateApi("/auth/logout", { method: "POST" });
      sessionStorage.removeItem("waymate.profile");
      window.location.replace("/");
    } catch {
      setError("Couldn’t log out. Please try again.");
      setBusy(false);
    }
  }
  if (status === "loading") return <span role="status">Loading account…</span>;
  if (status === "error") return <button onClick={() => location.reload()}>Retry account check</button>;
  return <div className="header-actions">
    {status === "guest" ? <>
      <Link className="header-login" href="/login">Log in</Link>
      <Link className="header-cta" href="/signup">Sign up</Link>
    </> : <>
      {!onTrips && <Link className="header-cta" href="/trips">My trips</Link>}
      <button className="header-login" disabled={busy} onClick={logout}>{busy ? "Logging out…" : "Log out"}</button>
      {error && <span role="alert">{error}</span>}
    </>}
  </div>;
}
