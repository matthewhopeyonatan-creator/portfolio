import type { Metadata, Viewport } from "next";
import CaseStudyDeck from "@/components/CaseStudyDeck";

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
  return <CaseStudyDeck />;
}
