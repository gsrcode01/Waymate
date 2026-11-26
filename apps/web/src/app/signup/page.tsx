"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { waymateApi, WaymateApiError } from "@/lib/waymate-api";

type SignupResponse = { signupId: string; maskedPhone: string; expiresAt: string; developmentCode?: string };
type AccountResponse = { user: { profile: { displayName: string }; identityStatus: string } };

function messageFrom(error: unknown) {
  return error instanceof WaymateApiError ? error.message : "Something went wrong. Please try again.";
}

function csvValues(value: string) {
  return value.split(",").map((entry) => entry.trim()).filter(Boolean);
}

export default function SignupPage() {
  const [step, setStep] = useState<"details" | "otp" | "profile" | "complete">("details");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [adultEligible, setAdultEligible] = useState(false);
  const [signupId, setSignupId] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [developmentCode, setDevelopmentCode] = useState("");
  const [languages, setLanguages] = useState("");
  const [interests, setInterests] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [completeName, setCompleteName] = useState("");

  async function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Your passwords don’t match.");
      return;
    }
    setBusy(true);
    try {
      const result = await waymateApi<SignupResponse>("/auth/signup/email", {
        method: "POST",
        body: JSON.stringify({ displayName, email, phoneNumber, password, adultEligible })
      });
      setSignupId(result.signupId);
      setMaskedPhone(result.maskedPhone);
      setDevelopmentCode(result.developmentCode ?? "");
      setStep("otp");
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(false);
    }
  }

  async function verifyPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await waymateApi<AccountResponse>("/auth/signup/phone-otp/verify", {
        method: "POST",
        body: JSON.stringify({ signupId, code: otp })
      });
      setStep("profile");
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    setError("");
    setBusy(true);
    try {
      const result = await waymateApi<SignupResponse>("/auth/signup/phone-otp", {
        method: "POST",
        body: JSON.stringify({ signupId })
      });
      setDevelopmentCode(result.developmentCode ?? "");
      setOtp("");
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await waymateApi<AccountResponse>("/me", {
        method: "PATCH",
        body: JSON.stringify({
          languages: csvValues(languages),
          interests: csvValues(interests),
          bio
        })
      });
      setCompleteName(result.user.profile.displayName);
      setStep("complete");
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-topbar">
        <Link className="brand" href="/" aria-label="Waymate home"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span>waymate</span></Link>
        <span>Already have an account? <Link href="/login">Log in</Link></span>
      </div>

      <section className="auth-card">
        <div className="auth-progress" aria-label={`Signup step ${step}`}>
          {(["details", "otp", "profile", "complete"] as const).map((item, index) => (
            <span key={item} className={step === item ? "current" : (["details", "otp", "profile", "complete"].indexOf(step) > index ? "done" : "")} />
          ))}
        </div>

        {step === "details" && <>
          <span className="eyebrow section-eyebrow">START YOUR WAYMATE PROFILE</span>
          <h1 className="auth-title">A good journey<br />starts with <em>hello.</em></h1>
          <p className="auth-intro">Create your account to start finding people whose plans overlap with yours.</p>
          <form className="auth-form" onSubmit={submitDetails}>
            <label>Your name<input autoComplete="name" maxLength={60} required value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="How should we call you?" /></label>
            <label>Email address<input autoComplete="email" type="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
            <label>Phone number <span className="label-hint">Include your country code</span><input autoComplete="tel" type="tel" inputMode="tel" required value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} placeholder="+91 98765 43210" /></label>
            <div className="auth-fields-two">
              <label>Password<input autoComplete="new-password" type="password" minLength={12} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 12 characters" /></label>
              <label>Confirm password<input autoComplete="new-password" type="password" minLength={12} maxLength={128} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter it again" /></label>
            </div>
            <label className="auth-consent"><input type="checkbox" checked={adultEligible} onChange={(event) => setAdultEligible(event.target.checked)} required /><span>I confirm that I am 18 years of age or older.</span></label>
            <p className="privacy-hint">We record your age eligibility confirmation, not your date of birth. Phone verification confirms control of your number.</p>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Creating your account…" : "Continue to phone verification"}</button>
          </form>
        </>}

        {step === "otp" && <>
          <span className="eyebrow section-eyebrow">PHONE VERIFICATION</span>
          <h1 className="auth-title">One quick<br /><em>check-in.</em></h1>
          <p className="auth-intro">Enter the six-digit code sent to {maskedPhone || "your phone"}. The code is valid for 10 minutes.</p>
          {developmentCode && <p className="dev-code"><strong>Local development code</strong><span>{developmentCode}</span><small>This code is shown only when using the API from this computer.</small></p>}
          <form className="auth-form" onSubmit={verifyPhone}>
            <label>Six-digit code<input autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" /></label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Checking code…" : "Verify phone number"}</button>
            <button className="auth-text-button" type="button" onClick={resendCode} disabled={busy}>Send a new code</button>
          </form>
        </>}

        {step === "profile" && <>
          <span className="eyebrow section-eyebrow">MAKE IT YOURS</span>
          <h1 className="auth-title">A little about<br /><em>you.</em></h1>
          <p className="auth-intro">Add a few details so future travel companions can get to know you.</p>
          <form className="auth-form" onSubmit={saveProfile}>
            <label>Languages <span className="label-hint">Separate with commas</span><input value={languages} onChange={(event) => setLanguages(event.target.value)} placeholder="English, Hindi" /></label>
            <label>Interests <span className="label-hint">Separate with commas</span><input value={interests} onChange={(event) => setInterests(event.target.value)} placeholder="Food, art, hiking" /></label>
            <label>A short introduction <span className="label-hint">Optional · up to 500 characters</span><textarea maxLength={500} rows={4} value={bio} onChange={(event) => setBio(event.target.value)} placeholder="What do you enjoy about exploring a new place?" /></label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Saving your profile…" : "Save and continue"}</button>
          </form>
        </>}

        {step === "complete" && <div className="signup-complete">
          <span className="complete-mark" aria-hidden="true">✓</span>
          <span className="eyebrow section-eyebrow">PROFILE CREATED</span>
          <h1 className="auth-title">Welcome,<br /><em>{completeName}.</em></h1>
          <p className="auth-intro">Your phone is verified and your profile is ready to grow.</p>
          <div className="verification-pending"><span className="pending-dot" /><div><strong>Government ID verification</strong><p>Not started. Waymate will require identity verification before you can send or accept a connection request.</p></div></div>
          <p className="privacy-hint">Identity verification is not a background check or a guarantee of anyone’s conduct.</p>
          <Link className="button button-primary auth-submit" href="/trips">Create your first trip</Link>
        </div>}
      </section>
      <p className="auth-footer">Waymate is for adults 18 and over · <Link href="/#trust">Trust &amp; privacy</Link></p>
    </main>
  );
}
