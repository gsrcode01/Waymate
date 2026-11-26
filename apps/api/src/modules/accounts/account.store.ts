import type { TripStore } from "../trips/trip.store.js";

export type IdentityStatus = "not_started" | "pending" | "verified" | "failed" | "needs_review";

export type OtpChallenge = {
  codeHash: string;
  expiresAt: Date;
  attemptCount: number;
  lastSentAt: Date;
};

export type AccountUser = {
  _id: string;
  email: string;
  phoneNumber: string;
  passwordHash: string;
  displayName: string;
  status: "pending_signup" | "active";
  pendingSignupExpiresAt?: Date;
  phoneVerifiedAt?: Date;
  adultEligible: true;
  adultEligibilityConfirmedAt: Date;
  profile: {
    languages: string[];
    interests: string[];
    bio: string;
  };
  identityStatus: IdentityStatus;
  createdAt: Date;
  updatedAt: Date;
  otpChallenge?: OtpChallenge;
};

export type AccountSession = {
  _id: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
};

export interface AccountStore extends TripStore {
  createUser(user: AccountUser): Promise<void>;
  findUserByEmail(email: string): Promise<AccountUser | null>;
  findUserById(id: string): Promise<AccountUser | null>;
  saveUser(user: AccountUser): Promise<void>;
  createSession(session: AccountSession): Promise<void>;
  findSession(tokenHash: string): Promise<AccountSession | null>;
  deleteSession(tokenHash: string): Promise<void>;
  checkReady(): Promise<void>;
  close(): Promise<void>;
}
