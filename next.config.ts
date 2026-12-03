import type { NextConfig } from "next";

// Old Framer addresses (matthew-hope.com/…) that may still be linked from a résumé or a post land
// on their place in the new site, plus short links (/visualdesign).
const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/crowdvolt", destination: "/?project=crowdvolt", permanent: true },
      { source: "/shmood", destination: "/?project=shmood", permanent: true },
      { source: "/inky", destination: "/#seasonal-picks", permanent: true },
      // the shareable link to the visual design tab: the landing page from the top, with the tabs
      // already on visual design (ShelfTabs reads ?tab=)
      { source: "/visualdesign", destination: "/?tab=visual", permanent: false },
    ];
  },
};

export default nextConfig;
