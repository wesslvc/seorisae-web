import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { StorySection } from "./components/StorySection";
import { FeaturesSection } from "./components/FeaturesSection";
import { AppPreviewSection } from "./components/AppPreviewSection";
import { Footer } from "./components/Footer";
import { DownloadModal } from "./components/DownloadModal";

export function App() {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="dawn-grain relative min-h-screen bg-[#14191E] text-[#FBF8F4]">
        <Navbar onOpenDownload={() => setIsDownloadOpen(true)} />
        <main>
          <Hero onOpenDownload={() => setIsDownloadOpen(true)} />
          <StorySection />
          <FeaturesSection />
          <AppPreviewSection onOpenDownload={() => setIsDownloadOpen(true)} />
        </main>
        <Footer />
        <DownloadModal
          isOpen={isDownloadOpen}
          onClose={() => setIsDownloadOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
