import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MoreProjectsGrid } from "@/components/projects/ProjectsGallerySection";
import { Footer } from "@/components/footer/Footer";

export const metadata = { title: "More Projects", description: "Explore the OFDM simulator, solar power monitor and ESP32 smart greenhouse." };

export default function MoreProjects() {
  return <>
    <div className="mx-auto max-w-[1440px] px-6 pt-36 pb-24 sm:px-10 md:px-14">
      <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-[var(--accent)]"><ArrowLeft size={16}/> Selected projects</Link>
      <h1 className="text-section mt-6">More Projects</h1>
      <MoreProjectsGrid />
    </div>
    <Footer />
  </>;
}
