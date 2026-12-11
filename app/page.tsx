// The home page: the normal scrolling page (the village mode is switched off
// for now; see components/ModeShell.tsx): the lamp hero, the projects clothesline,
// the skills dial and contact. That page sits in a "sheet" (.page-sheet) on top
// of a sticky footer, so scrolling past the end lifts the sheet away and
// reveals the footer underneath.

import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import ProjectsLine from "@/components/ProjectsLine";
import SiteFooter from "@/components/SiteFooter";
import SkillsDial from "@/components/SkillsDial";

export default function Home() {
  return (
    <>
      <Navbar />
      <div className="page-sheet">
        <main>
          <Hero />

          <ProjectsLine />

          <SkillsDial />

          <Contact />
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
