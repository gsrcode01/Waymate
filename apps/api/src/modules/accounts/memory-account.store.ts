import type { AccountSession, AccountStore, AccountUser } from "./account.store.js";
import type { TripListing } from "../trips/trip.store.js";

export class MemoryAccountStore implements AccountStore {
  private readonly users = new Map<string, AccountUser>();
  private readonly sessions = new Map<string, AccountSession>();
  private readonly trips = new Map<string, TripListing>();

  async createUser(user: AccountUser) {
    this.removeExpiredPendingSignups();
    if ([...this.users.values()].some((existing) => existing.email === user.email || existing.phoneNumber === user.phoneNumber)) {
      const error = new Error("Account already exists.") as Error & { code: number };
      error.code = 11000;
      throw error;
    }
    this.users.set(user._id, structuredClone(user));
  }

  async findUserByEmail(email: string) {
    this.removeExpiredPendingSignups();
    const user = [...this.users.values()].find((entry) => entry.email === email);
    return user ? structuredClone(user) : null;
  }

  async findUserById(id: string) {
    this.removeExpiredPendingSignups();
    const user = this.users.get(id);
    return user ? structuredClone(user) : null;
  }

  async saveUser(user: AccountUser) {
    this.users.set(user._id, structuredClone(user));
  }

  async createSession(session: AccountSession) {
    this.sessions.set(session._id, structuredClone(session));
  }

  async findSession(tokenHash: string) {
    const session = this.sessions.get(tokenHash);
    if (!session) return null;
    if (session.expiresAt.getTime() <= Date.now()) {
      this.sessions.delete(tokenHash);
      return null;
    }
    return structuredClone(session);
  }

  async deleteSession(tokenHash: string) {
    this.sessions.delete(tokenHash);
  }

  async createTrip(trip: TripListing) {
    this.trips.set(trip._id, structuredClone(trip));
  }

  async findTripById(id: string) {
    const trip = this.trips.get(id);
    return trip ? structuredClone(trip) : null;
  }

  async findTripsByOwner(ownerUserId: string) {
    return [...this.trips.values()]
      .filter((trip) => trip.ownerUserId === ownerUserId)
      .sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime())
      .map((trip) => structuredClone(trip));
  }

  async saveTrip(trip: TripListing) {
    this.trips.set(trip._id, structuredClone(trip));
  }

  async deleteTrip(id: string) {
    this.trips.delete(id);
  }

  async checkReady() {}
  async close() {}

  private removeExpiredPendingSignups() {
    const now = Date.now();
    for (const [id, user] of this.users) {
      if (user.status === "pending_signup" && user.pendingSignupExpiresAt && user.pendingSignupExpiresAt.getTime() <= now) {
        this.users.delete(id);
      }
    }
  }
}
