import TripsWorkspace from "@/components/trips/TripsWorkspace";
import AccountBoundary from "@/components/session/AccountBoundary";

export default function Page() {
  return <AccountBoundary route="trips"><TripsWorkspace /></AccountBoundary>;
}
