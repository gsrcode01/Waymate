import { MongoClient, type Collection } from "mongodb";
import type { AccountSession, AccountStore, AccountUser } from "./account.store.js";
import type { TripListing } from "../trips/trip.store.js";

export class MongoAccountStore implements AccountStore {
  private constructor(
    private readonly client: MongoClient,
    private readonly users: Collection<AccountUser>,
    private readonly sessions: Collection<AccountSession>,
    private readonly trips: Collection<TripListing>
  ) {}

  static async connect(uri: string, databaseName: string) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    const database = client.db(databaseName);
    const store = new MongoAccountStore(
      client,
      database.collection<AccountUser>("users"),
      database.collection<AccountSession>("sessions"),
      database.collection<TripListing>("trip_listings")
    );

    try {
      await Promise.all([
        store.users.createIndex({ email: 1 }, { unique: true, name: "uniq_email" }),
        store.users.createIndex({ phoneNumber: 1 }, { unique: true, name: "uniq_phone" }),
        store.users.createIndex({ pendingSignupExpiresAt: 1 }, { expireAfterSeconds: 0, name: "pending_signup_expiry" }),
        store.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "session_expiry" }),
        store.trips.createIndex({ ownerUserId: 1, updatedAt: -1 }, { name: "trips_by_owner_updated" })
      ]);
    } catch (error) {
      await client.close();
      throw error;
    }

    return store;
  }

  async createUser(user: AccountUser) {
    await this.users.deleteMany({
      status: "pending_signup",
      pendingSignupExpiresAt: { $lte: new Date() },
      $or: [{ email: user.email }, { phoneNumber: user.phoneNumber }]
    });
    await this.users.insertOne(user);
  }

  findUserByEmail(email: string) {
    return this.users.findOne({ email });
  }

  findUserById(id: string) {
    return this.users.findOne({ _id: id });
  }

  async saveUser(user: AccountUser) {
    await this.users.replaceOne({ _id: user._id }, user, { upsert: true });
  }

  async createSession(session: AccountSession) {
    await this.sessions.insertOne(session);
  }

  findSession(tokenHash: string) {
    return this.sessions.findOne({ _id: tokenHash, expiresAt: { $gt: new Date() } });
  }

  async deleteSession(tokenHash: string) {
    await this.sessions.deleteOne({ _id: tokenHash });
  }

  async createTrip(trip: TripListing) {
    await this.trips.insertOne(trip);
  }

  findTripById(id: string) {
    return this.trips.findOne({ _id: id });
  }

  findTripsByOwner(ownerUserId: string) {
    return this.trips.find({ ownerUserId }).sort({ updatedAt: -1 }).toArray();
  }

  async saveTrip(trip: TripListing) {
    await this.trips.replaceOne({ _id: trip._id }, trip);
  }

  async deleteTrip(id: string) {
    await this.trips.deleteOne({ _id: id });
  }

  async checkReady() {
    await this.client.db().command({ ping: 1 });
  }

  close() {
    return this.client.close();
  }
}
