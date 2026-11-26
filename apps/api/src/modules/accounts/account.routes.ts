import { randomUUID } from "node:crypto";
import { Router, type Request, type RequestHandler, type Response } from "express";
import type { AppConfig } from "../../config.js";
import type { AccountStore, AccountUser, OtpChallenge } from "./account.store.js";
import { getAuthenticatedUser, requireAccount, requireTrustedOrigin } from "./auth.middleware.js";
import {
  clearSessionCookie,
  createOtp,
  createSessionToken,
  hashOpaqueToken,
  hashPassword,
  isLoopbackAddress,
  otpLifetimeMs,
  readCookie,
  sessionCookieName,
  sessionLifetimeMs,
  setSessionCookie,
  verifyPassword
} from "./auth.security.js";

const maxOtpAttempts = 5;
const resendCooldownMs = 60_000;
const pendingSignupLifetimeMs = 24 * 60 * 60 * 1000;

function errorResponse(response: Response, status: number, code: string, message: string) {
  response.status(status).json({
    error: {
      code,
      message,
      requestId: response.getHeader("X-Request-Id")
    }
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeEmail(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function normalizePhone(value: unknown) {
  return typeof value === "string" ? value.replace(/[\s()-]/g, "") : "";
}

function getDevelopmentCode(code: string, config: AppConfig, request: Request) {
  return config.nodeEnv === "development" && isLoopbackAddress(request.socket.remoteAddress)
    ? { developmentCode: code }
    : {};
}

function rateLimit(maximum: number, windowMs: number): RequestHandler {
  const attempts = new Map<string, { count: number; expiresAt: number }>();
  return (request, response, next) => {
    const now = Date.now();
    const key = request.ip || "unknown";
    const current = attempts.get(key);
    if (!current || current.expiresAt <= now) {
      attempts.set(key, { count: 1, expiresAt: now + windowMs });
      next();
      return;
    }
    if (current.count >= maximum) {
      errorResponse(response, 429, "RATE_LIMITED", "Please wait before trying again.");
      return;
    }
    current.count += 1;
    next();
  };
}

function maskedPhone(phone: string) {
  return `${phone.slice(0, Math.max(0, phone.length - 2)).replace(/\d(?=\d{2})/g, "•")} ${phone.slice(-2)}`;
}

function publicAccount(user: AccountUser) {
  return {
    id: user._id,
    email: user.email,
    phoneNumber: user.phoneNumber,
    phoneVerified: Boolean(user.phoneVerifiedAt),
    status: user.status,
    adultEligible: user.adultEligible,
    profile: {
      displayName: user.displayName,
      languages: user.profile.languages,
      interests: user.profile.interests,
      bio: user.profile.bio
    },
    identityStatus: user.identityStatus,
    createdAt: user.createdAt.toISOString()
  };
}

function setNewSession(response: Response, user: AccountUser, store: AccountStore, config: AppConfig) {
  const token = createSessionToken();
  const now = new Date();
  return store.createSession({
    _id: hashOpaqueToken(token, config.authSessionSecret),
    userId: user._id,
    createdAt: now,
    expiresAt: new Date(now.getTime() + sessionLifetimeMs)
  }).then(() => setSessionCookie(response, token, config));
}

function validateProfileList(value: unknown, max: number) {
  if (!Array.isArray(value) || value.length > max) return null;
  const normalized = value.map((entry) => typeof entry === "string" ? entry.trim() : "");
  if (normalized.some((entry) => !entry || entry.length > 40)) return null;
  return [...new Set(normalized)];
}

export function createAccountRouter(store: AccountStore, config: AppConfig) {
  const router = Router();
  const trustedOrigin = requireTrustedOrigin(config);
  const loginLimit = rateLimit(10, 15 * 60_000);
  const signupLimit = rateLimit(5, 60 * 60_000);

  router.post("/auth/signup/email", trustedOrigin, signupLimit, async (request, response) => {
    if (config.nodeEnv === "production") {
      errorResponse(response, 503, "PHONE_PROVIDER_NOT_CONFIGURED", "Phone verification is not available yet.");
      return;
    }

    const body = request.body as unknown;
    if (!isRecord(body)) {
      errorResponse(response, 400, "INVALID_SIGNUP", "Enter your account details and confirm you are 18 or older.");
      return;
    }

    const email = normalizeEmail(body.email);
    const phoneNumber = normalizePhone(body.phoneNumber);
    const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      errorResponse(response, 400, "INVALID_EMAIL", "Enter a valid email address.");
      return;
    }
    if (!/^\+[1-9]\d{7,14}$/.test(phoneNumber)) {
      errorResponse(response, 400, "INVALID_PHONE", "Enter a phone number with its country code, such as +919876543210.");
      return;
    }
    if (displayName.length < 1 || displayName.length > 60) {
      errorResponse(response, 400, "INVALID_DISPLAY_NAME", "Your name must be between 1 and 60 characters.");
      return;
    }
    if (password.length < 12 || password.length > 128) {
      errorResponse(response, 400, "INVALID_PASSWORD", "Choose a password between 12 and 128 characters.");
      return;
    }
    if (body.adultEligible !== true) {
      errorResponse(response, 400, "ADULT_ELIGIBILITY_REQUIRED", "You must confirm that you are at least 18 years old.");
      return;
    }

    const existing = await store.findUserByEmail(email);
    if (existing && (existing.status !== "pending_signup" || !existing.pendingSignupExpiresAt || existing.pendingSignupExpiresAt.getTime() > Date.now())) {
      errorResponse(response, 409, "ACCOUNT_UNAVAILABLE", "An account with these details may already exist.");
      return;
    }

    const now = new Date();
    const code = createOtp();
    const user: AccountUser = {
      _id: randomUUID(),
      email,
      phoneNumber,
      passwordHash: await hashPassword(password),
      displayName,
      status: "pending_signup",
      pendingSignupExpiresAt: new Date(now.getTime() + pendingSignupLifetimeMs),
      adultEligible: true,
      adultEligibilityConfirmedAt: now,
      profile: { languages: [], interests: [], bio: "" },
      identityStatus: "not_started",
      createdAt: now,
      updatedAt: now,
      otpChallenge: {
        codeHash: hashOpaqueToken(code, config.authSessionSecret),
        expiresAt: new Date(now.getTime() + otpLifetimeMs),
        attemptCount: 0,
        lastSentAt: now
      }
    };

    try {
      await store.createUser(user);
    } catch (error) {
      if (isRecord(error) && error.code === 11000) {
        errorResponse(response, 409, "ACCOUNT_UNAVAILABLE", "An account with these details may already exist.");
        return;
      }
      throw error;
    }

    response.status(201).json({
      signupId: user._id,
      expiresAt: user.otpChallenge?.expiresAt.toISOString(),
      maskedPhone: maskedPhone(phoneNumber),
      ...getDevelopmentCode(code, config, request)
    });
  });

  router.post("/auth/signup/phone-otp", trustedOrigin, signupLimit, async (request, response) => {
    if (config.nodeEnv === "production") {
      errorResponse(response, 503, "PHONE_PROVIDER_NOT_CONFIGURED", "Phone verification is not available yet.");
      return;
    }

    const signupId = isRecord(request.body) && typeof request.body.signupId === "string" ? request.body.signupId : "";
    const user = signupId ? await store.findUserById(signupId) : null;
    if (!user || user.status !== "pending_signup" || !user.otpChallenge || !user.pendingSignupExpiresAt || user.pendingSignupExpiresAt.getTime() <= Date.now()) {
      errorResponse(response, 404, "SIGNUP_NOT_FOUND", "This signup could not be found or has expired.");
      return;
    }
    if (Date.now() - user.otpChallenge.lastSentAt.getTime() < resendCooldownMs) {
      errorResponse(response, 429, "OTP_RESEND_COOLDOWN", "Wait one minute before requesting another code.");
      return;
    }

    const now = new Date();
    const code = createOtp();
    const challenge: OtpChallenge = {
      codeHash: hashOpaqueToken(code, config.authSessionSecret),
      expiresAt: new Date(now.getTime() + otpLifetimeMs),
      attemptCount: 0,
      lastSentAt: now
    };
    user.otpChallenge = challenge;
    user.updatedAt = now;
    await store.saveUser(user);

    response.status(202).json({
      expiresAt: challenge.expiresAt.toISOString(),
      maskedPhone: maskedPhone(user.phoneNumber),
      ...getDevelopmentCode(code, config, request)
    });
  });

  router.post("/auth/signup/phone-otp/verify", trustedOrigin, signupLimit, async (request, response) => {
    const body = request.body as unknown;
    const signupId = isRecord(body) && typeof body.signupId === "string" ? body.signupId : "";
    const code = isRecord(body) && typeof body.code === "string" ? body.code : "";
    const user = signupId ? await store.findUserById(signupId) : null;
    const challenge = user?.otpChallenge;

    if (!user || user.status !== "pending_signup" || !challenge || !user.pendingSignupExpiresAt || user.pendingSignupExpiresAt.getTime() <= Date.now()) {
      errorResponse(response, 400, "INVALID_OTP", "The code is invalid or has expired. Request a new code and try again.");
      return;
    }
    if (challenge.expiresAt.getTime() <= Date.now() || challenge.attemptCount >= maxOtpAttempts) {
      errorResponse(response, 400, "INVALID_OTP", "The code is invalid or has expired. Request a new code and try again.");
      return;
    }
    if (!/^\d{6}$/.test(code) || hashOpaqueToken(code, config.authSessionSecret) !== challenge.codeHash) {
      challenge.attemptCount += 1;
      await store.saveUser(user);
      errorResponse(response, 400, "INVALID_OTP", "The code is invalid or has expired. Request a new code and try again.");
      return;
    }

    const now = new Date();
    user.status = "active";
    user.phoneVerifiedAt = now;
    delete user.pendingSignupExpiresAt;
    delete user.otpChallenge;
    user.updatedAt = now;
    await store.saveUser(user);
    await setNewSession(response, user, store, config);
    response.json({ user: publicAccount(user) });
  });

  router.post("/auth/login/password", trustedOrigin, loginLimit, async (request, response) => {
    const body = request.body as unknown;
    const email = isRecord(body) ? normalizeEmail(body.email) : "";
    const password = isRecord(body) && typeof body.password === "string" ? body.password : "";
    const user = email ? await store.findUserByEmail(email) : null;
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      errorResponse(response, 401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
      return;
    }
    if (user.status !== "active" || !user.phoneVerifiedAt) {
      errorResponse(response, 403, "PHONE_VERIFICATION_REQUIRED", "Verify your phone number before signing in.");
      return;
    }

    await setNewSession(response, user, store, config);
    response.json({ user: publicAccount(user) });
  });

  router.get("/auth/session", async (request, response) => {
    const token = readCookie(request.get("cookie"), sessionCookieName);
    if (!token) {
      response.json({ authenticated: false });
      return;
    }

    const session = await store.findSession(hashOpaqueToken(token, config.authSessionSecret));
    const user = session ? await store.findUserById(session.userId) : null;
    if (!user || user.status !== "active") {
      response.json({ authenticated: false });
      return;
    }
    response.json({ authenticated: true, user: publicAccount(user) });
  });

  router.post("/auth/logout", trustedOrigin, async (request, response) => {
    const token = readCookie(request.get("cookie"), sessionCookieName);
    if (token) await store.deleteSession(hashOpaqueToken(token, config.authSessionSecret));
    clearSessionCookie(response, config);
    response.status(204).end();
  });

  router.get("/me", requireAccount(store, config), (_request, response) => {
    response.json({ user: publicAccount(getAuthenticatedUser(response)) });
  });

  router.patch("/me", trustedOrigin, requireAccount(store, config), async (request, response) => {
    const body = request.body as unknown;
    if (!isRecord(body)) {
      errorResponse(response, 400, "INVALID_PROFILE", "Enter profile details and try again.");
      return;
    }

    const user = getAuthenticatedUser(response);
    let changed = false;

    if ("displayName" in body) {
      const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
      if (!displayName || displayName.length > 60) {
        errorResponse(response, 400, "INVALID_DISPLAY_NAME", "Your name must be between 1 and 60 characters.");
        return;
      }
      user.displayName = displayName;
      changed = true;
    }

    if ("languages" in body) {
      const languages = validateProfileList(body.languages, 10);
      if (!languages) {
        errorResponse(response, 400, "INVALID_LANGUAGES", "Add up to 10 languages, each up to 40 characters.");
        return;
      }
      user.profile.languages = languages;
      changed = true;
    }

    if ("interests" in body) {
      const interests = validateProfileList(body.interests, 20);
      if (!interests) {
        errorResponse(response, 400, "INVALID_INTERESTS", "Add up to 20 interests, each up to 40 characters.");
        return;
      }
      user.profile.interests = interests;
      changed = true;
    }

    if ("bio" in body) {
      const bio = typeof body.bio === "string" ? body.bio.trim() : "";
      if (bio.length > 500) {
        errorResponse(response, 400, "INVALID_BIO", "Your introduction must be 500 characters or fewer.");
        return;
      }
      user.profile.bio = bio;
      changed = true;
    }

    if (!changed) {
      errorResponse(response, 400, "EMPTY_PROFILE_UPDATE", "Add at least one profile detail to update.");
      return;
    }

    user.updatedAt = new Date();
    await store.saveUser(user);
    response.json({ user: publicAccount(user) });
  });

  router.get("/identity-verification/status", requireAccount(store, config), (_request, response) => {
    const user = getAuthenticatedUser(response);
    response.json({
      status: user.identityStatus,
      message: "Government ID verification is not connected in this development build."
    });
  });

  return router;
}
