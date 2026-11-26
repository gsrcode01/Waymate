export const tripStatuses = ["draft", "published", "paused"] as const;
export type TripStatus = (typeof tripStatuses)[number];
export type DateFlexibility = "fixed" | "plus_minus_1_day" | "plus_minus_3_days" | "departure_week";
export type TravelMode = "train" | "bus" | "car" | "plane" | "cycling" | "walking" | "other";
export type CompanionshipPurpose = "journey" | "destination" | "both";

export type TripListing = {
  _id: string;
  ownerUserId: string;
  status: TripStatus;
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  dateFlexibility: DateFlexibility;
  travelMode: TravelMode;
  companionshipPurpose: CompanionshipPurpose;
  waypoints: string[];
  languages: string[];
  interests: string[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
};

export interface TripStore {
  createTrip(trip: TripListing): Promise<void>;
  findTripById(id: string): Promise<TripListing | null>;
  findTripsByOwner(ownerUserId: string): Promise<TripListing[]>;
  saveTrip(trip: TripListing): Promise<void>;
  deleteTrip(id: string): Promise<void>;
}
