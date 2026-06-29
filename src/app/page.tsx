"use client";

import Navbar from "@/src/app/(Landing-Page)/NavBar";
import Footer from "@/src/components/Footer";
import { 
  HeroSection, 
  StatisticsSection, 
  FeaturesSection, 
  WorkflowSection, 
  CTASection 
} from "@/src/app/(Landing-Page)/LandingSections";

export default function Home() {
  return (
    <div className="bg-slate-50 dark:bg-slate-950 transition-colors duration-500 overflow-x-hidden text-slate-900 dark:text-slate-100">
      <Navbar />
      
      <main>
        <HeroSection />
        <StatisticsSection />
        <FeaturesSection />
        <WorkflowSection />
        <CTASection />
      </main>

      <Footer />
    </div>
  );
}
