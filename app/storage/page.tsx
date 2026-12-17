import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import StorageCanvas from "@/components/StorageCanvas";
import { PageThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Storage — hope’s grocer",
  description: "Everything in the back room: posters, records and sketches, laid out to drag around.",
};

export default function StoragePage() {
  return (
    <>
      <SiteHeader />
      <PageThemeToggle />
      <StorageCanvas />
    </>
  );
}
