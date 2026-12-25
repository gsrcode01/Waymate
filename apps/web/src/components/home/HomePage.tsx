import HomeHeader from "./HomeHeader";
import Hero from "./Hero";
import CompanionOptions from "./CompanionOptions";
import HowItWorks from "./HowItWorks";
import TrustAndPrivacy from "./TrustAndPrivacy";
import HomeFooter from "./HomeFooter";

export default function HomePage() {
  return (
    <main>
      <HomeHeader />
      <Hero />
      <CompanionOptions />
      <HowItWorks />
      <TrustAndPrivacy />
      <HomeFooter />
    </main>
  );
}
