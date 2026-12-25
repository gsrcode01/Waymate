import SignupFlow from "@/components/signup/SignupFlow";
import AccountBoundary from "@/components/session/AccountBoundary";

export default function Page() {
  return <AccountBoundary route="signup"><SignupFlow /></AccountBoundary>;
}
