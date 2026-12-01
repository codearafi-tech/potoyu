import { Footer } from "@/components/Footer";
import { LandingPageClient } from "@/components/LandingPageClient";
import { Navbar } from "@/components/Navbar";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <LandingPageClient />
      <Footer />
    </>
  );
}
