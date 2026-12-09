import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import CaseStudyDeck from "@/components/CaseStudyDeck";

// Inter, only for the CrowdVolt deck's Operations / Design / Engineering labels (Figma 582:3459)
const inter = localFont({
  src: [{ path: "../fonts/Inter-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-inter",
  display: "swap",
});

// The interview presenter: Matthew's portfolio slide deck (Figma Slides r3rMWYUcp2aXOS6PhlEjSD) as
// a borderless, centred site. Not linked from the shop and kept out of search.
export const metadata: Metadata = {
  title: "Case study — Matthew Hope",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#edece9",
};

export default function CaseStudyPage() {
  return (
    <div className={inter.variable}>
      <CaseStudyDeck />
    </div>
  );
}
