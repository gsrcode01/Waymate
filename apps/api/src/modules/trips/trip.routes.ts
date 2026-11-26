import { randomUUID } from "node:crypto";
import { Router } from "express";
import type { AppConfig } from "../../config.js";
import type { AccountStore, AccountUser } from "../accounts/account.store.js";
import { getAuthenticatedUser, requireAccount, requireTrustedOrigin } from "../accounts/auth.middleware.js";
import type { CompanionshipPurpose, DateFlexibility, TravelMode, TripListing, TripStatus } from "./trip.store.js";

const statuses = new Set<TripStatus>(["draft", "published", "paused"]);
const flexibilities = new Set<DateFlexibility>(["fixed", "plus_minus_1_day", "plus_minus_3_days", "departure_week"]);
const travelModes = new Set<TravelMode>(["train", "bus", "car", "plane", "cycling", "walking", "other"]);
const purposes = new Set<CompanionshipPurpose>(["journey", "destination", "both"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseList(value: unknown, max: number, maxLength = 40): string[] | null {
  if (!Array.isArray(value) || value.length > max) return null;
  const entries = value.map((entry) => typeof entry === "string" ? entry.trim() : "");
  if (entries.some((entry) => !entry || entry.length > maxLength)) return null;
  return [...new Set(entries)];
}

function parseTripInput(value: unknown): Omit<TripListing, "_id" | "ownerUserId" | "createdAt" | "updatedAt"> | null {
  if (!isRecord(value)) return null;

  const origin = typeof value.origin === "string" ? value.origin.trim() : "";
  const destination = typeof value.destination === "string" ? value.destination.trim() : "";
  const departureDate = typeof value.departureDate === "string" ? value.departureDate : "";
  const departureTime = typeof value.departureTime === "string" ? value.departureTime : "";
  const status = typeof value.status === "string" ? value.status as TripStatus : "draft";
  const dateFlexibility = typeof value.dateFlexibility === "string" ? value.dateFlexibility as DateFlexibility : "plus_minus_1_day";
  const travelMode = typeof value.travelMode === "string" ? value.travelMode as TravelMode : "other";
  const companionshipPurpose = typeof value.companionshipPurpose === "string" ? value.companionshipPurpose as CompanionshipPurpose : "both";
  const waypoints = parseList(value.waypoints, 8, 100);
  const languages = parseList(value.languages, 10);
  const interests = parseList(value.interests, 12);
  const notes = typeof value.notes === "string" ? value.notes.trim() : "";
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(departureDate) ? new Date(`${departureDate}T00:00:00.000Z`) : null;

  if (origin.length < 2 || origin.length > 100 || destination.length < 2 || destination.length > 100 || origin.toLowerCase() === destination.toLowerCase()) return null;
  if (!parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== departureDate) return null;
  if (departureTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(departureTime)) return null;
  if (!statuses.has(status) || !flexibilities.has(dateFlexibility) || !travelModes.has(travelMode) || !purposes.has(companionshipPurpose)) return null;
  if (!waypoints || !languages || !interests || notes.length > 240) return null;

  return { status, origin, destination, departureDate, departureTime, dateFlexibility, travelMode, companionshipPurpose, waypoints, languages, interests, notes };
}

function publicTrip(trip: TripListing) {
  return {
    id: trip._id,
    status: trip.status,
    origin: trip.origin,
    destination: trip.destination,
    departureDate: trip.departureDate,
    departureTime: trip.departureTime,
    dateFlexibility: trip.dateFlexibility,
    travelMode: trip.travelMode,
    companionshipPurpose: trip.companionshipPurpose,
    waypoints: trip.waypoints,
    languages: trip.languages,
    interests: trip.interests,
    notes: trip.notes,
    createdAt: trip.createdAt.toISOString(),
    updatedAt: trip.updatedAt.toISOString()
  };
}

export function createTripRouter(store: AccountStore, config: AppConfig) {
  const router = Router();
  const trustedOrigin = requireTrustedOrigin(config);
  const signedIn = requireAccount(store, config);

  router.get("/trips/mine", signedIn, async (_request, response) => {
    const user = getAuthenticatedUser(response);
    const trips = await store.findTripsByOwner(user._id);
    response.json({ trips: trips.map(publicTrip) });
  });

  router.post("/trips", trustedOrigin, signedIn, async (request, response) => {
    const input = parseTripInput(request.body);
    if (!input) {
      response.status(400).json({ error: { code: "INVALID_TRIP", message: "Check the trip details and try again." } });
      return;
    }
    const user = getAuthenticatedUser(response) as AccountUser;
    const now = new Date();
    const trip: TripListing = { _id: randomUUID(), ownerUserId: user._id, ...input, createdAt: now, updatedAt: now };
    await store.createTrip(trip);
    response.status(201).json({ trip: publicTrip(trip) });
  });

  router.patch("/trips/:tripId", trustedOrigin, signedIn, async (request, response) => {
    const user = getAuthenticatedUser(response);
    const tripId = request.params.tripId;
    const trip = typeof tripId === "string" ? await store.findTripById(tripId) : null;
    if (!trip || trip.ownerUserId !== user._id) {
      response.status(404).json({ error: { code: "TRIP_NOT_FOUND", message: "This trip could not be found." } });
      return;
    }
    const input = parseTripInput(request.body);
    if (!input) {
      response.status(400).json({ error: { code: "INVALID_TRIP", message: "Check the trip details and try again." } });
      return;
    }
    Object.assign(trip, input, { updatedAt: new Date() });
    await store.saveTrip(trip);
    response.json({ trip: publicTrip(trip) });
  });

  router.delete("/trips/:tripId", trustedOrigin, signedIn, async (request, response) => {
    const user = getAuthenticatedUser(response);
    const tripId = request.params.tripId;
    const trip = typeof tripId === "string" ? await store.findTripById(tripId) : null;
    if (!trip || trip.ownerUserId !== user._id) {
      response.status(404).json({ error: { code: "TRIP_NOT_FOUND", message: "This trip could not be found." } });
      return;
    }
    await store.deleteTrip(trip._id);
    response.status(204).end();
  });

  return router;
}
