import LoginForm from "@/components/login/LoginForm";
import AccountBoundary from "@/components/session/AccountBoundary";

export default function Page() {
  return <AccountBoundary route="login"><LoginForm /></AccountBoundary>;
}
