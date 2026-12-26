export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string | null;
  icon: "github" | "instagram" | "linkedin" | "mail";
}

/**
 * Edit `url` (and `handle`) with your confirmed real links.
 * Only confirmed profiles appear in Contact and the footer.
 */
export const socialLinks: SocialLink[] = [
  {
    id: "gmail",
    label: "Gmail",
    handle: "gouravkosti911@gmail.com",
    url: "mailto:gouravkosti911@gmail.com",
    icon: "mail",
  },
  {
    id: "github",
    label: "GitHub",
    handle: "@GouravXcurse",
    url: "https://github.com/GouravXcurse",
    icon: "github",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "Add LinkedIn URL",
    url: null, // e.g. "https://linkedin.com/in/your-username"
    icon: "linkedin",
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@btwgouravv",
    url: "https://www.instagram.com/btwgouravv/",
    icon: "instagram",
  },
];

export function getActiveSocialLinks() {
  return socialLinks.filter((link): link is SocialLink & { url: string } => Boolean(link.url));
}
