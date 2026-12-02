import Hero from "@/components/Hero";
import SiteFooter from "@/components/SiteFooter";
import ProjectCard from "@/components/ProjectCard";
import GrocersSelects from "@/components/GrocersSelects";
import SiteHeader from "@/components/SiteHeader";
import ShelfTabs from "@/components/ShelfTabs";
import CartNudge from "@/components/CartNudge";
import RevealOnScroll from "@/components/RevealOnScroll";
import type { Metadata } from "next";
import { projects, visualProjects } from "@/data/site";
import styles from "./page.module.css";

/**
 * A shared project link (/?project=slug, which opens that case study) gets its own link preview:
 * the project's tray as the picture (public/og/<slug>-v2.jpg, a still of the project preview on the homepage) and the
 * project's name. Any other link to the homepage keeps the site's own preview (layout.tsx).
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}): Promise<Metadata> {
  const slug = (await searchParams).project;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.title} — hope’s grocer`;
  const image = {
    url: `/og/${p.slug}-v2.jpg`,
    width: 1200,
    height: 630,
    alt: `${p.title}: ${p.subtitle}`,
  };
  return {
    title,
    description: p.subtitle,
    openGraph: {
      title,
      description: p.subtitle,
      siteName: "hope’s grocer",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: p.subtitle,
      images: [image],
    },
  };
}

export default function Home() {
  return (
    <>
      <SiteHeader intro />
      <main>
        <Hero />
        {/* Figma 558:742 / 558:1053: folder tabs — product design (the trays) and visual design (the
            poster shelf), one open at a time */}
        <section id="seasonal-picks" aria-label="Work">
          <ShelfTabs
            hashFor={{ product: "seasonal-picks", visual: "grocers-selects" }}
            tabs={[
              {
                id: "product",
                label: "product design",
                panel: (
                  <>
                    <ul className={styles.grid}>
                      {projects.map((project, i) => (
                        <li key={project.slug} className={styles.cell}>
                          {/* the card rises in, the right-hand one a beat after the left */}
                          <div
                            data-reveal="tray"
                            style={{ "--i": i % 2 } as React.CSSProperties}
                          >
                            <ProjectCard project={project} />
                          </div>
                        </li>
                      ))}
                    </ul>
                    <CartNudge />
                  </>
                ),
              },
              {
                id: "visual",
                label: "visual design",
                panel: (
                  <>
                    {/* a row of visual projects (trays, no tag pills) above the poster shelf */}
                    <ul className={styles.grid}>
                      {visualProjects.map((project, i) => (
                        <li key={project.slug} className={styles.cell}>
                          <div
                            data-reveal="tray"
                            style={{ "--i": i % 2 } as React.CSSProperties}
                          >
                            <ProjectCard project={project} />
                          </div>
                        </li>
                      ))}
                    </ul>
                    <GrocersSelects />
                    <CartNudge />
                  </>
                ),
              },
            ]}
          />
        </section>
      </main>
      <SiteFooter />
      <RevealOnScroll />
    </>
  );
}
