"use client";

import { type ReactNode, useEffect, useState } from "react";
import { waymateApi } from "@/lib/waymate-api";

export function useSession() {
  const [status, setStatus] = useState<"loading" | "guest" | "member" | "error">("loading");
  useEffect(() => {
    let version = 0;
    async function check() {
      const current = ++version;
      try {
        const session = await waymateApi<{authenticated: boolean}>("/auth/session", {cache: "no-store"});
        if (current === version) {
          if (!session.authenticated) sessionStorage.removeItem("waymate.profile");
          setStatus(session.authenticated ? "member" : "guest");
        }
      } catch {
        if (current === version) setStatus("error");
      }
    }
    void check();
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    return () => {
      version++;
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
    };
  }, []);
  return status;
}

export default function AccountBoundary({ children, route }: { children: ReactNode; route: "signup" | "login" | "trips" }) {
  const status = useSession();
  const onboarding = route === "signup" && status === "member" && sessionStorage.getItem("waymate.profile") === "pending";
  const redirect = route === "trips" && status === "guest" ? "/login"
    : route !== "trips" && status === "member" && !onboarding ? "/trips" : null;
  useEffect(() => {
    if (redirect) window.location.replace(redirect);
  }, [redirect]);
  if (status === "error") return <main className="auth-page"><p role="alert">Couldn’t load your account.</p><button onClick={() => location.reload()}>Try again</button></main>;
  if (status === "loading" || redirect) return <main className="auth-page"><p role="status">Loading account…</p></main>;
  return children;
}
