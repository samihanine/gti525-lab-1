import HeroSection from "./components/HeroSection.jsx";
import StatsSection from "./components/StatsSection.jsx";
import FeatureGrid from "./components/FeatureGrid.jsx";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <HeroSection />
      <StatsSection />
      <FeatureGrid />
    </div>
  );
}
