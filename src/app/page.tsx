import { HeroSection } from "@/components/hero/HeroSection";
import { KineticRibbon } from "@/components/animations/KineticRibbon";
import { RecruiterSnapshot } from "@/components/about/RecruiterSnapshot";
import { AboutSection } from "@/components/about/AboutSection";
import { SkillsMotherboardSection } from "@/components/skills/SkillsMotherboardSection";
import { ProjectsGallerySection } from "@/components/projects/ProjectsGallerySection";
import { LabPromoSection } from "@/components/laboratory/LabPromoSection";
import { JourneySection } from "@/components/education/JourneySection";
import { CertificatesSection } from "@/components/certificates/CertificatesSection";
import { ContactSection } from "@/components/contact/ContactSection";
import { Footer } from "@/components/footer/Footer";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <KineticRibbon />
      <ProjectsGallerySection />
      <LabPromoSection />
      <AboutSection />
      <SkillsMotherboardSection />
      <JourneySection />
      <CertificatesSection />
      <RecruiterSnapshot />
      <ContactSection />
      <Footer />
    </>
  );
}
